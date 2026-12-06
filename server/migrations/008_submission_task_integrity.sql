CREATE UNIQUE INDEX IF NOT EXISTS records_id_student_module_unique
  ON records(id, student_id, module);

ALTER TABLE submissions
  ADD COLUMN IF NOT EXISTS module text NOT NULL DEFAULT 'tareas';

ALTER TABLE submissions
  ADD CONSTRAINT submissions_module_must_be_task
  CHECK (module = 'tareas') NOT VALID;

ALTER TABLE submissions
  ADD CONSTRAINT submissions_task_student_match
  FOREIGN KEY (task_id, student_id, module)
  REFERENCES records(id, student_id, module)
  NOT VALID;
