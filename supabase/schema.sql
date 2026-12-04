-- =====================================================================
-- Portal BHS · Esquema seguro para Supabase (PostgreSQL 15+)
-- Versión 2 (endurecida). Reemplaza el borrador anterior.
--
-- Principios:
--   * Nadie anónimo lee ni escribe nada: todo exige sesión (Supabase Auth).
--   * Row Level Security (RLS) en TODAS las tablas, con políticas por rol.
--   * Funciones auxiliares SECURITY DEFINER en un esquema privado (no
--     expuesto por la API) y con search_path vacío.
--   * Sin SQL dinámico: imposible la inyección SQL desde la API. Si algún
--     día hace falta, usar format('%I', ...) / format('%L', ...).
--   * Restricciones (CHECK) que validan formato y longitud en la base.
--   * Auditoría automática e inmutable de cambios sensibles.
--   * Las claves las maneja Supabase Auth (bcrypt). Aquí nunca hay claves.
-- =====================================================================

begin;

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------
-- 0. Esquema privado para funciones auxiliares (no se expone en la API)
-- ---------------------------------------------------------------------
create schema if not exists privado;
revoke all on schema privado from public, anon;
grant usage on schema privado to authenticated, service_role;

-- ---------------------------------------------------------------------
-- 1. Tipos
-- ---------------------------------------------------------------------
do $$ begin
  create type public.rol as enum ('acudiente','estudiante','docente','coordinacion','tesoreria','admin');
exception when duplicate_object then null; end $$;

-- Texto "limpio": sin caracteres de control ni marcas invisibles de dirección.
create or replace function privado.texto_limpio(t text) returns boolean
language sql immutable parallel safe set search_path = ''
as $$ select t is null or t !~ '[\x01-\x08\x0B\x0C\x0E-\x1F\x7F​-‏‪-‮⁦-⁩]' $$;

-- ---------------------------------------------------------------------
-- 2. Tablas
-- ---------------------------------------------------------------------
create table if not exists public.sedes(
  id smallint generated always as identity primary key,
  nombre text not null unique check (char_length(nombre) between 2 and 60)
);

create table if not exists public.perfiles(
  id uuid primary key references auth.users on delete cascade,
  documento text not null unique check (documento ~ '^[0-9]{4,12}$'),
  nombre text not null check (char_length(btrim(nombre)) between 2 and 120 and privado.texto_limpio(nombre)),
  rol public.rol not null,
  sede_id smallint references public.sedes,
  correo_recuperacion text check (correo_recuperacion is null or (char_length(correo_recuperacion) <= 254 and correo_recuperacion ~* '^[a-z0-9.!#$%&''*+/=?^_`{|}~-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$')),
  correo_verificado boolean not null default false,
  whatsapp_recuperacion text check (whatsapp_recuperacion is null or whatsapp_recuperacion ~ '^\+573[0-9]{9}$'),
  whatsapp_autorizado boolean not null default false,
  debe_cambiar_clave boolean not null default true,
  activo boolean not null default true,
  creado timestamptz not null default now(),
  actualizado timestamptz not null default now(),
  -- sin autorización no se guarda el número (Ley 1581)
  constraint whatsapp_requiere_autorizacion check (whatsapp_recuperacion is null or whatsapp_autorizado)
);

create table if not exists public.estudiantes(
  id uuid primary key default gen_random_uuid(),
  perfil_id uuid unique references public.perfiles on delete set null,
  documento text not null unique check (documento ~ '^[0-9]{4,12}$'),
  nombre text not null check (char_length(btrim(nombre)) between 2 and 120 and privado.texto_limpio(nombre)),
  grado text not null check (grado in ('Prejardín','Jardín','Transición','1º','2º','3º','4º','5º','6º','7º','8º','9º','10º','11º')),
  sede_id smallint not null references public.sedes,
  activo boolean not null default true
);

create table if not exists public.acudientes_estudiantes(
  acudiente_id uuid not null references public.perfiles on delete cascade,
  estudiante_id uuid not null references public.estudiantes on delete cascade,
  parentesco text check (parentesco is null or char_length(parentesco) <= 40),
  primary key (acudiente_id, estudiante_id)
);

create table if not exists public.materias(
  id smallint generated always as identity primary key,
  nombre text not null unique check (char_length(nombre) between 2 and 60)
);

-- Qué materias dicta cada docente, en qué grado y sede (define qué alumnos puede ver).
create table if not exists public.asignaciones(
  docente_id uuid not null references public.perfiles on delete cascade,
  materia_id smallint not null references public.materias,
  grado text not null,
  sede_id smallint not null references public.sedes,
  primary key (docente_id, materia_id, grado, sede_id)
);

create table if not exists public.notas(
  id uuid primary key default gen_random_uuid(),
  estudiante_id uuid not null references public.estudiantes on delete cascade,
  materia_id smallint not null references public.materias,
  periodo smallint not null check (periodo between 1 and 4),
  valor numeric(3,1) not null check (valor between 1.0 and 10.0),
  docente_id uuid not null references public.perfiles,
  actualizado timestamptz not null default now(),
  unique (estudiante_id, materia_id, periodo)
);

create table if not exists public.tareas(
  id uuid primary key default gen_random_uuid(),
  docente_id uuid not null references public.perfiles,
  materia_id smallint not null references public.materias,
  grado text not null,
  sede_id smallint not null references public.sedes,
  titulo text not null check (char_length(btrim(titulo)) between 3 and 120 and privado.texto_limpio(titulo)),
  descripcion text check (descripcion is null or (char_length(descripcion) <= 2000 and privado.texto_limpio(descripcion))),
  entrega date not null,
  creado timestamptz not null default now()
);

create table if not exists public.entregas(
  id uuid primary key default gen_random_uuid(),
  tarea_id uuid not null references public.tareas on delete cascade,
  estudiante_id uuid not null references public.estudiantes on delete cascade,
  archivo text not null check (archivo ~ '^[0-9a-f-]{36}/[A-Za-z0-9._ -]{1,120}$'),
  comentario text check (comentario is null or (char_length(comentario) <= 200 and privado.texto_limpio(comentario))),
  creado timestamptz not null default now(),
  unique (tarea_id, estudiante_id)
);

create table if not exists public.asistencia(
  id uuid primary key default gen_random_uuid(),
  estudiante_id uuid not null references public.estudiantes on delete cascade,
  fecha date not null check (fecha <= current_date),
  estado text not null check (estado in ('presente','falla','tarde')),
  registrado_por uuid not null references public.perfiles,
  unique (estudiante_id, fecha)
);

create table if not exists public.observador(
  id uuid primary key default gen_random_uuid(),
  estudiante_id uuid not null references public.estudiantes on delete cascade,
  fecha date not null default current_date,
  tipo text not null check (tipo in ('felicitacion','llamado','compromiso','seguimiento')),
  detalle text not null check (char_length(btrim(detalle)) between 5 and 1000 and privado.texto_limpio(detalle)),
  autor_id uuid not null references public.perfiles,
  enterado boolean not null default false
);

create table if not exists public.comunicados(
  id uuid primary key default gen_random_uuid(),
  autor_id uuid not null references public.perfiles,
  categoria text not null check (categoria in ('Académico','Administrativo','Eventos','Salud y bienestar','Financiero','Urgente')),
  titulo text not null check (char_length(btrim(titulo)) between 4 and 120 and privado.texto_limpio(titulo)),
  cuerpo text not null check (char_length(btrim(cuerpo)) between 10 and 2000 and privado.texto_limpio(cuerpo)),
  sede_id smallint references public.sedes,          -- null = todas las sedes
  requiere_enterado boolean not null default false,
  publicado timestamptz not null default now()
);

create table if not exists public.comunicados_lecturas(
  comunicado_id uuid not null references public.comunicados on delete cascade,
  perfil_id uuid not null references public.perfiles on delete cascade,
  leido timestamptz not null default now(),
  enterado boolean not null default false,
  primary key (comunicado_id, perfil_id)
);

create table if not exists public.solicitudes(
  id uuid primary key default gen_random_uuid(),
  solicitante_id uuid not null references public.perfiles,
  estudiante_id uuid references public.estudiantes on delete cascade,
  tipo text not null check (tipo in ('Justificación de inasistencia','Certificado de estudio','Paz y salvo','Constancia','Otro')),
  detalle text not null check (char_length(btrim(detalle)) between 5 and 600 and privado.texto_limpio(detalle)),
  soporte text check (soporte is null or soporte ~ '^[0-9a-f-]{36}/[A-Za-z0-9._ -]{1,120}$'),
  estado text not null default 'Recibida' check (estado in ('Recibida','En revisión','Lista','Rechazada')),
  nota text check (nota is null or (char_length(nota) <= 400 and privado.texto_limpio(nota))),
  creado timestamptz not null default now()
);

create table if not exists public.pagos(
  id uuid primary key default gen_random_uuid(),
  estudiante_id uuid not null references public.estudiantes on delete cascade,
  concepto text not null check (concepto in ('matricula','pension','almuerzo','tareas_dirigidas','preicfes')),
  mes smallint check (mes is null or mes between 1 and 12),
  anio smallint not null check (anio between 2024 and 2100),
  valor integer not null check (valor > 0 and valor <= 50000000),
  vence date not null,
  estado text not null default 'pendiente' check (estado in ('pendiente','en_revision','aprobado','rechazado')),
  medio text check (medio is null or medio in ('consignacion','transferencia','efectivo','nequi','daviplata')),
  referencia text check (referencia is null or referencia ~ '^[A-Za-z0-9-]{3,40}$'),
  comprobante text check (comprobante is null or comprobante ~ '^[0-9a-f-]{36}/[A-Za-z0-9._ -]{1,120}$'),
  reportado_por uuid references public.perfiles,
  aprobado_por uuid references public.perfiles,
  aprobado_en timestamptz,
  constraint aprobacion_coherente check ((estado = 'aprobado') = (aprobado_por is not null and aprobado_en is not null))
);

-- Auditoría: solo se agrega, nunca se edita ni se borra.
create table if not exists public.auditoria(
  id bigint generated always as identity primary key,
  actor uuid,
  accion text not null check (char_length(accion) <= 200),
  tabla text,
  registro text,
  detalle jsonb,
  creado timestamptz not null default now()
);

-- Intentos de ingreso: solo los usa la Edge Function de login (service_role).
create table if not exists privado.intentos_ingreso(
  id bigint generated always as identity primary key,
  documento_hash text not null,           -- sha256 del documento, nunca el documento
  ip_hash text,
  exito boolean not null,
  creado timestamptz not null default now()
);
create index if not exists intentos_doc_idx on privado.intentos_ingreso (documento_hash, creado desc);

-- Índices para las políticas (RLS rápida)
create index if not exists acud_est_est_idx on public.acudientes_estudiantes (estudiante_id);
create index if not exists est_perfil_idx on public.estudiantes (perfil_id);
create index if not exists est_grado_sede_idx on public.estudiantes (grado, sede_id);
create index if not exists notas_est_idx on public.notas (estudiante_id);
create index if not exists asis_est_idx on public.asistencia (estudiante_id);
create index if not exists obs_est_idx on public.observador (estudiante_id);
create index if not exists pagos_est_idx on public.pagos (estudiante_id);
create index if not exists sol_solicitante_idx on public.solicitudes (solicitante_id);
create index if not exists entregas_est_idx on public.entregas (estudiante_id);
create index if not exists auditoria_creado_idx on public.auditoria (creado desc);

-- ---------------------------------------------------------------------
-- 3. Funciones auxiliares (SECURITY DEFINER, search_path vacío)
-- ---------------------------------------------------------------------
create or replace function privado.mi_rol() returns public.rol
language sql stable security definer set search_path = ''
as $$ select p.rol from public.perfiles p where p.id = auth.uid() and p.activo $$;

create or replace function privado.tiene_rol(variadic roles public.rol[]) returns boolean
language sql stable security definer set search_path = ''
as $$ select coalesce((select p.rol = any(roles) from public.perfiles p where p.id = auth.uid() and p.activo), false) $$;

create or replace function privado.es_acudiente_de(est uuid) returns boolean
language sql stable security definer set search_path = ''
as $$ select exists(select 1 from public.acudientes_estudiantes ae join public.perfiles p on p.id = ae.acudiente_id
                    where ae.estudiante_id = est and ae.acudiente_id = auth.uid() and p.activo) $$;

create or replace function privado.es_el_estudiante(est uuid) returns boolean
language sql stable security definer set search_path = ''
as $$ select exists(select 1 from public.estudiantes e join public.perfiles p on p.id = e.perfil_id
                    where e.id = est and e.perfil_id = auth.uid() and p.activo) $$;

create or replace function privado.es_docente_de(est uuid) returns boolean
language sql stable security definer set search_path = ''
as $$ select exists(select 1 from public.estudiantes e join public.asignaciones a on a.grado = e.grado and a.sede_id = e.sede_id
                    join public.perfiles p on p.id = a.docente_id
                    where e.id = est and a.docente_id = auth.uid() and p.activo) $$;

create or replace function privado.dicta(materia smallint, grado text, sede smallint) returns boolean
language sql stable security definer set search_path = ''
as $$ select exists(select 1 from public.asignaciones a join public.perfiles p on p.id = a.docente_id
                    where a.docente_id = auth.uid() and a.materia_id = materia and a.grado = dicta.grado and a.sede_id = sede and p.activo) $$;

create or replace function privado.puede_ver_estudiante(est uuid) returns boolean
language sql stable security definer set search_path = ''
as $$ select privado.tiene_rol('admin','coordinacion') or privado.es_acudiente_de(est)
          or privado.es_el_estudiante(est) or privado.es_docente_de(est) $$;

revoke all on all functions in schema privado from public, anon;
grant execute on all functions in schema privado to authenticated, service_role;

-- ---------------------------------------------------------------------
-- 4. Triggers de integridad
-- ---------------------------------------------------------------------
create or replace function privado.tocar_actualizado() returns trigger
language plpgsql set search_path = '' as $$
begin new.actualizado := now(); return new; end $$;

drop trigger if exists perfiles_actualizado on public.perfiles;
create trigger perfiles_actualizado before update on public.perfiles for each row execute function privado.tocar_actualizado();
drop trigger if exists notas_actualizado on public.notas;
create trigger notas_actualizado before update on public.notas for each row execute function privado.tocar_actualizado();

-- Nadie (salvo administración) puede cambiarse el rol, el documento ni activarse a sí mismo.
create or replace function privado.proteger_perfil() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or privado.tiene_rol('admin') then return new; end if;
  if new.id is distinct from old.id or new.rol is distinct from old.rol or new.documento is distinct from old.documento
     or new.activo is distinct from old.activo or new.sede_id is distinct from old.sede_id
     or new.correo_verificado is distinct from old.correo_verificado and new.correo_verificado then
    raise exception 'No tienes permiso para cambiar estos datos' using errcode = '42501';
  end if;
  -- si cambia el correo, deja de estar verificado
  if new.correo_recuperacion is distinct from old.correo_recuperacion then new.correo_verificado := false; end if;
  return new;
end $$;
drop trigger if exists perfiles_proteger on public.perfiles;
create trigger perfiles_proteger before update on public.perfiles for each row execute function privado.proteger_perfil();

-- La nota la registra quien la pone, no quien dice ponerla.
create or replace function privado.sellar_autor() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is not null and not privado.tiene_rol('admin') then
    if tg_table_name = 'notas' then new.docente_id := auth.uid();
    elsif tg_table_name = 'tareas' and tg_op = 'INSERT' then new.docente_id := auth.uid();
    elsif tg_table_name = 'asistencia' then new.registrado_por := auth.uid();
    elsif tg_table_name = 'observador' and tg_op = 'INSERT' then new.autor_id := auth.uid();
    elsif tg_table_name = 'comunicados' and tg_op = 'INSERT' then new.autor_id := auth.uid();
    elsif tg_table_name = 'solicitudes' and tg_op = 'INSERT' then new.solicitante_id := auth.uid();
    end if;
    -- en una edición nadie puede reasignar el autor original
    if tg_op = 'UPDATE' then
      if tg_table_name = 'tareas' then new.docente_id := old.docente_id;
      elsif tg_table_name = 'observador' then new.autor_id := old.autor_id;
      elsif tg_table_name = 'comunicados' then new.autor_id := old.autor_id;
      elsif tg_table_name = 'solicitudes' then new.solicitante_id := old.solicitante_id;
      end if;
    end if;
  end if;
  return new;
end $$;
do $$ declare t text; begin
  foreach t in array array['notas','tareas','asistencia','observador','comunicados','solicitudes'] loop
    execute format('drop trigger if exists %I on public.%I', t || '_autor', t);
    execute format('create trigger %I before insert or update on public.%I for each row execute function privado.sellar_autor()', t || '_autor', t);
  end loop;
end $$;

-- Observador: la familia solo puede marcar "enterado"; el texto no se toca.
create or replace function privado.controlar_observador() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or privado.tiene_rol('admin','coordinacion') or privado.es_docente_de(old.estudiante_id) then return new; end if;
  if (to_jsonb(new) - 'enterado') <> (to_jsonb(old) - 'enterado') then
    raise exception 'Solo puedes confirmar que leíste la anotación' using errcode = '42501';
  end if;
  return new;
end $$;
drop trigger if exists observador_control on public.observador;
create trigger observador_control before update on public.observador for each row execute function privado.controlar_observador();

-- Pagos: solo tesorería/administración aprueban, y se sella quién y cuándo.
create or replace function privado.controlar_pago() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then return new; end if;
  if privado.tiene_rol('tesoreria','admin') then
    if new.estado = 'aprobado' and (tg_op = 'INSERT' or old.estado <> 'aprobado') then
      new.aprobado_por := auth.uid(); new.aprobado_en := now();
    elsif new.estado <> 'aprobado' then
      new.aprobado_por := null; new.aprobado_en := null;
    end if;
    return new;
  end if;
  -- la familia solo puede reportar su pago (pendiente/rechazado → en_revision) con medio, referencia y comprobante
  if tg_op = 'UPDATE' and old.estado in ('pendiente','rechazado') and new.estado = 'en_revision'
     and new.valor = old.valor and new.concepto = old.concepto and new.vence = old.vence and new.estudiante_id = old.estudiante_id
     and new.aprobado_por is null then
    new.reportado_por := auth.uid();
    return new;
  end if;
  raise exception 'No tienes permiso para modificar este pago' using errcode = '42501';
end $$;
drop trigger if exists pagos_control on public.pagos;
create trigger pagos_control before insert or update on public.pagos for each row execute function privado.controlar_pago();

-- Auditoría automática de cambios sensibles.
create or replace function privado.auditar() returns trigger
language plpgsql security definer set search_path = '' as $$
declare j jsonb;
begin
  j := case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end;
  insert into public.auditoria(actor, accion, tabla, registro, detalle)
  values (auth.uid(), lower(tg_op), tg_table_name, j ->> 'id',
          case when tg_table_name = 'perfiles'
               then jsonb_build_object('rol', j -> 'rol', 'activo', j -> 'activo')   -- sin datos de contacto en la bitácora
               else jsonb_strip_nulls(jsonb_build_object('estado', j -> 'estado', 'valor', j -> 'valor', 'periodo', j -> 'periodo')) end);
  return null;
end $$;
do $$ declare t text; begin
  foreach t in array array['perfiles','notas','pagos','observador','comunicados'] loop
    execute format('drop trigger if exists %I on public.%I', t || '_auditoria', t);
    execute format('create trigger %I after insert or update or delete on public.%I for each row execute function privado.auditar()', t || '_auditoria', t);
  end loop;
end $$;

create or replace function privado.auditoria_inmutable() returns trigger
language plpgsql set search_path = '' as $$
begin raise exception 'La auditoría no se puede modificar ni borrar' using errcode = '42501'; end $$;
drop trigger if exists auditoria_bloqueo on public.auditoria;
create trigger auditoria_bloqueo before update or delete on public.auditoria for each row execute function privado.auditoria_inmutable();
drop trigger if exists auditoria_bloqueo_truncate on public.auditoria;
create trigger auditoria_bloqueo_truncate before truncate on public.auditoria for each statement execute function privado.auditoria_inmutable();

-- ---------------------------------------------------------------------
-- 5. Permisos: anónimos sin acceso; autenticados solo lo que dicen las políticas
-- ---------------------------------------------------------------------
revoke all on all tables in schema public from anon, public;
revoke all on all sequences in schema public from anon, public;
revoke all on all functions in schema public from anon, public;
alter default privileges in schema public revoke all on tables from anon, public;
alter default privileges in schema public revoke all on functions from anon, public;
revoke all on all tables in schema privado from anon, authenticated, public;

grant select, insert, update, delete on all tables in schema public to authenticated;
-- perfiles: cada quien solo puede editar sus datos de contacto (permiso por columna)
revoke insert, update, delete on public.perfiles from authenticated;
grant update (correo_recuperacion, whatsapp_recuperacion, whatsapp_autorizado) on public.perfiles to authenticated;
-- auditoría: solo lectura (las filas las escribe el trigger)
revoke insert, update, delete on public.auditoria from authenticated;

-- ---------------------------------------------------------------------
-- 6. Row Level Security
-- ---------------------------------------------------------------------
do $$ declare t text; begin
  foreach t in array array['sedes','perfiles','estudiantes','acudientes_estudiantes','materias','asignaciones','notas','tareas',
                           'entregas','asistencia','observador','comunicados','comunicados_lecturas','solicitudes','pagos','auditoria'] loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;
alter table privado.intentos_ingreso enable row level security;  -- sin políticas: solo service_role

-- Catálogos: cualquiera con sesión los lee; solo administración los cambia.
drop policy if exists sedes_leer on public.sedes;
create policy sedes_leer on public.sedes for select to authenticated using (true);
drop policy if exists sedes_admin on public.sedes;
create policy sedes_admin on public.sedes for all to authenticated using (privado.tiene_rol('admin')) with check (privado.tiene_rol('admin'));
drop policy if exists materias_leer on public.materias;
create policy materias_leer on public.materias for select to authenticated using (true);
drop policy if exists materias_admin on public.materias;
create policy materias_admin on public.materias for all to authenticated using (privado.tiene_rol('admin')) with check (privado.tiene_rol('admin'));

-- Perfiles: el propio, los acudientes ven los perfiles de sus hijos-estudiantes; administración y coordinación ven todos.
drop policy if exists perfiles_leer on public.perfiles;
create policy perfiles_leer on public.perfiles for select to authenticated using (
  id = (select auth.uid()) or privado.tiene_rol('admin','coordinacion')
  or exists(select 1 from public.estudiantes e where e.perfil_id = perfiles.id and privado.es_acudiente_de(e.id)));
drop policy if exists perfiles_editar_propio on public.perfiles;
create policy perfiles_editar_propio on public.perfiles for update to authenticated
  using (id = (select auth.uid()) or privado.tiene_rol('admin')) with check (id = (select auth.uid()) or privado.tiene_rol('admin'));

-- Estudiantes y vínculos
drop policy if exists estudiantes_leer on public.estudiantes;
create policy estudiantes_leer on public.estudiantes for select to authenticated using (privado.puede_ver_estudiante(id) or privado.tiene_rol('tesoreria'));
drop policy if exists estudiantes_admin on public.estudiantes;
create policy estudiantes_admin on public.estudiantes for all to authenticated using (privado.tiene_rol('admin')) with check (privado.tiene_rol('admin'));
drop policy if exists vinculos_leer on public.acudientes_estudiantes;
create policy vinculos_leer on public.acudientes_estudiantes for select to authenticated using (acudiente_id = (select auth.uid()) or privado.tiene_rol('admin','coordinacion','tesoreria'));
drop policy if exists vinculos_admin on public.acudientes_estudiantes;
create policy vinculos_admin on public.acudientes_estudiantes for all to authenticated using (privado.tiene_rol('admin')) with check (privado.tiene_rol('admin'));
drop policy if exists asignaciones_leer on public.asignaciones;
create policy asignaciones_leer on public.asignaciones for select to authenticated using (docente_id = (select auth.uid()) or privado.tiene_rol('admin','coordinacion'));
drop policy if exists asignaciones_coord on public.asignaciones;
create policy asignaciones_coord on public.asignaciones for all to authenticated using (privado.tiene_rol('admin','coordinacion')) with check (privado.tiene_rol('admin','coordinacion'));

-- Notas: las ve quien puede ver al estudiante; las escribe solo el docente que dicta esa materia en ese grado y sede.
drop policy if exists notas_leer on public.notas;
create policy notas_leer on public.notas for select to authenticated using (privado.puede_ver_estudiante(estudiante_id));
drop policy if exists notas_docente_insertar on public.notas;
create policy notas_docente_insertar on public.notas for insert to authenticated with check (
  privado.tiene_rol('admin') or exists(select 1 from public.estudiantes e where e.id = estudiante_id and privado.dicta(materia_id, e.grado, e.sede_id)));
drop policy if exists notas_docente_editar on public.notas;
create policy notas_docente_editar on public.notas for update to authenticated
  using (privado.tiene_rol('admin') or exists(select 1 from public.estudiantes e where e.id = estudiante_id and privado.dicta(materia_id, e.grado, e.sede_id)))
  with check (privado.tiene_rol('admin') or exists(select 1 from public.estudiantes e where e.id = estudiante_id and privado.dicta(materia_id, e.grado, e.sede_id)));
drop policy if exists notas_admin_borrar on public.notas;
create policy notas_admin_borrar on public.notas for delete to authenticated using (privado.tiene_rol('admin'));

-- Tareas: las ven los del grado/sede (estudiantes y sus acudientes) y el personal; las crea quien dicta.
drop policy if exists tareas_leer on public.tareas;
create policy tareas_leer on public.tareas for select to authenticated using (
  privado.tiene_rol('admin','coordinacion') or docente_id = (select auth.uid())
  or exists(select 1 from public.estudiantes e where e.grado = tareas.grado and e.sede_id = tareas.sede_id
            and (e.perfil_id = (select auth.uid()) or privado.es_acudiente_de(e.id))));
drop policy if exists tareas_crear on public.tareas;
create policy tareas_crear on public.tareas for insert to authenticated with check (privado.tiene_rol('admin') or privado.dicta(materia_id, grado, sede_id));
drop policy if exists tareas_editar on public.tareas;
create policy tareas_editar on public.tareas for update to authenticated using (docente_id = (select auth.uid()) or privado.tiene_rol('admin'))
  with check (privado.tiene_rol('admin') or privado.dicta(materia_id, grado, sede_id));
drop policy if exists tareas_borrar on public.tareas;
create policy tareas_borrar on public.tareas for delete to authenticated using (docente_id = (select auth.uid()) or privado.tiene_rol('admin'));

-- Entregas: el estudiante entrega lo suyo; la ven él, su acudiente y el docente de la tarea.
drop policy if exists entregas_leer on public.entregas;
create policy entregas_leer on public.entregas for select to authenticated using (
  privado.es_el_estudiante(estudiante_id) or privado.es_acudiente_de(estudiante_id) or privado.tiene_rol('admin','coordinacion')
  or exists(select 1 from public.tareas t where t.id = tarea_id and t.docente_id = (select auth.uid())));
drop policy if exists entregas_crear on public.entregas;
create policy entregas_crear on public.entregas for insert to authenticated with check (
  privado.es_el_estudiante(estudiante_id) and archivo like ((select auth.uid())::text || '/%'));

-- Asistencia: la registra el docente del grado; la ven quienes pueden ver al estudiante.
drop policy if exists asistencia_leer on public.asistencia;
create policy asistencia_leer on public.asistencia for select to authenticated using (privado.puede_ver_estudiante(estudiante_id));
drop policy if exists asistencia_registrar on public.asistencia;
create policy asistencia_registrar on public.asistencia for insert to authenticated with check (privado.es_docente_de(estudiante_id) or privado.tiene_rol('admin','coordinacion'));
drop policy if exists asistencia_corregir on public.asistencia;
create policy asistencia_corregir on public.asistencia for update to authenticated using (privado.es_docente_de(estudiante_id) or privado.tiene_rol('admin','coordinacion'))
  with check (privado.es_docente_de(estudiante_id) or privado.tiene_rol('admin','coordinacion'));

-- Observador
drop policy if exists observador_leer on public.observador;
create policy observador_leer on public.observador for select to authenticated using (privado.puede_ver_estudiante(estudiante_id));
drop policy if exists observador_escribir on public.observador;
create policy observador_escribir on public.observador for insert to authenticated with check (privado.es_docente_de(estudiante_id) or privado.tiene_rol('admin','coordinacion'));
drop policy if exists observador_enterado on public.observador;
create policy observador_enterado on public.observador for update to authenticated
  using (privado.es_acudiente_de(estudiante_id) or privado.tiene_rol('admin','coordinacion'))
  with check (privado.es_acudiente_de(estudiante_id) or privado.tiene_rol('admin','coordinacion'));

-- Comunicados: los publica administración/coordinación; los lee la comunidad de la sede.
drop policy if exists comunicados_leer on public.comunicados;
create policy comunicados_leer on public.comunicados for select to authenticated using (
  sede_id is null or privado.tiene_rol('admin','coordinacion','tesoreria')
  or exists(select 1 from public.perfiles p where p.id = (select auth.uid()) and p.sede_id = comunicados.sede_id)
  or exists(select 1 from public.estudiantes e where e.sede_id = comunicados.sede_id and (e.perfil_id = (select auth.uid()) or privado.es_acudiente_de(e.id))));
drop policy if exists comunicados_publicar on public.comunicados;
create policy comunicados_publicar on public.comunicados for insert to authenticated with check (privado.tiene_rol('admin','coordinacion'));
drop policy if exists comunicados_editar on public.comunicados;
create policy comunicados_editar on public.comunicados for update to authenticated using (privado.tiene_rol('admin','coordinacion')) with check (privado.tiene_rol('admin','coordinacion'));
drop policy if exists comunicados_borrar on public.comunicados;
create policy comunicados_borrar on public.comunicados for delete to authenticated using (privado.tiene_rol('admin'));
drop policy if exists lecturas_propias on public.comunicados_lecturas;
create policy lecturas_propias on public.comunicados_lecturas for all to authenticated
  using (perfil_id = (select auth.uid())) with check (perfil_id = (select auth.uid()));
drop policy if exists lecturas_admin on public.comunicados_lecturas;
create policy lecturas_admin on public.comunicados_lecturas for select to authenticated using (privado.tiene_rol('admin','coordinacion'));

-- Solicitudes (justificaciones, certificados)
drop policy if exists solicitudes_leer on public.solicitudes;
create policy solicitudes_leer on public.solicitudes for select to authenticated using (
  solicitante_id = (select auth.uid()) or privado.tiene_rol('admin','coordinacion'));
drop policy if exists solicitudes_crear on public.solicitudes;
create policy solicitudes_crear on public.solicitudes for insert to authenticated with check (
  estado = 'Recibida' and nota is null
  and (estudiante_id is null or privado.es_acudiente_de(estudiante_id) or privado.es_el_estudiante(estudiante_id))
  and (soporte is null or soporte like ((select auth.uid())::text || '/%')));
drop policy if exists solicitudes_gestionar on public.solicitudes;
create policy solicitudes_gestionar on public.solicitudes for update to authenticated using (privado.tiene_rol('admin','coordinacion')) with check (privado.tiene_rol('admin','coordinacion'));

-- Pagos: la familia ve y reporta lo de sus hijos; tesorería y administración gestionan.
drop policy if exists pagos_leer on public.pagos;
create policy pagos_leer on public.pagos for select to authenticated using (
  privado.es_acudiente_de(estudiante_id) or privado.tiene_rol('tesoreria','admin'));
drop policy if exists pagos_crear on public.pagos;
create policy pagos_crear on public.pagos for insert to authenticated with check (privado.tiene_rol('tesoreria','admin'));
drop policy if exists pagos_reportar on public.pagos;
create policy pagos_reportar on public.pagos for update to authenticated
  using (privado.es_acudiente_de(estudiante_id) or privado.tiene_rol('tesoreria','admin'))
  with check ((privado.es_acudiente_de(estudiante_id) and (comprobante is null or comprobante like ((select auth.uid())::text || '/%')))
              or privado.tiene_rol('tesoreria','admin'));
drop policy if exists pagos_borrar on public.pagos;
create policy pagos_borrar on public.pagos for delete to authenticated using (privado.tiene_rol('admin'));

-- Auditoría: solo administración la lee.
drop policy if exists auditoria_leer on public.auditoria;
create policy auditoria_leer on public.auditoria for select to authenticated using (privado.tiene_rol('admin'));

-- ---------------------------------------------------------------------
-- 7. Funciones de la API (sin SQL dinámico → sin inyección SQL)
-- ---------------------------------------------------------------------
-- Búsqueda de estudiantes: SECURITY INVOKER (respeta RLS), parámetros tipados, comodines escapados y límite.
create or replace function public.buscar_estudiantes(q text, limite int default 20)
returns table(id uuid, nombre text, grado text, sede text)
language sql stable security invoker set search_path = ''
as $$
  select e.id, e.nombre, e.grado, s.nombre
  from public.estudiantes e join public.sedes s on s.id = e.sede_id
  where char_length(q) between 2 and 60
    and (e.nombre ilike '%' || replace(replace(replace(q, '\', '\\'), '%', '\%'), '_', '\_') || '%' or e.documento = q)
  order by e.nombre
  limit least(greatest(limite, 1), 50)
$$;
revoke all on function public.buscar_estudiantes(text, int) from public, anon;
grant execute on function public.buscar_estudiantes(text, int) to authenticated;

-- Marcar un comunicado como leído / enterado (solo para uno mismo).
create or replace function public.marcar_comunicado(comunicado uuid, enterado boolean default false)
returns void language sql security invoker set search_path = ''
as $$
  insert into public.comunicados_lecturas(comunicado_id, perfil_id, enterado)
  values (comunicado, auth.uid(), enterado)
  on conflict (comunicado_id, perfil_id) do update set enterado = public.comunicados_lecturas.enterado or excluded.enterado, leido = now()
$$;
revoke all on function public.marcar_comunicado(uuid, boolean) from public, anon;
grant execute on function public.marcar_comunicado(uuid, boolean) to authenticated;

-- Límite de intentos de ingreso (lo llama la Edge Function con service_role antes de autenticar).
create or replace function privado.puede_intentar(doc_hash text) returns boolean
language sql stable security definer set search_path = ''
as $$
  select count(*) < 5 from privado.intentos_ingreso
  where documento_hash = doc_hash and not exito and creado > now() - interval '15 minutes'
$$;
revoke all on function privado.puede_intentar(text) from public, anon, authenticated;
grant execute on function privado.puede_intentar(text) to service_role;

-- ---------------------------------------------------------------------
-- 8. Almacenamiento (comprobantes, entregas y soportes): privado, 5 MB, tipos permitidos
--    Ruta obligatoria: <uid del usuario>/<archivo>
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('comprobantes', 'comprobantes', false, 5242880, array['application/pdf','image/jpeg','image/png','image/webp']),
  ('entregas', 'entregas', false, 5242880, array['application/pdf','image/jpeg','image/png','image/webp','application/vnd.openxmlformats-officedocument.wordprocessingml.document']),
  ('soportes', 'soportes', false, 5242880, array['application/pdf','image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists archivos_subir_propios on storage.objects;
create policy archivos_subir_propios on storage.objects for insert to authenticated with check (
  bucket_id in ('comprobantes','entregas','soportes')
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and name ~ '^[0-9a-f-]{36}/[A-Za-z0-9._ -]{1,120}$'
  and lower(name) ~ '\.(pdf|jpe?g|png|webp|docx)$');
drop policy if exists archivos_ver_propios on storage.objects;
create policy archivos_ver_propios on storage.objects for select to authenticated using (
  bucket_id in ('comprobantes','entregas','soportes')
  and ((storage.foldername(name))[1] = (select auth.uid())::text
       or (bucket_id = 'comprobantes' and privado.tiene_rol('tesoreria','admin'))
       or (bucket_id = 'soportes' and privado.tiene_rol('coordinacion','admin'))
       or (bucket_id = 'entregas' and privado.tiene_rol('docente','admin'))));
-- No hay políticas de update/delete: un archivo subido no se puede reemplazar ni borrar desde la app.


-- ---------------------------------------------------------------------
-- 9. Notificaciones (Web Push) y controles contra abuso
-- ---------------------------------------------------------------------
-- Suscripciones de cada dispositivo. Solo se aceptan servicios push conocidos (evita que el
-- servidor de avisos haga peticiones a direcciones arbitrarias: SSRF).
create table if not exists public.push_suscripciones(
  id uuid primary key default gen_random_uuid(),
  perfil_id uuid not null references public.perfiles on delete cascade,
  endpoint text not null unique check (char_length(endpoint) <= 1000 and endpoint ~ '^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9-]+\.notify\.windows\.com|[a-z0-9.-]+\.push\.apple\.com)/'),
  p256dh text not null check (p256dh ~ '^[A-Za-z0-9_-]{80,120}$'),
  auth text not null check (auth ~ '^[A-Za-z0-9_-]{16,32}$'),
  categorias text[] not null default array['comunicados','tareas','notas','pagos'] check (categorias <@ array['comunicados','tareas','notas','pagos']),
  privado boolean not null default true,         -- sin detalles en la pantalla bloqueada
  silencio boolean not null default true,        -- nada entre 9 p. m. y 6 a. m.
  dispositivo text check (dispositivo is null or char_length(dispositivo) <= 60),
  creado timestamptz not null default now(),
  ultimo_envio timestamptz
);
create index if not exists push_perfil_idx on public.push_suscripciones (perfil_id);
alter table public.push_suscripciones enable row level security;
grant select, insert, update, delete on public.push_suscripciones to authenticated;
drop policy if exists push_propias on public.push_suscripciones;
create policy push_propias on public.push_suscripciones for all to authenticated
  using (perfil_id = (select auth.uid())) with check (perfil_id = (select auth.uid()));
-- Máximo 5 dispositivos por persona.
create or replace function privado.limitar_dispositivos() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.push_suscripciones where perfil_id = new.perfil_id) >= 5 then
    raise exception 'Ya tienes 5 dispositivos con notificaciones. Desactiva uno antes de agregar otro.' using errcode = '54000';
  end if;
  return new;
end $$;
drop trigger if exists push_limite on public.push_suscripciones;
create trigger push_limite before insert on public.push_suscripciones for each row execute function privado.limitar_dispositivos();

-- Bitácora de envíos (para el límite de ritmo de la Edge Function). RLS sin políticas y sin
-- permisos para anon/authenticated: solo la Edge Function (service_role) la lee y escribe.
create table if not exists public.envios_avisos(
  id bigint generated always as identity primary key,
  autor uuid references public.perfiles on delete set null,
  categoria text not null check (categoria in ('comunicados','tareas','notas','pagos')),
  destinatarios int not null check (destinatarios between 0 and 5000),
  creado timestamptz not null default now()
);
alter table public.envios_avisos enable row level security;
revoke all on public.envios_avisos from anon, authenticated, public;

-- Comunicados: sin etiquetas HTML guardadas (defensa extra contra XSS) y máximo 20 por hora por autor.
alter table public.comunicados drop constraint if exists comunicados_sin_html;
alter table public.comunicados add constraint comunicados_sin_html check (titulo !~ '<[a-zA-Z/!?]' and cuerpo !~ '<[a-zA-Z/!?]');
create or replace function privado.ritmo_comunicados() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.comunicados where autor_id = new.autor_id and publicado > now() - interval '1 hour') >= 20 then
    raise exception 'Límite de 20 comunicados por hora alcanzado' using errcode = '54000';
  end if;
  return new;
end $$;
drop trigger if exists comunicados_ritmo on public.comunicados;
create trigger comunicados_ritmo before insert on public.comunicados for each row execute function privado.ritmo_comunicados();

-- Solicitudes: máximo 10 por día por persona (evita llenar la bandeja de coordinación).
create or replace function privado.ritmo_solicitudes() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.solicitudes where solicitante_id = new.solicitante_id and creado > now() - interval '1 day') >= 10 then
    raise exception 'Límite de 10 solicitudes por día alcanzado' using errcode = '54000';
  end if;
  return new;
end $$;
drop trigger if exists solicitudes_ritmo on public.solicitudes;
create trigger solicitudes_ritmo before insert on public.solicitudes for each row execute function privado.ritmo_solicitudes();

-- Registro de intentos de ingreso (lo usa la Edge Function de login con service_role).
create or replace function privado.registrar_intento(doc_hash text, ip text, ok boolean) returns void
language sql security definer set search_path = ''
as $$
  insert into privado.intentos_ingreso(documento_hash, ip_hash, exito)
  values (doc_hash, encode(extensions.digest(coalesce(ip, ''), 'sha256'), 'hex'), ok);
  delete from privado.intentos_ingreso where creado < now() - interval '30 days';
$$;
revoke all on function privado.registrar_intento(text, text, boolean) from public, anon, authenticated;
grant execute on function privado.registrar_intento(text, text, boolean) to service_role;

commit;

-- =====================================================================
-- Notas de operación (no ejecutar):
--   * Auth: activar "Leaked password protection", longitud mínima 8, confirmación de correo,
--     CAPTCHA (hCaptcha/Turnstile) en el login y límite de tasa en Auth > Rate Limits.
--   * Correo interno: <documento>@bhs.portal ; la clave inicial se fuerza a cambiar con debe_cambiar_clave.
--   * La service_role key SOLO vive en Edge Functions / servidor. En el navegador va únicamente la anon key.
--   * Exponer en la API solo el esquema "public" (Settings > API). "privado" nunca.
--   * Revisar Database > Advisors (security) después de cada migración.
-- =====================================================================
