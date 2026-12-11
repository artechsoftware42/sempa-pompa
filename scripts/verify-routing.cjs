const assert=require('node:assert/strict'),fs=require('node:fs');
require('./shared-list-test-client.cjs');require('@next/env').loadEnvConfig(process.cwd());
const {defaultRouting,publicHref,routeAtPath}=require('../src/lib/routing/config.ts');
const base='http://localhost:3000';
(async()=>{
 const config=defaultRouting();
 assert.equal(publicHref('/about-us','tr',config),'/tr/hakkimizda');
 assert.equal(publicHref('/all-products?series=End%20Suction%20Pumps','ru',config),'/ru/vse-produkty?series=End+Suction+Pumps');
 assert.equal(publicHref('/about-us#our-story','tr',config),'/tr/hakkimizda#hikayemiz');
 assert.equal(publicHref('?slug=pump-a','tr',config,'/product-detail'),'/tr/urun-detayi?slug=pump-a');
 for(const href of ['/api/admin/media','/admin/pages/about-us','/header/logo.png','mailto:info@example.com','https://external.example/about-us'])assert.equal(publicHref(href,'tr',config),href);
 assert.equal(routeAtPath('/es/sobre-nosotros',config).locale,'es');
 console.log('PASS: locale paths, translated hashes, query filters, assets and external destinations.');
 const login=await fetch(base+'/api/admin/login',{method:'POST',headers:{Origin:base,'Content-Type':'application/json'},body:JSON.stringify({username:process.env.ADMIN_USERNAME,password:process.env.ADMIN_PASSWORD})});
 assert.equal(login.status,200,'Admin authentication');const cookie=login.headers.get('set-cookie').split(';')[0],headers={Cookie:cookie,Origin:base,'Content-Type':'application/json'};
 const get=async()=>{const r=await fetch(base+'/api/admin/page-links',{headers});assert.equal(r.status,200);return r.json();};
 let current=await get();assert.equal(current.config.pages.length,31);
 const put=async(pages,revision=current.revision)=>fetch(base+'/api/admin/page-links',{method:'PUT',headers,body:JSON.stringify({pages,revision})});
 let pages=structuredClone(current.config.pages);pages[0].paths.tr='/en/wrong-prefix';assert.equal((await put(pages)).status,400);
 pages=structuredClone(current.config.pages);pages[1].paths.tr=pages[0].paths.tr;assert.equal((await put(pages)).status,400);
 assert.equal((await put(current.config.pages,'outdated')).status,409);
 const endpoint='https://api.cloudflare.com/client/v4/accounts/'+process.env.CLOUDFLARE_ACCOUNT_ID+'/d1/database/'+process.env.CLOUDFLARE_D1_DATABASE_ID+'/query';
 const query=async batch=>{const r=await fetch(endpoint,{method:'POST',headers:{Authorization:'Bearer '+process.env.CLOUDFLARE_API_TOKEN,'Content-Type':'application/json'},body:JSON.stringify({batch})}),d=await r.json();assert(r.ok&&d.success&&d.result.every(x=>x.success),'D1 verification query');return d.result;};
 const readRaw=async()=>(await query([{sql:"SELECT content FROM site_routing WHERE id='main'"}]))[0].results[0].content;
 const original=await readRaw();fs.mkdirSync('.tmp/routing',{recursive:true});fs.writeFileSync('.tmp/routing/before-verification-'+Date.now()+'.json',original);
 let expected;
 try{
  pages=structuredClone(current.config.pages);const about=pages.find(p=>p.id==='about-us');about.paths.en='/en/about-routing-check';about.sections.find(s=>s.id==='our-story').anchors.tr='hikayemiz-kontrol';
  const saved=await put(pages);assert.equal(saved.status,200);current=await saved.json();expected=JSON.stringify(current.config);
  const clean=await fetch(base+'/en/about-routing-check');assert.equal(clean.status,200);assert.match(await clean.text(),/<html lang="en"/);
  const old=await fetch(base+'/en/about-us',{redirect:'manual'});assert.equal(old.status,307);assert.equal(new URL(old.headers.get('location'),base).pathname,'/en/about-routing-check');
  const tr=await fetch(base+'/tr/hakkimizda');const html=await tr.text();assert.equal(tr.status,200);assert.match(html,/<html lang="tr"/);assert(html.includes('/tr/iletisim'));assert(!html.includes('href="/contact"'));
  assert.equal(publicHref('/about-us#our-story','tr',current.config),'/tr/hakkimizda#hikayemiz-kontrol');
  const legacy=await fetch(base+'/about-us?lang=es',{redirect:'manual'});assert.equal(new URL(legacy.headers.get('location'),base).pathname,'/es/sobre-nosotros');assert(!legacy.headers.get('location').includes('lang='));
  const detail=await fetch(base+'/tr/urun-detayi',{redirect:'manual'});assert.equal(new URL(detail.headers.get('location'),base).pathname,'/tr/tum-urunler');
  assert.equal((await fetch(base+'/es/medios/video')).status,200);
  assert.equal((await fetch(base+'/api/admin/page-links')).status,401);
  console.log('PASS: admin validation, stale revision protection, saved URL rename, old URL redirect, localized SSR/navigation, media tabs and missing-slug redirects.');
 }finally{
  if(expected){const restored=await query([{sql:"UPDATE site_routing SET content=? WHERE id='main' AND content=?",params:[original,expected]}]);assert.equal(restored[0].meta.changes,1,'Restore only the test-owned revision');assert.equal(await readRaw(),original);console.log('PASS: original D1 configuration restored exactly.');}
 }
})().catch(e=>{console.error(e.stack);process.exitCode=1;});

