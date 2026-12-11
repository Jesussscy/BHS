# Seguridad · Beverly Hills School y Portal BHS

## Estado

La aplicación activa consta de páginas públicas estáticas y un portal Node.js con API y PostgreSQL. Vercel y Docker/Nginx son alternativas de despliegue. Los archivos históricos de Supabase y del prototipo localStorage no protegen la API Node actual.

Este documento describe controles visibles en el repositorio; no demuestra que un despliegue esté configurado correctamente, que se haya ejecutado integración en producción, que exista certificación, que haya pentest ni que el sistema cumpla por sí solo obligaciones legales. No usar datos reales de estudiantes hasta cerrar la lista de salida comercial, validar el anexo de tratamiento, probar restauración y completar las puertas de este documento.

## Controles presentes en el código

| Área | Control presente | Alcance y límite |
|---|---|---|
| Contraseñas | Scrypt con sal; verificación de contenido mínimo y bloqueo local de ejemplos comunes, secuencias y repeticiones. | La lista no equivale a consultar un corpus completo de contraseñas filtradas. No hay MFA. |
| Sesiones | Token aleatorio cuya huella se almacena en PostgreSQL; cookie `HttpOnly`, `SameSite=Strict`, `Secure` en producción y prefijo `__Host-`; 8 h absolutas y 30 min inactiva. | La seguridad depende de HTTPS y de proteger el dispositivo y el navegador del usuario. |
| Solicitudes | Token CSRF, comprobación de origen exacto para escrituras, cuerpos limitados, validación de entradas, cuotas de login y SQL parametrizado. | La confianza en IP/protocolo reenviados depende de la plataforma/proxy real. |
| Autorización | El servidor verifica rol y vínculo usuario-estudiante en las operaciones; cambios sensibles usan transacciones y revocan sesiones cuando cambian credenciales o asignaciones. | La instalación está diseñada para una institución; no hay aislamiento multiinstitución. |
| PostgreSQL | La conexión remota exige TLS `verify-full` y CA configurada; migrador y runtime separados; setup habilita RLS y valida `bhs_runtime_access`, grants y deriva de permisos. | La política SQL permite las filas al rol runtime; no implementa por sí misma aislamiento por estudiante ni tenant. Ese ámbito lo aplica la autorización Node y requiere pruebas API. Debe validarse contra la base real. |
| Navegador | CSP, anti-frame, `nosniff`, cache privada del portal. El portal activo no instala el service worker heredado; al cargar desregistra los workers previos del scope `/portal/` y elimina solo cachés `bhs-portal-*`. | Revisar los encabezados que entrega el host después de desplegar; la retirada sucede al visitar la página actualizada. |
| Publicación | Git, Docker, Vercel y build público excluyen directorios y extensiones sensibles; CI inspecciona `dist/`. | Revisar también el contenido y permisos del proyecto cloud y los artefactos que se publican. |
| Auditoría | Eventos transaccionales; runtime puede insertar en la tabla base, la consulta administrativa usa una vista reducida. | Retención, monitoreo, exportación operativa y alertas requieren configuración/procedimiento separado. |
| Archivos | No existe carga de archivos en el portal Node activo. | No habilitar documentos escolares hasta diseñar almacenamiento privado, autorización, límites, análisis y retención. |

## Puertas obligatorias antes de datos reales

1. Exigir MFA a administración, coordinación y tesorería. El control debe proteger todas las rutas API, alta, recuperación, sesiones y accesos de soporte; esconder botones en la interfaz no es MFA.
2. Definir si cada cliente tendrá una instalación/base aislada. No ofrecer SaaS compartido hasta diseñar e implementar el tenant en cada tabla y operación y probar aislamiento completo.
3. Configurar ambientes separados, secretos únicos en un gestor, base PostgreSQL no pública, TLS verificado, roles mínimos y MFA para paneles de proveedores. Preview nunca debe usar datos ni secretos de producción.
4. Ejecutar migraciones, pruebas de integración con base sintética y casos negativos por rol, perfil y cliente en el entorno elegido.
5. Configurar respaldos cifrados fuera del sistema principal y realizar restauración medida para RPO/RTO acordados.
6. Definir monitoreo, alertas, logs protegidos, retención de auditoría, rotación de secretos, parcheo e incidentes con responsables.
7. Revisar contratos, tratamiento de datos de menores, subencargados, región, retención, autorizaciones y solicitudes de titulares con los responsables y asesores apropiados.
8. Obtener revisión independiente de seguridad/privacidad y resolver los hallazgos críticos y altos antes de producción.

## Verificación local documentada

Los cambios y la evidencia de comprobaciones están en `CHECKPOINTS-SEGURIDAD.md`. Las pruebas unitarias y el escaneo npm no sustituyen la integración PostgreSQL, pruebas del despliegue, restauración ni revisión independiente.

Para infraestructura futura, seguir `VERCEL.md` o `NODE-POSTGRES.md` según el modelo elegido, más `RUNBOOK-OPERACION-SEGURA.md` y `LISTA-SALIDA-COMERCIAL.md`. No copiar instrucciones históricas de Supabase/localStorage como si fueran configuración de la API Node.
