-- Dream Image credit balances and purchase records.
-- Safe to run more than once. The app also applies this on first database use.

ALTER TABLE users ADD COLUMN IF NOT EXISTS dream_image_credits INTEGER NOT NULL DEFAULT 0;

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
