import 'server-only';
import {d1} from './about-store';
import {contactMessageById,type ContactAttachment} from './contact-messages';
import {readContactAttachment} from './r2-store';
import {decryptResume} from './career-applications';
export type ContactMailState='pending'|'sending'|'sent'|'failed'|'unknown';
export type ContactMailRecord={message_id:string;status:ContactMailState;attempts:number;provider_id:string;error_code:string;updated_at:string};
export class EmailDeliveryError extends Error {constructor(public code:string,public uncertain=false){super(code);}}
let initialized:Promise<unknown>|undefined;
export async function ensureContactMail(){if(!initialized)initialized=d1({sql:"CREATE TABLE IF NOT EXISTS contact_mail(message_id TEXT PRIMARY KEY,status TEXT NOT NULL CHECK(status IN ('pending','sending','sent','failed','unknown')),attempts INTEGER NOT NULL DEFAULT 0,provider_id TEXT NOT NULL DEFAULT '',error_code TEXT NOT NULL DEFAULT '',updated_at TEXT NOT NULL)"}).catch(error=>{initialized=undefined;throw error;});await initialized;}
export function contactMailRecipient(source?:string,applicationType?:string){
 if(source==='global')return process.env.GLOBAL_NOTIFICATION_EMAIL?.trim()??'';
 if(source==='e-service')return (applicationType==='request'?process.env.ESERVICE_REQUEST_NOTIFICATION_EMAIL:applicationType==='network'?process.env.ESERVICE_NETWORK_NOTIFICATION_EMAIL:undefined)?.trim()??'';
 return (source==='solutions-detail'?process.env.SOLUTIONS_NOTIFICATION_EMAIL:process.env.CONTACT_NOTIFICATION_EMAIL)?.trim()??'';
}
export function contactMailConfigured(source?:string,applicationType?:string){return ['CLOUDFLARE_ACCOUNT_ID','CLOUDFLARE_EMAIL_API_TOKEN','MAIL_FROM_ADDRESS'].every(key=>Boolean(process.env[key]?.trim()))&&Boolean(contactMailRecipient(source,applicationType));}
const emailAddress=(value:string)=>/^[^\s@<>\r\n]+@[^\s@<>\r\n]+\.[^\s@<>\r\n]+$/.test(value);
const escapeHTML=(value:string)=>value.replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]!));
/** Validated sender and recipient come only from server configuration. Visitors become Reply-To. */
export async function contactMailPayload(id:string){
 const message=await contactMessageById(id);if(!message||message.status!=='ready')throw new EmailDeliveryError('message_not_ready');
 const data=JSON.parse(message.data) as Record<string,string>,files=JSON.parse(message.files) as ContactAttachment[];
 if(!contactMailConfigured(data.source,data.serviceApplicationType))throw new EmailDeliveryError('configuration');
 const from=process.env.MAIL_FROM_ADDRESS!.trim(),to=contactMailRecipient(data.source,data.serviceApplicationType),name=(process.env.MAIL_FROM_NAME??'SEMPA').replace(/[<>"\r\n]/g,'').trim();
 if(!emailAddress(from)||!emailAddress(to))throw new EmailDeliveryError('configuration');
 if(data.source!=='e-service'&&!emailAddress(data.corporateEmail))throw new EmailDeliveryError('invalid_reply_to');
 const labels:Record<string,string>={source:'Form kaynağı',solutionTitle:'Çözüm',countryCity:'Ülke / şehir',inquiryType:'Başvuru türü',fullName:'Ad soyad',companyName:'Firma',corporateEmail:'E-posta',phoneNumber:'Telefon',industry:'Sektör',fluidType:'Akışkan türü',estimatedFlowRate:'Tahmini debi',estimatedPressure:'Tahmini basınç',projectDetails:'Proje ayrıntıları'};
 const rows=data.source==='e-service'?
  [['Başvuru tipi',data.serviceApplicationLabel],[data.serviceExpertiseLabel,data.serviceExpertise],[data.serviceSerialLabel,data.serviceSerial],['Talep / başvuru türü',data.serviceRequestType],['Konum / hizmet bölgesi',data.serviceLocation],['İlgili kişi',data.fullName],['Firma',data.companyName],['Telefon',data.phoneNumber],['Ayrıntılar',data.projectDetails]].filter(([,value])=>value):
  Object.entries(labels).filter(([key])=>data[key]).map(([key,label])=>[label,data[key]]);
 const notificationTitle=data.source==='global'?'Yeni küresel iş ortaklığı ve ihracat talebi':data.source==='e-service'?(data.serviceApplicationType==='network'?'Yeni servis ağı başvurusu':'Yeni servis talebi'):'Yeni iletişim mesajı';
 const origin=new URL(process.env.SITE_URL??'https://testartech.site');if(!['https:','http:'].includes(origin.protocol))throw new EmailDeliveryError('configuration');
 const adminLink=new URL('/admin/contact/messages',origin).toString();
 const fileText=files.map(file=>file.name).join(', '),includeFiles=files.reduce((total,file)=>total+file.size,0)<=18*1024*1024;
 const text=['SEMPA — '+notificationTitle,...rows.map(([label,value])=>label+': '+value),'Dil: '+message.locale.toUpperCase(),'Kayıt: '+id,'Ekler: '+(fileText||'Yok'),...(!includeFiles?['Dosyalar boyutları nedeniyle e-postaya eklenmedi. Yönetim panelinden güvenle indirilebilir.']:[]),'Yönetim paneli: '+adminLink].join('\n\n');
 const html='<div style="font-family:Arial,sans-serif;max-width:680px;margin:auto;color:#173f67"><h1 style="color:#005eff;font-size:24px">SEMPA · '+escapeHTML(notificationTitle)+'</h1><table style="width:100%;border-collapse:collapse">'+rows.map(([label,value])=>'<tr><th style="padding:12px;text-align:left;vertical-align:top;border-bottom:1px solid #dce8f2">'+escapeHTML(label)+'</th><td style="padding:12px;white-space:pre-wrap;word-break:break-word;border-bottom:1px solid #dce8f2">'+escapeHTML(value)+'</td></tr>').join('')+'</table><p>Ekler: '+escapeHTML(fileText||'Yok')+'</p>'+(!includeFiles?'<p>Dosyaları yönetim panelinden güvenle indirebilirsiniz.</p>':'')+'<p><a href="'+escapeHTML(adminLink)+'" style="color:#005eff">Mesajı yönetim panelinde görüntüle</a></p><p style="font-size:12px;color:#708ba5">Kayıt: '+escapeHTML(id)+' · '+escapeHTML(message.locale.toUpperCase())+'</p></div>';
 const attachments=[];if(includeFiles)for(let index=0;index<files.length;index++)attachments.push({filename:files[index].name,type:files[index].type,disposition:'attachment',content:decryptResume(await readContactAttachment(id,index)).toString('base64')});
 return {from:name?{address:from,name}:from,to,...(data.source!=='e-service'?{reply_to:data.corporateEmail}:{}),subject:data.source==='global'?'SEMPA | '+notificationTitle:data.source==='e-service'?'SEMPA | '+notificationTitle:data.source==='solutions-detail'?'SEMPA | Yeni mühendislik danışmanlığı talebi':'SEMPA | Yeni iletişim mesajı',text,html,...(attachments.length?{attachments}:{})};
}
export async function contactMailStatus(id:string){await ensureContactMail();const result=await d1({sql:'SELECT * FROM contact_mail WHERE message_id=?',params:[id]});return result[0].results[0] as unknown as ContactMailRecord|undefined;}
/** A persisted unique claim prevents concurrent/retried form requests from sending the same notification twice. */
export async function deliverContactMail(id:string,{retry=false}:{retry?:boolean}={}):Promise<ContactMailState>{
 await ensureContactMail();
 await d1({sql:"INSERT INTO contact_mail(message_id,status,updated_at) VALUES(?,'pending',?) ON CONFLICT(message_id) DO NOTHING",params:[id,new Date().toISOString()]});
 const claimed=await d1({sql:`UPDATE contact_mail SET status='sending',attempts=attempts+1,error_code='',updated_at=? WHERE message_id=? AND status IN ('pending'${retry?",'failed'":''})`,params:[new Date().toISOString(),id]});
 if(claimed[0].meta.changes!==1)return (await contactMailStatus(id))?.status??'unknown';
 let attempted=false;
 try{
  const body=await contactMailPayload(id);attempted=true;
  const response=await fetch(`https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/email/sending/send`,{method:'POST',headers:{Authorization:'Bearer '+process.env.CLOUDFLARE_EMAIL_API_TOKEN,'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store',signal:AbortSignal.timeout(15000)});
  let result:{success?:boolean;result?:{message_id?:string;delivered?:string[];queued?:string[]};errors?:{code?:number}[]};
  try{result=await response.json();}catch{throw new EmailDeliveryError('invalid_provider_response',true);}
  if(!response.ok||!result.success)throw new EmailDeliveryError('provider_'+(result.errors?.[0]?.code??response.status),response.status>=500);
  if(!result.result?.message_id||![...(result.result.delivered??[]),...(result.result.queued??[])].some(address=>address.toLowerCase()===body.to.trim().toLowerCase()))throw new EmailDeliveryError('recipient_not_accepted');
  await d1({sql:"UPDATE contact_mail SET status='sent',provider_id=?,updated_at=? WHERE message_id=? AND status='sending'",params:[result.result.message_id,new Date().toISOString(),id]});return 'sent';
 }catch(error){
  const uncertain=error instanceof EmailDeliveryError?error.uncertain:attempted,status=uncertain?'unknown':'failed',code=error instanceof EmailDeliveryError?error.code:attempted?'connection_uncertain':'preparation_failed';
  await d1({sql:"UPDATE contact_mail SET status=?,error_code=?,updated_at=? WHERE message_id=? AND status='sending'",params:[status,code,new Date().toISOString(),id]});
  return status;
 }
}
export async function contactMailStatuses(ids:string[]){await ensureContactMail();const rows=await d1({batch:[{sql:"UPDATE contact_mail SET status='unknown',error_code='interrupted',updated_at=? WHERE status='sending' AND updated_at<?",params:[new Date().toISOString(),new Date(Date.now()-120000).toISOString()]},{sql:'SELECT * FROM contact_mail WHERE message_id IN (SELECT value FROM json_each(?))',params:[JSON.stringify(ids)]}]});return rows[1].results as unknown as ContactMailRecord[];}
