import "server-only";
import {d1} from "./about-store";
import {LOCALES} from "@/lib/content/about-us";
import {NOT_FOUND_DEFAULTS} from "@/lib/content/not-found";
import {extractMedia,withoutMedia} from "@/lib/content/shared-media";
let ready:Promise<unknown>|undefined;
export async function ensureNotFound(){
 if(!ready)ready=(async()=>{
  await d1({batch:[{sql:"CREATE TABLE IF NOT EXISTS not_found_content(section TEXT NOT NULL,locale TEXT NOT NULL,content TEXT NOT NULL CHECK(json_valid(content)),PRIMARY KEY(section,locale))"},{sql:"CREATE TABLE IF NOT EXISTS not_found_media(section TEXT PRIMARY KEY,content TEXT NOT NULL CHECK(json_valid(content)))"}]});
  await d1({batch:[{sql:"INSERT OR IGNORE INTO not_found_media(section,content) VALUES('error_page',?)",params:[JSON.stringify(extractMedia(NOT_FOUND_DEFAULTS.en.error_page))]},...LOCALES.map(locale=>({sql:"INSERT OR IGNORE INTO not_found_content(section,locale,content) VALUES('error_page',?,?)",params:[locale,JSON.stringify(withoutMedia(NOT_FOUND_DEFAULTS[locale].error_page))]}))]});
 })().catch(error=>{ready=undefined;throw error;});
 await ready;
}
