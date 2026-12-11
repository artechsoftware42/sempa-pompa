import defaults from './home-defaults.json';
import {validMediaUrl,type Locale,type Content,type JsonValue} from './about-us';
export type HomeContent=Omit<typeof defaults.en,'home_products'|'home_factory'|'home_capabilities'|'home_news'>&{
 home_products:Omit<typeof defaults.en.home_products,'images'>&{images:Record<string,string>};
 home_factory:Omit<typeof defaults.en.home_factory,'videos'>&{videos:Record<string,string>};
 home_capabilities:Omit<typeof defaults.en.home_capabilities,'images'>&{images:Record<string,string>};
 home_news:Omit<typeof defaults.en.home_news,'images'|'selections'|'events'>&{newsLimit:number};
};
function homeDefault(locale:Locale):HomeContent{const copy=defaults[locale];return {...copy,home_news:{newsLimit:10,heading:copy.home_news.heading,viewAll:copy.home_news.viewAll,discoverText:copy.home_news.discoverText,eventsTitle:copy.home_news.eventsTitle}};}
export const HOME_DEFAULTS:Record<Locale,HomeContent>={en:homeDefault('en'),tr:homeDefault('tr'),es:homeDefault('es'),ru:homeDefault('ru')};
export const HOME_SECTIONS=[
 {key:'home_hero',title:'Giriş',description:'Dönüşümlü başlık, butonlar ve video. 3D objeler sabittir ve değiştirilemez.'},
 {key:'home_products',title:'Ürün Galerisi',description:'Sekiz sabit 3D eşleşmesinin metinleri, bağımsız kart açıklamaları ve görselleri.'},
 {key:'home_solutions',title:'Çözümler',description:'Bölüm yazıları ve ortak Solutions Map yönetimi.'},
 {key:'home_factory',title:'Üretim Tesisimiz',description:'Üç sabit istatistik kartı, butonlar ve tanıtım medyası.'},
 {key:'home_capabilities',title:'Kurumsal Yetkinlik Kartları',description:'Dört sabit kart, etiketler, açıklamalar ve fotoğraflar.'},
 {key:'global_presence',title:'Küresel Varlığımız',description:'Ortak Sempa Global bileşeni yönetimi.'},
 {key:'home_smart_pump',title:'Akıllı Pompa Seçim Asistanı',description:'Home sayfasına ait asistan yazıları, dört işlem kartı ve görseller.'},
 {key:'home_news',title:'Haberler ve Yaklaşan Etkinlikler',description:'Bölüm başlığı, açıklama ve buton yazıları. Belirlediğiniz sayıdaki son haberler ve yaklaşan etkinlikler Güncellemeler’den otomatik alınır.'},
 {key:'home_trust',title:'Referanslar ve Küresel Güven',description:'Bölüm yazıları ve eklenebilir, sıralanabilir referans görselleri.'},
 {key:'home_social',title:'Sosyal Medya ve Tasarım Galerisi',description:'Yazılar, bağlantı ve dokuz sabit galeri görseli.'},
 {key:'home_video',title:'Tanıtım Videosu',description:'Video başlığı, adı ve dosyası. Oynatıcı kontrolleri otomatik çalışır.'},
 {key:'home_newsletter',title:'E-posta Bülteni',description:'Ortak Newsletter yönetimine yönlendirme.'},
] as const;
/** Limits apply only to short labels in fixed animation/button slots. Flowing copy wraps. */
export function homeTextLimit(section:string,keys:string[]):number|undefined{
 const path=keys.filter(k=>!['en','tr','es','ru'].includes(k)).map(k=>/^\d+$/.test(k)?'0':k).join('.');
 if(section==='home_hero'){
  if(path==='title')return 36;
  if(path==='words.0.text')return 24;
  if(['hold.waitingText','hold.readyText'].includes(path))return 14;
  if(path==='hold.title')return 40;
 }
 if(section==='home_social'&&path==='button.text')return undefined;
 if(path.endsWith('button.text')||path==='buttons.0.text'||path==='viewAll.text'||path==='discoverText')return 40;
 if(section==='home_factory'&&path==='cards.0.value')return 12;
 if(path.endsWith('.tags.0.text'))return 80;
 return undefined;
}
export function homeList(section:string,keys:string[]){const path=keys.join('.');return section==='home_hero'&&path==='words'||section==='home_capabilities'&&/^cards\.0\.tags$/.test(path)||section==='home_trust'&&path==='images.logos';}
export function newHomeItem(path:string):Content{const id=crypto.randomUUID();return path.endsWith('.selections')?{id,newsId:''}:path.endsWith('.events')?{id,title:'Yeni etkinlik',date:new Date().toISOString().slice(0,10),href:'/news'}:path.endsWith('.logos')?{id,src:'/home/global-trust/iski.png'}:{id,text:'Yeni metin'};}
export function syncHomeMedia(_section:string,content:Content):Content{return content;}
export function validateHomeContent(section:string,input:unknown):asserts input is Content{
 const model=(HOME_DEFAULTS.en as unknown as Record<string,Content>)[section];if(!model||!input||typeof input!=='object'||Array.isArray(input)||JSON.stringify(input).length>1500000)throw Error('Home bölüm yapısı geçersiz.');
 function shape(v:JsonValue,r:JsonValue,path:string[]){if(typeof r==='number'){if(typeof v!=='number'||!Number.isInteger(v)||v<1||v>100)throw Error('Haber limiti 1 ile 100 arasında tam sayı olmalıdır.');return;}if(typeof r==='string'){if(typeof v!=='string'||v.length>16000)throw Error('Metin alanı geçersiz.');const limit=homeTextLimit(section,path);if(limit&&Array.from(v).length>limit)throw Error(`Bu kısa metin alanı en fazla ${limit} karakter olabilir.`);if(path.at(-1)==='href'&&(!v||!(/^(\/(?!\/)|https?:\/\/|mailto:|tel:|#)/i.test(v))))throw Error('Geçerli bir buton bağlantısı seçin.');return;}if(Array.isArray(r)){if(!Array.isArray(v)||v.length>100)throw Error('Liste en fazla 100 kayıt içerebilir.');const flexible=homeList(section,path),ids=new Set();if(!flexible&&v.length!==r.length)throw Error('Sabit kart sayısı değiştirilemez.');for(let i=0;i<v.length;i++){const item=v[i];if(!item||typeof item!=='object'||Array.isArray(item)||typeof item.id!=='string'||! /^[a-zA-Z0-9_-]{1,80}$/.test(item.id)||['__proto__','constructor','prototype'].includes(item.id)||ids.has(item.id))throw Error('Kart kimlikleri benzersiz olmalıdır.');ids.add(item.id);if(!flexible&&item.id!==(r[i] as Content).id)throw Error('Sabit kartların kimlikleri ve sıraları değiştirilemez.');shape(item,r[flexible?0:i],[...path,'0']);}return;}if(!v||typeof v!=='object'||Array.isArray(v))throw Error('Bölüm alanları geçersiz.');const keys=Object.keys(r as Content).filter(k=>!['images','videos'].includes(k));if(Object.keys(v).filter(k=>!['images','videos'].includes(k)).sort().join()!==keys.sort().join())throw Error('Sabit alanlar değiştirilemez; 3D model alanı eklenemez.');for(const key of keys)shape(v[key],(r as Content)[key],[...path,key]);}
 const c=input as Content;shape(c,model,[]);
 const media=(v:unknown)=>{if(typeof v==='string'){if(!v||!validMediaUrl(v)||/\.(glb|gltf)(?:[?#]|$)/i.test(v))throw Error('Geçerli görsel veya video seçin; 3D modeller sabittir.');}else if(v&&typeof v==='object')Object.values(v).forEach(media);else throw Error('Medya alanı geçersiz.');};
 for(const group of ['images','videos']){if(!model[group]){if(c[group])throw Error('Bilinmeyen medya alanı.');continue;}const actual=c[group];if(!actual||typeof actual!=='object'||Array.isArray(actual))throw Error('Medya alanları eksik.');const expected=Object.keys(model[group] as Content);if(Object.keys(actual).sort().join()!==expected.sort().join())throw Error('Medya alanları kayıtlarla eşleşmelidir.');if(section==='home_trust'&&group==='images'){const images=actual as Content;shape(images.logos,(model.images as Content).logos,['images','logos']);media(images.symbol);for(const logo of images.logos as Content[])media(logo.src);}else if(section==='home_social'&&group==='images'){shape((actual as Content).gallery,(model.images as Content).gallery,['images','gallery']);for(const image of (actual as Content).gallery as Content[])media(image.src);}else media(actual);}
 if(section==='home_hero'&&(!(c.words as Content[]).length||(c.words as Content[]).some(w=>!String(w.text).trim())))throw Error('En az bir dolu dönüşümlü kelime gereklidir.');

}
