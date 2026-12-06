ALTER TABLE records
  ADD CONSTRAINT records_attendance_metadata_valid
  CHECK (
    module <> 'asistencia'
    OR (
      jsonb_typeof(metadata->'date') = 'string'
      AND (metadata->>'date') ~ '^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$'
      AND jsonb_typeof(metadata->'status') = 'string'
      AND metadata->>'status' IN ('presente', 'ausente', 'tarde', 'justificada')
    ) IS TRUE
  ) NOT VALID;

ALTER TABLE records
  ADD CONSTRAINT records_task_metadata_valid
  CHECK (
    module <> 'tareas'
    OR (
      jsonb_typeof(metadata->'subject') = 'string'
      AND length(btrim(metadata->>'subject')) BETWEEN 1 AND 80
      AND jsonb_typeof(metadata->'due') = 'string'
      AND (metadata->>'due') ~ '^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$'
    ) IS TRUE
  ) NOT VALID;

ALTER TABLE records
  ADD CONSTRAINT records_payment_metadata_valid
  CHECK (
    module <> 'pagos'
    OR (
      jsonb_typeof(metadata->'amount') = 'number'
      AND (metadata->>'amount') ~ '^([1-9][0-9]{0,8}|1000000000)$'
      AND jsonb_typeof(metadata->'currency') = 'string'
      AND metadata->>'currency' = 'COP'
      AND jsonb_typeof(metadata->'due') = 'string'
      AND (metadata->>'due') ~ '^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$'
      AND jsonb_typeof(metadata->'status') = 'string'
      AND metadata->>'status' IN ('pendiente', 'pagado', 'vencido')
    ) IS TRUE
  ) NOT VALID;
