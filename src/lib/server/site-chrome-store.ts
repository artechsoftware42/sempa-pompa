import 'server-only';
import {cache} from 'react';
import {CHROME_DEFAULTS,CHROME_SECTIONS,type ChromeContent} from '@/lib/content/site-chrome';
import {LOCALES,type Locale} from '@/lib/content/about-us';
import {readDigitalPage} from './digital-page-store';
export const readSiteChrome=cache(async():Promise<Record<Locale,ChromeContent>>=>{try{const records=await readDigitalPage('site-chrome');if(records.length!==LOCALES.length*CHROME_SECTIONS.length)throw Error('Incomplete header/footer content');return Object.fromEntries(LOCALES.map(locale=>[locale,Object.fromEntries(records.filter(row=>row.locale===locale).map(row=>[row.section,row.content]))])) as Record<Locale,ChromeContent>;}catch{console.error('Header/footer unavailable; using defaults.');return CHROME_DEFAULTS;}});
