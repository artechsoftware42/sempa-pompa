# SEMPA Content Studio

- Login: `/admin/login`; editor: `/admin/pages/about-us`.
- Credentials: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, and `ADMIN_SESSION_SECRET` in `.env.local` (or the hosting environment). No credentials are included in the browser bundle.
- D1 connection uses the existing `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_D1_DATABASE_ID`, and `CLOUDFLARE_API_TOKEN` server-side only.
- About Us supports `tr`, `en`, `es`, `ru`. Public previews use `/about-us?lang=en` (default: English).
- Drafts are retained across language and section switches within About Us. The sticky header Apply action saves all changed section/language records atomically; Cancel discards all pending drafts. Revision checks reject the complete batch if any record changed concurrently. Card counts follow the Notion specification; the gallery supports independent additional photos.
- Global Presence retains its shared Sempa Global reference and links to its active Componentler editor. Newsletter, header and footer remain separate shared content.
- New uploads are stored in Cloudflare R2 under `library/`. Configure `R2_BUCKET_NAME`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, and the existing `CLOUDFLARE_ACCOUNT_ID` in the server environment. R2 credentials require Object Read & Write for that bucket. They are never exposed to the browser. See `docs/r2.md`.
- Previous local uploads are still readable from `MEDIA_UPLOAD_DIR` (default `.data/media`) and appear alongside `public` assets. Existing files are not deleted or silently moved. New uploads never fall back to local disk when R2 is unavailable.
- The editor's scrollable media library includes existing `public` assets and uploaded files, filtered by image/video fields. Fields expose upload and library selection without manual URL inputs. The library tab accepts multiple files and ZIP imports, with inline previews for images/video and attachment downloads for other types; the page picker filters images/videos. Replacing a field never deletes the previous physical file.
- Terminal D1 maintenance scripts are retained. The original seed command refuses to overwrite edited nonempty content.

## Website language selection

The header selects `en`, `tr`, `es`, or `ru` using `?lang=` and stores the preference in the `sempa_language` cookie. URL selection takes precedence over the saved preference; English is the default. Language changes preserve other query parameters, hash anchors and scroll position. About Us reads the selected D1 locale; other pages retain their current content until their localized data is connected.

## Shared media rule

All uploaded icons, images, GIFs, videos and other media are shared across languages unless the user explicitly requests localized media. Each section shows media controls only in its bottom **Görseller** block. Localized text lives in `about_us`; shared media lives once per section in `about_us_media`. The read adapter combines them for the existing page components. Gallery items (including their IDs and alternative text) are managed in the shared media block. Backups taken before migration remain under `.tmp/d1-backups`.

The save API receives `updates` for translated text and `mediaUpdates` for shared media, each with independent revision checks. Draft media updates appear in every language immediately; Apply persists the single shared media record. Existing page layout and media assets are preserved.

## Library deletion

Uploaded R2 and legacy uploaded files can be deleted from the library after a usage check and explicit confirmation. The server checks saved About Us text/shared media and explicit references in the current site's source content. Used assets are blocked with page and section names. A failed usage lookup prevents deletion. Source-controlled public assets remain read-only in this upload-management UI.

The `media_deletions` table records deletion reservations/tombstones. About Us saves check those markers both before and inside their D1 transaction, preventing a concurrent save or stale draft from assigning an asset being deleted. Storage failures release the reservation. R2 multi-delete errors are checked before reporting success.

Alternative-text fields are intentionally absent from the admin editor, per the user's rule. Accessibility labels remain internal; do not reintroduce editor fields unless explicitly requested.

## Sempa Global

`/admin/components/sempa-global` edits the existing shared component used on Home, Global and About Us. The About Us → Küresel Varlığımız panel and the Componentler tab link to it. Texts/statistics/button labels have independent `tr/en/es/ru` records in `component_content`; images and videos have one common `component_media` record. Both use the key `sempa-global`. Initial values preserve the current English design; other languages have editable initial translations. Existing per-page Apply destinations remain controlled by the component's page props.

The editor reuses sticky actions, language draft preservation, search and bottom Görseller controls. The public component loads its current saved values through `/api/content/components/sempa-global` and follows the site's language selector, retaining its existing fallback/layout/motion. Updates require no rebuild. Media usage checks include all three consuming pages and block deletion and stale assignments.

## Career

Editor: `/admin/pages/career`; public page: `/career?lang=en` (also tr/es/ru). The three sections follow Notion's approved Career definitions (saved with original URLs in `data/d1/career/notion-source.json`): Giriş, Açık Pozisyonlar, Başvuru Formu.

`career_content` holds twelve independently localized text records. `career_media` holds one shared media record per section. Media controls remain at the bottom; there are no alternative-text inputs. Uploaded media uses the same R2 library and usage/deletion protection as About Us and Sempa Global.

Vacancies support add/remove/edit, stable IDs, title, department, employment type, location, description and search keywords. The two filters derive unique values from those same localized vacancy records. The displayed count and application position options share the records; Apply selects the vacancy in the form. Search normalizes accented Latin letters, Turkish dotted/dotless i and Cyrillic case.

All form headings, labels, placeholders, option labels, help/error messages, consent link/text, HR email and submit label are editable. Field names, original option values, required-field validation, maximum three competencies and PDF/DOC/DOCX up to 10 MiB remain code-owned. Applications now submit to the private resume/application endpoint described below.

Initial English text follows the page and approved Notion records, with later user-requested changes applied (including removal of the hidden selected-count suffix and enabling resume submission). Turkish, Spanish and Russian have separate editable initial translations. Shared Newsletter content remains controlled by its own component.

## Career resume uploads and incoming applications

- The native resume chooser/drag-drop accepts PDF, DOC and DOCX up to 10 MiB. Client validation uses the extension rather than rejecting valid files for missing/generic MIME labels; the server validates signatures (and DOCX package entries).
- Clicking Submit Application sends the completed form and one resume to `/api/career/applications`. The server validates required fields, consent, current position IDs, stable education/experience values and at most three valid competencies. Request bodies are bounded to 12 MiB; file size remains 10 MiB.
- Application records live in `career_applications`. Files are AES-256-GCM encrypted before storage at `career-resumes/<id>.bin` in R2, outside the library prefix. No applicant file URL is returned publicly. No email notifications are sent.
- `CAREER_RESUME_ENCRYPTION_KEY` is a base64 32-byte key configured in ignored `.env.local`. Set the **same key** on Hostinger before publishing. Back it up securely and retain it for existing files; changing/losing it prevents old resumes from being decrypted. Never expose or commit it.
- `/admin/career/applications` lists applications and profile details. `/api/admin/career/applications/<id>/resume` requires an admin cookie, decrypts the file and returns an attachment with private/no-store headers. Both are linked from the Career editor.
- Uploads use request IDs plus a content fingerprint to make retries idempotent. Pending failures attempt to remove both file and record. A database-side per-IP-hash hourly ceiling limits upload abuse; raw IPs are not stored.
- The hidden “competencies selected” suffix and its CMS field were removed at the user's request. The visual count and the limit warning remain.


## Contact

Editor: `/admin/pages/contact`; public page: `/contact?lang=en` (also tr/es/ru). Approved Notion sources are saved in `data/d1/contact/notion-source.json`. Five active sections: Giriş (including Logistics), Genel Merkez, Ofisler, Satış Ekibi, İletişim Formu. The deleted standalone Logistics section is not recreated.

`contact_content` stores 20 localized text records. `contact_media` stores five shared media/settings records. Photos, icons, videos and map coordinates/display modes are shared across all languages and edited in bottom Görseller controls, without alternative-text fields. Telephone, email and directions links derive from saved values. Istanbul/Egypt remain placeholders until real details are entered.

Sales region labels can change without changing their stable filter IDs. Contacts can be added/removed. All includes every contact; global assignments appear in international divisions, North Africa includes Africa, and Asian Pacific includes Asia. Form labels, consent, shared required-field error and sending/success/error messages are editable; required keys and validation rules remain fixed.

Messages submit to `/api/contact/messages`. Up to five PDF/JPG/JPEG/PNG/DOC/DOCX files are accepted, 10 MiB each and 25 MiB combined (27 MiB multipart body). Signatures are checked server-side. Consent and required fields are validated. D1 `contact_messages` stores records; R2 `contact-attachments/<id>/<index>.bin` stores AES-256-GCM encrypted files, outside the media library. The existing `CAREER_RESUME_ENCRYPTION_KEY` also protects these attachments; preserve the same key in hosting. Request IDs/fingerprints prevent duplicate retries; per-IP-hash rate limits apply. Contact notifications now use Cloudflare Email Sending and the persisted contact_mail table; see docs/email.md. Career mail behavior is unchanged.

Incoming messages and authenticated file downloads: `/admin/contact/messages`, linked from the editor. Contact CMS media participates in library deletion protection; private inbound attachments do not appear in the library.

Contact validation: production build, TypeScript and targeted ESLint passed. Integration checks covered four public locales, 20 CMS records, independent localized edits/shared maps and images, optimistic conflicts, fixed-ID/coordinate validation, R2 upload/usage/deletion protection, required consent/file signatures, idempotent form submission, encrypted storage, admin-only download, and messages without attachments. Temporary CMS edits and test messages/files were restored/removed. Browser visual verification was not performed.


## E-mission and E-service

Editors: `/admin/pages/e-mission`, `/admin/pages/e-service`; public routes support `?lang=en|tr|es|ru` and the existing header language cookie. Notion source snapshots and SQL schemas are in `data/d1/e-mission` and `data/d1/e-service`. `node scripts/seed-digital-pages.mjs` initializes missing records only; it never overwrites existing text/media.

E-mission uses `emission_content` (12 localized records) and `emission_media` (three shared records). Active sections: Giriş, Kartlar, Tavizsiz Performans. The two deleted Notion sections are not recreated: their content is consolidated in the editable cards list. Cards can be added/removed, each with a single title, subtitle and body text; blank lines and line breaks are supported inside that one body field. Visual variants remain layout-owned. The closing component exposes only its title and description.

E-service uses `eservice_content` (16 localized records) and `eservice_media` (four shared records). Active sections: Giriş, Dijital Servis Avantajları, Servis ve İş Ortaklığı Formları, Kesintisiz Akış. The older Green Pump hero record incorrectly linked from this Notion page is excluded because it belongs to another public page. Four advantage cards retain fixed IDs/count and shared icons. Each form tab has editable labels, placeholders, addable option lists with stable IDs and support number; common contact fields and Send copy are managed once. Telephone links derive from the saved support number. Tab input drafts remain separate. The existing Turkish phone format and fixed validation rules remain code-owned. Form submission remains inactive, as explicitly described in the Notion specification; its informational message is editable and localized. This content integration does not send requests or emails.

All page media lives in bottom Görseller controls and is shared across languages. No alternative-text editor fields are introduced. Text fields use separate EN/TR/ES/RU records with English as the public default. Existing layout, animation timing and shared newsletter ownership remain intact. Generic page handlers use whitelisted table names, optimistic revisions, transactional updates and media-deletion tombstones. Media deletion usage checks now include both pages.

Validation: production build, TypeScript, targeted ESLint and whitespace checks passed. Integration checks covered both protected admin editors/APIs, all four public locales, localized text/shared media edits, dynamic E-mission cards, fixed advantage/option IDs, stale revisions, unsafe media rejection and R2 usage/deletion protection. Existing About Us, Career, Contact and Sempa Global CMS endpoints remained healthy. Test edits and uploaded assets were restored/removed. Default media paths were verified on disk. Browser visual verification was not performed.


## FAQ

Editor: `/admin/pages/faq`; public page: `/faq?lang=en|tr|es|ru`. Three Notion sections: Giriş, Soru Kategorileri, Sorular ve Cevaplar. Source snapshots and schema are in `data/d1/faq`. `faq_content` stores twelve localized records; `faq_media` has three empty shared records because these sections have no editable media. The seed command also initializes FAQ without overwriting existing records.

Categories, questions and answer items support add/remove/edit. Category numbering is generated from the saved order. A question selects a saved category by stable ID; label changes preserve the relationship. The two repeated category titles from the source remain distinct records pending real editorial content. The eight repeated placeholder questions are replaced with the single real example described by Notion, containing five answer items. Desktop category buttons and the mobile/tablet category selector filter the questions; empty-category copy is editable. Existing accordion and entrance animation timings are retained.

Deleting a used category requires moving or removing its questions in the same save. All language relationships are checked against merged pending drafts, and an additional transactional snapshot guard prevents concurrent question/category changes from producing orphan references. Duplicate IDs, unknown categories and empty questions/answers are rejected. No alternative-text fields or unrelated hero media are introduced.

Validation: authenticated editor/API, all four public locales, single example rendering, category/question/answer updates, independent translations, numbering, optimistic conflicts, orphan/duplicate-ID rejection, atomic move/delete and empty states passed integration checks. Test edits were restored. Existing About Us, Career, Contact, E-mission, E-service and Sempa Global CMS endpoints remained healthy.


## Career editor cards

Only addable Career list items use initially collapsed editor cards. Fixed text groups, filter settings and fixed option lists remain expanded. Summaries identify positions by title with department/employment/location metadata. A chevron expands each card; removal actions stay separate. Bright mint-to-turquoise surfaces become slightly darker with sibling order and nesting depth. Searches expand matching groups automatically and hide unrelated repeated items. This pattern is currently enabled for Career only and is reusable for future inner admin sections. Shared-media controls remain together at the bottom.

The redundant department-label and employment-type-label inputs are hidden from the Career vacancies editor; their existing stored values remain internal for accessible public filter labels. Position department/employment data and public filter behavior are preserved. TypeScript, targeted ESLint and authenticated editor rendering checks passed.


## Career application editor organization

The application editor separates the page heading from the numbered form body. The existing single-open-role note comes first, followed by target position, personal/contact fields, education/experience, competencies, CV text and cover letter. Each personal field's display text and example appear consecutively. KVKK/consent, contact email and submission copy are grouped after a visual gap. The redundant target-position label is not exposed in the editor; legacy target label/general-label values remain in storage for compatibility with previously deployed clients.

`target.options` supplies addable extra application choices, including the existing general-talent choice. Open vacancies remain automatically available; Apply still selects their stable IDs. Education, experience and competency option arrays now support add/remove/edit. Option IDs remain internal and unique. `competencies.maxSelections` is editable (integer 1–100); selection/counter/error templates use `{count}` and `{limit}`. Both the public form and submission API enforce the saved locale's selection limit. CV type/size/encryption/storage and mail behavior are unchanged.

Shared application media includes resume, privacy-check, contact and submit icons in addition to the existing team image. Controls stay at the bottom Görseller area; icons are common to all languages. Local defaults are in `public/career/icons`. `node scripts/migrate-career-form.mjs` adds missing settings/media and backs up existing D1 application content under `data/d1/career/backups`; existing edits and media are preserved.

Integration verification covered extra target/education/experience/competency choices, independent language records, numeric limits, 0/5 counter, five accepted/six rejected competencies, successful existing private CV processing, shared icon edits and deletion protection. Test uploads/application records and temporary CMS changes were cleaned up.


Fixed About Us corporate-culture cards now follow the global purple, initially collapsed card rule. FAQ addable categories, questions and answer items use the same initially collapsed cards with search-driven expansion. Fixed FAQ fields remain open. Career-specific addable option rules and its application editor remain scoped to Career.


## Global admin card semantics and dynamic Contact lists

All list-item editor cards are initially collapsed. Turquoise identifies addable/removable items; reddish-purple identifies fixed items whose text remains editable. This applies across the existing page editors, including fixed Contact hero logistics cards, corporate-culture cards and fixed feature cards. Search expands matching items. Contact's first sales-region record (`all`) is always purple and cannot be removed or moved; only its label is edited. Remaining regions and sales contacts use turquoise cards, separated by dividers.

Contact office records now support add/remove/edit. New office IDs automatically receive map coordinates/display-mode and map-image slots in shared media. Shared map slots are retained while any locale still references the office ID. Localized office text remains independent. Validation accepts variable office/media keys, rejects duplicate office IDs and requires a map/image slot for each office. Public office cards consume the saved list; empty phone/email/address values do not generate empty links/rows.

Sales regions now support add/remove/edit after the protected All record. Contacts select those current region IDs. Removing an in-use region requires moving or removing its contacts in the same save. Public sales-filter rows are generated from the current region list while retaining the original default grouping; custom filters match assigned contacts and shared international/global contacts. Existing Africa/Asia aliases are retained.

The Contact form editor is separated into heading, contact fields, shared required-field warnings, project information, project details, attachments, consent, and submit/feedback groups, using consistent dividers. Its data and public validation rules are unchanged.

Integration checks covered new/edited offices, shared maps, per-language office text, duplicate-ID rejection, new regions/people, public filter data, protected All, in-use region rejection and atomic removal. Temporary edits were restored; existing editor routes remained healthy.


## Shared turquoise-card ordering and office coordinates

All addable (turquoise) editor list items now use `SortableEditorList`: a dedicated pointer handle supports mouse, touch and pen dragging, an insertion marker and edge auto-scroll. Keyboard Arrow Up/Down and Home/End provide equivalent ordering. Purple fixed items have no handle and retain their original slots, including Contact's protected All region. Reordering is disabled while a section search filters the list; clear search to reorder the complete list. Primitive item keys are reconciled so editing and moving answer/tag rows retain their accordion state.

The shared root reorder callback moves the full item, including any attached media, rather than moving only translated text. Shared photo lists retain media ownership and synchronize through the existing shared-media mechanism. Ordering is saved with the existing Apply action and optimistic revisions. New turquoise lists using the shared editor inherit this behavior.

Office latitude and longitude now appear inside the relevant turquoise office card. Values remain in shared `maps`, not localized office text, and propagate to all language drafts. Duplicate coordinate inputs are hidden from the bottom shared-map settings; map display mode and uploaded images remain there. Shared office-map key order is kept stable when only the office text list is reordered.

Verification included a real browser pointer drag, cancellation of the unsaved order, visible in-card coordinate editing and cross-language draft synchronization. Algorithm tests covered primitive/object/media ordering, immutable source data, stable primitive row keys and protected slots. API checks covered persisted office/region order, all-language coordinates, public order and protected-All validation. Temporary edits were restored using optimistic revisions.


E-mission's Home-link text is no longer exposed in the hero editor; its existing value is retained internally for the public breadcrumb. E-service form tabs now have dedicated editor groups: each tab label is first, followed by divided model, serial/certification, request type/options, location, details and phone-support groups. Common contact fields and submission copy are separate. Both option lists use turquoise addable/removable/sortable cards; saved options require nonempty labels and unique internal IDs, with at least one option per tab. The public form initializes from the first saved option and falls back safely when a previously selected option is removed. Existing inactive-submission behavior is preserved.

Verification covered adding/removing/reordering E-service options, public first-option initialization, per-language isolation, empty-list/duplicate-ID rejection and restoration of temporary content edits.


## Foundry content management

`/admin/pages/foundry` edits nine Notion-backed sections. `foundry_content` contains separate en/tr/es/ru text records; `foundry_media` stores shared images, route/piece icons, videos and catalog PDF. Existing English content initializes the language records independently; translations can then be entered in the editor. Seed with `node scripts/seed-digital-pages.mjs` (existing records are preserved). The source snapshot is `data/d1/foundry/notion-source.json`.

Hero route/capacity cards, facility overlays and four machining stages are fixed purple cards. Production table rows, printing/scanning cards, material cards in both routes, casting filters/parts, quality rows and document package options are turquoise and support add/remove/reorder. Columns and finishing stages remain fixed. Casting parts reference stable filter IDs; in-use filters cannot be removed without reassigning/removing their parts. All Castings remains a protected automatic reset filter whose text is editable.

Printing and casting media use stable card-ID buckets shared across all languages. New cards receive image slots; slots remain while another locale references that card. Labels in Görseller use card titles instead of technical IDs. Printing/scanning cards alternate left/right by their saved index. Furnace text is shared between the hero and material-route indicator. The engineering analytics section is now populated and editable; see Foundry engineering analytics below.

Catalog PDF selection/upload is in Görseller, using the PDF-filtered library; no URL or alternative-text input was added. Media usage/deletion protection includes both Foundry tables. API saves validate fixed schemas/IDs, dynamic lists, filter relations, media and optimistic revisions.

Verification: `node scripts/verify-foundry.mjs` backs up current content, checks all 36 records, fixed slots, editable analytics, addable lists, shared media/locale isolation, reordering, stale revisions and public rendering, and restores its temporary edits. It requires a running localhost server and local admin/D1 configuration. TypeScript, targeted ESLint and production build are checked separately.


## Global content management

/admin/pages/global edits the six approved Notion sections: hero, international case studies, partnership/logistics, export corridors, shared global presence and export inquiry. global_content contains independent en/tr/es/ru text records; global_media stores language-independent images/icons and the optional certificate PDF. Seed with node scripts/seed-digital-pages.mjs without replacing existing records. The Notion snapshot is in data/d1/global/notion-source.json.

Hero statistics, logistics blocks and export-corridor cards are fixed purple cards. Case-study sectors and projects are turquoise, initially collapsed, addable/removable and sortable. Each project references a stable sector ID and owns its hover title/model/summary/specification. In-use sectors cannot be removed without reassigning/removing the affected projects. All Sector is an automatic reset filter with editable text. The shared View All text/link is edited once after the project list; an empty Notion link falls back to the existing partnership desk anchor.

Project image slots use stable IDs and remain shared across locales when projects are reordered or translated. Slots remain while another language references the project. Media labels use known card/country names from all locale records, with the selected locale taking precedence. Media usage/deletion protection includes both Global tables. Certificate upload/library controls stay in the bottom Görseller area, and an unset certificate links to its existing preview image.

The hero's country count comes from the existing Sempa Global component, rather than creating a duplicate country-count input. Hero {countries} and {continents} placeholders reuse that component value and the fixed Continents Covered card value. The Global Presence editor redirects to the component editor. Existing Sempa Global content/media and its animations are unchanged.

Public Global rendering consumes the saved records. Search matches country, year, category, project copy, technical hover copy and sector. Filtering uses saved sector IDs. Default English line breaks and original icon transparency compensation stay in layout-only metadata; CMS titles/descriptions are single text fields. The ocean-route title animation rebuilds for the saved title. Existing responsive classes, smooth background transitions and wave markers are preserved.

The export-inquiry editor separates heading, contact labels and consent/submission copy with dividers. Field names, input types and autocomplete mappings remain fixed. This content integration preserves the existing inactive-submission message; it does not send export enquiries.

Verification: node scripts/verify-global.mjs snapshots current content, checks all 24 records, fixed slots, addable sectors/projects, sector relations, locale isolation, shared images/PDF, ordering, stale revisions, common CTA, form labels and public rendering, then restores temporary edits. Browser checks covered turquoise project creation, the component-editor reference, live search and Fire Protection filtering.


## Global and Foundry localization correction

Global and Foundry now include actual Turkish, Spanish and Russian translations in addition to the existing English content. Translation catalogs are stored in data/d1/global/translations.json and data/d1/foundry/translations.json; localized defaults and D1 text rows are both updated. IDs, sector/filter relations, model/standard codes, numeric values, links and shared media remain unchanged. Global Presence reference records remain empty. Foundry analytics was subsequently populated as described below.

node scripts/localize-global-foundry.mjs performs a dry run; --apply snapshots original text/media under each page's backups folder and atomically updates only fields that still match the original English default. Records are matched by stable IDs, including reordered lists. Custom text and custom items are preserved, English/media are checked unchanged, placeholders are validated and repeated runs produce no pending changes. No environment secrets are logged or stored in backups.

Verification covered all eight public page/locale combinations using node scripts/verify-page-locales.mjs, plus both existing admin integration suites. Browser checks confirmed Turkish Global copy, switching to Spanish through the header, Russian Foundry headings and Turkish text in the Foundry admin editor. Shared header/footer/newsletter content and the deferred analytics implementation are outside these page-content records.

## Foundry engineering analytics

The engineering_analytics section contains localized headings and five panels: alloyComparison, meltingThermalCycle, sandEcology, printBreakeven, and metrologyDeviation. Existing grade-level reference measurements were moved from the page into D1 without changing their values. The idempotent scripts/seed-foundry-analytics.cjs only initializes empty records and backs them up first.

Alloy parameters, metals, chart tick marks, and explanatory cards use the shared turquoise sortable lists. A parameter has a stable ID, translated label/title/description/unit, numeric axis bounds and editable tick marks. Each metal has two optional reading strings per parameter ID: one filled slot renders a normal bar; two filled slots render the lower bar plus the orange range extension; both empty render the localized unavailable label. Adding/removing parameters creates/removes the corresponding reading slots for every metal and locale. Reordering never reassigns measurements by array index. Numerical data, limits, tick values, melt duration/capacity, reclamation percentage and metrology accuracy are shared across all languages; copy remains localized. Validation rejects reversed ranges, nonfinite numbers, mismatched reading keys, invalid axes and out-of-bounds readings.

Metrology media remains in the bottom shared Görseller area. The public alloy chart computes bar widths and gaps from the number of metals. The print breakeven panel retains its cost calculator, with editable labels and result text using {count}. Run node scripts/verify-foundry-analytics.cjs to verify structural/numeric synchronization and restoration of temporary edits.

## Global literal copy and certificate preview

Global hero numbers and copy are directly editable strings, including the Export Destinations statistic value. The previous country/continent placeholders are no longer supported by the renderer or shown as editor guidance. scripts/migrate-global-literal-copy.cjs backs up current D1 text/media and converts existing tokens to their current numbers without overwriting other copy or uploads. The Sempa Global component remains independently managed.

Partnership copy keeps the English line rhythm in every locale, balancing translated lines and fitting them to the desktop text bounds; mobile/tablet copy flows normally. Certificate labels retain their normal size. Case-study View All links grow with translated labels and reserve space for the animated orb. The certificate trigger opens a native modal dialog with the shared uploaded certificate image or PDF, a frame, localized close control, Escape/backdrop dismissal and restored scrolling/focus after close; it no longer opens a new tab.

## Green Pump

Editor: /admin/pages/green-pump; public page: /green-pump?lang=en|tr|es|ru. The seven Notion sections are stored in data/d1/green-pump/notion-source.json: Giriş, Enerji Verimliliği, Pompa Verimlilik Avantajları, Karbon Ayak İzi, Sürdürülebilir Üretim, Uzun Ömürlü Ürünler, Yeşil Pompa Yaklaşımı. greenpump_content has 28 translated records; greenpump_media has seven shared records. Seed with node scripts/seed-green-pump.cjs; existing records are backed up and never overwritten. The general digital-page seed includes the same tables.

Fixed hero, advantage, carbon-insight, mantra, orbiting-metric, product and approach cards are purple and initially collapsed. Energy tags and manufacturing-benefit cards are turquoise and support shared add/remove/reorder across EN/TR/ES/RU. Translated text stays independent. The carousel computes its count and clone positions from the saved list; empty and single-item lists are supported. The first comma in the long-lasting-products title inserts one line break, with an explanation in the editor. Existing timing, gradients, gesture handling and media treatments are retained. All icons, images and videos are edited in the bottom Görseller area, once for all languages. Media usage and deletion protection include the Green Pump tables.

Verification: node scripts/verify-green-pump.cjs covers all 28 records, fixed-card guards, shared list operations, shared media, independent translations, stale revisions, an empty carousel and all four public languages; temporary edits are restored. Browser checks cover the editor, a card appearing in a second language, cancel, the first-comma explanation, translated protocol details, carousel navigation and mobile page width. TypeScript, targeted ESLint and production build are checked separately.


## Tarihçe / History

`/admin/pages/history` Notion’daki Giriş ve Dönüm Noktaları bölümlerine bağlıdır. EN/TR/ES/RU metinleri `history_content`, ortak arka plan ve tecrübe ikonu `history_media` içinde tutulur. Medyalar yalnızca en alttaki Görseller alanından düzenlenir.

Dört dönüm noktası sabit mor karttır: dönem başlığı, etiketi ve açıklaması değiştirilebilir. Her dönemin içindeki tarih kartları turkuazdır; eklenebilir, silinebilir ve sürüklenerek sıralanabilir. Kart yapısı ve yıl değerleri dört dilde birlikte kaydedilir; mevcut çeviriler korunur. Sitede kartlar yıl sırasıyla gösterilir, aynı yıl içindeki kartlarda paneldeki sıra kullanılır. Mobil/tablet ilk kronolojik kartla başlar. Tarih bağlantıları seçili dili korur.

Tecrübe ön yazısı küçük fontla, devamındaki metnin son kelimesi ince fontla gösterilir. Mevcut PREVIEW örnek kartları ve örnek olduklarını belirten açıklamalar korunmuştur.

İlk kurulum: `node scripts/seed-history.cjs` (mevcut kayıtları değiştirmez). Kaynak: `data/d1/history/notion-source.json`. Doğrulama: `node scripts/verify-history.cjs`; geçici test değişiklikleri sonunda geri yüklenir.


## I’m Pump Technology

`/admin/pages/im-pump-technology`, Notion’daki Giriş, Mühendislik Kimliği, Temel Yetkinlikler, Uluslararası Standartlar ve Üretim Süreçleri bölümlerini yönetir. EN/TR/ES/RU yazıları `impump_content`, ortak görseller ve videolar `impump_media` tablolarında tutulur. Üç kimlik kartının ikonları, logo, altı üretim fotoğrafı ve iki video yalnızca en alttaki Görseller alanından değiştirilir.

Üç kimlik kartı, dört yetkinlik kartı ve altı üretim aşaması sabit mor kartlardır. Özellik maddeleri, standart filtreleri ve standart kartları eklenebilir turkuaz listelerdir; ekleme/silme/sıralama dört dilde ortak uygulanır. Tümü filtresi ilk sırada sabittir. Standart kartında bağlı filtre açılır listeden seçilir. Kullanılan filtre, bağlı kartlar başka filtreye taşınmadan veya silinmeden kaldırılamaz.

Başlık ve açıklamalar mevcut piksel animasyonunu koruyarak otomatik satırlara ayrılır. İngilizce başlıklarda mevcut satır düzeni korunur. Üretim sayfasının kullandığı ortak kaydırma bileşeninin animasyon davranışı değiştirilmemiştir.

Kaynak: `data/d1/im-pump/notion-source.json`. İlk kurulum: `node scripts/seed-im-pump.cjs` (mevcut içeriği korur). Doğrulama: `node scripts/verify-im-pump.cjs`; test sonunda özgün içerik geri yüklenir.


## Buton bağlantıları

Ortak `Hedef bağlantı` alanında önce sayfa seçilir. Sayfa adını seçmek doğrudan sayfaya yönlendirir; yanındaki ok, isteğe bağlı bölüm listesini açar. Masaüstünde üzerine gelerek ve klavyeyle, mobilde oka dokunarak bölüm seçilebilir. Bölüm adları kullanıcıya anlaşılır başlıklarla gösterilir; değer mevcut `/sayfa#bölüm` biçiminde kaydedilir. Kayıt için üstteki Değişiklikleri uygula butonu kullanılır.

Özel/dış bağlantı alanı mevcut harici URL’leri, eski bölüm bağlantılarını ve slug içeren ürün/haber detay bağlantılarını korur. `src/lib/content/link-targets.ts` yalnızca kalıcı, doğrudan açılabilen sayfa bölümlerini içerir; yeni bölüm eklendiğinde gerçek HTML kimliğiyle birlikte bu kataloğa eklenmelidir. Açılır menü kart sınırlarından etkilenmemesi için portal içinde açılır; Escape ve dışarı tıklamayla kapanır.


Global / Uluslararası Projeler: Buton metni bölümde ortak kalır. Her turkuaz proje kartının kendi Hedef bağlantı alanı vardır; yeni projelerde `/news` gelir. Mevcut kayıtların geçişi `node scripts/migrate-global-project-links.cjs` ile yapılır; diğer metinler ve medyalar korunur, tekrar çalıştırıldığında düzenlenmiş proje bağlantıları değiştirilmez.


## Panel sayfa adları ve yenileme

Web Sitesi Sayfaları listesi ve paneldeki sayfa adları URL anahtarlarıyla (`news`, `about-us`, `green-pump` gibi) gösterilir. Bölüm ve dil seçimi admin URL’sinin `section` ve `lang` parametrelerinde tutulur. Yenilemede geçerli bölüm ve dil açılır; geçersiz değerler sayfanın ilk bölümüne ve Türkçeye döner. Scroll yenilemede en üste alınır. Kaydedilmemiş metin taslakları bu mekanizmayla kalıcılaştırılmaz; mevcut kaydetme ve ayrılma uyarıları korunur.

## Media
Notion’daki sekiz bölüm /admin/pages/media içinde dört dilde yönetilir. Turkuaz kayıtlar ve albüm fotoğrafları tüm dillerde birlikte eklenir, silinir ve sıralanır. Görseller, videolar ve dosyalar alttaki ortak Görseller alanındadır. PDF dosyaları henüz verilmediğinden boş bırakılmıştır. Karttaki bağlantı özel View hedefidir; boşsa yüklenmiş dosya hedef alınacaktır. /media/[tab] sayfası artık D1 verilerine bağlıdır; altı sekme seçilen dili korur. View kart bağlantısını, yoksa dosyayı veya kapak görselini açar. Download yalnızca dosya yüklüyse gösterilir. Albümler kendi fotoğraflarını, sıralarını ve fotoğraf sayısını kullanır. Boş listeler güvenle gösterilir.

## Quality
Quality, Notion’daki dört bölümle /admin/pages/quality üzerinden yönetilir; /quality sayfası D1 verilerini ve seçilen dili kullanır. Girişte dört sabit mor kart, diğer bölümlerde eklenebilir/sıralanabilir turkuaz kartlar vardır. Aşama kontrol maddeleri, standartları ve politika maddeleri de tüm dillerde ortak yapıya sahiptir. Tüm görseller alttaki ortak Görseller alanındadır. Kart numaraları, gösterilen sertifika sayısı ve politika ilerleme yüzdesi otomatik hesaplanır. Notion’daki iki aşama ve bir politika örneği kullanılır; eski boş aşamalar veri değildir.

## Sustainability
/admin/pages/sustainability içinde Notion’daki dört bölüm ve dört dil yönetilir; public sayfa D1 içeriklerini kullanır. Fabrikadaki altı kart, ESG sertifikaları ve taahhütler sabit mor karttır. Büyüme maddeleri ortak eklenip sıralanan turkuaz kartlardır; newsletter normal akışta içerikten sonra gelir. Görseller alanındaki 3D Model / Video slotu GLB 2.0 veya MP4/WebM/MOV kabul eder. Tüm görseller, model/video ve yükleme görseli dillere ortaktır. Tek GLB dosyası tüm kaynaklarını içermelidir; harici dosya bağımlılıkları kabul edilmez. Kütüphane API’si /api/admin/media, Media sayfası içerik API’si /api/admin/pages/media olarak ayrılmıştır.

## Sayfa Bağlantıları

/admin/page-links sekmesi 25 ana sayfanın ve 6 Media alt sekmesinin EN/TR/ES/RU yollarını, mevcut genel bölüm bağlantılarını merkezi olarak yönetir. Dil önekleri zorunludur: /en/about-us, /tr/hakkimizda, /es/sobre-nosotros, /ru/o-nas. Ana sayfalar /en, /tr, /es ve /ru şeklindedir. Sayfa adresleri ve bölüm # adları bağımsız düzenlenir; sistemdeki sayfa ve DOM bölüm kimlikleri sabit kalır. D1 site_routing tablosunda main kaydı, dört dilin yollarını ve eski adres geçmişini saklar.

SiteLink, SiteAnchor ve useSiteRouter kayıtlı hedefleri ziyaretçinin diline çevirir; filtre ve slug parametrelerini korur. Header dil değişimi hedef dilin adresine tam sayfa geçişi yapar, böylece önceki dilin istemci önbelleği gösterilmez. Eski ?lang= adresleri temiz dil önekli adrese yönlenir. Adres değiştirildiğinde eski adres yeni adrese 307 yönlenir; eski bölüm adları da doğru bölüme çözümlenir. API, admin, yüklenmiş dosya ve dış bağlantı adresleri değişmez.

Kaydetme işlemi oturum, kaynak ve revizyon doğrulaması kullanır. Aynı sayfa yolu veya farklı bölümlere ait çakışan # adları reddedilir. scripts/seed-routing.cjs mevcut ayarları koruyarak ilk kurulumu yapar; scripts/migrate-route-prefixes.cjs ve scripts/migrate-route-sections.cjs mevcut kayıtları yedekleyerek şema eklemelerini uygular. scripts/verify-routing.cjs gerçek admin API ve localhost üzerinde doğrulama yapar; geçici URL değişikliklerinden sonra orijinal D1 kaydını yalnız test revizyonu hâlâ geçerliyse geri yükler.

## News ve News-Detail

Notion kaynakları: [Haberler](https://www.notion.so/41e20a19942a81f49146fd2f432cf3ff), [Haber Kategorileri](https://www.notion.so/41e20a19942a81898ab4f654ff958947), [news Giriş](https://www.notion.so/41e20a19942a8197ad87c0c8003f148d), [Ortak View Butonu](https://www.notion.so/41e20a19942a812fb365dda1f0bd179b), [İlgili Haberler](https://www.notion.so/41e20a19942a8181bb48dcd2cb222d45).

Güncellemeler > Haberler (/admin/updates/news) tek ortak haber kaydını ve iki sayfanın ortak View All metnini yönetir. Güncellemeler > Haber Kategorileri (/admin/updates/news-categories) yedi başlangıç kategorisini ve her kategori için 0–3 filtreyi yönetir. Her iki ekranda turkuaz kartlar eklenir, silinir ve sürüklenerek sıralanır; bu işlemler dört dile atomik uygulanır. Kullanılan kategori ve filtre silinmeden önce haberlerin seçimi değiştirilmelidir. Kategori değişiminde yalnız yeni kategorinin filtreleri seçilir; filtresiz kategoride alan gizlenir.

Sayfalar > news yalnız Giriş bölümünün üç metnini; Sayfalar > news-detail ortak View metni/ikonu ve İlgili Haberler başlığını düzenler. Habere ait başlık, giriş, tüm paragraflar, alt yazı, slogan, tarih ve albüm metinleri Güncellemeler altında tutulur. Tarihler, slug ve kategori/filtre kimlikleri ortaktır. Renkli, renksiz ve albüm görselleri bölümün en altındaki Görseller alanındadır; dilden bağımsızdır. View, ilgili haberin yüklenen albüm görselini aynı sayfadaki modalda açar. Marka ikonları sabittir.

D1 news_content tablosu altı bölümü dört dilde; news_media ortak medyayı tutar. scripts/seed-news.cjs Notion’daki tek IFAT örneğini ve yedi kategoriyi mevcut kayıtları değiştirmeden oluşturur. Yeni haberlerin createdAt zamanı kaydederken sunucu tarafından atanır; düzenleme veya kart sıralaması bu zamanı değiştiremez. Public liste yeniden eskiye bu zamana göre sıralanır. Büyük kart son yüklenen haberdir; yanındaki üç kart önceki üç haberdir. Kategori seçilince yan liste o kategorilerin son üç haberini gösterir. Kategori başlıkları, sayaçları ve durum filtreleri ortak kayıtlardan hesaplanır. Özet, ilk paragraftan alınır ve üç satırla sınırlandırılır; detay tüm paragrafları gösterir. İlgili Haberler mevcut haberi hariç tutar ve aynı kategorinin son üç kaydını kullanır; başka kategoriden kartla tamamlanmaz. Slugsız news-detail listeye yönlenir, bilinmeyen slug 404 gösterir.

Haber görselleri de kütüphanenin kullanım ve silme korumasına dahildir. scripts/verify-news.cjs gerçek admin API, D1 ve R2 üzerinde ekleme/sıralama/çeviri, ilişkiler, yüklenme tarihi, liste/detay, ortak butonlar, albüm ve kullanılan dosyanın silinememesi senaryolarını doğrular; test sonunda ilk verileri geri yükler ve yalnız testin oluşturduğu dosyayı temizler.


## Blog ve Blog-Detail

Notion kaynakları: [Bloglar](https://www.notion.so/42120a19942a81a0a18dc0251d97acec), [Blog Kategorileri](https://www.notion.so/42120a19942a81ada562d573c2144d56), [blog](https://www.notion.so/41d20a19942a804e95a5f836f67e4b95), [blog-detail](https://www.notion.so/41d20a19942a8014bd8ae22b27aa811e).

Güncellemeler > Blog > Bloglar (/admin/updates/blog), liste ve detay için tek ortak yazı kaydını ve ortak View All metnini yönetir. Blog Kategorileri (/admin/updates/blog-categories) sıralanabilir hashtag kategorilerini yönetir. Bir yazı birden fazla kategoriye bağlanabilir; kullanılan kategori silinmeden önce bağlı yazıların seçimi değiştirilmelidir. Yazı, bölüm, paragraf, madde listesi, liste maddesi ve bölüm fotoğraflarının ekleme/silme/sıralama işlemleri dört dile birlikte uygulanır; mevcut çeviriler korunur.

Her içerik bölümünün tek başlığı ve sıralanabilir paragraf/madde listesi blokları vardır. Kapak ve bölüm sonu fotoğrafları her blog kartının en altındaki ortak Görseller alanında tutulur. Kapak liste ve ilgili yazılarda ortaktır; başlangıçta bölüm fotoğrafı yoktur. Görsellerin kütüphane kullanımı ve silme koruması blog kayıtlarını da kapsar.

Sayfalar > blog (/admin/pages/blog), Giriş başlığı/açıklaması ve üç sayaç etiketini; blog-detail (/admin/pages/blog-detail), görüntülenme etiketi, İçindekiler ve İlgili Yazılar başlıklarını yönetir. Sayaç değerleri otomatik hesaplanır. Liste özeti içerikteki ilk dolu paragraftan türetilir ve üç satırla sınırlanır. İçindekiler bölüm başlıklarından ve sırasından oluşur. İlgili Yazılar mevcut yazıyı dışarıda bırakır; en az bir ortak kategoriye sahip kayıtları tekrarsız gösterir. Liste dört yazılık sayfalama kullanır. Buton hedefleri yazı slugından üretilir; slugsız detay listeye yönlenir, bilinmeyen slug 404 gösterir. Merkezi dil önekli bağlantılar korunur.

D1 blog_content ve blog_media tabloları dört dilde metinleri ve dilden bağımsız medyayı saklar. blog_views sayacı birikimlidir ve sıfırlanmaz; /api/blog/views aynı olay kimliğiyle yinelenen isteği ikinci kez saymaz. Tekrar kontrolü için olay kayıtları yedi gün tutulur; eski olayların temizlenmesi toplamı etkilemez. Görüntülenme değeri admin tarafından düzenlenmez.

İlk kurulum: node scripts/seed-blog.cjs (mevcut kayıtları korur). Notion örneğindeki bir yazı, beş içerik bölümü ve dört kategori dört dilde hazırlanır; veri çıktısı data/d1/blog/notion-defaults.json içindedir. node scripts/verify-blog.cjs gerçek admin API, D1 ve R2 üzerinde dil/ortak yapı, çoklu kategori, içerik blokları, otomatik özet/İçindekiler, sayaç/sayfalama, ilgili yazılar, görseller ve tekrar güvenli görüntülenmeyi doğrular. Test sonunda özgün içerik geri yüklenir, yalnız test dosyaları ve test sayaçları temizlenir.


## Ürünler, Ürün Serileri ve Ürün Kullanım Alanları

Notion kaynakları: [Ürünler](https://www.notion.so/42120a19942a81d8a3c9ceb52a602a6c), [Ürün Serileri](https://www.notion.so/42120a19942a81709f84e8963a2ddd62), [Ürün Kullanım Alanları](https://www.notion.so/42120a19942a819a8defe12906c90b58), [All-Products](https://www.notion.so/41d20a19942a8036be6efbf2762bf05b), [Product-Detail](https://www.notion.so/41d20a19942a8075b896ec6e401c7245), [Pump-Series](https://www.notion.so/41d20a19942a80fd8bd6c4ea9f6982cb). Okunan bölüm içerikleri data/d1/products/notion-source.json dosyasında saklanır.

Güncellemeler > Ürünler (/admin/updates/products), Ürün Serileri (/admin/updates/product-series) ve Ürün Kullanım Alanları (/admin/updates/product-applications) tek ortak ürün kataloğunu yönetir. Ürünler, seriler, kullanım alanları, ürün tasarım maddeleri ve dosya satırları turkuaz, eklenebilir/silinebilir/sıralanabilir kartlardır. Yapısal değişiklikler dört dile atomik uygulanır; mevcut çeviriler sabit kimliklerle korunur. Ürünlerin kullandığı seri veya kullanım alanı, ilişkiler değiştirilmeden silinemez. Slug ve ilişki kimlikleri diller arasında ortaktır.

Her ürünün adı, ortak seriden seçilen seri kimliği, çoklu kullanım alanı seçimi, açıklaması, sabit beş EU/US değer çifti, eklenebilir tasarım maddeleri ve kesit açıklaması vardır. Özellik adları product-detail sayfasının Teknik Özellikler bölümünde bir kez düzenlenir. Ürün adı ve seri adı public gösterimlerde bir boşlukla birleştirilir. Yedi fotoğraf alanı sabittir ve birbirinden bağımsızdır; ilk fotoğraf listede ve detay ilk açıldığında kullanılır. Kesit fotoğrafı ve GLB modeli de ürüne aittir. Tüm medya en alttaki ortak Görseller alanındadır; dil başına yüklenmez. Model seçicisi yalnız GLB kabul eder; model ve görseller kütüphanenin kullanım/silme korumasına dahildir.

Mevcut on ürün korunmuş, Notion’daki ARS / ARS-DD örneği eklenmiştir. Mevcut Booster filtresi ve ürün ilişkisi kaybolmasın diye Notion’daki on seriye ek olarak Booster kaydı korunmuştur. On iki ortak kullanım alanında yazım farkları birleştirilmiştir. Başlangıç teknik örnekleri mevcut detay içeriğinden alınmıştır; gerçek ürünlere özgü teknik değerler yönetici tarafından düzenlenebilir. Birinci kapak dışındaki başlangıç fotoğrafları eski galeride olduğu gibi aynı dosyayı kullanır, fakat slotlar bağımsız değiştirilebilir.

Sayfalar > all-products iki bölümü (Giriş, Sempa Global Katılım), pump-series iki bölümü (Giriş, Sempa Global Katılım), product-detail altı bölümü (Giriş, Teknik Özellikler, Pompa Tasarım Özellikleri, Kullanım Alanları ve İletişim, Kesit Çizimleri, Dosyalar) yönetir. Sayfaların üçü de D1 verilerini ve EN/TR/ES/RU dil öneklerini kullanır. Sonuç sayısı arama ve aktif filtrelerden otomatik hesaplanır. Seri kartları ortak seri kimliğiyle all-products filtresini önceden seçer; Applications başlığı/oku da seçili kullanım alanı kimliğiyle yönlendirir. Alttaki kullanım alanı butonları yönlendirme yapmaz, ortak kaydın videosunu gösterir; ilk seçim Power Plants’tir. Harita görselleri ve noktalarına dokunulmadan dört seçim etiketi ortak kullanım alanlarıyla ilişkilendirilmiştir. Seri görsellerinin normal/siyah dosyaları ve model adları şeridi seriye aittir.

Dosyalar satırları bağlantı değildir: seçili satırın görselini aynı yerde mavi tonlamayla gösterir. İlk satır başlangıçta seçilir; henüz verilmeyen diğer dosya görselleri boş bırakılmıştır. Liste uzadıkça bölüm doğal akışta uzar. Kopyala/Paylaş açık ürün adresini kullanır. Slugsız detay all-products sayfasına yönlenir; bilinmeyen slug 404 gösterir. Ürün görüntülenme sayısı product_views tablosunda birikir; product_view_events aynı olayın yeniden sayılmasını engeller. Eski sabit görüntülenme sayısı kaldırılmıştır.

D1 tabloları: product_content ve product_media. İlk kurulum: node scripts/seed-products.cjs (mevcut verileri değiştirmez). Model adları eski alanıyla oluşturulmuş ilk kayıtlar için node scripts/migrate-product-model-names.cjs güvenli ve tekrar çalıştırılabilir geçiş sağlar. Doğrulama: node scripts/verify-products.cjs; gerçek API/D1/R2 üzerinde çoklu dil, ilişkiler, sabit alanlar, sıralama, bağımsız fotoğraf ve GLB yükleme, dosya koruması, sayfalar ve sayaçlar test edilir. Test sonunda özgün kayıtlar geri yüklenir; yalnız testin yüklediği dosyalar ve test sayaçları temizlenir.

Kariyer başvuruları artık CAREER_NOTIFICATION_EMAIL adresine CV ekiyle bildirim oluşturur. career_mail tablosu teslim kabul/bekliyor/hata/belirsiz durumlarını tutar; admin kariyer başvurularında pending/failed için kontrollü tekrar deneme vardır. Eski kayıtlar topluca gönderilmez.

Newsletter (/admin/newsletter): abone arama, aktif/durdurulan filtreleri, aboneliği durdurma; konu, düz mesaj, PDF/görsel ekleri, alıcı dili ve kalıcı taslaklar. Toplu gönderim doğrulanmış aktif abonelere açılmıştır; kaydedilmiş taslak, alıcı dili, gönderim onayı, kalıcı kuyruk ve alıcı raporları kullanılır. Cloudflare alıcı kısıtları devam eder. Ayrıntılar: docs/newsletter.md.


Blog menüsü Blog Kategorileri ve Bloglar olarak gruplanır. Kategoriler ve blog kayıtları turkuaz; içerik bölümleri açık mavi kartlardır. Hepsi ortak ekleme/silme/sürükleyerek sıralama altyapısını kullanır. Ortak View All metni ayrı Butonlar bölümündedir. Public blog ve ilgili yazılar tarih sırası yerine admin kart sırasını korur. `node scripts/test-blog-editor.cjs` dört dilde sıralama, bölüm işlemleri, medya eşleşmesi ve özet/ilgili yazı kaynaklarını veritabanına yazmadan kontrol eder.


Admin sol menüsü dört ana gruptan oluşur: Sayfalar, Güncellemeler, Componentler, Ayarlar. Gruba girildiğinde ana menü aynı alanda grubun içeriğiyle değiştirilir; Ana menü düğmesi geri döndürür. Güncellemeler Blog/Haber/Ürün gruplarında mevcut editörleri toplar; yalnız gerçekten açılan gruplarda çentik vardır. Seçili sayfa ve bölüm aria-current ile işaretlenir ve farklı mavi yüzeylerle görünür. Componentler altında Sempa Global, Newsletter, Header & Footer; Ayarlar altında Sayfa Bağlantıları ve Kütüphane bulunur. Kütüphane /admin/library, mevcut Header & Footer hazırlığı /admin/components/header-footer adresinden yenileme sonrası da erişilebilir. AdminLayout içindeki etkileşimler admin.css ile pointer/text/disabled/grab imleçlerini korur; public sayfa stilleri etkilenmez.


Header & Footer içerik yönetimi tamamlandı: Componentler > Header & Footer altında Ortak Menü / Header / Footer bulunur. Menü başlıkları ve bağlantıları iki bileşen için tek kaynaktır. Dört dilde metin, ortak R2 medya, link picker, shared-list işlemleri, sürüm kontrolü ve medya silme koruması bağlanmıştır. Ayrıntılar: docs/header-footer.md.
