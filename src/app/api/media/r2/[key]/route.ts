import { getR2 } from "@/lib/server/r2-store";
export const runtime="nodejs";
export async function GET(request:Request,{params}:{params:Promise<{key:string}>}){
 const {key}=await params;
 if(!/^[a-f0-9-]{36}-[^/\\\x00-\x1f]+$/.test(key))return new Response(null,{status:404});
 const range=request.headers.get("range");
 if(range&&!/^bytes=(?:\d+-\d*|-\d+)$/.test(range))return new Response(null,{status:416});
 try{const result=await getR2(key,range??undefined);if(!result.Body)return new Response(null,{status:404});
 const headers=new Headers({"Content-Type":result.ContentType??"application/octet-stream","Cache-Control":"public, max-age=31536000, immutable","X-Content-Type-Options":"nosniff","Accept-Ranges":"bytes","Content-Security-Policy":"sandbox"});
 if(result.ContentLength!==undefined)headers.set("Content-Length",String(result.ContentLength));
 if(result.ContentDisposition)headers.set("Content-Disposition",result.ContentDisposition);
 if(result.ContentRange)headers.set("Content-Range",result.ContentRange);
 return new Response(result.Body.transformToWebStream(),{status:result.ContentRange?206:200,headers});
 }catch(error){const status=(error as {$metadata?:{httpStatusCode?:number}}).$metadata?.httpStatusCode;return new Response(null,{status:status===404?404:status===416?416:502});}
}
