# Seguridad · Beverly Hills School y Portal BHS

> **Estado de venta:** la implementación activa del portal es una API Node.js con PostgreSQL, sesiones del servidor y cookies protegidas. El código incluye defensas útiles, pero no demuestra una instalación productiva, operación segura, certificación ni pentest. No cargar datos reales hasta cerrar las puertas de `LISTA-SALIDA-COMERCIAL.md`, el anexo de tratamiento, el runbook, MFA obligatorio para cuentas privilegiadas, pruebas de aislamiento y una revisión independiente.

La implementación activa se describe en `NODE-POSTGRES.md`. Las secciones históricas sobre localStorage y Supabase que siguen debajo corresponden a un prototipo anterior y no son evidencia de controles del backend activo. Para el estado confirmado, ver `CHECKPOINTS-SEGURIDAD.md` y las pruebas del repositorio.

> El código conserva archivos de un prototipo localStorage/Supabase. La ruta comercial actualmente documentada usa Node/PostgreSQL. No mezclar ambos modelos al desplegar ni asumir que las políticas RLS históricas se aplican al rol runtime de Node.

## Hallazgos principales (corregidos)

| Gravedad | Hallazgo | Corrección |
|---|---|---|
| Crítica | **XSS almacenado** en comunicados: un título o mensaje con `<img onerror=…>` se ejecutaba en el navegador de todas las familias. | Todo se escapa, más un sanitizador global y una CSP que bloquea scripts en línea. |
| Crítica | **Claves en texto plano** en `localStorage` (`bhs_creds`). | Hash PBKDF2-SHA256 con sal; las claves viejas se migran solas. |
| Alta | XSS en historial, usuarios, Mi cuenta, búsquedas y notificaciones. | Escapado de cada dato mostrado. |
| Alta | Cambiar la clave no pedía la clave actual. | Ahora la exige. |
| Alta | Sesión falsificable (`bhs_sess` = documento) y sin vencimiento. | Sesión con identificador aleatorio, caducidad de 8 h y validación al abrir el portal. |
| Alta | Base de datos con RLS en 5 tablas y 1 sola política. | RLS en las 16 tablas, permisos por columna, triggers y pruebas. |
| Media | Exportaciones CSV con **inyección de fórmulas** (`=HYPERLINK(...)`). | Celdas neutralizadas y entre comillas. |
| Media | Adjuntos sin validar (SVG con código, ejecutables renombrados, sin límite en soportes). | Lista blanca, 5 MB, firma real del archivo. |
| Media | Sin cabeceras de seguridad ni CSP. | CSP, HSTS, X-Frame-Options, Permissions-Policy y más. |
| Media | Google Fonts enviaba la IP de cada visitante a Google. | Tipografías alojadas en el sitio. |
| Media | El despliegue publicaría copias de respaldo y el esquema SQL. | `.vercelignore` y redirecciones. |

## Las 105 mejoras

### Portal · claves y acceso
1. Claves protegidas con PBKDF2-SHA256 (210.000 iteraciones) y sal aleatoria de 16 bytes por usuario.
2. Migración automática de las claves viejas guardadas en texto plano.
3. Comparación de hashes en tiempo constante.
4. Normalización Unicode (NFKC) de la clave antes del hash.
5. Mínimo de 8 caracteres (antes 6).
6. Máximo de 64 caracteres.
7. Exige letras y números.
8. No puede contener el documento.
9. No puede contener el nombre.
10. Lista de claves comunes bloqueadas (12345678, colegio123, beverly1…).
11. Bloquea secuencias (1234, abcd) y repeticiones (aaaa).
12. Sin espacios al inicio ni al final.
13. Cambiar la clave exige la clave actual.
14. La clave nueva debe ser distinta de la actual.
15. Indicador de fortaleza con tres requisitos visibles.
16. Los campos de clave se vacían después de cada intento.
17. El documento se valida (4 a 12 dígitos) antes de procesarlo.
18. Freno por dispositivo: tras 3 fallos, espera creciente de hasta 60 segundos.
19. El bloqueo por documento (5 intentos, 15 minutos) se revisa antes de verificar la clave.
20. Tiempo de respuesta parejo: no revela si un documento existe.
21. El botón "Entrar" se desactiva mientras se verifica (evita envíos dobles).
22. Código de verificación de correo limitado a 5 intentos.
23. "Recuperar clave" valida el formato del documento.

### Portal · sesiones
24. Sesión con identificador aleatorio de 128 bits y caducidad absoluta de 8 horas.
25. La sesión se valida al abrir el portal: una sesión falsificada vuelve al login.
26. Revisión de la sesión cada minuto y al volver a la pestaña.
27. "Mantener la sesión iniciada" baja de 30 a 14 días y lleva identificador aleatorio.
28. Una sesión recordada vencida o alterada se descarta.
29. "Salir" borra todos los datos de sesión.
30. Salir en una pestaña cierra el portal en las demás.
31. El cierre por inactividad queda en la auditoría y el login muestra "Tu sesión se cerró por seguridad".
32. "Cerrar sesión en otros dispositivos" avisa también a las demás pestañas.

### Portal · XSS (inyección de código en la página)
33. Comunicados: título, mensaje, categoría, fecha e identificador escapados.
34. "Último comunicado" del inicio escapado.
35. Historial de auditoría escapado.
36. Tabla de usuarios (nombre, rol, correo, WhatsApp) escapada.
37. Mi cuenta: correo y WhatsApp escapados.
38. Datos de recuperación del primer ingreso escapados.
39. Búsquedas de tareas y comunicados escapadas.
40. Tareas y observador escapados.
41. Notificaciones escapadas.
42. Sanitizador global: todo `innerHTML`, `outerHTML` e `insertAdjacentHTML` pasa por un filtro que quita `<script>`, `<iframe>`, atributos `on…` y enlaces `javascript:`.
43. Política Trusted Types por defecto (Chrome y Edge).
44. `document.write` deshabilitado.
45. Escape ampliado (también `` ` `` y `=`).

### Portal · validación y filtrado de datos
46. Límite de longitud automático en todos los campos.
47. Se eliminan caracteres de control e invisibles (como los que invierten el texto) al escribir.
48. Comunicados: largo mínimo y máximo, categoría de una lista cerrada y solo administración puede publicar.
49. Correo validado con una regla estricta (máximo 254 caracteres).
50. Justificaciones: fecha válida, no futura, de máximo 90 días atrás, y motivo de una lista cerrada.
51. Referencia de pago filtrada (solo letras, números y guiones).
52. Comentario de entrega limitado a 200 caracteres y limpio.
53. Sin autocorrección ni mayúsculas automáticas en documento, correo y claves.
54. Los códigos de verificación usan `one-time-code`.

### Portal · archivos adjuntos
55. Solo PDF, JPG, PNG, WEBP o DOCX.
56. Máximo 5 MB en todos los adjuntos.
57. Se revisa la firma real del archivo (un .exe renombrado a .pdf se rechaza).
58. El tipo MIME debe coincidir con la extensión.
59. Se bloquean dobles extensiones peligrosas (`foto.html.png`).
60. Ya no se aceptan SVG (pueden llevar código) ni .doc (macros).
61. El nombre del archivo se limpia antes de guardarse o mostrarse.

### Portal · exportaciones
62. CSV sin inyección de fórmulas (`=`, `+`, `-`, `@` al inicio se neutralizan).
63. Todas las celdas van entre comillas y escapadas.

### Portal · almacenamiento local
64. Lectura de datos sin contaminación de prototipos (`__proto__`).
65. Escritura tolerante a errores (almacenamiento lleno o modo privado).
66. Identificadores de comunicados aleatorios, no adivinables.
67. La lista local de comunicados se limita a 200.

### Portal · navegador
68. Política de seguridad de contenido (CSP) estricta: solo scripts del propio sitio.
69. Los scripts en línea pasaron a archivos (`theme-init.js`, `boot-login.js`, `boot-app.js`).
70. Anti-clickjacking: el portal no se puede mostrar dentro de otro sitio.
71. El portal no se indexa en buscadores (`noindex, noarchive`).
72. Se bloquean los enlaces `javascript:` y `data:`.
73. Toda pestaña nueva se abre con `noopener noreferrer`.
74. Aviso en la consola contra estafas de "pega este código".
75. Aviso visible si el portal se abre sin conexión segura.
76. El service worker solo guarda archivos estáticos del propio sitio con respuesta 200, nunca datos ni respuestas de API.
77. El service worker solo se registra en conexión segura.
78. Publicar comunicados y restablecer claves verifican el rol en el código.

### Sitio público
79. CSP en las 22 páginas públicas.
80. Tipografías alojadas en el sitio: ninguna conexión a Google Fonts.
81. Política de referencia estricta (no se filtra la URL completa a otros sitios).
82. `site-security.js`: anti-clickjacking, enlaces seguros y formularios que solo envían al propio sitio.
83. Página de privacidad ampliada: cookies, almacenamiento local, seguridad del portal y derechos de la Ley 1581 de 2012.

### Servidor (Vercel)
84. HSTS de 2 años (siempre HTTPS).
85. `X-Content-Type-Options: nosniff`.
86. `Permissions-Policy`: cámara, micrófono, ubicación, pagos y sensores bloqueados.
87. `Cross-Origin-Opener-Policy` y `Cross-Origin-Resource-Policy` en `same-origin`.
88. `X-Permitted-Cross-Domain-Policies`, `X-DNS-Prefetch-Control` y `Origin-Agent-Cluster`.
89. `upgrade-insecure-requests`.
90. Caché: el portal nunca queda en cachés compartidas; `sw.js` se revalida siempre; las fuentes se guardan un año.
91. `.vercelignore`: no se publican copias de respaldo, el esquema SQL, la documentación interna ni archivos `.env`.
92. Redirecciones de rutas sensibles por si se suben por error.
93. `robots.txt` excluye el portal y las carpetas internas.
94. `/.well-known/security.txt` para reportar vulnerabilidades (RFC 9116).
95. `.gitignore` ampliado.

### Base de datos (Supabase)
96. RLS en las 16 tablas, con políticas por rol (antes: 5 tablas y 1 política).
97. Los anónimos no tienen acceso; en `perfiles` cada quien solo puede editar sus datos de contacto (nadie se sube de rol).
98. Funciones auxiliares SECURITY DEFINER en un esquema privado, con `search_path` vacío.
99. Sin SQL dinámico. La búsqueda de estudiantes usa parámetros, escapa comodines y respeta RLS: la inyección SQL no es posible.
100. Restricciones CHECK de formato, longitud y caracteres invisibles en la propia base.
101. Triggers: el autor real queda sellado, solo tesorería aprueba pagos, la familia solo marca "enterado" en el observador y un correo cambiado deja de estar verificado.
102. Auditoría automática e inmutable, sin datos de contacto.
103. Almacenamiento privado: 5 MB, tipos permitidos, una carpeta por usuario y sin reemplazar ni borrar archivos.
104. Tabla y función de límite de intentos de ingreso (documento guardado como hash), lista para la Edge Function de login.
105. Pruebas automáticas de seguridad: `supabase/tests/rls_pruebas.sql` (33 comprobaciones; todas pasan).


## Segunda ronda: 57 mejoras más (106 a 162)

### Portal · sesión y cuenta
106. El portal se bloquea tras 15 minutos sin uso, también con "Mantener la sesión iniciada"; se desbloquea con la clave.
107. Tres intentos fallidos al desbloquear cierran la sesión.
108. Las acciones sensibles (ver el WhatsApp completo, exportar CSV, restablecer claves, editar contactos de otros, cerrar otras sesiones) piden la clave otra vez; la confirmación dura 5 minutos.
109. Al cambiar de app o de pestaña, el contenido se difumina (no queda visible en la vista de apps recientes).
110. Con el portal bloqueado no funcionan los atajos de teclado.
111. Historial de los últimos 10 ingresos con navegador y sistema.
112. Al entrar se muestra el ingreso anterior (ayuda a notar accesos que no hiciste).
113. Un ingreso desde un dispositivo o navegador nuevo queda en la auditoría.
114. Claves filtradas: al crear o cambiar la clave se consulta Have I Been Pwned de forma anónima (solo viajan 5 caracteres del hash).
115. Trampa para bots (campo oculto) en el formulario de ingreso.
116. El login muestra la dirección del sitio para reconocer páginas falsas.
117. Cambiar la clave renueva el identificador de la sesión.
118. Cambiar la clave cierra las demás pestañas y vence las sesiones recordadas de otros dispositivos.
119. La sesión queda atada al navegador: copiada a otro navegador no sirve.
120. La sesión recordada también queda atada al navegador.
121. "Salir" borra todo el almacenamiento de sesión y la insignia del ícono.
122. Los datos guardados en el navegador se validan al abrir (comunicados, auditoría, solicitudes, claves, contactos); lo alterado se descarta.
123. Ningún dato local puede pasar de 400 KB.
124. "Recuperar clave": máximo 3 solicitudes por hora en cada dispositivo.
125. Marca de agua al imprimir (últimos dígitos del documento y fecha).
126. Las búsquedas y la edición de datos de otras personas no quedan en el autocompletar del navegador.
127. En la tabla de usuarios los correos se ven enmascarados.
128. Más eventos en la auditoría: confirmaciones de identidad, bloqueos, desbloqueos y cambios de notificaciones.
129. `window.open` solo abre direcciones http(s) y sin acceso de vuelta a la página (portal y sitio).
130. `Range.createContextualFragment` también pasa por el sanitizador.
131. Si otra página abrió el sitio o el portal, se corta el vínculo `window.opener`.
132. Soltar un archivo fuera de la casilla de adjuntos no lo abre encima del portal.
133. Corregido: entrar con la sesión recordada desde el login ya no la borraba de forma silenciosa.

### Portal · notificaciones
134. El permiso de notificaciones se pide solo tras un clic, nunca al cargar.
135. Por defecto el aviso no muestra detalles en la pantalla bloqueada.
136. Al tocar un aviso solo se abren páginas del portal (un enlace externo se reemplaza).
137. El texto de los avisos push se limpia y se recorta en el service worker.
138. El número de la insignia del ícono se valida (entero de 0 a 999).

### Base de datos (Supabase)
139. Tabla `push_suscripciones` con RLS: cada quien ve y borra solo las suyas.
140. Solo se aceptan servicios push conocidos (Google, Mozilla, Apple, Microsoft): evita SSRF.
141. Las claves de cada suscripción se validan con su formato exacto.
142. Máximo 5 dispositivos con notificaciones por persona.
143. Bitácora de envíos (`envios_avisos`) accesible solo para el servidor.
144. Los comunicados no pueden guardar etiquetas HTML.
145. Máximo 20 comunicados por hora por autor.
146. Máximo 10 solicitudes por día por persona.
147. `registrar_intento`: la IP se guarda como hash y los registros se borran a los 30 días.
148. `pgcrypto` en el esquema `extensions` (recomendación de Supabase).
149. 7 pruebas automáticas nuevas: ahora son 40 y todas pasan.

### Función de envío de avisos (`supabase/functions/enviar-aviso`)
150. Verifica la sesión (JWT) y el rol de quien envía; tesorería solo puede avisar de pagos.
151. CORS cerrado al dominio del portal y límite de tamaño de la petición.
152. Ritmo máximo: 1 envío por minuto y 30 por hora por autor.
153. Respeta el silencio nocturno y la privacidad de cada dispositivo, y borra las suscripciones vencidas.

### Sitio público
154. Sanitizador de HTML y Trusted Types también en el sitio público.
155. CSP más estricta en sitio y portal: `script-src-attr 'none'` y `style-src-elem 'self'`.
156. Redirección automática a HTTPS.
157. El correo del colegio ya no aparece en el HTML (lo arma el navegador): los robots recolectores no lo encuentran.
158. Las imágenes de la galería externa se piden sin enviar la dirección de la página (`no-referrer`).

### Cabeceras (Vercel)
159. `X-XSS-Protection: 0` (recomendación actual: confiar en la CSP).
160. `Permissions-Policy` ampliada (MIDI, sensores, detección de inactividad, realidad virtual…).
161. `Cross-Origin-Embedder-Policy: require-corp` en el portal (aislamiento entre orígenes).
162. La CSP del portal permite conectarse solo a Supabase y al servicio de claves filtradas.

## Cookies

El sitio y el portal **no usan cookies**: no hay analítica, publicidad ni botones sociales incrustados, y las fuentes ya no vienen de Google. Por eso no hace falta un aviso de cookies. Lo que sí se guarda en el navegador está explicado en `privacidad.html`. Cuando se conecte Supabase, su sesión se guarda en `localStorage` (no en cookies); si algún día se usan cookies de sesión, deben ir con `Secure; HttpOnly; SameSite=Lax`.

## Pendientes antes de producción
- Conectar Supabase: aplicar `supabase/schema.sql` y correr `supabase/tests/rls_pruebas.sql` en una base de pruebas.
- Crear la Edge Function de ingreso (usa `privado.puede_intentar`) y activar CAPTCHA, protección de claves filtradas y límites de tasa en Supabase Auth.
- Quitar el recuadro "Modo demostración" del login (muestra claves de prueba).
- La clave inicial es el primer nombre (decisión del colegio): es fácil de adivinar. Conviene una clave inicial aleatoria entregada en físico, o que venza en 7 días.
- La `service_role key` nunca debe estar en el navegador ni en el repositorio.
- Después de desplegar, revisar las cabeceras en securityheaders.com y el reporte de Supabase Advisors.
- Notificaciones reales: seguir `NOTIFICACIONES.md` (claves VAPID, secretos y despliegue de `enviar-aviso`).
