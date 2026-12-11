# İletişim e-postası ve robot doğrulaması

Uygulama: sempa-pompa-son-ins. E-posta entegrasyonu Contact Bize Yazın ve Career başvuru formlarını kapsar. Contact ve Career formları robot doğrulaması kullanır; Career başvuruları ve CV özel olarak kaydedilir, kariyer bildirimi CAREER_NOTIFICATION_EMAIL adresine, CV ekiyle gönderilir. e-service, global ortaklık ve newsletter gönderim davranışları değiştirilmemiştir.

## Ortam değişkenleri

Hem .env.local hem Hostinger uygulamasında şu değerler gereklidir:

- CLOUDFLARE_ACCOUNT_ID: mevcut hesap kimliği.
- CLOUDFLARE_EMAIL_API_TOKEN: Email Sending / Edit yetkili ayrı token.
- MAIL_FROM_ADDRESS: Email Sending için doğrulanmış domaine ait gönderen.
- MAIL_FROM_NAME: görünen gönderen adı; varsayılan SEMPA.
- CONTACT_NOTIFICATION_EMAIL: kurumun iletişim bildirimlerini alacak adresi.
- TURNSTILE_SITE_KEY: Managed widget site anahtarı. Server Component tarafından public widget’a aktarılır; NEXT_PUBLIC öneki gerekmez.
- TURNSTILE_SECRET_KEY: yalnız sunucuda kalır.
- SITE_URL: isteğe bağlı kanonik site kökü; varsayılan https://testartech.site. Bildirimdeki yönetici bağlantısını belirler.

D1/R2 bağlantıları, ADMIN_SESSION_SECRET ve mevcut CAREER_RESUME_ENCRYPTION_KEY korunmalıdır. Hiçbir gizli anahtar veya token istemciye gönderilmez. Turnstile widget domainleri gerçek yayın alan adlarıyla eşleşmelidir. Yerelde gerçek widget kullanılacaksa localhost da Cloudflare’da izinli olmalıdır. Otomatik yerleşim kontrolleri için gerçek anahtarları değiştirmeden yalnız izole localhost sürecinde resmi test site anahtarı kullanılabilir; sunucunun gerçek doğrulaması kapatılmaz. Test anahtarıyla birlikte gerçek secret kullanılamaz; test Siteverify yanıtı hostname/action içermediğinden uygulamanın katı sunucu doğrulamasını geçmez.

## Güvenlik ve görünüm

Contact ve Career içinde Turnstile yalnız KVKK/onay kutusu seçildikten sonra yüklenir ve Gönder butonundan önce görünür. Onay kaldırılınca widget kaldırılır ve token silinir. İndirme veya doğrulama hatasında form alanlarını kaybetmeden Tekrar dene kullanılabilir. Esnek görünüm kullanılır; form alanı 300 px altında kalırsa sağlayıcının kompakt görünümü seçilir. Doğrulama yüklenmezse, süresi dolarsa veya yapılandırma eksikse gönderim kapalıdır. Her denemeden sonra widget yenilenir; form bilgileri hata durumunda korunur. Başarıda form ve ekler temizlenir.

POST /api/contact/messages önce kaynak kontrolü ve sunucuda Siteverify doğrulaması yapar; doğrulama olmadan multipart dosyaları okunmaz. Career için POST /api/career/applications aynı kontrolü dosya okunmadan uygular. Action Contact için contact, Career için career olmalıdır; hostname tam eşleşmelidir. Formlar arasında token kullanılamaz. Başarılı token hash’i D1 form_security_tokens tablosunda tekil tutulur; eşzamanlı tekrar kullanım da engellenir. IP HMAC ile saklanır. Yerel hızlı bütçe ve D1 form_security_limits üzerinden dakikada IP başına 12, toplam 120 doğrulama girişimi; mevcut saatte IP başına 20 kayıt sınırı uygulanır. Turnstile Cloudflare tarafındaki süre sonunu da kontrol eder. Eski sınır/token satırları temizlenir.

## Mesaj ve e-posta akışı

Mesaj D1’de ve dosyaları şifreli özel R2 alanında saklanır. ready durumuna geçiş ile contact_mail pending kaydı aynı D1 işleminde yazılır. Next.js after ile bildirim yanıt sonrasında gönderilir; kullanıcı e-posta sağlayıcısını beklemez. Sunucudaki yapılandırılmış adresler From ve To’dur; formdaki ziyaretçi e-postası yalnız Reply-To olur. HTML alanları escape edilir. Bildirim spam aracı hâline gelmemesi için ziyaretçiye otomatik e-posta gönderilmez.

Toplam ham ek boyutu 18 MiB veya altındaysa dosyalar şifresi çözülerek e-postaya eklenir. Daha büyük eklerde sağlayıcının 25 MiB ileti sınırını aşmamak için özel dosyalar e-postaya eklenmez; adları ve oturum gerektiren /admin/contact/messages bağlantısı verilir. R2 dosyaları halka açılmaz.

contact_mail durumları pending, sending, sent, failed ve unknown’dır. Tekil message_id ve atomik gönderim sahiplenmesi, form tekrarlarında veya eşzamanlı çağrılarda mükerrer e-postayı engeller. sent sağlayıcının kabul ettiği teslim/kuyruk yanıtıdır; gelen kutusuna ulaştığının garantisi değildir. Kesin reddedilen gönderim failed olur ve yönetici mesajlar ekranından tekrar denenebilir. Ağ sonucu belirsizse unknown olur; mükerrer mail riski nedeniyle otomatik tekrar gönderilmez. Kesilen sending işlemi iki dakika sonra unknown olarak gösterilir. Önceki mesajlar geriye dönük topluca e-postalanmaz.

Yönetici /admin/contact/messages ekranında durumu görür. Pending veya failed bildirim için tekrar deneme oturum ve kaynak kontrollü POST /api/admin/contact/messages/[id]/email yolunu kullanır. Başarılı veya belirsiz bildirimler bu yoldan yeniden gönderilmez. Belirsiz durumda önce Cloudflare Email Sending etkinlik kayıtları kontrol edilmelidir.

## Doğrulama

node scripts/verify-contact-security.cjs tamamen izole sağlayıcı/D1/R2 taklitleriyle çalışır ve gerçek e-posta göndermez. Eksik/geçersiz/eski/tekrar kullanılan token, action/hostname uyumsuzluğu, sağlayıcı hatası, istek sınırı, gizli anahtar yokluğu, Reply-To ve HTML güvenliği, büyük eklerin özel kalması, eşzamanlı gönderimler, kontrollü yeniden deneme ve gerçek route handler’ın tekil kayıt davranışı test edilir. Gerçek gelen kutusu teslimi ayrıca kullanıcının form gönderimiyle doğrulanmalıdır.

REST API named sender uses `{address, name}`; `{email, name}` belongs to the Workers binding and is rejected by REST with schema error 10001.

Career: ready kayıt ve career_mail pending bildirimi aynı D1 işleminde oluşturulur. Özel CV yalnız yapılandırılmış kariyer alıcısına eklenir; başvuran adresi Reply-To olur. Admin kariyer başvurularında bildirim durumu ve pending/failed için tekrar deneme vardır. Başarılı başvuru sonrası form/onay temizlenir, Turnstile yeniden açılmaz. Eski başvurular topluca e-postalanmaz.


## E-service başvuruları

E-service üzerindeki iki form `/api/e-service/applications` üzerinden gönderilir. Alıcılar ayrı tutulur:

- `ESERVICE_REQUEST_NOTIFICATION_EMAIL`: Hızlı servis talepleri.
- `ESERVICE_NETWORK_NOTIFICATION_EMAIL`: Servis ağına katılım başvuruları.

Her ikisi mevcut `MAIL_FROM_ADDRESS` ve `CLOUDFLARE_EMAIL_API_TOKEN` göndericisini kullanır. Bu formlarda ziyaretçi e-posta alanı bulunmadığı için Reply-To üretilmez; mail içinde ilgili kişi ve telefon bulunur. Alıcı adresleri kullanıcı isteğinden alınmaz. Eksik tip alıcısında diğer alıcıya sessizce yönlendirme yapılmaz.

Başvuru tipi, seçilen seçenek ve o formun alan etiketleri sunucuda CMS içeriğiyle doğrulanır. Turnstile action `e-service` olmalıdır; aynı site key kullanılır. Form verisi doğrulamadan sonra okunur. Sunucuda alan/telefon/uzunluk doğrulaması ve kayıt sınırı uygulanır.

Kayıtlar mevcut özel `contact_messages` / `contact_mail` akışında `source=e-service` ile ayrılır. Yönetici iletişim mesajları ekranından başvuru tipini, içerikleri ve mail durumunu görebilir; mevcut güvenli bildirim tekrar deneme mekanizması geçerlidir. Aynı requestId ve içerikle yapılan ağ tekrarları yeni kayıt veya ikinci mail oluşturmaz. Ağ sonucu belirsizse otomatik yeniden mail gönderilmez.

Kullanıcıya gösterilen başarı yazısı başvurunun alındığını bildirir; sağlayıcının kabulü gelen kutusu teslim garantisi değildir. Bildirim durumları yönetici ekranındadır. Başarıda Cloudflare bileşeni kaldırılır, yeni form düzenlenene kadar yeniden doğrulama istenmez. Laptopta doğrulama gönder butonunun solundadır; mobil/tablette alanlar alt alta yerleşir.

Gönderim sırasında / başvuru alındı / hata yazıları E-service → Servis ve iş ortaklığı formları → Gönderim alanında her dil için düzenlenebilir. Mevcut kayıtlar bu yeni alanlar için yerelleştirilmiş varsayılanlarla okunur; mevcut içerik kendiliğinden veritabanına yazılmaz.

`node scripts/verify-eservice-mail.cjs` iki form tipini, ayrı alıcıları, konu/alan etiketlerini, güvenlik kontrollerini, yinelenen istekleri ve HTML kaçışını gerçek e-posta göndermeyen yalıtılmış testlerle doğrular.


### Global export inquiries

`/global` posts to `/api/global/inquiries`. Set `GLOBAL_NOTIFICATION_EMAIL` in `.env.local` (and in the hosting environment when deploying); the existing Cloudflare email sender is reused. No fallback recipient is used. Visitor business email is Reply-To.

Turnstile uses action `global`, appears after privacy consent, and is verified on the server before multipart parsing. Submissions are validated, limited, stored in the contact inbox and delivered through the existing persistent notification claim. A saved inquiry is acknowledged even if its notification needs an admin retry; receipt does not guarantee inbox delivery. Success hides verification; failed requests require a fresh token. All four languages have editable sending, received, error and required-field messages under Global → export inquiry.

Run `node scripts/verify-global-mail.cjs` for isolated validation and mail flow tests; it does not send real mail.
