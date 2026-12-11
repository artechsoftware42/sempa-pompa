import 'server-only';
import {unlink} from 'node:fs/promises';
import path from 'node:path';
import {removeR2} from './r2-store';
import {mediaDirectory} from './media-store';
import {canonicalMediaSource,mediaUsages,reserveMediaDeletion,releaseMediaDeletion,type MediaUsage} from './media-usage';
import {setMediaCategory} from './media-library';
export class MediaDeleteError extends Error{constructor(message:string,public status:number,public usages:MediaUsage[]=[]){super(message);}}
export async function deleteLibraryAsset(input:string,checkedUsages?:MediaUsage[]){
 const source=canonicalMediaSource(input),leaf=decodeURIComponent(source.split('/').pop()??'');
 const remote=source.startsWith('/api/media/r2/')&&/^[a-f0-9-]{36}-[^/\\\x00-\x1f]+$/.test(leaf),local=/^\/api\/media\/[a-f0-9-]{36}\.[a-z0-9]+$/.test(source);
 if(!remote&&!local)throw new MediaDeleteError('Proje dosyaları kütüphaneden silinemez.',400);
 const usages=checkedUsages??await mediaUsages(source);if(usages.length)throw new MediaDeleteError('Dosya kullanımda. Önce kullanıldığı alanlardaki dosyayı değiştirin.',409,usages);
 if(!await reserveMediaDeletion(source))throw new MediaDeleteError('Dosyanın kullanımı değişti; silinmedi. Yeniden kontrol edin.',409);
 try{if(remote)await removeR2([{src:source,name:leaf,type:'application/octet-stream'}]);else await unlink(path.join(mediaDirectory,leaf));}
 catch(error){await releaseMediaDeletion(source);throw error;}
 await setMediaCategory(source,'auto').catch(()=>{});return source;
}
