-- =====================================================================
-- Portal BHS · Pruebas de seguridad del esquema (RLS, permisos, triggers)
-- Ejecutar SOLO en una base local o de pruebas (supabase start), nunca en producción:
--   psql "$DB_URL" -v ON_ERROR_STOP=1 -f supabase/tests/rls_pruebas.sql
-- Todo corre dentro de una transacción que se revierte al final.
-- Si alguna regla falla, el script se detiene con "FALLO: ...".
-- =====================================================================
begin;

-- ---------- datos de prueba ----------
insert into auth.users(id, email) values
 ('00000000-0000-0000-0000-0000000000a1','1001@bhs.portal'),
 ('00000000-0000-0000-0000-0000000000a2','1002@bhs.portal'),
 ('00000000-0000-0000-0000-0000000000e3','2001@bhs.portal'),
 ('00000000-0000-0000-0000-0000000000d1','3001@bhs.portal'),
 ('00000000-0000-0000-0000-0000000000f1','4001@bhs.portal'),
 ('00000000-0000-0000-0000-0000000000c1','5001@bhs.portal');
insert into public.sedes(id, nombre) overriding system value values (901,'Crespo prueba'),(902,'Country prueba');
insert into public.materias(id, nombre) overriding system value values (901,'Matemáticas prueba'),(902,'Inglés prueba');
insert into public.perfiles(id, documento, nombre, rol, sede_id) values
 ('00000000-0000-0000-0000-0000000000a1','1001','Marta Pérez','acudiente',901),
 ('00000000-0000-0000-0000-0000000000a2','1002','Pedro Gómez','acudiente',902),
 ('00000000-0000-0000-0000-0000000000e3','2001','Camila Torres','estudiante',901),
 ('00000000-0000-0000-0000-0000000000d1','3001','Luis Herrera','docente',901),
 ('00000000-0000-0000-0000-0000000000f1','4001','Coordinación','admin',901),
 ('00000000-0000-0000-0000-0000000000c1','5001','Tesorería','tesoreria',901);
insert into public.estudiantes(id, perfil_id, documento, nombre, grado, sede_id) values
 ('10000000-0000-0000-0000-000000000001', null, '50011','Sofía Pérez','3º',901),
 ('10000000-0000-0000-0000-000000000002', null, '50021','Ana Gómez','3º',902),
 ('10000000-0000-0000-0000-000000000003','00000000-0000-0000-0000-0000000000e3','20011','Camila Torres','9º',901);
insert into public.acudientes_estudiantes values
 ('00000000-0000-0000-0000-0000000000a1','10000000-0000-0000-0000-000000000001','madre'),
 ('00000000-0000-0000-0000-0000000000a2','10000000-0000-0000-0000-000000000002','padre');
insert into public.asignaciones values ('00000000-0000-0000-0000-0000000000d1',901,'3º',901);
insert into public.notas(estudiante_id, materia_id, periodo, valor, docente_id) values
 ('10000000-0000-0000-0000-000000000001',901,1,8.5,'00000000-0000-0000-0000-0000000000d1'),
 ('10000000-0000-0000-0000-000000000002',901,1,7.0,'00000000-0000-0000-0000-0000000000d1'),
 ('10000000-0000-0000-0000-000000000003',902,1,9.1,'00000000-0000-0000-0000-0000000000d1');
insert into public.pagos(id, estudiante_id, concepto, mes, anio, valor, vence) values
 ('20000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','pension',3,2027,380000,'2027-03-10');
insert into public.observador(id, estudiante_id, tipo, detalle, autor_id) values
 ('30000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','felicitacion','Excelente participación','00000000-0000-0000-0000-0000000000d1');

-- ---------- 1. Anónimo: sin acceso a nada ----------
set local role anon;
do $$ begin
  begin perform 1 from public.notas; raise exception 'FALLO: anon pudo leer notas';
  exception when insufficient_privilege then null; end;
  begin perform 1 from public.perfiles; raise exception 'FALLO: anon pudo leer perfiles';
  exception when insufficient_privilege then null; end;
  begin perform public.buscar_estudiantes('Sof'); raise exception 'FALLO: anon pudo usar la búsqueda';
  exception when insufficient_privilege then null; end;
end $$;
reset role;

-- ---------- 2. Acudiente de Crespo ----------
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
do $$ begin
  if (select count(*) from public.notas) <> 1 then raise exception 'FALLO: el acudiente ve notas que no son de su hijo'; end if;
  if exists(select 1 from public.estudiantes where id = '10000000-0000-0000-0000-000000000002') then raise exception 'FALLO: ve a un estudiante ajeno'; end if;
  if (select count(*) from public.perfiles) <> 1 then raise exception 'FALLO: ve perfiles ajenos'; end if;
  if exists(select 1 from public.auditoria) then raise exception 'FALLO: el acudiente lee la auditoría'; end if;
  -- no puede poner notas
  begin insert into public.notas(estudiante_id, materia_id, periodo, valor, docente_id) values ('10000000-0000-0000-0000-000000000001',901,2,10,'00000000-0000-0000-0000-0000000000a1');
    raise exception 'FALLO: el acudiente insertó una nota';
  exception when insufficient_privilege then null; end;
  -- no puede subirse de rol (permiso por columna)
  begin update public.perfiles set rol = 'admin' where id = auth.uid(); raise exception 'FALLO: se cambió el rol';
  exception when insufficient_privilege then null; end;
  -- sí puede actualizar su correo; un correo inválido lo rechaza la base
  update public.perfiles set correo_recuperacion = 'marta@correo.com' where id = auth.uid();
  begin update public.perfiles set correo_recuperacion = 'no-es-correo' where id = auth.uid(); raise exception 'FALLO: aceptó un correo inválido';
  exception when check_violation then null; end;
  -- WhatsApp sin autorización: rechazado
  begin update public.perfiles set whatsapp_recuperacion = '+573001234567', whatsapp_autorizado = false where id = auth.uid(); raise exception 'FALLO: guardó WhatsApp sin autorización';
  exception when check_violation then null; end;
  -- pagos: puede reportar, no aprobar
  update public.pagos set estado = 'en_revision', medio = 'nequi', referencia = 'NQ-12345' where id = '20000000-0000-0000-0000-000000000001';
  begin update public.pagos set estado = 'aprobado' where id = '20000000-0000-0000-0000-000000000001'; raise exception 'FALLO: la familia aprobó su propio pago';
  exception when insufficient_privilege then null; end;
  begin update public.pagos set valor = 1 where id = '20000000-0000-0000-0000-000000000001'; raise exception 'FALLO: la familia cambió el valor';
  exception when insufficient_privilege then null; end;
  -- observador: solo marca enterado
  update public.observador set enterado = true where id = '30000000-0000-0000-0000-000000000001';
  begin update public.observador set detalle = 'Texto cambiado por la familia' where id = '30000000-0000-0000-0000-000000000001'; raise exception 'FALLO: la familia editó el observador';
  exception when insufficient_privilege then null; end;
  -- inyección SQL en la búsqueda: se trata como texto, no como código
  if exists(select 1 from public.buscar_estudiantes($q$' or 1=1 --$q$)) then raise exception 'FALLO: inyección en la búsqueda'; end if;
  if exists(select 1 from public.buscar_estudiantes('%%')) then raise exception 'FALLO: comodines sin escapar'; end if;
  if (select count(*) from public.buscar_estudiantes('Ana')) <> 0 then raise exception 'FALLO: la búsqueda salta la RLS'; end if;
  -- no puede publicar comunicados
  begin insert into public.comunicados(autor_id, categoria, titulo, cuerpo) values (auth.uid(),'Urgente','Aviso falso','Mensaje que no debería salir');
    raise exception 'FALLO: el acudiente publicó un comunicado';
  exception when insufficient_privilege then null; end;
  -- archivos: solo en su propia carpeta
  begin insert into storage.objects(bucket_id, name) values ('comprobantes','00000000-0000-0000-0000-0000000000a2/recibo.pdf'); raise exception 'FALLO: subió a carpeta ajena';
  exception when insufficient_privilege then null; end;
  insert into storage.objects(bucket_id, name) values ('comprobantes','00000000-0000-0000-0000-0000000000a1/recibo-marzo.pdf');
  begin insert into storage.objects(bucket_id, name) values ('comprobantes','00000000-0000-0000-0000-0000000000a1/script.html'); raise exception 'FALLO: aceptó un .html';
  exception when insufficient_privilege then null; end;
end $$;
reset role;

-- ---------- 3. Docente ----------
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000d1","role":"authenticated"}',true);
do $$ begin
  insert into public.notas(estudiante_id, materia_id, periodo, valor, docente_id)
  values ('10000000-0000-0000-0000-000000000001',901,2,9.0,'00000000-0000-0000-0000-0000000000f1');
  if (select docente_id from public.notas where estudiante_id = '10000000-0000-0000-0000-000000000001' and periodo = 2) <> auth.uid()
    then raise exception 'FALLO: no se selló el docente real'; end if;
  begin insert into public.notas(estudiante_id, materia_id, periodo, valor, docente_id) values ('10000000-0000-0000-0000-000000000002',901,2,6,auth.uid());
    raise exception 'FALLO: calificó a un estudiante de otra sede';
  exception when insufficient_privilege then null; end;
  begin insert into public.notas(estudiante_id, materia_id, periodo, valor, docente_id) values ('10000000-0000-0000-0000-000000000001',902,2,6,auth.uid());
    raise exception 'FALLO: calificó una materia que no dicta';
  exception when insufficient_privilege then null; end;
  begin insert into public.notas(estudiante_id, materia_id, periodo, valor, docente_id) values ('10000000-0000-0000-0000-000000000001',901,3,11,auth.uid());
    raise exception 'FALLO: aceptó una nota fuera de rango';
  exception when check_violation then null; end;
end $$;
reset role;

-- ---------- 4. Estudiante ----------
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000e3","role":"authenticated"}',true);
do $$ begin
  if (select count(*) from public.notas) <> 1 then raise exception 'FALLO: el estudiante ve notas ajenas'; end if;
  if exists(select 1 from public.pagos) then raise exception 'FALLO: el estudiante ve pagos'; end if;
end $$;
reset role;

-- ---------- 5. Tesorería ----------
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
do $$ begin
  update public.pagos set estado = 'aprobado' where id = '20000000-0000-0000-0000-000000000001';
  if (select aprobado_por from public.pagos where id = '20000000-0000-0000-0000-000000000001') <> auth.uid()
    then raise exception 'FALLO: no quedó registrado quién aprobó'; end if;
  if exists(select 1 from public.notas) then raise exception 'FALLO: tesorería ve notas'; end if;
end $$;
reset role;

-- ---------- 6. Administración y auditoría ----------
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000f1","role":"authenticated"}',true);
do $$ begin
  if not exists(select 1 from public.auditoria where tabla = 'pagos') then raise exception 'FALLO: no se auditó el pago'; end if;
  begin delete from public.auditoria; raise exception 'FALLO: se borró la auditoría';
  exception when insufficient_privilege then null; end;
  begin insert into public.comunicados(autor_id, categoria, titulo, cuerpo) values (auth.uid(),'Urgente',E'Hola‮evil','Mensaje con texto invertido oculto');
    raise exception 'FALLO: aceptó caracteres invisibles';
  exception when check_violation then null; end;
  insert into public.comunicados(autor_id, categoria, titulo, cuerpo) values (auth.uid(),'Académico','Entrega de boletines','Los boletines se entregan el viernes.');
end $$;
reset role;

-- La auditoría tampoco se puede borrar con privilegios de dueño.
do $$ begin
  begin delete from public.auditoria; raise exception 'FALLO: el dueño borró la auditoría';
  exception when insufficient_privilege then null; end;
end $$;


-- ---------- 7. Notificaciones y controles contra abuso ----------
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
do $$ begin
  insert into public.push_suscripciones(perfil_id, endpoint, p256dh, auth)
  values (auth.uid(), 'https://fcm.googleapis.com/fcm/send/abc123', repeat('B', 87), repeat('a', 22));
  begin insert into public.push_suscripciones(perfil_id, endpoint, p256dh, auth) values (auth.uid(), 'https://169.254.169.254/latest/meta-data', repeat('B', 87), repeat('a', 22));
    raise exception 'FALLO: aceptó un endpoint push arbitrario (SSRF)';
  exception when check_violation then null; end;
  begin insert into public.push_suscripciones(perfil_id, endpoint, p256dh, auth) values ('00000000-0000-0000-0000-0000000000a2', 'https://fcm.googleapis.com/fcm/send/ajeno', repeat('B', 87), repeat('a', 22));
    raise exception 'FALLO: registró una suscripción a nombre de otra persona';
  exception when insufficient_privilege then null; end;
  begin perform privado.registrar_intento('x', '1.2.3.4', false); raise exception 'FALLO: un usuario llamó registrar_intento';
  exception when insufficient_privilege then null; end;
  begin perform 1 from public.envios_avisos; raise exception 'FALLO: un usuario leyó la bitácora de envíos';
  exception when insufficient_privilege then null; end;
end $$;
reset role;
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a2","role":"authenticated"}',true);
do $$ begin
  if exists(select 1 from public.push_suscripciones) then raise exception 'FALLO: ve suscripciones ajenas'; end if;
end $$;
reset role;
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000f1","role":"authenticated"}',true);
do $$ declare i int; begin
  begin insert into public.comunicados(autor_id, categoria, titulo, cuerpo) values (auth.uid(),'Académico','Aviso con HTML','<img src=x onerror=alert(1)> texto');
    raise exception 'FALLO: guardó HTML en un comunicado';
  exception when check_violation then null; end;
  for i in 1..19 loop  -- con el de la sección 6 suman 20
    insert into public.comunicados(autor_id, categoria, titulo, cuerpo) values (auth.uid(),'Eventos','Aviso número ' || i,'Mensaje de prueba número ' || i);
  end loop;
  begin insert into public.comunicados(autor_id, categoria, titulo, cuerpo) values (auth.uid(),'Eventos','Aviso de más','Este ya supera el límite por hora');
    raise exception 'FALLO: no se aplicó el límite de comunicados por hora';
  exception when program_limit_exceeded then null; end;
end $$;
reset role;

select 'Todas las pruebas de seguridad pasaron' as resultado;
rollback;
