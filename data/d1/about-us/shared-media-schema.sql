-- One shared media record per About Us section; translated text remains in about_us.
CREATE TABLE IF NOT EXISTS about_us_media (
  section TEXT PRIMARY KEY,
  content TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(content))
);
