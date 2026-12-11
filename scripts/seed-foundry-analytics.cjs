const fs=require("node:fs");
require("./shared-list-test-client.cjs");
require("@next/env").loadEnvConfig(process.cwd());
const {analyticsDefaults}=require("../src/lib/content/foundry-analytics.ts"),{validateFoundryContent}=require("../src/lib/content/foundry.ts"),{withoutMedia,extractMedia}=require("../src/lib/content/shared-media.ts");
(async()=>{
 const endpoint="https://api.cloudflare.com/client/v4/accounts/"+process.env.CLOUDFLARE_ACCOUNT_ID+"/d1/database/"+process.env.CLOUDFLARE_D1_DATABASE_ID+"/query";
 async function query(batch){const r=await fetch(endpoint,{method:"POST",headers:{Authorization:"Bearer "+process.env.CLOUDFLARE_API_TOKEN,"Content-Type":"application/json"},body:JSON.stringify({batch})}),d=await r.json();if(!r.ok||!d.success||d.result.some(x=>!x.success))throw Error("D1 analytics migration failed");return d.result;}
 const current=await query([{sql:"SELECT section,locale,content FROM foundry_content WHERE section='engineering_analytics'"},{sql:"SELECT section,content FROM foundry_media WHERE section='engineering_analytics'"}]);
 fs.mkdirSync(".tmp/foundry-analytics",{recursive:true});const backup=".tmp/foundry-analytics/before-"+new Date().toISOString().replace(/[:.]/g,"-")+".json";fs.writeFileSync(backup,JSON.stringify(current,null,2));
 if(current[0].results.length!==4||current[1].results.length!==1)throw Error("Four locale rows and shared media row are required.");
 const updates=[];
 for(const row of current[0].results){if(Object.keys(JSON.parse(row.content)).length){console.log("Existing analytics data preserved; migration skipped.");return;}const content=analyticsDefaults(row.locale);validateFoundryContent("engineering_analytics",content);updates.push({sql:"UPDATE foundry_content SET content=? WHERE section='engineering_analytics' AND locale=?",params:[JSON.stringify(withoutMedia(content)),row.locale]});}
 const media=current[1].results[0];if(Object.keys(JSON.parse(media.content)).length)throw Error("Existing analytics media must be retained.");
 const snapshots=JSON.stringify(current[0].results);
 const guard={sql:"SELECT CASE WHEN (SELECT COUNT(*) FROM foundry_content a,json_each(?) s WHERE a.section=json_extract(s.value,'$.section') AND a.locale=json_extract(s.value,'$.locale') AND a.content=json_extract(s.value,'$.content'))=4 AND (SELECT content FROM foundry_media WHERE section='engineering_analytics')=? THEN 1 ELSE json('conflict') END AS valid",params:[snapshots,media.content]};
 updates.push({sql:"UPDATE foundry_media SET content=? WHERE section='engineering_analytics'",params:[JSON.stringify(extractMedia(analyticsDefaults()))]});
 await query([guard,...updates]);console.log("Seeded engineering analytics in four languages with shared metrology image. Backup: "+backup);
})().catch(e=>{console.error(e.message);process.exitCode=1;});
