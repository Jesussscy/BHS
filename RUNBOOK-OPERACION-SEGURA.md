# Guía de operación segura por institución

Plantilla de trabajo. No ejecutar producción con datos reales hasta completar los campos, validar el contrato y aprobar pruebas de seguridad.

## Alta de una institución

1. Verificar entidad, representante, dominio y autorizaciones para marca, fotos y contenidos.
2. Firmar acuerdo comercial y anexo de encargado; aprobar política, avisos, finalidades, autorizaciones de estudiantes y subencargados.
3. Crear proyecto y ambiente separados; elegir región y documentar residencia, transferencias y soporte. No reutilizar credenciales ni bases entre instituciones.
4. Usar secretos gestionados para URL/llaves; nunca poner `service_role`, llave privada VAPID ni credenciales en HTML, JS, logs o repositorio. Separar desarrollo, staging y producción.
5. Aplicar esquema desde migraciones revisadas; inspeccionar políticas, grants, funciones `SECURITY DEFINER`, triggers, almacenamiento y backups. Tener plan de rollback.
6. Cargar cuentas mediante proceso administrativo autenticado, con identidad verificada; activar MFA para roles privilegiados, invitaciones de un solo uso, recuperación controlada y revocación.
7. Cargar solo datos mínimos, con evidencia y origen autorizado. Evitar exportar listados completos. Validar datos sensibles y permisos antes de habilitar módulos.
8. Configurar host/domino, HTTPS, cabeceras, protección contra indexación adecuada, CSP y CORS por origen exacto. Revisar preview deployments y caché del service worker.
9. Probar separación entre clientes, sedes, grados, acudientes y personal; URL de archivos; exportaciones; sesiones; notificaciones; restauración; solicitudes de derechos; borrado.
10. Obtener aprobación escrita del responsable y acta de salida a producción; registrar versión, pruebas y riesgos aceptados.

## Operación mensual

- Revisar operadores, roles, cuentas inactivas, MFA y accesos de soporte.
- Revisar registros de acciones, alertas, errores, consumo y cambios de configuración.
- En logs de consola usar códigos o mensajes operativos aprobados; no volcar objetos `Error`, consultas SQL, parámetros, URL de conexión ni variables de entorno. Los errores externos deben investigarse en un registro protegido, con acceso y retención definidos.
- Consultar/exportar la tabla `audit` mediante un proceso operativo separado del rol runtime. Definir y aprobar retención antes de producción; archivar según esa regla y alertar sobre crecimiento/capacidad sin conceder lectura ni borrado al runtime.
- Aplicar parches/dependencias; en cada versión, ejecutar `npm audit --omit=dev` desde el checkout revisado, evaluar advisories y escaneos, y documentar excepciones. No aplicar `npm audit fix --force` sin revisar y aprobar el diff del lockfile.
- Verificar éxito de respaldos y hacer prueba de restauración según RPO/RTO acordado.
- Revisar subencargados, cambios de región, retención, bases nuevas, solicitudes y autorizaciones.
- Confirmar que contenido, contactos y calendarios siguen aprobados y vigentes.

## Incidente de seguridad o privacidad

1. Cualquier persona reporta al canal interno `[teléfono/correo]`; no borrar logs ni reiniciar sin preservar evidencia cuando sea seguro.
2. Coordinador de incidente `[rol/nombre]` abre registro con hora, sistemas, alcance, hechos confirmados y decisiones.
3. Contener: revocar credenciales/sesiones/llaves expuestas, aislar componente o bucket, bloquear abuso y proteger operación escolar.
4. Determinar datos y titulares afectados junto al responsable de privacidad; conservar evidencia, evitar especulación y registrar incertidumbre.
5. Informar al Responsable según el anexo dentro del plazo acordado `[24 horas objetivo]`; definir comunicaciones y notificaciones legalmente requeridas.
6. Recuperar desde versión limpia y respaldo validado; verificar integridad, controles de acceso y monitoreo reforzado.
7. Corregir causa raíz, evaluar impacto, actualizar riesgos y presentar informe posterior con acciones y fechas.

Contactos críticos: Responsable del tratamiento `[ ]`; seguridad proveedor `[ ]`; proveedor cloud `[ ]`; asesor jurídico `[ ]`; contacto institucional alterno `[ ]`.
