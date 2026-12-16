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

type Page = {rows: Entry[]; next?: string};
const recent = new Map<Section, {expires: number; page: Page}>();
let generation = 0;

// Only completed, public first pages live beyond a render. Never cache admin reads.
export const contentPage = cache(async (section: Section, cursor?: string, admin = false): Promise<Page> => {
  await connection();
  if (cursor && (typeof cursor !== "string" || cursor.length > 2048)) throw new Error("Invalid cursor");
  const previous = recent.get(section);
  if (!admin && !cursor && previous && previous.expires > Date.now()) return previous.page;
  const epoch = generation;
  const storage = getStorage();
  const prefix = section + "/";
  const defaults = new Map<string, Entry>();
  seeds[section].forEach((item,index) => {
    const id = "id" in item ? item.id : "seed-" + index;
    defaults.set(prefix + id + ".json", {...item,id} as Entry);
  });
  const keys = cursor ? [] : [...defaults.keys()];
  const page = await storage.page(prefix, cursor || undefined, (admin ? 25 : 20) - keys.length);
  for (const key of page.keys) {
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
    rows.push(row);
  }
  const result = {rows,next:page.next};
  if (!admin && !cursor && epoch === generation) recent.set(section,{page:result,expires:Date.now()+15000});
  return result;
});

export const programSummaries = cache(async () => {
  const {rows} = await contentPage("programs");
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
  await storage.put(key, entry);
  generation++;
  recent.delete(section);
}
