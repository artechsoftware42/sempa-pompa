import defaults from './visual-components-defaults.json';
import {validMediaUrl,type Content,type JsonValue,type Locale} from './about-us';
export type VisualMode='solutions-map'|'robot-hand';
export const isVisualMode=(mode:string):mode is VisualMode=>mode==='solutions-map'||mode==='robot-hand';
export type MapPoint={id:string;label:string;x:string;y:string;products:{id:string;label:string}[]};
export type MapEntry={id:string;applicationId:string;label:string;points:MapPoint[]};
export type MapAssets={map:string;tabIcon:string;points:Record<string,Record<string,string>>};
export type MapContent={heading:{title:string;description:string};entries:MapEntry[];images:Record<string,MapAssets>};
export type RobotContent=typeof defaults.en.robot_hand;
export type VisualContent={solutions_map:MapContent;robot_hand:RobotContent};
export const VISUAL_DEFAULTS:Record<Locale,VisualContent>=defaults;
export const MAP_SECTIONS=[{key:'solutions_map',title:'Çözümler Haritası',description:'Haritalar, seçim butonları, bağımsız nokta konumları ve pompa görselleri.'}] as const;
export const ROBOT_SECTIONS=[{key:'robot_hand',title:'Robot El',description:'Tüm sayfalarda ortak başlıklar, açıklama, buton ve görseller.'}] as const;
export const visualSection=(page:VisualMode)=>page==='solutions-map'?'solutions_map':'robot_hand';
export function newMapItem(path:string):Content{const id=crypto.randomUUID();return path.endsWith('.entries')?{id,applicationId:'',label:'Yeni harita',points:[]}:path.endsWith('.points')?{id,label:'Yeni nokta',x:'349.5',y:'209',products:[]}:{id,label:'Yeni pompa'};}
export function syncMapMedia(content:Content):Content{
 const c=structuredClone(content),old=(c.images??{}) as Record<string,MapAssets>;
 c.images=Object.fromEntries((c.entries as unknown as MapEntry[]).map(e=>{const a=old[e.id];return [e.id,{map:a?.map??'/components/solutions-map/1.webp',tabIcon:a?.tabIcon??'/pump-series/Water Treatment.mp4',points:Object.fromEntries(e.points.map(p=>[p.id,Object.fromEntries(p.products.map(product=>[product.id,a?.points[p.id]?.[product.id]??'/pump-series/02.webp']))]))}];}));return c;
}
export function validateVisualContent(section:string,input:unknown):asserts input is Content{
 const model=(defaults.en as unknown as Record<string,Content>)[section];if(!model||!input||typeof input!=='object'||Array.isArray(input)||JSON.stringify(input).length>1500000)throw Error('Bileşen yapısı geçersiz.');
 function shape(v:JsonValue,r:JsonValue){if(typeof r==='string'){if(typeof v!=='string'||v.length>16000)throw Error('Metin alanı geçersiz.');return;}if(Array.isArray(r)){if(!Array.isArray(v)||v.length>100)throw Error('Liste yapısı geçersiz.');const ids=new Set();for(const item of v){if(!item||typeof item!=='object'||Array.isArray(item)||typeof item.id!=='string'||! /^[a-zA-Z0-9_-]{1,80}$/.test(item.id)||['__proto__','constructor','prototype'].includes(item.id)||ids.has(item.id))throw Error('Kart kimliği geçersiz veya tekrarlanıyor.');ids.add(item.id);shape(item,r[0]);}return;}if(!v||typeof v!=='object'||Array.isArray(v))throw Error('Alan yapısı geçersiz.');const keys=Object.keys(r as Content).filter(k=>!['images','videos'].includes(k));if(Object.keys(v).filter(k=>!['images','videos'].includes(k)).sort().join()!==keys.sort().join())throw Error('Sabit alanlar değiştirilemez.');for(const k of keys)shape(v[k],(r as Content)[k]);}
 const c=input as Content;shape(c,model);
 const media=(v:unknown,optional=false)=>{if(typeof v==='string'){if((!v&&!optional)||v&&!validMediaUrl(v))throw Error('Geçerli bir medya seçin.');}else if(v&&typeof v==='object')Object.values(v).forEach(child=>media(child,optional));else throw Error('Görsel yapısı geçersiz.');};
 if(section==='solutions_map'){
  if(!(c.entries as unknown as MapEntry[]).length)throw Error('En az bir harita gereklidir.');
  const normalized=syncMapMedia(c);if(JSON.stringify(normalized.images)!==JSON.stringify(c.images))throw Error('Harita görselleri kayıt kimlikleriyle eşleşmelidir.');
  for(const e of c.entries as unknown as MapEntry[])for(const p of e.points)if(!p.x.trim()||!p.y.trim()||!Number.isFinite(Number(p.x))||!Number.isFinite(Number(p.y))||Number(p.x)<0||Number(p.x)>699||Number(p.y)<0||Number(p.y)>418)throw Error('Nokta konumu 699 × 418 harita sınırlarında olmalıdır.');media(c.images);
 }else{media(c.images,true);media(c.videos);if(!(c.images as Content)?.hand||!(c.videos as Content)?.coordinates)throw Error('Robot el resmi ve video gereklidir.');const href=(c.button as Content).href;if(typeof href!=='string'||!(/^(\/(?!\/)|https?:\/\/|mailto:|tel:|#)/i.test(href)))throw Error('Geçerli bir buton bağlantısı seçin.');}
}
