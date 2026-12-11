# Guía de operación segura por institución

Plantilla de trabajo. No ejecutar producción con datos reales hasta completar los campos, validar el contrato y aprobar pruebas de seguridad.

## Alta de una institución

1. Verificar entidad, representante, dominio y autorizaciones para marca, fotos y contenidos.
2. Firmar acuerdo comercial y anexo de encargado; aprobar política, avisos, finalidades, autorizaciones de estudiantes y subencargados.
3. Crear proyecto y ambiente separados; elegir región y documentar residencia, transferencias y soporte. No reutilizar credenciales ni bases entre instituciones.
4. Usar secretos gestionados para URL/llaves; nunca poner claves de proveedor, llaves privadas VAPID ni credenciales en HTML, JS, logs o repositorio. Separar desarrollo, staging y producción.
5. Aplicar el esquema mediante migraciones revisadas. Para la API activa Node/PostgreSQL, comprobar roles/grants efectivos, RLS y política runtime, permisos de migrador, vistas, triggers, funciones y readiness; la política RLS actual permite filas al rol backend y el aislamiento por estudiante depende de Node. Revisar políticas de almacenamiento solo si un sistema Supabase heredado forma parte explícita de la instalación o migración. Planear rollback.
6. Cargar cuentas mediante proceso administrativo autenticado, con identidad verificada. El portal actual no implementa MFA: antes de habilitar cuentas privilegiadas, añadir un segundo factor o un control de identidad externo que proteja todas las rutas del portal/API y bloquee el acceso directo al backend; validar también recuperación y revocación de sesiones.
7. Cargar solo datos mínimos, con evidencia y origen autorizado. Evitar exportar listados completos. Validar datos sensibles y permisos antes de habilitar módulos.
8. Configurar host/domino, HTTPS, cabeceras, protección contra indexación adecuada, CSP y CORS por origen exacto. Revisar preview deployments y caché del service worker.
9. Probar separación entre clientes, sedes, grados, acudientes y personal; URL de archivos; exportaciones; sesiones; notificaciones; restauración; solicitudes de derechos; borrado.
10. Obtener aprobación escrita del responsable y acta de salida a producción; registrar versión, pruebas y riesgos aceptados.

## Operación mensual

- Revisar operadores, roles, cuentas inactivas, MFA del proveedor externo si aplica y accesos de soporte. Mientras la aplicación no incorpore MFA, mantenerlo como puerta de producción para cuentas privilegiadas.
- Revisar registros de acciones, alertas, errores, consumo y cambios de configuración.
- En logs de consola usar códigos o mensajes operativos aprobados; no volcar objetos `Error`, consultas SQL, parámetros, URL de conexión ni variables de entorno. Los errores externos deben investigarse en un registro protegido, con acceso y retención definidos.
- La plantilla Nginx omite query string, Referer y cuerpo de solicitud del access log, pero registra IP, ruta, hora y estado; restringir acceso/retención y confirmar la regla antes de producción. No restaurar el formato predeterminado que registra la línea de solicitud completa.
- Consultar/exportar la tabla `audit` mediante un proceso operativo separado del rol runtime. Definir y aprobar retención antes de producción; archivar según esa regla y alertar sobre crecimiento/capacidad sin conceder lectura ni borrado al runtime.
- Aplicar parches/dependencias; en cada versión, ejecutar `npm audit --omit=dev` desde el checkout revisado, evaluar advisories y escaneos, y documentar excepciones. No aplicar `npm audit fix --force` sin revisar y aprobar el diff del lockfile.
- Verificar éxito de respaldos y hacer prueba de restauración según RPO/RTO acordado.
- Revisar subencargados, cambios de región, retención, bases nuevas, solicitudes y autorizaciones.
- Confirmar que contenido, contactos y calendarios siguen aprobados y vigentes.

## Capacidad inicial del VPS

Antes de fijar límites de CPU/RAM o aumentar `DB_POOL_MAX` y `MAX_IN_FLIGHT_REQUESTS`, registrar la capacidad real del host y de PostgreSQL, además de qué otros servicios comparten recursos. En una prueba con datos sintéticos y tráfico representativo, medir por separado el portal, PostgreSQL y el proxy: CPU, memoria máxima, reinicios/OOM, latencia y errores HTTP, conexiones activas/máximas de PostgreSQL y solicitudes rechazadas por saturación. Usar `docker stats` para el consumo de contenedores; obtener métricas de la base con el panel/API de su proveedor o con una cuenta de monitoreo de solo lectura. No exponer métricas ni `pg_stat_activity` públicamente.

Calcular el presupuesto de conexiones como `DB_POOL_MAX × procesos Node + migración/operación + reserva del proveedor`, y dejarlo por debajo del máximo efectivo de PostgreSQL. Cada proceso tiene su propio pool. Ajustar el límite de solicitudes activas según la memoria medida y el pool disponible; no asumir que más concurrencia mejora el rendimiento. Repetir la medición después de cada cambio de VPS, proveedor, número de réplicas o módulos. Registrar fecha, versión, carga usada, pico medido, valores configurados y resultado; si todavía no existe VPS, mantener estos límites como pendientes y no prometer capacidad de producción.

## Incidente de seguridad o privacidad

1. Cualquier persona reporta al canal interno `[teléfono/correo]`; no borrar logs ni reiniciar sin preservar evidencia cuando sea seguro.
2. Coordinador de incidente `[rol/nombre]` abre registro con hora, sistemas, alcance, hechos confirmados y decisiones.
3. Contener: revocar credenciales/sesiones/llaves expuestas, aislar componente o bucket, bloquear abuso y proteger operación escolar.
4. Determinar datos y titulares afectados junto al responsable de privacidad; conservar evidencia, evitar especulación y registrar incertidumbre.
5. Informar al Responsable según el anexo dentro del plazo acordado `[24 horas objetivo]`; definir comunicaciones y notificaciones legalmente requeridas.
6. Recuperar desde versión limpia y respaldo validado; verificar integridad, controles de acceso y monitoreo reforzado.
7. Corregir causa raíz, evaluar impacto, actualizar riesgos y presentar informe posterior con acciones y fechas.

Contactos críticos: Responsable del tratamiento `[ ]`; seguridad proveedor `[ ]`; proveedor cloud `[ ]`; asesor jurídico `[ ]`; contacto institucional alterno `[ ]`.
