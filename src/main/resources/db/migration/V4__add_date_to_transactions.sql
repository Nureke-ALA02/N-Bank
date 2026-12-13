-- Add the date column required by the Transaction entity.
ALTER TABLE transactions
ADD COLUMN IF NOT EXISTS date TIMESTAMP;

-- Preserve existing transaction timestamps when created_at is available.
DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = 'transactions'
          AND column_name = 'created_at'
    ) THEN
        EXECUTE '
            UPDATE transactions
            SET date = created_at
            WHERE date IS NULL
        ';
    END IF;

    UPDATE transactions
    SET date = CURRENT_TIMESTAMP
    WHERE date IS NULL;
END $$;

ALTER TABLE transactions
ALTER COLUMN date SET NOT NULL;
