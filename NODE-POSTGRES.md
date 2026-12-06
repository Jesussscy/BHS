# Portal BHS con Node.js y PostgreSQL

## Estado

Se añadió una implementación local nueva en `server/` y `portal/live.js`. El servidor sirve el sitio y la API en el mismo origen. Las páginas del portal usan esta implementación; los módulos antiguos de `portal-ext-*` quedan como referencia de diseño y todavía no se migraron íntegramente.

Los registros nuevos de notas incluyen materia, periodo (1–4) y calificación (0–5); asistencia incluye fecha y estado; tareas incluyen materia y vencimiento; pagos incluyen valor entero COP, vencimiento y estado. No existe todavía cálculo de boletines, ponderaciones de materias ni contabilidad. Los registros antiguos del seed pueden no tener esos campos; al editarlos se deben completar. Los comunicados incluyen confirmación de lectura; las tareas permiten entrega de texto por el estudiante. Adjuntos, envío de correo, Web Push, recuperación automatizada por correo y constructor de horarios siguen pendientes. El administrador sí puede asignar manualmente una contraseña nueva al editar una cuenta. Administración también puede crear usuarios y estudiantes, desactivarlos y gestionar asignaciones; los cambios de permisos y contraseñas revocan sus sesiones. La última cuenta administrativa activa está protegida. No se simulan envíos exitosos.

## Arranque local

Requiere Node.js 22 o posterior, `NODE_ENV=development` o `NODE_ENV=production` definido explícitamente, y Docker Desktop iniciado (o PostgreSQL 17 existente). El backend no arranca si `NODE_ENV` falta o tiene otro valor; así una configuración incompleta no omite accidentalmente los controles de producción.

1. Ejecutar `npm install`.
2. Copiar `.env.example` a `.env`.
3. Definir `DEMO_PASSWORD` con una contraseña exclusiva de prueba de al menos 12 caracteres. No compartirla ni usar claves reales.
4. Ejecutar `docker compose up -d database`.
5. Ejecutar `npm run db:migrate` y `npm run db:seed`.
6. Ejecutar `npm start` y abrir `http://localhost:3000/portal/index.html`.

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

El script de preparación solo acepta los modos `migrate` (predeterminado) y `seed`; un argumento desconocido falla antes de abrir una conexión a PostgreSQL. El seed se debe ejecutar únicamente en una base sintética local y se rechaza en producción.

## Límites HTTP

El servidor limita cada bloque de cabeceras a 16 KiB y 100 campos; la espera por cabeceras es de 60 s y la recepción completa de una solicitud, de 120 s. La conexión persistente espera 5 s y se rota después de 1.000 solicitudes. Los cuerpos de API mayores de 16 KiB se rechazan con 413; los cuerpos con tipo no admitido se descartan sin almacenarlos. El reverse proxy del VPS también debe aplicar límites de tamaño/tiempo coherentes o más estrictos.

## Límites de consultas y conexiones

El pool permite 10 conexiones, espera hasta 5 s para abrir una, limita cada sentencia PostgreSQL a 15 s, la espera por bloqueo a 5 s y una transacción inactiva a 30 s. Ajusta estos topes si el tamaño de la base o una operación legítima lo requiere; dimensiona `max` según el presupuesto total de conexiones del servidor y el número de instancias Node.

## Cierre y reinicio

El proceso deja de aceptar conexiones nuevas y cierra el pool PostgreSQL cuando recibe `SIGINT` o `SIGTERM`, señal habitual durante reinicios y despliegues administrados. El cierre espera a que terminen las peticiones HTTP activas hasta 20 segundos; después fuerza las conexiones HTTP restantes para no bloquear el reinicio. En una unidad systemd configura `TimeoutStopSec=25s` como margen mínimo de referencia, o usa un `stop_grace_period` de Compose superior a 20 segundos. Si amplías el plazo de cierre del servidor, aumenta también el del supervisor.

## Salud del servicio

`GET /api/health` comprueba conexión a PostgreSQL y que el ledger `schema_migrations` contenga todos los archivos de migración presentes en esta versión del servidor. Devuelve `200 {"ok":true}` cuando la base está lista; si la base falla o falta una migración, responde `503`. No requiere sesión y no expone causas SQL. Úsalo como readiness check del proxy/monitor. Antes de actualizar la aplicación, ejecuta `npm run db:migrate`; si la app arranca antes, no se considera lista hasta aplicar el esquema requerido.

Las respuestas `429` por exceso de intentos de login o consultas de salud incluyen `Retry-After` en segundos para ayudar a clientes y monitores a esperar antes de reintentar.

## Seguridad implementada

- Contraseñas scrypt con sal; solo el backend recibe/verifica las contraseñas.
- Cookie de sesión HttpOnly y SameSite Strict; tokens aleatorios almacenados como SHA256. En producción exige origen HTTPS y cookie Secure.
- Cabeceras HTTP de CSP, anti-frame, nosniff, referrer policy, permisos reducidos y aislamiento COOP/CORP; HSTS solo en producción.
- Sesión máxima de 8 horas e inactividad de 30 minutos. Cambio de contraseña revoca todas las sesiones.
- Protección CSRF por token de sesión y comprobación de origen en escrituras.
- Limitador de login por IP+correo y por IP; las claves de ventana usan HMAC con el secreto `DATABASE_URL`, no se guardan las direcciones ni correos en claro.
- Autorización por rol y estudiante en el servidor; consultas parametrizadas y límite de tamaño de petición.
- Auditoría transaccional de altas, ediciones y bajas de registros.
- El servidor expone una lista limitada de archivos públicos, no todo el repositorio.
- La interfaz nueva construye contenido con textContent. No almacena tokens ni registros académicos en localStorage.
- El navegador intenta retirar el service worker antiguo para que no intercepte la aplicación nueva.

Las tablas no implementan RLS: la API Node es la frontera de autorización. No exponer PostgreSQL públicamente ni entregar su credencial al navegador. El esquema previo de Supabase es independiente y no se ejecuta en esta arquitectura.

## Pruebas

`npm test` ejecuta pruebas de contraseñas, roles, validación y tokens. Con el servidor y seed disponibles: `BHS_TEST_ORIGIN=http://localhost:3000` y `DEMO_PASSWORD` en el entorno, ejecutar `node --env-file-if-exists=.env --test server/integration.test.js`. Esa prueba crea y elimina un registro propio de prueba. Ejecutarla solo contra la base sintética.

## VPS posterior

Node escucha únicamente en `127.0.0.1` tanto en desarrollo como en producción; abre el portal desde el mismo equipo con el origen configurado en `APP_ORIGIN`. En producción, coloca un proxy HTTPS en el mismo host y mantén PostgreSQL en una red privada. Compose publica PostgreSQL solo en el loopback del host (`127.0.0.1:5432`). El proxy debe sobrescribir `X-Real-IP` con la IP del cliente (por ejemplo Nginx `proxy_set_header X-Real-IP $remote_addr;`); en producción, el login valida esa dirección IP y responde 503 si el proxy no la envía correctamente. No pasar sin verificar un encabezado que el visitante pueda elegir, porque podría evadir el límite de intentos. En desarrollo se usa la dirección de la conexión local, no `X-Real-IP`. Fijar NODE_ENV=production y APP_ORIGIN al origen HTTPS exacto, por ejemplo `https://portal.example.com` (sin subruta ni barra final): la app y el API se publican en la raíz del dominio. El servidor valida esta forma al iniciar y rechaza la contraseña local de ejemplo `bhs_local_only`; define una credencial única desde un gestor de secretos. Si PostgreSQL está en otro equipo o servicio, configura `DATABASE_URL` con `sslmode=verify-full` para exigir TLS y comprobar el certificado y nombre del servidor; el proceso rechaza en producción una URL remota sin ese modo. Una base local en `localhost`, `127.0.0.1` o `::1` puede usar la red loopback del mismo host. Si usas PostgreSQL en Compose con un volumen existente, `POSTGRES_PASSWORD` no rota el rol automáticamente: aplica el cambio en PostgreSQL y coordina el secreto de conexión de la aplicación sin borrar el volumen. Los archivos se resuelven desde la ubicación del proyecto y no dependen del directorio actual del proceso. Configurar copias externas, restauración, monitoreo y mantenimiento. Vercel estático no ejecuta este servidor: ejecutar `npm start` en el alojamiento Node. Los encabezados de vercel.json no configuran este servidor.

## Respaldo y ensayo de restauración local

Este ejemplo es para la base `database` de Compose en desarrollo/staging, ejecutado desde PowerShell en la raíz del repositorio. Requiere que el servicio esté iniciado. Los archivos `backups/` y `*.dump` están excluidos de Git porque pueden contener datos personales. En producción, guarda copias cifradas fuera del VPS y controla su acceso; el volumen de Compose no es un respaldo.

```powershell
$backupStamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$backupPath = "backups/bhs-$backupStamp.dump"
New-Item -ItemType Directory -Force backups | Out-Null
docker compose exec -T database pg_dump -U bhs -d bhs -Fc -f /tmp/bhs-backup.dump
if ($LASTEXITCODE -ne 0) { throw 'Falló pg_dump; no se copió el archivo.' }
docker compose cp database:/tmp/bhs-backup.dump $backupPath
if ($LASTEXITCODE -ne 0) { throw 'Falló la copia del dump al host.' }
docker compose exec -T database rm -f /tmp/bhs-backup.dump
Get-FileHash -Algorithm SHA256 $backupPath
```

Para verificar el archivo, crea una base desechable con un nombre exclusivo, restáurala y consulta el ledger y conteos. Nunca apuntes `pg_restore` a producción. Si la restauración falla, conserva el archivo y la base aislada para investigar; solo elimina `bhs_restore_check` después de confirmar que esa base de ensayo fue creada por esta operación.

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
