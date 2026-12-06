ALTER TABLE records
  ADD CONSTRAINT records_attendance_calendar_date_valid
  CHECK (
    module <> 'asistencia'
    OR CASE
      WHEN jsonb_typeof(metadata->'date') = 'string'
        AND (metadata->>'date') ~ '^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$'
      THEN substring(metadata->>'date', 9, 2)::integer <= CASE
        WHEN substring(metadata->>'date', 6, 2) = '02' THEN CASE
          WHEN substring(metadata->>'date', 1, 4)::integer % 400 = 0
            OR (substring(metadata->>'date', 1, 4)::integer % 4 = 0
              AND substring(metadata->>'date', 1, 4)::integer % 100 <> 0)
          THEN 29 ELSE 28 END
        WHEN substring(metadata->>'date', 6, 2) IN ('04', '06', '09', '11') THEN 30
        ELSE 31
      END
      ELSE FALSE
    END IS TRUE
  ) NOT VALID;

ALTER TABLE records
  ADD CONSTRAINT records_task_calendar_date_valid
  CHECK (
    module <> 'tareas'
    OR CASE
      WHEN jsonb_typeof(metadata->'due') = 'string'
        AND (metadata->>'due') ~ '^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$'
      THEN substring(metadata->>'due', 9, 2)::integer <= CASE
        WHEN substring(metadata->>'due', 6, 2) = '02' THEN CASE
          WHEN substring(metadata->>'due', 1, 4)::integer % 400 = 0
            OR (substring(metadata->>'due', 1, 4)::integer % 4 = 0
              AND substring(metadata->>'due', 1, 4)::integer % 100 <> 0)
          THEN 29 ELSE 28 END
        WHEN substring(metadata->>'due', 6, 2) IN ('04', '06', '09', '11') THEN 30
        ELSE 31
      END
      ELSE FALSE
    END IS TRUE
  ) NOT VALID;

ALTER TABLE records
  ADD CONSTRAINT records_payment_calendar_date_valid
  CHECK (
    module <> 'pagos'
    OR CASE
      WHEN jsonb_typeof(metadata->'due') = 'string'
        AND (metadata->>'due') ~ '^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$'
      THEN substring(metadata->>'due', 9, 2)::integer <= CASE
        WHEN substring(metadata->>'due', 6, 2) = '02' THEN CASE
          WHEN substring(metadata->>'due', 1, 4)::integer % 400 = 0
            OR (substring(metadata->>'due', 1, 4)::integer % 4 = 0
              AND substring(metadata->>'due', 1, 4)::integer % 100 <> 0)
          THEN 29 ELSE 28 END
        WHEN substring(metadata->>'due', 6, 2) IN ('04', '06', '09', '11') THEN 30
        ELSE 31
      END
      ELSE FALSE
    END IS TRUE
  ) NOT VALID;
