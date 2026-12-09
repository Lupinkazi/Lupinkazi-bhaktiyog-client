import "server-only";
import { connection } from "next/server";
import { seeds } from "@/data/content-seed";
import { getStorage } from "./storage";

export type Section = keyof typeof seeds;
export type Entry = Record<string,string>;
export const fields = {
  "jyotish-consultation": ["title","description"],
  publications: ["title","category","cover","description"],
  gallery: ["title","category","src","summary","description"],
  programs: ["title","shortTitle","thumbnail","videoUrl","status"]
};
export const labels: Entry = { title:"शीर्षक", description:"विवरण", category:"वर्ग", cover:"आवरण चित्र", src:"तस्बिर", thumbnail:"कार्यक्रमको चित्र", summary:"छोटो परिचय", shortTitle:"छोटो शीर्षक", videoUrl:"भिडियो लिङ्क", status:"स्थिति" };

export async function listContent(section: Section): Promise<Entry[]> {
  const records = new Map<string,Entry>();
  seeds[section].forEach((item,index) => {
    const id = "id" in item ? item.id : "seed-"+index;
    records.set(id,{...item,id} as Entry);
  });
  
  await connection();
  
  const storage = getStorage();
  const prefix = `${section}/`;
  const keys = await storage.list(prefix);
  
  // Batch KV reads with controlled concurrency (10 concurrent requests)
  const batchSize = 10;
  for (let i = 0; i < keys.length; i += batchSize) {
    const batch = keys.slice(i, i + batchSize);
    const results = await Promise.all(
      batch.map(async (key) => {
        const item = await storage.get(key);
        const id = key.replace(prefix, "").replace(".json", "");
        return { id, item };
      })
    );
    
    for (const { id, item } of results) {
      if (item === null) {
        records.delete(id);
      } else {
        records.set(id, item);
      }
    }
  }
  
  return [...records.values()];
}

export async function getContentById(section: Section, id: string): Promise<Entry | null> {
  if (!Object.hasOwn(fields, section) || !/^[a-z0-9-]{1,100}$/.test(id)) {
    return null;
  }
  
  // Check seed content first
  const seedItem = seeds[section].find((item, index) => 
    ("id" in item && (item as Entry).id === id) || `seed-${index}` === id
  );
  
  const storage = getStorage();
  const key = `${section}/${id}.json`;
  const stored = await storage.get(key);
  
  // Null in storage means explicitly deleted
  if (stored === null && seedItem) {
    return null;
  }
  
  // Return stored version if exists, otherwise seed
  return stored || (seedItem ? { ...seedItem, id } as Entry : null);
}

export async function persist(section: Section, id: string, entry: Entry | null) {
  if (!Object.hasOwn(fields, section) || !/^[a-z0-9-]{1,100}$/.test(id)) {
    throw new Error("Invalid record");
  }
  
  const storage = getStorage();
  const key = `${section}/${id}.json`;
  await storage.put(key, entry);
}
