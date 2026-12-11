# Publicar en Vercel

El sitio se publica como archivos estáticos y el Portal BHS corre como una Vercel Function de Node.js. La base debe ser PostgreSQL administrado y accesible desde Vercel; la base local de Docker no se publica ni puede ser usada por Vercel.

## Preparar la base

1. Crea una base PostgreSQL administrada con TLS. Elige una región cercana a la región de la función y habilita un pooler compatible con conexiones cortas de Node.js.
2. Crea dos roles: uno dedicado a migraciones, con `USAGE` y `CREATE` en `public`, y otro con los permisos mínimos de runtime. El rol migrador será dueño de los objetos que cree. Sigue el apartado de aprovisionamiento de roles de `NODE-POSTGRES.md`; no uses el rol propietario como conexión de la aplicación.
3. Desde una máquina de administración confiable, ejecuta `npm run db:migrate` con `NODE_ENV=production`, `DATABASE_URL` (rol runtime) y `MIGRATION_DATABASE_URL` (rol de migración), ambas apuntando a esa misma base y usando `sslmode=verify-full`. No agregues `MIGRATION_DATABASE_URL` al entorno de Vercel.
4. Crea el primer administrador una sola vez con `npm run db:bootstrap-admin`, usando temporalmente las dos conexiones y `BHS_BOOTSTRAP_ADMIN_NAME`, `BHS_BOOTSTRAP_ADMIN_EMAIL` y `BHS_BOOTSTRAP_ADMIN_PASSWORD`. Usa un correo real del administrador y una contraseña única; elimina las variables temporales al terminar.

No ejecutes `db:seed` en producción. El seed solo admite una base vacía de loopback y crea cuentas ficticias.

## Configurar Vercel

Importa el repositorio como proyecto Vercel con el directorio raíz del repositorio. `vercel.json` ejecuta `npm ci` y `npm run build:vercel`; el script prepara `dist/` con las páginas públicas y solo los archivos activos del portal. El código de servidor y el esquema no forman parte de la salida estática. `/api/*` se reescribe a la función Node `api/router.js`, que valida los metadatos internos del rewrite y delega las solicitudes válidas a `server/index.js`.

En **Settings → Environment Variables**, configura por separado Production y Preview. No compartas `DATABASE_URL`, `RATE_LIMIT_SECRET` ni datos de producción con Preview; usa una base sintética aislada y secretos distintos.

| Variable | Valor |
| --- | --- |
| `DATABASE_URL` | Conexión TLS de PostgreSQL para el rol de runtime, con `sslmode=verify-full`; usa el endpoint pooler del proveedor si está disponible. |
| `SUPABASE_CA_CERT` | Contenido PEM completo de `prod-ca-2021.crt`, necesario para que Node verifique la CA de Supabase y el hostname TLS. |
| `APP_ORIGIN` | Origen HTTPS canónico, por ejemplo `https://www.tudominio.com`, sin ruta final. En Production debe coincidir con el host público; en Preview déjalo sin configurar para usar el `VERCEL_URL` propio de cada preview o fija el origen exacto de ese preview. |
| `RATE_LIMIT_SECRET` | Secreto aleatorio de al menos 32 caracteres. Genera uno distinto para cada entorno. |
| `DB_POOL_MAX` | `2` como punto de partida para la función serverless y un pooler externo. |

Vercel proporciona `NODE_ENV`, `VERCEL` y `VERCEL_URL`. No definas `TRUSTED_PROXY_ADDRESS`, `MIGRATION_DATABASE_URL` ni secretos de bootstrap en el proyecto web. Los POST se aceptan solo desde el mismo origen HTTPS y `APP_ORIGIN`; un Preview que herede el `APP_ORIGIN` de Production debe rechazarse. El limitador usa la IP de cliente que Vercel entrega en `x-forwarded-for`.

En Vercel agrega `SUPABASE_CA_CERT` como variable de entorno multilinea en el mismo entorno que `DATABASE_URL`, pegando el contenido completo del certificado CA descargado desde **Database Settings → SSL Configuration**. No desactives la validación TLS. Para la migración local, guarda el mismo archivo como `certs/prod-ca-2021.crt` y ejecuta `scripts/migrate-supabase.cmd` con doble clic. El script pide el host regional del pooler y la referencia del proyecto; antes de solicitar contraseñas exige escribir `MIGRAR <referencia>` para confirmar el destino exacto. Comprueba ambos valores con el panel del proveedor; no agregues contraseñas ni URLs con contraseñas al repositorio. No se conserva una referencia de proyecto específica en el código.

Después del despliegue, comprueba la página de inicio, `/portal/index.html` y `GET /api/health`. Un 503 en salud indica que falta conectividad, hay migraciones pendientes o los privilegios no coinciden; revisa los logs de la función y la base antes de entregar el enlace. Alinea la región de la función y la base para reducir latencia.

## Alcance

Esta publicación es para la maqueta con datos sintéticos. No cargues datos reales de estudiantes hasta completar las puertas de salida, el tratamiento de datos y la revisión operativa que ya describen `LISTA-SALIDA-COMERCIAL.md`, `ANEXO-TRATAMIENTO-DATOS-PLANTILLA.md` y `RUNBOOK-OPERACION-SEGURA.md`.
