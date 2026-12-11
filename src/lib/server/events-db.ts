import "server-only";
import {d1} from "./about-store";
import {ensureHome} from "./home-db";
import {EVENTS_DEFAULTS} from "@/lib/content/events";
import {LOCALES,type Locale} from "@/lib/content/about-us";
let ready:Promise<unknown>|undefined;
export async function ensureEvents(){
 if(!ready)ready=(async()=>{
  await ensureHome();
  await d1({batch:[{sql:"CREATE TABLE IF NOT EXISTS event_content(section TEXT NOT NULL,locale TEXT NOT NULL,content TEXT NOT NULL CHECK(json_valid(content)),PRIMARY KEY(section,locale))"},{sql:"CREATE TABLE IF NOT EXISTS event_media(section TEXT PRIMARY KEY,content TEXT NOT NULL CHECK(json_valid(content)))"},{sql:"CREATE TABLE IF NOT EXISTS event_home_backup(kind TEXT NOT NULL,locale TEXT NOT NULL,content TEXT NOT NULL,PRIMARY KEY(kind,locale))"}]});
  const old=await d1({batch:[{sql:"SELECT section,locale,content FROM home_content WHERE section='home_news'"},{sql:"SELECT section,content FROM home_media WHERE section='home_news'"}]});
  const media=JSON.parse(old[1].results[0]?.content??"{}"),rows=old[0].results;
  const reference=JSON.parse(rows.find(row=>row.locale==="en")?.content??"{}");
  const fallback=EVENTS_DEFAULTS.en.upcoming_events;
  const images=Object.fromEntries((reference.events??fallback.events).map((event:{id:string})=>[event.id,(media.images??fallback.images)[event.id]??"/home/home-news/event.webp"]));
  await d1({batch:[
   {sql:"INSERT OR IGNORE INTO event_home_backup(kind,locale,content) SELECT 'text',locale,content FROM home_content WHERE section='home_news' AND json_type(content,'$.events') IS NOT NULL"},
   {sql:"INSERT OR IGNORE INTO event_home_backup(kind,locale,content) SELECT 'media','shared',content FROM home_media WHERE section='home_news' AND json_type(content,'$.images') IS NOT NULL"},
   {sql:"INSERT OR IGNORE INTO event_media(section,content) VALUES('upcoming_events',?)",params:[JSON.stringify({images})]},...LOCALES.map(locale=>{const legacy=JSON.parse(rows.find(row=>row.locale===locale)?.content??"{}");return{sql:"INSERT OR IGNORE INTO event_content(section,locale,content) VALUES('upcoming_events',?,?)",params:[locale,JSON.stringify({events:legacy.events??EVENTS_DEFAULTS[locale as Locale].upcoming_events.events})]};}),
   {sql:"UPDATE home_content SET content=json_remove(content,'$.selections','$.events','$.images') WHERE section='home_news' AND EXISTS(SELECT 1 FROM event_content WHERE locale=home_content.locale AND section='upcoming_events') AND (json_type(content,'$.events') IS NOT NULL OR json_type(content,'$.selections') IS NOT NULL)"},
   {sql:"UPDATE home_media SET content=json_remove(content,'$.images') WHERE section='home_news' AND EXISTS(SELECT 1 FROM event_media WHERE section='upcoming_events') AND json_type(content,'$.images') IS NOT NULL"}]});
 })().catch(error=>{ready=undefined;throw error;});await ready;
}
