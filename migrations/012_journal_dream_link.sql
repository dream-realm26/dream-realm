-- Optional link from a private journal entry back to the owner's saved mapping.
-- The app also adds this column on first database use (see ensureSchema in lib/store.ts).
-- Safe to run more than once.

ALTER TABLE journal_entries ADD COLUMN IF NOT EXISTS dream_id TEXT;

CREATE INDEX IF NOT EXISTS journal_entries_user_dream_idx
  ON journal_entries (user_id, dream_id)
  WHERE dream_id IS NOT NULL;
