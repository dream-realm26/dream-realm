-- Audit log for owner account resets. No dream text is stored.
-- Safe to run more than once. The app also applies this on first reset.

CREATE TABLE IF NOT EXISTS account_reset_log (
  id TEXT PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  actor_user_id TEXT NOT NULL,
  actor_email TEXT NOT NULL,
  target_user_id TEXT NOT NULL,
  counts JSONB NOT NULL
);

CREATE INDEX IF NOT EXISTS account_reset_log_created_at_idx ON account_reset_log (created_at);
