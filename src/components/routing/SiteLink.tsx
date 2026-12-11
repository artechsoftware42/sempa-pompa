"use client";
import NextLink from "next/link";
import {forwardRef,type ComponentProps,type AnchorHTMLAttributes} from "react";
import {motion} from "framer-motion";
import {useSiteRouting} from "./RoutingProvider";
export default function SiteLink({href,prefetch=false,...props}:ComponentProps<typeof NextLink>){
 const routing=useSiteRouting();
 if(typeof href==="string")return <NextLink {...props} prefetch={prefetch} href={routing.href(href)}/>;
 // Preserve Next's object-form query arrays while resolving the page identity.
 const params=new URLSearchParams(typeof href.query==="string"?href.query:undefined);
 if(href.query&&typeof href.query==="object")for(const [key,value] of Object.entries(href.query))for(const item of Array.isArray(value)?value:[value])if(item!==undefined&&item!==null)params.append(key,String(item));
 const path=(href.pathname??routing.canonical)+(params.size?"?"+params.toString():href.search??"")+(href.hash?(href.hash.startsWith("#")?href.hash:"#"+href.hash):"");
 return <NextLink {...props} prefetch={prefetch} href={href.host||href.hostname||href.protocol?href:routing.href(path)}/>;
}
export const SiteAnchor=forwardRef<HTMLAnchorElement,AnchorHTMLAttributes<HTMLAnchorElement>>(function SiteAnchor({href,...props},ref){const routing=useSiteRouting();return <a {...props} ref={ref} href={href?routing.href(href):href}/>;});
export const SiteMotionAnchor=motion.create(SiteAnchor);
