const fs=require('fs'),assert=require('node:assert/strict'),{buildSharedRequest}=require('./shared-list-test-client.cjs');require('@next/env').loadEnvConfig(process.cwd());
const {syncQualityMedia,validateQuality}=require('../src/lib/content/quality.ts'),{extractMedia}=require('../src/lib/content/shared-media.ts');
(async()=>{
 const base='http://localhost:3000',url=base+'/api/admin/quality';
 const login=await fetch(base+'/api/admin/login',{method:'POST',headers:{Origin:base,'Content-Type':'application/json'},body:JSON.stringify({username:process.env.ADMIN_USERNAME,password:process.env.ADMIN_PASSWORD})});assert.equal(login.status,200);
 const headers={Origin:base,'Content-Type':'application/json',Cookie:login.headers.get('set-cookie').split(';')[0]};
 const get=async()=>{const r=await fetch(url,{headers});assert.equal(r.status,200);return (await r.json()).records;};
 const original=await get();assert.equal(original.length,16);for(const row of original)validateQuality(row.section,row.content);fs.writeFileSync('.tmp/quality/before-verification.json',JSON.stringify(original,null,2));let current=original;
 const put=async(body,status=200)=>{const r=await fetch(url,{method:'PUT',headers,body:JSON.stringify(body)}),d=await r.json();assert.equal(r.status,status,JSON.stringify(d));return d.records;};
 const edit=(section,locale='tr')=>structuredClone(current.find(r=>r.section===section&&r.locale===locale));
 const save=async(row)=>{row.content=syncQualityMedia(row.section,row.content);const body=buildSharedRequest('quality',current,{updates:[row],mediaUpdates:[{section:row.section,content:extractMedia(row.content),revision:row.mediaRevision}]});current=await put(body);};
 try{
  current=await put({updates:original});let next=edit('hero');next.content.cards.pop();await put({updates:[next]},400);
  next=edit('hero');delete next.content.images.iso3;await put({mediaUpdates:[{section:'hero',content:extractMedia(next.content),revision:next.mediaRevision}]},400);
  next=edit('inspection');next.content.cards.push({...next.content.cards[0],id:'verification-stage',title:'Geçici Kalite Aşaması'});await save(next);assert(current.filter(r=>r.section==='inspection').every(r=>r.content.cards.at(-1).id==='verification-stage'&&r.content.images['verification-stage']));
  next=edit('inspection','es');next.content.cards.reverse();await save(next);assert(current.filter(r=>r.section==='inspection').every(r=>r.content.cards[0].id==='verification-stage'));await put({updates:[next]},409);
  next=edit('inspection');next.content.cards[0].checks.push('Ortak kontrol maddesi');next.content.cards[0].standards.push('TEST 2026');await save(next);assert(current.filter(r=>r.section==='inspection').every(r=>r.content.cards[0].checks.length===3&&r.content.cards[0].standards.length===4));
  next=edit('certificates');next.content.cards.push({...next.content.cards[0],id:'verification-certificate',title:'TEST CERTIFICATE'});await save(next);assert(current.filter(r=>r.section==='certificates').every(r=>r.content.cards.length===11&&r.content.images.icons['verification-certificate']));
  next=edit('policies');next.content.cards.push({...next.content.cards[0],id:'verification-policy',title:'Geçici Politika'});await save(next);next=edit('policies');next.content.cards[0].statements.push('Ortak politika maddesi');next.content.images['verification-policy']='/quality/ISO.png';await save(next);assert(current.filter(r=>r.section==='policies').every(r=>r.content.cards[0].statements.length===10&&r.content.images['verification-policy']==='/quality/ISO.png'));
  let html=await(await fetch(base+'/quality?lang=tr')).text();assert(html.includes('Geçici Kalite Aşaması'));assert(html.includes('aria-valuenow="50"'));assert(html.includes('Gösterilen')&&html.includes('10')&&html.includes('Sertifika'));
  const english=current.find(r=>r.section==='hero'&&r.locale==='en').content.heading.title;next=edit('hero');next.content.heading.title='Geçici Kalite Başlığı';await save(next);assert.equal(current.find(r=>r.section==='hero'&&r.locale==='en').content.heading.title,english);
  next=edit('inspection');next.content.cards=[];await save(next);next=edit('policies');next.content.cards=[];await save(next);next=edit('certificates');next.content.cards=[];await save(next);assert.equal((await fetch(base+'/quality?lang=tr')).status,200);
  console.log('PASS: fixed hero/ISO slots, shared stage/certificate/policy add-order-remove, nested checks/standards/statements, shared images, stale revisions, localized copy, automatic progress/count and empty lists.');
 }finally{
  current=await get();const updates=original.map(row=>({...row,revision:current.find(r=>r.section===row.section&&r.locale===row.locale).revision}));const mediaUpdates=original.filter(row=>row.locale==='en').map(row=>({section:row.section,content:extractMedia(row.content),revision:current.find(r=>r.section===row.section).mediaRevision}));await put(buildSharedRequest('quality',current,{updates,mediaUpdates}));current=await get();for(const row of current)assert.deepEqual(row.content,original.find(r=>r.section===row.section&&r.locale===row.locale).content);console.log('PASS: original Quality records restored.');
 }
 const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#x27;');const defaults=require('../src/lib/content/quality-defaults.json');
 for(const locale of ['en','tr','es','ru']){const r=await fetch(base+'/quality?lang='+locale);assert.equal(r.status,200);const html=await r.text();for(const value of [defaults[locale].hero.heading.title,defaults[locale].certificates.heading.title,defaults[locale].policies.cards[0].title])assert(html.includes(escape(value)),locale+' missing '+value);assert(html.includes('aria-valuenow="100"'));}
 assert.equal((await fetch(base+'/admin/pages/quality?section=inspection&lang=tr',{headers})).status,200);assert.equal((await fetch(url)).status,401);
 console.log('PASS: four public languages, single-policy progress 100%, authenticated admin loads and unauthenticated access blocked.');
})().catch(e=>{console.error(e);process.exitCode=1;});
