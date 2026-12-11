import "server-only";
import { fromBuffer, type Entry } from "yauzl";
import {isSupportedMediaFile} from '@/lib/content/media-library';
export async function unpackMediaZip(buffer:Buffer):Promise<{files:{name:string;body:Buffer}[];skipped:{name:string;reason:string}[]}>{
 return new Promise((resolve,reject)=>fromBuffer(buffer,{lazyEntries:true,validateEntrySizes:true},(error,zip)=>{
  if(error||!zip){reject(new Error("ZIP dosyası okunamadı."));return;}
  const files:{name:string;body:Buffer}[]=[];const skipped:{name:string;reason:string}[]=[];let total=0,count=0,settled=false;
  function fail(error:Error){if(!settled){settled=true;zip!.close();reject(error);}}
  zip.on("error",()=>fail(new Error("ZIP dosyası bozuk veya desteklenmiyor.")));
  zip.on("entry",(entry:Entry)=>{
   if(/\/$/.test(entry.fileName)){zip.readEntry();return;}
   if(entry.generalPurposeBitFlag&1){fail(new Error("Şifreli ZIP dosyaları desteklenmiyor."));return;}
   if(((entry.externalFileAttributes>>>16)&0xf000)===0xa000){fail(new Error("ZIP içinde sembolik bağlantı bulunamaz."));return;}
   total+=entry.uncompressedSize;
   if(++count>200||entry.uncompressedSize>50*1024*1024||total>500*1024*1024){fail(new Error("ZIP en fazla 200 dosya, dosya başına 50 MB ve toplam 500 MB açılmış içerik içerebilir."));return;}
   if(!isSupportedMediaFile(entry.fileName)||entry.fileName.startsWith('__MACOSX/')||/(?:^|\/)\._/.test(entry.fileName)){skipped.push({name:entry.fileName,reason:'Desteklenmeyen dosya türü veya arşiv yardımcı dosyası.'});zip.readEntry();return;}
   zip.openReadStream(entry,(error,stream)=>{
    if(error||!stream){fail(new Error("ZIP içeriği okunamadı."));return;}
    const chunks:Buffer[]=[];let bytes=0;
    stream.on("error",()=>fail(new Error("ZIP içeriği okunamadı.")));
    stream.on("data",(chunk:Buffer)=>{bytes+=chunk.length;if(bytes>entry.uncompressedSize||bytes>50*1024*1024){stream.destroy();fail(new Error("ZIP dosya boyutu geçersiz."));}else chunks.push(chunk);});
    stream.on("end",()=>{if(settled)return;files.push({name:entry.fileName,body:Buffer.concat(chunks)});zip.readEntry();});
   });
  });
  zip.on("end",()=>{if(!settled){settled=true;if(!files.length)reject(new Error("ZIP içinde desteklenen bir medya veya belge bulunamadı."));else resolve({files,skipped});}});
  zip.readEntry();
 }));
}
