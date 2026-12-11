/** Run before hydration, before the browser can restore a previous document position. */
export const SCROLL_RESET_BOOT = `history.scrollRestoration='manual';if(!location.hash)window.scrollTo({top:0,left:0,behavior:'instant'});`;
export const STARTUP_HOME_DEADLINE=12000;
export const STARTUP_PAGE_DEADLINE=6000;
export function startupCanComplete({elapsed,waiting,home,heroReady,fontsReady,imagesReady}:{elapsed:number;waiting:boolean;home:boolean;heroReady:boolean;fontsReady:boolean;imagesReady:boolean}){
 if(elapsed>=(home?STARTUP_HOME_DEADLINE:STARTUP_PAGE_DEADLINE))return true;
 return !waiting&&elapsed>=450&&(fontsReady||elapsed>=2000)&&(imagesReady||elapsed>=3000)&&(!home||heroReady);
}
