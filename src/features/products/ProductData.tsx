"use client";
import {createContext,useContext,useMemo,type ReactNode} from 'react';
import {productTitle,productPhotos,type ProductContent,type ProductAssets} from '@/lib/content/products';
import type {Locale} from '@/lib/content/about-us';
const ProductContext=createContext<{value:ProductContent;locale:Locale}|null>(null);
export function ProductDataProvider({value,locale,children}:{value:ProductContent;locale:Locale;children:ReactNode}){return <ProductContext.Provider value={{value,locale}}>{children}</ProductContext.Provider>;}
export const useOptionalProductData=()=>useContext(ProductContext);
export function useProductData(){const context=useContext(ProductContext);if(!context)throw Error('ProductDataProvider is required');return context;}
export function useCatalogProducts(){const {value}=useProductData();return useMemo(()=>value.product_records.products.map(record=>{const assets=(value.product_records.images as Record<string,ProductAssets>)[record.id];return {...record,name:productTitle(record,value.product_series.series),series:value.product_series.series.find(item=>item.id===record.seriesId)?.title??'',applications:record.applicationIds,image:assets.photo1,photos:productPhotos(assets),drawing:assets.drawing,model:(value.product_records.models as Record<string,string>)[record.id]};}),[value]);}
