import {validMediaUrl, type Content, type Locale} from "./about-us";

const notFoundCopy = {
  en: {oops: "Oops!", title: "Page not found", description: "The page you are looking for could not be found. You will return to the homepage in 10 seconds.", home: "Back to home", brands: "Sempa brands"},
  tr: {oops: "Eyvah!", title: "Sayfa bulunamadı", description: "Aradığınız sayfa bulunamadı. 10 saniye içinde ana sayfaya yönlendirileceksiniz.", home: "Ana sayfaya dön", brands: "Sempa markaları"},
  es: {oops: "¡Vaya!", title: "Página no encontrada", description: "No hemos encontrado la página que buscas. Volverás al inicio en 10 segundos.", home: "Volver al inicio", brands: "Marcas de Sempa"},
  ru: {oops: "Упс!", title: "Страница не найдена", description: "Запрашиваемая страница не найдена. Через 10 секунд вы вернётесь на главную страницу.", home: "На главную", brands: "Бренды Sempa"},
} as const;
export type NotFoundContent = {error_page: {
 oops:string; title:string; description:string; button:{text:string;href:string}; brandsLabel:string;
 images:{sempa:string;imPump:string;greenPump:string}; videos:{desktop:string;mobile:string};
}};
export const NOT_FOUND_DEFAULTS=Object.fromEntries(Object.entries(notFoundCopy).map(([locale,copy])=>[locale,{error_page:{
 oops:copy.oops,title:copy.title,description:copy.description,button:{text:copy.home,href:"/"},brandsLabel:copy.brands,
 images:{sempa:"/404/sempa-logo.png",imPump:"/404/im-pump-technology.png",greenPump:"/404/green-sempa.png"},
 videos:{desktop:"/404/404.mp4",mobile:"/404/404-mobile-cropped.mp4"},
}}])) as Record<Locale,NotFoundContent>;
export function validateNotFound(section:string,input:unknown):asserts input is Content {
 if(section!=="error_page"||!input||typeof input!=="object"||Array.isArray(input)||JSON.stringify(input).length>60000)throw Error("404 içerik yapısı geçersiz.");
 function shape(value:unknown,model:unknown){
  if(typeof model==="string"){if(typeof value!=="string"||!value.trim()||value.length>16000)throw Error("404 metinleri boş bırakılamaz.");return;}
  if(!value||typeof value!=="object"||Array.isArray(value)||!model||typeof model!=="object"||Object.keys(value).sort().join()!==Object.keys(model).sort().join())throw Error("404 sabit alanları değiştirilemez.");
  for(const [key,item]of Object.entries(model))shape((value as Content)[key],item);
 }
 shape(input,NOT_FOUND_DEFAULTS.en.error_page);
 const c=input as unknown as NotFoundContent["error_page"];
 if(!(c.button.href.startsWith("/")&&!c.button.href.startsWith("//"))&&!/^https?:\/\//i.test(c.button.href))throw Error("Geçerli bir sayfa bağlantısı seçin.");
 for(const url of [...Object.values(c.images),...Object.values(c.videos)])if(!validMediaUrl(url))throw Error("Kütüphaneden geçerli bir medya seçin.");
 if(Object.values(c.videos).some(url=>!/\.(mp4|webm|mov)(?:[?#]|$)/i.test(url)))throw Error("Video alanlarında bir video dosyası seçin.");
}
