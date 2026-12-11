import 'server-only';
import {cache} from 'react';
import {PRODUCT_DEFAULTS,type ProductContent} from '@/lib/content/products';
import type {Locale} from '@/lib/content/about-us';
import {readDigitalPage,digitalConfig} from './digital-page-store';
export const readProductContent=cache(async(locale:Locale):Promise<ProductContent>=>{try{const rows=await readDigitalPage('all-products',locale);if(rows.length!==digitalConfig('all-products').sections.length)throw Error('Incomplete product data');return Object.fromEntries(rows.map(row=>[row.section,row.content])) as ProductContent;}catch{console.error('Product content unavailable; using defaults.');return PRODUCT_DEFAULTS[locale];}});

import {d1} from './about-store';
export const readProductViews=cache(async(productId:string)=>{try{return Number((await d1({sql:"SELECT total AS content FROM product_views WHERE product_id=?",params:[productId]}))[0].results[0]?.content??0);}catch{return 0;}});
