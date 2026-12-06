ALTER TABLE submissions
  ADD COLUMN IF NOT EXISTS updated_at timestamptz;

UPDATE submissions
SET updated_at = created_at
WHERE updated_at IS NULL;

ALTER TABLE submissions
  ALTER COLUMN updated_at SET DEFAULT now(),
  ALTER COLUMN updated_at SET NOT NULL;
