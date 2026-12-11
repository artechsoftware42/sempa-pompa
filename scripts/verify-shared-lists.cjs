const shared=require("./shared-list-test-client.cjs");
const {listLayouts,atListPath,applySharedList,seedNewListCopy}=require("../src/lib/content/shared-lists.ts");
const {LOCALES}=require("../src/lib/content/about-us.ts");
const {withoutMedia}=require("../src/lib/content/shared-media.ts");
const assert=require("node:assert/strict"),fs=require("node:fs");require("@next/env").loadEnvConfig(process.cwd());
(async()=>{
 const base="http://localhost:3000",login=await fetch(base+"/api/admin/login",{method:"POST",headers:{Origin:base,"Content-Type":"application/json"},body:JSON.stringify({username:process.env.ADMIN_USERNAME,password:process.env.ADMIN_PASSWORD})});assert.equal(login.status,200);
 const headers={Origin:base,"Content-Type":"application/json",Cookie:login.headers.get("set-cookie").split(";")[0]};
 for(const page of ["about-us","career","contact","e-mission","e-service","faq"]){
  const url=base+"/api/admin/"+page,get=async()=>{const r=await fetch(url,{headers});assert.equal(r.status,200);return (await r.json()).records;},put=async(body,expected=200)=>{const r=await fetch(url,{method:"PUT",headers,body:JSON.stringify(body)}),data=await r.json();assert.equal(r.status,expected,JSON.stringify(data));return data.records;};
  const original=await get();fs.mkdirSync(".tmp/shared-lists/api-tests",{recursive:true});fs.writeFileSync(".tmp/shared-lists/api-tests/"+page+".json",JSON.stringify(original));
  const candidates=original.filter(row=>row.locale==="tr").flatMap(row=>Object.keys(listLayouts(page,row.section,row.content)).map(raw=>({row,path:JSON.parse(raw)}))).filter(x=>!x.path.includes("photos")&&atListPath(x.row.content,x.path)?.length);
  const chosen=candidates.find(x=>x.path.at(-1)==="regions")??candidates.find(x=>x.path.at(-1)==="answers")??candidates.find(x=>x.path.at(-1)==="keywords")??candidates.find(x=>x.path.at(-1)==="options")??candidates[0];assert(chosen,"Addable list exists: "+page);
  const {row,path}=chosen,items=atListPath(row.content,path),value=structuredClone(items.at(-1));if(value&&typeof value==="object")value.id="verification-shared-"+Date.now();
  const op={section:row.section,locale:"tr",path,change:{kind:"insert",index:items.length,value}};
  const sectionRecords=original.filter(x=>x.section===row.section),contents=Object.fromEntries(sectionRecords.map(x=>[x.locale,x.content])),changed=applySharedList(page,contents,op);
  const request={updates:sectionRecords.map(x=>({...x,content:withoutMedia(changed[x.locale])})),listOperations:[op]};
  let current=original,changedOnServer=false;
  try{
   await put({updates:[request.updates.find(x=>x.locale==="tr")]},400);
   current=await put(request);changedOnServer=true;
   for(const locale of LOCALES){const actual=atListPath(current.find(x=>x.section===row.section&&x.locale===locale).content,path);assert.equal(actual.length,items.length+1);assert.deepEqual(actual.slice(0,-1),atListPath(contents[locale],path));}
   await put(request,409);
   const moved={section:row.section,locale:"en",path,change:{kind:"move",from:items.length,to:path.at(-1)==="regions"?1:0}},currentSection=current.filter(x=>x.section===row.section),next=applySharedList(page,Object.fromEntries(currentSection.map(x=>[x.locale,x.content])),moved);
   current=await put({updates:currentSection.map(x=>({...x,content:withoutMedia(next[x.locale])})),listOperations:[moved]});
   for(const locale of LOCALES)assert.deepEqual(atListPath(current.find(x=>x.section===row.section&&x.locale===locale).content,path)[moved.change.to],value);
   console.log("PASS "+page+": atomic four-language add/move, existing translations, single-language rejection and stale revisions.");
  }finally{
   if(changedOnServer){current=await get();const sectionRows=current.filter(x=>x.section===row.section),actual=atListPath(sectionRows.find(x=>x.locale==="tr").content,path),index=value&&typeof value==="object"?actual.findIndex(x=>x.id===value.id):(actual.length>items.length&&JSON.stringify(actual[0])===JSON.stringify(value)?0:items.length),remove={section:row.section,locale:"tr",path,change:{kind:"remove",index}},next=applySharedList(page,Object.fromEntries(sectionRows.map(x=>[x.locale,x.content])),remove);
    await put({updates:sectionRows.map(x=>({...x,content:withoutMedia(next[x.locale])})),listOperations:[remove]});
   }
   const restored=await get();for(const record of restored)assert.deepEqual(record.content,original.find(x=>x.section===record.section&&x.locale===record.locale).content);
  }
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
