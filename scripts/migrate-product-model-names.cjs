const fs=require('node:fs');require('@next/env').loadEnvConfig(process.cwd());
(async()=>{const query=async batch=>{const r=await fetch('https://api.cloudflare.com/client/v4/accounts/'+process.env.CLOUDFLARE_ACCOUNT_ID+'/d1/database/'+process.env.CLOUDFLARE_D1_DATABASE_ID+'/query',{method:'POST',headers:{Authorization:'Bearer '+process.env.CLOUDFLARE_API_TOKEN,'Content-Type':'application/json'},body:JSON.stringify({batch})}),d=await r.json();if(!r.ok||!d.success)throw Error('Product migration failed');return d.result;};
const old=await query([{sql:"SELECT * FROM product_content WHERE section='product_series'"},{sql:"SELECT * FROM product_media WHERE section='product_series'"}]);
const media=JSON.parse(old[1].results[0].content),batch=[];
fs.writeFileSync('.tmp/products/before-model-name-migration-'+Date.now()+'.json',JSON.stringify(old));
for(const row of old[0].results){const content=JSON.parse(row.content);let changed=false;content.series.forEach((item,index)=>{if(!('modelNames' in item)){item.modelNames=item.models??media['series.'+index+'.models']??'';delete item.models;changed=true;}});if(changed)batch.push({sql:'UPDATE product_content SET content=? WHERE section=? AND locale=? AND content=?',params:[JSON.stringify(content),row.section,row.locale,row.content]});}
const cleaned=Object.fromEntries(Object.entries(media).filter(([key])=>!/^series\.\d+\.models$/.test(key)));if(JSON.stringify(cleaned)!==JSON.stringify(media))batch.push({sql:'UPDATE product_media SET content=? WHERE section=? AND content=?',params:[JSON.stringify(cleaned),'product_series',old[1].results[0].content]});
if(batch.length)await query(batch);console.log('Product series model names migrated; media and existing content preserved.');
})().catch(e=>{console.error(e.message);process.exitCode=1;});
