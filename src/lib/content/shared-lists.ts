import {syncProductionImages} from "./production";
import {syncEventMedia} from "./events";
import {homeList,syncHomeMedia} from './home';
import {syncMapMedia} from './visual-components';
import {isSolutionMode,syncSolutionMedia} from './solutions';
import {isProductMode,syncProductAssets} from "./products";
import {isBlogMode,syncBlogAssets} from "./blog";
import {isNewsMode,syncNewsMedia} from "./news";
import {syncQualityMedia} from "./quality";
import {syncMediaAssets} from "./media";
import {historyYears} from "./history";
import {analyticsList,normalizeAnalytics,analyticsNumbers} from "./foundry-analytics";
import type {Content,JsonValue,Locale,ContentRecord,SectionKey} from "./about-us";
import {LOCALES} from "./about-us";
import {applyMedia,extractMedia} from "./shared-media";
export type ListSegment=string|{id:string};
export type ListChange={kind:"insert";index:number;value:JsonValue}|{kind:"remove";index:number}|{kind:"move";from:number;to:number};
export type SharedListOperation={section:SectionKey;locale:Locale;path:ListSegment[];change:ListChange};
export const sharedReferenceFields=new Set(["newsLimit","sectorId","filterId","categoryId","region","slug","date","updatedDate","categoryIds","blockType","seriesId","applicationIds","applicationId","newsId","x","y"]);
const unsafe=new Set(["__proto__","prototype","constructor"]);
export function isSharedList(page:string,section:string,path:ListSegment[]):boolean{
 if(page==="production")return ["engineering_stages","other_sections"].includes(section)&&path.length===1&&path[0]==="cards";
 if(page==="event-records")return section==="upcoming_events"&&path.length===1&&path[0]==="events";
 if(page==="home")return homeList(section,path.map(p=>typeof p==='string'?p:'0'));
 if(page==="solutions-map"){const keys=path.map(p=>typeof p==='string'?p:'0').join('.');return section==='solutions_map'&&['entries','entries.0.points','entries.0.points.0.products'].includes(keys);}
 if(page==="related-products")return section==="related_products"&&path.length===1&&path[0]==="images";
 if(isSolutionMode(page)){const keys=path.map(part=>typeof part==="string"?part:"0");return section==="solution_categories"&&keys.join(".")==="categories"||section==="solution_records"&&(keys.join(".")==="solutions"||keys.length===3&&keys[0]==="solutions"&&keys[2]==="hotspots"||keys.length===5&&keys[0]==="solutions"&&keys[2]==="hotspots"&&keys[4]==="products")||section==="solution_applications"&&keys.join(".")==="cards";}
 if(page==="site-chrome")return section==="chrome_navigation"&&path.length===3&&path[0]==="columns"&&path[2]==="children"||section==="chrome_footer"&&path.length===1&&path[0]==="legal";
 if(isProductMode(page)){const keys=path.map(part=>typeof part==="string"?part:"0");return section==="product_records"&&(keys.join(".")==="products"||keys.length===3&&keys[0]==="products"&&["designFeatures","features"].includes(String(keys[2])))||section==="product_series"&&keys.join(".")==="series"||section==="product_applications"&&keys.join(".")==="applications"||section==="product_folders"&&keys.join(".")==="folders";}
 if(isBlogMode(page)){const keys=path.map(part=>typeof part==="string"?part:"0");return section==="blog_categories"&&keys.join(".")==="categories"||section==="blog_articles"&&(keys.join(".")==="articles"||keys.length===3&&keys[0]==="articles"&&keys[2]==="sections"||keys.length===5&&keys[4]==="blocks"||keys.length===7&&keys[6]==="items"||keys.length===4&&keys[0]==="images"&&keys[2]==="sections");}
 if(isNewsMode(page))return (section==="news_articles"&&path.length===1&&path[0]==="articles")||(section==="news_categories"&&(path.length===1&&path[0]==="categories"||path.length===3&&path[0]==="categories"&&path[2]==="filters"));
 if(page==="sustainability")return section==="growth"&&path.length===1&&path[0]==="statements";
 if(page==="quality")return (section!=="hero"&&path.length===1&&path[0]==="cards")||(section==="hero"&&path.length===1&&path[0]==="labels")||(path.length===3&&path[0]==="cards"&&["checks","standards","statements"].includes(String(path[2])));
 if(page==="media")return (path.length===1&&path[0]==="cards")||(section==="photo"&&path.length===2&&path[0]==="images");
 const keys=path.map(key=>typeof key==="string"?key:"0"),field=keys.at(-1),full=[section,...keys].join(".");
 if(page==="im-pump-technology")return (section==="international_standards"&&["standardFilters","cards"].includes(full.split(".").slice(1).join(".")))||((section==="core_promises"||section==="engineering_identity")&&field==="highlights");
 if(page==="history")return section==="milestones"&&keys.length===3&&keys[0]==="groups"&&field==="cards";
 if(page==="green-pump")return full==="energy_efficiency.left.tags"||full==="sustainable_manufacturing.benefits";
 if(page==="global")return ["case_studies.sectors","case_studies.projects"].includes(full);
 if(page==="foundry")return (section==="engineering_analytics"&&analyticsList(path))||["production_capacity.rows","printing.cards","materials.inHouse.items","materials.partner.items","casting_examples.filters","casting_examples.parts","quality_documentation.rows","quality_documentation.packageOptions"].includes(full);
 if(page==="sempa-global")return false;
 return ["photos","tags","competencyTags","positions","keywords","contacts","categories","questions","answers","officeItems","regions"].includes(field??"")||(field==="options"&&((page==="career"&&section==="application")||(page==="e-service"&&section==="service_form")))||(field==="cards"&&page==="e-mission"&&section==="cards");
}
export function anchorListPath(content:Content,keys:string[]):ListSegment[]{
 let value:JsonValue=content;return keys.map(key=>{if(unsafe.has(key))throw Error("Geçersiz liste yolu.");let part:ListSegment=key;if(Array.isArray(value)){const item=value[Number(key)];if(item&&typeof item==="object"&&!Array.isArray(item)&&typeof item.id==="string")part={id:item.id};value=item;}else value=(value as Content)?.[key];return part;});
}
export function atListPath(content:Content,path:ListSegment[]):JsonValue{
 let value:JsonValue=content;
 for(const part of path){if(typeof part==="string"){if(unsafe.has(part))throw Error("Geçersiz liste yolu.");value=(value as Content)?.[part];}else{if(!Array.isArray(value)||!part||typeof part.id!=="string"||unsafe.has(part.id))throw Error("Kart yolu geçersiz.");value=value.find(item=>item&&typeof item==="object"&&!Array.isArray(item)&&item.id===part.id)!;}}
 return value;
}
function setAt(content:Content,path:ListSegment[],value:JsonValue){
 if(!path.length)throw Error("Liste yolu boş olamaz.");
 let target:JsonValue=content;
 for(const part of path.slice(0,-1)){if(typeof part==="string"){if(unsafe.has(part))throw Error("Geçersiz liste yolu.");target=(target as Content)?.[part];}else{if(!Array.isArray(target))throw Error("Kart bulunamadı.");target=target.find(item=>item&&typeof item==="object"&&!Array.isArray(item)&&item.id===part.id)!;}}
 const field=path.at(-1);if(typeof field!=="string"||unsafe.has(field)||!target||typeof target!=="object")throw Error("Liste alanı bulunamadı.");(target as Content)[field]=value;
}
export function applyListChange(items:JsonValue[],change:ListChange,field:string):JsonValue[]{
 const next=structuredClone(items),valid=(n:number,max:number)=>Number.isInteger(n)&&n>=0&&n<=max;
 const fixed=(item:JsonValue)=>["regions","standardFilters"].includes(field)&&item&&typeof item==="object"&&!Array.isArray(item)&&item.id==="all";
 if(change.kind==="insert"){if(!valid(change.index,next.length)||next.length>=100)throw Error("Ekleme konumu geçersiz.");if(["regions","standardFilters"].includes(field)&&change.index===0&&next.some(fixed))throw Error("Tümü kartı sabittir.");if(change.value&&typeof change.value==="object"&&!Array.isArray(change.value)&&"id" in change.value){const id=change.value.id;if(typeof id!=="string"||!id||unsafe.has(id)||next.some(item=>item&&typeof item==="object"&&!Array.isArray(item)&&item.id===id))throw Error("Yeni kart kimliği benzersiz olmalıdır.");}next.splice(change.index,0,structuredClone(change.value));}
 else if(change.kind==="remove"){if(!valid(change.index,next.length-1)||fixed(next[change.index]))throw Error("Bu kart silinemez.");next.splice(change.index,1);}
 else if(change.kind==="move"){if(!valid(change.from,next.length-1)||!valid(change.to,next.length-1)||fixed(next[change.from])||fixed(next[change.to]))throw Error("Taşıma konumu geçersiz.");const [item]=next.splice(change.from,1);next.splice(change.to,0,item);}
 else throw Error("Liste işlemi geçersiz.");
 return next;
}
export type SectionLocales=Partial<Record<Locale,Content>>;
export function applySharedList(page:string,contents:SectionLocales,op:SharedListOperation):SectionLocales{
 if(!LOCALES.includes(op.locale)||!Array.isArray(op.path)||op.path.length>12||!isSharedList(page,op.section,op.path))throw Error("Bu alan ortak eklenebilir liste değildir.");
 const result:SectionLocales={};
 for(const locale of LOCALES){if(!contents[locale])throw Error("Dört dilin bölüm kayıtları birlikte yüklenmelidir.");const content=structuredClone(contents[locale]),list=atListPath(content,op.path);if(!Array.isArray(list))throw Error("Dillerin kart yapıları eşleşmiyor. Sayfayı yenileyin.");setAt(content,op.path,applyListChange(list,op.change,String(op.path.at(-1))));result[locale]=page==="production"?syncProductionImages(op.section,content):page==="event-records"?syncEventMedia(content):page==="home"?syncHomeMedia(op.section,content):page==="solutions-map"?syncMapMedia(content):isSolutionMode(page)?syncSolutionMedia(op.section,content):isProductMode(page)?syncProductAssets(op.section,content):isBlogMode(page)?syncBlogAssets(op.section,content):isNewsMode(page)?syncNewsMedia(op.section,content):page==="foundry"&&op.section==="engineering_analytics"?normalizeAnalytics(content):page==="media"?syncMediaAssets(op.section,content):page==="quality"?syncQualityMedia(op.section,content):content;}
 return result;
}
export function synchronizeReferences(before:JsonValue,after:JsonValue,target:JsonValue):JsonValue{
 if(Array.isArray(after)&&Array.isArray(before)&&Array.isArray(target))return target.map((item,index)=>{const id=item&&typeof item==="object"&&!Array.isArray(item)?item.id:undefined;const source=id?after.find(v=>v&&typeof v==="object"&&!Array.isArray(v)&&v.id===id):after[index],old=id?before.find(v=>v&&typeof v==="object"&&!Array.isArray(v)&&v.id===id):before[index];return source&&old?synchronizeReferences(old,source,item):item;});
 if(after&&typeof after==="object"&&!Array.isArray(after)&&before&&typeof before==="object"&&!Array.isArray(before)&&target&&typeof target==="object"&&!Array.isArray(target)){const result=structuredClone(target);for(const [key,value] of Object.entries(after)){if(sharedReferenceFields.has(key)&&value!==before[key])result[key]=value;else if(key in result&&key in before)result[key]=synchronizeReferences(before[key],value,result[key]);}return result;}
 return target;
}
export function listLayouts(page:string,section:string,content:Content,includeReferences=true):Record<string,string>{
 const result:Record<string,string>={};
 function walk(value:JsonValue,path:ListSegment[]){if(Array.isArray(value)){if(isSharedList(page,section,path)){const ids=value.every(item=>item&&typeof item==="object"&&!Array.isArray(item)&&typeof item.id==="string");result[JSON.stringify(path)]=JSON.stringify(ids?value.map(item=>{const record=item as Content;return [record.id,...(includeReferences?[...sharedReferenceFields]:[]).filter(key=>key in record).map(key=>[key,record[key]])];}):{length:value.length});}value.forEach((item,i)=>walk(item,[...path,item&&typeof item==="object"&&!Array.isArray(item)&&typeof item.id==="string"?{id:item.id}:String(i)]));}else if(value&&typeof value==="object")for(const [key,item] of Object.entries(value))if(!unsafe.has(key)&&!["admin","contentSource"].includes(key))walk(item,[...path,key]);}
 walk(content,[]);if(includeReferences&&page==="history"&&section==="milestones")result["$years"]=historyYears(content);if(includeReferences&&page==="foundry"&&section==="engineering_analytics")result["$chartData"]=analyticsNumbers(content);return result;
}
function fillBlank(target:JsonValue,source:JsonValue):JsonValue{
 if(typeof target==="string")return target.trim()?target:source;
 if(Array.isArray(target)&&Array.isArray(source))return target.map((item,i)=>fillBlank(item,source[i]??item));
 if(target&&source&&typeof target==="object"&&typeof source==="object"&&!Array.isArray(target)&&!Array.isArray(source))return Object.fromEntries(Object.entries(target).map(([key,item])=>[key,key==="id"?item:fillBlank(item,source[key]??item)]));
 return target;
}
/** New translations start with the author's copy until translated; existing localized text is never replaced. */
export function seedNewListCopy(original:SectionLocales,posted:SectionLocales,ops:SharedListOperation[],page?:string):SectionLocales{
 const result=structuredClone(posted),planned=structuredClone(original),tokens=new Map<string,{path:ListSegment[];values:({locale:Locale}|null)[]}>();
 for(const op of ops){
  const source=planned[op.locale];if(!source)throw Error("Kaynak dil bulunamadı.");const list=atListPath(source,op.path);if(!Array.isArray(list))throw Error("Kaynak liste bulunamadı.");
  const tokenKey=JSON.stringify(op.path);let tracked=tokens.get(tokenKey);if(!tracked){tracked={path:op.path,values:list.map(()=>null)};tokens.set(tokenKey,tracked);}
  const c=op.change;
  if(c.kind==="insert")tracked.values.splice(c.index,0,{locale:op.locale});else if(c.kind==="remove")tracked.values.splice(c.index,1);else{const [value]=tracked.values.splice(c.from,1);tracked.values.splice(c.to,0,value);}
  for(const locale of LOCALES){const content=planned[locale];if(!content)throw Error("Dil kaydı bulunamadı.");const items=atListPath(content,op.path);if(!Array.isArray(items))throw Error("Liste bulunamadı.");setAt(content,op.path,applyListChange(items,c,String(op.path.at(-1))));if(page==="production")planned[locale]=syncProductionImages(op.section,content);if(page==="event-records")planned[locale]=syncEventMedia(content);if(page==="home")planned[locale]=syncHomeMedia(op.section,content);if(page==="solutions-map")planned[locale]=syncMapMedia(content);if(page&&isSolutionMode(page))planned[locale]=syncSolutionMedia(op.section,content);if(page&&isProductMode(page))planned[locale]=syncProductAssets(op.section,content);if(page&&isBlogMode(page))planned[locale]=syncBlogAssets(op.section,content);if(page&&isNewsMode(page))planned[locale]=syncNewsMedia(op.section,content);if(page==="media")planned[locale]=syncMediaAssets(op.section,content);if(page==="quality")planned[locale]=syncQualityMedia(op.section,content);}
 }
 for(const tracked of tokens.values())tracked.values.forEach((token,index)=>{
  if(!token)return;const source=result[token.locale];if(!source)return;const sourceList=atListPath(source,tracked.path);if(!Array.isArray(sourceList)||index>=sourceList.length)return;
  for(const locale of LOCALES){const target=result[locale];if(!target)continue;const targetList=atListPath(target,tracked.path);if(Array.isArray(targetList)&&index<targetList.length){for(const author of [token.locale,...LOCALES.filter(item=>item!==token.locale)]){const authorList=result[author]&&atListPath(result[author]!,tracked.path);if(Array.isArray(authorList)&&index<authorList.length)targetList[index]=fillBlank(targetList[index],authorList[index]);}}}
 });
 return result;
}
export function seedEditorCopies(records:ContentRecord[],drafts:Record<string,Content>,ops:SharedListOperation[],page?:string){
 const result=structuredClone(drafts);
 for(const section of new Set(ops.map(op=>op.section))){const original:SectionLocales={},posted:SectionLocales={};for(const locale of LOCALES){const record=records.find(item=>item.section===section&&item.locale===locale);if(!record)throw Error("Dil kaydı bulunamadı.");original[locale]=record.content;posted[locale]=result[section+":"+locale]??record.content;}const seeded=seedNewListCopy(original,posted,ops.filter(op=>op.section===section),page);for(const locale of LOCALES)result[section+":"+locale]=seeded[locale]!;}
 return result;
}
export function shareMedia(contents:SectionLocales,media:Content):SectionLocales{return Object.fromEntries(LOCALES.map(locale=>[locale,applyMedia(contents[locale]!,media)]));}
export function mergedMedia(contents:SectionLocales,locale:Locale){return extractMedia(contents[locale]!);}

/** One-time repair: union existing IDs without deleting any locale's records; prefer the editor's Turkish order. */
export function reconcileSharedSections(page:string,section:string,contents:SectionLocales,preferred:Locale="tr"):SectionLocales{
 const priority=[preferred,...LOCALES.filter(locale=>locale!==preferred)];
 function merge(values:Partial<Record<Locale,JsonValue>>,path:ListSegment[]):Partial<Record<Locale,JsonValue>>{
  const author=priority.find(locale=>values[locale]!==undefined);if(!author)return values;const model=values[author]!;
  if(Array.isArray(model)){
   if(isSharedList(page,section,path)){
    const lists=priority.map(locale=>(values[locale]??[]) as JsonValue[]),objects=lists.every(list=>list.every(item=>item&&typeof item==="object"&&!Array.isArray(item)&&typeof item.id==="string"));
    if(objects){const ids=[...new Set(lists.flatMap(list=>list.map(item=>String((item as Content).id))))],result:Partial<Record<Locale,JsonValue>>=Object.fromEntries(LOCALES.map(locale=>[locale,[]]));
     for(const id of ids){const source=lists.flat().find(item=>(item as Content).id===id)!,items=Object.fromEntries(LOCALES.map(locale=>[locale,((values[locale]??[]) as Content[]).find(item=>item.id===id)??structuredClone(source)]));const merged=merge(items,[...path,{id}]);for(const locale of LOCALES)(result[locale] as JsonValue[]).push(merged[locale]!);}return result;
    }
    const master=lists.reduce((best,list)=>list.length>best.length?list:best,lists[0]),result:Partial<Record<Locale,JsonValue>>={};for(const locale of LOCALES){const own=(values[locale]??[]) as JsonValue[];result[locale]=[...own,...structuredClone(master.slice(own.length))];}return result;
   }
   const result=structuredClone(values);model.forEach((item,i)=>{const segment=item&&typeof item==="object"&&!Array.isArray(item)&&typeof item.id==="string"?{id:item.id}:String(i),children=Object.fromEntries(LOCALES.map(locale=>[locale,(values[locale] as JsonValue[]|undefined)?.[i]??structuredClone(item)])),merged=merge(children,[...path,segment]);for(const locale of LOCALES)(result[locale] as JsonValue[])[i]=merged[locale]!;});return result;
  }
  if(model&&typeof model==="object"){const result=structuredClone(values);for(const [key,value] of Object.entries(model)){if(["images","videos","files","maps","admin","contentSource"].includes(key)||unsafe.has(key))continue;
    if(sharedReferenceFields.has(key)){for(const locale of LOCALES)(result[locale] as Content)[key]=value;continue;}
    const children=Object.fromEntries(LOCALES.map(locale=>[locale,(values[locale] as Content|undefined)?.[key]??structuredClone(value)])),merged=merge(children,[...path,key]);for(const locale of LOCALES)(result[locale] as Content)[key]=merged[locale]!;
   }return result;
  }
  return values;
 }
 return merge(contents,[]) as SectionLocales;
}
