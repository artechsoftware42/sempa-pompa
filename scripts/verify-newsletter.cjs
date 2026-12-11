const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),ts=require('typescript');
function load(file,mocks={}){const module={exports:{}},compiled=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText;vm.runInNewContext('(function(require,module,exports,process,Buffer,URL,Request,Response,console){'+compiled+'})',{},{filename:file})(name=>name==='server-only'?{}:name in mocks?mocks[name]:require(name),module,module.exports,{env:{}},Buffer,URL,Request,Response,console);return module.exports;}
const result=(results=[],changes=1)=>({results,meta:{changes}});
(async()=>{
 const content=load('src/lib/content/newsletter.ts');let writes=0,parsed=0;
 const store=load('src/lib/server/newsletter-store.ts',{'./about-store':{d1:async()=>{throw Error('Unexpected database call');}},'../content/newsletter':content});
 assert.equal(store.normalizeSubscriberEmail(' TEST@Gmail.com '),'test@gmail.com');
 for(const email of ['bad@example.invalid','test@gmail.com.evil.com','a@sub.gmail.com','a@fake-mail.xyz','a@@gmail.com','.a@gmail.com','a..b@gmail.com','a@gmail','a@gmail.com\r\nBcc: other@gmail.com'])assert.equal(store.normalizeSubscriberEmail(email),null,email);
 for(const email of ['a@outlook.com','a@hotmail.com','a@yahoo.com','a@icloud.com','a@yandex.com','a@proton.me'])assert.equal(store.normalizeSubscriberEmail(email),email);
 const draft={id:'',version:0,name:'Test draft',subject:'News',preheader:'Preview',template:'announcement',eyebrow:'Updates',title:'<script>alert(1)</script>',body:'<img src=x onerror=alert(1)>',buttonText:'Read more',buttonUrl:'https://example.invalid/news',locale:'all'};const valid=store.parseNewsletterDraft(draft),html=content.newsletterHTML(valid);assert(!html.includes('<script>'));assert(!html.includes('<img src=x'));assert(html.includes('&lt;img src=x'));assert.equal(content.safeNewsletterUrl('javascript:alert(1)'),'');assert.equal(content.safeNewsletterUrl('https://user:pass@example.invalid'),'');assert.throws(()=>store.parseNewsletterDraft({...draft,subject:''}));assert.throws(()=>store.parseNewsletterDraft({...draft,body:''}));assert.throws(()=>store.parseNewsletterDraft({...draft,subject:'News\r\nBcc:bad@example.com'}));assert.throws(()=>store.parseNewsletterDraft({...draft,attachments:[{id:'../secret'}]}));
 await assert.rejects(()=>store.readNewsletterJSON(new Request('https://example.invalid',{method:'POST',body:'x'.repeat(5000)}),4096),/BODY_LIMIT/);
 class SecurityError extends Error{constructor(){super();this.kind='required';this.status=403;}}let blocked=true,origin=true;const subscribers=new Map();
 const route=load('src/app/api/newsletter/route.ts',{'next/server':require('next/server'),'@/lib/server/admin-auth':{sameOrigin:()=>origin},'@/lib/server/form-security':{protectContactForm:async(request,action)=>{assert.equal(action,'newsletter');if(blocked)throw new SecurityError();},FormSecurityError:SecurityError},'@/lib/server/newsletter-verification-mail':{newsletterConfirmationUrl:()=> 'https://example.invalid/confirm',sendNewsletterVerification:async()=> 'accepted'},'@/lib/server/newsletter-store':{...store,subscribeNewsletter:async(email,locale,source)=>{writes++;subscribers.set(email,{locale,source});return {id:'test-subscriber',token:'test-token'};},verificationDelivery:async()=>{},readNewsletterJSON:async(...args)=>{parsed++;return store.readNewsletterJSON(...args);}},'@/lib/content/newsletter':content,'@/lib/content/form-security':{FORM_SECURITY_COPY:{en:{required:'Verify'}}},'@/lib/site-language':{resolveSiteLocale:()=> 'en'}});
 const request=body=>new Request('https://example.invalid/api/newsletter',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}),before=writes;
 assert.equal((await route.POST(request({email:'new@gmail.com',consent:true}))).status,403);assert.equal(parsed,0);assert.equal(writes,before);blocked=false;assert.equal((await route.POST(request({email:'new@gmail.com',consent:false}))).status,400);assert.equal(writes,before);assert.equal((await route.POST(request({email:'bad',consent:true}))).status,400);assert.equal((await route.POST(request({email:'new@gmail.com',consent:true,source:'/en/contact'}))).status,201);assert.equal(subscribers.get('new@gmail.com').source,'/en/contact');assert.equal((await route.POST(request({email:'trap@gmail.com',consent:true,website:'spam'}))).status,200);assert(!subscribers.has('trap@gmail.com'));origin=false;assert.equal((await route.POST(request({email:'new@gmail.com',consent:true}))).status,403);
 let admin=false,adminOrigin=true,adminWrites=0,conflict=false;const adminRoute=load('src/app/api/admin/newsletter/route.ts',{'@/lib/server/newsletter-attachments':{newsletterAttachments:async files=>files},'@/lib/server/newsletter-campaigns':{},'@/lib/server/newsletter-verification-mail':{newsletterRecipientMode:async()=> 'verified_only'},'next/server':require('next/server'),'@/lib/server/admin-auth':{isAdmin:async()=>admin,sameOrigin:()=>adminOrigin},'@/lib/server/about-store':{d1:async query=>{adminWrites++;if(query.sql.startsWith('INSERT INTO newsletter_drafts'))assert.equal(query.params[0].length,36);return[result([],conflict?0:1)];}},'@/lib/server/newsletter-store':{...store,ensureNewsletter:async()=>{}},'@/lib/content/newsletter':content});
 assert.equal((await adminRoute.GET(new Request('https://example.invalid/api/admin/newsletter'))).status,401);assert.equal((await adminRoute.POST(request({action:'save',draft}))).status,401);admin=true;adminOrigin=false;assert.equal((await adminRoute.POST(request({action:'save',draft}))).status,403);adminOrigin=true;assert.equal((await adminRoute.POST(request({action:'send'}))).status,400);assert.equal(adminWrites,0);const saved=await adminRoute.POST(request({action:'save',draft}));assert.equal(saved.status,200);const savedDraft=(await saved.json()).draft;assert.equal(savedDraft.version,1);conflict=true;assert.equal((await adminRoute.POST(request({action:'save',draft:savedDraft}))).status,409);

 const {DatabaseSync}=require('node:sqlite');
 const sql=new DatabaseSync(':memory:');
 const isolated=load('src/lib/server/newsletter-store.ts',{
  './about-store':{d1:async({batch})=>batch.map(({sql:query,params=[]})=>{
   const statement=sql.prepare(query);
   if (/RETURNING/i.test(query)) return result(statement.all(...params));
   return result([],Number(statement.run(...params).changes));
  })},
  '../content/newsletter':content,
 });
 const challenge=await isolated.subscribeNewsletter('listener@gmail.com','tr','/tr','Consent');
 assert.equal(await isolated.confirmNewsletter(challenge.token),true);
 assert.equal(sql.prepare('SELECT subscription_status FROM newsletter_audience WHERE id=?').get(challenge.id).subscription_status,'active');
 assert.equal(await isolated.changeNewsletterSubscriber(challenge.id,'unsubscribe'),true);
 assert.equal(sql.prepare('SELECT subscription_status FROM newsletter_audience WHERE id=?').get(challenge.id).subscription_status,'unsubscribed');
 assert.equal(await isolated.confirmNewsletter(challenge.token),false);
 assert.equal(await isolated.changeNewsletterSubscriber(challenge.id,'delete-subscriber'),true);
 assert.equal(sql.prepare('SELECT subscription_status FROM newsletter_audience WHERE id=?').get(challenge.id),undefined);
 assert.equal(sql.prepare('SELECT token_hash FROM newsletter_verifications WHERE subscriber_id=?').get(challenge.id),undefined);
 assert.equal(await isolated.changeNewsletterSubscriber(challenge.id,'delete-subscriber'),false);
 const fresh=await isolated.subscribeNewsletter('listener@gmail.com','tr','/tr','Consent');
 assert.notEqual(fresh.id,challenge.id);
 assert.equal(sql.prepare('SELECT subscription_status FROM newsletter_audience WHERE id=?').get(fresh.id).subscription_status,'pending');
 sql.close();
 console.log('PASS: provider allowlist, consent metadata, token-before-body, wrong origin, missing consent, honeypot, bounded body, escaped plain message, safe links, admin authentication, send request validation, draft versions/conflicts. No real subscriber or email created.');
})().catch(error=>{console.error(error.stack);process.exitCode=1;});
