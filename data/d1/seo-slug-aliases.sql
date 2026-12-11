CREATE TABLE IF NOT EXISTS seo_slug_aliases (
  page_id TEXT NOT NULL,
  locale TEXT NOT NULL CHECK (locale IN ('en', 'tr', 'es', 'ru')),
  slug TEXT NOT NULL,
  record_id TEXT NOT NULL,
  PRIMARY KEY (page_id, locale, slug)
);
