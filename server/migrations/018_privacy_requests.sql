CREATE TABLE IF NOT EXISTS privacy_requests(
  id bigserial PRIMARY KEY,
  requester_id integer NOT NULL REFERENCES users ON DELETE RESTRICT,
  student_id integer REFERENCES students ON DELETE RESTRICT,
  request_type text NOT NULL CHECK(request_type IN ('consulta','reclamo')),
  right_code text NOT NULL CHECK(right_code IN ('acceso','rectificacion','supresion','revocacion','autorizacion','uso','otro')),
  details text NOT NULL CHECK(length(trim(details)) BETWEEN 10 AND 2000),
  status text NOT NULL DEFAULT 'identity_check' CHECK(status IN ('identity_check','in_review','awaiting_information','answered','closed')),
  identity_verified_at timestamptz,
  identity_verified_by integer REFERENCES users ON DELETE RESTRICT,
  internal_note text NOT NULL DEFAULT '' CHECK(length(internal_note)<=2000),
  resolution text NOT NULL DEFAULT '' CHECK(length(resolution)<=2000),
  version integer NOT NULL DEFAULT 1 CHECK(version>0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK((identity_verified_at IS NULL)=(identity_verified_by IS NULL))
);
CREATE INDEX IF NOT EXISTS privacy_requests_requester_id ON privacy_requests(requester_id,id DESC);
CREATE TABLE IF NOT EXISTS privacy_request_events(
  id bigserial PRIMARY KEY,
  request_id bigint NOT NULL REFERENCES privacy_requests ON DELETE RESTRICT,
  actor_id integer NOT NULL REFERENCES users ON DELETE RESTRICT,
  event_type text NOT NULL CHECK(event_type IN ('created','status_changed','identity_verified','resolution_updated','note_updated','requester_update')),
  status text NOT NULL CHECK(status IN ('identity_check','in_review','awaiting_information','answered','closed')),
  note text NOT NULL DEFAULT '' CHECK(length(note)<=2000),
  resolution text NOT NULL DEFAULT '' CHECK(length(resolution)<=2000),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS privacy_request_events_request_id ON privacy_request_events(request_id,id);
