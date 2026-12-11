CREATE TABLE IF NOT EXISTS contact_content(section TEXT NOT NULL,locale TEXT NOT NULL CHECK(locale IN ('en','tr','es','ru')),content TEXT NOT NULL CHECK(json_valid(content)),PRIMARY KEY(section,locale));
CREATE TABLE IF NOT EXISTS contact_media(section TEXT PRIMARY KEY,content TEXT NOT NULL CHECK(json_valid(content)));
CREATE TABLE IF NOT EXISTS contact_messages(id TEXT PRIMARY KEY,created_at TEXT NOT NULL,locale TEXT NOT NULL,data TEXT NOT NULL CHECK(json_valid(data)),files TEXT NOT NULL CHECK(json_valid(files)),fingerprint TEXT NOT NULL,ip_hash TEXT NOT NULL,status TEXT NOT NULL CHECK(status IN ('pending','ready')));
CREATE INDEX IF NOT EXISTS contact_messages_rate ON contact_messages(ip_hash,created_at);
CREATE INDEX IF NOT EXISTS contact_messages_created ON contact_messages(status,created_at);
