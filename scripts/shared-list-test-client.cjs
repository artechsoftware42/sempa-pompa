const ts=require("typescript"),fs=require("node:fs"),path=require("node:path");
const root=process.cwd();
require.extensions[".ts"]=(mod,file)=>{let src=fs.readFileSync(file,"utf8").replace(/from ["']@\/([^"']+)["']/g,(_,name)=>'from '+JSON.stringify(path.join(root,"src",name)));mod._compile(ts.transpileModule(src,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,file);};
const {copyHistoryYears}=require("../src/lib/content/history.ts");
const {LOCALES}=require("../src/lib/content/about-us.ts");
const {copyAnalyticsNumbers}=require("../src/lib/content/foundry-analytics.ts");
const {isSharedList,applySharedList,synchronizeReferences,seedNewListCopy}=require("../src/lib/content/shared-lists.ts");
const {applyMedia,extractMedia}=require("../src/lib/content/shared-media.ts");
function buildSharedRequest(page,records,body){
 const ops=[],drafts=new Map(records.map(row=>[row.section+":"+row.locale,structuredClone(row.content)]));
 function walk(before,after,section,locale,parts){
  if(Array.isArray(before)&&Array.isArray(after)){
   if(isSharedList(page,section,parts)){
    const ids=[...before,...after].every(x=>x&&typeof x==="object"&&!Array.isArray(x)&&typeof x.id==="string"),cur=structuredClone(before);
    const add=change=>{ops.push({section,locale,path:parts,change});if(change.kind==="insert")cur.splice(change.index,0,change.value);else if(change.kind==="remove")cur.splice(change.index,1);else cur.splice(change.to,0,cur.splice(change.from,1)[0]);};
    if(ids){
     for(let i=cur.length-1;i>=0;i--)if(!after.some(x=>x.id===cur[i].id))add({kind:"remove",index:i});
     after.forEach((item,i)=>{const found=cur.findIndex(x=>x.id===item.id);if(found<0)add({kind:"insert",index:i,value:item});else if(found!==i)add({kind:"move",from:found,to:i});});
    }else{
     after.forEach((item,i)=>{if(JSON.stringify(cur[i])===JSON.stringify(item))return;const found=cur.findIndex((x,n)=>n>i&&JSON.stringify(x)===JSON.stringify(item));if(found>=0)add({kind:"move",from:found,to:i});else add({kind:"insert",index:i,value:item});});
     while(cur.length>after.length)add({kind:"remove",index:cur.length-1});
    }
   }
   after.forEach((item,i)=>{const old=item&&typeof item==="object"&&item.id?before.find(x=>x&&x.id===item.id):before[i];if(old)walk(old,item,section,locale,[...parts,item&&typeof item==="object"&&item.id?{id:item.id}:String(i)]);});
  }else if(before&&after&&typeof before==="object"&&typeof after==="object")for(const key of Object.keys(after))if(key in before)walk(before[key],after[key],section,locale,[...parts,key]);
 }
 const structuredSections=new Set();for(const update of body.updates??[]){if(structuredSections.has(update.section))continue;structuredSections.add(update.section);const before=records.find(row=>row.section===update.section&&row.locale===update.locale);walk(before.content,update.content,update.section,update.locale,[]);}
 for(const op of ops){const all=Object.fromEntries(LOCALES.map(locale=>[locale,drafts.get(op.section+":"+locale)])),next=applySharedList(page,all,op);for(const locale of LOCALES)drafts.set(op.section+":"+locale,next[locale]);}
 for(const update of body.updates??[]){const before=drafts.get(update.section+":"+update.locale);for(const locale of LOCALES)drafts.set(update.section+":"+locale,synchronizeReferences(before,update.content,drafts.get(update.section+":"+locale)));drafts.set(update.section+":"+update.locale,update.content);if(page==="history"&&update.section==="milestones")for(const locale of LOCALES)drafts.set(update.section+":"+locale,copyHistoryYears(update.content,drafts.get(update.section+":"+locale)));if(page==="foundry"&&update.section==="engineering_analytics")for(const locale of LOCALES)drafts.set(update.section+":"+locale,copyAnalyticsNumbers(update.content,drafts.get(update.section+":"+locale)));}
 const sections=new Set(ops.map(op=>op.section));
 for(const section of sections){const original=Object.fromEntries(LOCALES.map(locale=>[locale,records.find(row=>row.section===section&&row.locale===locale).content])),posted=Object.fromEntries(LOCALES.map(locale=>[locale,drafts.get(section+":"+locale)])),seeded=seedNewListCopy(original,posted,ops.filter(op=>op.section===section),page);for(const locale of LOCALES)drafts.set(section+":"+locale,seeded[locale]);}
 const keys=new Set((body.updates??[]).map(row=>row.section+":"+row.locale));for(const section of sections)for(const locale of LOCALES)keys.add(section+":"+locale);
 // A shared relation change must also include its translated peers.
 for(const row of records)if(JSON.stringify(synchronizeReferences(row.content,drafts.get(row.section+":"+row.locale),row.content))!==JSON.stringify(row.content))keys.add(row.section+":"+row.locale);
 if(page==="history")for(const row of records)if(JSON.stringify(row.content)!==JSON.stringify(drafts.get(row.section+":"+row.locale)))keys.add(row.section+":"+row.locale);
 const updates=[...keys].map(key=>{const record=records.find(row=>row.section+":"+row.locale===key),source=body.updates.find(row=>row.section+":"+row.locale===key);return {...record,revision:source?.revision??record.revision,content:drafts.get(key)};});
 return {...body,updates,listOperations:ops};
}
module.exports={buildSharedRequest};
