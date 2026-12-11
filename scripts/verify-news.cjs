const fs=require('fs'),assert=require('node:assert/strict'),{buildSharedRequest}=require('./shared-list-test-client.cjs');require('@next/env').loadEnvConfig(process.cwd());const {syncNewsMedia,orderedNews,relatedNewsFor}=require('../src/lib/content/news.ts'),{extractMedia}=require('../src/lib/content/shared-media.ts');
(async()=>{
 const base='http://localhost:3000',url=base+'/api/admin/news-records',login=await fetch(base+'/api/admin/login',{method:'POST',headers:{Origin:base,'Content-Type':'application/json'},body:JSON.stringify({username:process.env.ADMIN_USERNAME,password:process.env.ADMIN_PASSWORD})});assert.equal(login.status,200);const headers={Origin:base,'Content-Type':'application/json',Cookie:login.headers.get('set-cookie').split(';')[0]};
 const get=async()=>{const r=await fetch(url,{headers});assert.equal(r.status,200);return(await r.json()).records;};let current=await get();assert.equal(current.length,28);let uploadedAsset;const original=structuredClone(current);fs.writeFileSync('.tmp/news/before-verification-'+Date.now()+'.json',JSON.stringify(original));
 const put=async(body,expected=200)=>{const r=await fetch(url,{method:'PUT',headers,body:JSON.stringify(body)}),d=await r.json();assert.equal(r.status,expected,JSON.stringify(d));if(expected===200)current=d.records;return d;};
 const edit=(section,locale='tr')=>structuredClone(current.find(row=>row.section===section&&row.locale===locale));
 const save=async(row,mode='news-records')=>{row.content=syncNewsMedia(row.section,row.content);return put(buildSharedRequest(mode,current,{updates:[row],mediaUpdates:[{section:row.section,content:extractMedia(row.content),revision:row.mediaRevision}]}));};
 const html=async(path)=>{const r=await fetch(base+path);assert.equal(r.status,200,path);return(await r.text()).replace(/<script[\s\S]*?<\/script>/g,'');};
 try{
  let general=edit('news_general');general.content.updateLabel='Son Güncelleme Ortak Test';await save(general,'news-detail');assert((await html('/tr/haber?slug=ifat-saudi-arabia')).includes('Son Güncelleme Ortak Test'));assert(!current.find(row=>row.section==='news_articles'&&row.locale==='tr').content.articles.some(article=>'updateLabel' in article.album));
  let row=edit('news_hero');row.content.heading.title='Haber Giriş Doğrulaması';await save(row,'news');assert((await html('/tr/haberler')).includes('Haber Giriş Doğrulaması'));assert(!(await html('/en/news')).includes('Haber Giriş Doğrulaması'));
  row=edit('news_common');row.content.viewAll.text='Tüm Haberleri İncele Test';await save(row);assert((await html('/tr/haberler')).includes('Tüm Haberleri İncele Test'));
  row=edit('news_articles');row.content.articles[0].title='Ortak Haber Başlığı Test';row.content.articles[0].body='İlk paragraf özeti test.\n\nİkinci paragraf tam içerik test.';row.content.articles[0].album.title='Bağımsız Albüm Başlığı';await save(row);let page=await html('/tr/haberler');assert(page.includes('Ortak Haber Başlığı Test')&&page.includes('İlk paragraf özeti test.'));assert(!page.includes('İkinci paragraf tam içerik test.'));
  page=await html('/tr/haber?slug=ifat-saudi-arabia');assert(page.includes('Ortak Haber Başlığı Test')&&page.includes('İkinci paragraf tam içerik test.')&&page.includes('Bağımsız Albüm Başlığı'));assert(!page.includes('data-news-id="ifat-saudi-arabia"'));
  row=edit('news_buttons');row.content.view.text='Albümü Gör Test';await save(row,'news-detail');assert((await html('/tr/haber?slug=ifat-saudi-arabia')).includes('Albümü Gör Test'));
  const form=new FormData();form.set('file',new Blob([Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=','base64')],{type:'image/png'}),'news-verification.png');const upload=await fetch(base+'/api/admin/media',{method:'POST',headers:{Origin:base,Cookie:headers.Cookie},body:form}),assetResult=await upload.json();assert.equal(upload.status,200,JSON.stringify(assetResult));uploadedAsset=assetResult.src;
  row=edit('news_articles');row.content.images['ifat-saudi-arabia'].album=uploadedAsset;await save(row);
  let usage=await fetch(base+'/api/admin/media/usage?src='+encodeURIComponent(uploadedAsset),{headers});let used=await usage.json();assert.equal(usage.status,200,JSON.stringify(used));assert(used.usages.some(item=>item.page==='news / news-detail'));
  const blocked=await fetch(base+'/api/admin/media',{method:'DELETE',headers,body:JSON.stringify({src:uploadedAsset})});assert.equal(blocked.status,409,'Used news media cannot be removed');
  // New rows must be shared in all locales and sorted by their server upload time, not display date or editor order.
  row=edit('news_articles');const fixture={...structuredClone(row.content.articles[0]),id:'verification-news-one',slug:'verification-news-one',date:'2000-01-01',title:'New Upload One',createdAt:''};row.content.articles.unshift(fixture);await save(row);
  assert(current.filter(row=>row.section==='news_articles').every(row=>row.content.articles.some(item=>item.id===fixture.id)));
  let uploaded=current.find(row=>row.section==='news_articles'&&row.locale==='tr').content.articles.find(item=>item.id===fixture.id);assert(Date.parse(uploaded.createdAt)>Date.parse('2026-01-01'));const uploadedAt=uploaded.createdAt;
  row=edit('news_articles');row.content.articles.push({...structuredClone(fixture),id:'verification-news-two',slug:'verification-news-two',title:'New Upload Two'});await save(row);
  page=await html('/tr/haberler');assert(page.indexOf('data-news-id="verification-news-two"')<page.indexOf('data-news-id="verification-news-one"'));
  const articles=current.find(row=>row.section==='news_articles'&&row.locale==='tr').content.articles;assert.equal(orderedNews(articles)[0].id,'verification-news-two');assert(relatedNewsFor(articles,articles.find(item=>item.id===fixture.id)).every(item=>item.id!==fixture.id));
  page=await html('/tr/haber?slug=verification-news-two');assert(page.includes('data-news-id="verification-news-one"')&&page.includes('data-news-id="ifat-saudi-arabia"')&&page.includes('Tüm Haberleri İncele Test'));
  // Shared photos across all languages and deletion-use lookup must include the news record.
  row=edit('news_articles');row.content.images[fixture.id].album='/news-detail/haber.webp';await save(row);assert(current.filter(row=>row.section==='news_articles').every(row=>row.content.images[fixture.id].album==='/news-detail/haber.webp'));
  row=edit('news_articles');row.content.articles.reverse();await save(row);assert.equal(current.find(row=>row.section==='news_articles'&&row.locale==='tr').content.articles.find(item=>item.id===fixture.id).createdAt,uploadedAt);
  // Category deletion/filter removal must not leave dangling assignments.
  row=edit('news_categories');row.content.categories=row.content.categories.filter(item=>item.id!=='exhibition');await put(buildSharedRequest('news-categories',current,{updates:[row],mediaUpdates:[]}),400);
  row=edit('news_categories');row.content.categories.find(item=>item.id==='exhibition').filters.shift();await put(buildSharedRequest('news-categories',current,{updates:[row],mediaUpdates:[]}),400);
  row=edit('news_categories');row.content.categories.push({id:'verification-category',title:'New Category',filters:[]});await save(row,'news-categories');assert(current.filter(row=>row.section==='news_categories').every(row=>row.content.categories.some(item=>item.id==='verification-category')));
  row=edit('news_articles');row.content.articles.find(item=>item.id===fixture.id).categoryId='verification-category';row.content.articles.find(item=>item.id===fixture.id).filterId='';await save(row);assert(current.filter(row=>row.section==='news_articles').every(row=>row.content.articles.find(item=>item.id===fixture.id).categoryId==='verification-category'));
  assert(!(await html('/tr/haber?slug=verification-news-two')).includes('data-news-id="verification-news-one"'));
  const missing=await fetch(base+'/tr/haber',{redirect:'manual'});assert.equal(new URL(missing.headers.get('location'),base).pathname,'/tr/haberler');
  const invalid=await fetch(base+'/tr/haber?slug=missing-news-example');assert([404,200].includes(invalid.status));assert(!(await invalid.text()).includes('data-news-detail='));
  for(const path of ['/admin/updates/news','/admin/updates/news-categories','/admin/pages/news','/admin/pages/news-detail']){const r=await fetch(base+path,{headers});assert.equal(r.status,200,path);assert((await r.text()).includes('Değişiklikleri uygula'));}
  assert.equal((await fetch(url)).status,401);
  console.log('PASS: shared records/media, four-locale add/reorder/category references, uploaded-time order, list/detail copy, paragraphs, album/View, common View All, related exclusion, dangling-reference guards, slug handling and admin routes.');
 }finally{
  current=await get();const updates=original.map(row=>({...row,revision:current.find(r=>r.section===row.section&&r.locale===row.locale).revision})),mediaUpdates=original.filter(row=>row.locale==='en').map(row=>({section:row.section,content:extractMedia(row.content),revision:current.find(r=>r.section===row.section).mediaRevision}));
  await put(buildSharedRequest('news-records',current,{updates,mediaUpdates}));
  for(const row of original)assert.deepEqual(current.find(r=>r.section===row.section&&r.locale===row.locale).content,row.content);
  if(uploadedAsset){const removed=await fetch(base+'/api/admin/media',{method:'DELETE',headers,body:JSON.stringify({src:uploadedAsset})});assert.equal(removed.status,200,'Remove only unused test-owned upload');}
  console.log('PASS: original news content restored; test R2 upload cleaned.');
 }
})().catch(error=>{console.error(error.stack);process.exitCode=1;});
