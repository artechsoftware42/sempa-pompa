import 'server-only';
import {readdir,stat} from 'node:fs/promises';
import path from 'node:path';
import {d1} from './about-store';
import {FILE_TYPES,listR2,r2Configured} from './r2-store';
import {mediaDirectory} from './media-store';
import {inferMediaCategory,isMediaCategory,type LibraryAsset,type MediaCategory} from '@/lib/content/media-library';
let ready:Promise<unknown>|undefined;
async function ensureMetadata(){if(!ready)ready=d1({sql:'CREATE TABLE IF NOT EXISTS media_library_metadata(src TEXT PRIMARY KEY,category TEXT NOT NULL,updated_at TEXT NOT NULL)'}).catch(error=>{ready=undefined;throw error;});await ready;}
export async function setMediaCategory(src:string,category:MediaCategory|'auto'){
 await ensureMetadata();
 if(category==='auto')await d1({sql:'DELETE FROM media_library_metadata WHERE src=?',params:[src]});
 else await d1({sql:'INSERT INTO media_library_metadata(src,category,updated_at) VALUES(?,?,?) ON CONFLICT(src) DO UPDATE SET category=excluded.category,updated_at=excluded.updated_at',params:[src,category,new Date().toISOString()]});
}
export async function listMediaLibrary(){
 const items:LibraryAsset[]=[],root=path.join(process.cwd(),'public');
 async function scan(dir:string){for(const entry of await readdir(dir,{withFileTypes:true})){if(entry.isSymbolicLink())continue;const file=path.join(dir,entry.name);if(entry.isDirectory())await scan(file);else{const type=FILE_TYPES[entry.name.split('.').pop()?.toLowerCase()??''];if(type)items.push({name:entry.name,src:'/'+path.relative(root,file).split(path.sep).map(encodeURIComponent).join('/'),type,storage:'Mevcut'});}}}await scan(root);
 try{for(const entry of await readdir(mediaDirectory,{withFileTypes:true})){const type=FILE_TYPES[entry.name.split('.').pop()??''];if(entry.isFile()&&/^[a-f0-9-]{36}\.[a-z0-9]+$/.test(entry.name)&&type)items.push({name:entry.name,src:'/api/media/'+entry.name,type,size:(await stat(path.join(mediaDirectory,entry.name))).size,storage:'Yüklenen'});}}catch(error){if((error as NodeJS.ErrnoException).code!=='ENOENT')throw error;}
 let warning='',complete=true;
 if(r2Configured()){try{items.unshift(...await listR2());}catch{warning='R2 kütüphanesi şu anda alınamadı. Proje dosyaları gösteriliyor; temizleme taraması kapalı.';complete=false;}}
 else warning='R2 bağlantısı yapılandırılmadı; yükleme için R2 ayarları gerekli.';
 await ensureMetadata();const result=await d1({sql:'SELECT src,category FROM media_library_metadata'});
 const categories=new Map(result[0].results.map(row=>{const record=row as unknown as {src:string;category:string};return [record.src,record.category];}));
 return {items:items.map(asset=>{const category=categories.get(asset.src);return {...asset,category:isMediaCategory(category)?category:inferMediaCategory(asset),...(isMediaCategory(category)?{categoryOverride:category}:{})};}),warning,complete};
}
