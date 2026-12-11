import {PAGE_LIST,type Locale} from "@/lib/content/about-us";
import {LINK_PAGES} from "@/lib/content/link-targets";
export type RouteSection={id:string;title:string;anchors:Record<Locale,string>};
export type PageSeoOverride={title?:string;description?:string;ogTitle?:string;ogDescription?:string;index?:false};
export type RoutePage={id:string;title:string;paths:Record<Locale,string>;sections:RouteSection[];seo?:Partial<Record<Locale,PageSeoOverride>>};
export type RoutingConfig={version:1;pages:RoutePage[];aliases:{path:string;locale:Locale;pageId:string}[];anchorAliases:{value:string;locale:Locale;pageId:string;sectionId:string}[]};
export const ROUTE_LOCALES:Locale[]=["en","tr","es","ru"];
const paths:Record<string,[string,string,string]>={home:["/anasayfa","/inicio","/glavnaya"],"about-us":["/hakkimizda","/sobre-nosotros","/o-nas"],"all-products":["/tum-urunler","/todos-los-productos","/vse-produkty"],blog:["/yazilar","/articulos","/blog-ru"],"blog-detail":["/yazi","/articulo","/statya"],career:["/kariyer","/carreras","/karera"],contact:["/iletisim","/contacto","/kontakty"],"e-mission":["/e-misyon","/e-mision","/e-missiya"],"e-service":["/e-servis","/servicio-electronico","/elektronnyy-servis"],faq:["/sikca-sorulan-sorular","/preguntas-frecuentes","/voprosy-i-otvety"],foundry:["/dokumhane","/fundicion","/liteynoe-proizvodstvo"],global:["/kuresel","/presencia-global","/globalnoe-prisutstvie"],"green-pump":["/yesil-pompa","/bomba-verde","/zelenyy-nasos"],history:["/tarihce","/historia","/istoriya"],"im-pump-technology":["/im-pompa-teknolojisi","/tecnologia-im-pump","/tekhnologiya-im-pump"],media:["/medya","/medios","/multimedia"],news:["/haberler","/noticias","/novosti"],"news-detail":["/haber","/noticia","/novost"],"product-detail":["/urun-detayi","/detalle-producto","/produkt"],production:["/uretim","/produccion","/proizvodstvo"],"pump-series":["/pompa-serileri","/series-de-bombas","/serii-nasosov"],quality:["/kalite","/calidad","/kachestvo"],"solutions-category":["/cozumler","/soluciones","/resheniya"],"solutions-detail":["/cozum","/solucion","/reshenie"],sustainability:["/surdurulebilirlik","/sostenibilidad","/ustoychivoe-razvitie"]};
export const canonicalPath=(id:string)=>id==="home"?"/":"/"+id;
export function slugPart(value:string){return value.normalize("NFC").trim().toLowerCase().replace(/\s+/g,"-");}
export function normalizeRoutePath(value:string){const path=slugPart(value);return path==="/"?"/":"/"+path.replace(/^\/+|\/+$/g,"");}
export function normalizeAnchor(value:string){return slugPart(value.replace(/^#/,""));}
const trSlug=(value:string)=>slugPart(value.replaceAll("ı","i").replaceAll("İ","i").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replaceAll("&","ve").replace(/[^a-zA-Z0-9\s-]/g,""));
export function defaultRouting():RoutingConfig{
 const pages:RoutePage[]=PAGE_LIST.filter(([id])=>id!=="404").map(([id,title])=>({id,title,paths:id==="home"?{en:"/en",tr:"/tr",es:"/es",ru:"/ru"}:{en:"/en"+canonicalPath(id),tr:"/tr"+paths[id][0],es:"/es"+paths[id][1],ru:"/ru"+paths[id][2]},sections:(LINK_PAGES.find(page=>page.path===canonicalPath(id))?.sections??[]).map(section=>({id:section.id,title:section.title,anchors:{en:section.id,tr:trSlug(section.title),es:section.id,ru:section.id}}))}));
 const media=pages.find(page=>page.id==="media")!;for(const [id,title] of [["all-catalog","Kataloglar"],["video","Videolar"],["photo","Fotoğraf Albümleri"],["user-manuals","Kullanım Kılavuzları"],["documents-certification","Doküman ve Sertifikalar"],["pump-control-panel","Kontrol Paneli Kılavuzları"]])pages.push({id:"media/"+id,title:"media · "+title,paths:Object.fromEntries(ROUTE_LOCALES.map(locale=>[locale,media.paths[locale]+"/"+id])) as Record<Locale,string>,sections:[]});
 return {version:1,pages,aliases:[],anchorAliases:[]};
}
export function decodedPath(path:string){try{return decodeURIComponent(path).normalize("NFC").replace(/\/$/,"")||"/";}catch{return path;}}
export function routeAtPath(path:string,config:RoutingConfig){const value=decodedPath(path);for(const page of config.pages)for(const locale of ROUTE_LOCALES)if(page.paths[locale]===value)return {page,locale,alias:false};const old=config.aliases.find(alias=>alias.path===value);if(old){const page=config.pages.find(p=>p.id===old.pageId);if(page)return {page,locale:old.locale,alias:true};}const page=config.pages.find(p=>canonicalPath(p.id)===value);return page?{page,locale:"en" as Locale,alias:true}:undefined;}
export function canonicalPage(path:string,config:RoutingConfig){const value=decodedPath(path);return config.pages.find(page=>canonicalPath(page.id)===value)??routeAtPath(value,config)?.page;}
export function sectionForHash(page:RoutePage,hash:string,config:RoutingConfig){let value=hash.replace(/^#/,"");try{value=decodeURIComponent(value);}catch{}const section=page.sections.find(item=>item.id===value||Object.values(item.anchors).includes(value));if(section)return section;const old=config.anchorAliases.find(item=>item.pageId===page.id&&item.value===value);return old?page.sections.find(s=>s.id===old.sectionId):undefined;}
/** Stored content targets remain stable identities; public URLs are resolved at render/navigation time. */
export function publicHref(href:string,locale:Locale,config:RoutingConfig,currentPath="/",origin="https://sempa.invalid"):string{
 if(!href||/^(mailto:|tel:|data:|blob:)/i.test(href))return href;
 if(href.startsWith("#")){const page=canonicalPage(currentPath,config);const section=page&&sectionForHash(page,href,config);return section?"#"+section.anchors[locale]:href;}
 let url:URL;try{url=new URL(href,new URL(currentPath,origin));}catch{return href;}
 if(url.origin!==new URL(origin).origin||/^\/(admin|api|_next)(\/|$)/.test(url.pathname))return href;
 const page=canonicalPage(url.pathname,config);if(!page)return href;
 const requested=url.searchParams.get("lang");const language=ROUTE_LOCALES.includes(requested as Locale)?requested as Locale:locale;url.searchParams.delete("lang");
 const section=sectionForHash(page,url.hash,config),hash=section?"#"+section.anchors[language]:url.hash;
 return page.paths[language]+url.search+hash;
}
