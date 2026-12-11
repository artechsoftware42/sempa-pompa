import {validateContactFields} from '@/lib/content/contact-form-validation';
import {readSolutionsContent} from '@/lib/server/solutions-store';
import {NextResponse,after} from "next/server";
import {protectContactForm,FormSecurityError} from "@/lib/server/form-security";
import {FORM_SECURITY_COPY} from "@/lib/content/form-security";
import {contactMailConfigured,ensureContactMail,deliverContactMail} from "@/lib/server/contact-mail";
import {createHash} from "node:crypto";
import {sameOrigin} from "@/lib/server/admin-auth";
import {d1} from "@/lib/server/about-store";
import {readContact} from "@/lib/server/contact-store";
import {CONTACT_DEFAULTS,type ContactContent} from "@/lib/content/contact";
import {resolveSiteLocale} from "@/lib/site-language";
import {limitedMultipart,validApplicationId,encryptResume} from "@/lib/server/career-applications";
import {CONTACT_FILE_TYPES,validContactAttachment,contactMessageById,ensureContactMessages,type ContactAttachment} from "@/lib/server/contact-messages";
import {putContactAttachment,removeContactAttachments} from "@/lib/server/r2-store";
export const runtime="nodejs";
export async function POST(request:Request){
 if(!sameOrigin(request))return NextResponse.json({error:"İstek doğrulanamadı."},{status:403});
 let copy=CONTACT_DEFAULTS.en.contact_form,reserved="",fileCount=0;
 try{
  const ipHash=await protectContactForm(request);
  const form=await limitedMultipart(request,27*1024*1024),locale=resolveSiteLocale(form.get("locale"),undefined);copy=CONTACT_DEFAULTS[locale].contact_form;
  if(!contactMailConfigured(form.get("source")==="solutions-detail"?"solutions-detail":undefined))throw new Error("Email configuration missing");
  const content=(await readContact(locale)).find(row=>row.section==="contact_form")?.content as ContactContent["contact_form"]|undefined;if(!content)throw new Error("Content unavailable");copy=content;
  const data:Record<string,string>={},fields:Record<string,string>={};
  for(const [key,max] of Object.entries({fullName:160,companyName:200,corporateEmail:254,phoneNumber:30,industry:200,fluidType:200,estimatedFlowRate:80,estimatedPressure:80,projectDetails:10000})){const value=form.get(key);if(typeof value!=="string"||value.length>max)return NextResponse.json({error:copy.submission.validationError,fields:{[key]:copy.contact.requiredError},code:"invalid_field_"+key},{status:400});data[key]=value.trim();}
  if(form.get('source')==='solutions-detail'){
   const slug=form.get('solutionSlug');if(typeof slug!=='string'||slug.length>120)return NextResponse.json({error:copy.submission.validationError,code:'invalid_solution_slug'},{status:400});
   const solution=(await readSolutionsContent(locale)).solution_records.solutions.find(item=>item.slug===slug);
   if(!solution)return NextResponse.json({error:copy.submission.validationError,code:'solution_not_found'},{status:400});
   data.source='solutions-detail';data.solutionSlug=solution.slug;data.solutionTitle=solution.title;
  }
  Object.assign(fields,validateContactFields(data,copy.contact));
  data.corporateEmail=data.corporateEmail.toLowerCase();
  if(form.get("privacyConsent")!=="true")fields.privacyConsent=copy.contact.requiredError;
  if(Object.keys(fields).length)return NextResponse.json({error:copy.submission.validationError,fields},{status:400});
  const id=String(form.get("requestId")??"");if(!validApplicationId(id))return NextResponse.json({error:copy.submission.errorMessage},{status:400});
  const files=form.getAll("attachments");if(files.length>5)return NextResponse.json({error:copy.details.countError},{status:400});
  const prepared:{bytes:Buffer;meta:ContactAttachment}[]=[];let total=0;
  for(const file of files){if(!(file instanceof File)||!file.size)return NextResponse.json({error:copy.details.typeError},{status:400});total+=file.size;if(file.size>10*1024*1024||total>25*1024*1024)return NextResponse.json({error:copy.details.sizeError},{status:400});const extension=file.name.split(".").pop()?.toLowerCase()??"",type=CONTACT_FILE_TYPES[extension];if(!type)return NextResponse.json({error:copy.details.typeError},{status:400});const bytes=Buffer.from(await file.arrayBuffer());if(!await validContactAttachment(bytes,extension))return NextResponse.json({error:copy.details.typeError},{status:400});prepared.push({bytes,meta:{name:file.name.replaceAll("\\","/").split("/").pop()!.replace(/[\x00-\x1f\x7f]/g,"").slice(-180),type,size:bytes.length}});}
  const fingerprint=createHash("sha256").update(JSON.stringify({data,locale,files:prepared.map(file=>({meta:file.meta,hash:createHash("sha256").update(file.bytes).digest("hex")}))})).digest("hex");
  const existing=await contactMessageById(id);if(existing){if(existing.fingerprint!==fingerprint)return NextResponse.json({error:copy.submission.errorMessage},{status:409});if(existing.status==="ready"){after(()=>deliverContactMail(id).then(()=>{}).catch(()=>{console.error("Contact notification is pending; see contact_mail.");}));return NextResponse.json({ok:true,id});}return NextResponse.json({error:copy.submission.sendingMessage},{status:409,headers:{"Retry-After":"2"}});}
  const encrypted=prepared.map(file=>encryptResume(file.bytes));await ensureContactMessages();
  const now=new Date().toISOString();
  const payload=JSON.stringify({...data,privacyConsent:true,privacyText:copy.submission.privacyText,consentedAt:now});
  const result=await d1({sql:`INSERT INTO contact_messages(id,created_at,locale,data,files,fingerprint,ip_hash,status) SELECT ?,?,?,?,?,?,?,'pending' WHERE (SELECT COUNT(*) FROM contact_messages WHERE ip_hash=? AND created_at>?)<20 ON CONFLICT(id) DO NOTHING`,params:[id,now,locale,payload,JSON.stringify(prepared.map(file=>file.meta)),fingerprint,ipHash,ipHash,new Date(Date.now()-3600000).toISOString()]});
  if(result[0].meta.changes!==1)return NextResponse.json({error:copy.submission.errorMessage},{status:429,headers:{"Retry-After":"3600"}});
  reserved=id;fileCount=prepared.length;for(let index=0;index<encrypted.length;index++)await putContactAttachment(id,index,encrypted[index]);
  await ensureContactMail();
  const saved=await d1({batch:[{sql:"UPDATE contact_messages SET status='ready' WHERE id=? AND status='pending'",params:[id]},{sql:"INSERT INTO contact_mail(message_id,status,updated_at) VALUES(?,'pending',?) ON CONFLICT(message_id) DO NOTHING",params:[id,now]}]});if(saved[0].meta.changes!==1)throw new Error("Save unavailable");reserved="";after(()=>deliverContactMail(id).then(()=>{}).catch(()=>{console.error("Contact notification is pending; see contact_mail.");}));return NextResponse.json({ok:true,id},{status:201,headers:{"Cache-Control":"no-store"}});
 }catch(error){if(error instanceof FormSecurityError){const locale=resolveSiteLocale(request.headers.get("x-form-locale"),undefined);return NextResponse.json({error:FORM_SECURITY_COPY[locale][error.kind]},{status:error.status,headers:{"Cache-Control":"no-store",...(error.kind==="limited"?{"Retry-After":"60"}:{})}});}if(reserved){const record=await contactMessageById(reserved).catch(()=>undefined);if(record?.status==="pending"){await removeContactAttachments(reserved,fileCount).catch(()=>{});await d1({sql:"DELETE FROM contact_messages WHERE id=? AND status='pending'",params:[reserved]}).catch(()=>{});}}return NextResponse.json({error:error instanceof Error&&error.message==="BODY_LIMIT"?copy.details.sizeError:copy.submission.errorMessage},{status:error instanceof Error&&error.message==="BODY_LIMIT"?413:503});}
}
