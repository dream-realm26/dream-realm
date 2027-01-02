-- Current production schema. Safe to run more than once.
-- Page requests must not create or alter tables. Apply this with npm run migrate.

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL DEFAULT '',
  password_hash TEXT NOT NULL,
  plan TEXT NOT NULL DEFAULT 'none',
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  marketing_opt_in BOOLEAN NOT NULL DEFAULT FALSE,
  marketing_opt_in_at TIMESTAMPTZ,
  unsubscribe_token TEXT,
  billing_interval TEXT,
  password_changed_at TIMESTAMPTZ,
  dream_image_credits INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE users ADD COLUMN IF NOT EXISTS marketing_opt_in BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS marketing_opt_in_at TIMESTAMPTZ;
ALTER TABLE users ADD COLUMN IF NOT EXISTS unsubscribe_token TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS billing_interval TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS password_changed_at TIMESTAMPTZ;
ALTER TABLE users ADD COLUMN IF NOT EXISTS dream_image_credits INTEGER NOT NULL DEFAULT 0;

CREATE UNIQUE INDEX IF NOT EXISTS users_unsubscribe_token_idx
  ON users (unsubscribe_token)
  WHERE unsubscribe_token IS NOT NULL;

CREATE TABLE IF NOT EXISTS dreams (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  dream_text TEXT NOT NULL,
  tier TEXT NOT NULL,
  result JSONB NOT NULL,
  dream_date DATE,
  unfold_note TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE dreams ADD COLUMN IF NOT EXISTS dream_date DATE;
ALTER TABLE dreams ADD COLUMN IF NOT EXISTS unfold_note TEXT NOT NULL DEFAULT '';

UPDATE dreams
SET dream_date = (created_at AT TIME ZONE 'UTC')::date
WHERE dream_date IS NULL;

CREATE TABLE IF NOT EXISTS journal_entries (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  mood TEXT NOT NULL DEFAULT '',
  entry_date DATE,
  updated_at TIMESTAMPTZ,
  dream_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE journal_entries ADD COLUMN IF NOT EXISTS mood TEXT NOT NULL DEFAULT '';
ALTER TABLE journal_entries ADD COLUMN IF NOT EXISTS entry_date DATE;
ALTER TABLE journal_entries ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ;
ALTER TABLE journal_entries ADD COLUMN IF NOT EXISTS dream_id TEXT;

CREATE INDEX IF NOT EXISTS journal_entries_user_dream_idx
  ON journal_entries (user_id, dream_id)
  WHERE dream_id IS NOT NULL;

UPDATE journal_entries
SET entry_date = (created_at AT TIME ZONE 'UTC')::date
WHERE entry_date IS NULL;

UPDATE journal_entries
SET updated_at = created_at
WHERE updated_at IS NULL;

CREATE TABLE IF NOT EXISTS reading_shares (
  token TEXT PRIMARY KEY,
  dream_id TEXT NOT NULL REFERENCES dreams(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  revoked BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS dream_images (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  dream_id TEXT NOT NULL,
  image_data_url TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS one_time_passes (
  id TEXT PRIMARY KEY,
  stripe_session_id TEXT UNIQUE NOT NULL,
  used BOOLEAN NOT NULL DEFAULT FALSE,
  dream_image_credits INTEGER NOT NULL DEFAULT 0,
  dream_image_dream_hash TEXT,
  buyer_email TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE one_time_passes ADD COLUMN IF NOT EXISTS dream_image_credits INTEGER NOT NULL DEFAULT 0;
ALTER TABLE one_time_passes ADD COLUMN IF NOT EXISTS dream_image_dream_hash TEXT;
ALTER TABLE one_time_passes ADD COLUMN IF NOT EXISTS buyer_email TEXT;

CREATE TABLE IF NOT EXISTS dream_image_email_credits (
  email TEXT PRIMARY KEY,
  credits INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS dream_image_purchases (
  id TEXT PRIMARY KEY,
  stripe_session_id TEXT UNIQUE NOT NULL,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  one_time_session_id TEXT,
  pack_id TEXT NOT NULL,
  credits INTEGER NOT NULL,
  amount_cents INTEGER NOT NULL,
  credits_used INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS dream_image_purchases_user_id_idx ON dream_image_purchases (user_id);

CREATE TABLE IF NOT EXISTS email_send_log (
  id TEXT PRIMARY KEY,
  sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  email_type TEXT NOT NULL,
  success BOOLEAN NOT NULL,
  recipient_hash TEXT
);

CREATE INDEX IF NOT EXISTS email_send_log_sent_at_idx ON email_send_log (sent_at);

CREATE TABLE IF NOT EXISTS ai_call_log (
  id TEXT PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  kind TEXT NOT NULL,
  model TEXT NOT NULL,
  success BOOLEAN NOT NULL,
  input_tokens INTEGER,
  output_tokens INTEGER,
  estimated_usd NUMERIC NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS ai_call_log_created_at_idx ON ai_call_log (created_at);

CREATE TABLE IF NOT EXISTS site_errors (
  id TEXT PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  kind TEXT NOT NULL,
  message TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS site_errors_created_at_idx ON site_errors (created_at);

CREATE TABLE IF NOT EXISTS page_views (
  id TEXT PRIMARY KEY,
  viewed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  path TEXT NOT NULL,
  device TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS page_views_viewed_at_idx ON page_views (viewed_at);

CREATE TABLE IF NOT EXISTS admin_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS billing_events (
  id TEXT PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  kind TEXT NOT NULL,
  detail TEXT
);

CREATE INDEX IF NOT EXISTS billing_events_created_at_idx ON billing_events (created_at);

CREATE TABLE IF NOT EXISTS ai_usage_counters (
  subject_key TEXT NOT NULL,
  kind TEXT NOT NULL,
  period TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (subject_key, kind, period)
);

CREATE TABLE IF NOT EXISTS ai_inflight (
  lock_key TEXT PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ai_idempotency (
  idem_key TEXT PRIMARY KEY,
  response JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tester_codes (
  id TEXT PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  label TEXT NOT NULL DEFAULT '',
  max_redemptions INTEGER NOT NULL DEFAULT 1,
  revoked BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tester_redemptions (
  id TEXT PRIMARY KEY,
  code_id TEXT NOT NULL REFERENCES tester_codes(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  redeemed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL,
  UNIQUE (code_id, user_id)
);

CREATE INDEX IF NOT EXISTS tester_redemptions_user_id_idx ON tester_redemptions (user_id);

CREATE TABLE IF NOT EXISTS testimonies (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  dream_id TEXT NOT NULL REFERENCES dreams(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  display_choice TEXT NOT NULL,
  dream_text TEXT NOT NULL,
  interpretation_excerpt TEXT NOT NULL,
  what_happened TEXT NOT NULL,
  match_rating SMALLINT,
  dream_date DATE NOT NULL,
  reading_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  consent_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS testimonies_user_id_idx ON testimonies (user_id);
CREATE INDEX IF NOT EXISTS testimonies_dream_id_idx ON testimonies (dream_id);
CREATE INDEX IF NOT EXISTS testimonies_status_idx ON testimonies (status);
ALTER TABLE testimonies ADD COLUMN IF NOT EXISTS match_rating SMALLINT;

CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT UNIQUE NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS password_reset_tokens_user_id_idx ON password_reset_tokens (user_id);

CREATE TABLE IF NOT EXISTS password_reset_attempts (
  id TEXT PRIMARY KEY,
  email_key TEXT NOT NULL,
  ip_key TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS password_reset_attempts_email_idx ON password_reset_attempts (email_key, created_at);
CREATE INDEX IF NOT EXISTS password_reset_attempts_ip_idx ON password_reset_attempts (ip_key, created_at);

CREATE TABLE IF NOT EXISTS tester_code_attempts (
  id TEXT PRIMARY KEY,
  ip_key TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS tester_code_attempts_ip_idx ON tester_code_attempts (ip_key, created_at);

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

CREATE TABLE IF NOT EXISTS symbol_synonym_current (
  id TEXT PRIMARY KEY,
  version TEXT NOT NULL,
  groups JSONB NOT NULL,
  priority JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS symbol_synonym_history (
  id TEXT PRIMARY KEY,
  version TEXT NOT NULL,
  groups JSONB NOT NULL,
  priority JSONB NOT NULL,
  summary TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS symbol_word_reviews (
  word TEXT PRIMARY KEY,
  count INTEGER NOT NULL,
  first_seen TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_seen TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  kjv_match BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'open'
);

CREATE TABLE IF NOT EXISTS account_reset_log (
  id TEXT PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  actor_user_id TEXT NOT NULL,
  actor_email TEXT NOT NULL,
  target_user_id TEXT NOT NULL,
  counts JSONB NOT NULL
);

CREATE INDEX IF NOT EXISTS account_reset_log_created_at_idx ON account_reset_log (created_at);
