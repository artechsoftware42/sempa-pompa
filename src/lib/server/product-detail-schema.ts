import 'server-only';
import {d1} from './about-store';
import type {Content} from '@/lib/content/about-us';
let pending:Promise<void>|undefined;
/** Upgrade existing content without overwriting edited text or shared uploads. */
export function ensureProductDetailSchema(){
 if(!pending)pending=(async()=>{
  const result=await d1({batch:[{sql:"SELECT section,locale,content FROM product_content WHERE section IN ('product_hero','product_features','product_folders','product_records')"},{sql:"SELECT section,content FROM product_media WHERE section='product_folders'"}]});
  const changes:{sql:string;params:string[]}[]=[];
  for(const row of result[0].results){const content=JSON.parse(row.content) as Content;
   if(row.section==='product_records'){
    const labels=JSON.parse(result[0].results.find(item=>item.section==='product_features'&&item.locale===row.locale)?.content??'{"features":[]}').features as {id:string;label:string}[];
    for(const product of content.products as Content[])for(const feature of product.features as Content[])if(typeof feature.label!=='string')feature.label=labels.find(item=>item.id===feature.id)?.label??'';
   }
   if(row.section==='product_hero'){
    if(typeof content.viewedTemplate!=='string')content.viewedTemplate=[content.viewedPrefix??'', '{number}',content.viewedSuffix??''].filter(Boolean).join(' ');
    delete content.viewedPrefix;delete content.viewedSuffix;
   }
   if(row.section==='product_features')delete content.suffix;
   const next=JSON.stringify(content);if(next!==row.content)changes.push({sql:'UPDATE product_content SET content=? WHERE section=? AND locale=? AND content=?',params:[next,row.section,row.locale,row.content]});
  }
  const media=result[1].results[0],folders=result[0].results.find(row=>row.section==='product_folders');
  if(media&&folders){const content=JSON.parse(media.content) as Content;if(!content.files){content.files=Object.fromEntries((JSON.parse(folders.content).folders as {id:string}[]).map(folder=>[folder.id,'']));changes.push({sql:'UPDATE product_media SET content=? WHERE section=? AND content=?',params:[JSON.stringify(content),'product_folders',media.content]});}}
  if(changes.length)await d1({batch:changes});
 })().catch(error=>{pending=undefined;throw error;});
 return pending;
}
