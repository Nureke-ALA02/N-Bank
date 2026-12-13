-- Add birth_date column if it does not exist.
ALTER TABLE users
ADD COLUMN IF NOT EXISTS birth_date DATE;