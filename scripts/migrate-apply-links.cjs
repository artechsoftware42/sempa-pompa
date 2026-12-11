const fs=require('fs');require('./shared-list-test-client.cjs');require('@next/env').loadEnvConfig(process.cwd());
(async()=>{
 const endpoint='https://api.cloudflare.com/client/v4/accounts/'+process.env.CLOUDFLARE_ACCOUNT_ID+'/d1/database/'+process.env.CLOUDFLARE_D1_DATABASE_ID+'/query';
 async function query(batch){const r=await fetch(endpoint,{method:'POST',headers:{Authorization:'Bearer '+process.env.CLOUDFLARE_API_TOKEN,'Content-Type':'application/json'},body:JSON.stringify({batch})}),d=await r.json();if(!r.ok||!d.success||d.result.some(x=>!x.success))throw Error('Apply link migration failed');return d.result;}
 const specs=[['component_content','sempa-global','/career'],['career_content','vacancies','/career#career-application']];
 const original=await query(specs.map(([table,section])=>({sql:'SELECT section,locale,content FROM '+table+' WHERE section=?',params:[section]})));
 fs.mkdirSync('.tmp/media',{recursive:true});fs.writeFileSync('.tmp/media/before-apply-links-'+Date.now()+'.json',JSON.stringify(original,null,2));let total=0;
 for(let i=0;i<specs.length;i++){const [table,,href]=specs[i],rows=original[i].results; if(rows.length!==4)throw Error('Expected four locales');const changes=[];
 for(const row of rows){const content=JSON.parse(row.content),button=i===0?content.join.button:content.button;if(!Object.hasOwn(button,'href'))button.href=href;const next=JSON.stringify(content);if(next!==row.content)changes.push({sql:'UPDATE '+table+' SET content=? WHERE section=? AND locale=?',params:[next,row.section,row.locale]});}
 if(changes.length)await query([{sql:"SELECT CASE WHEN (SELECT COUNT(*) FROM "+table+" a,json_each(?) s WHERE a.section=json_extract(s.value,'$.section') AND a.locale=json_extract(s.value,'$.locale') AND a.content=json_extract(s.value,'$.content'))=? THEN 1 ELSE json('conflict') END AS valid",params:[JSON.stringify(rows),rows.length]},...changes]);total+=changes.length;
 }
 console.log('Apply destinations added to '+total+' localized records; existing copy and media preserved.');
})().catch(e=>{console.error(e.message);process.exitCode=1;});
