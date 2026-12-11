# Portal BHS con Node.js y PostgreSQL

## Estado

Se añadió una implementación local nueva en `server/` y `portal/live.js`. El servidor sirve el sitio y la API en el mismo origen. Las páginas del portal usan esta implementación; los módulos antiguos de `portal-ext-*` quedan como referencia de diseño y todavía no se migraron íntegramente.

Los registros nuevos de notas incluyen materia, periodo (1–4) y calificación (0–5); asistencia incluye fecha y estado; tareas incluyen materia y vencimiento; pagos incluyen valor entero COP, vencimiento y estado. No existe todavía cálculo de boletines, ponderaciones de materias ni contabilidad. Los registros antiguos del seed pueden no tener esos campos; al editarlos se deben completar. Los comunicados incluyen confirmación de lectura; las tareas permiten entrega de texto por el estudiante. Adjuntos, envío de correo, Web Push, recuperación automatizada por correo y constructor de horarios siguen pendientes. El administrador sí puede asignar manualmente una contraseña nueva al editar una cuenta. Administración también puede crear usuarios y estudiantes, desactivarlos y gestionar asignaciones; los cambios de permisos y contraseñas revocan sus sesiones. Tesorería recibe solo ID y nombre al listar estudiantes, suficientes para asociar un pago; los roles que gestionan perfiles conservan grado y sede. La última cuenta administrativa activa está protegida. No se simulan envíos exitosos.

El portal incluye un seguimiento prototipo de solicitudes de datos personales: `POST /api/privacy-requests` radica desde una cuenta autenticada; `GET` muestra los casos propios y administración puede listar/gestionar todos; `PUT /api/privacy-requests/:id` aplica cambios de estado con control de versión; `POST /api/privacy-requests/:id` permite responder cuando administración solicita información adicional. Si se vincula un estudiante, una cuenta estudiante solo puede elegir su perfil y un acudiente solo un perfil asignado. Los casos comienzan en revisión de identidad; administración registra en una nota interna el método de verificación (sin copiar números ni documentos sensibles) y una resolución antes de responder. La herramienta conserva eventos y no permite borrar casos desde la API. No calcula términos legales, no recibe solicitudes de personas sin cuenta, no verifica documentos/representación, no exporta todos los datos ni cambia/suprime datos del sistema. No es por sí sola un canal oficial ni evidencia de cumplimiento; el responsable debe definir el procedimiento, sus plazos, la retención y la atención de menores.

Las validaciones de la API y las restricciones SQL coinciden en estructura, rangos y calendario para notas, asistencia, tareas y pagos. La coherencia temporal del estado de pago (`pendiente` con vencimiento hoy/futuro y `vencido` con fecha pasada) se aplica al escribir por la API usando el día de Bogotá; no es un `CHECK` de SQL porque la condición cambia con el paso del tiempo. Si una operación administrativa escribe directamente en `records`, debe aplicar la misma regla y zona horaria.

## Arranque local

Requiere Node.js 22 o posterior, `NODE_ENV=development` o `NODE_ENV=production` definido explícitamente, y Docker Desktop iniciado (o PostgreSQL 17 existente). El backend no arranca si `NODE_ENV` falta o tiene otro valor; así una configuración incompleta no omite accidentalmente los controles de producción.

La configuración local de `.env.example` usa una única cuenta PostgreSQL de loopback para la base sintética; por eso no reproduce la separación de privilegios de producción. La migración de producción configura un rol dueño de esquema y un rol runtime restringido. No reutilizar la cuenta local de demostración en el VPS.

Si una migración local falla, se puede definir `BHS_SETUP_DIAGNOSTICS=1` junto con `NODE_ENV=development` para registrar solo la etapa, el tipo de excepción y el código SQLSTATE; no escribe mensajes SQL ni parámetros.

1. Ejecutar `npm ci` para instalar exactamente las versiones registradas en `package-lock.json`.
2. Copiar `.env.example` a `.env` (en PowerShell: `Copy-Item .env.example .env`).
3. Definir `DEMO_PASSWORD` con una contraseña exclusiva de prueba de al menos 12 caracteres. No compartirla ni usar claves reales.
4. Ejecutar `docker compose up -d --wait --wait-timeout 120 database`; la opción `--wait` espera a que el healthcheck de PostgreSQL confirme disponibilidad [según la documentación de Docker Compose](https://docs.docker.com/reference/cli/docker/compose/up/) antes de migrar.
5. Ejecutar `npm run db:migrate` y `npm run db:seed`.
6. Ejecutar `npm start` y abrir `http://localhost:3000/portal/index.html`.

No abras `portal/index.html` con doble clic (`file://`): los módulos JavaScript y las llamadas a `/api` requieren el origen HTTP del servidor. Si se abre así, la pantalla muestra un aviso con la ruta correcta; con `npm start`, ese aviso permanece oculto.

### Si Docker Desktop no inicia en Windows

Antes de migrar o sembrar, comprueba en PowerShell:

```powershell
wsl --status
docker info
```

No ejecutes `db:migrate` ni `db:seed` hasta que `docker info` conecte y `docker compose up -d --wait --wait-timeout 120 database` termine correctamente. Si WSL devuelve `REGDB_E_CLASSNOTREG` o Docker informa que no puede iniciar, repara la instalación de WSL siguiendo [Microsoft Learn](https://learn.microsoft.com/windows/wsl/install) y vuelve a revisar el backend [WSL 2 de Docker Desktop](https://docs.docker.com/desktop/features/wsl) y su [guía de solución de problemas](https://docs.docker.com/desktop/troubleshoot-and-support/troubleshoot/topics/). No hace falta una distribución Linux personal para que Docker Desktop use el backend WSL 2.

Compose requiere `POSTGRES_PASSWORD` y `.env.example` trae una clave de demostración exclusiva para desarrollo local. La imagen de PostgreSQL usa esta variable solo al inicializar un volumen vacío: cambiarla después no cambia la clave guardada en el servidor. Para rotar una base existente, cambia primero la clave del rol dentro de PostgreSQL (por ejemplo, con `docker compose exec database psql -U bhs -d bhs` y el comando interactivo `\password bhs`), actualiza `POSTGRES_PASSWORD` y `DATABASE_URL` en `.env` y reinicia la aplicación. No borres el volumen para sincronizar claves: eso elimina la base local.

No abrir el HTML directamente ni usar Live Server para este portal: la API necesita el servidor Node. Ajustar APP_ORIGIN si cambia el puerto. Si PostgreSQL ya está instalado, ajustar DATABASE_URL y omitir Docker.

El seed incorpora calificaciones sintéticas de tres materias y cuatro periodos por estudiante para recorrer la gráfica del Portal BHS. Son datos generados para demostración, carecen de validez académica y no describen resultados de la institución.

Usuarios seed (todos con la contraseña configurada en DEMO_PASSWORD):

| Cuenta @demo.invalid | Rol y alcance |
|---|---|
| admin1 | Administración; todos los estudiantes |
| coordinacion2 | Coordinación; sin edición financiera |
| tesoreria3 | Solo registros financieros |
| docente4 | Estudiantes 1 y 2 |
| docente5 | Estudiante 3 |
| acudiente6 | Estudiantes 1 y 2, lectura |
| acudiente7 | Estudiante 3, lectura |
| estudiante8 | Estudiante 1 |
| estudiante9 | Estudiante 2 |
| estudiante10 | Estudiante 3 |

La asignación docente actual es por estudiante, no por materia o periodo. Hay que ampliarla antes de usar notas reales. La institución es única; no existe SaaS compartido.

El seed rechaza bases con usuarios existentes y nunca elimina datos. Para repetir la demo, crear otra base local vacía y apuntar DATABASE_URL a ella; ejecutar migración y seed. No usar comandos de borrado de volumen sobre instalaciones con información que se quiera conservar.

El script de preparación solo acepta los modos `migrate` (predeterminado) y `seed`; un argumento desconocido falla antes de abrir una conexión a PostgreSQL. Las migraciones deben ser archivos con prefijo numérico único y extensión `.sql` (por ejemplo `011_nombre.sql`); nombres inválidos, prefijos duplicados o directorios `.sql` detienen migrate/seed/bootstrap en lugar de producir un orden ambiguo o quedar ignorados. Cada migración aplicada conserva una huella SHA-256 para detectar si se editó un archivo ya ejecutado; si la huella cambia, el arranque de la migración falla y solicita restaurar el original y crear una migración nueva. Las bases con el ledger anterior rellenan la huella en su primera ejecución tras esta actualización, por lo que esa primera comparación no puede detectar ediciones históricas. La 011 confirma primero el CHECK como `NOT VALID` y lo valida en una transacción posterior para no retener el lock fuerte durante el escaneo; si la verificación falla, readiness permanece en 503 hasta corregir/reintentar `db:migrate`. El seed se limita a PostgreSQL loopback (`localhost`, `127.0.0.0/8` o `::1`), exige no estar en producción, necesita contraseña demo de 12 caracteres como mínimo y rechaza bases con datos; no es un comando de inicialización para VPS ni bases remotas.

## Límites HTTP

El servidor limita cada bloque de cabeceras a 16 KiB y 100 campos; la espera por cabeceras es de 60 s y la recepción completa de una solicitud, de 120 s. Un socket inactivo durante 60 s se cierra explícitamente; la conexión persistente sin actividad espera 5 s y se rota después de 1.000 solicitudes. Los cuerpos de API mayores de 16 KiB se rechazan con 413; en un cuerpo transmitido por partes el servidor pausa la lectura al superar el límite y cierra esa conexión para no seguir drenando contenido ilimitado. También cierra solicitudes con tipo de contenido no admitido sin almacenarlas. Rechaza claves duplicadas en cualquier objeto JSON y nombres de campo repetidos en formularios, para evitar interpretaciones distintas del mismo cuerpo. El reverse proxy del VPS debe aplicar límites de tamaño/tiempo coherentes o más estrictos.

## Límites de consultas y conexiones

El pool permite por defecto 10 conexiones por proceso. `DB_POOL_MAX` permite configurarlo entre 1 y 50; define el valor según el límite `max_connections` de PostgreSQL, reserva conexiones para administración/respaldos y multiplica el pool por todas las réplicas Node. `connectionTimeoutMillis=5000` limita tanto el establecimiento de una conexión como la espera de una solicitud por un cliente cuando el pool está ocupado; si no hay cupo durante ese plazo, la operación falla y la API devuelve indisponibilidad temporal. Cada sentencia PostgreSQL tiene límite de 15 s, la espera por bloqueo de 5 s y una transacción inactiva de 30 s. Para impedir que una ráfaga acumule solicitudes ilimitadas en memoria, `MAX_IN_FLIGHT_REQUESTS` limita solicitudes HTTP activas por proceso (predeterminado 100; rango 25–1000). El cupo se mantiene hasta que termine el handler y finalice o se cierre la respuesta. Al alcanzar el tope, el servidor responde `503` con `Retry-After: 1`, cierra esa conexión HTTP y no consulta la base de datos. Ajusta este valor con mediciones reales del VPS y considerando el tamaño del pool; el límite se replica por cada proceso Node.

El acceso al portal tiene una puerta adicional para el trabajo de autenticación: hasta 8 flujos de inicio de sesión activos y 24 en cola por proceso. La puerta cubre también las consultas de rate limit y la verificación Scrypt, así la cola no retiene conexiones PostgreSQL antes de tener cupo. Si se llena, el proceso devuelve `503` con `Retry-After: 1`. Es un límite conservador de memoria/CPU para el prototipo; cambiarlo requiere medir concurrencia, memoria y latencia en el VPS.

## Roles PostgreSQL de producción

En desarrollo `MIGRATION_DATABASE_URL` puede quedar vacía y `db:migrate` usa `DATABASE_URL`. En producción, `npm run db:migrate` exige `MIGRATION_DATABASE_URL` con un nombre de rol distinto al de `DATABASE_URL`; ambas URL deben resolver al mismo servidor, puerto y nombre de base, aunque usen usuarios y contraseñas distintos. El setup compara host/puerto/base efectivos, incluidos los parámetros `host`, `port` o `database` de la URL. Esta base/esquema `public` se reserva para la aplicación: antes de crear o alterar el ledger, el setup valida que el rol de migración sea no-superusuario, no tenga privilegios de clúster y tenga `USAGE` y `CREATE` en el esquema `public`, además de ser dueño directo de las tablas, secuencias, vistas y funciones existentes. También valida que el rol runtime pueda conectarse, no tenga privilegios elevados, no pueda crear en `public`, no posea objetos ni funciones y no pueda ejecutar funciones allí. El setup revoca ACL a `PUBLIC` de tablas, secuencias y funciones existentes en `public`, y revoca los privilegios predeterminados globales del rol de migración para evitar que los objetos futuros reciban permisos de `PUBLIC`. Ese ajuste afecta los objetos que dicho rol cree en cualquier esquema, por lo que el rol de migración debe reservarse para esta aplicación. Readiness comprueba que los grants sobre tablas, columnas, secuencias y funciones existentes no reaparezcan. Por eso no compartas el esquema `public` con otra aplicación. La migración concede al runtime `USAGE` de `public` y acceso de lectura/escritura a tablas de la app; revoca permisos directos no usados para borrar usuarios, estudiantes, recibos y entregas, o actualizar asignaciones/recibos, y falla si estos permisos reaparecen heredados. También rechaza `TRUNCATE`, `REFERENCES`, `TRIGGER`, `MAINTAIN` u opciones de grant en tablas. En secuencias solo concede `USAGE` (necesario para `nextval`), sin `SELECT`, `UPDATE` ni opción para delegar `USAGE`. La tabla base `audit` solo permite INSERT y rechaza grants efectivos de lectura/escritura incluso por columna, así como la opción de delegar INSERT; una restricción limita cada acción a 1–512 bytes. La bitácora administrativa se consulta mediante `audit_admin_view`, una vista de solo lectura que expone únicamente ID, acción, identificador de cuenta responsable, ID relacionado y fecha; runtime recibe solo SELECT sobre esa vista. El setup valida permisos y contrato de columnas antes de confirmar la transacción, y readiness repite las comprobaciones. El endpoint sigue limitado a cuentas admin. El ledger `schema_migrations` es de solo lectura para runtime y se rechaza INSERT/UPDATE por columna, DELETE u opción para delegar SELECT (también si se concedió por columna). Se quitan INSERT/UPDATE/DELETE directos sobre el ledger.

No uses el rol de runtime como dueño de las tablas, miembro del rol propietario, superusuario, con privilegios de clúster ni con permiso `CREATE` en `public`. En una base dedicada actualizada desde PostgreSQL 14 o anterior, verifica si `PUBLIC` conserva `CREATE` en `public`; si es así, revócalo en esa base antes de desplegar. `/api/health` mantiene la aplicación fuera de readiness (`503`) si detecta privilegios DDL o de clúster en ese rol. Para una base ya existente donde el rol de runtime sea dueño de tablas, hay que transferir la propiedad al rol de migración durante una ventana controlada antes de activar esta separación; no se cambia propiedad automáticamente. En producción, ambas URL PostgreSQL deben incluir usuario, contraseña y nombre de base; el pool también rechaza la contraseña local de demostración tanto para runtime como para migraciones. Las URLs remotas además deben incluir `sslmode=verify-full`. La validación TLS también usa el host efectivo si se especifica mediante `?host=`. Proporciona `MIGRATION_DATABASE_URL` solo al trabajo administrativo de despliegue/migración, no al servicio Node que atiende solicitudes; la API aborta al inicio si esa variable se filtra al proceso HTTP.

### Aprovisionar roles en una base nueva

Ejecuta estos pasos desde `psql` conectado con la cuenta administrativa del proveedor. Usa un nombre de base dedicado y sustituye `bhs` si corresponde. No pongas contraseñas en el archivo SQL, en `DATABASE_URL` escrito en la terminal ni en argumentos del proceso: crea primero los roles y asígnales contraseña de manera interactiva con `\password` para que `psql` no la muestre ni la guarde en el historial.

```sql
CREATE ROLE bhs_migrator LOGIN;
CREATE ROLE bhs_runtime LOGIN;
```

En la consola interactiva de `psql`, asigna las credenciales solicitadas:

```text
\password bhs_migrator
\password bhs_runtime
```

Luego, como administrador, crea la base dedicada (si aún no existe) y otorga conexión. `CREATE DATABASE` no se puede ejecutar dentro de un bloque de transacción; ejecútalo como sentencia independiente antes del `GRANT`. El rol de migración necesita `USAGE` y `CREATE` en `public`; no es necesario cambiar el propietario especial del esquema si el proveedor lo administra. Revoca `CREATE` de `PUBLIC` en esa base. No concedas al runtime membresía en `bhs_migrator` ni privilegios de creación.

```sql
CREATE DATABASE bhs OWNER bhs_migrator;
GRANT CONNECT ON DATABASE bhs TO bhs_runtime, bhs_migrator;
```

En una base propia, puedes dar al migrador la propiedad de `public`. En Supabase u otro servicio que conserva el dueño especial `pg_database_owner`, el usuario administrador puede otorgar los permisos requeridos sin transferir propiedad:

```sql
SET ROLE pg_database_owner;
GRANT USAGE, CREATE ON SCHEMA public TO bhs_migrator;
RESET ROLE;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
```

Después, configura `DATABASE_URL` con `bhs_runtime` y `MIGRATION_DATABASE_URL` con `bhs_migrator`; ambas deben usar host, puerto y base iguales, TLS `sslmode=verify-full` para PostgreSQL remoto y secretos de un gestor seguro. Ejecuta la migración siguiendo el procedimiento de despliegue. El setup concede los permisos mínimos de runtime y readiness verifica que no haya deriva. En una base administrada, el proveedor puede impedir crear roles, crear bases o transferir la propiedad de `public`: confirma esas capacidades antes de contratarla; no sustituyas este modelo entregando el rol propietario al proceso web. Para una base existente, no ejecutes `ALTER SCHEMA` ni transfieras tablas a ciegas: prepara ventana, inventario de propietarios/grants y plan de reversión con el operador autorizado.

## Cierre y reinicio

El proceso deja de aceptar conexiones nuevas y cierra el pool PostgreSQL cuando recibe `SIGINT` o `SIGTERM`, señal habitual durante reinicios y despliegues administrados. El plazo de salida forzada de 20 segundos cubre tanto el cierre HTTP como el pool; si se agota, se cierran conexiones HTTP y el proceso sale con error. Un fallo de escucha HTTP (por ejemplo, puerto ocupado) también produce salida no cero y cierra el pool. En una unidad systemd configura `TimeoutStopSec=25s` como margen mínimo de referencia, o usa un `stop_grace_period` de Compose superior a 20 segundos. Si amplías el plazo de cierre del servidor, aumenta también el del supervisor.

## Salud del servicio

`GET /api/health` comprueba conexión a PostgreSQL, que el ledger `schema_migrations` coincida en nombres y checksums con todos los archivos de migración presentes en esta versión y que en producción el rol runtime no tenga privilegios DDL/cluster, opciones para delegar permisos, grants excesivos en tablas/secuencias, permisos de lectura/modificación sobre la tabla base `audit`, ni permisos distintos de SELECT sobre `audit_admin_view`. También valida que runtime pueda proyectar sus columnas, que el contrato mantenga exactamente los cinco nombres y tipos esperados y que no escriba en el ledger. Devuelve `200 {"ok":true}` cuando la base está lista; si la base falla, hay una migración faltante/sobrante o cambió su checksum, o se detecta deriva de permisos, responde `503` con un mensaje genérico y un identificador de solicitud, sin revelar la causa ni detalles SQL. Las fallas de readiness conocidas incluyen `Retry-After: 5` para espaciar reintentos. La categoría interna de las fallas conocidas de readiness, incluidas las consultas fallidas, se registra localmente como máximo una vez por minuto y por tipo; no se registra el detalle SQL. No requiere sesión. Úsalo como readiness check del proxy/monitor. Antes de actualizar la aplicación, ejecuta `npm run db:migrate`; si la app arranca antes, no se considera lista hasta aplicar el esquema requerido.

Readiness también detecta vínculos de estudiante inconsistentes entre `students.user_id`, el rol `estudiante` y `student_access`. Una inconsistencia devuelve `503` y no se repara automáticamente; el operador debe reconciliarla mediante una migración o procedimiento controlado antes de poner el portal listo. El healthcheck interno de Compose tiene timeout de 25 s, suficiente para los máximos del pool (5 s al obtener conexión) y sentencia (15 s); un estado no listo sigue respondiendo 503 antes de ese límite.

Para diagnosticar el motivo sin leer nombres ni contenido académico, ejecuta estas consultas de solo lectura con el rol operativo autorizado. La primera lista perfiles vinculados a una cuenta con rol incorrecto o sin fila de acceso; la segunda lista asignaciones de cuentas estudiante que no apuntan de vuelta al perfil. No apliques `DELETE`/`UPDATE` hasta confirmar la identidad y la retención aplicable.

```sql
SELECT s.id AS student_id, s.user_id, u.role AS user_role,
       (a.user_id IS NOT NULL) AS access_row_exists
FROM public.students s
LEFT JOIN public.users u ON u.id = s.user_id
LEFT JOIN public.student_access a ON a.user_id = s.user_id AND a.student_id = s.id
WHERE s.user_id IS NOT NULL
  AND (u.role IS DISTINCT FROM 'estudiante' OR a.user_id IS NULL);

SELECT a.user_id, a.student_id, u.role AS user_role
FROM public.student_access a
JOIN public.users u ON u.id = a.user_id
LEFT JOIN public.students s ON s.id = a.student_id AND s.user_id = a.user_id
WHERE u.role = 'estudiante' AND s.id IS NULL;
```

Los `429` emitidos por la API por exceso de intentos de login o consultas de salud incluyen `Retry-After` en segundos. El proxy Nginx de ejemplo también puede rechazar ráfagas de login antes de que lleguen a Node; ese `429` de borde no garantiza `Retry-After`, por lo que los clientes deben aplicar una espera breve con backoff si falta el encabezado. No confundas ese límite por segundo de Nginx con el bloqueo de credenciales de 15 minutos de la API.

### Diagnosticar readiness 503

La API devuelve una causa genérica para visitantes. En el host, consulta el estado del contenedor y las categorías limitadas en el log; usa el ID de la respuesta para correlacionar cuando haya una línea correspondiente (se registra como máximo una por categoría/minuto). No publiques logs ni incluyas secretos en tickets.

Los comandos Docker siguientes aplican al host que ejecuta el contenedor del portal; no presuponen que PostgreSQL corra allí. Si PostgreSQL es administrado, revisa su panel/alertas o ejecuta los SELECT de diagnóstico con un cliente autorizado desde un entorno confiable. No uses `docker compose exec database` salvo que tengas ese servicio local en Compose.

```powershell
docker compose -f compose.portal.yaml ps
docker compose -f compose.portal.yaml logs --since=10m portal
curl.exe -i https://portal.example.com/api/health
```

| Categoría de log | Siguiente paso seguro |
|---|---|
| `consulta_health_fallida` | Revisar disponibilidad/TLS de PostgreSQL y errores operativos del pool; el log no guarda el SQL ni la causa específica. Validar conectividad con el proveedor o administrador de la base. |
| `migraciones_pendientes` | Comparar versión desplegada y ledger; ejecutar `npm run db:migrate` con el rol/secretos de migración según el procedimiento de despliegue. |
| `vinculos_estudiante_inconsistentes` | Ejecutar primero los SELECT de diagnóstico del apartado anterior; reconciliar solo después de confirmar la cuenta/perfil y preservar historial. |
| `privilegios_runtime`, `privilegios_publicos`, `privilegios_sesion` | Revisar grants directos/heredados y membresías del rol; retirar privilegios indebidos y volver a ejecutar el setup controlado. |
| `vista_auditoria`, `limite_bitacora_pendiente` | Revisar el ledger y la migración correspondiente; ejecutar migrate y volver a comprobar readiness. |

Si el healthcheck de Docker marca el contenedor como `unhealthy`, eso no reinicia por sí solo el proceso con `restart: unless-stopped`. Resuelve la causa y verifica que `GET /api/health` devuelva 200 antes de anunciar el servicio listo.

## Seguridad implementada

- Contraseñas scrypt con sal; solo el backend recibe/verifica las contraseñas.
- Cookie de sesión HttpOnly y SameSite Strict; tokens aleatorios almacenados como SHA256. En producción exige origen HTTPS y usa `__Host-bhs_session` con Secure y `Path=/`, sin atributo Domain; en desarrollo mantiene `bhs_session`.
- Al desplegar ese cambio en una instalación que ya usaba `bhs_session`, se requiere iniciar sesión de nuevo; el nombre anterior deja de autenticar.
- Los candidatos de sesión se limitan a tokens hexadecimales de 32 bytes antes de PostgreSQL y se verifican juntos contra sesiones activas; si ninguno coincide, la cookie se limpia y se rechaza.
- La limpieza de sesiones e intentos vencidos elimina como máximo 1.000 filas por tabla en cada pasada y usa `SKIP LOCKED`, para acotar el trabajo y evitar competir por las mismas filas si hay varias réplicas.
- El rol runtime puede modificar únicamente `sessions.last_seen`; setup y `/api/health` rechazan en cualquier entorno permisos efectivos de `UPDATE` en el resto de columnas, en la tabla completa o la ausencia del permiso mínimo.
- Cabeceras HTTP de CSP, anti-frame, nosniff, referrer policy, permisos reducidos y aislamiento COOP/CORP; HSTS solo en producción.
- HSTS se limita al host del portal (`max-age=31536000`); no incluye subdominios de la institución sin confirmar que todos publican exclusivamente por HTTPS.
- Errores internos genéricos al cliente; un `X-Request-ID` aleatorio permite correlacionar respuesta y log sin escribir correo, IP, cuerpo o datos académicos.
- Sesión máxima de 8 horas e inactividad de 30 minutos; el backend persiste `last_seen` como máximo una vez cada 5 segundos, así que la expiración por inactividad puede adelantarse hasta 5 segundos respecto de la última petición. La limpieza periódica elimina por lotes de hasta 1000 filas tanto sesiones con vencimiento absoluto como sesiones inactivas; si el volumen pendiente supera ese lote, avanza en ciclos posteriores. Cambio de contraseña revoca todas las sesiones; desde Seguridad de la cuenta, el titular también puede revocar las demás sesiones y conservar la actual. La operación se registra en auditoría.
- Un barrido periódico no bloqueante limpia cada minuto, en lotes separados de hasta 1000 filas, sesiones vencidas por plazo absoluto o inactividad e intentos de login expirados, incluso sin logins; el tick periódico fuerza su ejecución para no saltarse un ciclo cuando un login limpió segundos antes. Las solicitudes de login pueden activar la misma rutina antes del siguiente tick, con coalescencia para evitar ejecuciones concurrentes. Si queda backlog, avanza en los ciclos posteriores; errores se reintentan en el siguiente ciclo.
- Protección CSRF por token de sesión y comprobación de origen en escrituras.
- Limitador de login por IP+correo y por IP; las claves de ventana usan HMAC con `RATE_LIMIT_SECRET`, no se guardan las direcciones ni correos en claro.
- El limitador de `/api/health` usa la IP validada por el proxy, pero conserva solo su HMAC en memoria por la ventana, no la IP literal.
- El driver PostgreSQL aplica un límite explícito de 100.000 iteraciones SCRAM para rechazar desafíos de autenticación desproporcionados que podrían consumir CPU del proceso Node.
- Autorización por rol y estudiante en el servidor; consultas parametrizadas y límite de tamaño de petición.
- Auditoría transaccional de altas, ediciones y bajas de registros.
- El rol runtime solo puede insertar en la tabla base `audit`; el endpoint de bitácora es exclusivo de admin y consulta una vista de lectura proyectada que no expone datos de entregas o registros académicos. Exportación operativa, retención y alertas de crecimiento requieren un proceso separado con permisos controlados; no dar `SELECT`/`DELETE` de la tabla base al runtime.

La migración 011 limita `audit.action` a 1–512 bytes. Antes de actualizar una base existente se puede comprobar si hay filas históricas incompatibles, sin leer el contenido de `action`; ejecuta esta consulta con el rol de migración o un rol operativo autorizado, porque el runtime no puede leer la tabla base:

```sql
SELECT id, octet_length(action) AS action_bytes
FROM audit
WHERE octet_length(action) NOT BETWEEN 1 AND 512
ORDER BY id
LIMIT 50;
```

La consulta no modifica datos. Si devuelve filas, la validación posterior de la restricción falla y `db:migrate` termina con error. La migración ya habrá confirmado una restricción `NOT VALID`, que sí se aplica a nuevas filas; readiness mantiene el servicio fuera de línea hasta corregir la causa y volver a ejecutar `db:migrate`. No recortes automáticamente evidencia. La validación histórica ocurre en una transacción separada con timeout máximo de cinco minutos y lock compatible con escrituras normales; si no alcanza a terminar, se puede reintentar. El bootstrap del primer administrador y readiness exigen una sola constraint `audit_action_size`, validada y con la expresión exacta de 1–512 bytes; el bootstrap no inicializa el administrador ni readiness abre servicio si la restricción falta, está pendiente o fue alterada.
- El servidor expone una lista limitada de archivos públicos, no todo el repositorio.
- La interfaz nueva construye contenido con textContent. No almacena tokens ni registros académicos en localStorage.
- Al abrir la interfaz actualizada, `file-protocol.js` desregistra el service worker heredado en el scope `/portal/` y elimina solo sus cachés `bhs-portal-*`, evitando que una instalación antigua siga controlando pestañas del portal.

Supabase puede activar RLS automáticamente mediante su evento `ensure_rls`. La migración conserva RLS y crea una política `bhs_runtime_access` limitada al rol privado `bhs_runtime`; los privilegios SQL por tabla y columna siguen aplicando y no se conceden tablas a los roles de Data API (`anon`, `authenticated` y `service_role`). La API Node realiza autorización por cuenta y estudiante; la contraseña runtime solo vive en Vercel, nunca en el navegador. No exponer PostgreSQL ni entregar sus credenciales al cliente.

## Pruebas

`npm test` ejecuta las pruebas unitarias de contraseñas, roles, validación, tokens, destino de PostgreSQL y configuración de arranque del pool. La prueba de integración va por separado para que una ejecución sin PostgreSQL no se confunda con una validación completa. Con el servidor y seed local disponibles, en PowerShell:

```powershell
$env:BHS_TEST_ORIGIN = 'http://localhost:3000'
$env:BHS_ALLOW_INTEGRATION_MUTATIONS = '1'
npm run test:integration
Remove-Item Env:BHS_TEST_ORIGIN
Remove-Item Env:BHS_ALLOW_INTEGRATION_MUTATIONS
```

El comando de integración exige `DEMO_PASSWORD` de al menos 12 caracteres en `.env`, `NODE_ENV=development`, un origen HTTP local exacto (`localhost` o `127.0.0.1`), `DATABASE_URL` y `MIGRATION_DATABASE_URL` PostgreSQL loopback para la misma base con roles distintos, y la confirmación explícita `BHS_ALLOW_INTEGRATION_MUTATIONS=1`; rechaza destinos remotos o producción antes de abrir conexiones. El rol de migración se usa solo para borrar por ID las solicitudes/eventos sintéticos que la API no permite eliminar y limpiar la cuenta sintética; los flujos HTTP usan exclusivamente el rol runtime. Primero exige `GET /api/health` con estado 200, luego prueba permisos/CSRF, sesiones, límites de login y datos privados, y al finalizar limpia las filas sintéticas identificadas y cierra las sesiones que creó. Ejecutarla únicamente contra la base sintética local, nunca contra datos del colegio.

GitHub Actions repite la validación en cada push a `main` y pull request: instala desde `package-lock.json`, ejecuta pruebas unitarias, audita dependencias de producción, crea una PostgreSQL efímera, configura roles separados de migración y runtime, aplica migraciones, genera datos sintéticos y corre la integración HTTP real. El job usa credenciales desechables y `BHS_ALLOW_INTEGRATION_MUTATIONS=1` solo dentro de esa base efímera. Las acciones externas están fijadas a SHA completos verificados, y Dependabot propone sus actualizaciones junto con las de paquetes npm. GitHub debe mostrar el workflow `Backend CI` aprobado antes de considerar verificada la integración; la configuración local de Actions no reemplaza la prueba de aceptación con datos reales ni una revisión de despliegue.

## VPS posterior

Por defecto Node escucha únicamente en `127.0.0.1`; `HOST` solo acepta `127.0.0.1` o `0.0.0.0`. En el despliegue de contenedor se usa `0.0.0.0` dentro del contenedor, pero Compose publica el puerto del host exclusivamente en `127.0.0.1:3000`; no cambies ese enlace a `0.0.0.0` sin una regla de firewall y revisión del proxy. Abre el portal desde el origen configurado en `APP_ORIGIN`. En desarrollo, ese origen debe ser HTTP en `localhost` o `127.0.0.1` y su puerto debe coincidir con `PORT`; en producción debe ser el origen HTTPS exacto, sin ruta ni credenciales. En producción, coloca un proxy HTTPS en el mismo host y mantén PostgreSQL en una red privada; el proxy debe redirigir las solicitudes HTTP a HTTPS antes de reenviar tráfico. Compose publica PostgreSQL local solo en `127.0.0.1:5432`. El proxy debe sobrescribir `X-Real-IP` con la IP del cliente y `X-Forwarded-Proto` con el protocolo de entrada (por ejemplo Nginx `proxy_set_header X-Real-IP $remote_addr;` y `proxy_set_header X-Forwarded-Proto $scheme;`). En producción, `TRUSTED_PROXY_ADDRESS` es obligatorio y debe ser la IP que Node ve en el socket del proxy directo; el backend solo acepta `X-Real-IP` y `X-Forwarded-Proto` desde esa IP, y normaliza direcciones IPv4-mapeadas en IPv6. Con el port mapping de Docker la IP origen del host puede ser el gateway del bridge y no `127.0.0.1`: reemplaza el placeholder del archivo de entorno por el valor confirmado en la topología real. No pases encabezados de proxy que el visitante pueda elegir, porque podría evadir el control del protocolo o los límites por IP. En desarrollo se usa la dirección de la conexión local, no `X-Real-IP`. Fijar NODE_ENV=production y APP_ORIGIN al origen HTTPS exacto, por ejemplo `https://portal.example.com` (sin subruta ni barra final): la app y el API se publican en la raíz del dominio. El servidor valida esta forma al iniciar y rechaza los secretos locales de ejemplo `bhs_local_only` y `local-demo-rate-limit-secret-…`; configura `DATABASE_URL` y `RATE_LIMIT_SECRET` únicos en un gestor de secretos. Genera `RATE_LIMIT_SECRET` con al menos 32 bytes aleatorios (por ejemplo, `openssl rand -hex 32`) y conserva el mismo valor en todas las réplicas de la misma aplicación. Al rotarlo, los contadores HMAC previos dejan de coincidir y vencen en 15 minutos. Si PostgreSQL está en otro equipo o servicio, configura `DATABASE_URL` con `sslmode=verify-full` para exigir TLS y comprobar el certificado y nombre del servidor; el proceso rechaza una URL remota sin ese modo en cualquier entorno. Una base local en `localhost`, `127.0.0.1` o `::1` puede usar la red loopback del mismo host. Si usas PostgreSQL en Compose con un volumen existente, `POSTGRES_PASSWORD` no rota el rol automáticamente: aplica el cambio en PostgreSQL y coordina el secreto de conexión de la aplicación sin borrar el volumen. Los archivos se resuelven desde la ubicación del proyecto y no dependen del directorio actual del proceso. Configurar copias externas, restauración, monitoreo y mantenimiento. Vercel estático no ejecuta este servidor: ejecutar `npm start` en el alojamiento Node. Los encabezados de vercel.json no configuran este servidor.

### Contenedor Node para VPS

`Dockerfile` y `compose.portal.yaml` preparan un servicio Node independiente del Compose de desarrollo, que solo contiene PostgreSQL local. En el VPS:

1. Copia `deploy/portal.env.example` a `deploy/portal.env`, rellena `APP_ORIGIN`, `DATABASE_URL`, `RATE_LIMIT_SECRET` y límites, y fija permisos del archivo en `600`. No incluyas `MIGRATION_DATABASE_URL` ahí.
2. Usa PostgreSQL accesible por TLS con `sslmode=verify-full` y crea roles separados runtime/migración según la sección de roles. El ejemplo está diseñado para PostgreSQL administrado/externo; no conecta el contenedor a `localhost` del host.
3. Desde el checkout revisado, ejecuta `npm audit --omit=dev` y resuelve o documenta las vulnerabilidades reportadas antes de promover la versión. No uses `npm audit fix --force` sin revisar el cambio de versiones y el diff de `package-lock.json`. Valida la configuración combinada sin imprimir secretos: `docker compose -f compose.portal.yaml config --quiet`. Debe terminar con código 0; esto valida Compose y que `deploy/portal.env` exista, pero no verifica placeholders, credenciales, certificados, DNS ni conectividad a PostgreSQL. Luego construye la imagen: `docker compose -f compose.portal.yaml build --pull`.
4. Exporta temporalmente `DATABASE_URL` (la URL runtime de `deploy/portal.env`) y `MIGRATION_DATABASE_URL` desde el gestor de secretos o shell; ejecuta `docker compose -f compose.portal.yaml run --rm --no-deps -e DATABASE_URL -e MIGRATION_DATABASE_URL portal node server/setup.js migrate`; luego elimina ambas variables del entorno. Las URL deben apuntar a la misma base y usar roles distintos. Los secretos se pasan solo al contenedor efímero de migración.
5. Después de migrar con éxito y con las tablas de aplicación todavía vacías, crea el primer administrador: proporciona temporalmente `DATABASE_URL`, `MIGRATION_DATABASE_URL` y las variables del admin para este contenedor efímero (`DATABASE_URL` es el rol runtime; `MIGRATION_DATABASE_URL` usa el rol de migración en el mismo host/puerto/base). Proporciona también `BHS_BOOTSTRAP_ADMIN_NAME`, `BHS_BOOTSTRAP_ADMIN_EMAIL` y `BHS_BOOTSTRAP_ADMIN_PASSWORD` desde el gestor de secretos/shell y ejecuta `docker compose -f compose.portal.yaml run --rm --no-deps -e DATABASE_URL -e MIGRATION_DATABASE_URL -e BHS_BOOTSTRAP_ADMIN_NAME -e BHS_BOOTSTRAP_ADMIN_EMAIL -e BHS_BOOTSTRAP_ADMIN_PASSWORD portal npm run db:bootstrap-admin`. Retira las variables del entorno al terminar. No escribas secretos en argumentos de comando ni logs, y no añadas `MIGRATION_DATABASE_URL` al archivo del servicio web. El comando exige producción, rol de migración no privilegiado, migraciones al día con checksums actuales, restricción histórica de auditoría validada y base vacía; toma un bloqueo transaccional, crea un solo admin y registra el bootstrap en auditoría, y se niega a crear administradores adicionales o inicializar una base con datos.
6. Obtén/instala el certificado TLS para el dominio y adapta `deploy/nginx-portal.conf.example` a ese dominio; valida con `nginx -t` antes de recargar. Deshabilita el sitio welcome/default de Nginx o integra su comportamiento para que no choque con estos `default_server` catch-all. Los hosts desconocidos se cierran y no se redirigen/reflejan. El ejemplo sobrescribe ambos encabezados que valida el backend, aplica límites de cliente, limita el tamaño del cuerpo y añade un límite moderado de ráfaga para login. Si hay CDN/load balancer delante, configura en Nginx la lista de proxies confiables y restauración segura de IP real antes de usar `$remote_addr`; nunca confíes en un `X-Real-IP` arbitrario de Internet.
7. Reemplaza `TRUSTED_PROXY_ADDRESS=REPLACE_WITH_PROXY_IP` por la IP que Node vea desde el Nginx del host; no asumas que es `127.0.0.1` en Docker bridge. Sin una IP válida, la API aborta al inicio en producción. Inicia `docker compose -f compose.portal.yaml up -d`, inicia sesión con la cuenta inicial y comprueba la vista Auditoría y `GET /api/health` desde la URL pública HTTPS. El healthcheck de Docker usa `/internal/health`, que Node admite solo por loopback y Nginx bloquea explícitamente. Las solicitudes públicas no pueden usar esta ruta para evadir el límite por IP; el healthcheck interno tampoco sustituye la verificación pública TLS.

Compose limita los logs JSON del contenedor del portal a tres archivos de 10 MB (máximo aproximado de 30 MB por contenedor); al rotar se descartan las entradas más antiguas, así que configura un recolector externo si necesitas retención histórica. Además fija `pids_limit: 128` como defensa ante crecimiento anómalo de procesos/hilos del contenedor; no sustituye el límite de solicitudes ni el pool PostgreSQL. La imagen corre con el usuario `node`, filesystem de solo lectura, capacidades Linux descartadas, `no-new-privileges` y puerto del host ligado a loopback. Node 24 LTS es la base actual de la imagen; actualiza/reconstruye la imagen con parches y revisa la versión vigente antes de producción. Esta plantilla no instala el proxy, el certificado TLS, la base administrada, copias de seguridad ni secretos; el checklist de salida y una prueba de despliegue/restore real siguen siendo bloqueantes.

## Respaldo y ensayo de restauración local

Este ejemplo es solo para la base `database` de Compose con datos sintéticos, ejecutado desde PowerShell en la raíz del repositorio. Requiere que el servicio esté iniciado. El dump se crea sin cifrar dentro del contenedor y se copia sin cifrar al host; no lo uses con datos personales ni lo dejes en una carpeta sincronizada. Los archivos `backups/` y `*.dump` están excluidos de Git, pero esa exclusión no los cifra ni restringe quién accede al disco. En producción, usa copias cifradas fuera del VPS, claves almacenadas por separado y acceso limitado; el volumen de Compose no es un respaldo.

Un `pg_dump` de una base no incluye roles globales ni tablespaces del clúster. En producción, conserva la definición de roles y grants mínimos en la configuración de infraestructura, y repónlos con secretos nuevos desde el gestor de secretos antes de restaurar y arrancar la aplicación. En PostgreSQL administrado, usa el mecanismo soportado por el proveedor; en un servidor propio, `pg_dumpall --globals-only --no-role-passwords` exporta los objetos globales sin hashes de contraseñas. Si se requiere preservar hashes, trata ese archivo con controles equivalentes a los secretos. La restauración de una base sin sus roles de runtime/migración no es una recuperación completa.

Para crear un dump sintético y comprobar la restauración en una sola operación, ejecuta `./scripts/backup-and-verify-postgres.ps1 -ConfirmSyntheticDatabase` desde la raíz del repositorio en PowerShell, con Docker y el servicio `database` local disponibles. La confirmación explícita evita ejecutar el ensayo por accidente. El script comprueba que el contexto Docker apunte a un socket local, rechaza `DOCKER_HOST`, `DOCKER_CONTEXT` y `COMPOSE_PROJECT_NAME`, y fija el archivo Compose y el nombre de proyecto derivados de este checkout para no actuar sobre otro stack por cambiar de carpeta, un contexto remoto o una variable de proyecto. El script crea un archivo con nombre único, calcula SHA-256, restaura a una base de ensayo también única, compara el ledger y conteos entre origen y restauración, y elimina la base de ensayo solo tras una comparación correcta. Si la prueba falla, conserva el archivo de respaldo completo y la base aislada para diagnóstico. No usar este script para respaldos ni restauraciones de producción; no cifra el dump ni guarda copias fuera del host.

El CI también hace un ciclo dump/restore con la base PostgreSQL sintética efímera antes de las pruebas HTTP, compara el ledger (incluidas las huellas de migración) y conteos de las tablas críticas, y elimina sus artefactos al terminar. Esto prueba la mecánica sobre el esquema de CI, pero no verifica respaldos gestionados, cifrado, copias externas, recuperación de roles ni el VPS de una institución.

```powershell
$backupId = (Get-Date -Format 'yyyyMMdd-HHmmss-fff') + '-' + [guid]::NewGuid().ToString('N')
$backupPath = "backups/bhs-$backupId.dump"
$containerDumpPath = "/tmp/bhs-$backupId.dump"
$backupComplete = $false
New-Item -ItemType Directory -Force backups | Out-Null
try {
  docker compose exec -T database pg_dump -U bhs -d bhs -Fc -f $containerDumpPath
  if ($LASTEXITCODE -ne 0) { throw 'Falló pg_dump; no se conserva un respaldo parcial.' }
  docker compose exec -T database pg_restore --list $containerDumpPath *> $null
  if ($LASTEXITCODE -ne 0) { throw 'El dump no se puede leer como archivo de respaldo.' }
  docker compose cp "database:$containerDumpPath" $backupPath
  if ($LASTEXITCODE -ne 0) { throw 'Falló la copia del dump al host.' }
  if (!(Test-Path -LiteralPath $backupPath) -or (Get-Item -LiteralPath $backupPath).Length -le 0) { throw 'El archivo copiado no existe o está vacío.' }
  $backupComplete = $true
  Get-FileHash -Algorithm SHA256 -LiteralPath $backupPath
} finally {
  docker compose exec -T database rm -f $containerDumpPath
  if ($LASTEXITCODE -ne 0) { Write-Warning 'No se pudo limpiar el dump temporal dentro del contenedor.' }
  if (!$backupComplete -and (Test-Path -LiteralPath $backupPath)) {
    Remove-Item -LiteralPath $backupPath -Force
  }
}
```

`pg_restore --list` solo confirma que se puede leer el índice del dump; no prueba todos los bloques de datos. Para verificar el archivo, crea una base desechable con un nombre exclusivo, restáurala y consulta el ledger y conteos. Nunca apuntes `pg_restore` a producción. Si la restauración falla, conserva el archivo y la base aislada para investigar; solo elimina `bhs_restore_check` después de confirmar que esa base de ensayo fue creada por esta operación.

```powershell
$restoreDb = 'bhs_restore_check'
$restoreFile = '/tmp/bhs-restore-check.dump'
docker compose exec -T database createdb -U bhs $restoreDb
if ($LASTEXITCODE -ne 0) { throw 'No se creó la base de ensayo; verifica que el nombre no exista.' }
docker compose cp $backupPath "database:$restoreFile"
if ($LASTEXITCODE -ne 0) { throw 'Falló la copia del dump al contenedor.' }
docker compose exec -T database pg_restore --exit-on-error --no-owner -U bhs -d $restoreDb $restoreFile
if ($LASTEXITCODE -ne 0) { throw 'Restauración incompleta; conserva la base de ensayo para investigar.' }
docker compose exec -T database psql -v ON_ERROR_STOP=1 -U bhs -d $restoreDb -c "SELECT name, applied_at FROM schema_migrations ORDER BY name;"
if ($LASTEXITCODE -ne 0) { throw 'No se pudo leer el ledger restaurado; conserva la base para investigar.' }
docker compose exec -T database psql -v ON_ERROR_STOP=1 -U bhs -d $restoreDb -c "SELECT (SELECT count(*) FROM users) AS users, (SELECT count(*) FROM students) AS students, (SELECT count(*) FROM records) AS records, (SELECT count(*) FROM submissions) AS submissions;"
if ($LASTEXITCODE -ne 0) { throw 'No se pudieron leer las tablas restauradas; conserva la base para investigar.' }
docker compose exec -T database dropdb -U bhs $restoreDb
if ($LASTEXITCODE -ne 0) { throw 'No se pudo eliminar la base de ensayo; revisa antes de limpiar manualmente.' }
docker compose exec -T database rm -f $restoreFile
```

La salida del ensayo, el hash, la ubicación de la copia externa, la fecha y la duración de restauración deben registrarse junto con el RPO/RTO acordado. Este procedimiento todavía no se ha ejecutado en este entorno.

## Actualización de migraciones y concurrencia

Ejecutar `npm run db:migrate` antes de iniciar esta versión para añadir metadata y version. Las migraciones ahora se registran una vez y se ejecutan en transacción con bloqueo. Las ediciones requieren la versión leída: si otro usuario guardó antes, la API responde 409 y pide recargar. La creación de usuarios y asignaciones se audita.
