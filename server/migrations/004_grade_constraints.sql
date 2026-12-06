ALTER TABLE records
  ADD CONSTRAINT records_grade_metadata_valid
  CHECK (
    module <> 'notas'
    OR (
      jsonb_typeof(metadata->'subject') = 'string'
      AND length(btrim(metadata->>'subject')) BETWEEN 1 AND 80
      AND jsonb_typeof(metadata->'score') = 'number'
      AND (metadata->>'score') ~ '^(0|[1-4])([.][0-9])?$|^5([.]0)?$'
      AND jsonb_typeof(metadata->'period') = 'number'
      AND (metadata->>'period') ~ '^[1-4]$'
    ) IS TRUE
  ) NOT VALID;
