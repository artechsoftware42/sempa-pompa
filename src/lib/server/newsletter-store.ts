import 'server-only';
import {randomUUID,randomBytes,createHash} from 'node:crypto';
import {d1} from './about-store';
import {newsletterEmail,type NewsletterDraft} from '../content/newsletter';
let initialized:Promise<unknown>|undefined;
export async function ensureNewsletter(){if(!initialized)initialized=d1({batch:[
 {sql:"CREATE TABLE IF NOT EXISTS newsletter_subscribers(id TEXT PRIMARY KEY,email TEXT NOT NULL UNIQUE COLLATE NOCASE,locale TEXT NOT NULL,status TEXT NOT NULL CHECK(status IN ('active','unsubscribed')),source TEXT NOT NULL,created_at TEXT NOT NULL,consented_at TEXT NOT NULL,consent_text TEXT NOT NULL,updated_at TEXT NOT NULL)"},
 {sql:"CREATE INDEX IF NOT EXISTS newsletter_subscribers_status_date ON newsletter_subscribers(status,created_at)"},
 {sql:"CREATE TABLE IF NOT EXISTS newsletter_verifications(subscriber_id TEXT PRIMARY KEY,token_hash TEXT UNIQUE,expires_at INTEGER NOT NULL,confirmed_at TEXT NOT NULL DEFAULT '',requested_at INTEGER NOT NULL,window INTEGER NOT NULL,attempts INTEGER NOT NULL DEFAULT 1,send_state TEXT NOT NULL DEFAULT 'pending',locale TEXT NOT NULL,source TEXT NOT NULL,consent_text TEXT NOT NULL)"},
 {sql:"CREATE VIEW IF NOT EXISTS newsletter_audience AS SELECT s.*,CASE WHEN s.status='unsubscribed' THEN 'unsubscribed' WHEN v.confirmed_at<>'' THEN 'active' ELSE 'pending' END AS subscription_status,COALESCE(v.confirmed_at,'') AS verified_at FROM newsletter_subscribers s LEFT JOIN newsletter_verifications v ON v.subscriber_id=s.id"},
 {sql:"CREATE TABLE IF NOT EXISTS newsletter_drafts(id TEXT PRIMARY KEY,content TEXT NOT NULL CHECK(json_valid(content)),version INTEGER NOT NULL DEFAULT 1,created_at TEXT NOT NULL,updated_at TEXT NOT NULL)"}
]}).catch(error=>{initialized=undefined;throw error;});await initialized;}
export const normalizeSubscriberEmail=newsletterEmail;
export const newsletterTokenHash=(token:string)=>createHash('sha256').update(token).digest('hex');
/** Pending requests cannot edit an already confirmed subscriber or invalidate a recent link. */
export async function subscribeNewsletter(email:string,locale:string,source:string,consentText:string){await ensureNewsletter();const now=new Date().toISOString(),time=Date.now(),window=Math.floor(time/86400000),token=randomBytes(32).toString('hex');
 const result=await d1({batch:[{sql:"INSERT INTO newsletter_subscribers(id,email,locale,status,source,created_at,consented_at,consent_text,updated_at) VALUES(?,?,?,'active',?,?,?,?,?) ON CONFLICT(email) DO NOTHING",params:[randomUUID(),email,locale,source,now,now,consentText,now]},
 {sql:"INSERT INTO newsletter_verifications(subscriber_id,token_hash,expires_at,requested_at,window,locale,source,consent_text) SELECT id,?,?,?,?,?,?,? FROM newsletter_subscribers WHERE email=? ON CONFLICT(subscriber_id) DO UPDATE SET token_hash=excluded.token_hash,expires_at=excluded.expires_at,requested_at=excluded.requested_at,window=excluded.window,attempts=CASE WHEN newsletter_verifications.window=excluded.window THEN newsletter_verifications.attempts+1 ELSE 1 END,send_state='pending',locale=excluded.locale,source=excluded.source,consent_text=excluded.consent_text WHERE newsletter_verifications.confirmed_at='' AND newsletter_verifications.requested_at<? AND (newsletter_verifications.window<>excluded.window OR newsletter_verifications.attempts<3) RETURNING subscriber_id AS content",params:[newsletterTokenHash(token),String(time+86400000),String(time),String(window),locale,source,consentText,email,String(time-60000)]}]});
 const id=result[1].results[0]?.content;if(typeof id==='string')return {id,token};
 const existing=(await d1({sql:"SELECT a.subscription_status AS status,v.token_hash,v.expires_at,v.send_state FROM newsletter_audience a LEFT JOIN newsletter_verifications v ON v.subscriber_id=a.id WHERE a.email=?",params:[email]}))[0].results[0] as unknown as {status:string;token_hash:string|null;expires_at:number;send_state:string}|undefined;
 if(existing?.status==='active'||existing?.token_hash&&Number(existing.expires_at)>time)return null;
 throw Error(existing?.send_state==='failed'?'NEWSLETTER_SEND_FAILED':'NEWSLETTER_LIMIT');
}
export async function verificationDelivery(id:string,token:string,state:'accepted'|'failed'|'unknown'){await d1({sql:"UPDATE newsletter_verifications SET send_state=?,token_hash=CASE WHEN ?='failed' THEN NULL ELSE token_hash END WHERE subscriber_id=? AND token_hash=?",params:[state,state,id,newsletterTokenHash(token)]});}
/** Preserve campaign totals while removing subscriber details and invalidating any outstanding link. */
export async function changeNewsletterSubscriber(id: string, action: "unsubscribe" | "delete-subscriber") {
 await ensureNewsletter();
 const subscriber = action === "delete-subscriber"
  ? {sql:"DELETE FROM newsletter_subscribers WHERE id=?",params:[id]}
  : {sql:"UPDATE newsletter_subscribers SET status='unsubscribed',updated_at=? WHERE id=?",params:[new Date().toISOString(),id]};
 const verification = action === "delete-subscriber"
  ? {sql:"DELETE FROM newsletter_verifications WHERE subscriber_id=?",params:[id]}
  : {sql:"UPDATE newsletter_verifications SET token_hash=NULL,confirmed_at='',expires_at=0 WHERE subscriber_id=?",params:[id]};
 const [result] = await d1({batch:[subscriber,verification]});
 return result.meta.changes > 0;
}
export async function newsletterChallenge(token:string){if(!/^[a-f0-9]{64}$/.test(token))return null;await ensureNewsletter();const rows=await d1({sql:"SELECT locale AS content FROM newsletter_verifications WHERE token_hash=? AND expires_at>? AND confirmed_at=''",params:[newsletterTokenHash(token),String(Date.now())]});return rows[0].results[0]?.content??null;}
export async function newsletterConfirmationState(token:string){if(!/^[a-f0-9]{64}$/.test(token))return null;await ensureNewsletter();const result=await d1({sql:"SELECT locale,confirmed_at FROM newsletter_verifications WHERE token_hash=? AND expires_at>?",params:[newsletterTokenHash(token),String(Date.now())]});const row=result[0].results[0] as unknown as {locale:string;confirmed_at:string}|undefined;return row?{locale:row.locale,confirmed:Boolean(row.confirmed_at)}:null;}
export async function confirmNewsletter(token:string){if(!/^[a-f0-9]{64}$/.test(token))return false;await ensureNewsletter();const hash=newsletterTokenHash(token),now=new Date().toISOString(),time=String(Date.now());const results=await d1({batch:[
 {sql:"UPDATE newsletter_subscribers SET status='active',locale=(SELECT locale FROM newsletter_verifications WHERE subscriber_id=newsletter_subscribers.id),source=(SELECT source FROM newsletter_verifications WHERE subscriber_id=newsletter_subscribers.id),consent_text=(SELECT consent_text FROM newsletter_verifications WHERE subscriber_id=newsletter_subscribers.id),consented_at=?,updated_at=? WHERE id=(SELECT subscriber_id FROM newsletter_verifications WHERE token_hash=? AND expires_at>? AND confirmed_at='')",params:[now,now,hash,time]},
 {sql:"UPDATE newsletter_verifications SET confirmed_at=? WHERE token_hash=? AND expires_at>? AND confirmed_at=''",params:[now,hash,time]}
 ]});return results[0].meta.changes===1&&results[1].meta.changes===1;}
export function parseNewsletterDraft(value:unknown):NewsletterDraft{
 if(!value||typeof value!=='object')throw Error('Taslak biçimi geçersiz.');const v=value as Record<string,unknown>;
 if(typeof v.subject!=='string'||!v.subject.trim()||v.subject.length>180||/[\r\n]/.test(v.subject)||typeof v.body!=='string'||!v.body.trim()||v.body.length>12000)throw Error('Taslak konusu ve mesajını kontrol edin.');
 if(!['all','en','tr','es','ru'].includes(String(v.locale)))throw Error('Taslak alıcı dili geçersiz.');
 if(v.id!==''&&(typeof v.id!=='string'||!/^[a-f0-9-]{36}$/.test(v.id)))throw Error('Taslak kimliği geçersiz.');
 if(!Number.isSafeInteger(v.version)||Number(v.version)<0)throw Error('Taslak sürümü geçersiz.');
 const files=v.attachments??[];if(!Array.isArray(files)||files.length>5||files.some(f=>!f||typeof f.id!=='string'||!/^[a-f0-9-]{36}$/.test(f.id))||new Set(files.map(f=>f.id)).size!==files.length)throw Error('Taslak ekleri geçersiz.');
 return {id:v.id as string,version:Number(v.version),updated_at:'',locale:v.locale as NewsletterDraft['locale'],subject:v.subject.trim(),body:v.body,name:v.subject.trim(),attachments:files.map(f=>({id:f.id,name:'',type:'',size:0}))};
}

export async function readNewsletterJSON(request:Request,limit:number){if(Number(request.headers.get('content-length'))>limit)throw Error('BODY_LIMIT');const reader=request.body?.getReader();if(!reader)throw Error('EMPTY_BODY');let total=0;const chunks:Uint8Array[]=[];while(true){const {value,done}=await reader.read();if(done)break;total+=value.length;if(total>limit){await reader.cancel();throw Error('BODY_LIMIT');}chunks.push(value);}return JSON.parse(Buffer.concat(chunks).toString('utf8'));}
