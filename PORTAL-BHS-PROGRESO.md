# Portal BHS · objetivo y progreso

Objetivo activo de este chat: completar una revisión y mejora integral del Portal BHS para una demostración con datos sintéticos; probar funciones y permisos por rol, experiencia móvil, accesibilidad, estados de interfaz, build y publicación Vercel. Conservar los cambios del usuario y no alterar secretos, configuración remota o datos existentes. Al completar el alcance del portal, continuar con mejoras cuidadosas de las animaciones del proyecto.

El portal activo usa Node.js y PostgreSQL. Las vistas `portal-ext-*` y referencias históricas a Supabase/localStorage no describen el sistema desplegado. Esta tarea no habilita datos escolares reales ni constituye auditoría o aprobación de producción.

## Matriz de permisos observada en el código

Basada en `server/security.js`, `server/index.js` y la navegación de `portal/live.js`; los recorridos de navegador pendientes se indican al final.

| Rol | Secciones de registros | Escritura | Administración y privacidad |
|---|---|---|---|
| admin | Notas, tareas, asistencia, comunicados, observaciones y pagos | Puede crear, editar y eliminar registros autorizados | Usuarios, estudiantes, asignaciones, auditoría y gestión de solicitudes de datos personales |
| coordinacion | Secciones académicas y pagos | Puede escribir secciones no financieras | Sin usuarios ni auditoría; puede radicar sus propias solicitudes de datos personales |
| docente | Secciones académicas, sin pagos | Notas, tareas, asistencia y observaciones | Sin usuarios ni auditoría; acceso limitado a perfiles asignados |
| acudiente | Secciones académicas y pagos | Solo lectura; la información se limita a estudiantes vinculados | Puede radicar y consultar sus solicitudes de datos personales |
| estudiante | Secciones académicas, sin pagos | Lectura de registros; puede enviar/actualizar sus respuestas de tareas | Solo su perfil; puede radicar y consultar solicitudes propias |
| tesoreria | Pagos | Pagos | Lista de estudiantes limitada a identificador y nombre; sin secciones académicas |

La API debe seguir siendo la autoridad de permisos. Los controles de navegación no sustituyen la autorización del servidor.
Coordinación y acudiente pueden consultar pagos; coordinación puede modificar solo módulos no financieros y acudiente es de lectura. Tesorería administra pagos; docentes y estudiantes no reciben ese módulo.

## Checkpoints de la primera tanda

1. [x] Confirmar la arquitectura activa y los documentos de despliegue/seguridad.
2. [x] Inventariar módulos, operaciones y funciones no implementadas.
3. [x] Derivar la matriz inicial de roles desde servidor y cliente.
4. [x] Ejecutar pruebas unitarias: 33/33 pasan.
5. [x] Ejecutar `npm run build:vercel` y `node scripts/check-public-output.js`: ambos pasan.
6. [x] Recorrer los 10 apartados del administrador en el sitio desplegado; inicio, registros, usuarios y auditoría cargan.
7. [x] Recorrer los apartados de Estudiante Demo Uno; nota, tarea, asistencia y comunicado ficticios visibles.
8. [x] Recorrer los apartados de Estudiante Demo Dos; no aparecen los registros privados del primer estudiante; sí aparece el comunicado global.
9. [x] Medir inicio en 320, 360, 390, 768, 1024 y 1440 px y los módulos admin a 390 px: no se encontró desbordamiento horizontal del documento.
10. [x] Acortar el texto introductorio del inicio y fijar altura táctil mínima de 44 px en las opciones móviles; pruebas y build vuelven a pasar.
11. [x] Ajustar el menú a dos columnas en pantallas de 360 px o menos; queda pendiente confirmar visualmente el texto de todas las opciones a 320 px.
12. [x] Corregir en la prueba de guard Nginx la sustitución del bloque de health para aceptar CRLF/LF; el test ahora demuestra que se detecta el acceso público no permitido.
13. [x] Añadir una prueba exhaustiva de la matriz `canWrite` para los seis roles y seis módulos; `npm test` pasa 36/36.
14. [x] Contrastar los módulos de `/api/me` con `visible()` y corregir el inventario: acudiente puede ver pagos de perfiles vinculados, solo en lectura.
15. [x] Centralizar módulos de lectura permitidos por rol en `readableModules()` y probar la matriz completa; `npm test` pasa 37/37 y build/inspección pública pasan.
16. [x] Inventariar la suite PostgreSQL de CI y detectar falta de recorridos de coordinación, tesorería y pagos.
17. [x] Ampliar la integración sintética para los seis roles, lectura/escritura visible, denegaciones financieras/académicas, alcance de perfiles y limpieza de registros; `node --check` pasa. Ejecución PostgreSQL queda para CI/base sintética aislada.
18. [x] Hacer que el escenario de integración derive IDs desde asignaciones consultadas y compruebe que docente y acudiente no ven perfiles fuera de sus vínculos.
19. [x] Validar la suite local ampliada: `npm test` pasa 39/39 y el archivo de integración pasa `node --check`.
20. [x] Repetir build Vercel, inspección del artefacto y `git diff --check`; segunda tanda de diez checkpoints lista para commit.
21. [x] Confirmar en el despliegue Vercel el menú de navegación a 320 px: dos columnas legibles, botones de 44 px o más y sin desbordamiento horizontal.
22. [x] Revisar `VERCEL.md`, `NODE-POSTGRES.md`, `README.md` y `SEGURIDAD.md` contra la implementación activa y el sitio publicado; se confirma Vercel Functions + PostgreSQL gestionado y certificado TLS del proveedor. Las referencias “Supabase” describen el backend Postgres o componentes históricos separados, no una API Supabase activa.
23. [x] Repetir pruebas unitarias tras cambios recientes del árbol: `npm test` pasa 40/40; build Vercel y comprobación de salida pública pasan.
24. [x] Revisar el workflow público de GitHub Actions del commit `cbf076c`: migración, seed y restauración PostgreSQL pasan; la integración falla en el caso de límite por IP porque los intentos previos del mismo proceso comparten el cupo loopback. Se añadió limpieza de la clave sintética de loopback antes de medir el límite; sintaxis y suite unitaria 40/40 pasan. Falta confirmar con CI.
25. [x] Recorrer los diez módulos de administrador ya cargados en Vercel a 320 px; ancho del documento 305 px para viewport 320, sin overflow de documento/controles ni controles visibles menores de 40 px en la inspección automatizada.
26. [x] Volver a Inicio y dejar el portal de administrador abierto; se abrió una pestaña nueva sin emulación y la sesión administrativa se restauró en el ancho nativo de 743 px.
27. [x] Confirmar en la integración CI que las verificaciones PostgreSQL previas al límite de IP (incluidos los roles y el aislamiento de datos) pasaron antes del único fallo reportado.
28. [x] Confirmar que los pasos CI de auditoría de dependencias y artefacto público se completaron antes de llegar a integración.
29. [x] Comprobar el foco de teclado en acciones del panel y su indicador visible; la navegación por teclado llega a las acciones del contenido.
30. [x] Cerrar la tercera tanda: `npm test` pasa 43/43; `node --check server/integration.test.js`, build Vercel, inspección de salida pública y `git diff --check` pasan. Las modificaciones del usuario quedan fuera del commit del registro.
31. [x] Publicar la tanda `65a90fd` y verificar GitHub Actions run #49: migración, seed, restauración de respaldo y la integración PostgreSQL con rate limit pasan (1m47s total).
32. [x] Confirmar que CI cubre las seis identidades sintéticas y valida los permisos API de roles; el run #49 completa todas las aserciones.
33. [x] Revisar en la sesión admin de Vercel la lista de cuentas demo: dos estudiantes, docente, acudiente, coordinación y tesorería aparecen con los roles esperados.
34. [x] Confirmar etiquetas accesibles en formularios de creación de tarea y usuario; abrir y cancelar ambos sin guardar datos.
35. [x] Revisar advertencias y errores de consola del portal cargado: no se registran mensajes de error o warning.
36. [x] Probar la búsqueda administrativa por rol: `tesoreria` devuelve la única cuenta sintética de Tesorería.
37. [x] Probar un término sin coincidencias: se muestra página 1 con cero usuarios y sin errores.
38. [x] Limpiar el filtro y regresar a Inicio; la sesión de administrador permanece activa y el contenido del dashboard vuelve a cargar.
39. [x] Confirmar que las búsquedas no cambiaron datos persistidos y que no se generaron acciones administrativas.
40. [x] Cerrar la cuarta tanda: `npm test` pasa 45/45; `node --check server/integration.test.js`, build Vercel, inspección de salida pública y `git diff --check` pasan.

## Checkpoints de la quinta tanda

41. [x] Validar el árbol local vigente en ese momento: `npm test` pasa 46/46, incluidas las pruebas nuevas del guard Nginx.
42. [x] Repetir build de Vercel, inspección de salida pública, guard Nginx y `git diff --check`; todos pasan.
43. [x] Verificar GitHub Actions run #50 para `589c507`: todos los pasos del workflow completan y el job backend queda en Success (1m31s).
44. [x] Abrir el log de integración del run #50: migración, restauración y suite PostgreSQL aislada pasan; el escenario de integración (sesiones, CSRF, privacidad de entregas y aislamiento entre usuarios) termina 1/1 sin fallos.
45. [x] Probar el control de movimiento de la interfaz desplegada: alterna pausa/reanudación, cambia su estado accesible y queda restaurado.
46. [x] Confirmar en el navegador que la preferencia del sistema no solicita movimiento reducido y revisar en el código activo la adaptación de CSS/WAAPI a `prefers-reduced-motion`.
47. [x] Abrir el formulario ficticio de tarea con viewport 320×800: ancho 257 px dentro del documento de 305 px, sin overflow; campos y acciones tienen al menos 48 px de alto.
48. [x] Verificar que el formulario expone etiquetas, selector de estudiante sintético y acciones en el árbol accesible; cancelar no guarda y regresar a Inicio.
49. [x] Restaurar el ancho natural del navegador (743 px) y dejar el panel en Inicio, con el control de movimiento en estado normal.
50. [x] Cerrar la quinta tanda sobre el árbol actual: `npm test` pasa 48/48; build Vercel, inspección pública, guard Nginx, sintaxis de integración y `git diff --check` pasan. Los cambios de usuario y sus nuevos tests quedan fuera del commit.

## Checkpoints de la sexta tanda

51. [x] Confirmar que el commit `08e4658` se subió a `main` y GitHub Actions run #52 completó en Success (1m40s), incluyendo `bf835d4` dentro del rango publicado.
52. [x] Medir contraste aproximado en 35 textos/controles visibles del dashboard Vercel: mínimo calculado 4.87:1, sin elementos muestreados debajo del umbral; no sustituye una auditoría visual/automática completa.
53. [x] Separar el control de movimiento en un módulo comprobable y darle un nombre accesible estable; `aria-pressed` refleja pausa, reanudación y preferencia del dispositivo.
54. [x] Añadir pruebas unitarias para el nombre estable del toggle, persistencia de preferencia y movimiento reducido del sistema; las dos nuevas pruebas pasan.
55. [x] Ejecutar la suite completa actualizada: `npm test` pasa 54/54.
56. [x] Validar sintaxis de `portal/live.js` y `git diff --check`; pasan.
57. [x] Ejecutar build Vercel y comprobación de salida pública; pasan.
58. [x] Detectar que el primer build omitió `motion-preference.js`; añadir el módulo a la copia del build, la allowlist de salida y una prueba que compara imports locales de `live.js` con ambos listados.
59. [x] Repetir build y pruebas: 54/54; `dist/portal/motion-preference.js` existe y la verificación pública lo acepta.
60. [x] Cerrar la sexta tanda con el commit de esta mejora; el commit y su CI se registrarán en los checkpoints siguientes.

## Pendiente

- Completar recorridos de docente, acudiente, coordinación y tesorería en la interfaz de navegador con sus propias cuentas. CI prueba permisos API y aislamiento de los seis roles; no se reutilizaron ni modificaron contraseñas para intentar inicios de sesión que previamente fallaron.
- Ampliar el recorrido visual de formularios, CSV, confirmación de lectura, asignaciones y privacidad. La integración PostgreSQL sintética de CI cubre escrituras, entregas, lectura, cambios de usuario/asignación, pagos y privacidad con limpieza; no se escribió ni borró información del despliegue Vercel.
- La integración local no se ejecutó: `.env` no tiene autorización `BHS_ALLOW_INTEGRATION_MUTATIONS=1` ni `MIGRATION_DATABASE_URL` distinta; Docker no está disponible. No se debe apuntar la suite mutante a producción.
- Completar la revisión exhaustiva con lector de pantalla, contraste de cada estado, consola/errores de red, diálogos, recuperación de errores, teclado virtual, orientación y ampliación de texto.
- Completar inspección visual de las seis interfaces de rol en varios tamaños. El panel admin y los módulos sintéticos se han recorrido; faltan sesiones gráficas independientes de otros roles.
- Ejecutar la integración mutante local solo con una base sintética aislada y guardas de entorno adecuadas; CI ya la ejecuta en contenedores desechables.
- Extender la revisión de animaciones a flujos de carga, error, avisos, diálogos y cambio de módulo, incluyendo una prueba automatizada de movimiento reducido.
- Extender la revisión de animaciones a flujos de carga, error, avisos, diálogos y cambio de módulo, y probar con un navegador que exponga `prefers-reduced-motion` activado.
- Al incluir la nueva prueba de Nginx, la suite pasó a 35 tests; el primero falló porque el test no sustituía un bloque CRLF. Tras corregirlo, `npm test` pasó 35/35 y build/chequeo de salida volvieron a pasar.

## Notas de integridad del repositorio

Al iniciar había modificaciones locales en documentación/configuración y scripts de CI. Se dejaron intactas y no se incluyeron en los cambios propios. Antes de cada commit, revisar `git status` y agregar únicamente las rutas creadas o modificadas por esta ronda.

## Checkpoints de la séptima tanda

61. [x] Confirmar GitHub Actions run #53 para `8174c16`: estado Success, job backend completo en 1m38s.
62. [x] Confirmar que Vercel sirve el control con nombre accesible estable “Animaciones del portal” y `aria-pressed` en el panel activo.
63. [x] Probar en Vercel pausa y reanudación; los estados visuales cambian, el nombre accesible permanece y el control vuelve al estado normal.
64. [x] Confirmar el aviso de campus demo y el contenido rotulado como ficticio en la sesión administrativa.
65. [x] Recorrer desde la UI admin Tareas, Asistencia, Comunicados, Observaciones, Pagos, Usuarios, Auditoría, Datos personales e Inicio; todos muestran el encabezado de módulo y las lecturas reportan carga normal cuando corresponde.
66. [x] Consultar la consola durante el recorrido; no aparecieron errores ni advertencias.
67. [x] Revisar movimiento del portal activo: la revelación de bloques ocurre una sola vez por nodo, escalona como máximo cinco elementos, respeta `prefers-reduced-motion` y cancela Web Animations al pausar.
68. [x] Confirmar reglas CSS para movimiento reducido y pausa global, incluyendo scroll suave desactivado.
69. [x] Reconfirmar límites de verificación por rol: el job PostgreSQL sintético cubre roles e aislamiento; no se dispone de sesiones gráficas separadas de docente, acudiente, coordinación o tesorería para una nueva prueba manual.
70. [x] Cerrar la séptima tanda con los hallazgos anotados; CI del commit anterior y la sesión Vercel coinciden con el artefacto vigente.

## Checkpoints de la octava tanda

71. [x] Revisar el commit local `67670cf`: las nuevas pruebas del seed usan solo una contraseña sintética de test y fallan antes de intentar conexiones a destinos no permitidos.
72. [x] Ejecutar la suite después de integrar esa prueba: 57/57 pasan.
73. [x] Publicar `67670cf` para que CI verifique el cambio de aislamiento del seed junto con el resto de `main`.
74. [x] Confirmar GitHub Actions run #54 para `90ce534`: Success, backend completa en 1m30s.
75. [x] Recargar el portal desplegado en Vercel: Inicio abre con la cuenta demo, el control accesible está presente y no hay errores de consola; no se tocaron datos.
76. [x] Encontrar una segunda copia del controlador de movimiento sin referencias en páginas activas; las páginas usan el bloque incluido en `live.js`.
77. [x] Limitar las ondas de puntero a una por botón para que pulsaciones rápidas no apilen animaciones activas.
78. [x] Retirar del repositorio y del bundle la copia JS de movimiento sin referencias; añadir regresión para impedir su publicación accidental.
79. [x] Ejecutar la suite final del árbol compartido, que incluye los tests locales de ruta añadidos por el usuario: 61/61 pasan; los cambios locales ajenos no se incluyeron en esta edición.
80. [x] Repetir build Vercel, comprobación de salida pública, sintaxis y `git diff --check`; todo pasa y `dist/portal/live-motion.js` ya no se produce.

## Checkpoints de la novena tanda

81. [x] Revisar el estado del repositorio y preservar los commits y cambios concurrentes del usuario; los cambios de seguridad revisados se mantuvieron en sus commits separados.
82. [x] Ejecutar la suite completa en el árbol compartido: 65 pasan, 1 queda omitida por su condición de entorno y no hay fallos.
83. [x] Verificar sintaxis de los scripts de salida pública y CSP, además de `git diff --check`; pasan.
84. [x] Generar la salida Vercel con `npm run build:vercel`; el build termina correctamente.
85. [x] Revisar el artefacto con el escáner de rutas y secretos; no encuentra contenido privado ni credenciales.
86. [x] Revisar CSP con Trusted Types y el código servido del portal activo; no se encontraron sinks de HTML dinámico en la aplicación Node del portal.
87. [x] Publicar a `main` los commits `cf48dbc` y `0cf3f4d` después de validarlos localmente.
88. [x] Confirmar GitHub Actions run #59 para `0cf3f4d`: Success, backend completo en 1m35s.
89. [x] Recargar el portal de Vercel: sesión de demo, Inicio y contenido ficticio se renderizan; el endpoint público `/api/health` responde `{"ok":true}`.
90. [x] Cerrar esta tanda de verificación. Siguen pendientes las sesiones gráficas independientes de cuatro roles, la auditoría exhaustiva de accesibilidad/estados y las pruebas visuales con preferencias de movimiento reducido.

## Checkpoints de la décima tanda

91. [x] Revisar los usuarios documentados para el seed: los seis roles y sus asignaciones usan cuentas `@demo.invalid` y registros sintéticos.
92. [x] Verificar solo metadatos de configuración local: PostgreSQL está en loopback, pero faltan origen local de prueba, rol migrador separado y autorización de mutación; no se imprimieron credenciales.
93. [x] Consultar readiness local de forma segura: PostgreSQL no responde en el tiempo límite, así que no se ejecutaron pruebas que mutan base ni inicio de sesión local.
94. [x] Inspeccionar la sesión Vercel ya abierta: Inicio está rotulado como demo y el navegador informa `prefers-reduced-motion` desactivado.
95. [x] Consultar la consola del portal: no hay errores ni advertencias en la sesión observada.
96. [x] Revisar el controlador de movimiento activo: omite WAAPI en movimiento reducido/pausa y cancela las animaciones activas cuando cambia la preferencia o la clase manual.
97. [x] Confirmar reglas CSS de movimiento reducido y pausa manual para animaciones, transiciones y scroll.
98. [x] Añadir regresión que protege las reglas CSS y la cancelación de WAAPI frente a preferencias del sistema y la pausa manual.
99. [x] Ejecutar la prueba focal (3/3) y la suite completa (66 pasan, 1 omitida por entorno, 0 fallos).
100. [x] Repetir build Vercel, escáner de salida pública y `git diff --check`; todo pasa. La prueba solo protege el comportamiento existente, sin cambiar movimiento ni datos del portal.

## Checkpoints de la undécima tanda

101. [x] Revisar por separado los tres controladores de movimiento del sitio público para que respeten `prefers-reduced-motion` y la pausa manual.
102. [x] Añadir una regresión que verifica las reglas globales CSS de movimiento reducido y pausa.
103. [x] Comprobar que las transiciones de página se desactivan con movimiento reducido.
104. [x] Comprobar que los efectos de scroll se habilitan solo cuando el usuario permite movimiento.
105. [x] Proteger el wrapper WAAPI para que no cree animaciones cuando el sistema o el usuario piden pausa.
106. [x] Verificar que el botón de pausa de la galería sincroniza cambios en la preferencia del sistema y en la pausa global.
107. [x] Ejecutar la prueba focal nueva; pasa 1/1.
108. [x] Ejecutar `npm test`: 68 tests, 67 pasan, uno omitido por limitación de enlaces simbólicos de Windows, cero fallos.
109. [x] Ejecutar `npm run build:vercel` y `node scripts/check-public-output.js`; build correcto y sin rutas privadas ni tipos de archivos sensibles.
110. [x] Ejecutar `git diff --check`; pasa. Esta tanda añade cobertura de regresión, sin cambiar datos ni secretos.

## Checkpoints de la duodécima tanda

111. [x] Confirmar la brecha del controlador extendido: dos animaciones WAAPI directas no atravesaban la guarda de movimiento.
112. [x] Centralizar las animaciones de apertura/cierre del menú móvil mediante el wrapper respetuoso de movimiento.
113. [x] Mantener operativo el menú móvil cuando el sistema solicita movimiento reducido o se pausa manualmente.
114. [x] Centralizar el confeti decorativo en la misma guarda y retirar sus nodos al concluir o cancelar el efecto.
115. [x] Al activar pausa o movimiento reducido, concluir efectos finitos activos y limpiar desplazamientos decorativos y avisos flotantes.
116. [x] Pausar animaciones cuando el documento queda oculto y reanudar solo las que el controlador pausó por visibilidad.
117. [x] Ampliar la regresión para cubrir pausa, reanudación por visibilidad, menú móvil y ausencia de llamadas WAAPI fuera del wrapper.
118. [x] Ejecutar sintaxis JS y prueba focal; pasan.
119. [x] Ejecutar suite completa: 68 pruebas, 67 aprobadas, 1 omitida por enlaces simbólicos no permitidos en esta sesión Windows, cero fallos.
120. [x] Repetir build Vercel, escáner de salida pública y `git diff --check`; pasan. No se cambió el portal desplegado, datos ni secretos. La prueba visual remota sigue pendiente por sesión vencida.

## Checkpoints de la decimotercera tanda

121. [x] Publicar `af6fbe2` a `main` después de validar el código y las regresiones localmente.
122. [x] Confirmar GitHub Actions run #63 para `af6fbe2`: Success; backend concluye en 1m37s.
123. [x] Confirmar que el paso de pruebas unitarias del workflow #63 concluyó correctamente.
124. [x] Confirmar build e inspección del artefacto público en CI #63.
125. [x] Confirmar chequeo de la plantilla de proxy Nginx en CI #63.
126. [x] Confirmar compilación de contenedor de producción no-root en CI #63.
127. [x] Confirmar auditoría de dependencias de producción en CI #63.
128. [x] Confirmar auditoría de dependencias fijadas en lockfile en CI #63.
129. [x] Confirmar migración, repetibilidad, backup/restauración e integración con PostgreSQL sintético aislado en CI #63.
130. [x] Consultar por HTTP el JS público de Vercel: responde 200 y contiene pausa/reanudación por visibilidad y fallback funcional del menú móvil; confirma que `af6fbe2` ya está desplegado. El panel de Deployments no mostró filas accesibles en esta sesión.

## Checkpoints de la decimocuarta tanda

131. [x] Inventariar las animaciones infinitas restantes del sitio para localizar movimiento sin señal funcional.
132. [x] Confirmar que el nivel seleccionado ya se distingue con sombra estática en `site.css`.
133. [x] Eliminar el halo infinito alrededor del nivel activo y sus keyframes duplicados.
134. [x] Limpiar reglas de excepciones reduced-motion y pausa que solo aplicaban al halo eliminado.
135. [x] Añadir regresión para impedir que regrese el pulso y conservar el indicador estático seleccionado.
136. [x] Ejecutar la prueba focal de movimiento; pasa 1/1.
137. [x] Ejecutar `npm test`: 68 pruebas, 67 aprobadas, 1 omitida por enlaces simbólicos no permitidos en la sesión Windows, cero fallos.
138. [x] Ejecutar build Vercel; termina correctamente.
139. [x] Ejecutar escáner de salida pública y revisión de sintaxis JS; pasan.
140. [x] Ejecutar `git diff --check`; pasa. La reducción es solo visual y no afecta selección de nivel, datos ni navegación.

## Checkpoints de la decimoquinta tanda

141. [x] Detectar que el botón de WhatsApp tenía un `setInterval` cada 25 segundos que seguía activo durante pausas manuales.
142. [x] Retirar el saludo automático periódico y el código de temporizador; queda la respuesta de hover/foco al usuario.
143. [x] Retirar el anillo de pulso que se activaba al cargar el botón de WhatsApp.
144. [x] Conservar estilos de color y realce por interacción directa del botón en escritorio y móvil.
145. [x] Añadir regresiones que impiden reintroducir `setInterval`, `mx-wave` o `wa-ring`.
146. [x] Actualizar el inventario de animaciones para marcar como retirados el pulso del nivel y el saludo periódico.
147. [x] Ejecutar sintaxis JS y prueba focal; pasan.
148. [x] Ejecutar `npm test`: 68 pruebas, 67 aprobadas, 1 omitida por enlaces simbólicos no permitidos en la sesión Windows, cero fallos.
149. [x] Repetir build Vercel y escáner de salida pública; pasan.
150. [x] Ejecutar `git diff --check`; pasa después de conservar el formato mixto original de `site.css` y cambiar solo su línea objetivo.

## Checkpoints de la decimosexta tanda

151. [x] Confirmar GitHub Actions run #66 para `4f5af14`: Success.
152. [x] Comprobar que `/portal/app.html` en Vercel responde HTTP 200 y entrega encabezados HTTP.
153. [x] Revisar la lista de publicación de Vercel: incluye las carpetas `css` y `js` que contienen los efectos públicos.
154. [x] Construir `dist` e inspeccionar que las hojas CSS y el JS de movimiento estén presentes.
155. [x] Verificar en el artefacto que ya no aparecen `wa-ring`, `mx-wave` ni `setInterval`, y que se conserva la pausa por visibilidad.
156. [x] Medir el login publicado a 320 px: documento sin desbordamiento horizontal y controles táctiles de al menos 42 px.
157. [x] Comprobar foco en el campo de correo a 320 px: queda visible el realce de foco; se detecta tamaño de texto de 14,88 px.
158. [x] Medir el login a 360 px: sin desbordamiento; contenedor de 345 px y campo de 301 px.
159. [x] Medir el login a 390 px: sin desbordamiento; contenedor de 375 px y campo de 331 px.
160. [x] Fijar los campos de login en 16 px hasta 600 px y añadir regresión para evitar zoom móvil; `npm test` pasa 68/69, una prueba omitida por los enlaces simbólicos de Windows, cero fallos. Build Vercel, escáner público, sintaxis y `git diff --check` pasan.
