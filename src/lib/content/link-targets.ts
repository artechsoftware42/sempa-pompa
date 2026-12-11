import {PAGE_LIST} from "./about-us";
export type LinkSection={id:string;title:string};
export type LinkPage={path:string;title:string;sections:LinkSection[]};
// Only stable public anchors belong here; form controls and collapsible panels are excluded.
const sections:Record<string,[string,string][]>= {
 "all-products":[["catalog-title","Ürün Kataloğu"]],
 "solutions-category":[["solution-special-area","Özel Alanlar"],["solution-infrastructure","Altyapı ve Üstyapı"],["solution-wastewater","Atık Su Yönetimi"],["solution-agriculture","Tarım"]],
 home:[["products","Ürün Galerisi"],["factory","Fabrika ve Üretim"],["solutions","Çözümler"],["stack-cards","Üretim Alanları"],["social-media","Sosyal Medya ve Tasarım Galerisi"],["smart-pump","Akıllı Pompa Seçimi"],["global-trust","Referanslar ve Küresel Güven"],["home-news","Haberler ve Duyurular"]],
 "about-us":[["about-hero-title","Giriş"],["our-story","Hikâyemiz"],["global-reach","Küresel Varlığımız"]],
 "product-detail":[["product-heading","Giriş"],["product-features-title","Teknik Özellikler"],["pump-design-title","Pompa Tasarım Özellikleri"],["product-applications","Kullanım Alanları ve İletişim"],["sectional-title","Kesit Çizimleri"],["folders-title","Dosyalar"]],
 "blog-detail":[["table-of-contents","İçindekiler"],["related-articles","İlgili Yazılar"]],
 blog:[["blog-articles","Makaleler"]],career:[["career-heading","Giriş"],["career-vacancies","Açık Pozisyonlar"],["career-application","Başvuru Formu"]],
 contact:[["contact-title","Giriş"],["contact-logistics-title","Ulaşım Rehberi"],["contact-headquarters-title","Ofisler"],["contact-sales-title","Satış Ekibi"],["contact-write-title","İletişim Formu"]],
 "e-mission":[["emission-title","Giriş"]],"e-service":[["service-page-heading","Giriş"],["service-form-panel","Servis ve İş Ortaklığı Formları"]],
 foundry:[["foundry-hero-title","Giriş"],["foundry-analytics","Mühendislik ve İşlem Analizleri"]],
 global:[["international-case-studies-title","Uluslararası Projeler"],["global-partnership","Küresel İş Ortaklığı ve Lojistik"],["strategic-export-corridors","Stratejik İhracat Güzergâhları"],["global-partnership-desk","İhracat ve Distribütörlük Formu"]],
 "green-pump":[["green-pump-title","Giriş"],["carbon-footprint-title","Karbon Ayak İzi"],["sustainable-manufacturing-title","Sürdürülebilir Üretim"],["lasting-products-title","Uzun Ömürlü Ürünler"],["green-approach-title","Yeşil Pompa Yaklaşımı"]],
 history:[["history-snow-title","Tarihçe"]],"im-pump-technology":[["im-pump-heading","Giriş"],["engineering-philosophy-title","Mühendislik Kimliği"],["engineering-promises-title","Temel Yetkinlikler"],["standards-title","Uluslararası Standartlar"],["engineering-lifecycle-title","Üretim Süreçleri"]],
 "news-detail":[["news-title","Haber Başlığı"],["related-title","İlgili Haberler"]],
 news:[["latest-news-title","Son Haberler"]],production:[["production-factory","Fabrika"],["production-engineering-title","Mühendislik Süreçleri"],["production-other-title","Diğer Bölümler"]],
 "pump-series":[["pump-series-title","Pompa Serileri"]],quality:[["quality-title","Giriş"],["quality-certificates-title","Sertifikalar"],["quality-inspection-title","Kalite Kontrol Süreçleri"],["quality-policy","Kalite Politikaları"]],
 sustainability:[["sustainability-title","Giriş"],["sustainable-factory","Sürdürülebilir Fabrika"],["esg-title","Çevresel, Sosyal ve Kurumsal Yönetim"],["governance-title","Kurumsal Yönetim"]]
};
const detailPages=new Set(["solutions-detail"]);
export const LINK_PAGES:LinkPage[]=PAGE_LIST.filter(([slug])=>slug!=="404"&&!detailPages.has(slug)).map(([slug,title])=>({path:slug==="home"?"/":"/"+slug,title,sections:(sections[slug]??[]).map(([id,title])=>({id,title}))}));
export function readLinkTarget(value:string,currentPage:string){
 const path=currentPage==="home"||currentPage==="sempa-global"?"/":"/"+currentPage;
 if(!value.startsWith("#")&&(!value.startsWith("/")||value.startsWith("//")))return undefined;
 try{const url=new URL(value,"https://sempa.invalid"+path),page=LINK_PAGES.find(item=>item.path===url.pathname);if(!page)return undefined;const id=decodeURIComponent(url.hash.slice(1));return {page,section:page.sections.find(item=>item.id===id),hash:id};}catch{return undefined;}
}
export function buildLinkTarget(page:LinkPage,section?:LinkSection){return page.path+(section?"#"+section.id:"");}
