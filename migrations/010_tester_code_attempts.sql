-- Failed tester-code attempts, used for basic rate limiting.
-- The app also applies these on first database use. Safe to run more than once.

CREATE TABLE IF NOT EXISTS tester_code_attempts (
  id TEXT PRIMARY KEY,
  ip_key TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS tester_code_attempts_ip_idx ON tester_code_attempts (ip_key, created_at);
