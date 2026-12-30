-- Unfold notes and private share links for saved readings.
-- The app also applies these on first database use. Safe to run more than once.

ALTER TABLE dreams ADD COLUMN IF NOT EXISTS unfold_note TEXT NOT NULL DEFAULT '';

CREATE TABLE IF NOT EXISTS reading_shares (
  token TEXT PRIMARY KEY,
  dream_id TEXT NOT NULL REFERENCES dreams(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  revoked BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS reading_shares_dream_id_idx ON reading_shares (dream_id);
