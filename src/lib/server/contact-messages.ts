import "server-only";
import {d1} from "./about-store";
import {validResumeBytes} from "./career-applications";
export type ContactAttachment={name:string;type:string;size:number};
export type ContactMessage={id:string;created_at:string;locale:string;data:string;files:string;fingerprint:string;status:string};
export const CONTACT_FILE_TYPES:Record<string,string>={pdf:"application/pdf",jpg:"image/jpeg",jpeg:"image/jpeg",png:"image/png",doc:"application/msword",docx:"application/vnd.openxmlformats-officedocument.wordprocessingml.document"};
export async function validContactAttachment(bytes:Buffer,extension:string){if(extension==="png")return bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));if(extension==="jpg"||extension==="jpeg")return bytes[0]===255&&bytes[1]===216&&bytes[2]===255;return validResumeBytes(bytes,extension);}
let initialized:Promise<unknown>|undefined;
export async function ensureContactMessages(){if(!initialized)initialized=d1({batch:[{sql:`CREATE TABLE IF NOT EXISTS contact_messages(id TEXT PRIMARY KEY,created_at TEXT NOT NULL,locale TEXT NOT NULL,data TEXT NOT NULL CHECK(json_valid(data)),files TEXT NOT NULL CHECK(json_valid(files)),fingerprint TEXT NOT NULL,ip_hash TEXT NOT NULL,status TEXT NOT NULL CHECK(status IN ('pending','ready')))`},{sql:"CREATE INDEX IF NOT EXISTS contact_messages_rate ON contact_messages(ip_hash,created_at)"},{sql:"CREATE INDEX IF NOT EXISTS contact_messages_created ON contact_messages(status,created_at)"}]}).catch(error=>{initialized=undefined;throw error;});await initialized;}
export async function contactMessageById(id:string){await ensureContactMessages();const result=await d1({sql:"SELECT * FROM contact_messages WHERE id=?",params:[id]});return result[0].results[0] as unknown as ContactMessage|undefined;}
