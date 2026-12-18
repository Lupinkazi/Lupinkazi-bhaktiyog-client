// Offline, additive conversion from canonical KV bulk JSON. Never rewrite originals.
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";

const rows = JSON.parse(readFileSync(process.argv[2],"utf8"));
const indexes = new Map();
for (const {key,value} of rows) {
  if (/^(lookup|groups)\/v1\//.test(key) || key.startsWith("system/")) continue;
  const match = /^(programs|gallery|publications|jyotish-consultation)\/([a-z0-9-]{1,100})\.json$/.exec(key);
  assert(match,"Unexpected source key; review backup before proceeding");
  const [,section,id] = match;
  const row = JSON.parse(value);
  if (row.__deleted || section==="jyotish-consultation") continue;
  const group = section==="programs" ? row.status : row.category;
  assert(typeof group==="string" && group.length && group.length<=2000);
  if (section==="programs") assert(["live","past"].includes(group));
  const token = createHash("sha256").update(group).digest("hex");
  const suffix = section+"/"+token;
  if (section!=="programs") indexes.set("groups/v1/"+suffix,{value:group});
  indexes.set("lookup/v1/"+suffix+"/"+id+".json",{id});
}
console.log(JSON.stringify([...indexes].map(([key,row])=>({key,value:JSON.stringify(row)}))));
