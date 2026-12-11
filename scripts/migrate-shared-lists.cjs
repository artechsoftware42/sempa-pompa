const fs=require("fs"),ts=require("typescript");require.extensions[".ts"]=(module,file)=>module._compile(ts.transpileModule(fs.readFileSync(file,"utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,file);
require("@next/env").loadEnvConfig(process.cwd());
const {reconcileSharedSections}=require("../src/lib/content/shared-lists.ts");
const configs={sustainability:["sustainability_content","sustainability_media"],quality:["quality_content","quality_media"],media:["media_content","media_media"],"about-us":["about_us","about_us_media"],career:["career_content","career_media"],contact:["contact_content","contact_media"],"e-mission":["emission_content","emission_media"],"e-service":["eservice_content","eservice_media"],faq:["faq_content","faq_media"],foundry:["foundry_content","foundry_media"],global:["global_content","global_media"],"green-pump":["greenpump_content","greenpump_media"],history:["history_content","history_media"],"im-pump-technology":["impump_content","impump_media"]};
(async()=>{
 const endpoint="https://api.cloudflare.com/client/v4/accounts/"+process.env.CLOUDFLARE_ACCOUNT_ID+"/d1/database/"+process.env.CLOUDFLARE_D1_DATABASE_ID+"/query";
 async function query(batch){const r=await fetch(endpoint,{method:"POST",headers:{Authorization:"Bearer "+process.env.CLOUDFLARE_API_TOKEN,"Content-Type":"application/json"},body:JSON.stringify({batch})}),data=await r.json();if(!r.ok||!data.success||data.result?.some(row=>!row.success))throw Error("D1 synchronization failed");return data.result;}
 const snapshots={},changes=[],guardRows=[];
 for(const [page,[table,media]] of Object.entries(configs)){const data=await query([{sql:"SELECT section,locale,content FROM "+table},{sql:"SELECT section,content FROM "+media}]);snapshots[page]=data;
 for(const section of new Set(data[0].results.map(row=>row.section))){const rows=data[0].results.filter(row=>row.section===section),contents=Object.fromEntries(rows.map(row=>[row.locale,JSON.parse(row.content)])),merged=reconcileSharedSections(page,section,contents);
 let changed=false;for(const row of rows)if(JSON.stringify(contents[row.locale])!==JSON.stringify(merged[row.locale])){changes.push({table,section,locale:row.locale,original:row.content,content:JSON.stringify(merged[row.locale])});changed=true;}
 if(changed)guardRows.push(...rows.map(row=>({table,...row})));
 }}
 fs.mkdirSync(".tmp/shared-lists",{recursive:true});const backup=".tmp/shared-lists/before-sync-"+new Date().toISOString().replace(/[:.]/g,"-")+".json";fs.writeFileSync(backup,JSON.stringify(snapshots,null,2));
 if(changes.length){
 const checks=[...new Set(guardRows.map(row=>row.table))].map(table=>"(SELECT COUNT(*) FROM "+table+" a,json_each(?) s WHERE json_extract(s.value,'$.table')='"+table+"' AND a.section=json_extract(s.value,'$.section') AND a.locale=json_extract(s.value,'$.locale') AND a.content=json_extract(s.value,'$.content'))");
 const sql="SELECT CASE WHEN "+checks.join("+")+"=? THEN 1 ELSE json('conflict') END AS valid";
 await query([{sql,params:[...checks.map(()=>JSON.stringify(guardRows)),guardRows.length]},...changes.map(row=>({sql:"UPDATE "+row.table+" SET content=? WHERE section=? AND locale=?",params:[row.content,row.section,row.locale]}))]);
 }
 console.log("Synchronized "+changes.length+" locale records. Existing records/translations retained; backup: "+backup);
})().catch(error=>{console.error(error.message);process.exitCode=1;});
