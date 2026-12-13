
-- V2: Add birth_date column if it does not exist.
-- Preserve existing data in all columns.

ALTER TABLE users
ADD COLUMN IF NOT EXISTS birth_date DATE;

-- Copy legacy birth dates only where the new column is empty.
UPDATE users
SET birth_date = brith_date
WHERE birth_date IS NULL
  AND brith_date IS NOT NULL;
