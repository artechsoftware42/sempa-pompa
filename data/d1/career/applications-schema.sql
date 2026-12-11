CREATE TABLE IF NOT EXISTS career_applications (
 id TEXT PRIMARY KEY,
 created_at TEXT NOT NULL,
 locale TEXT NOT NULL,
 position_id TEXT NOT NULL,
 position_title TEXT NOT NULL,
 data TEXT NOT NULL CHECK(json_valid(data)),
 resume_name TEXT NOT NULL,
 resume_type TEXT NOT NULL,
 resume_size INTEGER NOT NULL,
 fingerprint TEXT NOT NULL,
 ip_hash TEXT NOT NULL,
 status TEXT NOT NULL CHECK(status IN ('pending','ready'))
);
