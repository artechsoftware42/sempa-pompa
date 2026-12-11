const fs=require('fs'),assert=require('node:assert/strict'),{buildSharedRequest}=require('./shared-list-test-client.cjs');require('@next/env').loadEnvConfig(process.cwd());
const {syncMediaAssets,validateMediaContent}=require('../src/lib/content/media.ts'),{extractMedia}=require('../src/lib/content/shared-media.ts');
(async()=>{
 const base='http://localhost:3000',url=base+'/api/admin/pages/media';
 const login=await fetch(base+'/api/admin/login',{method:'POST',headers:{Origin:base,'Content-Type':'application/json'},body:JSON.stringify({username:process.env.ADMIN_USERNAME,password:process.env.ADMIN_PASSWORD})});assert.equal(login.status,200);
 const headers={Origin:base,'Content-Type':'application/json',Cookie:login.headers.get('set-cookie').split(';')[0]};
 const get=async()=>{const r=await fetch(url,{headers});assert.equal(r.status,200);return (await r.json()).records;};
 const original=await get();assert.equal(original.length,32);for(const row of original)validateMediaContent(row.section,row.content);fs.writeFileSync('.tmp/media/before-verification.json',JSON.stringify(original,null,2));let current=original;
 const put=async(body,status=200)=>{const r=await fetch(url,{method:'PUT',headers,body:JSON.stringify(body)}),d=await r.json();assert.equal(r.status,status,JSON.stringify(d));return d.records;};
 const edit=(section,locale='tr')=>structuredClone(current.find(r=>r.section===section&&r.locale===locale));
 const save=async(row)=>{row.content=syncMediaAssets(row.section,row.content);const body=buildSharedRequest('media',current,{updates:[row],mediaUpdates:[{section:row.section,content:extractMedia(row.content),revision:row.mediaRevision}]});current=await put(body);};
 try{
  current=await put({updates:original});
  let next=edit('catalogs');next.content.cards.push({...next.content.cards[0],id:'verification-catalog',title:'Geçici katalog',href:'/news'});await save(next);assert(current.filter(r=>r.section==='catalogs').every(r=>r.content.cards.at(-1).id==='verification-catalog'&&r.content.files['verification-catalog']===''));
  next=edit('catalogs','es');next.content.cards.reverse();await save(next);assert(current.filter(r=>r.section==='catalogs').every(r=>r.content.cards[0].id==='verification-catalog'));await put({updates:[next]},409);
  next=edit('catalogs');next.content.cards[0].href='javascript:alert(1)';await put(buildSharedRequest('media',current,{updates:[next]}),400);
  next=edit('photo');next.content.images['album-1'].reverse();await save(next);assert(current.filter(r=>r.section==='photo').every(r=>r.content.images['album-1'][0].id==='photo-3'));
  next=edit('photo');next.content.cards.push({...next.content.cards[0],id:'verification-album'});await save(next);next=edit('photo');next.content.images['verification-album'].push({id:'verification-image',src:'/media/media-photo01.jpg'});await save(next);assert(current.filter(r=>r.section==='photo').every(r=>r.content.images['verification-album'].length===4));
  {
   const {applySharedList}=require('../src/lib/content/shared-lists.ts');
   const ops=[{section:'photo',locale:'tr',path:['cards'],change:{kind:'insert',index:current.find(r=>r.section==='photo').content.cards.length,value:{...edit('photo').content.cards[0],id:'verification-batch-album'}}},{section:'photo',locale:'tr',path:['images','verification-batch-album'],change:{kind:'insert',index:3,value:{id:'verification-batch-photo',src:'/media/media-photo02.jpg'}}}];
   let contents=Object.fromEntries(current.filter(r=>r.section==='photo').map(r=>[r.locale,r.content]));for(const op of ops)contents=applySharedList('media',contents,op);
   current=await put({updates:current.filter(r=>r.section==='photo').map(r=>({...r,content:contents[r.locale]})),listOperations:ops,mediaUpdates:[{section:'photo',content:extractMedia(contents.tr),revision:edit('photo').mediaRevision}]});assert(current.filter(r=>r.section==='photo').every(r=>r.content.images['verification-batch-album'].length===4));
  }
  next=edit('buttons');next.content.viewText='Geçici Görüntüle';await save(next);assert.equal(current.find(r=>r.section==='buttons'&&r.locale==='en').content.viewText,'View');
  console.log('PASS: 32 localized Media sections, card add/order, album add/photo order, shared media, locale isolation, stale revision and unsafe URL checks.');
 }finally{
  current=await get();const updates=original.map(row=>({...row,revision:current.find(r=>r.section===row.section&&r.locale===row.locale).revision}));const mediaUpdates=original.filter(row=>row.locale==='en').map(row=>({section:row.section,content:extractMedia(row.content),revision:current.find(r=>r.section===row.section).mediaRevision}));await put(buildSharedRequest('media',current,{updates,mediaUpdates}));current=await get();for(const row of current)assert.deepEqual(row.content,original.find(r=>r.section===row.section&&r.locale===row.locale).content);console.log('PASS: all original Media content restored.');
 }
 const admin=await fetch(base+'/admin/pages/media?section=photo&lang=tr',{headers});assert.equal(admin.status,200);const html=await admin.text();assert(html.includes('Fotoğraf Albümleri'));
 for(const path of ['/api/admin/components/sempa-global','/api/admin/career']){const r=await fetch(base+path,{headers}),d=await r.json();assert.equal(r.status,200);assert(d.records.filter(row=>path.includes('sempa-global')||row.section==='vacancies').every(row=>path.includes('sempa-global')?row.content.join.button.href==='/career':row.content.button.href==='/career#career-application'));}
 for(const path of ['/career?lang=en','/about-us?lang=en','/global?lang=en']){const r=await fetch(base+path);assert.equal(r.status,200);const html=await r.text();assert(html.includes('href="/career'+(path.startsWith('/career')?'#career-application':'')+'"'));}
 console.log('PASS: Media admin loads; eight Apply destinations persisted; public Career, About and Global use real links.');
})().catch(e=>{console.error(e);process.exitCode=1;});
