-- Dream Realm AI usage limits.
-- The app also creates these tables automatically on first database use
-- (see ensureSchema in lib/store.ts). Run this file if you prefer to
-- apply the schema yourself.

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
