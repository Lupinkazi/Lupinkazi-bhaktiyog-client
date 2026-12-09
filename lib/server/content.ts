import "server-only";
import { connection } from "next/server";
import { mkdir, readdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { seeds } from "@/data/content-seed";

export type Section = keyof typeof seeds;
export type Entry = Record<string,string>;
export const fields = {
  "jyotish-consultation": ["title","description"],
  publications: ["title","category","cover","description"],
  gallery: ["title","category","src","summary","description"],
  programs: ["title","shortTitle","thumbnail","videoUrl","status"]
};
export const labels: Entry = { title:"शीर्षक", description:"विवरण", category:"वर्ग", cover:"आवरण चित्र", src:"तस्बिर", thumbnail:"कार्यक्रमको चित्र", summary:"छोटो परिचय", shortTitle:"छोटो शीर्षक", videoUrl:"भिडियो लिङ्क", status:"स्थिति" };
const root = process.env.ADMIN_CONTENT_DIR || path.join(process.cwd(), ".admin-content");

export async function listContent(section: Section): Promise<Entry[]> {
  const records = new Map<string,Entry>();
  seeds[section].forEach((item,index) => {
    const id = "id" in item ? item.id : "seed-"+index;
    records.set(id,{...item,id} as Entry);
  });
  if (process.env.GITHUB_PAGES === "true") return [...records.values()];
  await connection();
  const dir = path.join(root,section);
  let files;
  try { files = await readdir(dir); } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [...records.values()];
    throw error;
  }
  for (const file of files.filter(name => name.endsWith(".json"))) {
    const item = JSON.parse(await readFile(path.join(dir,file),"utf8"));
    const id = file.slice(0,-5);
    if (item === null) records.delete(id); else records.set(id,item);
  }
  return [...records.values()];
}

export async function persist(section: Section,id:string,entry:Entry|null) {
  if (!Object.hasOwn(fields,section) || !/^[a-z0-9-]{1,100}$/.test(id)) throw new Error("Invalid record");
  const dir = path.join(root,section);
  await mkdir(dir,{recursive:true,mode:0o700});
  const temp = path.join(dir,randomUUID()+".tmp");
  await writeFile(temp,JSON.stringify(entry),{mode:0o600});
  await rename(temp,path.join(dir,id+".json"));
}
