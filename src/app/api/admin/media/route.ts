import {NextResponse} from 'next/server';
import {isAdmin,sameOrigin} from '@/lib/server/admin-auth';
import {r2Configured,storeR2,removeR2,type LibraryAsset} from '@/lib/server/r2-store';
import {unpackMediaZip} from '@/lib/server/zip-media';
import {canonicalMediaSource} from '@/lib/server/media-usage';
import {listMediaLibrary,setMediaCategory} from '@/lib/server/media-library';
import {deleteLibraryAsset,MediaDeleteError} from '@/lib/server/media-library-delete';
import {isMediaCategory,isSupportedMediaFile,inferMediaCategory} from '@/lib/content/media-library';
import {validGlb} from '@/lib/server/model-media';
export const runtime='nodejs';
export async function GET(){if(!await isAdmin())return NextResponse.json({error:'Oturum gerekli.'},{status:401});try{return NextResponse.json(await listMediaLibrary(),{headers:{'Cache-Control':'no-store'}});}catch{return NextResponse.json({error:'Kütüphane yüklenemedi.'},{status:502});}}
export async function POST(request:Request){
 if(!await isAdmin())return NextResponse.json({error:'Oturum gerekli.'},{status:401});if(!sameOrigin(request))return NextResponse.json({error:'İstek doğrulanamadı.'},{status:403});
 if(!r2Configured())return NextResponse.json({error:'R2 bağlantısını yapılandırın.'},{status:503});
 const stored:LibraryAsset[]=[];
 try{
  if(Number(request.headers.get('content-length'))>101*1024*1024)throw Error('Dosya çok büyük.');
  const form=await request.formData(),file=form.get('file'),category=form.get('category')??'auto';
  if(category!=='auto'&&!isMediaCategory(category))throw Error('Geçerli bir kategori seçin.');
  if(!(file instanceof File)||!file.size)throw Error('Bir dosya seçin.');
  const extension=file.name.split('.').pop()?.toLowerCase(),zip=extension==='zip';
  if(extension==='rar')throw Error('RAR desteklenmiyor. Dosyaları ZIP olarak sıkıştırıp yükleyin.');
  if(!zip&&!isSupportedMediaFile(file.name))throw Error('Bu dosya biçimi desteklenmiyor. Görsel, video, GIF, GLB veya desteklenen bir belge seçin.');
  if(file.size>(zip?100:50)*1024*1024)throw Error(zip?'ZIP en fazla 100 MB olabilir.':'Dosya en fazla 50 MB olabilir.');
  const buffer=Buffer.from(await file.arrayBuffer()),archive=zip?await unpackMediaZip(buffer):{files:[{name:file.name,body:buffer}],skipped:[]};
  const valid=archive.files.filter(item=>{if(!item.name.toLowerCase().endsWith('.glb')||validGlb(item.body))return true;if(!zip)throw Error('Tüm kaynakları içine gömülü, geçerli bir GLB 2.0 model seçin.');archive.skipped.push({name:item.name,reason:'GLB model geçerli değil.'});return false;});
  if(!valid.length)throw Error('Arşivde yüklenebilecek geçerli bir dosya yok.');
  for(const item of valid){const asset=await storeR2(item.name,item.body);stored.push(asset);asset.category=category==='auto'?inferMediaCategory({...asset,name:item.name}):category;if(category!=='auto')await setMediaCategory(asset.src,category);else {const inferred=inferMediaCategory({...asset,name:item.name});if(inferred!==inferMediaCategory(asset))await setMediaCategory(asset.src,inferred);}}
  return NextResponse.json({items:stored,src:stored[0]?.src,skipped:archive.skipped});
 }catch(error){if(stored.length){await removeR2(stored).catch(()=>{});await Promise.all(stored.map(asset=>setMediaCategory(asset.src,'auto').catch(()=>{})));}return NextResponse.json({error:error instanceof Error?error.message:'Yükleme başarısız.'},{status:400});}
}
export async function PATCH(request:Request){
 if(!await isAdmin())return NextResponse.json({error:'Oturum gerekli.'},{status:401});if(!sameOrigin(request))return NextResponse.json({error:'İstek doğrulanamadı.'},{status:403});
 try{const {src,category}=await request.json();if(typeof src!=='string'||category!=='auto'&&!isMediaCategory(category))return NextResponse.json({error:'Geçerli bir dosya ve kategori seçin.'},{status:400});const source=canonicalMediaSource(src),library=await listMediaLibrary(),asset=library.items.find(item=>item.src===source);if(!asset)return NextResponse.json({error:'Dosya bulunamadı.'},{status:404});await setMediaCategory(source,category);return NextResponse.json({item:{...asset,category:category==='auto'?inferMediaCategory(asset):category,categoryOverride:category==='auto'?undefined:category}},{headers:{'Cache-Control':'no-store'}});}catch{return NextResponse.json({error:'Kategori kaydedilemedi.'},{status:502});}
}
export async function DELETE(request:Request){
 if(!await isAdmin())return NextResponse.json({error:'Oturum gerekli.'},{status:401});if(!sameOrigin(request))return NextResponse.json({error:'İstek doğrulanamadı.'},{status:403});
 try{const {src}=await request.json();if(typeof src!=='string')return NextResponse.json({error:'Dosya seçin.'},{status:400});await deleteLibraryAsset(src);return NextResponse.json({ok:true});}catch(error){return NextResponse.json({error:error instanceof Error?error.message:'Dosya silinemedi.',...(error instanceof MediaDeleteError?{usages:error.usages}:{})},{status:error instanceof MediaDeleteError?error.status:502});}
}
