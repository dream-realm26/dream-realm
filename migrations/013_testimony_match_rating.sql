-- Optional match rating for shared dreams. Older rows stay null.
-- Safe to run more than once. The app also applies this on first database use.

ALTER TABLE testimonies ADD COLUMN IF NOT EXISTS match_rating SMALLINT;
