import {canonicalPath,decodedPath,routeAtPath,type RoutingConfig} from './routing/config';
/** Media categories share a page; query strings and anchors are in-page state. */
export function startupPage(pathname:string,config:RoutingConfig,search=""){
 const match=routeAtPath(pathname,config),canonical=match?canonicalPath(match.page.id):decodedPath(pathname),page=canonical==='/media'||canonical.startsWith('/media/')?'/media':canonical;
 const slug=['/news-detail','/blog-detail','/product-detail','/solutions-detail'].includes(canonical)?new URLSearchParams(search).get('slug'):null;
 return {key:(match?.locale??'')+':'+page+(slug?':'+encodeURIComponent(slug):''),home:canonical==='/',canonical};
}
