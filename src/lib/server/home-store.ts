import 'server-only';
import {cache} from 'react';
import {HOME_DEFAULTS,HOME_SECTIONS,type HomeContent} from '@/lib/content/home';
import type {Locale} from '@/lib/content/about-us';
import {readDigitalPage} from './digital-page-store';
export const readHomeContent=cache(async(locale:Locale):Promise<HomeContent>=>{try{const records=await readDigitalPage('home',locale);if(records.length!==HOME_SECTIONS.length)throw Error('Incomplete Home content');return Object.fromEntries(records.map(row=>[row.section,row.content])) as HomeContent;}catch{console.error('Home content unavailable; using defaults.');return HOME_DEFAULTS[locale];}});
