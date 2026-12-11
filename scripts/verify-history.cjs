const fs=require('fs'),assert=require('node:assert/strict'),{buildSharedRequest}=require('./shared-list-test-client.cjs');require('@next/env').loadEnvConfig(process.cwd());
(async()=>{
 const base='http://localhost:3000',url=base+'/api/admin/history';
 const login=await fetch(base+'/api/admin/login',{method:'POST',headers:{Origin:base,'Content-Type':'application/json'},body:JSON.stringify({username:process.env.ADMIN_USERNAME,password:process.env.ADMIN_PASSWORD})});assert.equal(login.status,200);
 const headers={Origin:base,'Content-Type':'application/json',Cookie:login.headers.get('set-cookie').split(';')[0]};
 const get=async()=>{const r=await fetch(url,{headers});assert.equal(r.status,200);return (await r.json()).records;};
 const put=async(body,status=200)=>{if(status===200)body=buildSharedRequest('history',await get(),body);const r=await fetch(url,{method:'PUT',headers,body:JSON.stringify(body)}),d=await r.json();assert.equal(r.status,status,JSON.stringify(d));return d.records;};
 const original=await get();assert.equal(original.length,8);fs.writeFileSync('.tmp/history/before-verification.json',JSON.stringify(original,null,2));let current=original;const edit=(section,locale='tr')=>structuredClone(current.find(row=>row.section===section&&row.locale===locale));
 try{
  current=await put({updates:original});let next=edit('milestones');next.content.groups.pop();await put({updates:[next]},400);
  next=edit('milestones');next.content.groups[0].cards.reverse();await put({updates:[next]},400);
  next=edit('milestones');next.content.groups[0].cards.push({id:'verification-history',year:1985,category:'DOĞRULAMA',title:'Doğrulama tarih kartı',description:'Geçici doğrulama açıklaması'});current=await put({updates:[next]});assert(current.filter(row=>row.section==='milestones').every(row=>row.content.groups[0].cards.at(-1).id==='verification-history'));
  next=edit('milestones','es');next.content.groups[0].cards.reverse();current=await put({updates:[next]});assert(current.filter(row=>row.section==='milestones').every(row=>row.content.groups[0].cards[0].id==='verification-history'));
  next=edit('milestones');next.content.groups[0].cards[0].year=1986;await put({updates:[next]},400);current=await put({updates:[next]});assert(current.filter(row=>row.section==='milestones').every(row=>row.content.groups[0].cards[0].year===1986));await put({updates:[next]},409);
  next=edit('hero');next.content.title='Doğrulama tarih başlığı';next.content.images.heritageIcon='/home/hero/sempa-icon-white.png';current=await put({updates:[next],mediaUpdates:[{section:'hero',content:{images:next.content.images},revision:next.mediaRevision}]});assert(current.filter(row=>row.section==='hero').every(row=>row.content.images.heritageIcon==='/home/hero/sempa-icon-white.png'));assert.equal(current.find(row=>row.section==='hero'&&row.locale==='en').content.title,original.find(row=>row.section==='hero'&&row.locale==='en').content.title);
  let html=await(await fetch(base+'/history?lang=tr&year=1986')).text();assert(html.includes('Doğrulama tarih başlığı'));assert(html.includes('Doğrulama tarih kartı'));
  next=edit('milestones');next.content.groups.forEach(group=>group.cards=[]);current=await put({updates:[next]});for(const route of ['/history?lang=tr','/history?lang=tr&year=1972'])assert.equal((await fetch(base+route)).status,200);
  console.log('PASS: fixed periods; shared nested add/order/remove; numeric years shared; independent translations; shared media; stale revisions; zero records.');
 }finally{
  current=await get();const updates=original.map(row=>({...row,revision:current.find(item=>item.section===row.section&&item.locale===row.locale).revision}));const hero=original.find(row=>row.section==='hero');await put({updates,mediaUpdates:[{section:'hero',content:{images:hero.content.images},revision:current.find(row=>row.section==='hero').mediaRevision}]});current=await get();for(const row of current)assert.deepEqual(row.content,original.find(item=>item.section===row.section&&item.locale===row.locale).content);console.log('PASS: original History records restored.');
 }
 for(const locale of ['en','tr','es','ru'])for(const year of ['', '&year=1972','&year=2026']){const r=await fetch(base+'/history?lang='+locale+year);assert.equal(r.status,200);const html=await r.text();assert(html.includes(require('../src/lib/content/history-defaults.json')[locale].hero.title));if(year)assert(html.includes('data-nearest-year'));}
 console.log('PASS: overview and year routes render in all four languages.');
})().catch(error=>{console.error(error);process.exitCode=1;});
