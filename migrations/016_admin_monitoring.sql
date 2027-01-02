-- Owner monitoring: AI calls, errors, page views, settings, and billing events.
-- Safe to run more than once. The app also applies this on first database use.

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
