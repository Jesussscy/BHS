# Auditoría de seguridad BHS: checkpoints

Registro de trabajo verificable. No es certificación ni pentest. No introducir datos reales durante estas comprobaciones.

## Checkpoints

1. Confirmada arquitectura activa: sitio estático y portal Node/PostgreSQL, con ruta de despliegue Vercel y alternativa Docker/Nginx. La documentación histórica localStorage/Supabase no describe el backend activo.
2. Confirmado: `.env` no está versionado; nombres de variables revisados sin revelar valores.
3. Endurecida la exclusión de bundles, certificados PEM y llaves privadas de Git, Docker y el despliegue Vercel. `git check-ignore` confirma exclusión local; build estático confirmó que `dist/` no contiene nombres con extensiones sensibles ni directorios privados.
4. Corregida validación del origen de escritura en Vercel para exigir el `APP_ORIGIN` HTTPS canónico además del host proxy.
5. Corregida la limpieza de intentos de login: un ingreso exitoso limpia solo el contador IP+correo, no reinicia el contador general de esa IP.
6. Ampliado el límite concurrente compartido de Scrypt a los flujos que usan el helper de hash/verificación, incluyendo cambio administrativo y cambio propio de clave.
7. Añadido un límite de 5 intentos fallidos de cambio de contraseña por sesión en 15 minutos y longitud máxima para la clave actual.
8. Endurecida la configuración PostgreSQL remota para rechazar parámetros de URL que reemplazan el objeto TLS verificado (incluido `ssl=true/false`, certificados alternos y compatibilidad libpq).
9. Vercel ahora entrega una sola CSP para el portal y `Cache-Control: private, no-store`.
10. Actualizada la advertencia principal de seguridad para señalar la arquitectura Node/PostgreSQL y no atribuir controles activos a Supabase/localStorage.
11. Añadida prueba de configuración TLS que rechaza parámetros capaces de reemplazar la CA o relajar verificación.
12. Vercel valida una sola IP cliente sintácticamente válida antes de usarla en el rate limit; host proxy ambiguo se rechaza.
13. Build estático Vercel completado localmente y salida `dist/` inspeccionada contra archivos internos/secretos.
14. Contraseñas débiles comunes, secuencias y repeticiones rechazadas en servidor al crear/editar cuentas, cambiar clave propia y bootstrap administrativo; se normaliza NFKC para la comparación local.
15. Prueba unitaria confirma rechazos en validador y alta de usuarios; `npm test` pasa 30/30 tras el cambio.
16. Ajustada HSTS de Vercel a un año y solo el host actual; se quitó `includeSubDomains` hasta verificar que todos los subdominios de la institución soportan HTTPS.
17. Añadida comprobación automatizada de `dist/` al CI: falla ante rutas privadas, enlaces simbólicos y extensiones de secretos, backups, SQL o documentación interna. Build y chequeo local pasan.
18. Añadidas aserciones de integración para rechazar claves comunes en rutas HTTP de alta y cambio; quedan listas para ejecutarse cuando haya PostgreSQL local/CI.
19. `npm audit --omit=dev --audit-level=high` ejecutado con red autorizada: cero vulnerabilidades en dependencias de producción.
20. Escaneo completo `npm audit --audit-level=moderate`: cero vulnerabilidades reportadas en el árbol actual. Suite unitaria: 30/30; chequeo público local: pasa.

## Verificación ejecutada

- `npm test`: 30/30 unitarias pasan en Node 26.13.1.
- `npm run build:vercel`: completado; inspección de `dist/` no encontró nombres de archivos `.env`, PEM, key, tar, bundle, SQL, MD, backup, ni directorios `server`, `certs`, `supabase` o respaldos.
- `node scripts/check-public-output.js`: salida pública aceptada por el nuevo chequeo que también ejecuta CI.
- `git check-ignore -v`: `.env`, CA, bundles y backup tar ignorados por Git.
- `git diff --check`: sin errores de whitespace al revisar los cambios.
- `vercel.json`: parsea como JSON.
- `npm audit --omit=dev --audit-level=high`: completado con acceso al registro; cero vulnerabilidades de producción reportadas.
- `npm audit --audit-level=moderate`: completado con acceso al registro; cero vulnerabilidades reportadas en dependencias de producción y desarrollo.
- No se ejecutó integración PostgreSQL: requiere una base loopback sintética inicializada. Docker está disponible, pero el daemon/servicio PostgreSQL local no se verificó ni se inicializó para evitar modificar estado de datos sin confirmar que sea una base sintética.
- La CI usa PostgreSQL 17 y tiene pruebas unitarias, integración, repetibilidad de migraciones, restauración sintética y `npm audit`; no se verificó aquí el resultado de un workflow remoto.
- El cambio de contraseñas fue cubierto a nivel de validador; falta correr integración con PostgreSQL para confirmar el flujo HTTP completo.

## Hallazgos que siguen abiertos

### Alto: cuentas privilegiadas sin MFA

El flujo activo autentica con contraseña solamente. Antes de datos reales se debe integrar MFA requerido para administración/coordinación/tesorería o un proveedor SSO que proteja también todas las rutas API, recuperación y sesiones existentes. Una puerta en la interfaz no basta.

### Alto: multiinstitución no implementado

El modelo actual está documentado como instalación de una sola institución. No vender como SaaS multiinstitución hasta añadir institución/tenant a tablas, consultas, índices, auditoría, jobs, backups y pruebas de aislamiento en todos los endpoints.

### Alto: producción y recuperación no verificadas

No se confirmó runtime desplegado, secretos del proveedor, reglas de Preview, TLS extremo a extremo, backup cifrado fuera del proveedor, restauración, RPO/RTO, alertas ni simulacro de incidentes. La plantilla de restauración advierte que aún no se ejecutó.

### Alto: revisión técnica independiente pendiente

No hay evidencia de pentest o auditoría externa. Encargar una revisión enfocada en autorización horizontal, elevación de privilegios, exposición de menores, flujos de contraseña, CSP y configuración del proveedor antes de producción.

### Medio: límites de intentos son por instancia para health/runtime variables

El contador de login vive en PostgreSQL; el gate Scrypt es por proceso. Confirmar límites de concurrencia y comportamiento de cold starts/instancias en el proveedor. Para alta disponibilidad o múltiples procesos, dimensionar recursos y alertas.

### Medio: guía Supabase obsoleta en varios documentos

`SEGURIDAD.md` todavía conserva tablas históricas detalladas que presentan RLS, Auth y Edge Functions como controles activos. Su encabezado ya advierte que son históricas, pero conviene moverlas a archivo o sustituirlas por una matriz actual antes de usar la documentación como material comercial.

### Medio: lista local de claves comunes no es un detector de claves filtradas

La API ahora bloquea ejemplos comunes y patrones triviales, pero no consulta un corpus amplio de contraseñas comprometidas. La lista no sustituye MFA ni una verificación de claves filtradas; valorar un mecanismo de privacidad preservada y disponibilidad definida antes de producción.

## Decisiones e insumos necesarios

- Modelo comercial inicial: instalación aislada por colegio o servicio compartido. Recomendación técnica provisional: aislamiento de base/proyecto por institución para el primer cliente.
- Proveedor/estrategia MFA: TOTP propio con recuperación segura o SSO/OIDC administrado; definir requisitos de administración de cuentas y recuperación.
- Responsable del tratamiento, encargado, subencargados, región, retención, canal de derechos y responsable de incidentes por institución.
- RPO/RTO, período de retención y quién operará respaldos y auditoría.
- Alcance exacto de datos que se planea habilitar; cargas de archivos no están implementadas en el portal Node activo.

## Puertas antes de datos reales

1. Decidir aislamiento por institución y documentarlo contractualmente.
2. Exigir MFA a roles privilegiados en servidor y probar que ningún endpoint lo omite.
3. Configurar ambientes separados, secretos únicos, base TLS verificada, Preview sin datos de producción y acceso de operador con mínimo privilegio.
4. Ejecutar pruebas de integración en base sintética y pruebas negativas de aislamiento por rol/estudiante/institución.
5. Configurar backups cifrados y externos; restaurarlos y medir RPO/RTO.
6. Añadir monitoreo/alertas, retención aprobada, respuesta a incidentes y rotación de secretos.
7. Revisión externa de seguridad y privacidad; resolver hallazgos críticos/altos.
8. Aprobación escrita del responsable de datos y acta de salida a producción.

## Infraestructura futura

Al comprar dominio/VPS/proveedor: dominio canónico y redirects HTTPS, proxy que sobrescriba IP/protocolo confiables, certificados TLS renovables, PostgreSQL no público y con `verify-full`, roles distintos migración/runtime, variables de entorno solo en gestor secreto, MFA del panel cloud, preview aislado, firewall, backups externos, monitoreo de disponibilidad/errores/capacidad, logs protegidos, política de parches y prueba de restauración.

14. Añadida política servidor de contraseñas comunes/secuenciales/repetidas para altas, cambios administrativos, bootstrap y cambio propio; falta validar la regla tras la modificación final.
