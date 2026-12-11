export const STARTUP_SESSION_KEY = "sempa:startup-complete";
// Skip the introduction on document navigation within a tab, but replay it on reload.
export const STARTUP_SESSION_BOOT = `
try {
  const navigation = performance.getEntriesByType?.("navigation")[0];
  const reloading = navigation ? navigation.type === "reload" : performance.navigation?.type === 1;
  if (!reloading && sessionStorage.getItem("${STARTUP_SESSION_KEY}") === "true") {
    document.documentElement.dataset.startupReady = "true";
    document.documentElement.dataset.startupComplete = "true";
  }
} catch {}
`;
/** Run before hydration, before the browser can restore a previous document position. */
export const SCROLL_RESET_BOOT = `history.scrollRestoration='manual';if(!location.hash)window.scrollTo({top:0,left:0,behavior:'instant'});`;
export const STARTUP_HOME_DEADLINE=12000;
export const STARTUP_PAGE_DEADLINE=6000;
export function startupCanComplete({elapsed,waiting,home,heroReady,fontsReady,imagesReady}:{elapsed:number;waiting:boolean;home:boolean;heroReady:boolean;fontsReady:boolean;imagesReady:boolean}){
 if(elapsed>=(home?STARTUP_HOME_DEADLINE:STARTUP_PAGE_DEADLINE))return true;
 return !waiting&&elapsed>=450&&(fontsReady||elapsed>=2000)&&(imagesReady||elapsed>=3000)&&(!home||heroReady);
}
