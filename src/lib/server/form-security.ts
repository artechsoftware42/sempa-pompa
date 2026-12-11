import 'server-only';
import {createHash,createHmac} from 'node:crypto';
import {isIP} from 'node:net';
import {d1} from './about-store';
export class FormSecurityError extends Error {constructor(public kind:'required'|'unavailable'|'limited',public status:number){super(kind);}}
let initialized:Promise<unknown>|undefined;
async function ensureSecurity(){if(!initialized)initialized=d1({batch:[{sql:'CREATE TABLE IF NOT EXISTS form_security_limits(scope TEXT NOT NULL,client TEXT NOT NULL,window INTEGER NOT NULL,count INTEGER NOT NULL,PRIMARY KEY(scope,client,window))'},{sql:'CREATE TABLE IF NOT EXISTS form_security_tokens(token_hash TEXT PRIMARY KEY,created_at INTEGER NOT NULL)'}]}).catch(error=>{initialized=undefined;throw error;});await initialized;}
export function formClientHash(request:Request){const secret=process.env.ADMIN_SESSION_SECRET;if(!secret)throw new FormSecurityError('unavailable',503);const ip=request.headers.get('x-real-ip')??request.headers.get('cf-connecting-ip')??request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()??'unknown';return {hash:createHmac('sha256',secret).update(ip).digest('hex'),ip:isIP(ip)?ip:undefined};}
const localAttempts=new Map<string,{window:number;count:number}>();let localWindow=0,localTotal=0;
function localBudget(hash:string){const window=Math.floor(Date.now()/60000);if(window!==localWindow){localWindow=window;localTotal=0;localAttempts.clear();}const entry=localAttempts.get(hash)??{window,count:0};entry.count++;localAttempts.set(hash,entry);if(++localTotal>180||entry.count>12)throw new FormSecurityError('limited',429);}
/** Bound database/verification load before reading any uploaded files. */
export async function protectContactForm(request:Request,action:"contact"|"career"|"newsletter"|"e-service"|"global"="contact"){
 const secret=process.env.TURNSTILE_SECRET_KEY,siteKey=process.env.TURNSTILE_SITE_KEY;
 if(!secret||!siteKey)throw new FormSecurityError('unavailable',503);
 const token=request.headers.get('x-turnstile-token');if(!token||token.length>2048)throw new FormSecurityError('required',403);
 const {hash,ip}=formClientHash(request);localBudget(hash);await ensureSecurity();
 const window=Math.floor(Date.now()/60000),result=await d1({batch:[
  {sql:"INSERT INTO form_security_limits(scope,client,window,count) VALUES('contact','all',?,1) ON CONFLICT(scope,client,window) DO UPDATE SET count=count+1 RETURNING count AS content",params:[String(window)]},
  {sql:"INSERT INTO form_security_limits(scope,client,window,count) VALUES('contact',?,?,1) ON CONFLICT(scope,client,window) DO UPDATE SET count=count+1 RETURNING count AS content",params:[hash,String(window)]},
  {sql:'DELETE FROM form_security_limits WHERE window<?',params:[String(window-60)]},
  {sql:'DELETE FROM form_security_tokens WHERE created_at<?',params:[String(Date.now()-10*60000)]},
 ]});
 if(Number(result[0].results[0]?.content)>120||Number(result[1].results[0]?.content)>12)throw new FormSecurityError('limited',429);
 let response:Response;
 try{response=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({secret,response:token,...(ip?{remoteip:ip}:{})}),cache:'no-store',signal:AbortSignal.timeout(10000)});}catch{throw new FormSecurityError('unavailable',503);}
 if(!response.ok)throw new FormSecurityError('unavailable',503);
 let data:{success?:boolean;action?:string;hostname?:string};try{data=await response.json();}catch{throw new FormSecurityError('unavailable',503);}
 const expected=new URL(request.headers.get('origin')??request.url).hostname.toLowerCase();
 if(!data.success||data.action!==action||data.hostname?.toLowerCase()!==expected)throw new FormSecurityError('required',403);
 const consumed=await d1({sql:'INSERT INTO form_security_tokens(token_hash,created_at) VALUES(?,?) ON CONFLICT(token_hash) DO NOTHING',params:[createHash('sha256').update(token).digest('hex'),String(Date.now())]});
 if(consumed[0].meta.changes!==1)throw new FormSecurityError('required',403);
 return hash;
}
