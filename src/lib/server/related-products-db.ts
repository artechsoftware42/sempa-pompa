import 'server-only';
import {d1} from './about-store';
import {LOCALES} from '@/lib/content/about-us';
import {RELATED_PRODUCT_IMAGES} from '@/lib/content/related-products';
let ready:Promise<unknown>|undefined;
export async function ensureRelatedProducts(){if(!ready)ready=(async()=>{await d1({batch:[{sql:'CREATE TABLE IF NOT EXISTS related_products_content(section TEXT NOT NULL,locale TEXT NOT NULL,content TEXT NOT NULL CHECK(json_valid(content)),PRIMARY KEY(section,locale))'},{sql:'CREATE TABLE IF NOT EXISTS related_products_media(section TEXT PRIMARY KEY,content TEXT NOT NULL CHECK(json_valid(content)))'}]});await d1({batch:[{sql:"INSERT OR IGNORE INTO related_products_media(section,content) VALUES('related_products',?)",params:[JSON.stringify({images:RELATED_PRODUCT_IMAGES})]},...LOCALES.map(locale=>({sql:"INSERT OR IGNORE INTO related_products_content(section,locale,content) VALUES('related_products',?,'{}')",params:[locale]}))]});})().catch(error=>{ready=undefined;throw error;});await ready;}
