import {HOME_SECTIONS} from './home';
export const LOCALES = ["tr", "en", "es", "ru"] as const;
export type Locale = typeof LOCALES[number];
export const SECTIONS = [
  { key: "hero", title: "Giriş", description: "İlk izlenim, yetkinlikler ve tanıtım kartları" },
  { key: "about", title: "Hakkımızda", description: "Hikâyemiz, göstergeler ve fotoğraf galerisi" },
  { key: "global_presence", title: "Küresel Varlığımız", description: "Sempa Global ortak bileşen bağlantısı" },
  { key: "sempa_at_a_glance", title: "Bir Bakışta Sempa", description: "Üretim, ekip ve ihracat göstergeleri" },
  { key: "strategic_direction", title: "Stratejik Yönelim", description: "Misyonumuz ve vizyonumuz" },
  { key: "corporate_culture", title: "Kurumsal Kültür", description: "Altı temel ilke ve tanıtım videosu" },
] as const;
export const CAREER_SECTIONS=[
 {key:"hero",title:"Giriş",description:"Kariyer başlığı, açıklaması ve ekip görseli"},
 {key:"vacancies",title:"Açık Pozisyonlar",description:"İlanlar, arama, dinamik filtreler ve başvuru butonu"},
 {key:"application",title:"Başvuru Formu",description:"Form yazıları, seçenekler, onay ve hata mesajları"},
] as const;
export const CONTACT_SECTIONS=[
 {key:"hero",title:"Giriş",description:"Başlık, ulaşım rehberi, görseller ve videolar"},
 {key:"headquarters",title:"Genel Merkez",description:"Adres, iletişim, çalışma saatleri ve harita"},
 {key:"offices",title:"Ofisler",description:"Ofis bilgileri ve haritaları"},
 {key:"sales_team",title:"Satış Ekibi",description:"Bölge filtreleri ve satış kişileri"},
 {key:"contact_form",title:"İletişim Formu",description:"Alan yazıları, ortak zorunlu alan uyarısı ve gönderim"},
] as const;
export const EMISSION_SECTIONS=[
 {key:"hero",title:"Giriş",description:"Bölüm etiketi, tek başlık, açıklama ve arka plan"},
 {key:"cards",title:"Kartlar",description:"Eklenebilir kartlar; başlık, başlık cümlesi ve tek yazı alanı"},
 {key:"performance",title:"Tavizsiz Performans",description:"Ortak bileşenin başlık ve açıklaması"},
] as const;
export const ESERVICE_SECTIONS=[
 {key:"hero",title:"Giriş",description:"Bölüm etiketi, tek başlık, açıklama ve arka plan"},
 {key:"advantages",title:"Dijital Servis Avantajları",description:"Dört avantaj kartının yazıları ve ortak ikonları"},
 {key:"service_form",title:"Servis ve İş Ortaklığı Formları",description:"İki sekme, seçenekler ve ortak iletişim alanları"},
 {key:"closing",title:"Kesintisiz Akış",description:"Ortak bileşenin başlık ve açıklaması"},
] as const;
export const FAQ_SECTIONS=[
 {key:"hero",title:"Giriş",description:"Tek alanda yönetilen sayfa başlığı"},
 {key:"categories",title:"Soru Kategorileri",description:"Eklenebilir kategoriler ve otomatik içindekiler sırası"},
 {key:"questions",title:"Sorular ve Cevaplar",description:"Kategori ilişkileri, sorular ve cevap maddeleri"},
] as const;
export const FOUNDRY_SECTIONS = [{"key": "hero", "title": "Giriş", "description": "Giriş"}, {"key": "production_capacity", "title": "Üretim Kapasitesi ve Yöntemleri", "description": "Üretim Kapasitesi ve Yöntemleri"}, {"key": "printing", "title": "3D Kum Baskı ve Optik Tarama", "description": "3D Kum Baskı ve Optik Tarama"}, {"key": "materials", "title": "Malzeme Grupları", "description": "Malzeme Grupları"}, {"key": "machining", "title": "Entegre İşleme ve Kontrol", "description": "Entegre İşleme ve Kontrol"}, {"key": "casting_examples", "title": "Döküm Parça Örnekleri", "description": "Döküm Parça Örnekleri"}, {"key": "engineering_analytics", "title": "Mühendislik ve İşlem Analizleri", "description": "Alaşım grafikleri, termal döngü, ekoloji, başabaş hesabı ve metroloji"}, {"key": "quality_documentation", "title": "Kalite ve Dokümantasyon", "description": "Kalite ve Dokümantasyon"}, {"key": "finishing_catalog", "title": "Son İşlemler ve Katalog", "description": "Son İşlemler ve Katalog"}] as const;
export const GLOBAL_SECTIONS = [{"key": "hero", "title": "Giriş", "description": "Başlık, ortak ihracat değeri ve üç sabit istatistik kartı"}, {"key": "case_studies", "title": "Uluslararası Projeler", "description": "Eklenebilir sektörler, projeler, arama ve ortak View All butonu"}, {"key": "partnership_logistics", "title": "Küresel İş Ortaklığı ve Lojistik", "description": "Üç sabit bilgi bloğu, sertifika ve ana görsel"}, {"key": "export_corridors", "title": "Stratejik İhracat Güzergâhları", "description": "Üç sabit güzergâh kartı ve ikonları"}, {"key": "global_presence", "title": "Küresel Varlığımız", "description": "Ortak Sempa Global bileşeni yönetimi"}, {"key": "export_inquiry", "title": "İhracat ve Distribütörlük Başvuru Formu", "description": "Sabit form alanları, onay ve gönderim yazıları"}] as const;
export const GREEN_PUMP_SECTIONS=[
 {key:"hero",title:"Giriş",description:"İki satırlı başlık, üç sabit yaklaşım kartı ve ortak medya"},
 {key:"energy_efficiency",title:"Enerji Verimliliği",description:"Sol ve sağ yazılar, etiketler ve bağlantılar"},
 {key:"efficiency_advantages",title:"Pompa Verimlilik Avantajları",description:"Dört sabit avantaj kartı ve arka plan"},
 {key:"carbon_footprint",title:"Karbon Ayak İzi",description:"Ana kart, çalışma ilkeleri, protokol ve dört sabit bilgi kartı"},
 {key:"sustainable_manufacturing",title:"Sürdürülebilir Üretim",description:"Üç sabit özellik kartı ve eklenebilir kaydırma kartları"},
 {key:"long_lasting",title:"Uzun Ömürlü Ürünler",description:"İlk virgülde ayrılan başlık, dört sabit kart ve video"},
 {key:"green_approach",title:"Yeşil Pompa Yaklaşımı",description:"Dört sabit yaklaşım kartı, raporlama ve kapanış yazısı"}
] as const;
export const HISTORY_SECTIONS=[{key:"hero",title:"Giriş",description:"Başlık, açıklama, tecrübe yazısı ve ortak görseller"},{key:"milestones",title:"Dönüm Noktaları",description:"Dört sabit dönem; her dönemin altında eklenebilir ve sıralanabilir tarih kartları. Yıllar tüm dillere ortaktır; sitede kronolojik sıralanır."}] as const;
export const IM_PUMP_SECTIONS=[{key:"hero",title:"Giriş",description:"Otomatik bölünen animasyonlu başlık, açıklama ve videolar"},{key:"engineering_identity",title:"Mühendislik Kimliği",description:"Üç sabit kimlik kartı, büyük bilgi kartı ve özellikler"},{key:"core_promises",title:"Temel Yetkinlikler",description:"Dört sabit taahhüt kartı, özellikleri ve ortak logo"},{key:"international_standards",title:"Uluslararası Standartlar",description:"Eklenebilir standart filtreleri ve bunlara bağlı kartlar"},{key:"production_process",title:"Üretim Süreçleri",description:"Altı sabit üretim aşaması, yazılar ve ortak fotoğraflar"}] as const;
export const MEDIA_SECTIONS=[{"key": "hero", "title": "Giriş", "description": "Notion yapısı; tüm dillerde ortak sıralama ve görseller"}, {"key": "catalogs", "title": "Kataloglar", "description": "Notion yapısı; tüm dillerde ortak sıralama ve görseller"}, {"key": "video", "title": "Videolar", "description": "Notion yapısı; tüm dillerde ortak sıralama ve görseller"}, {"key": "photo", "title": "Fotoğraf Albümleri", "description": "Notion yapısı; tüm dillerde ortak sıralama ve görseller"}, {"key": "user_manuals", "title": "Kullanım Kılavuzları", "description": "Notion yapısı; tüm dillerde ortak sıralama ve görseller"}, {"key": "documents", "title": "Doküman ve Sertifikalar", "description": "Notion yapısı; tüm dillerde ortak sıralama ve görseller"}, {"key": "control_manuals", "title": "Kontrol Paneli Kılavuzları", "description": "Notion yapısı; tüm dillerde ortak sıralama ve görseller"}, {"key": "buttons", "title": "Ortak Buton Yazıları", "description": "Ortak buton yazıları ve ikonları"}] as const;
export const QUALITY_SECTIONS=[{"key": "hero", "title": "Giriş", "description": "Dört sabit bilgi kartı, başlık, animasyon yazıları, arka plan ve üç ayrı ISO ikonu"}, {"key": "inspection", "title": "Kalite Kontrol Aşamaları", "description": "Eklenebilir ve sıralanabilir aşamalar; otomatik kart numaraları, kontrol maddeleri ve standartlar"}, {"key": "certificates", "title": "Sertifikalar", "description": "Eklenebilir sertifikalar; ortak ikonlar ve otomatik gösterilen sertifika sayısı"}, {"key": "policies", "title": "Kalite Politikaları", "description": "Eklenebilir politika sayfaları ve maddeler; ayrı ortak fotoğraflar, otomatik ilerleme barı"}] as const;
export const SUSTAINABILITY_SECTIONS=[{"key": "hero", "title": "Giriş", "description": "Tek alandan değiştirilen animasyonlu başlık ve açıklama"}, {"key": "factory", "title": "Sürdürülebilir Fabrika", "description": "Altı sabit kart, ortak ikonlar ve aynı alanda GLB model veya video"}, {"key": "esg", "title": "Çevresel, Sosyal ve Kurumsal Yönetişim", "description": "Çevresel yaklaşım, dört sabit sertifika ve beş sabit taahhüt kartı"}, {"key": "growth", "title": "Sürdürülebilir Büyüme", "description": "Eklenebilir, silinebilir ve sürükleyerek sıralanabilir maddeler"}] as const;
export const NEWS_SECTIONS=[{key:"news_hero",title:"Giriş",description:"Sayfa başlığı ve son yüklenen haberler için üç ortak metin"}] as const;
export const NEWS_DETAIL_SECTIONS=[{key:"news_general",title:"Genel Yazılar",description:"Haber detaylarında ortak Son Güncelleme yazısı"},{key:"news_buttons",title:"Butonlar",description:"Tüm haber detaylarında ortak View metni ve ikonu"},{key:"news_related",title:"İlgili Haberler",description:"Ortak başlık; kartlar aynı kategoriden otomatik gelir"}] as const;
export const NEWS_RECORD_SECTIONS=[{key:"news_articles",title:"Haberler",description:"Liste ve detayda kullanılan ortak haber kayıtları"},{key:"news_common",title:"Butonlar",description:"news ve news-detail için ortak View All metni"}] as const;
export const NEWS_CATEGORY_SECTIONS=[{key:"news_categories",title:"Haber Kategorileri",description:"Eklenebilir kategoriler ve kategori başına 0–3 filtre"}] as const;
export const NEWS_ALL_SECTIONS=[...NEWS_SECTIONS,...NEWS_DETAIL_SECTIONS,...NEWS_RECORD_SECTIONS,...NEWS_CATEGORY_SECTIONS] as const;
export const BLOG_SECTIONS=[{key:"blog_hero",title:"Giriş",description:"Sayaç etiketleri, sayfa başlığı ve tanıtım yazısı"}] as const;
export const BLOG_DETAIL_SECTIONS=[{key:"blog_general",title:"Genel Yazılar",description:"Görüntülenme etiketi, İçindekiler ve İlgili Yazılar başlıkları"}] as const;
export const BLOG_RECORD_SECTIONS=[{key:"blog_articles",title:"Bloglar",description:"Ortak bloglar ve sıralanabilir içerik bölümleri"},{key:"blog_common",title:"Butonlar",description:"blog ve blog-detail için ortak View All metni"}] as const;
export const BLOG_CATEGORY_SECTIONS=[{key:"blog_categories",title:"Blog Kategorileri",description:"Eklenebilir ortak kategori ve etiketler"}] as const;
export const BLOG_ALL_SECTIONS=[...BLOG_SECTIONS,...BLOG_DETAIL_SECTIONS,...BLOG_RECORD_SECTIONS,...BLOG_CATEGORY_SECTIONS] as const;

export const PRODUCT_RECORD_SECTIONS=[{key:"product_records",title:"Ürünler",description:"Ürün bilgileri, eklenebilir EU / US özellikleri ve yedi bağımsız fotoğraf"}] as const;
export const PRODUCT_SERIES_SECTIONS=[{key:"product_series",title:"Ürün Serileri",description:"Ortak seri adları, açıklamaları, model şeridi ve görseller"}] as const;
export const PRODUCT_APPLICATION_SECTIONS=[{key:"product_applications",title:"Ürün Kullanım Alanları",description:"Ortak adlar, hareketli ikonlar ve arka plan videoları"}] as const;
export const CATALOG_SECTIONS=[{key:"catalog_hero",title:"Giriş",description:"Başlık, sonuç ve filtre etiketleri"},{key:"catalog_join",title:"Sempa Global Katılım",description:"Başlık, açıklama, hareketli görsel ve bağlantı"}] as const;
export const PUMP_SERIES_SECTIONS=[{key:"series_hero",title:"Giriş",description:"Sayfa başlığı ve arama alanı"},{key:"series_join",title:"Sempa Global Katılım",description:"Başlık, açıklama, hareketli görsel ve bağlantı"}] as const;
export const PRODUCT_DETAIL_SECTIONS=[{key:"product_hero",title:"Giriş",description:"Ortak işlem butonları ve görüntülenme yazıları"},{key:"product_features",title:"Teknik Özellikler",description:"Ortak özellik adları ve standart etiketleri"},{key:"product_design",title:"Pompa Tasarım Özellikleri",description:"Ortak bölüm başlığı"},{key:"product_contact",title:"Kullanım Alanları ve İletişim",description:"Ortak başlıklar, mesajlar ve iletişim bağlantısı"},{key:"product_drawing",title:"Kesit Çizimleri",description:"Ortak başlık, çizim yazısı ve indirme butonu"},{key:"product_folders",title:"Dosyalar",description:"Tüm ürün detaylarında ortak dosya kartları, görseller ve indirilecek belgeler"}] as const;
export const PRODUCT_ALL_SECTIONS=[...PRODUCT_RECORD_SECTIONS,...PRODUCT_SERIES_SECTIONS,...PRODUCT_APPLICATION_SECTIONS,...CATALOG_SECTIONS,...PUMP_SERIES_SECTIONS,...PRODUCT_DETAIL_SECTIONS] as const;
export const SOLUTION_CATEGORY_SECTIONS=[{key:'solution_categories',title:'Çözüm Kategorileri',description:'Eklenebilir kategori kartları ve ortak arka plan videoları'},{key:'solution_buttons',title:'Butonlar',description:'Tüm kategori kartlarında ortak View All yazısı'}] as const;
export const SOLUTION_RECORD_SECTIONS=[{key:'solution_records',title:'Çözümler',description:'Çözüm bilgileri, kategori ilişkisi, giriş ve harita noktaları'}] as const;
export const SOLUTIONS_CATEGORY_SECTIONS=[{key:'solution_category_related',title:'İlgili Diğer Ürünler',description:'Ortak ürün bileşeninin bu sayfadaki başlığı ve açıklaması'}] as const;
export const SOLUTIONS_DETAIL_SECTIONS=[{key:'solution_applications',title:'Uygulama Alanları',description:'Eklenebilir, silinebilir ve sıralanabilir kaydırma kartları'},{key:'solution_consultation',title:'Mühendislik Danışmanlığı',description:'Başlık, açıklama ve arka plan görseli'},{key:'solution_form',title:'İletişim Formu',description:'Sabit alanların yazıları, bölüm başlıkları ve onay metni'},{key:'solution_other',title:'Diğer Çözümler',description:'Başlık; kartlar Çözümler kayıtlarından otomatik gelir'},{key:'solution_detail_related',title:'Altyapı Pompa Çözümleri',description:'Ortak ürün bileşeninin başlığı ve açıklaması'}] as const;
export const SOLUTIONS_ALL_SECTIONS=[...SOLUTION_CATEGORY_SECTIONS,...SOLUTION_RECORD_SECTIONS,...SOLUTIONS_CATEGORY_SECTIONS,...SOLUTIONS_DETAIL_SECTIONS] as const;
export const NOT_FOUND_SECTIONS=[{key:"error_page",title:"404 İçeriği",description:"Dört dilde hata metinleri ve dönüş bağlantısı; ortak masaüstü/mobil videoları ve logolar. Otomatik dönüş 10 saniyedir."}] as const;
export const PRODUCTION_SECTIONS = [
  {
    "key": "hero",
    "title": "Giriş",
    "description": "Fabrika bölümleri ve beş giriş fotoğrafı"
  },
  {
    "key": "innovation",
    "title": "İnovasyon kartları",
    "description": "Altı sabit kart ve pompa görseli"
  },
  {
    "key": "engineering_gallery",
    "title": "Mühendislik galerisi",
    "description": "Başlık ve dört laboratuvar fotoğrafı"
  },
  {
    "key": "engineering_stages",
    "title": "Butonlu kaydırma kartları",
    "description": "Mühendislik aşamalarının sırası ve içeriği"
  },
  {
    "key": "episode_video",
    "title": "Bölüm videosu",
    "description": "Tanıtım videosu ve oynatıcı metni"
  },
  {
    "key": "other_sections",
    "title": "Other Sections",
    "description": "Diğer bölümlerin kartları ve görselleri"
  }
] as const;
export type SectionKey = typeof PRODUCTION_SECTIONS[number]['key'] | "upcoming_events"| "error_page"| typeof HOME_SECTIONS[number]["key"]| "solutions_map"|"robot_hand"| "related_products"| typeof SOLUTIONS_ALL_SECTIONS[number]["key"]| "chrome_newsletter"| "chrome_navigation"|"chrome_header"|"chrome_footer"| typeof PRODUCT_ALL_SECTIONS[number]["key"]| typeof BLOG_ALL_SECTIONS[number]["key"]| typeof NEWS_ALL_SECTIONS[number]["key"]| typeof SUSTAINABILITY_SECTIONS[number]["key"]| typeof QUALITY_SECTIONS[number]["key"]| typeof MEDIA_SECTIONS[number]["key"]| typeof IM_PUMP_SECTIONS[number]["key"]| typeof HISTORY_SECTIONS[number]["key"]| typeof GREEN_PUMP_SECTIONS[number]["key"]| typeof GLOBAL_SECTIONS[number]["key"]| typeof FOUNDRY_SECTIONS[number]["key"]| typeof SECTIONS[number]["key"]|typeof CAREER_SECTIONS[number]["key"]|typeof CONTACT_SECTIONS[number]["key"]|typeof EMISSION_SECTIONS[number]["key"]|typeof ESERVICE_SECTIONS[number]["key"]|typeof FAQ_SECTIONS[number]["key"];
export type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };
export type Content = { [key: string]: JsonValue };
export type ContentRecord = { section: SectionKey; locale: Locale; content: Content; revision: string; mediaRevision: string };
export type AboutContentMap = Partial<Record<SectionKey, Content>>;
export const PAGE_LIST = [
  ["home", "Ana Sayfa"], ["about-us", "Hakkımızda"], ["all-products", "Tüm Ürünler"],
  ["blog", "Blog"], ["blog-detail", "Blog Detay"], ["career", "Kariyer"], ["contact", "İletişim"],
  ["e-mission", "E-Mission"], ["e-service", "E-Service"], ["faq", "Sıkça Sorulan Sorular"],
  ["foundry", "Dökümhane"], ["global", "Global"], ["green-pump", "Green Pump"],
  ["history", "Tarihçe"], ["im-pump-technology", "I'm Pump Technology"], ["media", "Medya"],
  ["news", "Haberler"], ["news-detail", "Haber Detay"], ["product-detail", "Ürün Detay"],
  ["production", "Üretim"], ["pump-series", "Pompa Serileri"], ["quality", "Kalite"],
  ["solutions-category", "Çözüm Kategorileri"], ["solutions-detail", "Çözüm Detay"],
  ["sustainability", "Sürdürülebilirlik"],
  ["404", "404"],
] as const;
export const FIELD_LABELS: Record<string,string> = {
 blog_hero:"Giriş",categoryIds:"Kategoriler / Etiketler",sections:"İçerik Bölümleri",blockType:"İçerik Türü",totalPosts:"Toplam Yazı Etiketi",page:"Sayfa Etiketi",viewsLabel:"Görüntülenme Etiketi",contentsTitle:"İçindekiler Başlığı",relatedTitle:"İlgili Yazılar Başlığı",
 news_hero:"Giriş",latest:"Son Yüklenen Haberler",articles:"Haberler",slug:"Haber Bağlantısı (slug)",date:"Haber Tarihi",introduction:"Giriş",album:"Fotoğraf Albümü",updateLabel:"Güncelleme Etiketi",updatedDate:"Güncelleme Tarihi",body:"Haber İçeriği · Yazı",caption:"Alt Yazı",slogan:"Slogan",color:"Renkli Haber Resmi",grayscale:"Renksiz Haber Resmi",viewAll:"Tümünü Görüntüleme Butonu",
  models:"3D Model / Video",tag:"Tag",left:"Sol Taraf",right:"Sağ Taraf","statistics":"İstatistik kartları","statisticIcons":"İstatistik kartı ikonları","badgeIcon":"Bilgi etiketi ikonu","case_studies":"Uluslararası projeler","sectors":"Sektörler","projects":"Projeler","sectorId":"Proje sektörü","country":"Ülke","year":"Yıl / dönem","hover":"Teknik hover bilgileri","model":"Pompa modeli / özellikleri","summary":"Teknik açıklama","specification":"Teknik bilgi notu","filterTitle":"Filtre başlığı","allSectors":"Tüm sektörler seçeneği","projectImages":"Proje görselleri","searchIcon":"Arama ikonu","filterIcon":"Filtre ikonu","blocks":"Bilgi blokları","certificateText":"Sertifika görüntüleme yazısı","certificatePreview":"Sertifika ön izleme görseli","certificate":"Sertifika PDF dosyası","icons":"Kart ikonları","contactTitle":"İletişim alanı başlığı","countryCity":"Ülke / şehir","contactPerson":"Yetkili kişi adı soyadı","businessEmail":"Kurumsal e-posta","inquiryType":"Talep türü","projectSpecifications":"Proje detayları alanı","fields":"Form alanları","routes":"Üretim rotaları","piece":"Maksimum döküm parçası","facility":"Tesis bilgileri","furnaces":"İndüksiyon ocakları","cycle":"Ergitme süresi","capacityCards":"Kapasite kartları","production_capacity":"Üretim kapasitesi","columns":"Tablo sütun başlıkları","rows":"Tablo satırları","process":"Kalıplama yöntemi","machine":"Yöntem açıklaması","weight":"Ağırlık","envelope":"Kalıp / derece ölçüleri","fit":"En uygun uygulama","detail":"Detay açıklaması","accreditation":"Akreditasyon yazısı","printing":"3D baskı ve tarama","eyebrow":"Kart etiketi","badge":"Vurgu etiketi","points":"Özellik maddeleri","inHouse":"Sempa dökümhane rotası","partner":"Özel alaşım rotası","items":"Malzeme kartları","standard":"Standart / malzeme ailesi","gradeLabel":"Malzeme grubu etiketi","mobileLabel":"Mobil filtre yazısı","stages":"Aşamalar","allText":"Tümü filtresi yazısı","filterId":"Parça filtresi","inspection":"Kontrol etiketi","material":"Malzeme yazısı","dimensions":"Ölçü yazısı","contactText":"İletişim butonu yazısı","resetText":"Filtre sıfırlama butonu","category":"Kategori","method":"Yöntem / kanıt","scope":"Uygulama kapsamı","deliverable":"Teslim edilecek doküman","packageLabel":"Doküman paketi başlığı","packageOptions":"Doküman paketi seçenekleri","catalog":"Katalog","files":"Dosyalar","buttonText":"Buton metni","routeIcons":"Üretim rotası ikonları","pieceIcon":"Maksimum parça ikonu","cardImages":"3D kart görselleri","partImages":"Döküm parça görselleri",
 maxSelections:"Seçim sınırı",selectionText:"En fazla seçim yazısı",counterText:"Seçim sayacı yazısı",resumeIcon:"Özgeçmiş / CV ikonu",privacyIcon:"KVKK onay ikonu",contactIcon:"İletişim ikonu",submitIcon:"Gönder butonu ikonu",
 categories:"Kategoriler",questions:"Sorular",categoryId:"Soru kategorisi",answers:"Cevap maddeleri",answer:"Cevap maddesi",emptyText:"Boş kategori yazısı",
 homeText:"Ana sayfa bağlantısı",request:"Hızlı Servis Talebi",network:"Servis Ağına Katılım",common:"Ortak İletişim Alanları",expertiseLabel:"Model / uzmanlık etiketi",expertisePlaceholder:"Model / uzmanlık örnek metni",serialLabel:"Seri / sertifika etiketi",serialPlaceholder:"Seri / sertifika örnek metni",typeLabel:"Talep / başvuru türü etiketi",locationLabel:"Konum etiketi",locationPlaceholder:"Konum örnek metni",detailsLabel:"Detaylar etiketi",detailsPlaceholder:"Detaylar örnek metni",notice:"Telefon destek yazısı",supportPhone:"Destek telefonu",contactLabel:"Yetkili kişi etiketi",contactPlaceholder:"Yetkili kişi örnek metni",companyLabel:"Şirket etiketi",companyPlaceholder:"Şirket örnek metni",phoneLabel:"Telefon etiketi",phonePlaceholder:"Telefon örnek metni",sendText:"Gönder butonu",inactiveText:"Mevcut gönderim bilgilendirmesi",cloud:"Bulut platformu ikonu",serial:"Ürün seri kimliği ikonu",parts:"Yedek parça ikonu",networkIcon:"Servis ağı ikonu",
  logistics:"Ulaşım rehberi",distance:"Mesafe / süre",representative:"Müşteri temsilcisi",sphere:"Küre videosu",light:"Işık videosu",address:"Adres",hours:"Çalışma saatleri",days:"Çalışma günleri",time:"Saatler",directionsText:"Yol tarifi butonu",maps:"Harita konumları",coordinates:"Enlem, boylam",mode:"Harita gösterimi",map:"Harita fotoğrafı",pendingText:"Bilgi bulunmayan ofis yazısı",officeItems:"Ofisler",officeMaps:"Ofis harita görselleri",plaza:"Sempa Plaza",istanbul:"İstanbul",egypt:"Mısır",contacts:"Satış kişileri",regions:"Satış bölgesi filtreleri",role:"Görev yazısı",region:"Satış bölgesi",domesticFlag:"Yurt içi ekip bayrağı",earth:"Dünya videosu",contact:"İletişim bilgileri",companyName:"Şirket adı",corporateEmail:"Kurumsal e-posta",phoneNumber:"Telefon numarası",emailError:"E-posta biçim uyarısı",phoneError:"Telefon biçim uyarısı",requiredLabel:"Zorunlu alan etiketi",requiredError:"Ortak zorunlu alan uyarısı",project:"Proje bilgileri",industry:"Sektör",fluidType:"Akışkan türü",estimatedFlowRate:"Tahmini debi",estimatedPressure:"Tahmini basınç",details:"Detaylar ve ekler",projectDetails:"Proje detayları",uploadText:"Dosya yükleme butonu",typeLabels:"Dosya türü etiketleri",pdf:"PDF etiketi",image:"Görsel etiketi",word:"Word etiketi",countError:"Dosya sayısı uyarısı",limitsText:"Dosya kuralları açıklaması",
  positions:"Pozisyonlar",department:"Departman",employmentType:"Çalışma türü",keywords:"Arama anahtar kelimeleri",keyword:"Anahtar kelime",filters:"Arama ve filtreler",searchPlaceholder:"Arama alanı yazısı",departmentLabel:"Departman etiketi",allDepartments:"Tüm departmanlar seçeneği",employmentLabel:"Çalışma türü etiketi",allEmploymentTypes:"Tüm çalışma türleri seçeneği",counter:"Sonuç sayacı",before:"Ön metin",after:"Son metin",empty:"Sonuç bulunamadı yazısı",
  target:"Başvuru pozisyonu",personal:"Kişisel bilgiler ve iletişim",fullName:"Ad soyad",email:"E-posta",phone:"Telefon",city:"Şehir",placeholder:"Örnek metin",error:"Uyarı metni",generalLabel:"Genel yetenek havuzu seçeneği",help:"Yardımcı yazı",selectedLabel:"Seçilen pozisyon yazısı",education:"Eğitim ve deneyim",level:"Eğitim seviyesi",school:"Okul",experience:"Deneyim",portfolio:"Portfolyo",protocolError:"Bağlantı türü uyarısı",urlError:"Eksik bağlantı uyarısı",options:"Seçenekler",competencies:"Yetkinlikler",limitError:"Seçim sınırı uyarısı",resume:"Özgeçmiş yükleme",prompt:"Yükleme yazısı",removeLabel:"Dosya kaldırma yazısı",missingError:"Dosya eksik uyarısı",oneFileError:"Tek dosya uyarısı",typeError:"Dosya türü uyarısı",emptyError:"Boş dosya uyarısı",sizeError:"Dosya boyutu uyarısı",letter:"Ön yazı",submission:"Onay ve gönderim",privacyText:"Kişisel veri onay metni ({link} bağlantı yeridir)",linkText:"Onay bağlantısı yazısı",privacyError:"Onay eksik uyarısı",validationError:"Eksik alanlar uyarısı",readyMessage:"Başarılı gönderim mesajı",sendingMessage:"Gönderiliyor yazısı",errorMessage:"Gönderim hatası mesajı",team:"Ekip fotoğrafı",hero:"Giriş fotoğrafı",
  subtitle:"Alt başlık",countries:"İhracat ülkeleri",rate:"İhracat oranı",join:"Katılım kartı",titleLine1:"Başlık · ilk satır",titleLine2:"Başlık · ikinci satır",forklift:"Forklift görseli",world:"Dünya videosu",
  heading:"Başlık",label:"Bölüm etiketi",title:"Başlık metni",description:"Açıklama",
  tagText:"Etiket metni",competencyTags:"Yetkinlik etiketleri",tags:"Etiketler",cards:"Kartlar",images:"Görseller",
  background:"Arka plan",location:"Konum görseli",icon:"İkon",highlights:"Göstergeler",
  value:"Vurgu metni",button:"Buton",text:"Buton metni",href:"Hedef bağlantı",
  photos:"Fotoğraf galerisi",src:"Medya",alt:"Alternatif metin",videos:"Videolar",
  name:"İkon",component:"Ortak bileşen",heritageIcon:"Miras etiketi ikonu",
};
export function mediaUrl(value: string) {
  if (!value || /^(https?:\/\/|\/)/i.test(value)) return value;
  return "/about-us/" + encodeURIComponent(value);
}
export function isMedia(value: string) {
  return /\.(png|jpe?g|webp|gif|avif|svg|mp4|webm|mov)(?:[?#].*)?$/i.test(value) || value.startsWith("/api/media/");
}
export function isVideo(value: string) { return /\.(mp4|webm|mov)(?:[?#].*)?$/i.test(value); }
export function validMediaUrl(value: string) {
  if (value.startsWith("/") && !value.startsWith("//") && !value.includes("\\")) return true;
  try { return ["https:","http:"].includes(new URL(value).protocol); } catch { return false; }
}
