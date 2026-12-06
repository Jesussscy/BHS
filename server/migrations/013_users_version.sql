ALTER TABLE users
  ADD COLUMN IF NOT EXISTS version integer NOT NULL DEFAULT 1;

ALTER TABLE users
  ADD CONSTRAINT users_version_positive
  CHECK (version >= 1) NOT VALID;
