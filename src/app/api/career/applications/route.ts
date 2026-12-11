import {NextResponse,after} from "next/server";
import {protectContactForm,FormSecurityError} from "@/lib/server/form-security";
import {FORM_SECURITY_COPY} from "@/lib/content/form-security";
import {createHash} from "node:crypto";
import {sameOrigin} from "@/lib/server/admin-auth";
import {d1} from "@/lib/server/about-store";
import {readCareer} from "@/lib/server/career-store";
import {CAREER_DEFAULTS,careerApplicationOptions,careerSelectionText,type CareerContent} from "@/lib/content/career";
import {resolveSiteLocale} from "@/lib/site-language";
import {RESUME_MAX_BYTES,RESUME_TYPES,validResumeBytes,validApplicationId,encryptResume,limitedMultipart,applicationById,ensureApplicationsTable} from "@/lib/server/career-applications";
import {putPrivateResume,removePrivateResume} from "@/lib/server/r2-store";
import {careerMailConfigured,ensureCareerMail,deliverCareerMail} from '@/lib/server/career-mail';
const notify=(id:string)=>after(()=>deliverCareerMail(id).then(()=>{}).catch(()=>{console.error('Career notification is pending; see career_mail.');}));
export const runtime="nodejs";
export async function POST(request:Request){
 if(!sameOrigin(request))return NextResponse.json({error:"İstek doğrulanamadı."},{status:403});
 let copy=CAREER_DEFAULTS.en.application,reserved="";
 try{
  const ipHash=await protectContactForm(request,"career");
  if(!careerMailConfigured())throw new Error("Email configuration missing");
  const form=await limitedMultipart(request),locale=resolveSiteLocale(form.get("locale"),undefined);
  copy=CAREER_DEFAULTS[locale].application;
  const records=await readCareer(locale);if(records.length!==3)throw new Error("Content unavailable");const content=Object.fromEntries(records.map(row=>[row.section,row.content])) as CareerContent;copy=content.application;
  const data:Record<string,string>={};for(const [key,max] of Object.entries({fullName:160,email:254,phone:30,city:120,education:100,school:200,experience:100,portfolio:2000,coverLetter:5000})){const value=form.get(key);if(typeof value!=="string"||value.length>max)return NextResponse.json({error:copy.submission.validationError},{status:400});data[key]=value.trim();}
  data.email=data.email.toLowerCase();const target=String(form.get("targetPosition")??""),position=careerApplicationOptions(content).find(row=>row.id===target),fields:Record<string,string>={};
  if(!position)fields.targetPosition=copy.target.error;
  if(data.fullName.length<2)fields.fullName=copy.personal.fullName.error;
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email))fields.email=copy.personal.email.error;
  const digits=data.phone.replace(/\D/g,"");if(!/^\+?[\d\s().-]+$/.test(data.phone)||digits.length<10||digits.length>15)fields.phone=copy.personal.phone.error;
  if(data.portfolio){try{if(!["https:","http:"].includes(new URL(data.portfolio).protocol))fields.portfolio=copy.education.portfolio.protocolError;}catch{fields.portfolio=copy.education.portfolio.urlError;}}
  if(data.education&&!copy.education.level.options.some(option=>option.id===data.education))fields.education=copy.submission.validationError;
  if(data.experience&&!copy.education.experience.options.some(option=>option.id===data.experience))fields.experience=copy.submission.validationError;
  let competencies:unknown;try{competencies=JSON.parse(String(form.get("competencies")??"[]"));}catch{competencies=null;}
  if(!Array.isArray(competencies)||competencies.length>copy.competencies.maxSelections||new Set(competencies).size!==competencies.length||competencies.some(id=>typeof id!=="string"||!copy.competencies.options.some(option=>option.id===id)))return NextResponse.json({error:careerSelectionText(copy.competencies.limitError,copy.competencies.maxSelections)},{status:400});
  if(form.get("privacyAccepted")!=="true")fields.privacy=copy.submission.privacyError;
  const resume=form.get("resume");let bytes:Buffer|undefined,name="",type="";
  if(!(resume instanceof File))fields.resume=copy.resume.missingError;
  else if(form.getAll("resume").length!==1)fields.resume=copy.resume.oneFileError;
  else if(!resume.size)fields.resume=copy.resume.emptyError;
  else if(resume.size>RESUME_MAX_BYTES)fields.resume=copy.resume.sizeError;
  else{const extension=resume.name.split(".").pop()?.toLowerCase()??"";type=RESUME_TYPES[extension];if(!type)fields.resume=copy.resume.typeError;else{bytes=Buffer.from(await resume.arrayBuffer());if(!await validResumeBytes(bytes,extension))fields.resume=copy.resume.typeError;name=resume.name.replaceAll("\\","/").split("/").pop()!.replace(/[\x00-\x1f\x7f]/g,"").slice(-180);}}
  if(Object.keys(fields).length)return NextResponse.json({error:copy.submission.validationError,fields},{status:400});
  const id=String(form.get("requestId")??"");if(!validApplicationId(id)||!bytes)return NextResponse.json({error:copy.submission.errorMessage},{status:400});
  const fingerprint=createHash("sha256").update(JSON.stringify({data,target,competencies,locale})).update(bytes).digest("hex");
  const existing=await applicationById(id);
  if(existing){if(existing.fingerprint!==fingerprint)return NextResponse.json({error:copy.submission.errorMessage},{status:409});if(existing.status==="ready"){notify(id);return NextResponse.json({ok:true,id});}return NextResponse.json({error:copy.submission.sendingMessage},{status:409,headers:{"Retry-After":"2"}});}
  const encrypted=encryptResume(bytes);await ensureApplicationsTable();
  const now=new Date().toISOString();
  const payload=JSON.stringify({...data,competencies,competencyLabels:competencies.map(id=>copy.competencies.options.find(option=>option.id===id)!.label),educationLabel:copy.education.level.options.find(option=>option.id===data.education)?.label??"",experienceLabel:copy.education.experience.options.find(option=>option.id===data.experience)?.label??"",privacyAccepted:true,privacyText:copy.submission.privacyText,privacyHref:copy.submission.href,consentedAt:now});
  const result=await d1({sql:`INSERT INTO career_applications(id,created_at,locale,position_id,position_title,data,resume_name,resume_type,resume_size,fingerprint,ip_hash,status) SELECT ?,?,?,?,?,?,?,?,?,?,?,'pending' WHERE (SELECT COUNT(*) FROM career_applications WHERE ip_hash=? AND created_at>?)<20 ON CONFLICT(id) DO NOTHING`,params:[id,now,locale,target,position!.label,payload,name,type,String(bytes.length),fingerprint,ipHash,ipHash,new Date(Date.now()-3600000).toISOString()]});
  if(result[0].meta.changes!==1)return NextResponse.json({error:copy.submission.errorMessage},{status:429,headers:{"Retry-After":"3600"}});
  reserved=id;await putPrivateResume(id,encrypted);await ensureCareerMail();
  const saved=await d1({batch:[{sql:"UPDATE career_applications SET status='ready' WHERE id=? AND status='pending'",params:[id]},{sql:"INSERT INTO career_mail(message_id,status,updated_at) VALUES(?,'pending',?) ON CONFLICT(message_id) DO NOTHING",params:[id,now]}]});if(saved[0].meta.changes!==1)throw new Error("Save unavailable");reserved="";notify(id);
  return NextResponse.json({ok:true,id},{status:201,headers:{"Cache-Control":"no-store"}});
 }catch(error){
  if(error instanceof FormSecurityError){const locale=resolveSiteLocale(request.headers.get("x-form-locale"),undefined);return NextResponse.json({error:FORM_SECURITY_COPY[locale][error.kind]},{status:error.status,headers:{"Cache-Control":"no-store",...(error.kind==="limited"?{"Retry-After":"60"}:{})}});}
  if(reserved&&(await applicationById(reserved).catch(()=>undefined))?.status==="pending"){await removePrivateResume(reserved).catch(()=>{});await d1({sql:"DELETE FROM career_applications WHERE id=? AND status='pending'",params:[reserved]}).catch(()=>{});}
  return NextResponse.json({error:error instanceof Error&&error.message==="BODY_LIMIT"?copy.resume.sizeError:copy.submission.errorMessage},{status:error instanceof Error&&error.message==="BODY_LIMIT"?413:503});
 }
}
