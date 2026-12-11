import {isAdmin} from "@/lib/server/admin-auth";
import {decryptResume,validApplicationId} from "@/lib/server/career-applications";
import {contactMessageById,type ContactAttachment} from "@/lib/server/contact-messages";
import {readContactAttachment} from "@/lib/server/r2-store";
export const runtime="nodejs";
export async function GET(_request:Request,{params}:{params:Promise<{id:string;index:string}>}){
 if(!await isAdmin())return new Response(null,{status:401});const {id,index}=await params;if(!validApplicationId(id)||!/^[0-4]$/.test(index))return new Response(null,{status:404});
 try{const message=await contactMessageById(id);if(!message||message.status!=="ready")return new Response(null,{status:404});const file=(JSON.parse(message.files) as ContactAttachment[])[Number(index)];if(!file)return new Response(null,{status:404});const body=decryptResume(await readContactAttachment(id,Number(index)));return new Response(body,{headers:{"Content-Type":file.type,"Content-Length":String(body.length),"Content-Disposition":"attachment; filename*=UTF-8''"+encodeURIComponent(file.name),"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff","Content-Security-Policy":"sandbox"}});}catch{return new Response(null,{status:502});}
}
