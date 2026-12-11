import 'server-only';
import {d1} from './about-store';
import {HOME_DEFAULTS,HOME_SECTIONS} from '@/lib/content/home';
import {LOCALES,type Content} from '@/lib/content/about-us';
import {extractMedia,withoutMedia} from '@/lib/content/shared-media';
let ready:Promise<unknown>|undefined;
export async function ensureHome(){if(!ready)ready=(async()=>{await d1({batch:[{sql:'CREATE TABLE IF NOT EXISTS home_content(section TEXT NOT NULL,locale TEXT NOT NULL,content TEXT NOT NULL CHECK(json_valid(content)),PRIMARY KEY(section,locale))'},{sql:'CREATE TABLE IF NOT EXISTS home_media(section TEXT PRIMARY KEY,content TEXT NOT NULL CHECK(json_valid(content)))'}]});for(const section of HOME_SECTIONS){const content=HOME_DEFAULTS.en[section.key] as unknown as Content;await d1({batch:[{sql:'INSERT OR IGNORE INTO home_media(section,content) VALUES(?,?)',params:[section.key,JSON.stringify(extractMedia(content))]},...LOCALES.map(locale=>({sql:'INSERT OR IGNORE INTO home_content(section,locale,content) VALUES(?,?,?)',params:[section.key,locale,JSON.stringify(withoutMedia(HOME_DEFAULTS[locale][section.key] as unknown as Content))]}))]});}await d1({sql:"UPDATE home_content SET content=json_set(content,'$.newsLimit',10) WHERE section='home_news' AND json_type(content,'$.newsLimit') IS NULL"});})().catch(error=>{ready=undefined;throw error;});await ready;}
