import type {Content,JsonValue} from './about-us';
export type UpdateMediaBinding={path:string[];label:string;kind:'image'|'video'|'document'|'file'|'model'|'gallery'};
export const INLINE_UPDATE_MEDIA_SECTIONS=new Set(['upcoming_events','product_folders','catalogs','user_manuals','documents','control_manuals','related_products','product_records','product_series','product_applications','solution_categories','solution_records','blog_articles','news_articles']);
/** Media storage stays shared; controls follow stable card IDs, never display order. */
export function updateCardMedia(section:string,parts:string[],item:Content,root:Content):UpdateMediaBinding[]{
 if(section==='related_products'&&parts.length===0)return [{path:['images'],label:'Kaydırılan Görseller',kind:'gallery'}];
 const id=String(item.id??'');if(!id)return [];
 const fields=(names:[string,string,UpdateMediaBinding['kind']][])=>names.map(([key,label,kind])=>({path:['images',id,key],label,kind}));
 if(parts.length===2){
  if(section==='upcoming_events'&&parts[0]==='events')return [{path:['images',id],label:'Etkinlik Görseli',kind:'image'}];
  if(section==='product_folders'&&parts[0]==='folders')return [{path:['images',id],label:'Dosya Kartı Görseli',kind:'image'},{path:['files',id],label:'İndirilecek Dosya',kind:'file'}];
  if(['catalogs','user_manuals','documents','control_manuals'].includes(section)&&parts[0]==='cards')return [{path:['images',id],label:'Kart Kapak Görseli',kind:'image'},{path:['files',id],label:'İndirilecek PDF Dosyası',kind:'document'}];
  if(section==='product_records'&&parts[0]==='products')return [...fields([...Array.from({length:7},(_,i)=>['photo'+(i+1),(i===0?'Kapak ve Liste Görseli':(i+1)+'. Ürün Görseli'),'image'] as [string,string,'image']),['drawing','Kesit Çizimi','image']]),{path:['models',id],label:'3D Model',kind:'model'}];
  if(section==='product_series'&&parts[0]==='series')return fields([['normal','Seri Görseli','image'],['dark','Koyu Seri Görseli','image']]);
  if(section==='product_applications'&&parts[0]==='applications')return fields([['icon','Hareketli İkon','video'],['background','Arka Plan Videosu','video']]);
  if(section==='solution_categories'&&parts[0]==='categories')return fields([['video','Arka Plan Videosu','video'],['poster','Video Kapak Görseli','image']]);
 }
 if(section==='blog_articles'&&parts.length===4&&parts[0]==='articles'&&parts[2]==='sections'){
  const article=(root.articles as Content[])?.[Number(parts[1])];if(article)return [{path:['images',String(article.id),'sections',id],label:'Bölüm Görselleri',kind:'gallery'}];
 }
 if(section==='solution_records'&&parts.length===6&&parts[0]==='solutions'&&parts[2]==='hotspots'&&parts[4]==='products'){
  const solution=(root.solutions as Content[])?.[Number(parts[1])],point=(solution?.hotspots as Content[])?.[Number(parts[3])];if(solution&&point)return [{path:['images',String(solution.id),'points',String(point.id),id],label:'Pompa Görseli',kind:'image'}];
 }
 return [];
}
export function updateMediaValue(content:Content,path:string[]):JsonValue|undefined{let current:JsonValue=content;for(const key of path){if(!current||typeof current!=='object')return undefined;current=(current as Content)[key];}return current;}
export function replaceUpdateMedia(content:Content,path:string[],value:JsonValue):Content{if(!path.length||path.some(key=>['__proto__','prototype','constructor'].includes(key)))throw Error('Geçersiz medya yolu.');const next=structuredClone(content);let target=next;for(const key of path.slice(0,-1)){if(!target[key]||typeof target[key]!=='object')target[key]={};target=target[key] as Content;}target[path.at(-1)!]=structuredClone(value);return next;}
/** Keep section search useful after media controls move inside their cards. */
export function updateCardMediaMatches(section:string,parts:string[],value:JsonValue,root:Content,search:string):boolean{
 const query=search.toLocaleLowerCase('tr').trim();if(!query||!INLINE_UPDATE_MEDIA_SECTIONS.has(section))return false;
 if(Array.isArray(value))return value.some((child,index)=>updateCardMediaMatches(section,[...parts,String(index)],child,root,query));
 if(!value||typeof value!=='object')return false;
 const bindings=updateCardMedia(section,parts,value,root);
 const ownLabels=parts.length===2&&parts[0]==='articles'?(section==='news_articles'?['Haber Görseli','Gri Haber Görseli','Fotoğraf Albümü Görseli']:section==='blog_articles'?['Kapak Resmi']:[]):section==='solution_records'&&parts.length===2&&parts[0]==='solutions'?['Harita Resmi']:[];
 const labels=[...ownLabels,...bindings.map(binding=>binding.label)];
 if(labels.some(label=>label.toLocaleLowerCase('tr').includes(query))||labels.length>0&&['görsel','resim','medya'].some(label=>label.includes(query)))return true;
 return Object.entries(value).some(([key,child])=>!['images','models','videos'].includes(key)&&updateCardMediaMatches(section,[...parts,key],child,root,query));
}
