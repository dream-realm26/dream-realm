-- Bible lookup cache and local KJV / lexicon / cross-reference backup.
-- The app also creates these tables automatically on first database use.
-- Safe to run more than once.

CREATE TABLE IF NOT EXISTS bible_lookup_cache (
  cache_key TEXT PRIMARY KEY,
  tool TEXT NOT NULL,
  translation TEXT NOT NULL DEFAULT 'kjv',
  payload JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS bible_kjv_verses (
  book_code TEXT NOT NULL,
  chapter INTEGER NOT NULL,
  verse INTEGER NOT NULL,
  text TEXT NOT NULL,
  PRIMARY KEY (book_code, chapter, verse)
);

CREATE TABLE IF NOT EXISTS bible_lexicon (
  id TEXT PRIMARY KEY,
  strongs TEXT NOT NULL,
  lang TEXT NOT NULL,
  lemma TEXT NOT NULL,
  transliteration TEXT NOT NULL,
  gloss TEXT NOT NULL,
  definition TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS bible_lexicon_strongs_idx ON bible_lexicon (strongs);
CREATE INDEX IF NOT EXISTS bible_lexicon_translit_idx ON bible_lexicon (lower(transliteration));

CREATE TABLE IF NOT EXISTS bible_cross_references (
  from_osis TEXT NOT NULL,
  to_osis TEXT NOT NULL,
  votes INTEGER NOT NULL,
  PRIMARY KEY (from_osis, to_osis)
);

CREATE INDEX IF NOT EXISTS bible_cross_references_from_idx
  ON bible_cross_references (from_osis, votes DESC);

CREATE TABLE IF NOT EXISTS bible_import_meta (
  source TEXT PRIMARY KEY,
  imported_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  row_count INTEGER NOT NULL DEFAULT 0
);
