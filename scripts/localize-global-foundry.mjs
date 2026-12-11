import env from "@next/env";
import assert from "node:assert/strict";
import {readFile,writeFile,mkdir} from "node:fs/promises";
import {createHash} from "node:crypto";
env.loadEnvConfig(process.cwd());
const locales=["tr","es","ru"],pages=["global","foundry"],apply=process.argv.includes("--apply");
const endpoint="https://api.cloudflare.com/client/v4/accounts/"+process.env.CLOUDFLARE_ACCOUNT_ID+"/d1/database/"+process.env.CLOUDFLARE_D1_DATABASE_ID+"/query";
async function query(batch){const response=await fetch(endpoint,{method:"POST",headers:{Authorization:"Bearer "+process.env.CLOUDFLARE_API_TOKEN,"Content-Type":"application/json"},body:JSON.stringify({batch})}),data=await response.json();if(!response.ok||!data.success||data.result?.some(row=>!row.success))throw Error("D1 localization request failed; no credentials are logged.");return data.result;}
const skip=new Set(["id","sectorId","filterId","images","videos","files","href","admin","contentSource"]);
const hash=value=>createHash("sha256").update(JSON.stringify(value)).digest("hex");
function translated(value,reference,catalog,locale,counts){
 if(typeof value==="string"){if(value===reference&&catalog[value]?.[locale]&&catalog[value][locale]!==value){counts.changed++;return catalog[value][locale];}if(typeof reference==="string"&&value!==reference)counts.preserved++;return value;}
 if(Array.isArray(value)){return value.map(item=>{const model=Array.isArray(reference)?item&&typeof item==="object"&&"id" in item?reference.find(candidate=>candidate?.id===item.id):reference.find(candidate=>candidate===item):undefined;return model===undefined?item:translated(item,model,catalog,locale,counts);});}
 if(value&&typeof value==="object"){return Object.fromEntries(Object.entries(value).map(([key,item])=>[key,skip.has(key)||!reference||!(key in reference)?item:translated(item,reference[key],catalog,locale,counts)]));}
 return value;
}
const pending=[],snapshots=[],localOutputs=[];
for(const page of pages){
 const defaults=JSON.parse(await readFile("src/lib/content/"+page+"-defaults.json","utf8")),catalog=JSON.parse(await readFile("data/d1/"+page+"/translations.json","utf8"));
 for(const [english,translations] of Object.entries(catalog)){const placeholders=text=>[...text.matchAll(/\{[a-z]+\}/g)].map(match=>match[0]).sort();for(const locale of locales){assert(translations[locale]?.trim());assert.deepEqual(placeholders(translations[locale]),placeholders(english),"Placeholder mismatch");}}
 const rows=await query([{sql:"SELECT section,locale,content FROM "+page+"_content"},{sql:"SELECT section,content FROM "+page+"_media"}]);
 snapshots.push({page,text:rows[0].results,media:rows[1].results,mediaHash:hash(rows[1].results)});
 for(const locale of locales){const count={changed:0,preserved:0};defaults[locale]=translated(defaults[locale],defaults.en,catalog,locale,count);}
 localOutputs.push({page,defaults});
 const totals={changed:0,preserved:0};
 for(const row of rows[0].results){if(!locales.includes(row.locale))continue;const count={changed:0,preserved:0},current=JSON.parse(row.content),content=translated(current,defaults.en[row.section],catalog,row.locale,count);
 totals.changed+=count.changed;totals.preserved+=count.preserved;
 if(count.changed)pending.push({page,section:row.section,locale:row.locale,original:row.content,content:JSON.stringify(content)});
 }
 console.log(page+": "+totals.changed+" translated fields; "+totals.preserved+" existing custom fields preserved.");
}
console.log("Pending locale records: "+pending.length+(apply?" (apply)":" (dry run)"));
if(!apply)process.exit(0);
const stamp=new Date().toISOString().replace(/[:.]/g,"-");
for(const snapshot of snapshots){const dir="data/d1/"+snapshot.page+"/backups";await mkdir(dir,{recursive:true});await writeFile(dir+"/before-localization-"+stamp+".json",JSON.stringify(snapshot,null,2));}
if(pending.length){
 const sql="WITH p AS (SELECT json_extract(value,'$.page') AS page,json_extract(value,'$.section') AS section,json_extract(value,'$.locale') AS locale,json_extract(value,'$.original') AS original FROM json_each(?)) SELECT CASE WHEN ((SELECT COUNT(*) FROM global_content a JOIN p ON p.page='global' AND a.section=p.section AND a.locale=p.locale AND a.content=p.original)+(SELECT COUNT(*) FROM foundry_content a JOIN p ON p.page='foundry' AND a.section=p.section AND a.locale=p.locale AND a.content=p.original))=? THEN 1 ELSE json('conflict') END AS valid";
 await query([{sql,params:[JSON.stringify(pending),pending.length]},...pending.map(row=>({sql:"UPDATE "+row.page+"_content SET content=? WHERE section=? AND locale=?",params:[row.content,row.section,row.locale]}))]);
}
for(const output of localOutputs)await writeFile("src/lib/content/"+output.page+"-defaults.json",JSON.stringify(output.defaults,null,2)+"\n");
for(const snapshot of snapshots){const page=snapshot.page,now=await query([{sql:"SELECT section,locale,content FROM "+page+"_content"},{sql:"SELECT section,content FROM "+page+"_media"}]);
 assert.equal(hash(now[1].results),snapshot.mediaHash,"Shared media changed");
 for(const original of snapshot.text){const row=now[0].results.find(item=>item.section===original.section&&item.locale===original.locale),updated=pending.find(item=>item.page===page&&item.section===row.section&&item.locale===row.locale);assert.equal(row.content,updated?.content??original.content,"Unexpected content change");}
 console.log("Verified "+page+": English, shared media and custom text preserved.");
}
console.log("Localization saved. Re-running is safe and does not replace custom translations.");

