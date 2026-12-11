const fs=require('node:fs'),vm=require('node:vm'),ts=require('typescript'),assert=require('node:assert/strict'),{randomUUID}=require('node:crypto');
// Isolated D1 and Cloudflare substitutes: no real credentials or mail are used.
function load(file,mocks,env,fetch){const module={exports:{}},code=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText;vm.runInNewContext('(function(require,module,exports,process,fetch,Buffer,AbortSignal,URL,Request,Response,FormData,File,console){'+code+'})',{})(name=>name==='server-only'?{}:name in mocks?mocks[name]:require(name),module,module.exports,{env},fetch,Buffer,AbortSignal,URL,Request,Response,FormData,File,{error:()=>{},log:console.log});return module.exports;}
const defaults=JSON.parse(fs.readFileSync('src/lib/content/global-defaults.json','utf8'));
const env={CLOUDFLARE_ACCOUNT_ID:'account',CLOUDFLARE_EMAIL_API_TOKEN:'fake',MAIL_FROM_ADDRESS:'noreply@example.invalid',ESERVICE_REQUEST_NOTIFICATION_EMAIL:'service@example.invalid',ESERVICE_NETWORK_NOTIFICATION_EMAIL:'network@example.invalid',GLOBAL_NOTIFICATION_EMAIL:'global@example.invalid',CONTACT_NOTIFICATION_EMAIL:'contact@example.invalid',SITE_URL:'https://example.invalid'};
const records=new Map(),mail=new Map(),sent=[];let quota=false,parseCount=0;
const result=(rows=[],changes=1)=>({results:rows,meta:{changes}});
async function query(q){
 if(q.batch)return Promise.all(q.batch.map(async item=>{
  if(item.sql.startsWith('INSERT INTO contact_messages')){const [id,created_at,locale,data,fingerprint,ip_hash]=item.params;if(quota||records.has(id))return result([],0);records.set(id,{id,created_at,locale,data,fingerprint,ip_hash,status:'ready',files:'[]'});return result();}
  if(item.sql.startsWith('INSERT INTO contact_mail')){const [,id,fingerprint]=item.params;if(!records.has(id)||records.get(id).fingerprint!==fingerprint)return result([],0);if(!mail.has(id))mail.set(id,{message_id:id,status:'pending',attempts:0});return result();}
  return result();
 }));
 if(q.sql.startsWith('CREATE'))return [result()];
 if(q.sql.startsWith('INSERT INTO contact_mail')){if(!mail.has(q.params[0]))mail.set(q.params[0],{message_id:q.params[0],status:'pending',attempts:0});return[result()];}
 if(q.sql.includes("SET status='sending'")){const row=mail.get(q.params[1]);if(!row||row.status!=='pending')return[result([],0)];row.status='sending';row.attempts++;return[result()];}
 if(q.sql.includes("SET status='sent'")){mail.get(q.params[2]).status='sent';return[result()];}
 if(q.sql.includes('SET status=?')){mail.get(q.params[3]).status=q.params[0];return[result()];}
 if(q.sql.startsWith('SELECT * FROM contact_mail'))return[result(mail.has(q.params[0])?[mail.get(q.params[0])]:[])];
 throw Error('Unexpected SQL '+q.sql);
}
const store={ensureContactMessages:async()=>{},contactMessageById:async id=>records.get(id)};
const mailer=load('src/lib/server/contact-mail.ts',{'./about-store':{d1:query},'./contact-messages':store,'./r2-store':{readContactAttachment:async()=>{throw Error('No files expected');}},'./career-applications':{decryptResume:()=>{throw Error('No files expected');}}},env,async(url,options)=>{assert.match(url,/email\/sending\/send$/);const body=JSON.parse(options.body);sent.push(body);return new Response(JSON.stringify({success:true,result:{message_id:'mail-'+sent.length,queued:[body.to]}}),{status:200});});
class FormSecurityError extends Error{constructor(kind,status){super(kind);this.kind=kind;this.status=status;}}
const validation=load('src/lib/content/global-form.ts',{},env);
const route=load('src/app/api/global/inquiries/route.ts',{
 'next/server':{NextResponse:{json:(data,options={})=>new Response(JSON.stringify(data),{...options,headers:{...options.headers,'Content-Type':'application/json'}})}},
 '@/lib/server/admin-auth':{sameOrigin:req=>req.headers.get('origin')==='https://example.invalid'},
 '@/lib/server/about-store':{d1:query},
 '@/lib/server/form-security':{FormSecurityError,protectContactForm:async(req,action)=>{assert.equal(action,'global');if(!req.headers.get('x-turnstile-token'))throw new FormSecurityError('required',403);return 'client';}},
 '@/lib/content/form-security':{FORM_SECURITY_COPY:{en:{required:'Verify',limited:'Wait'}}},
 '@/lib/site-language':{resolveSiteLocale:()=> 'en'},
 '@/lib/content/digital-pages':{GLOBAL_DEFAULTS:defaults},
 '@/lib/content/global-form':validation,
 '@/lib/server/career-applications':{validApplicationId:id=>/^[a-f0-9-]{36}$/.test(id),limitedMultipart:async(req,max)=>{parseCount++;assert.equal(max,64*1024);return req.formData();}},
 '@/lib/server/digital-page-store':{readDigitalPage:async()=>[{section:'export_inquiry',content:defaults.en.export_inquiry}]},
 '@/lib/server/contact-messages':store,
 '@/lib/server/contact-mail':mailer,
},env);
function request({id=randomUUID(),token='fake-token',overrides={},origin='https://example.invalid'}={}){const form=new FormData();for(const [key,value]of Object.entries({companyName:'Test <script>alert(1)</script>',countryCity:'Konya, Türkiye',contactPerson:'Test Person',businessEmail:'person@example.invalid',phone:'+90 532 123 4567',inquiryType:'Distribution',projectSpecifications:'Global inquiry test',privacyAgreement:'true',...overrides}))form.set(key,value);form.set('requestId',id);return new Request('https://example.invalid/api/global/inquiries',{method:'POST',headers:{origin,'x-form-locale':'en','x-turnstile-token':token},body:form});}
(async()=>{
 assert.equal((await route.POST(request({origin:'https://attacker.invalid'}))).status,403);assert.equal(parseCount,0);
 assert.equal((await route.POST(request({token:''}))).status,403);assert.equal(parseCount,0);
 const id=randomUUID();assert.equal((await route.POST(request({id}))).status,201);
 const body=sent.at(-1);assert.equal(body.to,'global@example.invalid');assert.equal(body.reply_to,'person@example.invalid');assert.match(body.subject,/küresel/);assert.ok(body.html.includes('&lt;script&gt;'));assert.ok(!body.html.includes('<script>'));assert.ok(body.text.includes('Konya'));assert.ok(body.text.includes('Distribution'));
 const saved=JSON.parse(records.get(id).data);assert.equal(saved.source,'global');assert.equal(saved.privacyConsent,true);
 assert.equal((await route.POST(request({id}))).status,200);assert.equal(sent.length,1);
 assert.equal((await route.POST(request({id,overrides:{projectSpecifications:'Changed'}}))).status,409);
 for(const overrides of [{privacyAgreement:'false'},{businessEmail:'wrong'},{phone:'wrong'},{contactPerson:''},{projectSpecifications:'x'.repeat(10001)}])assert.equal((await route.POST(request({overrides}))).status,400);
 assert.equal(sent.length,1);const recipient=env.GLOBAL_NOTIFICATION_EMAIL;delete env.GLOBAL_NOTIFICATION_EMAIL;assert.equal((await route.POST(request())).status,503);assert.equal(sent.length,1);env.GLOBAL_NOTIFICATION_EMAIL=recipient;
 quota=true;assert.equal((await route.POST(request())).status,429);assert.equal(sent.length,1);
 console.log('PASS: Global recipient, subject, Reply-To, consent, field validation, HTML escaping, persistent record, idempotency, rate limits and verification before parsing. No real email sent.');
})().catch(error=>{console.error(error);process.exitCode=1;});
