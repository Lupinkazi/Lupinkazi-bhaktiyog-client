import {englishFields} from "@/data/english-fields";
import { createHash } from "node:crypto";
import { cache } from "react";
import "server-only";
import { connection } from "next/server";
import { seeds } from "@/data/content-seed";
import { getStorage, isTombstone } from "./storage";
import { LEGACY_REVISION, readRevisionState, revisionToken } from "./concurrency";

export type Section = keyof typeof seeds;
export type Entry = Record<string,string>;
export type AdminEntry = Entry & { _rev?: string };
export const fields = {
  "jyotish-consultation": ["title","description"],
  publications: ["title","category","cover","description"],
  gallery: ["title","category","src","summary","description"],
  programs: ["title","shortTitle","thumbnail","videoUrl","status"]
};
export const labels: Entry = { title:"शीर्षक", description:"विवरण", category:"वर्ग", cover:"आवरण चित्र", src:"तस्बिर", thumbnail:"कार्यक्रमको चित्र", summary:"छोटो परिचय", shortTitle:"छोटो शीर्षक", videoUrl:"भिडियो लिङ्क", status:"स्थिति" };

// Append-only candidates, never the source of truth. A failed canonical write
// leaves an inert pointer. Distinct IDs never share a mutable manifest.
function groupToken(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

function groupOf(section: Section, row: Entry) {
  return section === "programs" ? row.status : row.category;
}

async function prepareIndex(section: Section, id: string, row: Entry) {
  if (section === "jyotish-consultation") return;
  const value = groupOf(section,row);
  if (!value) throw new Error("Missing group");
  const kv = getStorage();
  const token = groupToken(value);
  const pointer = "lookup/v1/"+section+"/"+token+"/"+id+".json";
  const catalog = "groups/v1/"+section+"/"+token;
  if (section !== "programs") {
    const prior = await kv.get(catalog);
    if (!prior || isTombstone(prior) || (row.categoryEn && row.categoryEn !== prior.valueEn))
      await kv.put(catalog, row.categoryEn ? {value,valueEn:row.categoryEn} : {value});
  }
  if (!await kv.get(pointer)) await kv.put(pointer,{id});
}

export async function categories(section: "gallery" | "publications", cursor?: string, selected?: string) {
  await connection();
  const kv = getStorage();
  const {keys,next} = await kv.page("groups/v1/"+section+"/",cursor,50);
  if (selected && typeof selected === "string" && selected.length <= 2000) {
    const key = "groups/v1/"+section+"/"+groupToken(selected);
    if (!keys.includes(key)) keys.push(key);
  }
  const values = keys.length ? await kv.many(keys) : new Map<string,null>();
  const labels = new Set(seeds[section].map(row => row.category));
  const translations = new Map<string,string>(seeds[section].map(row => [row.category,row.categoryEn] as const));
  for (const entry of values.values()) {
    if (entry && !isTombstone(entry) && entry.value) {
      labels.add(entry.value);
      if (entry.valueEn) translations.set(entry.value,entry.valueEn);
    }
  }
  return {labels:[...labels],translations:[...translations],next};
}

// Keep the catalog authoritative even when a card belongs to a later catalog page.
// Only look up missing labels for this bounded page, never enumerate all groups.
export async function categoryRows(
  section: "gallery" | "publications",
  rows: Entry[],
  catalog: Awaited<ReturnType<typeof categories>>,
  locale: "ne" | "en",
): Promise<Entry[]> {
  if (locale === "ne") return rows;
  const names = new Map(catalog.translations);
  const missing = new Set(rows.map(row => row.category).filter(value => value && !catalog.labels.includes(value)));
  if (missing.size) {
    const keys = [...missing].map(value => "groups/v1/" + section + "/" + groupToken(value));
    for (const entry of (await getStorage().many(keys)).values()) {
      if (entry && !isTombstone(entry) && entry.value && entry.valueEn)
        names.set(entry.value, entry.valueEn);
    }
  }
  return rows.map(row => ({...row, categoryEn: names.get(row.category) || row.categoryEn}));
}

type Page = {rows: Entry[]; next?: string};
const recent = new Map<string, {expires: number; page: Page}>();
let generation = 0;
const PROGRAM_SUMMARY_CANDIDATE_LIMIT = 50;

// Only completed, public first pages live beyond a render. Never cache admin reads.
export const contentPage = cache(async (section: Section, cursor?: string, admin = false, group?: string, candidateLimit?: number): Promise<Page> => {
  await connection();
  if (cursor && (typeof cursor !== "string" || cursor.length > 2048)) return {rows:[]};
  if (group && (typeof group !== "string" || group.length > 2000)) return {rows:[]};
  const cacheKey = (group ? section + ":" + group : section) + (candidateLimit ? ":" + candidateLimit : "");
  const cacheable = !admin && !cursor && (!group || section === "programs");
  const previous = recent.get(cacheKey);
  if (cacheable && previous && previous.expires > Date.now()) return previous.page;
  const epoch = generation;
  const storage = getStorage();
  const prefix = section + "/";
  const defaults = new Map<string, Entry>();
  seeds[section].forEach((item,index) => {
    const id = "id" in item ? item.id : "seed-" + index;
    defaults.set(prefix + id + ".json", {...item,id} as Entry);
  });
  const keys = cursor ? [] : [...defaults.keys()];
  const source = group ? "lookup/v1/"+section+"/"+groupToken(group)+"/" : prefix;
  const limit = candidateLimit ?? (group && section === "programs" ? 12 : admin ? 25 : 20);
  const page = await storage.page(source, cursor || undefined, limit - keys.length);
  for (const candidate of page.keys) {
    const key = prefix + candidate.slice(source.length);
    if (!defaults.has(key) && /^[a-z0-9-]{1,100}\.json$/.test(key.slice(prefix.length))) keys.push(key);
  }
  const records = keys.length ? await storage.many(keys) : new Map<string, null>();
  // Admin reads overlay the strongly consistent R2 mutation state so an
  // editor always receives the exact record and revision token it is editing,
  // even while KV list/get propagation is still catching up.
  const stateByKey = new Map<string, Awaited<ReturnType<typeof readRevisionState>>>();
  if (admin && keys.length) {
    const states = await Promise.all(keys.map(key =>
      readRevisionState(section, key.slice(prefix.length, -5))));
    keys.forEach((key, index) => stateByKey.set(key, states[index]));
  }
  const rows: AdminEntry[] = [];
  for (const key of keys) {
    const id = key.slice(prefix.length,-5);
    let item: Entry | null | undefined;
    let token: string | undefined;
    const latest = stateByKey.get(key);
    if (admin && latest) {
      if (latest.state.deleted) continue;
      item = latest.state.record;
      token = revisionToken(latest.state);
    } else {
      const stored = records.get(key) ?? defaults.get(key);
      if (!stored || isTombstone(stored)) continue;
      item = stored;
      if (admin) token = LEGACY_REVISION;
    }
    if (!item) continue;
    const row: AdminEntry = {id};
    for (const field of [...fields[section], ...englishFields[section].map(key => key + "En"), "icon", "focus"]) {
      if (typeof item[field] === "string") row[field] = item[field];
    }
    if (admin) row._rev = token;
    if (!group || groupOf(section,row) === group) rows.push(row);
  }
  const result = {rows,next:page.next};
  if (cacheable && epoch === generation) recent.set(cacheKey,{page:result,expires:Date.now()+15000});
  return result;
});

export const programSummaries = cache(async () => {
  const pages = await Promise.all((["live","past"] as const).map(status =>
    contentPage("programs",undefined,false,status,PROGRAM_SUMMARY_CANDIDATE_LIMIT)));
  const rowsById = new Map(pages.flatMap(page => page.rows).map(row => [row.id,row]));
  const seedIds = new Set(seeds.programs.map((program,index) =>
    "id" in program ? program.id : "seed-" + index));
  const orderedRows = [
    ...seeds.programs.flatMap((program,index) => {
      const id = "id" in program ? program.id : "seed-" + index;
      const row = rowsById.get(id);
      return row ? [row] : [];
    }),
    ...[...rowsById.values()]
      .filter(row => !seedIds.has(row.id))
      .sort((a,b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
  ];
  return orderedRows
    .filter((row): row is Entry & {status: "live" | "past"} =>
      row.status === "live" || row.status === "past")
    .map(({id,shortTitle,shortTitleEn,thumbnail,status}) => ({id,shortTitle,shortTitleEn,thumbnail,status}));
});

export async function getLegacyContentById(section: Section, id: string): Promise<Entry | null> {
  if (!Object.hasOwn(fields, section) || !/^[a-z0-9-]{1,100}$/.test(id)) {
    return null;
  }
  const storage = getStorage();
  const key = `${section}/${id}.json`;
  const stored = await storage.get(key);
  if (isTombstone(stored)) return null;
  if (stored !== null) return {...stored,id};
  const seedItem = seeds[section].find((item, index) =>
    ("id" in item ? item.id : `seed-${index}`) === id
  );
  return seedItem ? { ...seedItem, id } as Entry : null;
}

export async function getContentById(section: Section, id: string): Promise<Entry | null> {
  if (!Object.hasOwn(fields, section) || !/^[a-z0-9-]{1,100}$/.test(id)) {
    return null;
  }
  const latest = await readRevisionState(section, id);
  if (latest) {
    if (latest.state.deleted) return null;
    return latest.state.record ? {...latest.state.record, id} : null;
  }
  return getLegacyContentById(section, id);
}

export async function getAdminContentById(
  section: Section,
  id: string,
): Promise<{record: Entry | null; revision: string; deleted: boolean}> {
  if (!Object.hasOwn(fields, section) || !/^[a-z0-9-]{1,100}$/.test(id)) {
    return {record: null, revision: "", deleted: false};
  }
  const latest = await readRevisionState(section, id);
  if (latest) {
    return {
      record: latest.state.deleted || !latest.state.record
        ? null : {...latest.state.record, id},
      revision: revisionToken(latest.state),
      deleted: latest.state.deleted,
    };
  }
  const legacy = await getLegacyContentById(section, id);
  return legacy
    ? {record: legacy, revision: LEGACY_REVISION, deleted: false}
    : {record: null, revision: "", deleted: false};
}

// Publish an already-committed R2 revision to KV. Callers must commit the
// revision in concurrency.ts first; retrying the same operation republishes
// idempotently after a partial KV failure.
export async function publishCommitted(section: Section, id: string, entry: Entry | null) {
  if (!Object.hasOwn(fields, section) || !/^[a-z0-9-]{1,100}$/.test(id)) {
    throw new Error("Invalid record");
  }
  const storage = getStorage();
  const key = `${section}/${id}.json`;
  if (entry) await prepareIndex(section,id,entry);
  await storage.put(key, entry);
  generation++;
  recent.delete(section);
  recent.delete(section+":live");
  recent.delete(section+":past");
  if (section === "programs") {
    recent.delete("programs:live:"+PROGRAM_SUMMARY_CANDIDATE_LIMIT);
    recent.delete("programs:past:"+PROGRAM_SUMMARY_CANDIDATE_LIMIT);
  }
}
