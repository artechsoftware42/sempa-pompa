CREATE TABLE IF NOT EXISTS component_content (
 section TEXT NOT NULL,
 locale TEXT NOT NULL CHECK(locale IN ('tr','en','es','ru')),
 content TEXT NOT NULL CHECK(json_valid(content)),
 PRIMARY KEY(section,locale)
);
CREATE TABLE IF NOT EXISTS component_media (
 section TEXT PRIMARY KEY,
 content TEXT NOT NULL CHECK(json_valid(content))
);
