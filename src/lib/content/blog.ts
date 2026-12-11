import defaults from "./blog-defaults.json";
import {validMediaUrl,type Content,type JsonValue,type Locale} from "./about-us";
export type BlogMode="blog"|"blog-detail"|"blog-records"|"blog-categories";
export const isBlogMode=(page:string):page is BlogMode=>["blog","blog-detail","blog-records","blog-categories"].includes(page);
export type BlogContent=typeof defaults.en;
export type BlogArticle=BlogContent["blog_articles"]["articles"][number];
export type BlogCategory=BlogContent["blog_categories"]["categories"][number];
export type BlogSection=BlogArticle["sections"][number];
export type BlogPhoto={id:string;src:string};
export type BlogAssets={cover:string;sections:Record<string,BlogPhoto[]>};
export const BLOG_DEFAULTS:Record<Locale,BlogContent>=defaults;
export const BLOG_PAGE_SIZE=10;
export const blogHref=(article:Pick<BlogArticle,"slug">)=>"/blog-detail?slug="+encodeURIComponent(article.slug);
export const blogHashtag=(value:string)=>"#"+value.trim().replace(/^#+/,"").replace(/\s+/g,"");
export function blogExcerpt(article:BlogArticle){return article.sections.flatMap(section=>section.blocks).find(block=>block.blockType==="paragraph"&&block.text.trim())?.text??"";}
export function orderedBlogs(articles:BlogArticle[]){return [...articles];}
export function relatedBlogs(articles:BlogArticle[],current:BlogArticle){return orderedBlogs(articles).filter(article=>article.id!==current.id&&article.categoryIds.some(id=>current.categoryIds.includes(id)));}
export function newBlogItem(path:string,categories:BlogCategory[]):Content{
 const id=crypto.randomUUID(),section=()=>({id:crypto.randomUUID(),title:"",blocks:[{id:crypto.randomUUID(),blockType:"paragraph",text:"",items:[]}]});
 if(path.includes(".media.images."))return {id,src:""};
 if(path.endsWith(".categories"))return {id,title:""};
 if(path.endsWith(".sections"))return section();
 if(path.endsWith(".blocks"))return {id,blockType:"paragraph",text:"",items:[]};
 if(path.endsWith(".items"))return {id,text:""};
 return {id,slug:"blog-"+id.slice(0,8),title:"",date:new Date().toISOString().slice(0,10),createdAt:"",categoryIds:categories[0]?[categories[0].id]:[],sections:[section()]};
}
export function syncBlogAssets(section:string,content:Content):Content{
 if(section!=="blog_articles"||!Array.isArray(content.articles))return content;const result=structuredClone(content),images=(content.images??{}) as Content;
 result.images=Object.fromEntries((content.articles as Content[]).map(article=>{const id=String(article.id),old=(images[id]??{}) as Content,oldSections=(old.sections??{}) as Content;return [id,{cover:old.cover??"/blog/news1.jpg",sections:Object.fromEntries((article.sections as Content[]).map(section=>[String(section.id),oldSections[String(section.id)]??[]]))}];}));return result;
}
export function validateBlogContent(section:string,input:unknown):asserts input is Content{
 const model=(defaults.en as unknown as Record<string,Content>)[section];if(!model||!input||typeof input!=="object"||Array.isArray(input)||JSON.stringify(input).length>1500000)throw Error("Blog bölüm yapısı geçersiz.");
 function shape(value:unknown,reference:JsonValue,path:string){
  if(typeof reference==="string"){if(typeof value!=="string"||value.length>16000)throw Error("Blog metin alanı geçersiz.");return;}
  if(Array.isArray(reference)){if(!Array.isArray(value)||value.length>100)throw Error("Liste en fazla 100 kayıt içerebilir.");const ids=new Set<string>();for(const item of value){shape(item,reference[0]??{id:"",text:""},path+".item");if(typeof item==="string")continue;const id=item?.id;if(typeof id!=="string"||!/^[a-zA-Z0-9_-]{1,80}$/.test(id)||["__proto__","prototype","constructor"].includes(id)||ids.has(id))throw Error("Kart kimlikleri benzersiz olmalıdır.");ids.add(id);}return;}
  if(!value||typeof value!=="object"||Array.isArray(value)||!reference||typeof reference!=="object"||Object.keys(value).sort().join()!==Object.keys(reference).sort().join())throw Error("Sabit blog alanları değiştirilemez.");for(const [key,item] of Object.entries(reference))shape((value as Content)[key],item,path?path+"."+key:key);
 }
 const content=input as Content;shape(Object.fromEntries(Object.entries(content).filter(([key])=>key!=="images")),Object.fromEntries(Object.entries(model).filter(([key])=>key!=="images")),"");
 if(section==="blog_categories")for(const category of content.categories as Content[])if(!String(category.title).trim()||!blogHashtag(String(category.title)).slice(1))throw Error("Kategori adı boş bırakılamaz.");
 if(section==="blog_articles"){
  const articles=content.articles as unknown as BlogArticle[],images=content.images as unknown as Record<string,BlogAssets>,slugs=new Set<string>();
  if(!images||Array.isArray(images)||Object.keys(images).sort().join()!==articles.map(article=>article.id).sort().join())throw Error("Blog kapakları kayıtlarla eşleşmeli.");
  for(const article of articles){
   if(!article.title.trim()||!article.sections.length||!article.categoryIds.length||new Set(article.categoryIds).size!==article.categoryIds.length)throw Error("Blog başlığı, en az bir kategori ve içerik bölümü gereklidir.");
   if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(article.slug)||article.slug.length>120||slugs.has(article.slug))throw Error("Blog slugı benzersiz olmalı; küçük Latin harfi, rakam ve tire kullanın.");slugs.add(article.slug);
   if(!/^\d{4}-\d{2}-\d{2}$/.test(article.date)||new Date(article.date).toISOString().slice(0,10)!==article.date||!article.createdAt||!Number.isFinite(Date.parse(article.createdAt)))throw Error("Blog tarihi geçersiz.");
   const assets=images[article.id];if(!assets||Object.keys(assets).sort().join()!=="cover,sections"||typeof assets.cover!=="string"||!assets.cover||!validMediaUrl(assets.cover)||!assets.sections||Object.keys(assets.sections).sort().join()!==article.sections.map(section=>section.id).sort().join())throw Error("Blog görselleri içerik bölümleriyle eşleşmeli.");
   for(const section of article.sections){if(!section.title.trim()||/[\r\n]/.test(section.title))throw Error("Bölüm başlığını tek alanda girin; elle satır kırmayın.");for(const block of section.blocks){if(!["paragraph","list"].includes(block.blockType))throw Error("İçerik türü geçersiz.");if(block.blockType==="paragraph"&&!block.text.trim()||block.blockType==="list"&&(!block.items.length||block.items.some(item=>!item.text.trim())))throw Error("Paragraf ve madde yazıları boş bırakılamaz.");}const photos=assets.sections[section.id];if(!Array.isArray(photos)||photos.length>100||!section.blocks.length&&!photos.length)throw Error("Her bölümde içerik veya görsel bulunmalı.");const seen=new Set();for(const photo of photos){if(!photo||Object.keys(photo).sort().join()!=="id,src"||typeof photo.id!=="string"||!/^[a-zA-Z0-9_-]{1,80}$/.test(photo.id)||seen.has(photo.id)||typeof photo.src!=="string"||!photo.src||!validMediaUrl(photo.src))throw Error("Bölüm görseli geçersiz.");seen.add(photo.id);}}
  }
 }
 if(section==="blog_hero"&&!String((content.heading as Content).title).trim())throw Error("Blog başlığı boş bırakılamaz.");
 if(section==="blog_general"&&Object.values(content).some(value=>typeof value!=="string"||!value.trim()))throw Error("Genel yazılar boş bırakılamaz.");
 if(section==="blog_common"&&!String((content.viewAll as Content).text).trim())throw Error("View All metni gereklidir.");
}
export function validateBlogRelations(sections:Record<string,Content>){const categories=sections.blog_categories.categories as Content[],ids=new Set(categories.map(category=>category.id)),names=new Set(categories.map(category=>blogHashtag(String(category.title))));if(names.size!==categories.length)throw Error("Kategori adları tekrarlanamaz.");for(const article of sections.blog_articles.articles as unknown as BlogArticle[])if(article.categoryIds.some(id=>!ids.has(id)))throw Error("“"+article.title+"” yazısında bu kategori kullanılıyor. Kategoriyi silmeden önce yazının kategori seçimini değiştirin.");}

/** Keep existing translations; a newly switched paragraph type starts with the author's text. */
export function seedBlankBlogParagraphs(source:Content,target:Content):Content{
 if(!Array.isArray(source.articles)||!Array.isArray(target.articles))return target;const result=structuredClone(target);
 for(const article of result.articles as unknown as BlogArticle[]){const peer=(source.articles as unknown as BlogArticle[]).find(item=>item.id===article.id);if(!peer)continue;for(const section of article.sections){const peerSection=peer.sections.find(item=>item.id===section.id);for(const block of section.blocks){const peerBlock=peerSection?.blocks.find(item=>item.id===block.id);if(block.blockType==="paragraph"&&!block.text.trim()&&peerBlock?.blockType==="paragraph"&&peerBlock.text.trim())block.text=peerBlock.text;}}}return result;
}
