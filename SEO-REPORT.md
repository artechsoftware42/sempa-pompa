# SEMPA çok dilli SEO raporu

## Yapılan değişiklikler

- Önceki sabit başlıklar ve yalnızca başlık döndüren detay metadata fonksiyonları, Next.js Metadata API kullanan sunucu tarafı kurallarla değiştirildi. Ana sayfalar ve medya sekmeleri içerik bölümlerinden, detaylar ise düzenlenen ayrı kayıtlardan metadata alır.
- Kaynak, sayfaların da kullandığı D1 okuyucularıdır. Canonical ve dil alternatifleri `site_routing` kaydındaki dış adreslerden gelir. Blog, haber, ürün ve çözüm çevirileri kayıt kimliğiyle eşleştirilir. Detay canonical URL'sine yalnızca kayıt için gereken `slug` eklenir. UTM ve diğer izleme parametreleri canonical adresine taşınmaz.
- Açık dil öneki, dil çerezi ve eski `lang` parametresine göre önceliklidir. Kök adresin dil seçimi geçici yönlendirmeyle çalışır. Bilinen eski sayfa adresleri kalıcı yönlendirme kullanır.
- Ana sayfaya Organization ve WebSite, detaylara BlogPosting, NewsArticle, Product veya WebPage JSON-LD eklendi. Makalelerde geçerli yayın tarihi kullanılır. Doğrulanmamış fiyat, oy, stok ve diğer ürün nitelikleri eklenmedi. Kayıttaki geçerli görsel adresleri paylaşım metadata'sında kullanılabilir. Mevcut favicon korundu.
- Yönetim panelinde **Sayfa Bağlantıları → İsteğe bağlı SEO ayarları** üzerinden her dil için başlık, açıklama, sosyal paylaşım metinleri ve dizine ekleme tercihi girilebilir. Boş alanlar otomatik kaynağa döner. Ayarlar mevcut `site_routing` JSON kaydında saklanır. Detay sayfa tiplerindeki manuel tercih dizine eklemeyi yönetir. Tekil detay başlıkları, açıklamaları ve görselleri kayıtların kendisinden gelir.
- Sitemap, yaşayan kayıtları ve varsa dil alternatiflerini listeler. Admin, API, geçersiz detaylar, medya giriş yönlendirmesi, işlem odaklı E-Service ve noindex tercihi işaretli dil sürümleri dışarıda kalır. Güvenilir son düzenleme zamanı bulunmayan kayıtlarda `lastmod` üretilmez. Kayıt türlerinde ayrı yayımlama durumu bulunmadığından, geçerli başlığı ve slug'ı olan ve public sayfanın gösterdiği kayıtlar listelenir.

## Önbellek, güncellik ve arızalar

D1 sorguları `no-store` kalır. React istek içi memoizasyonu sayfa, metadata ve JSON-LD'nin aynı okuma sonucunu paylaşmasını sağlar. İstekler arasında SEO önbelleği tutulmadığı için admin kayıtlarından veya doğrudan D1 değişikliğinden sonra sonraki origin isteği güncel veriyi okur. Public rewrite yanıtları ve sitemap için `no-store` uygulanır. Cloudflare'de HTML veya sitemap için bu başlığı geçersiz kılan bir **Cache Everything** kuralı varsa kaldırın. R2 görsellerinin geçerli URL ve önbellek davranışı mevcut medya rotasına bağlıdır.

Rota kaynağına erişilemediğinde kanonik hostta proxy, sitemap kaynaklarına erişilemediğinde sitemap endpoint'i `503` ve `Retry-After: 60` döndürür. Geçici hata boş başarılı sitemap olarak sunulmaz. İndekslenen ortamda SEO içerik okuma hataları hata olarak yükseltilir. Kesinti sırasında son başarılı veriyi sunan kalıcı bir önbellek eklenmedi. Rota okuyucusu geliştirmede mevcut yerleşik fallback davranışını korur.

## Yayın yapılandırması

1. Üretim sunucusunda `SEO_SITE_URL` değerini bu Next.js sitenin gerçekten yayınlandığı tek HTTPS origin olarak ayarlayın. Geliştirme, staging ve farklı hostlarda indeksleme kapalıdır. Yerel ayarlarda bu değer tanımlı değildi. Proje belgesindeki test alan adı üretim adı olarak varsayılmadı.
2. Eski detay slug'larını takip etmek için önce `data/d1/seo-slug-aliases.sql` dosyasını hedef D1 veritabanına uygulayın. Ardından sunucuya `SEO_SLUG_HISTORY=1` ekleyin. Yönetim panelinden sonraki slug değişiklikleri mevcut içerik işlemiyle birlikte kaydedilir. Eski adres kayıt kimliğinden en güncel slug'a çözülür. Migration canlıya uygulanmadı. Etkinleştirme öncesi değişikliklerin ve panel dışında yapılan doğrudan slug değişikliklerinin geçmişi otomatik oluşmaz.
3. Google Search Console'da kanonik HTTPS mülkünü doğrulayın ve `/sitemap.xml` gönderin. URL Denetleme aracında her dilden bir sayfayı ve bir detay kaydını açıp canonical ve indeks engellerini kontrol edin. Rich Results Test ile makale ve ürün örneklerini değerlendirin.
4. Yeni bir sayfa eklerken kalıcı kimliğini, dört public adresini ve SEO içerik okuyucusunu kayıt edin. Yeni bir detay tipi için locale'ler arasında sabit kayıt kimliği kullanın ve sitemap adaptörüne ekleyin. İç bağlantı üretiminde mevcut SiteLink ve rota yapılandırmasını kullanın.

## Doğrulama ve açık kalanlar

- `npm run build` ve `tsc --noEmit --incremental false` geçti. SEO çekirdeği, admin editörü, proxy ve layout için hedefli ESLint geçti. Proje genelinde `npm run lint`, yedek klasörleri ve mevcut kaynak dosyalarındaki lint hataları nedeniyle başarısız oldu.
- D1 bağlantısı, site rota kaydı ve dört dilde blog, haber, ürün ve çözümlerin içerik bölüm sayıları salt okunur doğrulandı. Üretim modunda çalışan yerel sunucuda D1 ile oluşturulan sitemap'te 260 benzersiz adres ve karşılıklı hreflang ilişkileri kontrol edildi.
- Hakkımızda sayfasının dört dilinde HTML lang, canonical, Open Graph ve indeksleme durumu kontrol edildi. Googlebot ve Twitterbot kullanıcı aracıyla blog, haber, ürün ve çözümden birer detay örneğinin canonical ve JSON-LD çıktısı doğrulandı. Geçersiz blog slug'ı 404 döndü. Açık dil öneki, çerezi ve eski dil parametresini geçersiz kıldı.
- Yanlış token kullanılan ayrı yerel süreçte sitemap, Hakkımızda ve blog detayı tekrar denenebilir HTTP 503 döndürdü. SQLite bellek testinde slug geçmişi migrasyonu ve upsert doğrulandı. D1 üzerinde üretim içeriği eklenmedi, silinmedi veya yeniden adlandırılmadı.
- Canlı deploy, gerçek CDN davranışı, R2 görsellerinin tamamının dışarıdan erişilebilirliği, Search Console, zengin sonuç uygunluğu ve canlı admin kaydetme senaryoları doğrulanmadı. Sayfa şablonlarının tamamına yönelik semantik HTML, alt metin, navigasyon ve Core Web Vitals denetimi bu teslimde tamamlanmadı. CMS'de çeviri hazır veya taslak durumu alanı bulunmadığından diller için ayrı özgün çeviri garantisi verilemez.

## Başvuru kaynakları

- [Next.js generateMetadata](https://nextjs.org/docs/app/api-reference/functions/generate-metadata)
- [Google Search Central: yerelleştirilmiş alternatifler](https://developers.google.com/search/docs/specialty/international/localized-versions)
- [Google Search Central: sitemap oluşturma](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)

## Eklenen dosyalar

- `SEO-REPORT.md`
- `data/d1/seo-slug-aliases.sql`
- `src/app/robots.ts`
- `src/app/sitemap.xml/route.ts`
- `src/lib/server/seo-site.ts`
- `src/lib/server/seo.ts`

## Düzenlenen dosyalar

- `src/app/layout.tsx`
- `src/proxy.ts`
- `src/features/admin/PageLinksEditor.tsx`
- `src/lib/routing/config.ts`
- `src/lib/server/about-store.ts`
- `src/lib/server/career-store.ts`
- `src/lib/server/contact-store.ts`
- `src/lib/server/digital-page-store.ts`
- `src/lib/server/digital-page-handlers.ts`
- `src/lib/server/routing-store.ts`
- `src/app/about-us/page.tsx`
- `src/app/all-products/page.tsx`
- `src/app/blog/page.tsx`
- `src/app/blog-detail/page.tsx`
- `src/app/career/page.tsx`
- `src/app/contact/page.tsx`
- `src/app/foundry/page.tsx`
- `src/app/green-pump/page.tsx`
- `src/app/news/page.tsx`
- `src/app/news-detail/page.tsx`
- `src/app/product-detail/page.tsx`
- `src/app/quality/page.tsx`
- `src/app/solutions-detail/page.tsx`
- `src/app/sustainability/page.tsx`
