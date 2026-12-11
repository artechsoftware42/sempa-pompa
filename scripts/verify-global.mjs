import sharedClient from "./shared-list-test-client.cjs";
import env from "@next/env";
import assert from "node:assert/strict";
import {writeFile} from "node:fs/promises";
env.loadEnvConfig(process.cwd());
const base="http://localhost:3000";
const login=await fetch(base+"/api/admin/login",{method:"POST",headers:{Origin:base,"Content-Type":"application/json"},body:JSON.stringify({username:process.env.ADMIN_USERNAME,password:process.env.ADMIN_PASSWORD})});assert.equal(login.status,200);
const headers={Origin:base,"Content-Type":"application/json",Cookie:login.headers.get("set-cookie").split(";")[0]};
async function get(){const response=await fetch(base+"/api/admin/global",{headers});assert.equal(response.status,200);return (await response.json()).records;}
async function put(body,status=200){if(status===200)body=sharedClient.buildSharedRequest("global",await get(),body);const response=await fetch(base+"/api/admin/global",{method:"PUT",headers,body:JSON.stringify(body)}),data=await response.json();assert.equal(response.status,status,JSON.stringify(data));return data;}
const original=await get();assert.equal(original.length,24);await writeFile("data/d1/global/before-verification.json",JSON.stringify(original,null,2));
let records=original;const changed=[];
try{
 records=(await put({updates:original})).records;
 const fixed=structuredClone(records.find(row=>row.section==="hero"&&row.locale==="es"));fixed.content.statistics.pop();await put({updates:[fixed]},400);
 const route=structuredClone(records.find(row=>row.section==="export_corridors"&&row.locale==="es"));route.content.cards.push({...route.content.cards[0],id:"not-fixed"});await put({updates:[route]},400);
 const shared=records.find(row=>row.section==="global_presence"&&row.locale==="es");await put({updates:[{...shared,content:{heading:{title:"Not allowed"}}}]},400);
 const cases=structuredClone(records.find(row=>row.section==="case_studies"&&row.locale==="es"));
 const invalid=structuredClone(cases);invalid.content.sectors=invalid.content.sectors.filter(item=>item.id!=="fire-protection");await put({updates:[invalid]},400);
 const unsafe=structuredClone(cases);unsafe.content.button.href="javascript:alert(1)";await put({updates:[unsafe]},400);
 cases.content.sectors.push({id:"verification-sector",label:"Verification sector"});
 cases.content.projects.unshift({...cases.content.projects[0],id:"verification-project",country:"Verification Country",description:"Verification project description",sectorId:"verification-sector",hover:{title:"Verification title",model:"Verification model",summary:"Verification summary",specification:"Verification specification"}});
 cases.content.images.projectImages["verification-project"]="/global/global-partnership.webp";
 cases.content.button={text:"Verification View All",href:"/contact"};
 changed.push("case_studies");
 records=(await put({updates:[cases],mediaUpdates:[{section:"case_studies",content:{images:cases.content.images},revision:cases.mediaRevision}]})).records;
 assert.equal(records.find(row=>row.section==="case_studies"&&row.locale==="en").content.projects.length,4);
 assert(records.filter(row=>row.section==="case_studies").every(row=>row.content.images.projectImages["verification-project"]==="/global/global-partnership.webp"));
 const html=await (await fetch(base+"/global?lang=es")).text();assert(html.includes("Verification Country"));assert(html.includes("Verification model"));assert(html.includes("Verification View All"));assert(html.includes("/contact"));const markup=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,"");assert(!markup.includes("{countries}"));assert(!markup.includes("{continents}"));
 const stale=cases;await put({updates:[stale]},409);
 const reordered=structuredClone(records.find(row=>row.section==="case_studies"&&row.locale==="es"));reordered.content.projects.reverse();reordered.content.sectors.reverse();
 records=(await put({updates:[reordered]})).records;assert.equal(records.find(row=>row.section==="case_studies"&&row.locale==="es").content.projects.at(-1).id,"verification-project");
 const logistics=structuredClone(records.find(row=>row.section==="partnership_logistics"&&row.locale==="es"));logistics.content.files.certificate="/foundry/foundry-capabilities-2026-v1.pdf";logistics.content.blocks[0].title="Verification logistics";
 changed.push("partnership_logistics");records=(await put({updates:[logistics],mediaUpdates:[{section:"partnership_logistics",content:{images:logistics.content.images,files:logistics.content.files},revision:logistics.mediaRevision}]})).records;
 assert(records.filter(row=>row.section==="partnership_logistics").every(row=>row.content.files.certificate==="/foundry/foundry-capabilities-2026-v1.pdf"));
 const form=structuredClone(records.find(row=>row.section==="export_inquiry"&&row.locale==="es"));form.content.fields.companyName="Verification company";form.content.submission.buttonText="Verification send";
 changed.push("export_inquiry");records=(await put({updates:[form]})).records;
 const after=await (await fetch(base+"/global?lang=es")).text();assert(after.includes("Verification company"));assert(after.includes("Verification send"));assert(after.includes("Verification logistics"));
 const wrong=structuredClone(records.find(row=>row.section==="export_inquiry"&&row.locale==="es"));delete wrong.content.fields.companyName;await put({updates:[wrong]},400);
 console.log("PASS: 24 records; fixed cards/component reference, addable sectors/projects, relation guards, shared media/PDF, locale isolation, reordering, stale revisions, common CTA and fixed form keys.");
}finally{
 records=await get();if(changed.length){const updates=changed.map(section=>({section,locale:"es",content:original.find(row=>row.section===section&&row.locale==="es").content,revision:records.find(row=>row.section===section&&row.locale==="es").revision}));
 const mediaUpdates=changed.filter(section=>["case_studies","partnership_logistics"].includes(section)).map(section=>{const row=original.find(row=>row.section===section),content={images:row.content.images};if(row.content.files)content.files=row.content.files;return {section,content,revision:records.find(row=>row.section===section).mediaRevision};});
 await put({updates,mediaUpdates});}
 const restored=await get();for(const row of restored)assert.deepEqual(row.content,original.find(item=>item.section===row.section&&item.locale===row.locale).content);
 console.log("PASS: Temporary edits restored; original Global content preserved.");
}

