import {SOLUTIONS_DEFAULTS} from './solutions';
import type {Content,JsonValue,Locale} from './about-us';
export const SOLUTION_TRANSLATION_SECTIONS=['solution_applications','solution_consultation','solution_form','solution_detail_related'] as const;
/** Repair only untranslated default copy; keep custom text, item IDs and order intact. */
export function repairSolutionTranslation(section:typeof SOLUTION_TRANSLATION_SECTIONS[number],locale:Locale,content:Content):Content{
 function merge(value:JsonValue,english:JsonValue|undefined,translated:JsonValue|undefined):JsonValue{
  if(typeof value==='string')return typeof translated==='string'&&(value===english||value==='Estimated Flow Rat')?translated:value;
  if(Array.isArray(value))return value.map((item,index)=>{const id=item&&typeof item==='object'&&!Array.isArray(item)?item.id:undefined;const find=(list:JsonValue|undefined)=>Array.isArray(list)?id?list.find(row=>row&&typeof row==='object'&&!Array.isArray(row)&&row.id===id):list[index]:undefined;return merge(item,find(english),find(translated));});
  if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([key,item])=>[key,merge(item,english&&typeof english==='object'&&!Array.isArray(english)?english[key]:undefined,translated&&typeof translated==='object'&&!Array.isArray(translated)?translated[key]:undefined)]));
  return value;
 }
 return merge(content,SOLUTIONS_DEFAULTS.en[section] as unknown as Content,SOLUTIONS_DEFAULTS[locale][section] as unknown as Content) as Content;
}
