import { createHash } from "node:crypto";
import { cache } from "react";
import "server-only";
import { connection } from "next/server";
import { seeds } from "@/data/content-seed";
import { getStorage, isTombstone } from "./storage";

export type Section = keyof typeof seeds;
export type Entry = Record<string,string>;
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
  if (section !== "programs" && !await kv.get(catalog)) await kv.put(catalog,{value});
  if (!await kv.get(pointer)) await kv.put(pointer,{id});
}

export async function categories(section: "gallery" | "publications", cursor?: string) {
  await connection();
  const kv = getStorage();
  const {keys,next} = await kv.page("groups/v1/"+section+"/",cursor,50);
  const values = keys.length ? await kv.many(keys) : new Map<string,null>();
  const labels = new Set(seeds[section].map(row => row.category));
  for (const entry of values.values()) {
    if (entry && !isTombstone(entry) && entry.value) labels.add(entry.value);
  }
  return {labels:[...labels],next};
}

type Page = {rows: Entry[]; next?: string};
const recent = new Map<string, {expires: number; page: Page}>();
let generation = 0;

// Only completed, public first pages live beyond a render. Never cache admin reads.
export const contentPage = cache(async (section: Section, cursor?: string, admin = false, group?: string): Promise<Page> => {
  await connection();
  if (cursor && (typeof cursor !== "string" || cursor.length > 2048)) throw new Error("Invalid cursor");
  if (group && (typeof group !== "string" || group.length > 2000)) throw new Error("Invalid group");
  const cacheKey = group ? section + ":" + group : section;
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
  const limit = group && section === "programs" ? 12 : admin ? 25 : 20;
  const page = await storage.page(source, cursor || undefined, limit - keys.length);
  for (const candidate of page.keys) {
    const key = prefix + candidate.slice(source.length);
    if (!defaults.has(key) && /^[a-z0-9-]{1,100}\.json$/.test(key.slice(prefix.length))) keys.push(key);
  }
  const records = keys.length ? await storage.many(keys) : new Map<string, null>();
  const rows: Entry[] = [];
  for (const key of keys) {
    const item = records.get(key) ?? defaults.get(key);
    if (!item || isTombstone(item)) continue;
    const id = key.slice(prefix.length,-5);
    const row: Entry = {id};
    for (const field of [...fields[section], "icon", "focus"]) {
      if (typeof item[field] === "string") row[field] = item[field];
    }
    if (!group || groupOf(section,row) === group) rows.push(row);
  }
  const result = {rows,next:page.next};
  if (cacheable && epoch === generation) recent.set(cacheKey,{page:result,expires:Date.now()+15000});
  return result;
});

export const programSummaries = cache(async () => {
  const pages = await Promise.all((["live","past"] as const).map(status =>
    contentPage("programs",undefined,false,status)));
  const rows = pages.flatMap(page => page.rows);
  return (["live","past"] as const).flatMap(status =>
    rows.filter(row => row.status === status).slice(0,8)
      .map(({id,shortTitle,thumbnail}) => ({id,shortTitle,thumbnail,status})));
});

export async function getContentById(section: Section, id: string): Promise<Entry | null> {
  if (!Object.hasOwn(fields, section) || !/^[a-z0-9-]{1,100}$/.test(id)) {
    return null;
  }
  
  const storage = getStorage();
  const key = `${section}/${id}.json`;
  const stored = await storage.get(key);
  
  // Check if explicitly deleted
  if (isTombstone(stored)) {
    return null;
  }
  
  // Return stored version if exists
  if (stored !== null) {
    return stored;
  }
  
  // Fall back to seed content
  const seedItem = seeds[section].find((item, index) => 
    ("id" in item ? item.id : `seed-${index}`) === id
  );
  
  return seedItem ? { ...seedItem, id } as Entry : null;
}

export async function persist(section: Section, id: string, entry: Entry | null) {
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
}
