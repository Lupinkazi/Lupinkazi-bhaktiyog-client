// Deterministic staging-only canonical bulk input. No remote calls.
import assert from "node:assert/strict";
const size = Number(process.argv[2] ?? 100);
assert([100,1000,5000].includes(size));
const rows = [];
for (const section of ["gallery","programs","publications","jyotish-consultation"]) {
  for (let i=0;i<size;i++) {
    const id = i<2 ? (section==="programs" ? ["janak-bohara-address","dhulachaur-second-night"][i] : "seed-"+i)
      : "fixture-"+String(i).padStart(4,"0");
    const title = section+" "+id;
    const photo = "/images/about-spiritual.webp";
    const category = i%97===0 ? "Rare" : "Group "+i%3;
    const value = {id,title,description:"Test only",...({
      gallery:{category,src:photo,summary:title,focus:"center"},
      programs:{shortTitle:title,status:i%47===0?"live":"past",thumbnail:photo,videoUrl:"https://www.youtube.com/watch?v=synthetic"},
      publications:{category,cover:photo},
      "jyotish-consultation":{icon:"Heart"}
    })[section]};
    rows.push({key:section+"/"+id+".json",value:JSON.stringify(i===1 || (i>0 && i%101===0)?{__deleted:true}:value)});
  }
}
console.log(JSON.stringify(rows));
