import "server-only";
import {createCipheriv,createDecipheriv,randomBytes} from "node:crypto";
import {fromBuffer} from "yauzl";
import {d1} from "./about-store";
export const RESUME_MAX_BYTES=10*1024*1024;
export const RESUME_TYPES:Record<string,string>={pdf:"application/pdf",doc:"application/msword",docx:"application/vnd.openxmlformats-officedocument.wordprocessingml.document"};
export const validApplicationId=(value:string)=>/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(value);
function encryptionKey(){const key=Buffer.from(process.env.CAREER_RESUME_ENCRYPTION_KEY??"","base64");if(key.length!==32)throw new Error("Özgeçmiş yükleme ayarı eksik.");return key;}
export function encryptResume(bytes:Buffer){const iv=randomBytes(12),cipher=createCipheriv("aes-256-gcm",encryptionKey(),iv);const encrypted=Buffer.concat([cipher.update(bytes),cipher.final()]);return Buffer.concat([iv,cipher.getAuthTag(),encrypted]);}
export function decryptResume(bytes:Buffer){if(bytes.length<28)throw new Error("Dosya okunamadı.");const decipher=createDecipheriv("aes-256-gcm",encryptionKey(),bytes.subarray(0,12));decipher.setAuthTag(bytes.subarray(12,28));return Buffer.concat([decipher.update(bytes.subarray(28)),decipher.final()]);}
export async function validResumeBytes(bytes:Buffer,extension:string){
 if(extension==="pdf")return bytes.subarray(0,1024).includes(Buffer.from("%PDF-"));
 if(extension==="doc")return bytes.subarray(0,8).equals(Buffer.from([208,207,17,224,161,177,26,225]));
 if(extension!=="docx")return false;
 return new Promise<boolean>(resolve=>fromBuffer(bytes,{lazyEntries:true},(error,zip)=>{
  if(error||!zip){resolve(false);return;}let count=0,document=false,types=false,done=false;
  function finish(valid:boolean){if(done)return;done=true;zip!.close();resolve(valid);}
  zip.on("error",()=>finish(false));zip.on("entry",entry=>{if(++count>2000||entry.generalPurposeBitFlag&1){finish(false);return;}if(entry.fileName==="word/document.xml")document=true;if(entry.fileName==="[Content_Types].xml")types=true;if(document&&types)finish(true);else zip.readEntry();});zip.on("end",()=>finish(document&&types));zip.readEntry();
 }));
}
let initialized:Promise<unknown>|undefined;
export async function ensureApplicationsTable(){if(!initialized)initialized=d1({sql:`CREATE TABLE IF NOT EXISTS career_applications(id TEXT PRIMARY KEY,created_at TEXT NOT NULL,locale TEXT NOT NULL,position_id TEXT NOT NULL,position_title TEXT NOT NULL,data TEXT NOT NULL CHECK(json_valid(data)),resume_name TEXT NOT NULL,resume_type TEXT NOT NULL,resume_size INTEGER NOT NULL,fingerprint TEXT NOT NULL,ip_hash TEXT NOT NULL,status TEXT NOT NULL CHECK(status IN ('pending','ready')))`}).catch(error=>{initialized=undefined;throw error;});await initialized;}
export type ApplicationRecord={id:string;created_at:string;locale:string;position_id:string;position_title:string;data:string;resume_name:string;resume_type:string;resume_size:number;fingerprint:string;status:string};
export async function applicationById(id:string){await ensureApplicationsTable();const rows=(await d1({sql:"SELECT * FROM career_applications WHERE id=?",params:[id]}))[0].results;return rows[0] as unknown as ApplicationRecord|undefined;}
export async function limitedMultipart(request:Request,limit=12*1024*1024){
 if(Number(request.headers.get("content-length"))>limit)throw new Error("BODY_LIMIT");
 const reader=request.body?.getReader();if(!reader)throw new Error("EMPTY_BODY");const chunks:Uint8Array[]=[];let total=0;
 while(true){const {value,done}=await reader.read();if(done)break;total+=value.length;if(total>limit){await reader.cancel();throw new Error("BODY_LIMIT");}chunks.push(value);}
 return new Request(request.url,{method:"POST",headers:request.headers,body:Buffer.concat(chunks)}).formData();
}
