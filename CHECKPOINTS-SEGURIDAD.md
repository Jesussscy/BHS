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
9. La regla específica `/portal/(.*)` tiene una CSP propia y `Cache-Control: private, no-store`; la regla global también coincide con portal, así que el navegador puede recibir dos políticas CSP acumulativas. Confirmar headers efectivos en despliegue.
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
21. Reemplazada la guía obsoleta localStorage/Supabase por una matriz actual del portal Node/PostgreSQL, límites explícitos y puertas de producción.
22. Revisadas reglas Vercel: global y portal coinciden, así que pueden aplicarse dos CSP acumulativas; la verificación final requiere un deployment.
23. Aclarada configuración Vercel Preview: origen exacto y base sintética aislada, sin secretos/datos de Production; sin APP_ORIGIN de Preview se usa VERCEL_URL.
24. Refactorizado el guard del build público y añadidos tests temporales para contenido público, `.env`, `server/` y rutas fuera/faltantes. Suite actual: 33/33.
25. Reconciliada la documentación: retirada la afirmación anticuada de que `SEGURIDAD.md` conserva una matriz activa de Supabase; los artefactos históricos siguen fuera del flujo Node y deben revisarse antes de migrar desde un sistema previo.
26. Añadidos checks unitarios de regresión para la plantilla Nginx: IP/protocolo reenviados derivan del peer/esquema real, API va a loopback, TLS 1.2/1.3, health interno denegado y caché proxy desactivada.
27. Refactor de formato del guard de salida pública sin cambiar su lógica; se facilita revisar y mantener el chequeo recursivo.
28. Añadida la inspección Nginx al workflow CI; un cambio inseguro de IP/protocolo reenviado, TLS, proxy o health interno ahora bloquea ese job.
29. Suite completa tras incorporar pruebas unitarias de Nginx: 35/35 pasa; build Vercel, guard público, guard de Nginx y `git diff --check` pasan localmente.
30. Actualizado el informe comercial con fecha actual y arquitectura Node/PostgreSQL, distinguiendo verificación para Vercel y VPS e identificando expresamente la falta de despliegue remoto probado.
31. Actualizado el runbook y la plantilla contractual: revisión primaria es autorización Node, grants SQL y RLS del rol runtime; RLS de la política actual no implementa aislamiento por estudiante/cliente.
32. Añadidos tests de configuración Vercel para CSP global, cabeceras de seguridad y privacidad/no-indexación/CSP específica del portal; el test forma parte de `npm test`.
33. El reintento local de `npm audit --omit=dev --audit-level=high` no pudo consultar el registro npm por error DNS (`ENOTFOUND registry.npmjs.org`); los resultados 19–20 son históricos y se requiere un nuevo escaneo conectado antes de release.
34. Inventario de nombres versionados: solo aparece `.env.example` como plantilla; no se detectaron rutas de CA, llaves privadas, dumps ni `deploy/portal.env`. `.gitignore` excluye `.env`, CA y archivo de entorno de portal; sus valores de plantilla se revisaron sin mostrarlos.
35. Reconciliada la descripción de RLS: migraciones habilitan RLS y validan la política runtime permisiva; la autorización Node continúa siendo la barrera de filas por cuenta y estudiante.
36. La integración ahora exige que el endpoint público de readiness responda exactamente `{ok:true}`, sin exponer causas internas, roles, estado de migración ni metadatos de base.
37. Añadida configuración Dependabot semanal para npm y GitHub Actions; las dependencias quedan como PR revisables y las actualizaciones patch/minor de npm se agrupan.
38. Suite actual `npm test`: 39/39; build Vercel, guard de salida pública, guard Nginx, parseo JSON de configuración y `git diff --check` completados correctamente tras estas mejoras.
39. Revisado el alcance de rutas API y readiness: health/login son públicos de forma intencional; las demás rutas pasan por sesión, CSRF para escritura y control de rol/alcance. La salida mínima de health quedó fijada en integración, aún pendiente de ejecutar localmente con PostgreSQL sintético.
40. Reconciliada la sección de evidencia: los audits npm sin hallazgos son históricos; el reintento actual no pudo resolver DNS. Se mantiene una puerta explícita de reejecución en runner conectado antes del release.
41. Ampliado el login sintético de integración para afirmar token de sesión aleatorio opaco, `HttpOnly`, `SameSite=Strict`, `Path=/`, expiración de 8 h y ausencia de `Domain`; el test queda para CI PostgreSQL.
42. Añadidas aserciones para que las respuestas de cambio de contraseña y logout borren la cookie con `Max-Age=0`, preservando `HttpOnly`/`SameSite=Strict` y sin atributo `Domain`.
43. CI ahora audita todas las dependencias del lockfile con umbral moderado además del escaneo de producción de umbral alto; la release falla también por avisos moderados en dependencias de desarrollo.
44. Extraída y probada la configuración de cookie por entorno: producción usa `__Host-bhs_session` y `Secure`; desarrollo usa el nombre local y no simula TLS.
45. La integración también exige `Cache-Control: private, no-store` en readiness para evitar caché de estado operacional.
46. `npm test` tras las pruebas de cookie: 40/40 pasan en Node 26.13.1, incluidas las modificaciones de rol presentes en el checkout.
47. Corregida la advertencia de README: cabeceras y RLS están implementados en configuración/migraciones, pero el host efectivo no está probado y la policy RLS no sustituye el aislamiento por fila de Node.
48. La integración cubre rechazo del login desde un Origin externo antes de procesar credenciales.
49. La integración confirma que una escritura autenticada sin token CSRF también devuelve 403 (además del caso con token incorrecto).
50. Cierre del lote: `npm test` 40/40, build Vercel y chequeos de salida pública/Nginx pasan; integración DB y audit npm quedan explícitamente bloqueados por servicios/red no disponibles.
51. Se reintentó el audit completo en ejecución autorizada con acceso al registro: `npm audit --audit-level=moderate` reportó 0 vulnerabilidades (11-dic-2026); supersede el bloqueo temporal DNS del checkpoint 33.
52. Audit de producción actualizado en la misma ventana: `npm audit --omit=dev --audit-level=high` reportó 0 vulnerabilidades.
53. `docker info` confirmó que no existe daemon Docker local activo; no se inició ni se creó un volumen. Esta limitación queda en el registro de integración.
54. El workflow CI ahora construye el Dockerfile de producción y falla si la imagen deja de ejecutarse como usuario no root `node`.
55. `npm ls --all --depth=10` confirma un árbol consistente y fijado por lockfile: solo `pg` y dependencias transitivas; `pg-native` es opcional y no instalado.
56. Actualizada la evidencia comercial VPS para pedir build de imagen no-root en CI y dejar explícito que el workflow remoto aún no se observó.
57. Añadidas pruebas unitarias del Dockerfile, Compose y `.dockerignore` para impedir regresiones de usuario no-root, dependencias runtime, puerto loopback, filesystem/capacidades y exclusión de secretos.
58. El nuevo archivo `scripts/container-security-config.test.js` pasa 3/3 casos; detecta la configuración Compose real sin requerir daemon Docker.
59. Revisión final del lote: suite completa `npm test` pasa 43/43; build Vercel, guard público, guard Nginx, sintaxis de integración, parseo JSON y `git diff --check` pasan.
60. Evidencia operativa al día: audits completos y de producción reportan cero; imagen Docker aún no construida localmente por falta de daemon y workflow remoto no observado. No se modificaron servicios ni datos reales.
61. Configurado Dependabot semanal para el ecosistema Docker, además de npm y Actions, para que las actualizaciones de imagen lleguen como propuestas revisables. La documentación oficial de GitHub describe este flujo para Dockerfile.
62. Añadidos tests de seguridad de CI: permisos `contents: read`, rechazo de triggers privilegiados, acciones externas fijadas por SHA y presencia de ambos audits y build container.
63. El nuevo guard `scripts/ci-security-config.test.js` pasa 2/2 y detecta permisos de escritura o referencias de acción que no estén fijadas por SHA.
64. El contexto Docker ahora excluye Markdown y `scripts/` no requeridos en runtime; el servidor no los sirve, y la imagen tampoco los retiene innecesariamente.
65. Pruebas estáticas de guard CI y configuración Docker pasan 5/5 tras reducir el contexto de la imagen.
66. La integración HTTP ahora niega expresamente endpoints de código servidor, README/reportes internos, `.env.example`, scripts y `.gitignore` en el runtime Node.
67. El guard de artefacto Vercel ahora rechaza también el directorio `scripts/`; su prueba confirma que un script interno no puede filtrarse por inclusión accidental.
68. Guard público, test CI, test Docker y sintaxis de integración pasan 8/8 más `node --check` tras los cambios de exposición.
69. Suite vigente `npm test` pasa 45/45; build Vercel y chequeos públicos/Nginx pasan después del ajuste de `.dockerignore` y del guard de publicación.
70. Cierre del lote 61–70: Dependabot actualiza también Docker; se redujo material de imagen, CI está protegido por tests y el workflow exige build no-root y audits, aún sin observar ejecución remota.
71. El guard de CI valida también que Dependabot mantenga configurados los tres ecosistemas activos: npm, GitHub Actions y Docker.
72. Endurecido el log de acceso Nginx para registrar `$uri` sin query, Referer ni cuerpo; el guard de configuración y sus regresiones pasan 3/3.
73. Actualizado runbook operativo: IP/ruta/hora/estado siguen siendo datos de log y requieren control de acceso y retención institucional aprobada.
74. Escaneo local del diff histórico Git alcanzable encontró 0 coincidencias con marcadores PEM privados y patrones comunes de credenciales AWS, GitHub, Google, Stripe live y Slack; el escaneo no imprime valores.
75. El portal actualizado ahora retira service workers heredados del scope exacto `/portal/` y elimina solo cachés `bhs-portal-*`; antes podían quedar instalados desde el prototipo aunque ya no se registraran.
76. Tests del retiro de service worker pasan 2/2: solo afecta origen/scope exactos, preserva cachés ajenas y tolera CacheStorage no disponible; ambos scripts pasan `node --check`.
77. Integración HTTP requiere que el módulo de retiro esté publicado y bloquea `/portal/sw.js` heredado; la comprobación queda en el runner PostgreSQL sintético.
78. Suite completa pasa 48/48; build Vercel incluye el módulo de retirada y no copia `sw.js`; guards de salida y Nginx pasan.
79. Eliminada de Vercel la regla de headers para `/portal/sw.js`, ruta legacy no publicada; test de configuración afirma que no vuelva.
80. Lote 71–80 verificado: `npm test` 48/48, build y guards pasan; `dist` contiene el retiro del worker y no contiene `sw.js` legado.
81. La revisión del workflow encontró que PostgreSQL CI declara `POSTGRES_USER=bhs_admin`, pero su healthcheck consultaba con `bhs`; ese desajuste podía mantener el servicio no saludable y bloquear todas las etapas dependientes.
82. Corregido el healthcheck a `pg_isready -U bhs_admin -d bhs`, consistente con las credenciales y base declaradas para el servicio sintético.
83. El test de configuración de CI ahora afirma la coincidencia de usuario/base entre servicio y healthcheck, y rechaza expresamente la identidad anterior.
84. `npm test` pasa 49/49, incluido el nuevo control de coherencia del healthcheck; ninguna prueba falla ni queda omitida.
85. El test focal `scripts/ci-security-config.test.js` pasa y detecta el contrato esperado de identidad del servicio PostgreSQL.
86. `npm run build:vercel` pasa tras los cambios; los archivos publicados continúan pasando el guard de salida pública.
87. `node scripts/check-nginx-config.js` confirma que el ajuste exclusivo de CI no debilitó los controles del proxy.
88. `node --check` de los archivos JS revisados y el parseo JSON de `vercel.json` pasan.
89. `git diff --check` no reporta errores; Docker daemon no está disponible y no se ejecutaron contenedores ni integración PostgreSQL local.
90. Cierre del lote 81–90: healthcheck de CI corregido y protegido por regresión. El resultado del workflow remoto aún debe observarse en GitHub Actions.
91. Hallazgo: el guard de artefactos revisaba secretos/rutas privadas, pero no rechazaba archivos del prototipo obsoleto agregados dentro de `dist/portal/`.
92. Definida una allowlist de rutas públicas exacta para los archivos del portal Node activo; el guard rechaza archivos extra y subdirectorios nuevos dentro de `portal/`.
93. Añadida regresión que acepta el `portal/index.html` activo y falla al insertar `portal/portal.js` del prototipo localStorage.
94. Test focal de publicación pasa 4/4, incluyendo el rechazo de archivo legado/no autorizado.
95. `npm test` pasa 50/50 tras añadir el guard de portal; no hay fallos, omisiones ni pruebas canceladas.
96. `npm run build:vercel` reconstruye la salida con éxito.
97. `node scripts/check-public-output.js` acepta el build actual, cuyo contenido de portal coincide con la allowlist y excluye archivos heredados.
98. `node scripts/check-nginx-config.js` conserva las validaciones de proxy y TLS.
99. Sintaxis Node de ambos archivos del guard y `git diff --check` pasan; el cambio ajeno `PORTAL-BHS-PROGRESO.md` permanece sin incluir.
100. Cierre del lote 91–100: el CI/build ahora previene publicar por accidente el prototipo de autenticación local y service worker heredado dentro del portal activo.
101. Revisión de cobertura Nginx detectó que los tests verificaban proxy, TLS básico y health interno, pero no fijaban cuota de login, tamaño de cuerpo, timeouts y HSTS.
102. El guard ahora exige `server_tokens off`, HSTS de un año, límite de cuerpo de 16 KiB, timeouts de encabezado/cuerpo/respuesta y limitación de login por IP con respuesta 429.
103. Añadida regresión que elimina el limitador de login/HSTS/límite corporal y debilita el timeout; el guard debe rechazar cada debilitamiento.
104. La suite focal Nginx pasa 4/4, incluidos proxy confiable, logs sin query/Referer y nuevos límites de transporte.
105. La suite compartida completa pasa 53/53; incluye los controles de seguridad y las pruebas de preferencia de movimiento presentes en el árbol de trabajo.
106. `npm run build:vercel` completa y el guard de artefactos públicos acepta la salida.
107. El chequeo ejecutable Nginx acepta la plantilla endurecida; los controles están en CI vía `npm test`.
108. Ambos archivos JS de guard/prueba pasan `node --check` y `git diff --check`.
109. Se mantienen fuera de este lote los cambios paralelos a `PORTAL-BHS-PROGRESO.md` y `portal/live.js`; no se mezclan en el commit de seguridad.
110. Cierre del lote 101–110: el ejemplo Nginx y el test automático conservan protecciones contra ráfagas de login y solicitudes lentas/grandes, además de HSTS.
111. Revisión de recuperación encontró que el script PowerShell dependía del directorio actual y contexto Docker seleccionados por el operador; una variable o un contexto remoto podía apuntar comandos a otro stack.
112. El ensayo ahora rechaza `DOCKER_HOST`, `DOCKER_CONTEXT` y `COMPOSE_PROJECT_NAME`, e inspecciona el endpoint del contexto activo.
113. Solo admite sockets Docker locales `npipe:` o `unix://`; endpoints TCP/SSH/remotos o contextos con endpoint ausente se rechazan antes del dump.
114. Todas las operaciones Compose fijan archivo y nombre de proyecto derivados del checkout; una ruta relativa de respaldo se resuelve desde la raíz del repo.
115. `NODE-POSTGRES.md` documenta los nuevos límites de contexto, el alcance sintético y que los dumps siguen siendo sin cifrar.
116. El test de configuración de contenedor/recuperación pasa 4/4 y comprueba rechazo de overrides/contexto remoto y uso del Compose del repo.
117. Parser PowerShell acepta el script y la inspección de solo lectura del contexto local `desktop-linux` confirma endpoint `npipe:`.
118. Suite completa compartida pasa 55/55, sin fallos, cancelaciones ni omisiones.
119. Docker daemon sigue ausente; no se ejecutó el script, no se generó dump y no se creó ni restauró ninguna base.
120. Cierre del lote 111–120: se redujo riesgo de seleccionar por accidente otro proyecto/daemon al probar restauración; el ensayo continúa limitado a datos sintéticos locales y no cifra datos.
121. Revisión encontró que el código bloqueaba seed en producción y hacia bases remotas, pero no había regresiones automatizadas para esas dos puertas documentadas.
122. Añadido `server/setup-seed.test.js`: ejecutar `db:seed` con `NODE_ENV=production` debe fallar antes de conectar a PostgreSQL.
123. El test también prueba desarrollo contra un host PostgreSQL remoto con TLS sintético configurado; el seed debe rechazarlo antes de conectar.
124. Ambas pruebas comprueban ausencia de errores de conexión, así que una regresión que alcance red/base rompe la suite.
125. `npm test` incluye ahora el archivo de guardas de seed y no necesita modificar servicios ni datos de prueba persistentes.
126. Test focal pasa 2/2: producción denegada y destino remoto denegado.
127. Suite completa pasa 57/57 en Node 26.13.1, con los tests sintéticos de seed integrados.
128. `npm run build:vercel` y la inspección del artefacto público pasan después de añadir los tests.
129. `node --check`, parseo de `package.json` y `git diff --check` pasan.
130. Cierre del lote 121–130: las barreras existentes de seed quedan protegidas por CI; no se inicializó ni tocó base de datos.
131. Revisión de scripts comerciales encontró un project ref Supabase fijo junto con un pooler regional fijo, acoplando esta copia a un destino externo previo.
132. El script de migración ahora solicita el host regional del pooler y valida que sea un DNS terminado en `.pooler.supabase.com`.
133. Solicita una referencia de proyecto de formato exacto (20 caracteres alfanuméricos minúsculos); el repositorio ya no contiene el ID específico anterior.
134. Antes de pedir contraseñas o construir URLs de conexión, requiere teclear `MIGRAR <referencia exacta>`; cualquier respuesta distinta cancela.
135. Las URLs de `bhs_runtime` y `bhs_migrator` se generan con el host/ref ingresados; las credenciales continúan fuera de consola/repositorio.
136. `VERCEL.md` explica el nuevo flujo de confirmación y pide verificar el destino en el panel del proveedor.
137. Tests focales de destino migración pasan 2/2; búsqueda por el project ref anterior no encuentra coincidencias.
138. Parser PowerShell confirma sintaxis válida sin ejecutar la migración.
139. `npm test` pasa 59/59; build Vercel y guard público pasan, `git diff --check` sin errores.
140. Cierre del lote 131–140: no se contactó Supabase ni se ejecutaron migraciones; la selección accidental del proyecto fijado quedó eliminada del flujo interactivo.
141. Revisión de la función rewrite Vercel encontró validación de `__bhs_route` antes de importar backend, pero sin pruebas directas de esa barrera.
142. Añadido `api/router.test.js` con handler HTTP simulado; no crea servidor, no abre PostgreSQL ni invoca rutas válidas.
143. Casos negativos cubren metadato ausente y parámetro `__bhs_route` duplicado.
144. Casos adicionales cubren traversal `..`, `;` codificado y espacio codificado; todos deben fallar antes de importar backend.
145. La respuesta inválida fija `text/plain; charset=utf-8`, `Cache-Control: no-store` y `X-Content-Type-Options: nosniff`.
146. El handler devuelve 404 y texto genérico en los cinco casos; si se alcanza el import/backend el estado ya no satisface el test.
147. Prueba focal pasa 1/1; sintaxis Node de handler y test pasan.
148. `npm test` pasa 61/61 en el árbol compartido, sin fallos, cancelaciones ni omisiones.
149. Build Vercel, inspección pública y `git diff --check` pasan tras el cambio.
150. Cierre del lote 141–150: la puerta de entrada del rewrite queda protegida por regresión; no se contactó DB/proveedor ni se alteró infraestructura.
151. Revisión cruzada del código y Vercel halló una ruta de función obsoleta `api/[...path].js` en la documentación; no existe en el repositorio.
152. `vercel.json` confirma el rewrite `/api/:path*` hacia `/api/router?__bhs_route=:path*`.
153. `api/router.js` es la función activa: valida el metadato interno y delega a `handleRequest` en `server/index.js`.
154. Corregida `VERCEL.md` con el archivo y flujo actuales, sin atribuir un handler inexistente.
155. El test de rewrite Vercel pasa 1/1; verifica rutas inválidas antes del backend.
156. Suite vigente del árbol compartido sigue con 61/61, sin cambios de código adicionales.
157. Build Vercel y guard de salida pública pasan con la configuración/documentación actuales.
158. `git diff --check` pasa y la búsqueda ya no encuentra la ruta obsoleta `api/[...path].js`.
159. No se inspeccionó ni modificó el panel Vercel; este checkpoint solo valida archivos versionados.
160. Cierre del lote 151–160: la guía de despliegue coincide ahora con el rewrite y entrypoint implementados.
161. La revisión de `server/index.js` confirmó límites Node explícitos para encabezados, inactividad, duración total y keep-alive, pero sin test de regresión.
162. Añadida prueba automatizada que fija `maxHeaderSize=16 KiB` y `maxHeadersCount=100`.
163. La prueba exige `keepAliveTimeout=5 s` y `maxRequestsPerSocket=1000`.
164. La prueba exige socket `timeout=60 s`, `requestTimeout=120 s` y `headersTimeout=60 s`.
165. El test enfoca valores vigentes del proceso Node; la plantilla Nginx tiene límites independientes y también los verifica.
166. Prueba focal pasa 1/1; sintaxis Node y `package.json` válido.
167. `npm test` pasa 62/62 en Node 26.13.1 sin fallos, cancelaciones u omisiones.
168. `npm run build:vercel` y el guard de salida pública pasan; los límites solo afectan API Node.
169. `git diff --check` sin errores; no se abrió servidor ni se ejecutó solicitud de red.
170. Cierre del lote 161–170: límites HTTP anti abuso de Node quedan fijados por regresión, además de los límites proxy Nginx.
171. La configuración de headers de la alternativa Node estaba separada de los tests Vercel/Nginx y carecía de guard propio.
172. Añadido test que asegura que la política CSP portal/API se selecciona para `/portal/*` y `/api/*`.
173. Se fija CSP con `base-uri 'none'`, `form-action 'self'` y `frame-ancestors 'none'` para portal; el sitio también niega framing.
174. La regresión cubre `nosniff`, `X-Frame-Options: DENY` y Referrer-Policy.
175. La regresión exige COOP/CORP `same-origin` y `private, no-store` para portal/API.
176. También fija `X-Robots-Tag: noindex` en API, portal y 404.
177. Test focal pasa 1/1 y `node --check` del test pasa.
178. `npm test` pasa 63/63 en Node 26.13.1; no hay fallos, cancelaciones ni omisiones.
179. Build Vercel, guard público, parseo de package y `git diff --check` pasan.
180. Cierre del lote 171–180: las políticas de seguridad del servidor Node quedan protegidas junto con las rutas de Vercel y el proxy Nginx.
181. El guard Vercel verificaba CSP parcial, pero no probaba `require-trusted-types-for` ni la lista de Trusted Types.
182. Las pruebas ahora fijan Trusted Types `default` y `require-trusted-types-for 'script'` para la política global.
183. Se exige `script-src 'self'` y se rechaza `unsafe-inline` en fuentes de script globales.
184. La política portal también debe autorizar solo `connect-src 'self'`.
185. Se rechaza `unsafe-inline` en scripts del portal y se fijan Trusted Types en su CSP.
186. Se conservan las aserciones previas de cache privada, no indexación, `base-uri none` y `frame-ancestors none`.
187. Tests focales Vercel pasan 2/2; sintaxis y JSON de configuración pasan.
188. `npm test` pasa 63/63 en Node 26.13.1 sin fallos, cancelaciones ni omisiones.
189. Build Vercel, guard de salida y `git diff --check` pasan.
190. Cierre del lote 181–190: regresiones CSP detectan relajaciones de scripts y conexiones; no se consultó ni modificó configuración remota.
191. Hallazgo: el guard público rechazaba rutas/extensiones sensibles pero no buscaba material de credenciales insertado dentro de contenido web válido.
192. `check-public-output.js` analiza solo extensiones textuales publicables (HTML, JS, CSS, JSON, TXT, XML, SVG y webmanifest).
193. El detector busca marcadores de claves privadas PEM y URLs PostgreSQL con usuario/contraseña.
194. También busca formatos de alta confianza comunes de AWS, GitHub, Google API, Slack y Stripe live.
195. Los fallos reportan únicamente ruta del archivo y etiqueta de patrón; no incluyen el texto coincidente.
196. Añadido test que inserta una URL de conexión sintética y comprueba que se detecta sin filtrar su valor en el diagnóstico.
197. La suite focal de publicación pasa 7/7; sintaxis Node y `git diff --check` pasan.
198. Suite completa pasa 64/64 en Node 26.13.1; build Vercel y guard de salida pasan con todos los archivos actuales.
199. El escaneo es heurístico y no sustituye Gitleaks/DLP/corpus de secretos; no detecta credenciales arbitrarias sin patrones conocidos.
200. Cierre del lote 191–200: una credencial común incrustada en un asset textual ahora falla el build/CI sin aparecer en los logs.
201. El guard rechazaba symlinks antes de abrir archivos, pero la suite actual no ejercitaba esa rama.
202. Añadido test que crea en `dist/` un symlink temporal a un archivo fuera del directorio inspeccionado y espera rechazo sin seguirlo.
203. Node ejecutó la prueba; esta sesión de Windows devuelve `EPERM` al crear symlinks por la política de la sesión.
204. El test convierte únicamente `EPERM`/`EACCES`/`ENOTSUP` en skip con causa explícita; otros errores fallan la prueba.
205. No se cambiaron permisos ni se elevó la sesión para crear el enlace.
206. Suite focal de artefactos reporta 8 tests: 7 pasan y 1 queda omitido por esa restricción; cero fallos.
207. `npm test` reporta 65 tests, 64 pasan, 1 omitido, 0 fallos/cancelaciones.
208. Build Vercel y guard público pasan; el contenido del artefacto actual no contiene symlinks ni hallazgos de secretos conocidos.
209. `node --check` del test y `git diff --check` pasan.
210. Cierre del lote 201–210: la rama symlink queda probada donde el sistema operativo lo permite; su ejecución efectiva queda pendiente de CI/Linux por esta limitación Windows.
211. La cobertura del detector de secretos comunes se amplió para probar cada formato de alta confianza, no solo la URL PostgreSQL.
212. El test cubre marcador PEM de clave privada.
213. Cubre claves de acceso AWS y tokens GitHub.
214. Cubre claves API Google y tokens Slack.
215. Cubre secretos live de Stripe.
216. Para cada archivo de muestra afirma que el patrón correcto dispara el guard de salida.
217. Para todas las muestras afirma que el reporte nunca contiene el valor detectado.
218. Tests focales de artefactos reportan 9: ocho pasan y el test symlink queda omitido en Windows por `EPERM`; cero fallos.
219. Suite completa reporta 66: 65 pasan, uno omitido, cero fallos/cancelaciones.
220. Build Vercel y escaneo de `dist/` aceptan el contenido real; los valores usados son sintéticos y no se publican.

## Verificación ejecutada

- `npm test`: 66 pruebas en Node 26.13.1; 65 pasan, 1 se omite porque Windows niega crear symlinks y no hay fallos/cancelaciones. Incluye guardas del rewrite, límites y headers Node/Nginx, preferencia de movimiento del portal, retiro de service worker legado, allowlist/escaneo heurístico de secretos comunes en contenido público, guards de salida, CI, headers Vercel, Docker/Compose, seed seguro y selección del destino Supabase. El escaneo textual detecta patrones conocidos de alta confianza y no es DLP exhaustivo.
- `npm run build:vercel`: completado; inspección de `dist/` no encontró nombres de archivos `.env`, PEM, key, tar, bundle, SQL, MD, backup, ni directorios `server`, `certs`, `supabase` o respaldos.
- `node scripts/check-public-output.js`: salida pública aceptada por el nuevo chequeo que también ejecuta CI.
- `git check-ignore -v`: `.env`, CA, bundles y backup tar ignorados por Git.
- `git diff --check`: sin errores de whitespace al revisar los cambios.
- `vercel.json`: parsea como JSON.
- Audits npm del 11 de diciembre de 2026: `npm audit --audit-level=moderate` y `npm audit --omit=dev --audit-level=high` reportaron cero vulnerabilidades. El primer intento dio `ENOTFOUND`, pero la repetición autorizada tuvo éxito; repetir cerca de cada release porque el estado puede cambiar.
- No se ejecutó integración PostgreSQL: requiere una base loopback sintética inicializada. Docker no está disponible con daemon operativo en esta sesión y no se inicializó ni tocó ningún volumen. El CI define una base PostgreSQL sintética, pero su workflow remoto no se verificó aquí.
- La CI usa PostgreSQL 17 y tiene pruebas unitarias, integración, repetibilidad de migraciones, restauración sintética y `npm audit`; se corrigió y cubrió el healthcheck del servicio PostgreSQL. No se verificó aquí el resultado de un workflow remoto.
- Los nuevos controles HTTP de login, cookie, CSRF y readiness están codificados como integración, pero falta correrlos con PostgreSQL sintético local o CI observado.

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
