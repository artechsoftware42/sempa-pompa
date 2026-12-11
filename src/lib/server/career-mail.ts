import 'server-only';
import {d1} from './about-store';
import {applicationById,decryptResume} from './career-applications';
import {readPrivateResume} from './r2-store';
import {EmailDeliveryError} from './contact-mail';
export type CareerMailState='pending'|'sending'|'sent'|'failed'|'unknown';
export type CareerMailRecord={message_id:string;status:CareerMailState;attempts:number;provider_id:string;error_code:string;updated_at:string};
let initialized:Promise<unknown>|undefined;
export async function ensureCareerMail(){if(!initialized)initialized=d1({sql:"CREATE TABLE IF NOT EXISTS career_mail(message_id TEXT PRIMARY KEY,status TEXT NOT NULL CHECK(status IN ('pending','sending','sent','failed','unknown')),attempts INTEGER NOT NULL DEFAULT 0,provider_id TEXT NOT NULL DEFAULT '',error_code TEXT NOT NULL DEFAULT '',updated_at TEXT NOT NULL)"}).catch(error=>{initialized=undefined;throw error;});await initialized;}
export function careerMailConfigured(){return ['CLOUDFLARE_ACCOUNT_ID','CLOUDFLARE_EMAIL_API_TOKEN','MAIL_FROM_ADDRESS','CAREER_NOTIFICATION_EMAIL'].every(key=>Boolean(process.env[key]?.trim()));}
const emailAddress=(value:string)=>/^[^\s@<>\r\n]+@[^\s@<>\r\n]+\.[^\s@<>\r\n]+$/.test(value);
const escapeHTML=(value:string)=>value.replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]!));
/** Only the configured recruitment mailbox receives applicant data; CV storage remains private. */
export async function careerMailPayload(id:string){
 if(!careerMailConfigured())throw new EmailDeliveryError('configuration');
 const from=process.env.MAIL_FROM_ADDRESS!.trim(),to=process.env.CAREER_NOTIFICATION_EMAIL!.trim(),name=(process.env.MAIL_FROM_NAME??'SEMPA').replace(/[<>"\r\n]/g,'').trim();
 if(!emailAddress(from)||!emailAddress(to))throw new EmailDeliveryError('configuration');
 const application=await applicationById(id);if(!application||application.status!=='ready')throw new EmailDeliveryError('application_not_ready');
 const data=JSON.parse(application.data) as Record<string,unknown>;
 if(typeof data.email!=='string'||!emailAddress(data.email))throw new EmailDeliveryError('invalid_reply_to');
 const labels:Record<string,string>={fullName:'Ad soyad',email:'E-posta',phone:'Telefon',city:'Şehir',educationLabel:'Eğitim',school:'Okul',experienceLabel:'Deneyim',portfolio:'Portfolyo',coverLetter:'Ön yazı'};
 const rows=[['Pozisyon',application.position_title],...Object.entries(labels).filter(([key])=>typeof data[key]==='string'&&data[key]).map(([key,label])=>[label,String(data[key])]),['Yetkinlikler',Array.isArray(data.competencyLabels)?data.competencyLabels.map(String).join(', '):'']];
 const origin=new URL(process.env.SITE_URL??'https://testartech.site');if(!['https:','http:'].includes(origin.protocol))throw new EmailDeliveryError('configuration');
 const adminLink=new URL('/admin/career/applications',origin).toString();
 const text=['SEMPA — Yeni kariyer başvurusu',...rows.map(([label,value])=>label+': '+value),'CV: '+application.resume_name,'Kayıt: '+id,'Yönetim paneli: '+adminLink].join('\n\n');
 const html='<div style="font-family:Arial,sans-serif;color:#173f67"><h1>SEMPA · Yeni kariyer başvurusu</h1><table>'+rows.map(([label,value])=>'<tr><th style="text-align:left;padding:10px">'+escapeHTML(label)+'</th><td style="white-space:pre-wrap;padding:10px">'+escapeHTML(value)+'</td></tr>').join('')+'</table><p><a href="'+escapeHTML(adminLink)+'">Başvuruyu yönetim panelinde görüntüle</a></p></div>';
 const cv=decryptResume(await readPrivateResume(id));
 return {from:name?{address:from,name}:from,to,reply_to:data.email,subject:'SEMPA | Yeni kariyer başvurusu',text,html,attachments:[{filename:application.resume_name,type:application.resume_type,disposition:'attachment',content:cv.toString('base64')}]};
}
export async function careerMailStatus(id:string){await ensureCareerMail();const result=await d1({sql:'SELECT * FROM career_mail WHERE message_id=?',params:[id]});return result[0].results[0] as unknown as CareerMailRecord|undefined;}
/** A persisted unique claim prevents concurrent/retried form requests from sending the same notification twice. */
export async function deliverCareerMail(id:string,{retry=false}:{retry?:boolean}={}):Promise<CareerMailState>{
 await ensureCareerMail();
 await d1({sql:"INSERT INTO career_mail(message_id,status,updated_at) VALUES(?,'pending',?) ON CONFLICT(message_id) DO NOTHING",params:[id,new Date().toISOString()]});
 const claimed=await d1({sql:`UPDATE career_mail SET status='sending',attempts=attempts+1,error_code='',updated_at=? WHERE message_id=? AND status IN ('pending'${retry?",'failed'":''})`,params:[new Date().toISOString(),id]});
 if(claimed[0].meta.changes!==1)return (await careerMailStatus(id))?.status??'unknown';
 let attempted=false;
 try{
  const body=await careerMailPayload(id);attempted=true;
  const response=await fetch(`https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/email/sending/send`,{method:'POST',headers:{Authorization:'Bearer '+process.env.CLOUDFLARE_EMAIL_API_TOKEN,'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store',signal:AbortSignal.timeout(15000)});
  let result:{success?:boolean;result?:{message_id?:string;delivered?:string[];queued?:string[]};errors?:{code?:number}[]};
  try{result=await response.json();}catch{throw new EmailDeliveryError('invalid_provider_response',true);}
  if(!response.ok||!result.success)throw new EmailDeliveryError('provider_'+(result.errors?.[0]?.code??response.status),response.status>=500);
  if(!result.result?.message_id||![...(result.result.delivered??[]),...(result.result.queued??[])].some(address=>address.toLowerCase()===process.env.CAREER_NOTIFICATION_EMAIL!.trim().toLowerCase()))throw new EmailDeliveryError('recipient_not_accepted');
  await d1({sql:"UPDATE career_mail SET status='sent',provider_id=?,updated_at=? WHERE message_id=? AND status='sending'",params:[result.result.message_id,new Date().toISOString(),id]});return 'sent';
 }catch(error){
  const uncertain=error instanceof EmailDeliveryError?error.uncertain:attempted,status=uncertain?'unknown':'failed',code=error instanceof EmailDeliveryError?error.code:attempted?'connection_uncertain':'preparation_failed';
  await d1({sql:"UPDATE career_mail SET status=?,error_code=?,updated_at=? WHERE message_id=? AND status='sending'",params:[status,code,new Date().toISOString(),id]});
  return status;
 }
}
export async function careerMailStatuses(ids:string[]){await ensureCareerMail();const rows=await d1({batch:[{sql:"UPDATE career_mail SET status='unknown',error_code='interrupted',updated_at=? WHERE status='sending' AND updated_at<?",params:[new Date().toISOString(),new Date(Date.now()-120000).toISOString()]},{sql:'SELECT * FROM career_mail WHERE message_id IN (SELECT value FROM json_each(?))',params:[JSON.stringify(ids)]}]});return rows[1].results as unknown as CareerMailRecord[];}
