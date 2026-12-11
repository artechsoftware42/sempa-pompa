import 'server-only';
import {d1} from './about-store';
import {CHROME_DEFAULTS,CHROME_SECTIONS} from '@/lib/content/site-chrome';
import {LOCALES,type Content} from '@/lib/content/about-us';
import {extractMedia,withoutMedia} from '@/lib/content/shared-media';
let ready:Promise<unknown>|undefined;
export async function ensureChrome(){if(!ready)ready=(async()=>{await d1({batch:[{sql:'CREATE TABLE IF NOT EXISTS chrome_content(section TEXT NOT NULL,locale TEXT NOT NULL,content TEXT NOT NULL CHECK(json_valid(content)),PRIMARY KEY(section,locale))'},{sql:'CREATE TABLE IF NOT EXISTS chrome_media(section TEXT PRIMARY KEY,content TEXT NOT NULL CHECK(json_valid(content)))'}]});await d1({batch:CHROME_SECTIONS.flatMap(({key})=>[{sql:'INSERT OR IGNORE INTO chrome_media(section,content) VALUES(?,?)',params:[key,JSON.stringify(extractMedia(CHROME_DEFAULTS.en[key] as unknown as Content))]},...LOCALES.map(locale=>({sql:'INSERT OR IGNORE INTO chrome_content(section,locale,content) VALUES(?,?,?)',params:[key,locale,JSON.stringify(withoutMedia(CHROME_DEFAULTS[locale][key] as unknown as Content))]}))])});})().catch(error=>{ready=undefined;throw error;});await ready;}
