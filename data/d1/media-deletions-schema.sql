-- Blocks concurrent assignments and stale drafts from restoring a removed library file.
CREATE TABLE IF NOT EXISTS media_deletions (
 src TEXT PRIMARY KEY,
 deleted_at TEXT NOT NULL
);
