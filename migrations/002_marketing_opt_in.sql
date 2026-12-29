-- Dream Realm marketing email opt-in.
-- The app also applies these columns automatically on first database use
-- (see ensureSchema in lib/store.ts). Run this file if you prefer to
-- apply the schema yourself. Existing accounts keep working: opt-in
-- defaults to false, and the app fills any missing unsubscribe token.

ALTER TABLE users ADD COLUMN IF NOT EXISTS marketing_opt_in BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS marketing_opt_in_at TIMESTAMPTZ;
ALTER TABLE users ADD COLUMN IF NOT EXISTS unsubscribe_token TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS users_unsubscribe_token_idx
  ON users (unsubscribe_token)
  WHERE unsubscribe_token IS NOT NULL;
