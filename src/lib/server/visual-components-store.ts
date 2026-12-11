import 'server-only';
import {d1} from './about-store';
import {cache} from 'react';
import {LOCALES,type Locale} from '@/lib/content/about-us';
import {VISUAL_DEFAULTS,validateVisualContent,type VisualContent,type VisualMode,visualSection} from '@/lib/content/visual-components';
import {readDigitalPage} from './digital-page-store';
export const readVisualComponents=cache(async():Promise<Record<Locale,VisualContent>>=>{
 const content=structuredClone(VISUAL_DEFAULTS);
 await Promise.all((['solutions-map','robot-hand'] as VisualMode[]).map(async page=>{try{const records=await readDigitalPage(page),section=visualSection(page);for(const locale of LOCALES){const value=records.find(row=>row.locale===locale&&row.section===section)?.content;validateVisualContent(section,value);Object.assign(content[locale],{[section]:value});}}catch{console.error(page+' content unavailable; using defaults.');}}));
 try{const rows=await d1({sql:"SELECT section,locale,content FROM product_content WHERE section='product_applications'"});for(const row of rows[0].results){const applications=JSON.parse(row.content).applications as {id:string;title:string}[];for(const entry of content[row.locale].solutions_map.entries){const app=applications.find(a=>a.id===entry.applicationId);if(app)entry.label=app.title;}}}catch{console.error('Map application labels unavailable; using saved labels.');}return content;
});
