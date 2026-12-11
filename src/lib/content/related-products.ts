import {validMediaUrl,type Content} from './about-us';
export type RelatedProductImage={id:string;src:string};
export const RELATED_PRODUCT_IMAGES:RelatedProductImage[]=Array.from({length:9},(_,index)=>({id:'related-pump-'+(index+1),src:'/product-detail/related/pump'+(index+1)+'.png'}));
export const RELATED_PRODUCTS_SECTIONS=[{key:'related_products',title:'Kaydırılan Görseller',description:'Ortak görselleri ekleyin, değiştirin, silin veya sürükleyerek sıralayın.'}] as const;
export const RELATED_PRODUCTS_DEFAULTS={en:{related_products:{images:RELATED_PRODUCT_IMAGES}},tr:{related_products:{images:RELATED_PRODUCT_IMAGES}},es:{related_products:{images:RELATED_PRODUCT_IMAGES}},ru:{related_products:{images:RELATED_PRODUCT_IMAGES}}};
export function validateRelatedProducts(section:string,input:unknown):asserts input is Content{
 if(section!=='related_products'||!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).join()!=='images')throw Error('Bu bileşende yalnızca görseller düzenlenebilir.');
 const images=(input as {images:unknown}).images;if(!Array.isArray(images)||images.length>100)throw Error('En fazla 100 görsel eklenebilir.');const ids=new Set();
 for(const image of images){if(!image||typeof image!=='object'||Object.keys(image).sort().join()!=='id,src'||typeof image.id!=='string'||!/^[a-zA-Z0-9_-]{1,80}$/.test(image.id)||['__proto__','constructor','prototype'].includes(image.id)||ids.has(image.id))throw Error('Görsel kimliği geçersiz veya tekrarlanıyor.');ids.add(image.id);if(typeof image.src!=='string'||!image.src||!validMediaUrl(image.src)||!(/\.(png|jpe?g|webp|gif|avif)(?:[?#]|$)/i.test(decodeURIComponent(image.src))))throw Error('Her kayıt için bir görsel seçin.');}
}
