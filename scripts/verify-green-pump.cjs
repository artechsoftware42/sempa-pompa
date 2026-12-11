const fs=require("fs"),assert=require("node:assert/strict"),{buildSharedRequest}=require("./shared-list-test-client.cjs");require("@next/env").loadEnvConfig(process.cwd());
(async()=>{
 const base="http://localhost:3000",login=await fetch(base+"/api/admin/login",{method:"POST",headers:{Origin:base,"Content-Type":"application/json"},body:JSON.stringify({username:process.env.ADMIN_USERNAME,password:process.env.ADMIN_PASSWORD})});assert.equal(login.status,200);
 const headers={Origin:base,"Content-Type":"application/json",Cookie:login.headers.get("set-cookie").split(";")[0]},url=base+"/api/admin/green-pump";
 const get=async()=>{const r=await fetch(url,{headers});assert.equal(r.status,200);return (await r.json()).records;};
 const put=async(body,status=200)=>{if(status===200)body=buildSharedRequest("green-pump",await get(),body);const r=await fetch(url,{method:"PUT",headers,body:JSON.stringify(body)}),d=await r.json();assert.equal(r.status,status,JSON.stringify(d));return d.records;};
 const original=await get();assert.equal(original.length,28);fs.mkdirSync(".tmp/green-pump",{recursive:true});fs.writeFileSync(".tmp/green-pump/before-verification.json",JSON.stringify(original,null,2));const changed=new Set();let current=original;
 const edit=(section,locale="tr")=>structuredClone(current.find(x=>x.section===section&&x.locale===locale));
 try{
  current=await put({updates:original});
  const bad=edit("hero");bad.content.cards.pop();await put({updates:[bad]},400);
  const one=edit("sustainable_manufacturing");one.content.benefits.reverse();await put({updates:[one]},400);
  let next=edit("sustainable_manufacturing");next.content.benefits.push({id:"verification-benefit",title:"Doğrulama Kartı",description:"Doğrulama açıklaması",label:"Doğrulama etiketi",value:"Doğrulama değeri"});changed.add(next.section);
  current=await put({updates:[next]});assert(current.filter(x=>x.section===next.section).every(x=>x.content.benefits.length===6&&x.content.benefits.at(-1).id==="verification-benefit"));
  next=edit("sustainable_manufacturing","es");next.content.benefits.reverse();current=await put({updates:[next]});assert(current.filter(x=>x.section===next.section).every(x=>x.content.benefits[0].id==="verification-benefit"));
  next=edit("energy_efficiency");next.content.left.tags.push("Doğrulama etiketi");changed.add(next.section);current=await put({updates:[next]});assert(current.filter(x=>x.section===next.section).every(x=>x.content.left.tags.length===7));
  next=edit("hero");next.content.heading.titleLine1="Doğrulama başlığı";next.content.images.poster="/green-pump/01.jpg";changed.add(next.section);
  current=await put({updates:[next],mediaUpdates:[{section:next.section,content:{images:next.content.images,videos:next.content.videos},revision:next.mediaRevision}]});
  assert(current.filter(x=>x.section==="hero").every(x=>x.content.images.poster==="/green-pump/01.jpg"));
  assert.equal(current.find(x=>x.section==="hero"&&x.locale==="en").content.heading.titleLine1,original.find(x=>x.section==="hero"&&x.locale==="en").content.heading.titleLine1);
  const html=await(await fetch(base+"/green-pump?lang=tr")).text();assert(html.includes("Doğrulama başlığı"));assert(html.includes("Doğrulama Kartı"));
  await put({updates:[next]},409);
  next=edit("sustainable_manufacturing");next.content.benefits=[];current=await put({updates:[next]});assert(current.filter(x=>x.section===next.section).every(x=>x.content.benefits.length===0));
  const empty=await fetch(base+"/green-pump?lang=tr");assert.equal(empty.status,200);
  console.log("PASS: 28 records, fixed purple cards, shared benefit/tag add-reorder-remove, empty carousel, independent translations, shared media, stale revisions and public rendering.");
 }finally{
  current=await get();const updates=original.filter(x=>changed.has(x.section)).map(x=>({...x,revision:current.find(r=>r.section===x.section&&r.locale===x.locale).revision}));
  const hero=original.find(x=>x.section==="hero");if(updates.length)await put({updates,mediaUpdates:changed.has("hero")?[{section:"hero",content:{images:hero.content.images,videos:hero.content.videos},revision:current.find(x=>x.section==="hero").mediaRevision}]:[]});
  current=await get();for(const row of current)assert.deepEqual(row.content,original.find(x=>x.section===row.section&&x.locale===row.locale).content);
  console.log("PASS: temporary edits restored; Green Pump content preserved.");
 }
 for(const locale of ["en","tr","es","ru"]){const r=await fetch(base+"/green-pump?lang="+locale);assert.equal(r.status,200);const html=await r.text(),data=require("../src/lib/content/green-pump-defaults.json")[locale];assert(html.includes(data.hero.heading.titleLine1));assert(html.includes(data.carbon_footprint.overview.title));assert(html.includes(data.sustainable_manufacturing.heading.title));assert(html.includes(data.green_approach.heading.title));}
 console.log("PASS: all four public languages render their saved content.");
})().catch(e=>{console.error(e);process.exitCode=1;});
