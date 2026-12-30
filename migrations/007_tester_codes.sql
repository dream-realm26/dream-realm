-- Pre-launch tester codes and 14-day Disciple grants.
-- The app also applies these on first database use. Safe to run more than once.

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
