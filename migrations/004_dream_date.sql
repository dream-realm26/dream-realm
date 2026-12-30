-- Optional dream date, kept separate from created_at (submission time).
-- The app also adds this column on first database use. Safe to run more than once.

ALTER TABLE dreams ADD COLUMN IF NOT EXISTS dream_date DATE;

UPDATE dreams
SET dream_date = (created_at AT TIME ZONE 'UTC')::date
WHERE dream_date IS NULL;

ALTER TABLE dreams ALTER COLUMN dream_date SET DEFAULT CURRENT_DATE;
