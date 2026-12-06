ALTER TABLE students
  ADD COLUMN IF NOT EXISTS version integer NOT NULL DEFAULT 1;

ALTER TABLE students
  ADD CONSTRAINT students_version_positive
  CHECK (version >= 1) NOT VALID;
