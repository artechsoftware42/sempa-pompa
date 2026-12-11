import "server-only";
import { S3Client, ListObjectsV2Command, PutObjectCommand, HeadObjectCommand, GetObjectCommand, DeleteObjectsCommand } from "@aws-sdk/client-s3";
import { randomUUID } from "node:crypto";
import {MEDIA_FILE_TYPES,type LibraryAsset} from '@/lib/content/media-library';
export type {LibraryAsset} from '@/lib/content/media-library';
export const FILE_TYPES=MEDIA_FILE_TYPES;
export function r2Configured(){return !!(process.env.CLOUDFLARE_ACCOUNT_ID&&process.env.R2_BUCKET_NAME&&process.env.R2_ACCESS_KEY_ID&&process.env.R2_SECRET_ACCESS_KEY);}
let shared:{signature:string;client:S3Client}|undefined;
function connection(){
 if(!r2Configured())throw new Error("R2 bağlantısı eksik. R2_BUCKET_NAME, R2_ACCESS_KEY_ID ve R2_SECRET_ACCESS_KEY ortam değişkenlerini ekleyin.");
 const signature=[process.env.CLOUDFLARE_ACCOUNT_ID,process.env.R2_ACCESS_KEY_ID,process.env.R2_SECRET_ACCESS_KEY].join(":");
 if(!shared||shared.signature!==signature)shared={signature,client:new S3Client({maxAttempts:2,requestHandler:{connectionTimeout:10000,requestTimeout:60000},region:"auto",endpoint:`https://${process.env.CLOUDFLARE_ACCOUNT_ID}.r2.cloudflarestorage.com`,credentials:{accessKeyId:process.env.R2_ACCESS_KEY_ID!,secretAccessKey:process.env.R2_SECRET_ACCESS_KEY!},requestChecksumCalculation:"WHEN_REQUIRED",responseChecksumValidation:"WHEN_REQUIRED"})};
 return {bucket:process.env.R2_BUCKET_NAME!,client:shared.client};
}
export async function listR2():Promise<LibraryAsset[]>{
 const {client,bucket}=connection();const items:LibraryAsset[]=[];let token:string|undefined;
 do{const result=await client.send(new ListObjectsV2Command({Bucket:bucket,Prefix:"library/",ContinuationToken:token}));
 for(const item of result.Contents??[]){if(!item.Key||item.Key.endsWith("/"))continue;const leaf=item.Key.slice(8),original=leaf.slice(37);items.push({name:original,src:"/api/media/r2/"+encodeURIComponent(leaf),type:FILE_TYPES[original.split(".").pop()?.toLowerCase()??""]??"application/octet-stream",size:item.Size,storage:"R2"});}
 token=result.IsTruncated?result.NextContinuationToken:undefined;
 }while(token);return items.reverse();
}
export async function storeR2(name:string,body:Buffer):Promise<LibraryAsset>{
 const {client,bucket}=connection();const safe=name.replaceAll("\\","/").split("/").pop()!.replace(/[\x00-\x1f\x7f]/g,"").slice(-180)||"dosya";
 const type=FILE_TYPES[safe.split(".").pop()?.toLowerCase()??""]??"application/octet-stream";
 const key="library/"+randomUUID()+"-"+safe;
 await client.send(new PutObjectCommand({Bucket:bucket,Key:key,Body:body,ContentType:type,ContentDisposition:(type.startsWith("image/")||type.startsWith("video/")||type==="application/pdf"?"inline":"attachment")+"; filename*=UTF-8''"+encodeURIComponent(safe),CacheControl:"public, max-age=31536000, immutable"}));
 return {name:safe,src:"/api/media/r2/"+encodeURIComponent(key.slice(8)),type,size:body.length,storage:"R2"};
}
export async function removeR2(items:LibraryAsset[]){const {client,bucket}=connection();if(items.length){const result=await client.send(new DeleteObjectsCommand({Bucket:bucket,Delete:{Objects:items.map(item=>({Key:"library/"+decodeURIComponent(item.src.split("/").pop()!)}))}}));if(result.Errors?.length)throw new Error("R2 dosyası silinemedi.");}}
export async function getR2(key:string,range?:string){const {client,bucket}=connection();return client.send(new GetObjectCommand({Bucket:bucket,Key:"library/"+key,Range:range}));}

export async function putPrivateResume(id:string,body:Buffer){const {client,bucket}=connection();await client.send(new PutObjectCommand({Bucket:bucket,Key:"career-resumes/"+id+".bin",Body:body,ContentType:"application/octet-stream",CacheControl:"no-store"}));}
export async function readPrivateResume(id:string){const {client,bucket}=connection();const result=await client.send(new GetObjectCommand({Bucket:bucket,Key:"career-resumes/"+id+".bin"}));if(!result.Body)throw new Error("Dosya bulunamadı.");return Buffer.from(await result.Body.transformToByteArray());}
export async function removePrivateResume(id:string){const {client,bucket}=connection();const result=await client.send(new DeleteObjectsCommand({Bucket:bucket,Delete:{Objects:[{Key:"career-resumes/"+id+".bin"}]}}));if(result.Errors?.length)throw new Error("Dosya silinemedi.");}

export async function putContactAttachment(id:string,index:number,body:Buffer){const {client,bucket}=connection();await client.send(new PutObjectCommand({Bucket:bucket,Key:`contact-attachments/${id}/${index}.bin`,Body:body,ContentType:"application/octet-stream",CacheControl:"no-store"}));}
export async function readContactAttachment(id:string,index:number){const {client,bucket}=connection();const result=await client.send(new GetObjectCommand({Bucket:bucket,Key:`contact-attachments/${id}/${index}.bin`}));if(!result.Body)throw new Error("Dosya bulunamadı.");return Buffer.from(await result.Body.transformToByteArray());}
export async function removeContactAttachments(id:string,count:number){const {client,bucket}=connection();if(count){const result=await client.send(new DeleteObjectsCommand({Bucket:bucket,Delete:{Objects:Array.from({length:count},(_,index)=>({Key:`contact-attachments/${id}/${index}.bin`}))}}));if(result.Errors?.length)throw new Error("Dosyalar silinemedi.");}}

export async function putNewsletterAttachment(id:string,body:Buffer){const {client,bucket}=connection();await client.send(new PutObjectCommand({Bucket:bucket,Key:`newsletter-attachments/${id}.bin`,Body:body,ContentType:'application/octet-stream',CacheControl:'no-store'}));}
export async function readNewsletterAttachment(id:string){const {client,bucket}=connection();const result=await client.send(new GetObjectCommand({Bucket:bucket,Key:`newsletter-attachments/${id}.bin`}));if(!result.Body)throw Error('Dosya bulunamadı.');return Buffer.from(await result.Body.transformToByteArray());}
export async function removeNewsletterAttachment(id:string){const {client,bucket}=connection();await client.send(new DeleteObjectsCommand({Bucket:bucket,Delete:{Objects:[{Key:`newsletter-attachments/${id}.bin`}]}}));}

export function readSiteObject(key: string, method: "GET" | "HEAD", range?: string, ifNoneMatch?: string) {
 const {client,bucket}=connection();
 const input={Bucket:bucket,Key:key,IfNoneMatch:ifNoneMatch};
 if(method==="HEAD") return client.send(new HeadObjectCommand(input));
 return client.send(new GetObjectCommand({...input,Range:range}));
}
