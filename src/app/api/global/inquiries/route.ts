import {createHash} from "node:crypto";
import {NextResponse} from "next/server";
import {sameOrigin} from "@/lib/server/admin-auth";
import {d1} from "@/lib/server/about-store";
import {protectContactForm,FormSecurityError} from "@/lib/server/form-security";
import {FORM_SECURITY_COPY} from "@/lib/content/form-security";
import {resolveSiteLocale} from "@/lib/site-language";
import {GLOBAL_DEFAULTS,type GlobalContent} from "@/lib/content/digital-pages";
import {validateGlobalInquiry} from "@/lib/content/global-form";
import {limitedMultipart,validApplicationId} from "@/lib/server/career-applications";
import {readDigitalPage} from "@/lib/server/digital-page-store";
import {ensureContactMessages,contactMessageById} from "@/lib/server/contact-messages";
import {ensureContactMail,contactMailConfigured,deliverContactMail} from "@/lib/server/contact-mail";
export const runtime="nodejs";
export async function POST(request:Request){
 const locale=resolveSiteLocale(request.headers.get("x-form-locale"),undefined);
 let copy=GLOBAL_DEFAULTS[locale].export_inquiry;
 if(!sameOrigin(request))return NextResponse.json({error:copy.submission.errorMessage},{status:403});
 try{
  const ipHash=await protectContactForm(request,"global");
  const form=await limitedMultipart(request,64*1024);
  if(!contactMailConfigured("global"))throw new Error("Global notification configuration missing");
  const rows=await readDigitalPage("global",locale);
  const savedCopy=rows.find(row=>row.section==="export_inquiry")?.content as GlobalContent["export_inquiry"]|undefined;
  if(!savedCopy)throw new Error("Global form content unavailable");
  copy={...savedCopy,submission:{...copy.submission,...savedCopy.submission}};
  const {fields,values}=validateGlobalInquiry(Object.fromEntries(form));
  const id=String(form.get("requestId")??"");
  if(!validApplicationId(id)||fields.length)return NextResponse.json({error:copy.submission.requiredMessage,fields},{status:400});
  const fingerprint=createHash("sha256").update(JSON.stringify({source:"global",values,locale})).digest("hex");
  const existing=await contactMessageById(id);
  if(existing&&existing.fingerprint!==fingerprint)return NextResponse.json({error:copy.submission.errorMessage},{status:409});
  if(existing&&existing.status!=="ready")return NextResponse.json({error:copy.submission.sendingMessage},{status:409});
  if(!existing){
   const now=new Date().toISOString();
   const data={source:"global",fullName:values.contactPerson,companyName:values.companyName,corporateEmail:values.businessEmail,phoneNumber:values.phone,countryCity:values.countryCity,inquiryType:values.inquiryType,projectDetails:values.projectSpecifications,privacyConsent:true};
   await ensureContactMessages();await ensureContactMail();
   const inserted=await d1({batch:[{
    sql:"INSERT INTO contact_messages(id,created_at,locale,data,files,fingerprint,ip_hash,status) SELECT ?,?,?,?,'[]',?,?,'ready' WHERE (SELECT COUNT(*) FROM contact_messages WHERE ip_hash=? AND created_at>?)<20 ON CONFLICT(id) DO NOTHING",
    params:[id,now,locale,JSON.stringify(data),fingerprint,ipHash,ipHash,new Date(Date.now()-3600000).toISOString()],
   },{sql:"INSERT INTO contact_mail(message_id,status,updated_at) SELECT id,'pending',? FROM contact_messages WHERE id=? AND fingerprint=? AND status='ready' ON CONFLICT(message_id) DO NOTHING",params:[now,id,fingerprint]}]});
   if(inserted[0].meta.changes!==1){
    const raced=await contactMessageById(id);
    if(!raced)return NextResponse.json({error:FORM_SECURITY_COPY[locale].limited},{status:429,headers:{"Retry-After":"3600"}});
    if(raced.fingerprint!==fingerprint)return NextResponse.json({error:copy.submission.errorMessage},{status:409});
   }
  }
  // The same persisted notification claim handles double clicks and ambiguous network retries.
  const notification=await deliverContactMail(id);
  return NextResponse.json({ok:true,id,notification},{status:existing?200:201,headers:{"Cache-Control":"no-store"}});
 }catch(error){
  if(error instanceof FormSecurityError)return NextResponse.json({error:FORM_SECURITY_COPY[locale][error.kind]},{status:error.status,headers:{"Cache-Control":"no-store",...(error.kind==="limited"?{"Retry-After":"60"}:{})}});
  console.error("Global inquiry unavailable; check D1 and notification configuration.");
  return NextResponse.json({error:copy.submission.errorMessage},{status:error instanceof Error&&error.message==="BODY_LIMIT"?413:503,headers:{"Cache-Control":"no-store"}});
 }
}
