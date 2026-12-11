import defaults from './products-defaults.json';
import {validMediaUrl,type Content,type JsonValue,type Locale} from './about-us';
export type ProductContent=typeof defaults.en;
export type CatalogProduct=ProductContent['product_records']['products'][number];
export type ProductSeries=ProductContent['product_series']['series'][number];
export type ProductApplication=ProductContent['product_applications']['applications'][number];
export type ProductAssets={photo1:string;photo2:string;photo3:string;photo4:string;photo5:string;photo6:string;photo7:string;drawing:string};
export type ProductMode='all-products'|'product-detail'|'pump-series'|'product-records'|'product-series'|'product-applications';
export const isProductMode=(mode:string):mode is ProductMode=>['all-products','product-detail','pump-series','product-records','product-series','product-applications'].includes(mode);
export const PRODUCT_DEFAULTS:Record<Locale,ProductContent>=defaults;
export const productTitle=(product:CatalogProduct,series:ProductSeries[])=>[product.name,series.find(item=>item.id===product.seriesId)?.title].filter(Boolean).join(' ');
export const productPhotos=(assets:ProductAssets)=>[assets.photo1,assets.photo2,assets.photo3,assets.photo4,assets.photo5,assets.photo6,assets.photo7];
export const catalogProductHref=(product:CatalogProduct)=>'/product-detail?slug='+encodeURIComponent(product.slug);
export function newProductItem(path:string,series:ProductSeries[]):Content{
 const id=crypto.randomUUID();
 if(path.endsWith('.features'))return {id,label:'',eu:'',us:''};
 if(path.endsWith('.designFeatures'))return {id,text:''};
 if(path.endsWith('.folders'))return {id,label:''};
 if(path.endsWith('.series'))return {id,title:'',description:'',modelNames:''};
 if(path.endsWith('.applications'))return {id,title:''};
 const model=structuredClone(defaults.en.product_records.products[0]);
 return {...model,id,slug:'product-'+id.slice(0,8),name:'',seriesId:series[0]?.id??'',applicationIds:[],description:'',designFeatures:[{id:crypto.randomUUID(),text:''}]};
}
export function syncProductAssets(section:string,input:Content):Content{
 const result=structuredClone(input),old=(input.images??{}) as Content,models=(input.models??{}) as Content;
 const items=(section==='product_records'?input.products:section==='product_series'?input.series:section==='product_applications'?input.applications:section==='product_folders'?input.folders:null) as Content[]|null;
 if(!items)return input;
 result.images=Object.fromEntries(items.map(item=>[String(item.id),old[String(item.id)]??(section==='product_records'?Object.fromEntries([...Array.from({length:7},(_,i)=>['photo'+(i+1),'/product-detail/pump2.png']),['drawing','/product-detail/sectional-drawing.png']]):section==='product_series'?{normal:'/pump-series/end-suction.webp',dark:'/pump-series/end-suction-dark.webp'}:section==='product_applications'?{icon:'/product-detail/icon1.mp4',background:'/product-detail/applications/power plants.mp4'}:'')]));
 if(section==='product_folders')result.files=Object.fromEntries(items.map(item=>[String(item.id),(input.files as Content)?.[String(item.id)]??'']));
 if(section==='product_records')result.models=Object.fromEntries(items.map(item=>[String(item.id),models[String(item.id)]??'/product-detail/ARS-UF.glb']));
 return result;
}
export function validateProductContent(section:string,input:unknown):asserts input is Content{
 const reference=(defaults.en as unknown as Record<string,Content>)[section];
 if(!reference||!input||typeof input!=='object'||Array.isArray(input)||JSON.stringify(input).length>1500000)throw Error('Ürün bölüm yapısı geçersiz.');
 const content=input as Content;
 function shape(value:unknown,model:JsonValue,path:string){
  if(typeof model==='string'){if(typeof value!=='string'||value.length>16000)throw Error('Metin alanı geçersiz.');return;}
  if(Array.isArray(model)){if(!Array.isArray(value)||value.length>200)throw Error('Liste en fazla 200 kayıt içerebilir.');const fixed=section==='product_features'&&path==='features';if(fixed&&value.length!==model.length)throw Error('Beş özellik alanı sabittir.');const ids=new Set();value.forEach((item,i)=>{shape(item,model[fixed?i:0],path+'.item');if(typeof item==='string')return;if(!item||typeof item.id!=='string'||!/^[a-zA-Z0-9_-]{1,80}$/.test(item.id)||['__proto__','prototype','constructor'].includes(item.id)||ids.has(item.id))throw Error('Kart kimliği geçersiz veya tekrarlanıyor.');if(fixed&&item.id!==(model[i] as Content).id)throw Error('Özellik kimlikleri sabittir.');ids.add(item.id);});return;}
  if(!value||typeof value!=='object'||Array.isArray(value)||!model||typeof model!=='object'||Object.keys(value).sort().join()!==Object.keys(model).sort().join())throw Error('Sabit ürün alanları değiştirilemez.');
  for(const [key,item] of Object.entries(model))shape((value as Content)[key],item,path?path+'.'+key:key);
 }
 const omit=(value:Content)=>Object.fromEntries(Object.entries(value).filter(([key])=>!['images','models','files'].includes(key)));
 shape(omit(content),omit(reference),'');
 const list=(section==='product_records'?content.products:section==='product_series'?content.series:section==='product_applications'?content.applications:section==='product_folders'?content.folders:null) as Content[]|null;
 if(list){const images=content.images as Content;if(!images||Object.keys(images).sort().join()!==list.map(item=>item.id).sort().join())throw Error('Görseller kart kimlikleriyle eşleşmelidir.');for(const item of list){const asset=images[String(item.id)];if(section==='product_folders'){if(typeof asset!=='string'||asset&&!validMediaUrl(asset))throw Error('Dosya görseli geçersiz.');}else{const keys=section==='product_records'?['drawing',...Array.from({length:7},(_,i)=>'photo'+(i+1))].sort():section==='product_series'?['dark','normal']:['background','icon'];if(!asset||typeof asset!=='object'||Array.isArray(asset)||Object.keys(asset).sort().join()!==keys.join()||Object.values(asset).some(value=>typeof value!=='string'||!value||!validMediaUrl(value)))throw Error('Görsel alanları sabittir; geçerli dosya seçin.');}if(!String(item.name??item.title??item.label).trim())throw Error('Kart adı boş bırakılamaz.');}}
 if(section==='product_folders'){const files=content.files as Content;if(!files||Object.keys(files).sort().join()!==list!.map(item=>item.id).sort().join()||Object.values(files).some(file=>typeof file!=='string'||file&&!validMediaUrl(file)))throw Error('Dosyalar kart kimlikleriyle eşleşmeli ve geçerli olmalıdır.');}
 if(section==='product_hero'&&(typeof content.viewedTemplate!=='string'||!content.viewedTemplate.includes('{number}')))throw Error('Görüntülenme metni {number} içermelidir.');
 if(section==='product_records'){
  const products=content.products as unknown as CatalogProduct[],models=content.models as Content,slugs=new Set();if(!models||Object.keys(models).sort().join()!==products.map(item=>item.id).sort().join())throw Error('3D modeller ürünlerle eşleşmelidir.');
  for(const product of products){if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(product.slug)||product.slug.length>120||slugs.has(product.slug))throw Error('Ürün slugı benzersiz olmalı; küçük Latin harfi, rakam ve tire kullanın.');slugs.add(product.slug);if(new Set(product.applicationIds).size!==product.applicationIds.length)throw Error('Kullanım alanları tekrarlanamaz.');if(product.features.some(row=>!row.label.trim()))throw Error('Her teknik özellik için bir özellik adı yazın.');if(product.designFeatures.some(item=>!item.text.trim()))throw Error('Tasarım maddesi boş bırakılamaz.');const model=models[product.id];if(typeof model!=='string'||!validMediaUrl(model)||!(/\.glb(?:\?|$)/i.test(model)||model.startsWith('/api/media/r2/')&&/\.glb(?:\?|$)/i.test(decodeURIComponent(model))))throw Error('Ürün için GLB 3D model seçin.');}
 }
 if(content.heading&&!String((content.heading as Content).title).trim())throw Error('Başlık boş bırakılamaz.');
 function media(value:JsonValue){if(typeof value==='string'){if(value&&!validMediaUrl(value))throw Error('Medya bağlantısı geçersiz.');}else if(value&&typeof value==='object')Object.values(value).forEach(media);}
 if(!list&&content.images)media(content.images);if(content.videos)media(content.videos);
 function links(value:JsonValue){if(value&&typeof value==='object')for(const [key,item] of Object.entries(value)){if(key==='href'&&(typeof item!=='string'||!item||!validMediaUrl(item)))throw Error('Geçerli hedef bağlantısı seçin.');else if(item&&typeof item==='object')links(item);}}
 links(content);
}
export function validateProductRelations(sections:Record<string,Content>){
 const series=sections.product_series.series as Content[],applications=sections.product_applications.applications as Content[],seriesIds=new Set(series.map(item=>item.id)),applicationIds=new Set(applications.map(item=>item.id));
 for(const product of sections.product_records.products as unknown as CatalogProduct[]){if(!seriesIds.has(product.seriesId))throw Error('“'+product.name+'” ürününde bu seri kullanılıyor. Silmeden önce ürünün seri seçimini değiştirin.');if(product.applicationIds.some(id=>!applicationIds.has(id)))throw Error('“'+product.name+'” ürününde bu kullanım alanı kullanılıyor. Silmeden önce ürünün kullanım alanlarını değiştirin.');}
}

/** Paint each band on its own row, so wrapping and list edits cannot shift its boundary. */
export function productSpecRowBackground(index:number):string{
 const left=['#e2ecfd','#d3e3fa','#cadcfb','#c7dafb','#d3e3fa'];
 const right=['#cce1fb','#c0d9fb','#b7d3fb','#b5d1fa','#c0d9fb'];
 const band=index%left.length;
 return `linear-gradient(90deg,${left[band]},${right[band]})`;
}
