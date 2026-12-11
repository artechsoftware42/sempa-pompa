import sharedClient from "./shared-list-test-client.cjs";
import env from "@next/env";
import assert from "node:assert/strict";
import {writeFile} from "node:fs/promises";
env.loadEnvConfig(process.cwd());
const base="http://localhost:3000";
const login=await fetch(base+"/api/admin/login",{method:"POST",headers:{Origin:base,"Content-Type":"application/json"},body:JSON.stringify({username:process.env.ADMIN_USERNAME,password:process.env.ADMIN_PASSWORD})});
assert.equal(login.status,200,"Admin login");
const cookie=login.headers.get("set-cookie").split(";")[0],headers={Cookie:cookie,Origin:base,"Content-Type":"application/json"};
async function get(){const r=await fetch(base+"/api/admin/foundry",{headers});assert.equal(r.status,200);return (await r.json()).records;}
async function put(body,status=200){if(status===200)body=sharedClient.buildSharedRequest("foundry",await get(),body);const r=await fetch(base+"/api/admin/foundry",{method:"PUT",headers,body:JSON.stringify(body)});const result=await r.json();assert.equal(r.status,status,JSON.stringify(result));return result;}
const original=await get();
assert.equal(original.length,36);
assert(original.filter(x=>x.section==="engineering_analytics").every(x=>x.content.alloyComparison.parameters.length>0));
await writeFile("data/d1/foundry/before-verification.json",JSON.stringify(original,null,2));
const changed=[];let current=original;
try{
 // Validate every existing locale/section in one atomic request.
 const baseline=await put({updates:original.map(x=>({section:x.section,locale:x.locale,content:x.content,revision:x.revision}))});
 current=baseline.records;
 const fixed=current.find(x=>x.section==="hero"&&x.locale==="es");
 const bad=structuredClone(fixed);bad.content.routes.pop();
 await put({updates:[bad]},400);
 const analytics=current.find(x=>x.section==="engineering_analytics"&&x.locale==="es");
 await put({updates:[{...analytics,content:{title:"Not allowed"}}]},400);
 const print=current.find(x=>x.section==="printing"&&x.locale==="es"),newPrint=structuredClone(print);
 newPrint.content.cards.push({...newPrint.content.cards[0],id:"verification-print",title:"Verification card"});
 newPrint.content.images.cardImages["verification-print"]="/foundry/DSC05461.webp";
 changed.push({section:"printing",locale:"es"});
 current=(await put({updates:[newPrint],mediaUpdates:[{section:"printing",content:{images:newPrint.content.images},revision:print.mediaRevision}]})).records;
 assert(current.filter(x=>x.section==="printing").every(x=>x.content.images.cardImages["verification-print"]==="/foundry/DSC05461.webp"));
 assert.equal(current.find(x=>x.section==="printing"&&x.locale==="en").content.cards.length,3);
 const esPrint=current.find(x=>x.section==="printing"&&x.locale==="es");
 assert.equal(esPrint.content.cards.length,3);
 const casting=current.find(x=>x.section==="casting_examples"&&x.locale==="es"),badFilter=structuredClone(casting);
 badFilter.content.filters=badFilter.content.filters.filter(x=>x.id!=="filter-1");
 await put({updates:[badFilter]},400);
 const validCasting=structuredClone(casting);
 validCasting.content.filters.push({id:"verification-filter",label:"Verification filter"});
 validCasting.content.parts[0].filterId="verification-filter";
 changed.push({section:"casting_examples",locale:"es"});
 current=(await put({updates:[validCasting]})).records;
 for(const [section,mutate] of [
  ["production_capacity",c=>c.rows.push({...c.rows[0],id:"verification-row",process:"Verification process"})],
  ["materials",c=>c.inHouse.items.push({...c.inHouse.items[0],id:"verification-material",name:"Verification material"})],
  ["quality_documentation",c=>{c.rows.push({...c.rows[0],id:"verification-quality",category:"Verification category"});c.packageOptions.push("Verification package");}]
 ]){
  const row=structuredClone(current.find(x=>x.section===section&&x.locale==="es"));mutate(row.content);
  changed.push({section,locale:"es"});current=(await put({updates:[row]})).records;
 }
 // Reordering preserves stable IDs/media; no text is split into animation inputs.
 const row=structuredClone(current.find(x=>x.section==="printing"&&x.locale==="es"));row.content.cards.reverse();
 current=(await put({updates:[row]})).records;
 assert.equal(current.find(x=>x.section==="printing"&&x.locale==="es").content.cards[0].id,"verification-print");
 const stale={...esPrint,content:esPrint.content};await put({updates:[stale]},409);
 const response=await fetch(base+"/foundry?lang=es");assert.equal(response.status,200);
 const html=await response.text();assert(html.includes("Verification card"));assert(html.includes("Verification process"));assert(html.includes("Verification package"));
 console.log("PASS: 36 records, fixed slots, editable analytics, addable rows/materials/cards/filters/packages, shared media, locale isolation, reorder, stale revision and public rendering.");
}finally{
 // Restore exactly the sections changed by this test, with current revisions.
 current=await get();
 const updates=changed.map(({section,locale})=>({section,locale,content:original.find(x=>x.section===section&&x.locale===locale).content,revision:current.find(x=>x.section===section&&x.locale===locale).revision}));
 if(updates.length){
  const images=original.find(x=>x.section==="printing"&&x.locale==="es").content.images;
  await put({updates,mediaUpdates:[{section:"printing",content:{images},revision:current.find(x=>x.section==="printing").mediaRevision}]});
 }
 const restored=await get();for(const row of restored)assert.deepEqual(row.content,original.find(x=>x.section===row.section&&x.locale===row.locale).content);
 console.log("PASS: All test edits restored; original D1 content preserved.");
}

