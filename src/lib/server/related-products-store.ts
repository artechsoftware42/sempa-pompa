import 'server-only';
import {cache} from 'react';
import {RELATED_PRODUCT_IMAGES,validateRelatedProducts,type RelatedProductImage} from '@/lib/content/related-products';
import {readDigitalPage} from './digital-page-store';
export const readRelatedProductImages=cache(async():Promise<RelatedProductImage[]>=>{try{const rows=await readDigitalPage('related-products','en'),content=rows[0]?.content;validateRelatedProducts('related_products',content);return content.images as RelatedProductImage[];}catch{console.error('Related Products images unavailable; using defaults.');return RELATED_PRODUCT_IMAGES;}});
