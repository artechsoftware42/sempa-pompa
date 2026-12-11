import 'server-only';
import {cache} from 'react';
import {SOLUTIONS_DEFAULTS,type SolutionsContent} from '@/lib/content/solutions';
import {SOLUTIONS_ALL_SECTIONS,type Locale} from '@/lib/content/about-us';
import {readDigitalPage} from './digital-page-store';
export const readSolutionsContent=cache(async(locale:Locale):Promise<SolutionsContent>=>{try{const rows=await readDigitalPage('solutions-category',locale);if(rows.length!==SOLUTIONS_ALL_SECTIONS.length)throw Error('Incomplete solutions data');return Object.fromEntries(rows.map(row=>[row.section,row.content])) as SolutionsContent;}catch{console.error('Solutions content unavailable; using defaults.');return SOLUTIONS_DEFAULTS[locale];}});
