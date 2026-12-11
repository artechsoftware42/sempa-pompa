import homeDefaults from "./home-defaults.json";
import {validMediaUrl,type Content,type Locale} from "./about-us";
export type UpcomingEvent={id:string;title:string;date:string;href:string};
export type EventsContent={upcoming_events:{events:UpcomingEvent[];images:Record<string,string>}};
export const EVENT_SECTIONS=[{key:"upcoming_events",title:"Yaklaşan Etkinlikler",description:"Etkinlik duyuruları, tarihler, yönlendirmeler ve kart görselleri. Home’da gelecekteki etkinlikler tarih sırasıyla otomatik gösterilir."}] as const;
function eventDefaults(locale:Locale):EventsContent{const copy=homeDefaults[locale].home_news;return {upcoming_events:{events:copy.events,images:copy.images}};}
export const EVENTS_DEFAULTS:Record<Locale,EventsContent>={en:eventDefaults('en'),tr:eventDefaults('tr'),es:eventDefaults('es'),ru:eventDefaults('ru')};
export function newEventItem():UpcomingEvent{return {id:crypto.randomUUID(),title:"",date:new Date().toISOString().slice(0,10),href:"/news"};}
export function syncEventMedia(content:Content):Content{const next=structuredClone(content),old=(content.images??{}) as Content;next.images=Object.fromEntries((content.events as Content[]).map(event=>[String(event.id),old[String(event.id)]??"/home/home-news/event.webp"]));return next;}
export function validEventDate(date:string){return /^\d{4}-\d{2}-\d{2}$/.test(date)&&Number.isFinite(Date.parse(date+"T12:00:00Z"))&&new Date(date+"T12:00:00Z").toISOString().slice(0,10)===date;}
export function validateEvents(section:string,input:unknown):asserts input is Content{
 if(section!=="upcoming_events"||!input||typeof input!=="object"||Array.isArray(input)||JSON.stringify(input).length>350000)throw Error("Etkinlik yapısı geçersiz.");
 const c=input as Content,events=c.events,images=c.images;
 if(Object.keys(c).sort().join()!=="events,images"||!Array.isArray(events)||events.length>100||!images||typeof images!=="object"||Array.isArray(images))throw Error("Etkinlik alanları geçersiz.");
 const ids=new Set<string>();
 for(const value of events){if(!value||typeof value!=="object"||Array.isArray(value)||Object.keys(value).sort().join()!=="date,href,id,title")throw Error("Etkinlik kartı geçersiz.");const event=value as unknown as UpcomingEvent;
  if(typeof event.id!=="string"||!/^[a-zA-Z0-9_-]{1,80}$/.test(event.id)||["constructor","prototype","__proto__"].includes(event.id)||ids.has(event.id))throw Error("Etkinlik kimliği benzersiz olmalıdır.");ids.add(event.id);
  if(typeof event.title!=="string"||!event.title.trim()||event.title.length>16000||typeof event.date!=="string"||!validEventDate(event.date))throw Error("Etkinlik başlığı ve geçerli tarih gereklidir.");
  if(typeof event.href!=="string"||!(/^(\/(?!\/)|https?:\/\/|mailto:|tel:|#)/i.test(event.href)))throw Error("Etkinlik yönlendirmesini seçin.");
  if(typeof (images as Content)[event.id]!=="string"||!validMediaUrl(String((images as Content)[event.id])))throw Error("Etkinlik için bir görsel seçin.");
 }
 if(Object.keys(images).sort().join()!==[...ids].sort().join())throw Error("Etkinlik görselleri kartlarla eşleşmeli.");
}
export function upcomingEvents(events:UpcomingEvent[],today:string){return events.filter(event=>validEventDate(event.date)&&event.date>=today).sort((a,b)=>a.date.localeCompare(b.date));}
/** Real event days first; trailing days only fill the existing six calendar slots. */
export function eventCalendar(events:UpcomingEvent[],today:string){const dates=[...new Set(events.map(event=>event.date))].filter(validEventDate).sort().map(date=>Date.parse(date+"T12:00:00Z"));let next=dates.at(-1)??Date.parse(today+"T12:00:00Z")-86400000;while(dates.length<6){next+=86400000;dates.push(next);}return dates;}
