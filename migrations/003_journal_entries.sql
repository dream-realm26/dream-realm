-- Personal journal fields. The app also adds these columns on first
-- database use (see ensureSchema in lib/store.ts). Safe to run more than once.

CREATE TABLE IF NOT EXISTS journal_entries (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE journal_entries ADD COLUMN IF NOT EXISTS mood TEXT NOT NULL DEFAULT '';
ALTER TABLE journal_entries ADD COLUMN IF NOT EXISTS entry_date DATE;
ALTER TABLE journal_entries ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ;

UPDATE journal_entries
SET entry_date = (created_at AT TIME ZONE 'UTC')::date
WHERE entry_date IS NULL;

UPDATE journal_entries
SET updated_at = created_at
WHERE updated_at IS NULL;

ALTER TABLE journal_entries ALTER COLUMN entry_date SET DEFAULT CURRENT_DATE;
ALTER TABLE journal_entries ALTER COLUMN updated_at SET DEFAULT NOW();
