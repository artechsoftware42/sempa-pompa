import 'server-only';
import type {Locale} from '@/lib/content/about-us';
import {NEWSLETTER_VERIFY_COPY} from '@/lib/content/newsletter';
const escapeHTML=(value:string)=>value.replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]!));
export async function newsletterRecipientMode(): Promise<"verified_only" | "arbitrary" | "unknown"> {
 const account=process.env.CLOUDFLARE_ACCOUNT_ID,key=process.env.CLOUDFLARE_EMAIL_API_TOKEN;
 if(!account||!key)return "unknown";
 try {
  const response=await fetch(`https://api.cloudflare.com/client/v4/accounts/${account}/email/sending/limits`,{
   headers:{Authorization:"Bearer "+key},next:{revalidate:60},signal:AbortSignal.timeout(3500),
  });
  if(!response.ok)return "unknown";
  const {result}=await response.json();
  const mode = result?.recipient_mode;
  return mode === "verified_only" || mode === "arbitrary" ? mode : "unknown";
 } catch { return "unknown"; }
}

export function newsletterConfirmationUrl(token:string,request:Request){const base=process.env.NODE_ENV==='production'?(process.env.SITE_URL??'https://testartech.site'):new URL(request.url).origin;if(!base)throw Error('Newsletter site URL missing');const origin=new URL(base);if(!['http:','https:'].includes(origin.protocol)||origin.username||origin.password)throw Error('Newsletter site URL invalid');const url=new URL('/api/newsletter/confirm',origin);url.searchParams.set('token',token);return url.toString();}
export async function sendNewsletterVerification(email:string,locale:Locale,url:string):Promise<'accepted'|'failed'|'unknown'>{
 const account=process.env.CLOUDFLARE_ACCOUNT_ID,key=process.env.CLOUDFLARE_EMAIL_API_TOKEN,from=process.env.MAIL_FROM_ADDRESS?.trim();if(!account||!key||!from||!/^[^\s@<>\r\n]+@[^\s@<>\r\n]+\.[^\s@<>\r\n]+$/.test(from))return 'failed';
 const copy=NEWSLETTER_VERIFY_COPY[locale],text=[copy.title,copy.intro,url,copy.expiry,copy.ignore].join('\n\n'),html='<div style="font-family:Arial,sans-serif;background:#edf4fc;padding:30px 16px"><div style="max-width:560px;margin:auto;background:white;border-radius:24px;padding:32px"><p style="color:#005eff;font-size:26px;font-weight:bold">SEMPA</p><h1 style="color:#0d5792;font-size:27px">'+escapeHTML(copy.title)+'</h1><p style="color:#536e88;line-height:1.7">'+escapeHTML(copy.intro)+'</p><a href="'+escapeHTML(url)+'" style="display:inline-block;background:#005eff;color:white;text-decoration:none;border-radius:28px;padding:15px 24px;margin:20px 0">'+escapeHTML(copy.button)+'</a><p style="font-size:12px;color:#718aa4;line-height:1.7">'+escapeHTML(copy.expiry)+'<br>'+escapeHTML(copy.ignore)+'</p></div></div>';
 let response:Response;try{response=await fetch(`https://api.cloudflare.com/client/v4/accounts/${account}/email/sending/send`,{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({from:{address:from,name:'SEMPA'},to:email,subject:'SEMPA | '+copy.title,text,html}),cache:'no-store',signal:AbortSignal.timeout(15000)});}catch{return 'unknown';}
 try{const data=await response.json();if(!response.ok||!data.success){
  const code = data.errors?.[0]?.code;
  console.warn("Newsletter confirmation rejected by provider", { status: response.status, code: typeof code === "number" ? code : undefined });
  return response.status>=500?'unknown':'failed';
 }return data.result?.message_id&&[...(data.result.delivered??[]),...(data.result.queued??[])].some((address:string)=>address.toLowerCase()===email)?'accepted':'failed';}catch{return 'unknown';}
}
