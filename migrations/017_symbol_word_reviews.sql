-- Unmapped symbol words seen in Dream Mappings. Stores the word only.
-- Safe to run more than once. The app also creates this table on first use.

CREATE TABLE IF NOT EXISTS symbol_word_reviews (
  word TEXT PRIMARY KEY,
  count INTEGER NOT NULL,
  first_seen TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_seen TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  kjv_match BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'open'
);
