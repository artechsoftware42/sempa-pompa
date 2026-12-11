import {NextRequest,NextResponse} from "next/server";
import {defaultRouting} from "@/lib/routing/config";
import {isIndexHost} from "@/lib/server/seo-site";
import {routingRecord} from "@/lib/server/routing-store";
import {routeAtPath,canonicalPath,ROUTE_LOCALES} from "@/lib/routing/config";
import {LANGUAGE_COOKIE,type SiteLocale} from "@/lib/site-language";
export async function proxy(request:NextRequest){
 let config;
 try { config = (await routingRecord()).config; }
 catch {
  if (isIndexHost(request.headers.get("host"))) {
   return new NextResponse("Routing temporarily unavailable", { status: 503, headers: { "Retry-After": "60", "Cache-Control": "no-store" } });
  }
  config = defaultRouting();
 }
 const match=routeAtPath(request.nextUrl.pathname,config);if(!match){const locale=request.nextUrl.pathname.split("/")[1] as SiteLocale;const headers=new Headers(request.headers);headers.delete("x-sempa-page");headers.set("x-sempa-public-path",request.nextUrl.pathname);if(ROUTE_LOCALES.includes(locale)){headers.set("x-sempa-locale",locale);const response=NextResponse.next({request:{headers}});response.cookies.set(LANGUAGE_COOKIE,locale,{path:"/",maxAge:31536000,sameSite:"lax"});return response;}headers.delete("x-sempa-locale");return NextResponse.next({request:{headers}});}
 const explicitLocale=ROUTE_LOCALES.includes(request.nextUrl.pathname.split("/")[1] as SiteLocale);
 const requested=explicitLocale?undefined:request.nextUrl.searchParams.get("lang")??(request.nextUrl.pathname==="/"?request.cookies.get(LANGUAGE_COOKIE)?.value:undefined),locale=ROUTE_LOCALES.includes(requested as SiteLocale)?requested as SiteLocale:match.locale;
 const destination=request.nextUrl.clone();destination.pathname=match.page.paths[locale];destination.searchParams.delete("lang");
 if(request.nextUrl.pathname!==destination.pathname||request.nextUrl.searchParams.has("lang"))return NextResponse.redirect(destination,request.nextUrl.pathname==="/" ? 307 : 308);
 const headers=new Headers(request.headers);headers.set("x-sempa-page",match.page.id);headers.set("x-sempa-locale",locale);headers.set("x-sempa-public-path",request.nextUrl.pathname);
 const cookie=(request.headers.get("cookie")??"").split(";").map(item=>item.trim()).filter(item=>item&&!item.startsWith(LANGUAGE_COOKIE+"="));cookie.push(LANGUAGE_COOKIE+"="+locale);headers.set("cookie",cookie.join("; "));
 const internal=request.nextUrl.clone();internal.pathname=canonicalPath(match.page.id);const response=NextResponse.rewrite(internal,{request:{headers}});response.headers.set("Cache-Control","private, no-store");response.cookies.set(LANGUAGE_COOKIE,locale,{path:"/",maxAge:31536000,sameSite:"lax",secure:request.nextUrl.protocol==="https:"});return response;
}
export const config={matcher:["/((?!api(?:/|$)|admin(?:/|$)|_next(?:/|$)|.*\\.[^/]+$).*)"]};
