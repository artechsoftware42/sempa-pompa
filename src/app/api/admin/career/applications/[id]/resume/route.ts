import {isAdmin} from "@/lib/server/admin-auth";
import {applicationById,decryptResume,validApplicationId} from "@/lib/server/career-applications";
import {readPrivateResume} from "@/lib/server/r2-store";
export const runtime="nodejs";
export async function GET(_request:Request,{params}:{params:Promise<{id:string}>}){
 if(!await isAdmin())return new Response(null,{status:401});const {id}=await params;if(!validApplicationId(id))return new Response(null,{status:404});
 try{const application=await applicationById(id);if(!application||application.status!=="ready")return new Response(null,{status:404});const body=decryptResume(await readPrivateResume(id));return new Response(body,{headers:{"Content-Type":application.resume_type,"Content-Length":String(body.length),"Content-Disposition":"attachment; filename*=UTF-8''"+encodeURIComponent(application.resume_name),"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff","Content-Security-Policy":"sandbox"}});}catch{return new Response(null,{status:502});}
}
