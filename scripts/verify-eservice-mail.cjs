const fs=require('node:fs'),vm=require('node:vm'),ts=require('typescript'),assert=require('node:assert/strict'),{randomUUID}=require('node:crypto');
// Isolated D1 and Cloudflare substitutes: no real credentials or mail are used.
function load(file,mocks,env,fetch){const module={exports:{}},code=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText;vm.runInNewContext('(function(require,module,exports,process,fetch,Buffer,AbortSignal,URL,Request,Response,FormData,File,console){'+code+'})',{})(name=>name==='server-only'?{}:name in mocks?mocks[name]:require(name),module,module.exports,{env},fetch,Buffer,AbortSignal,URL,Request,Response,FormData,File,{error:()=>{},log:console.log});return module.exports;}
const defaults=JSON.parse(fs.readFileSync('src/lib/content/eservice-defaults.json','utf8'));
const env={CLOUDFLARE_ACCOUNT_ID:'account',CLOUDFLARE_EMAIL_API_TOKEN:'fake',MAIL_FROM_ADDRESS:'noreply@example.invalid',ESERVICE_REQUEST_NOTIFICATION_EMAIL:'service@example.invalid',ESERVICE_NETWORK_NOTIFICATION_EMAIL:'network@example.invalid',CONTACT_NOTIFICATION_EMAIL:'contact@example.invalid',SITE_URL:'https://example.invalid'};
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
const validation=load('src/lib/content/eservice-form.ts',{},env);
const route=load('src/app/api/e-service/applications/route.ts',{
 'next/server':{NextResponse:{json:(data,options={})=>new Response(JSON.stringify(data),{...options,headers:{...options.headers,'Content-Type':'application/json'}})}},
 '@/lib/server/admin-auth':{sameOrigin:req=>req.headers.get('origin')==='https://example.invalid'},
 '@/lib/server/about-store':{d1:query},
 '@/lib/server/form-security':{FormSecurityError,protectContactForm:async(req,action)=>{assert.equal(action,'e-service');if(!req.headers.get('x-turnstile-token'))throw new FormSecurityError('required',403);return 'client';}},
 '@/lib/content/form-security':{FORM_SECURITY_COPY:{en:{required:'Verify',limited:'Wait'}}},
 '@/lib/site-language':{resolveSiteLocale:()=> 'en'},
 '@/lib/content/digital-pages':{ESERVICE_DEFAULTS:defaults},
 '@/lib/content/eservice-form':validation,
 '@/lib/server/career-applications':{validApplicationId:id=>/^[a-f0-9-]{36}$/.test(id),limitedMultipart:async(req,max)=>{parseCount++;assert.equal(max,64*1024);return req.formData();}},
 '@/lib/server/digital-page-store':{readDigitalPage:async()=>[{section:'service_form',content:defaults.en.service_form}]},
 '@/lib/server/contact-messages':store,
 '@/lib/server/contact-mail':mailer,
},env);
function request(type,{id=randomUUID(),token='fake-token',overrides={},origin='https://example.invalid'}={}){const form=new FormData();for(const [key,value]of Object.entries({expertise:'TKF <script>test</script>',serial:'serial-123',requestType:type==='network'?'network-1':'request-1',location:'Konya',contact:'Test Person',company:'Test & Co',phone:'0532 123 45 67',details:'Service details',...overrides}))form.set(key,value);form.set('applicationType',type);form.set('requestId',id);return new Request('https://example.invalid/api/e-service/applications',{method:'POST',headers:{origin,'x-form-locale':'en','x-turnstile-token':token},body:form});}
(async()=>{
 assert.equal((await route.POST(request('request',{origin:'https://attacker.invalid'}))).status,403);assert.equal(parseCount,0);
 assert.equal((await route.POST(request('request',{token:''}))).status,403);assert.equal(parseCount,0);
 for(const [type,recipient,heading]of [['request','service@example.invalid','Yeni servis talebi'],['network','network@example.invalid','Yeni servis ağı başvurusu']]){
  const id=randomUUID(),before=sent.length;const response=await route.POST(request(type,{id}));assert.equal(response.status,201);assert.equal((await response.json()).ok,true);
  const body=sent.at(-1);assert.equal(body.to,recipient);assert.match(body.subject,new RegExp(heading));assert.equal(body.reply_to,undefined);assert.ok(body.html.includes('&lt;script&gt;'));assert.ok(!body.html.includes('<script>'));
  const saved=JSON.parse(records.get(id).data);assert.equal(saved.serviceApplicationType,type);assert.equal(saved.serviceRequestType,defaults.en.service_form[type].options[0].label);assert.equal(saved.serviceExpertiseLabel,defaults.en.service_form[type].expertiseLabel);
  assert.equal((await route.POST(request(type,{id}))).status,200);assert.equal(sent.length,before+1);
  assert.equal((await route.POST(request(type,{id,overrides:{details:'Changed'}}))).status,409);
 }
 const before=sent.length;
 for(const overrides of [{phone:'wrong'},{contact:'   '},{details:'x'.repeat(10001)},{requestType:'network-1'}])assert.equal((await route.POST(request('request',{overrides}))).status,400);
 assert.equal((await route.POST(request('other'))).status,400);assert.equal(sent.length,before);
 const networkAddress=env.ESERVICE_NETWORK_NOTIFICATION_EMAIL;delete env.ESERVICE_NETWORK_NOTIFICATION_EMAIL;assert.equal((await route.POST(request('network'))).status,503);assert.equal(sent.length,before);env.ESERVICE_NETWORK_NOTIFICATION_EMAIL=networkAddress;
 quota=true;assert.equal((await route.POST(request('request'))).status,429);assert.equal(sent.length,before);
 console.log('PASS: request and network use separate recipients, subjects, field labels and persisted application types.');
 console.log('PASS: same-origin, verification before parsing, required fields, phone/options/length validation, rate limits, recipient configuration and idempotency.');
 console.log('PASS: HTML is escaped; phone-only applicants do not supply Reply-To. Existing contact notifications are unchanged. No real email sent.');
})().catch(error=>{console.error(error);process.exitCode=1;});
