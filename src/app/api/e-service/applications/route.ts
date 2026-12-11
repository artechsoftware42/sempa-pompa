import {createHash} from "node:crypto";
import {NextResponse} from "next/server";
import {sameOrigin} from "@/lib/server/admin-auth";
import {d1} from "@/lib/server/about-store";
import {protectContactForm,FormSecurityError} from "@/lib/server/form-security";
import {FORM_SECURITY_COPY} from "@/lib/content/form-security";
import {resolveSiteLocale} from "@/lib/site-language";
import {ESERVICE_DEFAULTS,type EServiceContent} from "@/lib/content/digital-pages";
import {validateEServiceFields,type EServiceApplicationType} from "@/lib/content/eservice-form";
import {limitedMultipart,validApplicationId} from "@/lib/server/career-applications";
import {readDigitalPage} from "@/lib/server/digital-page-store";
import {ensureContactMessages,contactMessageById} from "@/lib/server/contact-messages";
import {ensureContactMail,contactMailConfigured,deliverContactMail} from "@/lib/server/contact-mail";
export const runtime="nodejs";
export async function POST(request:Request){
 const locale=resolveSiteLocale(request.headers.get("x-form-locale"),undefined);
 let copy=ESERVICE_DEFAULTS[locale].service_form;
 if(!sameOrigin(request))return NextResponse.json({error:copy.common.errorMessage},{status:403});
 try{
  const ipHash=await protectContactForm(request,"e-service");
  const form=await limitedMultipart(request,64*1024);
  const type=form.get("applicationType");
  if(type!=="request"&&type!=="network")return NextResponse.json({error:copy.common.errorMessage},{status:400});
  const applicationType:EServiceApplicationType=type;
  if(!contactMailConfigured("e-service",applicationType))throw new Error("E-service notification configuration missing");
  const rows=await readDigitalPage("e-service",locale);
  const savedCopy=rows.find(row=>row.section==="service_form")?.content as EServiceContent["service_form"]|undefined;
  if(!savedCopy)throw new Error("E-service form content unavailable");
  copy={...savedCopy,common:{...copy.common,...savedCopy.common}};
  const {fields,values}=validateEServiceFields(Object.fromEntries(form),applicationType,copy);
  const id=String(form.get("requestId")??"");
  if(!validApplicationId(id)||Object.keys(fields).length)return NextResponse.json({error:fields.phone??copy.common.requiredError,fields},{status:400});
  const fingerprint=createHash("sha256").update(JSON.stringify({applicationType,values,locale})).digest("hex");
  const existing=await contactMessageById(id);
  if(existing&&existing.fingerprint!==fingerprint)return NextResponse.json({error:copy.common.errorMessage},{status:409});
  if(existing&&existing.status!=="ready")return NextResponse.json({error:copy.common.sendingMessage},{status:409});
  if(!existing){
   const variant=copy[applicationType],now=new Date().toISOString();
   const data={source:"e-service",serviceApplicationType:applicationType,serviceApplicationLabel:variant.label,
    serviceExpertiseLabel:variant.expertiseLabel,serviceExpertise:values.expertise,serviceSerialLabel:variant.serialLabel,serviceSerial:values.serial,
    serviceRequestType:variant.options.find(option=>option.id===values.requestType)!.label,serviceLocation:values.location,
    fullName:values.contact,companyName:values.company,phoneNumber:values.phone,projectDetails:values.details};
   await ensureContactMessages();await ensureContactMail();
   const inserted=await d1({batch:[{
    sql:"INSERT INTO contact_messages(id,created_at,locale,data,files,fingerprint,ip_hash,status) SELECT ?,?,?,?,'[]',?,?,'ready' WHERE (SELECT COUNT(*) FROM contact_messages WHERE ip_hash=? AND created_at>?)<20 ON CONFLICT(id) DO NOTHING",
    params:[id,now,locale,JSON.stringify(data),fingerprint,ipHash,ipHash,new Date(Date.now()-3600000).toISOString()],
   },{sql:"INSERT INTO contact_mail(message_id,status,updated_at) SELECT id,'pending',? FROM contact_messages WHERE id=? AND fingerprint=? AND status='ready' ON CONFLICT(message_id) DO NOTHING",params:[now,id,fingerprint]}]});
   if(inserted[0].meta.changes!==1){
    const raced=await contactMessageById(id);
    if(!raced)return NextResponse.json({error:FORM_SECURITY_COPY[locale].limited},{status:429,headers:{"Retry-After":"3600"}});
    if(raced.fingerprint!==fingerprint)return NextResponse.json({error:copy.common.errorMessage},{status:409});
   }
  }
  // The same persisted notification claim handles double clicks and ambiguous network retries.
  const notification=await deliverContactMail(id);
  return NextResponse.json({ok:true,id,notification},{status:existing?200:201,headers:{"Cache-Control":"no-store"}});
 }catch(error){
  if(error instanceof FormSecurityError)return NextResponse.json({error:FORM_SECURITY_COPY[locale][error.kind]},{status:error.status,headers:{"Cache-Control":"no-store",...(error.kind==="limited"?{"Retry-After":"60"}:{})}});
  console.error("E-service application unavailable; check D1 and notification configuration.");
  return NextResponse.json({error:copy.common.errorMessage},{status:error instanceof Error&&error.message==="BODY_LIMIT"?413:503,headers:{"Cache-Control":"no-store"}});
 }
}
