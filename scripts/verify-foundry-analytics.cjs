require("./shared-list-test-client.cjs");
const fs=require("node:fs"),assert=require("node:assert/strict"),{buildSharedRequest}=require("./shared-list-test-client.cjs"),{normalizeAnalytics,analyticsNumbers}=require("../src/lib/content/foundry-analytics.ts");
require("@next/env").loadEnvConfig(process.cwd());
(async()=>{
 const base="http://localhost:3000",login=await fetch(base+"/api/admin/login",{method:"POST",headers:{Origin:base,"Content-Type":"application/json"},body:JSON.stringify({username:process.env.ADMIN_USERNAME,password:process.env.ADMIN_PASSWORD})});assert.equal(login.status,200);
 const headers={Origin:base,"Content-Type":"application/json",Cookie:login.headers.get("set-cookie").split(";")[0]},url=base+"/api/admin/foundry";
 const get=async()=>{const r=await fetch(url,{headers});assert.equal(r.status,200);return (await r.json()).records;};
 async function put(body,status=200){if(status===200)body=buildSharedRequest("foundry",await get(),body);const r=await fetch(url,{method:"PUT",headers,body:JSON.stringify(body)}),data=await r.json();assert.equal(r.status,status,JSON.stringify(data));return data.records;}
 const original=await get();fs.writeFileSync(".tmp/foundry-analytics/before-api-test.json",JSON.stringify(original,null,2));let current=original,changed=false;
 const row=records=>structuredClone(records.find(x=>x.section==="engineering_analytics"&&x.locale==="tr"));
 try{
  let next=row(current),a=next.content.alloyComparison;
  a.parameters.push({id:"verification-param",label:"Test parametresi",title:"Test grafiği",description:"Test açıklaması",unit:"MPa",axisMinimum:0,axisMaximum:100,ticks:[{id:"tick-test-0",value:0},{id:"tick-test-1",value:100}],rangeNote:"Test aralığı"});
  a.alloys.push({id:"verification-alloy",name:"EN-TEST",values:{}});next.content=normalizeAnalytics(next.content);
  next.content.alloyComparison.alloys.at(-1).values["verification-param"]={first:"20",second:"40"};
  current=await put({updates:[next]});changed=true;
  let rows=current.filter(x=>x.section==="engineering_analytics");
  assert.equal(new Set(rows.map(x=>analyticsNumbers(x.content))).size,1);
  for(const record of rows){const c=record.content.alloyComparison;assert(c.parameters.some(p=>p.id==="verification-param"));assert(c.alloys.some(p=>p.id==="verification-alloy"));assert.deepEqual(c.alloys.at(-1).values["verification-param"],{first:"20",second:"40"});}
  for(const record of original.filter(x=>x.section==="engineering_analytics"))assert.equal(current.find(x=>x.section===record.section&&x.locale===record.locale).content.alloyComparison.parameters[0].title,record.content.alloyComparison.parameters[0].title);
  next=row(current);next.content.alloyComparison.parameters.reverse();next.content.alloyComparison.alloys.reverse();next.content.alloyComparison.parameters[0].ticks.splice(1,0,{id:"tick-test-50",value:50});next.content=normalizeAnalytics(next.content);next.content.sandEcology.percentage=91;
  current=await put({updates:[next]});
  rows=current.filter(x=>x.section==="engineering_analytics");
  assert.equal(new Set(rows.map(x=>analyticsNumbers(x.content))).size,1);
  for(const record of rows){assert.equal(record.content.alloyComparison.parameters[0].id,"verification-param");assert.equal(record.content.alloyComparison.alloys[0].id,"verification-alloy");assert.equal(record.content.sandEcology.percentage,91);}
  const invalid=row(current);invalid.content.alloyComparison.alloys[0].values["verification-param"]={first:"40",second:"20"};await put(buildSharedRequest("foundry",current,{updates:[invalid]}),400);
  const oneLanguage=row(current);oneLanguage.content.alloyComparison.alloys[0].values["verification-param"]={first:"25",second:""};await put({updates:[oneLanguage]},400);
  next=row(current);next.content.alloyComparison.parameters=next.content.alloyComparison.parameters.filter(p=>p.id!=="verification-param");next.content=normalizeAnalytics(next.content);current=await put({updates:[next]});
  assert(current.filter(x=>x.section==="engineering_analytics").every(x=>!Object.values(x.content.alloyComparison.alloys).some(a=>"verification-param" in a.values)));
  console.log("PASS: shared parameter/metal/tick add, range values, reordering, numeric sync, translation preservation, range validation and parameter removal.");
 }finally{
  if(changed){current=await get();const updates=original.filter(x=>x.section==="engineering_analytics").map(x=>({...x,revision:current.find(r=>r.section===x.section&&r.locale===x.locale).revision}));await put({updates});}
  current=await get();for(const r of current)assert.deepEqual(r.content,original.find(x=>x.section===r.section&&x.locale===r.locale).content);
  console.log("PASS: all temporary analytics edits restored.");
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
