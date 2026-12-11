const fs=require("node:fs");require("@next/env").loadEnvConfig(process.cwd());
(async()=>{
 const endpoint="https://api.cloudflare.com/client/v4/accounts/"+process.env.CLOUDFLARE_ACCOUNT_ID+"/d1/database/"+process.env.CLOUDFLARE_D1_DATABASE_ID+"/query";
 async function query(batch){const r=await fetch(endpoint,{method:"POST",headers:{Authorization:"Bearer "+process.env.CLOUDFLARE_API_TOKEN,"Content-Type":"application/json"},body:JSON.stringify({batch})}),d=await r.json();if(!r.ok||!d.success||d.result.some(x=>!x.success))throw Error("Global literal-copy migration failed");return d.result;}
 const result=await query([{sql:"SELECT section,locale,content FROM global_content"},{sql:"SELECT locale,content FROM component_content WHERE section='sempa-global'"},{sql:"SELECT section,content FROM global_media"}]),rows=result[0].results;
 fs.mkdirSync(".tmp/global-copy",{recursive:true});const backup=".tmp/global-copy/before-"+new Date().toISOString().replace(/[:.]/g,"-")+".json";fs.writeFileSync(backup,JSON.stringify(result,null,2));
 const changes=[];
 for(const row of rows){
  const hero=JSON.parse(rows.find(x=>x.section==="hero"&&x.locale===row.locale).content),shared=result[1].results.find(x=>x.locale===row.locale);
  const countries=shared?String(JSON.parse(shared.content).countries.value):"100+",continents=String(hero.statistics.find(x=>x.id==="continents").value);
  const replace=value=>typeof value==="string"?value.replaceAll("{countries}",countries).replaceAll("{continents}",continents):Array.isArray(value)?value.map(replace):value&&typeof value==="object"?Object.fromEntries(Object.entries(value).map(([k,v])=>[k,replace(v)])):value;
  const content=replace(JSON.parse(row.content));
  if(row.section==="case_studies"&&row.locale==="tr"&&content.button.text==="Tümünü Gör")content.button.text="Tümünü Görüntüle";
  if(row.section==="hero"){const card=content.statistics.find(x=>x.id==="destinations");if(!Object.hasOwn(card,"value"))card.value=countries;}
  if(JSON.stringify(content)!==row.content)changes.push({...row,after:JSON.stringify(content)});
 }
 if(changes.length){
 const guard={sql:"SELECT CASE WHEN (SELECT COUNT(*) FROM global_content a,json_each(?) s WHERE a.section=json_extract(s.value,'$.section') AND a.locale=json_extract(s.value,'$.locale') AND a.content=json_extract(s.value,'$.content'))=? THEN 1 ELSE json('conflict') END AS valid",params:[JSON.stringify(rows),rows.length]};
 await query([guard,...changes.map(row=>({sql:"UPDATE global_content SET content=? WHERE section=? AND locale=?",params:[row.after,row.section,row.locale]}))]);}
 console.log("Converted "+changes.length+" Global records to direct editable numbers; uploaded media and other copy retained. Backup: "+backup);
})().catch(e=>{console.error(e.message);process.exitCode=1;});
