# Newsletter

Uygulama: sempa-pompa-son-ins. Admin sol menüsü → Newsletter (/admin/newsletter).

## Abonelik

Ortak NewsletterSubscription bileşeni POST /api/newsletter yoluyla D1 newsletter_subscribers tablosuna kayıt yapar. Eski home-video içindeki kopya da ortak bileşeni dışa aktarır. E-posta normalize edilir ve tekildir. Tekrarlanan başvuru ikinci e-posta kaydı oluşturmaz. Doğrulanmış bir adresin bilgileri yeni ve doğrulanmamış bir form isteğiyle değiştirilemez. Bekleyen adres için dakikada bir, UTC gününde en çok üç doğrulama e-postası hazırlanır; yakın zamanda gönderilen geçerli bağlantı gereksiz yere geçersiz kılınmaz. Dil, sayfa kaynağı, onay tarihi ve gösterilen onay metni saklanır. Abonelik double opt-in'dir: adres sahibine doğrulama e-postası gönderilir. E-postadaki bağlantıyı açmak kayıt durumunu değiştirmez; kişi açılan sayfada Aboneliğimi onayla düğmesine basmalıdır. Tek kullanımlık 32 rastgele byte tokenin yalnız SHA-256 özeti tutulur, bağlantı 24 saat geçerlidir. Doğrulanmayan eski kayıtlar dahil hiçbir adres aktif alıcı sayılmaz.

Güvenlik: aynı kaynak, zorunlu onay, newsletter action ile Turnstile, hostname eşleşmesi, kalıcı tek kullanımlık token ve mevcut IP/genel hız sınırları uygulanır. Widget yalnız onay kutusu seçilince yüklenir. Gövde 4096 byte ile sınırlandırılır. Gizli anahtarlar istemciye aktarılmaz. Genel API hiçbir abone listesini veya kayıt varlığı bilgisini açıklamaz. Başarılı kayıt sonrası onay ve doğrulama temizlenir.

## Yönetim

Aboneler e-posta ile aranır, doğrulanmış/beklemede/durdurulan olarak filtrelenir ve 50'şer gösterilir. Yönetici aboneliği durdurabilir; bu işlem silme değildir. Panelde onay olmadan yeniden etkinleştirme yoktur; kullanıcı tekrar açık onay ve yeni e-posta doğrulamasıyla abone olabilir. Durdurma, bekleyen doğrulama bağlantısını da geçersiz kılar. Admin API oturum ve tüm yazmalarda aynı kaynak kontrolü ister.

## Duyuru taslakları

Şablon ve canlı önizleme bulunmaz. Yönetici konu, düz mesaj ve alıcı dili girer; en aşağıdaki Ekler alanından en fazla 5 PDF/JPG/PNG/GIF/WebP dosyası (toplam 10 MB) yükler. Dosyalar e-postaya gerçek ek olarak eklenir. Kullanıcı metni HTML olarak çalıştırılmaz. Taslaklar sürüm kontrollü kaydedilir; gönderim değişmez bir sürümün kopyasını kullanır. Kaydedilmemiş değişikliklerde sayfadan ayrılma uyarısı vardır.

Ekler `newsletter_assets` metadata tablosunda ve özel R2 `newsletter-attachments/` dizininde AES-GCM ile şifreli tutulur. İçerik imzası, boyut, SHA-256 ve metadata sunucuda doğrulanır; istemci isim/tür/boyut/storage URL belirleyemez. İndirme admin oturumu ister. Taslaktan eki kaldırmak geçmiş gönderimlerin dosyasını silmez. Yükleme başarısızsa o istekte yüklenen dosyalar temizlenir. Yeni tablolar ilk kullanımda kurulur.

Turnstile onay kutusundan sonra, newsletter kartının DIŞINDA ve hemen altında normal belge akışında gösterilir; durum mesajı da akışta yer alır, kart veya footer üzerine binmez.

## Toplu gönderim

Toplu gönderim admin action=send ile açıktır. Önce taslak kaydedilir; hedef dildeki doğrulanmış aktif alıcı sayısı ve konu gösterilerek kullanıcı onayından sonra gönderim başlatılır. Kaydedilmemiş veya eski sürüm gönderilemez. newsletter_campaigns taslağın değişmez anlık görüntüsünü, newsletter_deliveries alıcı başına durumu tutar. Taslak kimliği+sürümü tekildir: çift tıklama/yenileme aynı kampanyayı yeniden oluşturmaz. Aynı duyuruyu bilerek yeniden göndermek için yeni bir taslak/sürüm oluşturmak gerekir.

Alıcılar newsletter_audience üzerinden doğrulanmış aktif kayıtlardan, seçili dile göre alınır. Gönderimden hemen önce aktif durum ve doğrulama dönemi tekrar kontrol edilir; bu arada abonelikten ayrılan veya yeniden farklı onay döngüsüne geçen alıcı atlanır. Her alıcı ayrı e-posta alır; başka abonelerin adresleri To/CC/BCC içinde gösterilmez.

Next after ilk arka plan çalışmasını başlatır. Bir turda 5 alıcı, bir çalışmada süre sınırı içinde en çok 10 tur işlenir. newsletter_campaign_workers kalıcı kira ile aynı kampanyada tek arka plan çalışanı sağlar; alıcı başına atomik sahiplenme de mükerrer gönderimi engeller. Panel açıkken 7 saniyelik kontroller kalan kuyruğu sürdürür. Uzun kuyruklarda panel açık tutulmalıdır; kapanırsa kalan kayıtlar kaybolmaz, sonraki açılışta veya Devam ettir ile sürer. Henüz bağımsız cron/harici kuyruk servisi yoktur.

Durumlar pending, sending, accepted, failed, unknown, skipped şeklindedir. accepted sağlayıcının teslim/kuyruk kabulüdür; gelen kutusu teslim garantisi değildir. Kesin reddedilen failed durumları yönetici onayıyla ve toplam 3 denemeye kadar tekrar denenebilir. Ağ sonucu belirsizse unknown olur, otomatik yeniden gönderilmez. Üç dakikayı aşan yarım kalmış sending de belirsiz sayılır. Raporlar son 30 kampanyayı ve istenen kampanyanın son 100 alıcı sonucunu gösterir. Cloudflare hata kodları saklanır; 10208 planın yalnız Cloudflare panelinde doğrulanmış alıcılara izin verdiğini belirtir. Site abonelik doğrulaması, Cloudflare destination doğrulamasıyla aynı şey değildir.

Gönderim için kanonik yayın adresi HTTPS olmalıdır; SITE_URL verilmemişse mevcut yayın alanı https://testartech.site kullanılır. Cloudflare List-Unsubscribe başlığında HTTP bağlantısını reddeder. Bu yüzden geliştirmede bile toplu e-posta abonelikten ayrılma bağlantıları HTTPS SITE_URL adresini kullanır; yeni /api/newsletter/unsubscribe kodu o adreste yayına alınmadan canlı gönderim denenmemelidir. Bu değişiklikler otomatik push/deploy yapmaz.

Her mesajda kişiye ve doğrulama dönemine özel HMAC imzalı abonelikten ayrılma bağlantısı ve RFC 8058 List-Unsubscribe / List-Unsubscribe-Post başlıkları bulunur. GET otomatik abonelikten çıkarmaz, gösterilen düğme POST yapar. İmzalı URL ile tek tık POST oturum gerektirmez. Eski onay döneminin bağlantısı yeni aboneliği iptal edemez. Önceki Contact/Career gönderimleri değiştirilmez.

## Doğrulama

node scripts/verify-newsletter.cjs: izole veritabanı ve route testleri; onay/robot/kaynak kontrolü, gövde sınırı, tekil adres, mesaj kaçışları, güvenli link, admin yetkisi, gönderim isteği doğrulaması ve taslak sürüm çakışmaları. Gerçek e-posta göndermez. Yerel API/D1 kontrolünde tablolar, admin oturum koruması ve gönderim isteği doğrulaması ayrıca doğrulanır.

## Sağlayıcı filtresi ve alıcı güvenliği

NEWSLETTER_EMAIL_DOMAINS, src/lib/content/newsletter.ts içinde ortak sağlayıcı listesidir. Gmail/Googlemail, Outlook/Hotmail/Live/MSN, Yahoo, iCloud/Me/Mac, Yandex ve Proton alanları tam eşleşmeyle kabul edilir. Listede olmayan kurumsal ve geçici alanlar reddedilir; alt alan ve benzer yazımlar kabul edilmez. Bu filtre hem istemcide hem sunucuda uygulanır; adres sahipliğini tek başına kanıtlamaz.

newsletter_subscribers.status dahili olarak kayıt isteğinin açık/durdurulmuş durumunu tutar; tek başına toplu alıcı olarak KULLANILMAZ. newsletter_verifications e-posta doğrulamasını tutar. Admin ve gelecekteki toplu alıcı sorguları newsletter_audience görünümündeki subscription_status='active' ve verified_at değerlerini esas almalıdır. Bu görünüm eski doğrulanmamış kayıtları da pending gösterir. GET /api/newsletter/confirm salt okunurdur; POST aynı kaynak kontrolüyle tokeni atomik olarak tüketir. Eşzamanlı iki onaydan yalnız biri başarılıdır.

Production doğrulama bağlantısı SITE_URL (yoksa https://testartech.site) adresini kullanır; geliştirmede localhost isteğinin origin'i kullanılır. Kanonik alan adı yayına alınmadan localhost koduyla üretilmiş bağlantılar canlı sürümde çalışmaz. Tokenler harici sitelere referrer yoluyla sızdırılmaz (same-origin, no-store, CSP). Önceki no-referrer ayarının gerçek tarayıcıda form Origin bilgisini null yaparak 403 üretmesi düzeltildi. Onaylanan bağlantı aynı 24 saatlik sürede tekrar açılırsa yeniden etkinleştirme yapmadan doğrulandı sonucu gösterilir.

Ek test: node scripts/verify-newsletter-confirmation.cjs. Link açmanın etkinleştirmemesi, açık onay, tekrar kullanım, kaynak koruması, REST gönderen biçimi ve sağlayıcı kısıtları taklit sağlayıcıyla doğrulanır. D1 üzerinde ayrı QA kaydıyla pending/active ayrımı, eski/expired token, paralel onay ve doğrulanmış kullanıcı bilgilerinin korunması da kontrol edilir; QA kaydı temizlenir. Gerçek e-posta testlerde gönderilmez.

node scripts/verify-newsletter-campaigns.cjs, gerçek SQL işlemlerini bellek içi SQLite ile çalıştırır: doğrulanmış/dil alıcı süzümü, tekil kampanya ve alıcı sahiplenmesi, sabit içerik, iptal edilen aboneler, güvenli tekrar deneme, belirsiz sonuç koruması, worker kirası ve imzalı tek tık abonelikten ayrılma test edilir. Sağlayıcı taklittir, gerçek e-posta gönderilmez.


`node scripts/verify-newsletter-attachments.cjs`: özel depolama, imza/boyut kontrolü, sunucu metadata güvenliği, bütünlük, başarısız yükleme temizliği, yetkili indirme ve sağlayıcıya gerçek base64 ek biçimi. Depolama ve sağlayıcı taklittir; gerçek e-posta gönderilmez.


Abone tablosundaki Kayıt dili, abonelik isteğinde kaydedilen site dilini açık adı ve koduyla gösterir (örneğin İngilizce / EN). Konu ve mesaj doluysa, doğrulanmış alıcı ve gönderim ayarları mevcutsa Gönder açılır; ayrı kaydetme zorunluluğu yoktur. Gönderimden önce gerekirse taslak otomatik kaydedilir ve dönen güncel ID/sürüm gönderim isteğinde kullanılır. Kaydetme başarısızsa gönderim başlatılmaz. `node scripts/verify-newsletter-editor.cjs` bu akışı, çift tıklama kilidini ve dil etiketlerini taklit ağla doğrular.
