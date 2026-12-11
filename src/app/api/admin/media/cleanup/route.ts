import {NextResponse} from 'next/server';
import {isAdmin,sameOrigin} from '@/lib/server/admin-auth';
import {listMediaLibrary} from '@/lib/server/media-library';
import {mediaUsageIndex,canonicalMediaSource} from '@/lib/server/media-usage';
import {deleteLibraryAsset,MediaDeleteError} from '@/lib/server/media-library-delete';
import {deletableMedia,assetCategory,isMediaCategory} from '@/lib/content/media-library';
export const runtime='nodejs';
export async function POST(request:Request){
 if(!await isAdmin())return NextResponse.json({error:'Oturum gerekli.'},{status:401});if(!sameOrigin(request))return NextResponse.json({error:'İstek doğrulanamadı.'},{status:403});
 try{const {category='all'}=await request.json();if(category!=='all'&&!isMediaCategory(category))return NextResponse.json({error:'Geçerli bir kategori seçin.'},{status:400});const library=await listMediaLibrary();if(!library.complete)return NextResponse.json({error:'Kütüphanenin tamamı alınamadı; temizleme taraması yapılmadı.'},{status:503});const managed=library.items.filter(item=>deletableMedia(item)&&(category==='all'||assetCategory(item)===category)),usage=await mediaUsageIndex(managed.map(item=>item.src)),unused=managed.filter(item=>!usage[item.src]?.length);return NextResponse.json({unused,usedCount:managed.length-unused.length,protectedCount:library.items.filter(item=>!deletableMedia(item)).length,totalScanned:managed.length},{headers:{'Cache-Control':'no-store'}});}catch{return NextResponse.json({error:'Kullanım kontrolü tamamlanamadı; hiçbir dosya silinmedi.'},{status:502});}
}
export async function DELETE(request:Request){
 if(!await isAdmin())return NextResponse.json({error:'Oturum gerekli.'},{status:401});if(!sameOrigin(request))return NextResponse.json({error:'İstek doğrulanamadı.'},{status:403});
 try{const body=await request.json();if(!Array.isArray(body.sources)||!body.sources.length||body.sources.length>10||body.sources.some((src:unknown)=>typeof src!=='string'||src.length>2048))return NextResponse.json({error:'Bir işlemde 1–10 dosya seçin.'},{status:400});const sources=[...new Set<string>(body.sources.map((src:string)=>canonicalMediaSource(src)))],usage=await mediaUsageIndex(sources),deleted:string[]=[],blocked:{src:string;usages:unknown[]}[]=[],failed:{src:string;error:string}[]=[];
 for(const src of sources)try{await deleteLibraryAsset(src,usage[src]??[]);deleted.push(src);}catch(error){if(error instanceof MediaDeleteError&&error.status===409)blocked.push({src,usages:error.usages});else failed.push({src,error:error instanceof Error?error.message:'Dosya silinemedi.'});}
 return NextResponse.json({deleted,blocked,failed},{headers:{'Cache-Control':'no-store'}});
 }catch{return NextResponse.json({error:'Silme işlemi tamamlanamadı. Dosyaları yeniden kontrol edin.'},{status:502});}
}
