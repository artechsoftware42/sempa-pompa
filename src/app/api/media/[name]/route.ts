import { readFile } from "node:fs/promises";
import path from "node:path";
import { mediaDirectory, MEDIA_TYPES } from "@/lib/server/media-store";
export async function GET(request:Request,{params}:{params:Promise<{name:string}>}) {
 const {name}=await params;
 if(!/^[a-f0-9-]{36}\.(png|jpe?g|webp|gif|avif|mp4|webm|mov|pdf|glb)$/.test(name)) return new Response(null,{status:404});
 try {
  const buffer=await readFile(path.join(mediaDirectory,name));
  const headers:Record<string,string>={"Content-Type":MEDIA_TYPES[name.split(".").pop()!],"Cache-Control":"public, max-age=31536000, immutable","X-Content-Type-Options":"nosniff","Accept-Ranges":"bytes"};
  const range=request.headers.get("range");
  if(range) {
   const match=/^bytes=(\d+)-(\d*)$/.exec(range);
   if(!match) return new Response(null,{status:416,headers:{"Content-Range":`bytes */${buffer.length}`}});
   const start=Number(match[1]),end=match[2]?Math.min(Number(match[2]),buffer.length-1):buffer.length-1;
   if(start>end || start>=buffer.length) return new Response(null,{status:416,headers:{"Content-Range":`bytes */${buffer.length}`}});
   return new Response(buffer.subarray(start,end+1),{status:206,headers:{...headers,"Content-Range":`bytes ${start}-${end}/${buffer.length}`,"Content-Length":String(end-start+1)}});
  }
  return new Response(buffer,{headers:{...headers,"Content-Length":String(buffer.length)}});
 }catch{return new Response(null,{status:404});}
}
