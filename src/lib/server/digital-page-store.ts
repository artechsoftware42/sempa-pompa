import {ensureProduction} from "./production-db";
import {PRODUCTION_SECTIONS} from "@/lib/content/about-us";
import {syncProductionImages} from "@/lib/content/production";
import {ensureEvents} from "./events-db";
import {EVENT_SECTIONS,validateEvents} from "@/lib/content/events";
import {ensureNotFound} from "./not-found-db";
import {validateNotFound} from "@/lib/content/not-found";
import {NOT_FOUND_SECTIONS} from "@/lib/content/about-us";
import {ensureProductDetailSchema} from './product-detail-schema';
import {HOME_SECTIONS,validateHomeContent} from '@/lib/content/home';
import {ensureHome} from './home-db';
import {ensureVisualComponent} from './visual-components-db';
import {isVisualMode,MAP_SECTIONS,ROBOT_SECTIONS,validateVisualContent} from '@/lib/content/visual-components';
import {ensureRelatedProducts} from './related-products-db';
import {RELATED_PRODUCTS_SECTIONS,validateRelatedProducts} from '@/lib/content/related-products';
import {ensureSolutions} from './solutions-db';
import {isSolutionMode,validateSolutionContent,validateSolutionRelations} from '@/lib/content/solutions';
import {SOLUTIONS_ALL_SECTIONS} from '@/lib/content/about-us';
import {ensureNewsGeneral} from './news-schema';
import {CHROME_SECTIONS,validateChrome} from '@/lib/content/site-chrome';
import {ensureChrome} from './site-chrome-db';
import {isProductMode,validateProductContent,validateProductRelations} from "@/lib/content/products";
import {isBlogMode,validateBlogContent,validateBlogRelations} from "@/lib/content/blog";
import {isNewsMode,validateNewsContent,validateNewsRelations} from "@/lib/content/news";
import {validateSustainability} from "@/lib/content/sustainability";
import {validateQuality} from "@/lib/content/quality";
import {validateMediaContent} from "@/lib/content/media";
import {validateImPump} from "@/lib/content/im-pump";
import {validateHistory} from "@/lib/content/history";
import {validateGreenPump} from "@/lib/content/green-pump";
import "server-only";
import { cache } from "react";
import {d1,revision,validateContent} from "./about-store";
import {applyMedia} from "@/lib/content/shared-media";
import {DIGITAL_DEFAULTS,type DigitalPage,type EServiceContent} from "@/lib/content/digital-pages";
import {PRODUCT_ALL_SECTIONS,BLOG_ALL_SECTIONS,NEWS_ALL_SECTIONS,EMISSION_SECTIONS,ESERVICE_SECTIONS,FAQ_SECTIONS,FOUNDRY_SECTIONS,GLOBAL_SECTIONS,GREEN_PUMP_SECTIONS,HISTORY_SECTIONS,IM_PUMP_SECTIONS,MEDIA_SECTIONS,QUALITY_SECTIONS,SUSTAINABILITY_SECTIONS,LOCALES,validMediaUrl,type Locale,type Content,type ContentRecord} from "@/lib/content/about-us";
import {validateGlobalContent} from "@/lib/content/global";
import {validateFoundryContent} from "@/lib/content/foundry";
export const digitalConfig=(page:DigitalPage)=>page==="production"?{table:"production_content",media:"production_media",sections:PRODUCTION_SECTIONS}:page==="event-records"?{table:"event_content",media:"event_media",sections:EVENT_SECTIONS}:page==="404"?{table:"not_found_content",media:"not_found_media",sections:NOT_FOUND_SECTIONS}:page==="home"?{table:"home_content",media:"home_media",sections:HOME_SECTIONS}:isVisualMode(page)?{table:page==="solutions-map"?"solutions_map_content":"robot_hand_content",media:page==="solutions-map"?"solutions_map_media":"robot_hand_media",sections:page==="solutions-map"?MAP_SECTIONS:ROBOT_SECTIONS}:page==="related-products"?{table:"related_products_content",media:"related_products_media",sections:RELATED_PRODUCTS_SECTIONS}:isSolutionMode(page)?{table:"solution_content",media:"solution_media",sections:SOLUTIONS_ALL_SECTIONS}:page==="site-chrome"?{table:"chrome_content",media:"chrome_media",sections:CHROME_SECTIONS}:isProductMode(page)?{table:"product_content",media:"product_media",sections:PRODUCT_ALL_SECTIONS}:isBlogMode(page)?{table:"blog_content",media:"blog_media",sections:BLOG_ALL_SECTIONS}:isNewsMode(page)?{table:"news_content",media:"news_media",sections:NEWS_ALL_SECTIONS}:page==="sustainability"?{table:"sustainability_content",media:"sustainability_media",sections:SUSTAINABILITY_SECTIONS}:page==="quality"?{table:"quality_content",media:"quality_media",sections:QUALITY_SECTIONS}:page==="media"?{table:"media_content",media:"media_media",sections:MEDIA_SECTIONS}:page==="im-pump-technology"?{table:"impump_content",media:"impump_media",sections:IM_PUMP_SECTIONS}:page==="history"?{table:"history_content",media:"history_media",sections:HISTORY_SECTIONS}:page==="green-pump"?{table:"greenpump_content",media:"greenpump_media",sections:GREEN_PUMP_SECTIONS}:page==="global"?{table:"global_content",media:"global_media",sections:GLOBAL_SECTIONS}:page==="foundry"?{table:"foundry_content",media:"foundry_media",sections:FOUNDRY_SECTIONS}:page==="faq"?{table:"faq_content",media:"faq_media",sections:FAQ_SECTIONS}:page==="e-mission"?{table:"emission_content",media:"emission_media",sections:EMISSION_SECTIONS}:{table:"eservice_content",media:"eservice_media",sections:ESERVICE_SECTIONS};
async function readDigitalPageUncached(page:DigitalPage,locale?:Locale,initialize=true):Promise<ContentRecord[]>{if(initialize){if(page==="production")await ensureProduction();if(page==="home"||page==="event-records")await ensureEvents();if(page==="404")await ensureNotFound();if(isProductMode(page))await ensureProductDetailSchema();if(page==="home")await ensureHome();if(isVisualMode(page))await ensureVisualComponent(page);if(page==="related-products")await ensureRelatedProducts();if(isSolutionMode(page))await ensureSolutions();if(page==="site-chrome")await ensureChrome();if(isNewsMode(page))await ensureNewsGeneral();}const c=digitalConfig(page),result=await d1({batch:[{sql:`SELECT section,locale,content FROM ${c.table}`+(locale?" WHERE locale=?":""),params:locale?[locale]:[]},{sql:`SELECT section,content FROM ${c.media}`}]});return result[0].results.map(row=>{const media=result[1].results.find(item=>item.section===row.section);return {section:row.section,locale:row.locale,content:applyMedia(page==="e-service"&&row.section==="service_form"?(()=>{const stored=JSON.parse(row.content);return {...stored,common:{...DIGITAL_DEFAULTS["e-service"][row.locale].service_form.common,...stored.common}};})():page==="global"&&row.section==="export_inquiry"?(()=>{const stored=JSON.parse(row.content);return {...stored,submission:{...DIGITAL_DEFAULTS.global[row.locale].export_inquiry.submission,...stored.submission}};})():JSON.parse(row.content),JSON.parse(media?.content??"{}")),revision:revision(row.content),mediaRevision:revision(media?.content??"{}")} ;});}
export function validDigitalKeys(page:DigitalPage,section:string,locale:string){return digitalConfig(page).sections.some(item=>item.key===section)&&LOCALES.includes(locale as Locale);}
export function validateDigitalContent(page:DigitalPage,section:string,content:unknown):asserts content is Content{
 if(page==="event-records"){validateEvents(section,content);return;}
 if(page==="404"){validateNotFound(section,content);return;}
 if(page==="home"){validateHomeContent(section,content);return;}
 if(isVisualMode(page)){validateVisualContent(section,content);return;}
 if(page==="related-products"){validateRelatedProducts(section,content);return;}
 if(isSolutionMode(page)){validateSolutionContent(section,content);return;}
 if(page==="site-chrome"){validateChrome(section,content);return;}
 if(isProductMode(page)){validateProductContent(section,content);return;}
 if(isBlogMode(page)){validateBlogContent(section,content);return;}
 if(isNewsMode(page)){validateNewsContent(section,content);return;}
 if(page==="sustainability"){validateSustainability(section,content);return;}
 if(page==="quality"){validateQuality(section,content);return;}
 if(page==="media"){validateMediaContent(section,content);return;}
 if(page==="im-pump-technology"){validateImPump(section,content);return;}
 if(page==="history"){validateHistory(section,content);return;}
 if(page==="green-pump"){validateGreenPump(section,content);return;}
 if(page==="global"){validateGlobalContent(section,content);return;}
 if(page==="foundry"){validateFoundryContent(section,content);return;}
 validateContent("global_presence",content);const reference=(DIGITAL_DEFAULTS[page].en as unknown as Record<string,Content>)[section];
 function shape(value:unknown,reference:unknown,path:string){
  if(typeof reference==="string"){if(typeof value!=="string")throw new Error("Metin alanı geçersiz.");return;}
  if(Array.isArray(reference)){if(!Array.isArray(value)||value.length>50)throw new Error("Liste yapısı geçersiz.");const flexible=(page==="production"&&["other_sections","engineering_stages"].includes(section)&&path==="cards")||(page==="e-service"&&section==="service_form"&&["request.options","network.options"].includes(path))||(page==="e-mission"&&section==="cards"&&path==="cards")||(page==="faq"&&(path==="categories"||path==="questions"||/^questions\.\d+\.answers$/.test(path)));if(!flexible&&value.length!==reference.length)throw new Error("Sabit kayıt sayısı değiştirilemez.");const ids=new Set<string>();value.forEach((item,i)=>{shape(item,reference[flexible?0:i],path+"."+i);if(item&&typeof item==="object"&&"id" in item){if(typeof item.id!=="string"||!/^[a-zA-Z0-9_-]{1,80}$/.test(item.id)||["constructor","prototype","__proto__"].includes(item.id)||ids.has(item.id))throw new Error("Kart kimliği geçersiz veya tekrarlanıyor.");ids.add(item.id);if(!flexible&&item.id!==reference[i].id)throw new Error("Sabit kimlikler değiştirilemez.");}});return;}
  if(!value||typeof value!=="object"||Array.isArray(value))throw new Error("Bölüm yapısı geçersiz.");const actual=value as Content,expected=reference as Content;if(Object.keys(actual).length!==Object.keys(expected).length)throw new Error("Sabit alanlar değiştirilemez.");for(const [key,item] of Object.entries(expected))shape(actual[key],item,path?path+"."+key:key);
 }
 if(page==="production" && section==="other_sections"){
  const cards=content.cards;
  if(!Array.isArray(cards))throw Error("Kart listesi geçersiz.");
  shape(content,{...reference,images:syncProductionImages(section,content).images},"");
  for(const card of cards as Content[])if(!["foundry","mold","design","park","test"].includes(String(card.target)))throw Error("Geçerli bir fabrika bölümü seçin.");
 }else shape(content,reference,"");
 if(page==="production" && content.videos)for(const url of Object.values(content.videos as Content))if(typeof url!=="string"||!validMediaUrl(url))throw Error("Geçerli bir video seçin.");
 if(page==="e-service"&&section==="service_form"){const form=content as unknown as EServiceContent["service_form"];for(const options of [form.request.options,form.network.options])if(!options.length||options.some(option=>!option.label.trim()))throw new Error("Her form sekmesinde en az bir dolu seçenek bulunmalıdır.");}
 if(page==="faq"){
  if(section==="categories")for(const item of content.categories as Content[])if(!String(item.title).trim())throw new Error("Kategori adı boş bırakılamaz.");
  if(section==="questions")for(const item of content.questions as Content[]){if(!String(item.title).trim())throw new Error("Soru başlığı boş bırakılamaz.");if(!(item.answers as string[]).length||(item.answers as string[]).some(answer=>!answer.trim()))throw new Error("En az bir dolu cevap maddesi gereklidir.");}
 }

 if(content.heading&&!String((content.heading as Content).title).trim())throw new Error("Başlık boş bırakılamaz.");
 function media(value:unknown){if(typeof value==="string"){if(!value||!validMediaUrl(value))throw new Error("Geçerli bir görsel seçin.");}else if(value&&typeof value==="object")Object.values(value).forEach(media);}
 if(content.images)media(content.images);
}

export function validateDigitalRelations(page:DigitalPage,sections:Record<string,Content>){
 if(isSolutionMode(page)){validateSolutionRelations(sections);return;}
 if(isProductMode(page)){validateProductRelations(sections);return;}
 if(isBlogMode(page)){validateBlogRelations(sections);return;}
 if(isNewsMode(page)){validateNewsRelations(sections);return;}
 if(page!=="faq")return;const categories=sections.categories.categories as Content[],ids=new Set(categories.map(item=>item.id));
 for(const question of sections.questions.questions as Content[])if(!ids.has(question.categoryId))throw new Error("“"+question.title+"” sorusu kayıtlı bir kategoriyle eşleştirilmeli. Kullanılan kategoriyi silmeden önce sorularını başka kategoriye taşıyın veya silin.");
}

export const readDigitalPage = cache(readDigitalPageUncached);
