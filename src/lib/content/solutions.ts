import defaults from './solutions-defaults.json';
import {validMediaUrl,type Content,type JsonValue,type Locale} from './about-us';
export type SolutionMode='solutions-category'|'solutions-detail'|'solution-records'|'solution-categories';
export const isSolutionMode=(page:string):page is SolutionMode=>['solutions-category','solutions-detail','solution-records','solution-categories'].includes(page);
export type SolutionsContent=typeof defaults.en;
export type SolutionRecord=SolutionsContent['solution_records']['solutions'][number];
export type SolutionCategoryRecord=SolutionsContent['solution_categories']['categories'][number];
export type SolutionAssets={map:string;points:Record<string,Record<string,string>>};
export const SOLUTIONS_DEFAULTS:Record<Locale,SolutionsContent>=defaults;
export function newSolutionItem(path:string,categories:SolutionCategoryRecord[]):Content{
 const id=crypto.randomUUID();if(path.endsWith('.categories'))return {id,title:'',description:''};if(path.endsWith('.hotspots'))return {id,title:'',x:'50',y:'50',products:[]};if(path.endsWith('.products'))return {id,name:''};if(path.endsWith('.cards'))return {id,title:'',description:''};return {id,slug:'solution-'+id.slice(0,8),categoryId:categories[0]?.id??'',title:'',heading:{title:'',description:''},hotspots:[]};
}
export function syncSolutionMedia(section:string,content:Content):Content{
 const result=structuredClone(content),old=(result.images??{}) as Content;
 if(section==='solution_categories')result.images=Object.fromEntries((result.categories as Content[]).map(c=>[String(c.id),old[String(c.id)]??{video:'',poster:''}]));
 if(section==='solution_records')result.images=Object.fromEntries((result.solutions as unknown as SolutionRecord[]).map(s=>{const assets=(old[s.id]??{map:'',points:{}}) as unknown as SolutionAssets;return [s.id,{map:assets.map,points:Object.fromEntries(s.hotspots.map(h=>[h.id,Object.fromEntries(h.products.map(p=>[p.id,assets.points[h.id]?.[p.id]??'']))]))}];}));
 return result;
}
export function validateSolutionContent(section:string,input:unknown):asserts input is Content{
 const model=(defaults.en as unknown as Record<string,Content>)[section];if(!model||!input||typeof input!=='object'||Array.isArray(input)||JSON.stringify(input).length>1500000)throw Error('Çözüm bölüm yapısı geçersiz.');
 const c=input as Content;
 function shape(v:JsonValue,r:JsonValue,path:string){if(typeof r==='string'){if(typeof v!=='string'||v.length>16000)throw Error('Metin alanı geçersiz.');return;}if(Array.isArray(r)){if(!Array.isArray(v)||v.length>100)throw Error('Liste yapısı geçersiz.');const ids=new Set();for(const item of v){if(!item||typeof item!=='object'||Array.isArray(item)||typeof item.id!=='string'||! /^[a-zA-Z0-9_-]{1,80}$/.test(item.id)||['__proto__','constructor','prototype'].includes(item.id)||ids.has(item.id))throw Error('Kart kimliği benzersiz olmalıdır.');ids.add(item.id);shape(item,r[0],path+'.*');}return;}if(!v||typeof v!=='object'||Array.isArray(v))throw Error('Alan yapısı geçersiz.');const keys=Object.keys(r as Content).filter(k=>k!=='images');if(Object.keys(v).filter(k=>k!=='images').length!==keys.length)throw Error('Sabit alanlar değiştirilemez.');for(const key of keys)shape(v[key],(r as Content)[key],path+'.'+key);}
 shape(c,model,section);
 const checkName=(v:unknown)=>{if(typeof v!=='string'||!v.trim())throw Error('Kart başlığı boş bırakılamaz.');};
 if(section==='solution_categories')for(const cat of c.categories as Content[])checkName(cat.title);
 if(section==='solution_applications')for(const card of c.cards as Content[])checkName(card.title);
 if(section==='solution_consultation'&&String((c.heading as Content).title).trim().split(/\s+/).length>3)throw Error('Danışmanlık başlığı en fazla üç kelime olabilir.');
 if(section==='solution_records'){const slugs=new Set();for(const s of c.solutions as unknown as SolutionRecord[]){checkName(s.title);if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s.slug)||slugs.has(s.slug))throw Error('Çözüm bağlantısı benzersiz olmalı; küçük Latin harfi, rakam ve tire kullanın.');slugs.add(s.slug);for(const h of s.hotspots){checkName(h.title);for(const axis of [h.x,h.y])if(!axis.trim()||!Number.isFinite(Number(axis))||Number(axis)<0||Number(axis)>100)throw Error('Nokta konumları 0–100 arasında olmalıdır.');h.products.forEach(p=>checkName(p.name));}}}
 function media(v:JsonValue){if(typeof v==='string'){if(v&&!validMediaUrl(v))throw Error('Geçerli bir görsel veya video seçin.');}else if(v&&typeof v==='object')Object.values(v).forEach(media);}
 if(c.images)media(c.images);
 if(['solution_records','solution_categories'].includes(section)&&JSON.stringify(syncSolutionMedia(section,c).images)!==JSON.stringify(c.images))throw Error('Görseller ilgili kartlarla eşleşmelidir.');
}
export function validateSolutionRelations(sections:Record<string,Content>){const categories=sections.solution_categories.categories as Content[],ids=new Set(categories.map(c=>c.id)),counts=new Map();for(const s of sections.solution_records.solutions as unknown as SolutionRecord[]){if(!ids.has(s.categoryId))throw Error('“'+s.title+'” çözümünde bu kategori kullanılıyor. Önce çözümün kategorisini değiştirin.');const count=(counts.get(s.categoryId)??0)+1;counts.set(s.categoryId,count);if(count>4)throw Error('Her kategoriye en fazla dört çözüm bağlanabilir.');}}
