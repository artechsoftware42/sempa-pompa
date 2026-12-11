"use client";
import {createContext,useContext,type ReactNode} from 'react';
import {RELATED_PRODUCT_IMAGES,type RelatedProductImage} from '@/lib/content/related-products';
const Context=createContext<readonly RelatedProductImage[]>(RELATED_PRODUCT_IMAGES);
export function RelatedProductsProvider({images,children}:{images:RelatedProductImage[];children:ReactNode}){return <Context.Provider value={images}>{children}</Context.Provider>;}
export const useRelatedProductImages=()=>useContext(Context);
