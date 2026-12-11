import defaults from "./news-defaults.json";
import {validMediaUrl,type Content,type JsonValue,type Locale} from "./about-us";
export type NewsMode="news"|"news-detail"|"news-records"|"news-categories";
export const isNewsMode=(page:string):page is NewsMode=>["news","news-detail","news-records","news-categories"].includes(page);
export type NewsContent=typeof defaults.en;
export type NewsAssets={color:string;grayscale:string;album:string};
export type NewsArticle=NewsContent["news_articles"]["articles"][number];
export type NewsCategory=NewsContent["news_categories"]["categories"][number];
export const NEWS_DEFAULTS:Record<Locale,NewsContent>=defaults;
export function newsParagraphs(body:string){return body.replace(/<\/?p[^>]*>/gi,"\n\n").replace(/<br\s*\/?\s*>/gi,"\n").replace(/<[^>]*>/g,"").split(/\n\s*\n/).map(text=>text.trim()).filter(Boolean);}
export const newsHref=(article:Pick<NewsArticle,"slug">)=>"/news-detail?slug="+encodeURIComponent(article.slug);
export function orderedNews(articles:NewsArticle[]){return [...articles].sort((a,b)=>b.createdAt.localeCompare(a.createdAt)||b.id.localeCompare(a.id));}
export function relatedNewsFor(articles:NewsArticle[],article:NewsArticle){return orderedNews(articles).filter(item=>item.id!==article.id&&item.categoryId===article.categoryId).slice(0,3);}
export function dateLabel(value:string,locale:Locale,long=false){if(!value)return "";const date=new Date(value+"T12:00:00Z");if(Number.isNaN(date.getTime()))return value;return new Intl.DateTimeFormat({en:"en-GB",tr:"tr-TR",es:"es-ES",ru:"ru-RU"}[locale],long?{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}:{day:"2-digit",month:"2-digit",year:"numeric",timeZone:"UTC"}).format(date);}
export function newNewsItem(path:string,categories:NewsCategory[]):Content{
 const id=crypto.randomUUID();if(path.endsWith(".filters"))return {id,title:""};if(path.endsWith(".categories"))return {id,title:"",filters:[]};
 const article=structuredClone(defaults.en.news_articles.articles[0]);return {...article,id,slug:"news-"+id.slice(0,8),createdAt:"",date:new Date().toISOString().slice(0,10),title:"",categoryId:categories[0]?.id??"",filterId:categories[0]?.filters[0]?.id??"",introduction:{title:"",description:""},album:{title:"",description:"",updatedDate:new Date().toISOString().slice(0,10)},body:"",caption:"",slogan:""};
}
export function syncNewsMedia(section:string,content:Content):Content{
 if(section!=="news_articles"||!Array.isArray(content.articles))return content;const result=structuredClone(content),old=(content.images??{}) as Content,model=defaults.en.news_articles.images["ifat-saudi-arabia"];
 result.images=Object.fromEntries((content.articles as Content[]).map(item=>[String(item.id),old[String(item.id)]??structuredClone(model)]));return result;
}
export function validateNewsContent(section:string,input:unknown):asserts input is Content{
 const model=(defaults.en as unknown as Record<string,Content>)[section];if(!model||!input||typeof input!=="object"||Array.isArray(input)||JSON.stringify(input).length>1500000)throw Error("Haber bölüm yapısı geçersiz.");
 function shape(value:unknown,reference:JsonValue,path:string){
  if(typeof reference==="string"){if(typeof value!=="string"||value.length>16000)throw Error("Metin alanı geçersiz.");return;}
  if(Array.isArray(reference)){if(!Array.isArray(value)||value.length>(path.endsWith("filters")?3:100))throw Error(path.endsWith("filters")?"Bir kategori en fazla üç filtre içerebilir.":"Liste en fazla 100 kayıt içerebilir.");const ids=new Set<string>();for(const item of value){shape(item,reference[0]??{id:"",title:""},path+".item");if(!item||typeof item.id!=="string"||!/^[a-zA-Z0-9_-]{1,80}$/.test(item.id)||["__proto__","prototype","constructor"].includes(item.id)||ids.has(item.id))throw Error("Kayıt kimlikleri benzersiz olmalı.");ids.add(item.id);}return;}
  if(!value||typeof value!=="object"||Array.isArray(value)||!reference||typeof reference!=="object"||Object.keys(value).sort().join()!==Object.keys(reference).sort().join())throw Error("Sabit haber alanları değiştirilemez.");for(const [key,item] of Object.entries(reference))shape((value as Content)[key],item,path?path+"."+key:key);
 }
 const content=input as Content;shape(Object.fromEntries(Object.entries(content).filter(([key])=>key!=="images")),Object.fromEntries(Object.entries(model).filter(([key])=>key!=="images")),"");
 if(section==="news_categories")for(const category of (content.categories as unknown as NewsCategory[])){if(!category.title.trim()||category.filters.some(filter=>!filter.title.trim()))throw Error("Kategori ve filtre adları boş bırakılamaz.");}
 if(section==="news_articles"){
  const articles=content.articles as unknown as NewsArticle[],images=content.images as Content,slugs=new Set<string>();
  if(!images||Array.isArray(images)||Object.keys(images).sort().join()!==articles.map(item=>item.id).sort().join())throw Error("Haber görselleri kayıtlarla eşleşmeli.");
  for(const item of articles){if(!item.title.trim()||!item.introduction.title.trim()||!item.introduction.description.trim()||!newsParagraphs(item.body).length)throw Error("Haber başlığı, giriş yazıları ve haber içeriği zorunludur.");if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug)||item.slug.length>120||slugs.has(item.slug))throw Error("Haber bağlantısı benzersiz olmalı; küçük Latin harfi, rakam ve tire kullanın.");slugs.add(item.slug);for(const value of [item.date,item.album.updatedDate])if(!/^\d{4}-\d{2}-\d{2}$/.test(value)||new Date(value).toISOString().slice(0,10)!==value)throw Error("Geçerli bir tarih seçin.");if(!item.createdAt||!Number.isFinite(Date.parse(item.createdAt)))throw Error("Sistem yüklenme tarihi bulunamadı.");const asset=images[item.id] as Content;if(!asset||Object.keys(asset).sort().join()!=="album,color,grayscale"||Object.values(asset).some(value=>typeof value!=="string"||!value||!validMediaUrl(value)))throw Error("Renkli, renksiz ve albüm görsellerini seçin.");}
 }
 if(section==="news_general"&&!String(content.updateLabel).trim())throw Error("Son Güncelleme yazısı boş bırakılamaz.");
 if(section==="news_buttons"&&(!String((content.view as Content).text).trim()||typeof (content.view as Content).icon!=="string"||!validMediaUrl(String((content.view as Content).icon))))throw Error("View metni ve ikonu gereklidir.");
 if(section==="news_common"&&!String((content.viewAll as Content).text).trim())throw Error("View All metni boş bırakılamaz.");
 if((section==="news_hero"||section==="news_related")&&!String((content.heading as Content).title).trim())throw Error("Başlık boş bırakılamaz.");
}
export function validateNewsRelations(sections:Record<string,Content>){
 const categories=sections.news_categories.categories as unknown as NewsCategory[];
 for(const article of sections.news_articles.articles as unknown as NewsArticle[]){const category=categories.find(item=>item.id===article.categoryId);if(!category)throw Error("“"+article.title+"” haberinin kategorisi kullanılıyor. Önce haberi başka bir kategoriye taşıyın.");if(category.filters.length?!category.filters.some(filter=>filter.id===article.filterId):Boolean(article.filterId))throw Error("“"+article.title+"” haberinin kategori filtresi geçersiz. Haberdeki seçimi güncellemeden kullanılan filtreyi silemezsiniz.");}
}
