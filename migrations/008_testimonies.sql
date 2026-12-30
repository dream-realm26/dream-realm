-- Public testimonies for dreams that unfolded, after owner review.
-- The app also applies these on first database use. Safe to run more than once.

CREATE TABLE IF NOT EXISTS testimonies (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  dream_id TEXT NOT NULL REFERENCES dreams(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  display_choice TEXT NOT NULL,
  dream_text TEXT NOT NULL,
  interpretation_excerpt TEXT NOT NULL,
  what_happened TEXT NOT NULL,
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
