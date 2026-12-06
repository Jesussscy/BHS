DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM users
    GROUP BY lower(email)
    HAVING count(*) > 1
  ) THEN
    RAISE EXCEPTION 'Hay correos duplicados al ignorar mayúsculas/minúsculas; corrígelos antes de aplicar la migración 009.';
  END IF;
END
$$;

UPDATE users
SET email = lower(email)
WHERE email <> lower(email);

CREATE UNIQUE INDEX IF NOT EXISTS users_email_lower_unique
  ON users (lower(email));

ALTER TABLE users
  ADD CONSTRAINT users_email_lowercase
  CHECK (email = lower(email));
