# Header ve Footer

Ana proje: sempa-pompa-son-ins. Componentler → Header & Footer, /admin/components/header-footer. Üç bölüm: Ortak Menü, Header, Footer.

Ortak Menü altı sabit (mor) menü başlığını ve her başlığın eklenebilir (turkuaz) bağlantı kartlarını yönetir. Header masaüstü/mobil menüsü ve standart/Green Pump/Foundry footerları aynı kayıtları, metinleri, bağlantıları ve sıralamayı kullanır. Linkler canonical sayfa ve bölüm hedeflerinden merkezi dil önekli yönlendirmeyle çözülür; bağlantı metninden URL tahmin edilmez.

Header: Pompa Seçimi ve İletişim butonlarının yazı/hedefleri, Menü butonu yazısı, tanıtım/kuruluş metni. Footer: başlık, adres, e-posta, telefon, telif metni, sabit dört sosyal bağlantı ve eklenebilir yasal bağlantılar. İletişim bilgileri ve sosyal hedefler header menüsünde de aynı footer kaydından okunur.

İkon/resim/GIF/video yüklemeleri yalnız aşağıdaki Görseller alanındadır ve dört dilde ortaktır. Header görselleri logo, bayrak, menü gruplarında; footer görselleri Standart/Green Pump/Foundry gruplarında, başlangıçta kapalı mor kartlarda tutulur. Her dil için ayrı yükleme yapılmaz. Görsel URL alanı veya alt metin alanı eklenmemiştir. Mevcut kütüphane ve R2 yükleme altyapısı kullanılır.

D1 chrome_content üç bölümü dört dilde, chrome_media ortak medyayı saklar. İlk okumada eksik tablolar/kayıtlar INSERT OR IGNORE ile eklenir; var olan içerik değiştirilmez. Admin API /api/admin/site-chrome mevcut oturum, same-origin, dört dilde atomik liste işlemleri ve revision korumasını kullanır. Menü başlıkları sabit; alt link ekleme/silme/sıralama ile yasal link işlemleri ortak shared-lists altyapısından geçer. Çeviriler sabit ID üzerinden korunur.

RootLayout içeriği sunucuda okur; ChromeContentProvider dört dili birden alır ve RoutingProvider dilini izler. Tasarım ve sayfaya göre header/footer temaları korunur; tema dosyaları aynı ortak medya alanlarından gelir. D1 erişilemezse mevcut tasarımla varsayılan içerik kullanılır. Kaydetme hatasında başarı bildirimi verilmez.

Kütüphanede kullanım raporu Header veya Footer bölümünü ve tüm sayfalarda kullanıldığını gösterir. Medya silme işleminin hem ön kontrolü hem atomik rezervasyon sorgusu chrome tablolarını kapsar; kullanılan dosya silinemez.

Doğrulama: node scripts/test-site-chrome.cjs (izole şema, güvensiz link, sabit kart, dört dilde liste ve ortak medya testleri). node scripts/verify-site-chrome.cjs gerçek yerel API/D1/R2 testi yapar; geçici metinleri ve medya seçimini revision kontrolüyle geri alır, yalnız kendi yüklediği test dosyasını siler. Canlı siteye push/deploy yapmaz.
