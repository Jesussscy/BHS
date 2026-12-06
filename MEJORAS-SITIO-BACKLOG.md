# Objetivo continuo: mejorar el sitio BHS

## Alcance activo de esta sesión

Preparar el backend y el Portal para una demo técnica controlada en el colegio. Priorizar arranque reproducible de Node/PostgreSQL, integridad del seed sintético, autenticación/autorización por roles, aislamiento entre cuentas, readiness y pruebas locales. Mantener los datos sintéticos; no habilitar uso escolar con datos reales como parte de la demo. Las tareas puramente visuales quedan en pausa mientras este sea el alcance solicitado.

## Propósito

Mejorar Beverly Hills School y Portal BHS por rondas pequeñas, revisables y verificables. Priorizar comprensión visual, navegación intuitiva, accesibilidad, móvil, rendimiento y confianza. No añadir métricas institucionales sin fuente; no presentar textos de muestra como oficiales; no usar movimiento decorativo cuando perjudique lectura o rendimiento.

El trabajo ocurre durante sesiones activas de Codex. No hay ejecución desatendida o garantía de 24 horas de trabajo en segundo plano. Al retomar, revisar este backlog, el estado de Git y los cambios recientes; continuar por el siguiente elemento priorizado.

## Criterios de aceptación por mejora

- Resuelve una necesidad reconocible del visitante, estudiante, acudiente o personal escolar.
- Conserva la identidad BHS y funciona con teclado, lector de pantalla, móvil y movimiento reducido.
- Los gráficos incluyen etiquetas y alternativa textual; color y animación nunca son la única forma de comunicar información.
- No inventa estadísticas, ubicaciones, permisos, procesos o promesas comerciales.
- El contenido se entiende sin animaciones y con zoom; los controles tienen foco visible y tamaño táctil adecuado.
- Se revisan los archivos afectados, enlaces/rutas y validaciones apropiadas; se registran límites o dependencias externas.

## Backlog priorizado

### P0 · Experiencia visual y accesible

- [x] Recorrido educativo visual por etapas enlazado a las páginas de preescolar, primaria y bachillerato.
- [x] Índice esquemático accesible de sedes agrupado por municipio y enlazado a sus fichas; incluye alternativa de directorio con direcciones y búsquedas externas de Maps. No representa distancia ni ubicación exacta.
- [ ] Mapa geográfico con coordenadas oficiales verificadas; no dibujar pines ni distancias con las consultas textuales actuales.
- [x] Tarjetas de niveles con navegación directa a páginas de preescolar, primaria y bachillerato.
- [ ] Accesibilidad WCAG 2.2 AA: foco, contraste, teclado, encabezados, landmarks, diálogo, navegación móvil y movimiento reducido.
- [ ] Revisar si animaciones repetidas distraen; ofrecer pausa visible y persistente donde sea útil.
- [x] Estados de carga, error y vacío unificados en las vistas Node principales, calificaciones, bitácora y administración; los errores y estados dinámicos se anuncian a tecnologías de asistencia. Las acciones mantienen mensajes concretos de guardado.

### P1 · Encontrabilidad y comprensión

- [x] Búsqueda local con índice temático de páginas de académica, admisiones, sedes, ayuda y Portal; filtros por tema y nivel. El índice de títulos/palabras clave es curado en código y no busca dentro del texto completo.
- [x] Índice visual de admisiones: pasos, qué confirmar y llamada a contacto sin fechas o condiciones inventadas. La portada presenta tres pasos y enlaza a `admisiones.html`, que ofrece contacto por WhatsApp y aclara límites del recorrido; pendiente revisión visual en navegador.
- [x] Migas de pan, página actual y enlaces relacionados en subpáginas institucionales; añadidos progresivamente por `institutional-current-page.js`.
- [ ] Directorio por sede con teléfono, horario, dirección y ruta; publicar solo datos confirmados. Ya incluye teléfonos, direcciones, WhatsApp y enlaces de búsqueda/ruta a Maps; la portada indica confirmar horarios y visitas por WhatsApp. Falta mostrar horarios oficiales con una fuente verificada, confirmar vigencia de direcciones/contactos y validar visualmente las rutas.
- [ ] FAQ con preguntas frecuentes reales y fuentes institucionales. La portada ya tiene cinco preguntas con `<details>` nativo, acciones enlazadas y funciona sin JavaScript; falta validar que preguntas y respuestas representen consultas reales y fuentes vigentes.
- [ ] Mejorar jerarquía de información, textos breves y llamadas a acción consistentes.

### P2 · Rendimiento y calidad

- [ ] Revisar imágenes, tamaños responsivos, formatos y carga diferida sin degradar el hero. La portada ofrece variantes responsive 180/360 px para sus logos principales; las dos variantes WebP del hero coinciden con sus anchos `srcset` (614 y 1100 px; 11.9 y 19.5 KB). La revisión de proporciones confirmó 46 imágenes locales HTML en 25 páginas con `width`/`height` acordes a sus archivos; la revisión visual de activos detectó y corrigió varias etiquetas de muestra que describían actividades no presentes; aún faltan auditar todas las fuentes dinámicas y medir solicitudes/rendimiento en navegador.
- [ ] Medir Core Web Vitals y errores de consola en móvil y escritorio.
- [ ] Revisar CSS duplicado/cascadas y dividir estilos por componentes antes de refactorizar.
- [ ] Validar enlaces internos, títulos, descripciones, canonical, sitemap y páginas 404.
- [ ] Revisar impresión, navegación por teclado y lectores de pantalla.
- [ ] Añadir pruebas automatizadas de rutas, accesibilidad básica y comportamiento crítico.

### P3 · Portal BHS

- [ ] Recuperar progresivamente la identidad visual del portal anterior dentro del frontend Node.
- [x] Dashboard inicial con datos reales permitidos por el servidor: próximas fechas de tareas, última calificación reciente válida, asistencia resumida y comunicados; estados vacíos, fallos y reintentos por módulo. Notas, asistencia y comunicados usan hasta 200 registros recientes; las tareas consultan las próximas fechas futuras.
- [x] Gráficos académicos legibles, con escala explicada, tabla equivalente y sin presentar datos ficticios como reales. Las barras se calculan con notas consultadas al servidor, se limitan a escala 0–5 y tienen valores textuales y tabla de detalle.
- [x] Filtros por estudiante, materia y periodo respetando permisos del servidor. La API verifica acceso al perfil y limita la consulta en SQL; la lista de perfiles también se filtra por rol/asignación.
- [ ] Exportación accesible de boletín y asistencia con controles de privacidad. Asistencia CSV implementada sobre los registros visibles (hasta 200), con aviso de privacidad, anuncio de descarga y escape de fórmulas; falta boletín oficial e integración verificada.
- [ ] Revisar alta de usuarios, asignaciones, recuperación de acceso y flujo administrativo integral.
- [ ] Prueba de integración real con PostgreSQL y test de aislamiento entre cuentas/roles.

## Registro de rondas

### Ronda inicial

- Añadida ruta visual de preescolar → primaria → bachillerato en portada.
- Falta inspección visual real en navegador y ajuste con evidencia.

### Ronda actual


1. Convertir la ruta de etapas en enlaces directos y agregar acceso al directorio de sedes.
2. Revisar puntos de quiebre, foco y lectura táctil en CSS.
3. No dibujar ubicaciones en mapa hasta tener coordenadas confirmadas.
4. Pendiente: inspección visual real. El navegador rechazó la URL local file: por política; no se intentó rodear esa restricción.
5. Corregido el selector de niveles: ← recorre hacia atrás y → hacia adelante, con ciclo entre el primer y último nivel; Home/End conservan el salto a extremos.
6. Añadido enlace «Saltar al contenido» con foco visible y destino #contenido en las 16 páginas internas de Académica, Admisiones y Nosotros.
7. Marcada la ruta exacta en el menú interno de las 16 páginas: aria-current="page" cuando no hay fragmento y aria-current="location" para la sección anclada, evitando dos estados activos a la vez.
8. Portal Node: el módulo activo del menú ahora se indica visualmente y con aria-pressed; se añadieron estados iniciales/vacíos y reintento cuando falla la carga.
9. Portal Node: primera gráfica de notas con filtros por estudiante, materia y periodo, escala 0–5, tabla equivalente y aviso de alcance; el servidor ya permite servir grades-view.js y se descartan respuestas de módulos que ya no están seleccionados. Pendiente probar con PostgreSQL sintético y revisar renderizado.
10. El seed demo ahora genera notas sintéticas explícitas para los tres estudiantes, tres materias y cuatro periodos, y la guía documenta su falta de validez académica. Pendiente ejecutar en DB vacía de prueba.
11. Añadidas marcas visuales 0, 2,5 y 5 al eje de cada gráfico; los valores y la tabla siguen siendo la alternativa textual.
12. Verificación de entorno: Docker no conecta con su daemon y no hay PostgreSQL en 127.0.0.1:5432 ni Portal Node en 127.0.0.1:3000; por eso el seed y el renderizado real continúan pendientes.
13. Portada: los fondos de estrellas usan alt vacío (son decorativos) y carga diferida; el logo del pie y del menú móvil también se difiere. Se conserva eager/fetchpriority alto para el logo superior y el hero.
14. Auditoría de assets: el hero ya sirve variantes WebP 768/1440 y la galería social WebP 480/960 con lazy-load/srcset. Solo se encontró el logo PNG cuadrado de 900×900 (≈489 KB); assets/placeholder/logo.svg es explícitamente de muestra y no debe sustituirlo. Optimización del logo queda pendiente de una variante fiel.
15. Añadida búsqueda temática accesible a la portada con filtros de tema/nivel; las páginas de demostración se etiquetan y todos los destinos del índice se comprobaron contra archivos/IDs existentes.
16. La revisión del buscador detectó y corrigió el ancla #contacto que usaban menús y pie sin destino; ahora lleva a la columna de contacto.
17. Los 22 enlaces «Saltar al contenido» enfocan el `<main>` con `tabindex="-1"`; las páginas internas muestran foco visible. Verificación estática: 22/22 destinos están presentes y enfocables.
18. Menú móvil: el ciclo de foco incluye controles enfocables adicionales, recupera el foco si intenta salir del diálogo modal y maneja el caso sin elementos disponibles. `node --check js/main.js` pasó; falta revisión interactiva en navegador.
19. Rendimiento de imágenes: eliminada la asignación JavaScript genérica de 480×600; todos los `<img>` HTML declaran dimensiones. Hero WebP medido en 614×768 y 1100×1375; corregidos los descriptores `srcset`. El JS conserva `decoding="async"`. Auditoría estática: 0 imágenes sin dimensiones.
20. Portal: límites del formulario alineados con el backend (correo 254, contraseña 128, nombre 120, grado 40, sede 80 y texto largo 4000); los fallos de conexión y respuestas no JSON muestran mensajes de recuperación legibles.
21. Portal: los formularios de contraseña dinámica declaran autocomplete current-password/new-password según el campo, facilitando gestores de contraseñas sin alterar la validación.
22. Portal: el alta de estudiante solo ofrece cuentas estudiantiles activas y aún sin vínculo, consultando asignaciones antes de crear para evitar rechazos previsibles del servidor.
23. Backend del portal: las notas, periodos y valores COP ahora rechazan tipos JSON no numéricos (por ejemplo booleanos), manteniendo compatibles los números y cadenas numéricas de formularios.
24. Bitácora del portal: el endpoint sigue limitado al rol admin y ahora devuelve columnas explícitas de acción, entidad, fecha y nombre del actor; evita exponer automáticamente futuras columnas de la tabla.
25. Servidor Node: los escapes porcentuales inválidos en rutas estáticas responden 400 «Ruta inválida» en vez de confundirse con una falla del servicio.
26. Gráfica de notas: el lector de datos históricos aplica el mismo criterio numérico que el backend y omite metadatos con tipos incorrectos, como booleanos, en vez de mostrarlos como calificaciones.
27. Tabla móvil de calificaciones: la región con desplazamiento horizontal ahora es enfocable, tiene nombre accesible y mantiene la tabla semántica; se conserva el ancho mínimo en móvil para leer sus columnas.
28. Acceso Portal BHS: el formulario usa POST explícito y acción de login para impedir que credenciales acaben en la URL; el backend acepta el fallback urlencoded solo para login, redirige al panel si funciona y devuelve una página HTML genérica y segura ante error cuando no hay JavaScript.
29. Seguridad de acceso: purga periódica de intentos de login vencidos y nuevo índice por expiración para evitar acumulación indefinida; limpieza oportunista como máximo cada 60 segundos por proceso.
30. Portal: la región de contenido comunica `aria-busy` al cargar el panel y cada módulo; el estado se retira en éxito, error y cuenta sin módulos, incluyendo reintentos.
31. Auditoría del portal: vista administrativa en español con acción, actor y fecha legible, estado vacío, carga accesible, error recuperable y reintento; deja de imprimir nombres crudos de columnas.
32. Sesiones Portal BHS: cookie revocada en logout, cambio de contraseña y detección de sesión inválida/expirada; el borrado reutiliza Path, SameSite, HttpOnly y Secure de producción.
33. Cabeceras del servidor: cámara, micrófono y geolocalización quedan deshabilitados; HSTS se envía solo bajo NODE_ENV=production. Revisión de métodos confirma que mutaciones requieren origen válido y token CSRF de sesión.
34. Gráfica BHS: materias y periodos disponibles se recalculan según el estudiante y la materia seleccionados; filtros dependientes se desactivan hasta elegir estudiante y no ofrecen combinaciones sin calificaciones.
35. Gráfica de notas: se carga un máximo de 200 calificaciones recientes por estudiante seleccionado; al llegar al límite se advierte que pueden faltar notas anteriores.
36. Integridad de notas: la API acepta studentId solo tras comprobar el acceso de la cuenta; la consulta filtra por esa persona antes de aplicar LIMIT 200. El gráfico carga al seleccionar estudiante y descarta respuestas tardías si se abandona la vista.
37. Gráfica de notas: estudiante, materia y periodo quedan guardados mientras el usuario abre y guarda el formulario de registro; al volver, se rehidratan los filtros que siguen disponibles y se limpian los que ya no aplican.

### Próxima ronda

1. Revisar visualmente admisiones, directorio de sedes y gráfica en móvil/escritorio cuando el navegador local esté disponible.
2. Confirmar manualmente que las búsquedas de Google Maps presenten resultados razonables para Concepción, Country y Turbaco antes de afirmar que conducen a las sedes.

### Ronda 38

- Los cinco teléfonos del directorio de portada, el teléfono del pie y los teléfonos de la página interna de sedes ahora son enlaces `tel:`; en móviles permiten iniciar una llamada.
- Se conserva el botón de copiar del directorio, que sigue tomando el texto del enlace telefónico adyacente. Los enlaces usan el foco visible general del sitio.
- Verificación estática: 6 enlaces `tel:` en portada (5 directorio y 1 pie) y 5 en la página interna; cero números no coincidentes y los 5 botones de copiar conservan el enlace telefónico como texto adyacente. `git diff --check` limpio en los archivos de esta ronda. No se pudo validar una llamada real ni revisar visualmente en navegador.
- Pendiente: capturar el directorio en móvil/escritorio, validar que los enlaces externos de mapas abran destinos correctos y medir contraste de foco/enlaces.

### Ronda 39

- Revisión estática de la gráfica del Portal: conserva filtros por estudiante/materia/periodo, escala visible 0–5, valor y cantidad por materia, alternativa en tabla, estados de carga/error y aviso del límite. No se encontró un defecto de código que justificara cambiar el cálculo; el renderizado en móvil/escritorio sigue sin evidencia visual.
- Medición WCAG de contraste de los enlaces de sedes: texto por sede sobre blanco 10.14:1–16.77:1; WhatsApp verde sobre su fondo claro 7.23:1; foco morado sobre blanco 16.14:1. Superan 4.5:1 en las combinaciones medidas. Es una comprobación de colores declarados, no inspección de todos los estados renderizados.
- Las dos rutas de Crespo son búsquedas de Google Maps con las direcciones visibles; los tres enlaces cortos de Concepción, Country y Turbaco no fueron accesibles al verificador web. Se conservan sin sustituirlos por búsquedas que pudieran apuntar a otra ubicación.
- Próximo paso: inspección visual real del directorio y la gráfica en escritorio y móvil; validar esos tres enlaces desde un navegador que pueda resolverlos.

### Ronda 40

- La materia admite hasta 80 caracteres en los formularios. La etiqueta del promedio ahora tiene `min-width: 0` y `overflow-wrap: anywhere`, para evitar que una materia larga sin espacios desborde horizontalmente la fila del gráfico en móviles o con zoom.
- Verificación estática: el límite de 80 caracteres está en `portal/academic-fields.js` y `server/validation.js`; el estilo de ajuste existe en `portal/live.css`. No se pudo inspeccionar el resultado renderizado porque el entorno impide abrir sockets locales.
- Pendiente: validar visualmente a 320 px, escritorio y zoom; revisar la navegación a enlaces de mapas desde navegador.

### Ronda 41

- Añadido el botón «Limpiar búsqueda y filtros»: solo aparece cuando hay una consulta/filtro activo, limpia todos los controles, restaura el estado inicial y devuelve el foco al campo de búsqueda.
- Revisión estática previa: los 22 destinos del índice de búsqueda corresponden a archivos o anclas existentes. Pendiente validar interacción y foco con lector de pantalla/navegador.

### Ronda 42

- La página principal de admisiones ahora aclara que la secuencia es orientativa, no inicia una inscripción ni garantiza cupo, y que disponibilidad, requisitos, fechas y condiciones deben confirmarse con el colegio.
- Se añadió una nota visible de alto contraste y ancho de lectura limitado; la hoja de estilos ya adapta el encabezado y contenido a móvil.
- Revisión estática de los enlaces locales de criterios, trámites y útiles: 0 destinos faltantes. Pendiente comprobar el aspecto renderizado y el flujo real de WhatsApp en navegador.

### Ronda 43

- Retirada del menú móvil la sección «Áreas de aprendizaje», que solo contenía un `<summary>` sin enlaces y no era generada por JavaScript. El contenido académico utilizable ya está disponible bajo «Académica».
- Eliminados los estilos de esa sección vacía; no se retiraron páginas o destinos reales.
- Verificación estática posterior: quedan 25 enlaces en el menú móvil y todos sus destinos locales corresponden a archivos o IDs existentes; no quedan referencias a `caj-areas`.
- Pendiente confirmar en navegador la altura, orden visual y navegación por teclado del menú después del cambio.

### Ronda 44

- Los resultados del buscador siguen actualizándose al escribir, pero el anuncio en `role="status"` ahora espera 400 ms de pausa para evitar repetir el conteo en cada tecla.
- Envío del formulario, cambios de filtros, limpieza e inicio comunican el estado inmediatamente; se cancela cualquier anuncio de escritura pendiente cuando llega una acción inmediata.
- Revisión estática: cada rama de estado del render actualiza el anuncio y la limpieza sigue devolviendo el foco al campo. Falta validar anuncios con lector de pantalla real.

### Ronda 45

- El tema «Académica» del buscador ahora incluye también las páginas de preescolar, primaria y bachillerato. Antes las excluía, por lo que combinar «Académica» con un nivel daba cero coincidencias aun cuando existía una página válida.
- El filtro «Niveles» permanece disponible para quien quiera limitarse únicamente a esos tres resultados.
- Revisión estática de lógica: ambos filtros se intersectan sobre las mismas etiquetas de nivel. Falta probar las combinaciones en navegador.

### Ronda 46

- En la sección de cifras, el contador «2027» estaba asociado a una meta de reconocimiento, mezclando un año aspiracional con cantidades de sedes/niveles/idiomas. Se reemplazó por «6 valores institucionales», cantidad que coincide con las seis tarjetas visibles en la misma portada.
- La sección conserva ahora cuatro contadores de cantidades y no presenta el año objetivo como si fuera un dato estadístico.
- Verificación estática: seis tarjetas de valores institucionales y contador actualizado a seis. Pendiente validar el conteo animado en navegador.

### Ronda 47

- Los cinco enlaces «Cómo llegar» y cinco contactos de WhatsApp del directorio de sedes tienen ahora nombres accesibles únicos con la sede y, en Crespo, el nivel correspondiente. Los textos visibles y destinos no cambiaron.
- Verificación estática: 10 enlaces de acción en sedes; 10 con `aria-label` contextual. Falta revisión con lector de pantalla y navegación real.

### Ronda 48

- Corregida una confirmación engañosa del botón «Copiar»: la animación «✓ Copiado» ahora solo se activa tras éxito real de Clipboard API o del fallback `execCommand`; si falla, no afirma que copió.
- La confirmación accesible del estado y la señal visual comparten el mismo resultado. Las confirmaciones rápidas repetidas también cancelan su temporizador anterior para no restaurar el texto antes de tiempo.
- Revisión estática: `motion-extra.js` escucha el evento `phonecopied`, que solo se emite en ramas de copia exitosa de `sedes.js`. Falta verificar permiso de portapapeles en navegador real.

### Ronda 49

- Medido el color real del foco global (`#C8281E`): contraste 5.56:1 sobre blanco y 4.88:1–5.12:1 sobre los fondos claros de las tarjetas de sedes. No hace falta cambiar el contorno.
- Corregidos comentarios de la paleta raíz: `--vino` y `--vino-d` son morados, `--oro` contiene un rojo y su nombre se marca como heredado, y `--noche` describe el fondo oscuro del pie. No se alteraron valores de color.
- Verificación estática de CSS; no sustituye inspección visual del foco ni prueba de teclado en navegador.

### Ronda 50

- Auditoría sintáctica de enlaces externos de la portada: 25 URLs `http/https`, todas con esquema y host válidos; 12 enlaces `target="_blank"` y los 12 declaran `rel="noopener"`.
- Esta validación no confirma que los tres enlaces cortos de Google Maps apunten a las sedes correctas; siguen pendientes de comprobación en navegador.

### Ronda 51

- El anuncio de estado de la gráfica ahora comunica estudiante, materia y periodo junto al conteo de notas; si no hay coincidencias, anuncia también el contexto de los filtros. Esto ayuda a confirmar qué datos alimentan el promedio después de cambiar un selector.
- El encabezado visible reutiliza el nombre ya resuelto del estudiante. No se cambiaron consulta, acceso a datos ni cálculo de promedios.
- Revisión estática: el mensaje usa los valores aplicados después de normalizar los filtros dependientes. Falta validar el anuncio con lector de pantalla y datos reales del Portal.

### Ronda 52

- El aviso del límite de notas ya no aparece automáticamente cuando existen exactamente 200 registros. La consulta autorizada y filtrada por estudiante puede obtener una fila adicional como prueba; el gráfico descarta esa fila y conserva el máximo visible de 200.
- El aviso se muestra solo cuando esa fila 201 confirma que hay más registros y explica que el resumen puede no representarlos todos.
- Revisión estática: el parámetro `studentId` continúa validándose y autorizándose antes de llamar `visible`; `LIMIT` es parametrizado, la consulta filtrada alcanza como máximo 201 filas y el render usa `slice(0, 200)`. Falta comprobarlo con PostgreSQL de prueba.

### Ronda 53

- Revisión de todos los puntos de llamada a `visible()`: solo la ruta GET de notas con `studentId` puede pedir 201 filas, tras validar el identificador y autorizar acceso; las demás rutas usan 200.
- El aviso del módulo ahora describe con precisión que el resumen visible usa hasta 200 notas recientes del estudiante seleccionado, sin afirmar que la consulta de detección recupere solo 200.
- Verificación estática únicamente. Sigue pendiente una prueba de integración con PostgreSQL autorizado para los escenarios de 200 y 201+ notas.

### Ronda 54

- El estado vacío de los módulos del Portal ahora identifica la sección: «No hay registros de tareas/asistencia/comunicados/etc. para mostrar», en lugar del mensaje genérico «Sin registros».
- Se conserva «Crear registro» para los roles que sí tienen permiso; no se afirma que la cuenta carezca de datos fuera de su alcance.
- Revisión estática: el mensaje deriva del nombre local del módulo; los errores de carga ya ofrecen reintento. Falta validar con datos reales y lector de pantalla.

### Ronda 55

- Auditoría, usuarios, asignaciones y creación de estudiante ahora descartan respuestas de red tardías cuando el administrador ya cambió de sección; errores de carga en las vistas de administración ofrecen reintento y estado vacío concreto.
- Los formularios de edición de usuarios y registros evitan volver a dibujar la sección previa si la petición termina después de navegar a otra vista. El acceso a «Crear estudiante» queda en la lista de usuarios, incluso después de volver de un formulario.
- Revisión estática de los tokens de vista compartidos y sus guardas. No se ejecutó suite de pruebas ni se pudo validar con navegador o PostgreSQL; las consultas y cambios de datos requieren esas verificaciones en una instancia de prueba.

### Ronda 56

- El gráfico de notas recibe ahora la vigencia de su pantalla: si se cambia de sección mientras carga el estudiante, descarta tanto el resultado como el error/reintento de esa consulta.
- Los errores de botones y formularios solo actualizan el estado si el control que inició la acción aún pertenece a la interfaz; acciones de registros también comprueban que el módulo siga vigente antes de refrescar o anunciar resultados.
- Verificación estática de las firmas y guardas, sintaxis JavaScript y espacios del diff. En esta ronda todavía no se cancelaba la red; esa mejora se implementó en la ronda 57. No se probaron interacciones en navegador.

### Ronda 57

- Se añadió cancelación real con `AbortController` para consultas GET al cambiar de vista; una consulta nueva de notas también cancela la petición del estudiante anterior. Las escrituras POST/PUT/DELETE no reciben la señal de vista y pueden terminar normalmente aunque el usuario navegue.
- La carga inicial comprueba que su vista siga activa después de obtener identidad y estudiantes, y un rechazo por cancelación no se presenta como error genérico si otra carga reemplazó la inicial.
- Verificación estática de la propagación de señales, manejo de `AbortError`, sintaxis de los módulos afectados y limpieza de diff. No se midió cancelación en navegador ni servidor; falta prueba integrada para asegurar compatibilidad con todos los navegadores objetivo y middleware de red.

### Ronda 58

- La carga inicial del Portal ahora descarta la respuesta de `/me` o `/students` si ya fue reemplazada por otra inicialización; su manejador de error solo dibuja el fallo cuando esa carga sigue vigente.
- Las cancelaciones conservan `AbortError` en vez de traducirlo a “problema de conexión”, permitiendo que cada vista trate el aborto como navegación normal. Revisado que las lecturas de gestión comparten la señal de vista y que la carga del gráfico además enlaza su controlador local con la señal de vista; las mutaciones no heredan esa señal.
- Comprobación estática: sintaxis de los módulos y `git diff --check`. No se verificó el comportamiento en navegador ni se ejecutó una prueba de integración.

### Ronda 59

- El envío común de formularios ahora valida antes de enviar y bloquea reentradas mientras una petición está en curso, incluso si se disparan dos eventos submit muy seguidos.
- El formulario expone `aria-busy` durante el guardado y el botón indica «Guardando…»; en éxito o error el control se restaura y los datos ingresados permanecen disponibles si la operación falla.
- Revisión estática: validación nativa, bloqueo local y restauración en `finally`; sintaxis de `live.js` y limpieza de diff. No se simuló una petición lenta/doble en navegador ni se probó una respuesta ambigua de red contra el backend.

### Ronda 60

- Cada transición de vista limpia el anuncio global anterior para que no quede visible un mensaje de carga, error o éxito de otra pantalla. La carga inicial vuelve a anunciar «Cargando tu portal…» después de limpiar; cada módulo actualiza su propio estado.
- Al montar Notas, el anuncio global de carga se limpia y el componente conserva su propio estado accesible de selección/carga/resultados, evitando que «Cargando Notas…» quede anunciado después de terminar.
- Revisión estática de los puntos de transición, sintaxis JavaScript y `git diff --check`. No se inspeccionó el anuncio con lector de pantalla ni en navegador.

### Ronda 61

- «Ver entrega» ya muestra la respuesta en la misma tarjeta de tarea, dentro de una región `role=status`, con estados de carga y vacío, botón para actualizar y un mensaje de error con reintento.
- La consulta respeta la vigencia del módulo y la tarjeta; cambiar de sección descarta el resultado y la cancelación no se presenta como fallo. El servidor usa una restricción única por estudiante/tarea y `ON CONFLICT ... DO UPDATE`, por lo que reintentar una entrega la actualiza en vez de duplicarla.
- Verificación estática de ruta/controlador y sintaxis. No se comprobó con sesión real ni navegador; el contenido sensible de la entrega depende de que los controles de acceso del backend se validen con usuarios de prueba.

### Ronda 62

- Ajustada la barra del gráfico de notas: se retiró el borde dorado que podía dibujar unos píxeles incluso para un promedio de cero y se añadió una marca vertical en 2,5, alineada con la escala visible 0–2,5–5.
- El valor numérico, etiqueta accesible del medidor y tabla siguen siendo la fuente exacta; la marca central solo ayuda a comparar visualmente.
- Revisión estática del selector y valores CSS, sintaxis JS de los módulos de notas y `git diff --check`. No se midió contraste renderizado ni se inspeccionó en móvil/escritorio con navegador.

### Ronda 63

- Las tarjetas del módulo Tareas ahora presentan la materia y fecha de entrega en etiquetas separadas, con nombres comprensibles y fecha localizada en español colombiano; se conservan detalle y fecha de publicación.
- La fecha se interpreta como fecha de calendario UTC para evitar que el formato localizado la desplace al día anterior por la zona horaria del dispositivo. Los campos solo aparecen cuando metadata contiene valores utilizables.
- Verificación estática de los campos aceptados por `server/validation.js`, sintaxis y `git diff --check`. Sin inspección visual en navegador; el estado de entrega se sigue consultando aparte y no se infiere de la fecha.

### Ronda 64

- La longitud de la barra, el número visible y el valor del medidor accesible usan ahora el mismo promedio redondeado a una décima; antes la barra se dibujaba con el valor exacto y podía no corresponder del todo con su etiqueta.
- Reforzado el marcador de 2,5 con contorno para que se distinga mejor sobre la pista clara y sobre el tramo morado. La escala numérica y la tabla continúan disponibles como referencias exactas.
- Verificación estática del cálculo y CSS, sintaxis de `grades-view.js`/`live.js` y `git diff --check`. No se renderizó en navegador ni se midió contraste mediante píxeles.

### Ronda 65

- El vacío del gráfico distingue entre administración sin perfiles creados, estudiante con cuenta no vinculada y otras cuentas sin estudiantes asignados; administración recibe un acceso directo a Usuarios para crear el primer perfil.
- En módulos que requieren un estudiante, se oculta «Crear registro» si la selección estaría vacía y se explica cómo resolverlo. Comunicados conserva la creación sin perfil porque admite destinatario comunidad.
- Verificación estática contra las reglas reales de `/api/students` y el formulario de comunicados; sintaxis de los módulos, y `git diff --check`. No se simuló cada rol contra PostgreSQL; confirmar asignaciones con cuentas de prueba sigue pendiente.

### Ronda 66

- Al abrir Usuarios desde el estado vacío, y al cambiar entre lista de usuarios, edición, creación de estudiante y asignaciones, el foco se traslada al encabezado del panel una vez que su contenido está listo. El encabezado usa `tabindex=-1`: recibe foco programático sin agregarse a la secuencia normal de Tab.
- Se aplica también tras errores/reintentos de esos paneles, para que el foco no quede en un botón retirado del DOM.
- Verificación estática de los destinos de foco y existencia del encabezado, sintaxis de `manage-users.js` y `git diff --check`. No se validó con teclado/lector de pantalla en navegador.

### Ronda 67

- El Portal ahora mueve el foco al encabezado al cambiar entre módulos, abrir Notas, ver Auditoría, entrar a formularios y recuperar errores. Los estados iniciales sin módulos o con fallo de carga también incluyen un título enfocable.
- Los encabezados reciben `tabindex=-1` solo al enfocar por código, así no añaden paradas extra a Tab; el indicador global `:focus-visible` conserva el contorno visible.
- La acción de gestión sigue apareciendo únicamente para administradores (comprobado en la construcción del menú y los vacíos); sus paneles conservan el foco al cambiar entre lista, formularios y asignaciones.
- Verificación estática de llamadas/destinos de foco, sintaxis de `live.js` y `manage-users.js` y `git diff --check`. Falta validar navegación y anuncios con teclado/lector de pantalla real.

### Ronda 68

- Corregida una fuga pequeña de listeners en Notas: al limpiar la selección de estudiante, la función salía antes del `finally`, pero ya había registrado el listener de cancelación de la vista. Ahora solo lo registra cuando hay un estudiante válido y justo antes de iniciar la solicitud que sí garantiza su eliminación en `finally`.
- La selección vacía sigue invalidando una carga anterior, limpiando resultados y devolviendo el estado de carga a falso.
- Revisión estática de las salidas previas y del bloque `try/finally`, sintaxis de `grades-view.js` y `live.js`, y `git diff --check`. No se simuló una secuencia repetida de selección en navegador.

### Ronda 69

- La vista «Ver entrega» ahora conserva también `created_at` que devuelve el servidor y muestra «Entregada el …» en formato local `es-CO` junto al contenido. Si la fecha no se puede interpretar, mantiene el contenido sin mostrar una fecha inventada.
- Revisado que una carga abortada al cambiar de sección no deja bloqueado un control visible: la tarjeta sale del DOM y el `finally` restaura el estado; el error recuperable mantiene el botón para reintentar.
- Verificación estática del contrato GET de entregas, sintaxis de `live.js` y `git diff --check`. No se verificó con una entrega real ni navegador.

### Ronda 70

- Los botones del Portal tienen altura mínima global de 44 px; antes solo los botones de navegación garantizaban ese tamaño y varias acciones quedaban alrededor de 42 px.
- Las acciones repetidas en listas ahora anuncian contexto en su nombre accesible: editar usuario/registros, eliminar el registro indicado, abrir la entrega o responder una tarea concreta y retirar el acceso de una persona a un perfil concreto.
- Verificación estática de las etiquetas/contextos, sintaxis de los módulos JS y `git diff --check`. No se hizo medición visual de tamaños ni prueba con lector de pantalla/dispositivo táctil.

### Ronda 71

- La página de admisiones presenta los tres pasos ya existentes como un recorrido visual numerado y conectado; conserva la lista ordenada para tecnologías de asistencia y no añade requisitos ni fechas.
- Se reforzó la nota de que disponibilidad y condiciones deben confirmarse con el colegio, y el CTA queda más fácil de alcanzar en pantallas pequeñas.
- Revisión estática de la jerarquía CSS y del contenido fuente: pasos, cautela y enlace de contacto permanecen visibles sin JavaScript. Pendiente inspección visual real en móvil/escritorio, teclado y zoom.

### Ronda 72

- El gráfico de calificaciones ahora explica junto a la escala qué representa cada barra, cómo se lee el número de notas y qué cambia al filtrar por periodo. La descripción también queda asociada programáticamente a la lista gráfica para tecnologías de asistencia.
- Auditoría estática del índice de búsqueda: los 22 destinos curados apuntan a archivos y anclajes existentes; no se hallaron enlaces rotos.
- Verificación de sintaxis de `grades-view.js` y limpieza de cambios. Pendiente renderizar el gráfico en navegador con datos PostgreSQL de prueba y comprobarlo con lector de pantalla.

### Ronda 73

- La tabla de calificaciones muestra en móvil una instrucción visible para desplazarse horizontalmente; en pantallas amplias se oculta para evitar ruido. Las celdas pueden ajustar texto largo dentro de las columnas disponibles.
- La región desplazable referencia esa instrucción con `aria-describedby` y conserva su nombre accesible, su foco por teclado y la tabla semántica.
- Verificación de sintaxis de `grades-view.js`. Pendiente probar el gesto táctil y la lectura a 320 px en navegador real.

### Ronda 74

- Los cinco enlaces de ubicación del directorio ya abren una búsqueda de Google Maps construida con el nombre BHS y la dirección publicada; se quitaron tres enlaces cortos cuyo destino no se pudo comprobar.
- El texto y el nombre accesible ahora dicen «Buscar en Google Maps», explicando que es una búsqueda y no un pin verificado. Los enlaces abren otra pestaña con `rel="noopener noreferrer"`.
- Verificación estática: cinco búsquedas contienen direcciones presentes en las tarjetas y salen de Google Maps; ningún `maps.app.goo.gl` queda en el directorio. La herramienta web no pudo resolver los enlaces cortos previos; la precisión de resultados de búsqueda debe confirmarse manualmente en Maps. No se añadieron coordenadas ni se afirma que el resultado sea la sede.

### Ronda 75

- Corregida una contradicción en README: ahora distingue el sitio estático, el prototipo activo Node/PostgreSQL y la versión vieja del portal que queda como referencia. La advertencia de seguridad ya no afirma erróneamente que el portal Node guarda todo en el navegador o carece de autenticación.
- `NOTIFICACIONES.md` ahora avisa desde el inicio que cubre el frontend Supabase antiguo; no promete que PWA/Web Push estén disponibles en el portal Node.
- Revisión de referencias en `portal/app.html`, `portal/index.html`, `portal/live.js`, `NODE-POSTGRES.md` y documentación. No se modificaron capacidades del portal ni se corrieron pruebas.

### Ronda 76

- Las páginas internas de Académica, Admisiones y Nosotros ahora muestran una ruta accesible Inicio → sección → título actual. Los enlaces de nivel llevan a secciones existentes y el título actual se toma del `<h1>` de cada página.
- La ruta se genera en el script compartido de página actual, conserva la navegación propia de cada sección y usa texto/elementos DOM para evitar inyectar HTML.
- Comprobación estática: 16 páginas internas cargan el script compartido; sintaxis JS válida. El contrato de Notas también se cotejó con el servidor y la interfaz: autorización por estudiante, tope y avisos coinciden, por lo que no se cambió el cálculo. Pendiente inspección con teclado y móvil.

### Ronda 77

- El servidor Node ahora se niega a arrancar en `NODE_ENV=production` si la contraseña de `DATABASE_URL` conserva `bhs_local_only`, el valor local de ejemplo compartido también por Compose.
- `.env.example` identifica esa credencial como local y `NODE-POSTGRES.md` pide gestionar una contraseña única desde el proveedor de secretos antes de producción. El seed ya rechazaba producción; esta validación cubre el arranque del servidor.
- Verificación de sintaxis de `server/index.js` y revisión estática de la condición/valor coincidente. No se ejecutaron pruebas ni se intentó conectar a producción.

### Ronda 78

- Producción ahora exige que `APP_ORIGIN` sea un origen HTTPS exacto sin ruta ni barra final; evita aceptar una subruta que no coincide con las rutas absolutas `/api` y los recursos del portal.
- Los archivos estáticos se resuelven desde la ubicación de `server/index.js`, no desde `process.cwd()`, y `PORT` rechaza valores no enteros o fuera del rango válido.
- `NODE-POSTGRES.md` documenta la forma correcta detrás del proxy. `node --check server/index.js` pasó; no se iniciaron servicios ni se ejecutaron pruebas.

### Ronda 79

- La auditoría de posiciones confirmó que la barra móvil, el botón de WhatsApp y el asistente mantienen separación vertical con la barra del sistema. No cambié esas distancias.
- Corregido el estado oculto de la barra: al estar fuera de pantalla por `transform`, ahora también tiene `visibility:hidden`, así sus enlaces no quedan expuestos ni enfocables mientras está oculta. Al añadir la clase `.on`, se muestra junto con la transición.
- Se sincronizaron `css/styles.css` y el bundle servido `css/site.css`. Revisión estática de las reglas y del evento scroll que alterna `.on`; pendiente probar tabulación, lector de pantalla y móvil en navegador.

### Ronda 80

- Las 16 páginas internas de Académica, Admisiones y Nosotros declaran ahora `lang="es-CO"`, igual que el sitio principal y el Portal. Antes todas usaban `lang="es"`, sin indicar que el contenido y la pronunciación están dirigidos a Colombia.
- Verificación estática: 16/16 páginas internas tienen el idioma regional y no quedan declaraciones genéricas `lang="es"` en esos directorios. La navegación por lector de pantalla aún requiere una comprobación real con tecnología de asistencia.

### Ronda 81

- El estado sin resultados de la búsqueda ahora describe la consulta, tema y nivel activos y aconseja cambiarlos o limpiarlos; antes mostraba sugerencias genéricas aunque los filtros elegidos fueran incompatibles.
- El mensaje sigue en la región `role=status` existente y el botón «Limpiar búsqueda y filtros» aparece mientras haya criterios activos.
- `node --check js/site-search.js` pasó. Pendiente probar combinaciones desde navegador y confirmar los anuncios con lector de pantalla.

### Ronda 82

- Los botones circulares de grados conservan su número visible, pero ahora cada nombre accesible dice qué nivel seleccionar (por ejemplo, «Seleccionar Primero»). El conjunto se anuncia como grupo «Grados de Primaria/Bachillerato/Preescolar».
- La selección activa sigue comunicándose con `aria-pressed`; las pestañas y el control deslizante conservan sus estados/valores actuales.
- `node --check js/main.js` pasó. Falta validar el orden y anuncio con lector de pantalla, teclado y toque en móvil.

### Ronda 83

- Añadido un resumen visual esquemático para orientar a las cuatro fichas de sede desde el directorio. Cada opción enlaza a una tarjeta y conserva la lista completa de direcciones, teléfonos y búsquedas en Maps debajo.
- El texto aclara que el esquema no representa distancias ni ubicaciones exactas. No se añadieron pines, coordenadas ni datos nuevos.
- En móvil las cuatro opciones se reorganizan en dos columnas; hay foco visible y se desactiva el movimiento hover con movimiento reducido.
- Revisión estática de IDs y enlaces internos, reglas responsivas/reduced-motion y `git diff --check`. Pendiente comprobar visualmente contraste, zoom, foco y lectura a 320 px en navegador.

### Ronda 84

- Los menús «Servicios» de escritorio y móvil ya llevan Preescolar, Primaria y Bachillerato a sus páginas académicas respectivas. Antes las tres opciones saltaban al mismo selector general de portada.
- Confirmado que los tres archivos de destino existen. Se mantiene el contenido de páginas, sin añadir información académica.
- Verificación estática de ambos menús, existencia de destinos y `git diff --check`. Pendiente prueba de recorrido con teclado y pantalla móvil.

### Ronda 85

- El enlace dinámico del selector educativo ahora abre la página académica del nivel elegido. Antes «Conoce Preescolar/Primaria/Bachillerato» llevaba en todos los casos al bloque genérico de admisiones.
- El destino se deriva de la clave de etapa ya definida en los datos del selector; las tres páginas existen y el script solo se carga en la portada.
- `node --check js/main.js` y `git diff --check` pasaron. Pendiente comprobar el recorrido interactivo en navegador.

### Ronda 86

- La nota del gráfico ya explica que los promedios usan hasta 200 calificaciones «según el orden de registro del portal». Antes decía «recientes», aunque la consulta del servidor ordena por ID descendente y no por fecha.
- Se cotejó el texto con `server/index.js`: la consulta de registros usa `ORDER BY r.id DESC` y entrega hasta 201 filas para que la interfaz detecte si supera el límite visible de 200.
- `node --check portal/grades-view.js` y `git diff --check` pasaron. No se cambió el orden ni el cálculo de las notas.

### Ronda 87

- La alternativa tabular del gráfico ahora marca cada materia como encabezado de fila (`th scope="row"`). Antes «Materia» estaba en el encabezado de columna, pero el nombre de cada fila también se generaba como celda de datos, dificultando asociar materia con periodo, nota y evaluación en un lector de pantalla.
- Los encabezados de columna existentes siguen declarados con `scope="col"`; no se alteran datos ni filtros.
- `node --check portal/grades-view.js` y `git diff --check` pasaron. Pendiente verificar el anuncio de filas con lector de pantalla real.

### Ronda 88

- Corregida estructura HTML inválida en las páginas de proyecto educativo y sedes: había un párrafo abierto inmediatamente antes del menú institucional. Se retiró el elemento envolvente incorrecto y se conserva la navegación semántica.
- La búsqueda encontró dos casos reales; los demás párrafos cercanos al menú sí estaban cerrados y se dejaron intactos.
- Revisión estática confirmó que no quedan aperturas `<p><nav` en Académica, Admisiones o Nosotros; `git diff --check` pasó. Pendiente inspección del árbol accesible en navegador.

### Ronda 89

- El selector visual de sedes cambia a una columna en pantallas de 380 px o menos. En dos columnas, cada tarjeta quedaba demasiado estrecha para nombres como «Concepción» y el detalle del sector.
- Entre 381 y 720 px conserva dos columnas; en pantallas mayores mantiene las cuatro opciones en línea. No cambian destinos ni información.
- Revisión estática de cascada/responsive y `git diff --check` pasó. Falta comprobar el render real a 320, 375 y 390 px.

### Ronda 90

- La búsqueda del sitio ahora incluye los destinos existentes «Vida escolar» y «Galería de fotos», que antes no podían aparecer en resultados aunque eran páginas públicas.
- Añadido el filtro temático «Vida escolar» para encontrar ambas páginas. Las descripciones reflejan que son experiencias compartidas, fotos y enlaces sociales; no se presentan como un servicio de noticias en tiempo real.
- `node --check js/site-search.js`, verificación estática de filtro/destinos y `git diff --check` pasaron. Pendiente probar búsqueda y filtro desde navegador y lector de pantalla.

### Ronda 91

- Los botones de módulos del Portal ahora declaran `aria-controls="view"`, asociando cada sección seleccionable con la región dinámica que actualiza.
- El conjunto ya tenía el nombre accesible «Secciones» en el HTML; no se duplicó. Las acciones de Usuarios, Auditoría, Mi cuenta y Salir no se etiquetaron como control del panel porque realizan flujos distintos.
- `node --check portal/live.js` y `git diff --check` pasaron. Pendiente probar la navegación con lector de pantalla real.

### Ronda 92

- El menú de módulos del Portal ya no suma los márgenes globales de cada botón al espacio (`gap`) del contenedor. Esto recupera ancho útil en móvil y evita saltos de línea innecesarios entre secciones.
- Se conserva el diseño flexible con salto de línea, el espaciado del menú y el alto táctil mínimo de 44 px; las demás acciones del Portal también quedan alineadas con el mismo espacio.
- Verificado que `portal/app.html` carga `live.css` y que la regla está en esa hoja; `git diff --check` pasó. Pendiente inspección en móvil real.

### Ronda 93

- Las tareas del Portal ahora distinguen «Plazo vencido», «Entrega hoy» y la fecha futura. El cálculo usa el día actual en la zona horaria de Bogotá y parte de la fecha límite ISO que ya valida el servidor.
- El estado se expresa con palabras y además destaca visualmente el vencido; no se depende solo del color ni se añadió un estado persistido nuevo.
- `node --check portal/live.js` y `git diff --check` pasaron. Pendiente validar zonas horarias y casos límite con fechas reales en la interfaz.

### Ronda 94

- Los formularios nuevos ya no preseleccionan el primer estudiante ni el primer estado de asistencia/pagos. Ahora muestran una opción «Selecciona…» vacía y obligatoria, evitando guardar por descuido asistencia «presente» o un registro en el primer perfil.
- Al editar, el valor existente se conserva. Los comunicados siguen teniendo «Comunidad» como destino válido sin perfil individual.
- `node --check portal/live.js`, `node --check portal/academic-fields.js` y `git diff --check` pasaron. Pendiente comprobar el flujo completo de crear/editar con cuentas de demo.

### Ronda 95

- «Asignaciones de acceso» ahora inicia sin usuario ni estudiante seleccionado y requiere elegir ambos explícitamente; reduce el riesgo de vincular por accidente la primera pareja de la lista.
- Solo se ofrecen cuentas activas con rol elegible. Si no hay una cuenta o un perfil disponible, el formulario explica la causa y deshabilita «Vincular».
- Los valores por defecto de rol/estado y el selector opcional de cuenta para crear perfil sintético siguen sin cambios. `node --check portal/manage-users.js` y `git diff --check` pasaron.

### Ronda 96

- El módulo financiero del Portal ya presenta montos agrupados con formato colombiano y sufijo COP, fechas de vencimiento legibles y estados con etiquetas en español (Pendiente, Pagado, Vencido). Antes aparecían claves técnicas y valores en una línea sin jerarquía visual.
- El estado se muestra desde el registro persistido; no se infiere «vencido» por fecha ni se altera información financiera.
- `node --check portal/live.js` y `git diff --check` pasaron. Falta revisar la ficha visual en móvil con registros de demostración.

### Ronda 97

- El filtro de periodos del gráfico ahora presenta opciones «Periodo 1», «Periodo 2», etc., en vez de números aislados. Sus valores internos siguen siendo los números que usa el filtro, la consulta y la tabla.
- `node --check portal/grades-view.js` y `git diff --check` pasaron. Pendiente confirmar la etiqueta anunciada por lector de pantalla en navegador.

### Ronda 98

- La instrucción táctil y el nombre accesible de la tabla de calificaciones ahora indican que se desplace horizontalmente solo si no se ven todas las columnas. Antes afirmaban que era necesario en pantallas pequeñas aunque a ciertos anchos y niveles de zoom la tabla ya cabe.
- La instrucción sigue visible en el breakpoint móvil y asociada al área desplazable mediante `aria-describedby`.
- `node --check portal/grades-view.js` y `git diff --check` pasaron. Pendiente validar a 320–700 px y con zoom alto en navegador.

### Ronda 99

- El área desplazable de la tabla de calificaciones ya no agrega una parada de tabulación cuando la tabla cabe en pantalla. Al abrirla, se vuelve enfocable solo si hay desbordamiento horizontal; el estado se recalcula si cambia el ancho.
- El listener de resize se ata a la señal de la vista del Portal y se elimina cuando se abandona Notas para evitar acumulación de listeners.
- `node --check portal/grades-view.js` y `git diff --check` pasaron. Pendiente probar tabulación y zoom en navegador real.

### Ronda 100

- Asistencia ya presenta fecha localizada y etiquetas explícitas: Presente, Ausente, Llegó tarde y Falta justificada, en lugar de claves internas del registro.
- Las fichas mantienen el texto completo y usan fondos secundarios solo como apoyo; no se distingue ningún estado únicamente por color.
- Pendiente comprobar lector de pantalla, contraste y ancho móvil en navegador con registros representativos.

### Ronda 101

- La ficha de asistencia ahora se anuncia como grupo «Detalles de asistencia» para orientar al recorrer fecha y estado con lector de pantalla. Los estados válidos coinciden con las opciones del formulario en `portal/academic-fields.js`.
- Contraste calculado de texto/fondo: Presente y Falta justificada 7,16:1; Ausente 8,99:1; Llegó tarde 8,18:1; texto neutral 13,48:1. Superan 4,5:1 para texto normal.
- `node --check portal/live.js` pasó. Falta validar lector de pantalla y vista móvil en navegador real.

### Ronda 102

- El estado vacío de Usuarios ahora explica el siguiente paso: crear el primer acceso desde el botón disponible, en vez de dejar «No hay usuarios» sin orientación.
- El estado de carga ya está marcado con `aria-busy` y el estado de error conserva una acción Reintentar; ambos fueron revisados en `portal/manage-users.js`.
- `node --check portal/manage-users.js` pasó. Falta recorrerlo en navegador con un administrador y una lista realmente vacía.

### Ronda 103

- En pantallas de hasta 600 px, los módulos del Portal ahora permanecen en una sola fila desplazable horizontalmente. Esto evita que roles con muchos módulos conviertan la navegación en una pila de varias filas y empujen el contenido hacia abajo.
- Se conserva el desplazamiento nativo, la barra indicadora, los botones de 44 px y el foco visible; el ajuste no depende de gestos ni animaciones.
- `node --check portal/live.js` pasó y `git diff --check` no reportó errores en los archivos versionados revisados. Falta verificar el gesto táctil y teclado en navegador móvil real.

### Ronda 104

- El menú de módulos ya identifica la sección actual con `aria-current=page`, que describe mejor la ubicación activa que el estado de botón pulsado.
- «Mi cuenta» y «Salir» se separaron del menú de secciones en un grupo de acciones nombrado para tecnologías de asistencia; en pantallas pequeñas se alinean a la izquierda y pueden envolver sin crear otro carrusel.
- `node --check portal/live.js` pasó y la navegación conserva `aria-controls` hacia el contenido. Pendiente revisar orden de tabulación, lector de pantalla y disposición en navegador real.

### Ronda 105 — corrección de navegación

- La revisión encontró que el cambio de la ronda 104 había añadido el grupo de acciones al HTML y estilos, pero no había movido «Mi cuenta» y «Salir» desde el menú. Se conectó el JavaScript al grupo y se añadió la clase CSS que faltaba al contenedor.
- El inicializador limpia ambos grupos antes de reconstruir la navegación, evitando duplicar acciones si se reintenta el dashboard. Los módulos siguen en el menú principal; «Mi cuenta» y «Salir» quedan en el grupo etiquetado.
- Validado con `node --check portal/live.js` y comprobación estática de referencias HTML/JS/CSS. Falta verificar el orden y la experiencia de tabulación en navegador real.

### Ronda 106

- Añadida `GET /api/health` como comprobación de disponibilidad: solo responde listo tras ejecutar `SELECT 1` en PostgreSQL. No usa sesión y el error del motor se traduce al 503 genérico existente, sin filtrar detalles al cliente.
- Documentado el endpoint como readiness check para proxy/monitor VPS en `NODE-POSTGRES.md`.
- `node --check server/index.js` pasó y se confirmó en código que la ruta ocurre antes de autenticación. Falta validar respuesta 200/503 con PostgreSQL iniciado y detenido, respectivamente.

### Ronda 107

- El servidor Node ahora cierra ordenadamente ante `SIGTERM` además de `SIGINT`: deja terminar solicitudes HTTP activas y luego libera el pool PostgreSQL. El cierre es idempotente y propaga error mediante `process.exitCode` sin terminar el proceso antes de cerrar recursos.
- Documentado el comportamiento de reinicio/despliegue en `NODE-POSTGRES.md`.
- `node --check server/index.js` y `git diff --check` pasaron. Falta verificar el ciclo de señal con PostgreSQL y tráfico activo en entorno de integración.

### Ronda 108

- El cierre SIGINT/SIGTERM ahora tiene límite de 20 s. Si una solicitud activa queda colgada, el proceso cierra conexiones HTTP restantes y termina con error en vez de bloquear indefinidamente el despliegue. Si el cierre normal finaliza antes, se cancela el temporizador y PostgreSQL se cierra de forma ordenada.
- La guía indica configurar el periodo de gracia del supervisor por encima de 20 s.
- `node --check server/index.js` y `git diff --check` pasaron. Falta verificar terminación normal y forzada con proceso y base de integración.

### Ronda 109

- La página de sedes ahora organiza las ubicaciones en tarjetas y cada dirección tiene un enlace explícito de búsqueda en Google Maps. Crespo separa preescolar (#67-35) de primaria/bachillerato (#67-71); las otras sedes conservan dirección y teléfono en texto.
- Las sedes y direcciones se contrastaron con la galería oficial: https://beverlyhillsschool.aule.co/app/pages/WBR8nCLf5lTkJy9/pages/gallery.html. Se usan búsquedas por dirección en vez de coordenadas o pines no verificados.
- Las tarjetas pasan a una columna en móvil; los enlaces tienen nombre descriptivo, tamaño táctil mínimo de 48 px, foco visible y abren con `noopener noreferrer`. Falta revisión visual y activación real de las rutas en navegador.

### Ronda 110

- La revisión de Admisiones confirmó que su CTA principal funciona por WhatsApp y que los pasos no inventan fechas, tarifas ni requisitos. Añadí un segundo camino visible al directorio de sedes (`index.html#experiencias`), donde ya existen teléfonos, WhatsApp y búsquedas de ubicación para cada sede.
- Validación de destino: el ancla `experiencias` existe en `index.html`; no se encontraron enlaces vacíos `href="#"` en `admisiones.html`.
- La disponibilidad y requisitos siguen marcados como datos por confirmar directamente con el colegio; no se cambió contenido institucional.

### Ronda 111

- Auditoría estática de destinos internos en las 23 páginas HTML de raíz, `academica/`, `admisiones/` y `nosotros/`: 400 rutas y fragmentos locales comprobados, 0 destinos inexistentes. La búsqueda del sitio contiene 24 destinos y también pasó la revisión de archivos/anclas.
- No se cambió código en esta ronda porque no se encontró una ruta rota que justifique una modificación; el hallazgo actual es evidencia de navegación consistente para continuar el backlog.

### Ronda 112

- Auditoría estática de las 10 imágenes de portada: todas tienen atributos `width`, `height` y `alt`, por lo que reservan espacio y conservan alternativa accesible. El póster principal ya tiene `fetchpriority=high` y variantes responsivas; las imágenes decorativas de secciones posteriores usan carga diferida.
- No se cambió código porque los controles de dimensiones/prioridad observados ya están aplicados; falta medir CLS/LCP en móvil con Lighthouse o navegador real para comprobar el resultado en ejecución.

### Ronda 113

- La tabla de calificaciones ahora identifica al estudiante en el control que la expande y en el caption incluye cantidad y filtros activos (materia/periodo). Antes, al navegar directamente por varias tablas o con más de una cuenta, el caption solo decía «Detalle de las calificaciones incluidas en el resumen».
- Se conserva la cabecera de columnas, la cabecera de fila por materia y las instrucciones asociadas al desplazamiento horizontal.
- `node --check portal/grades-view.js` pasó. Falta validación con lector de pantalla al cambiar estudiante y filtros.

### Ronda 114

- Auditoría del gráfico de calificaciones confirmó equivalencia textual: cada barra muestra materia, promedio y cantidad; su nombre accesible expone el valor en escala 0–5 y la tabla desplegable aporta cada registro con encabezados de columna/fila. La ayuda describe el cálculo y el filtro por periodo.
- El componente ya advierte «Promedios simples… No es un boletín oficial»; la documentación confirma que aún no hay ponderaciones ni cálculo de boletín. No se añadió texto redundante ni se tocó la lógica de notas.
- Pendiente: validación práctica con lector de pantalla y revisión del gráfico a 200% de zoom en móvil.

### Ronda 115

- Revisado el estado sin resultados de la búsqueda: anuncia los criterios aplicados y ofrece ampliar la búsqueda o limpiar filtros. «Limpiar búsqueda y filtros» aparece solo cuando hay algo que limpiar, restablece consulta y selectores y devuelve el foco al campo. El conteo/resultados se anuncian en región `role=status`.
- No se cambió código porque la recuperación accesible ya existe en `js/site-search.js` y `index.html`.

### Ronda 116

- Revisado el acceso del Portal: correo con validación nativa, contraseña enmascarada y `autocomplete` compatible con gestores, campos obligatorios y límites de longitud. El envío evita duplicados, muestra errores en región viva y restablece el botón; el servidor mantiene mensajes genéricos para credenciales incorrectas.
- No se cambió código porque las validaciones observadas ya están implementadas en `portal/index.html`, `portal/live.js` y `server/index.js`.

### Ronda 117

- Verificado el contexto del gráfico: el estado vivo informa estudiante, materia/periodo activos y cantidad; los selectores conservan los valores al redibujar y al cambiar estudiante intentan mantener filtros compatibles. La escala y cada promedio también aparecen como texto y valor accesible del medidor.
- La tabla desplegable comparte el contexto del estudiante y filtros. No se encontró una pérdida de estado que justificara cambiar lógica.
- Falta comprobar con dos cuentas y combinaciones de filtros en navegador real.

### Ronda 118

- La validación de notas en el servidor ahora limita la precisión a un decimal, igual que el formulario (`step=0.1`) y el gráfico/tabla (presentación a un decimal). Antes, una petición directa podía guardar 3 o más decimales y luego mostrarlos redondeados sin avisar.
- El límite se aplica en la API, aunque se omita el navegador. Los valores del seed ya se generan con un decimal.
- `node --check server/validation.js` pasó y se inspeccionó el generador de datos sintéticos.

### Ronda 119

- Auditoría de fechas del Portal: el servidor exige formato `AAAA-MM-DD` y fecha de calendario real; la presentación conserva el día interpretando medianoche UTC; la comparación de entregas vencidas usa la fecha de Bogotá.
- En pagos, «vencido» se presenta desde el estado guardado y no se deduce solo por fecha; esto evita alterar silenciosamente el significado financiero. No se encontró desplazamiento pendiente y no se cambió código.

### Ronda 120

- Auditoría de recuperación API: ante desconexión o 503, el mensaje llega a la región viva, el formulario sigue montado y el botón vuelve a habilitarse para reintentar; no se encontró persistencia de datos académicos en almacenamiento del navegador.
- Si la sesión vence (401) dentro de la aplicación, se redirige al acceso. No se guarda un borrador sensible para evitar retener notas/pagos en el dispositivo.
- No se cambió código porque el flujo ya conserva el formulario en fallos temporales. Para confirmar funcionamiento real falta simular indisponibilidad de PostgreSQL en entorno de prueba.

### Ronda 121

- Las barras del gráfico de notas ahora tienen una representación específica para Windows Forced Colors: pista con borde de texto del sistema, relleno Highlight y marca central CanvasText. Los valores numéricos siguen visibles en texto, así que no se depende del color.
- La regla está limitada a `forced-colors: active`; la paleta visual normal no cambia. Validación estática de sintaxis CSS mediante inspección y `git diff --check`; falta activar el modo de contraste en navegador/Windows y revisar el resultado visual.

### Ronda 122

- Revalidada la regla de alto contraste contra la sintaxis y disponibilidad de CSS Media Queries: `forced-colors: active` es compatible en navegadores actuales; `Canvas`, `CanvasText` y `Highlight` son colores de sistema válidos. La regla se dejó con el espaciado convencional documentado.
- Referencia consultada: MDN, `forced-colors` y `<system-color>`. No se desactiva la paleta forzada ni se usa `forced-color-adjust: none`.
- Sigue pendiente inspección visual con el modo de alto contraste activo.

### Ronda 123

- La navegación horizontal móvil reservaba solo 2 px a cada lado, menos que el foco visible (contorno de 3 px con desplazamiento de 3 px); el primer/último botón podía recortarse en el borde del área desplazable. Se amplió el margen interior a 7 px y se añadieron `scroll-padding`/`scroll-margin` para dejar espacio al enfocar botones y al ajustar el scroll-snap.
- La media query se activa también cuando zoom reduce el viewport CSS bajo 600 px. `git diff --check` pasó. Falta verificar primer/último botón con teclado a 200–400 % de zoom.

### Ronda 124

- La entrega de tareas ahora invalida de inmediato respuestas compuestas solo por espacios y comunica «Escribe una respuesta antes de guardar». Evita una petición que el servidor ya rechazaba; el borrador no se persiste en el navegador.
- Si el envío falla por un problema temporal, el formulario y el texto permanecen montados y el botón se rehabilita para corregir o reintentar.
- `node --check portal/live.js` pasó. Falta comprobar el comportamiento de validación del navegador y el reintento con API indisponible.

### Ronda 125

- El campo de nota ahora explicita en su etiqueta la escala 0–5 y que admite máximo un decimal, coherente con `min`, `max`, `step=0.1` y la validación de servidor. Antes se debía inferir el decimal por el control numérico.
- La etiqueta visible también da nombre al control para lector de pantalla porque está dentro de su `label`.
- `node --check portal/academic-fields.js` pasó. Falta probar el teclado numérico localizado en iOS/Android.

### Ronda 126

- Las etiquetas de contraseña inicial, cambio administrativo y cambio propio ahora expresan el rango real de 12–128 caracteres. El cambio administrativo indica además que la nueva clave es opcional al editar.
- Se mantiene la regla existente de longitud; no se exige mezcla de símbolos, mayúsculas u otras condiciones que el backend no valida. `autocomplete=new-password` y los límites de controles permanecen.
- `node --check portal/manage-users.js` y `node --check portal/live.js` pasaron.

### Ronda 127

- El estudiante ahora carga su entrega guardada antes de editarla. El formulario se precarga con la respuesta actual, diferencia «Guardar entrega» de «Guardar cambios» y muestra si existe una respuesta guardada; cancelar vuelve al control de edición. Esto evita reemplazar una entrega con un campo vacío sin mostrar el contenido actual.
- Al guardar con éxito, el estado confirma el guardado y permite volver a editar. Si falla la carga, se conserva una acción de reintento; si falla el guardado, el formulario y el texto siguen presentes. Los otros roles conservan su lectura de entregas.
- `node --check portal/live.js` pasó. Falta recorrer lectura, edición, cancelar y fallos de red con cuentas estudiante/docente en navegador.

### Ronda 128

- Revisado el aislamiento de entregas: los controladores GET/POST solo se alcanzan tras autenticar y resolver la tarea dentro del conjunto visible al usuario; ambos leen/escriben con `current.student_id` asociado a esa tarea. La tabla mantiene `UNIQUE(student_id, task_id)`, así que editar una entrega actualiza la del mismo estudiante/tarea y no crea otra para otra cuenta.
- El endpoint rechaza POST si el rol no es `estudiante`; la edición visual usa el mismo endpoint de upsert. No se encontró cruce de respuestas y no se cambió código en esta revisión.
- Verificación estática en `server/index.js` y `server/migrations/001.sql`; falta ejecutar una prueba de integración de dos estudiantes con registros aislados.

### Ronda 129

- Auditoría de fechas de entrega en tareas: el formulario exige una fecha, la API rechaza días de calendario inexistentes, la tarjeta presenta la fecha sin desfase de zona horaria y compara vencimiento contra el día de Bogotá. La interfaz distingue «Plazo vencido», «Entrega hoy» y «Entrega».
- No se cambió código porque la ruta ya está alineada. Se permiten fechas pasadas para no impedir registrar tareas atrasadas.
- Falta revisar estos estados con datos reales/sintéticos en zona `America/Bogota` al borde de medianoche.

### Ronda 130

- Revisada la ficha de sedes frente al estrechamiento del viewport que produce el zoom: las tarjetas pasan de dos columnas a una a 600 px, permiten encogerse con `min-width:0`, y cada enlace a Maps tiene mínimo 48 px, texto en varias líneas y foco visible. No se encontró una causa CSS de desbordamiento que justifique otro cambio.
- Falta confirmar renderizado real a 320 CSS px y zoom 200–400 % en navegador.

### Ronda 131

- El pool PostgreSQL ahora define `statement_timeout=15 s`, `lock_timeout=5 s` e `idle_in_transaction_session_timeout=30 s`, además del timeout de conexión existente de 5 s. Así una consulta lenta, un bloqueo o una transacción abandonada no monopoliza indefinidamente el servicio.
- Documentados los límites y la necesidad de dimensionar `max` según todas las instancias Node y el presupuesto del PostgreSQL en `NODE-POSTGRES.md`.
- `node --check server/db.js` y `git diff --check` pasaron. Falta comprobar en PostgreSQL que los códigos de timeout se manejan limpiando la transacción y que consultas normales siguen operando.

### Ronda 132

- El parser de API verifica `Content-Length` temprano y cuenta bytes recibidos para cuerpos chunked; si exceden 16 KiB, deja de guardarlos y drena la solicitud antes de responder 413. Los tipos de contenido no admitidos también se descartan sin almacenarlos antes del 415.
- `server.requestTimeout=120 s` y `headersTimeout=60 s` reemplazan el plazo genérico de cinco minutos para solicitudes/cabeceras lentas. Documentado también que el proxy del VPS debe respetar límites compatibles.
- `node --check server/index.js` y `git diff --check` pasaron. Falta comprobar 413, 415 y timeout con solicitudes HTTP reales.

### Ronda 133

- El servidor ahora limita explícitamente cada bloque de cabeceras HTTP a 16 KiB y 100 campos. Antes solo se limitaba el tiempo de recepción; Node permitía su límite predeterminado de hasta 2.000 campos.
- También quedan declarados el keep-alive de 5 s y la rotación tras 1.000 solicitudes por conexión, para hacer explícitos los ciclos de conexión que compartirá el proxy del VPS.
- Documentados los valores en `NODE-POSTGRES.md`. `node --check server/index.js` pasó; falta inspeccionar la interacción real con el proxy elegido para el VPS.

### Ronda 134

- El límite de intentos de login usaba `req.socket.remoteAddress`; con el despliegue documentado detrás de un proxy local, Node veía la IP del proxy compartida por visitantes. Corregido: en producción se toma `X-Real-IP`, se valida como IPv4/IPv6 y se rechaza la solicitud si falta o no es válida. En desarrollo se sigue usando la IP de conexión directa.
- Documentado que Nginx debe sobrescribir `X-Real-IP` con `$remote_addr`; no se confía en ese encabezado fuera de producción. El correo se normaliza igual para autenticar y contar intentos, evitando evadir el límite con variantes de espacios/mayúsculas.
- `node --check server/index.js` pasó; falta probar con el proxy configurado y simular encabezado ausente, válido e inválido.

### Ronda 135

- Alineada la línea vertical del recorrido educativo con el centro de los marcadores numerados: 40 px en escritorio y 38 px en la composición móvil. Antes, la línea aparecía desplazada a la izquierda por el padding y la columna del enlace.
- La revisión del navegador no se pudo completar: la vista previa local expiró al intentar abrirla. El ajuste es geométrico/estático; queda pendiente confirmar renderizado en tamaños reales y zoom.

### Ronda 136

- La portada llamaba «esquema» a la orientación de las sedes, aunque solo mostraba cuatro enlaces y no un mapa. Corregido el texto a «Esta lista agrupa las sedes por sector…» para describir lo que realmente se ve y dejar claro que no representa distancias ni coordenadas.
- public/map/school-map.svg existe en el repositorio pero no está insertado en ninguna página; representa solo una dirección de Crespo y se marca ilustrativo. No se presentó como mapa de las cuatro sedes ni se reutilizó con coordenadas no verificadas.
- Comprobado por búsqueda estática de referencias y markup de portada; la vista visual en navegador sigue pendiente por las restricciones de vista previa local.

### Ronda 137

- En tablet, los cuatro accesos de sede podían quedarse comprimidos en una fila: una tarjeta contiene palabras largas que no tienen punto natural de salto. La rejilla cambia a dos columnas hasta 960 px; bajo 720 px el bloque completo se apila y bajo 380 px las tarjetas quedan en una columna.
- Validación de espacios con git -c core.whitespace=cr-at-eol diff --check -- css/sedes.css pasó. La vista del navegador sigue sin estar disponible para confirmar visualmente.

### Ronda 138

- Auditoría de orientación en páginas internas: institutional-current-page.js añade migas con Inicio → sección → título actual, expone aria-current=page y marca los enlaces coincidentes en la navegación local. Las 16 páginas institucionales de las carpetas académica, admisiones y nosotros cargan el script; sus enlaces de sección apuntan a #niveles, #nosotros y admisiones.html, destinos existentes.
- El backlog ahora refleja que esta navegación ya está implementada para las subpáginas y no queda como tarea pendiente. Las migas se insertan con JavaScript; el encabezado conserva su enlace estático a Inicio si JavaScript no está disponible.
- Validación estática de rutas, carga del script y landmarks; no se ejecutaron pruebas automatizadas.

### Ronda 139

- Auditoría del botón de copia telefónica: hay confirmación verbal de éxito en el estado role=status, etiqueta visual temporal Copiado y restauración del texto anterior. Si Clipboard API falla, intenta seleccionar el número y comunica el siguiente paso; los controles son de 44 px mínimo y el estado flotante reserva safe-area inferior. No se encontró defecto que requiera otro cambio.
- Inspección estática de index.html, js/sedes.js, js/motion-extra.js y css/sedes.css; no se ejecutaron pruebas ni se pudo comprobar visualmente en navegador.

### Ronda 140

- Corregido el foco del menú móvil para enlaces de ancla en la página actual: el cajón se cierra y, en el siguiente frame, el destino recibe foco programático sin volver al botón del menú. Se añade `tabindex=-1` solo cuando el destino no tiene uno, conservando el desplazamiento nativo del enlace.
- Escape, botón cerrar y navegación hacia otra ruta siguen devolviendo foco al botón abridor. Las anclas comprobadas (`#admisiones`, `#contacto`) existen.
- `node --check js/main.js` y `git -c core.whitespace=cr-at-eol diff --check -- js/main.js` pasaron; falta verificar el comportamiento con teclado en navegador real.

### Ronda 141

- Los megamenús de escritorio ya exponían `aria-expanded`, pero el cierre por `mouseleave` ignoraba el foco y podía ocultar enlaces que una persona estuviera recorriendo con teclado. Ahora el menú solo se cierra al salir el puntero si el foco también está fuera; el cierre por `focusout` también espera que el puntero esté fuera.
- node --check js/main.js y git -c core.whitespace=cr-at-eol diff --check -- js/main.js pasaron; falta recorrer tabulación con puntero dentro/fuera en navegador.

### Ronda 142

- Revisión estática de enlaces de index.html: 72 IDs únicos; sin fragmentos ni destinos relativos de archivo inexistentes. Los enlaces target=_blank revisados tienen rel=noopener. No se encontró enlace roto que requiriera cambio.
- Verificación limitada a portada y destinos presentes en el repositorio; no se consultaron enlaces externos ni se ejecutaron pruebas automatizadas.

### Ronda 143

- Corregidas las metadescripciones repetitivas de galeria.html, noticias.html, admisiones.html y nosotros.html. Ahora describen la galería/publicaciones, experiencias que enlazan al origen, pasos orientativos y propuesta educativa según el contenido de cada página.
- Revisión de espacios con git -c core.whitespace=cr-at-eol diff --check pasó. No se cambiaron títulos ni canonical; las URL actuales corresponden al dominio configurado en el repositorio y se reevaluarán al definir el dominio de producción del VPS.

### Ronda 144

- Actualizada privacidad.html frente a la arquitectura Node: la explicación separa las preferencias del sitio público (localStorage/sessionStorage), la cookie de sesión del Portal (HttpOnly, SameSite=Strict y Secure en producción) y los registros sintéticos guardados en PostgreSQL. Se quitó la instrucción equivocada de que borrar almacenamiento del navegador eliminaría cambios del portal.
- El aviso mantiene que solo se usen datos sintéticos y que la instalación no es un servicio de producción; la verificación integral de PostgreSQL aún está pendiente. Revisión git diff --check y búsqueda de frases antiguas pasaron; no se ejecutaron pruebas.

### Ronda 145

- El panel de módulos no académicos dejaba solo el título si la API devolvía cero registros. Ahora presenta un estado vacío legible por módulo y ajustado al rol: ofrece crear el primer registro cuando está permitido, ayuda a administración a crear perfiles si no hay estudiantes y guía a otros roles a solicitar revisión de asignaciones/publicaciones.
- No se incorporan registros ficticios ni acciones que el rol no tenga permitidas. node --check portal/live.js y git -c core.whitespace=cr-at-eol diff --check para portal/live.js y portal/live.css pasaron; falta verificar mensajes y acciones con cuentas de cada rol.

### Ronda 146

- Cuando una tarea está vencida, el sistema marca el plazo pero permite que el estudiante envíe o actualice la respuesta. Añadido un aviso visible solo al estudiante que explica este comportamiento del prototipo y recomienda consultar con su docente, sin inventar una política de aceptación o penalización.
- node --check portal/live.js y git -c core.whitespace=cr-at-eol diff --check para portal/live.js y portal/live.css pasaron; falta recorrer el caso vencido con la cuenta de estudiante en navegador.

### Ronda 147

- La API de comunicados ahora devuelve, por cada usuario, si existe su confirmación persistida en receipts; al reabrir o recargar, la tarjeta muestra «Lectura confirmada» y no vuelve a ofrecer la acción completada.
- Si guardar la confirmación falla, la interfaz avisa y rehabilita el botón para reintentar. La marca solo se muestra tras respuesta exitosa del servidor.
- node --check server/index.js y portal/live.js, además de git -c core.whitespace=cr-at-eol diff --check para los tres archivos, pasaron; falta comprobar persistencia y aislamiento entre cuentas en PostgreSQL.

### Ronda 148

- Auditoría estática de navegación en las 25 páginas HTML activas: las 24 entradas del índice de búsqueda y sus fragmentos, y las referencias locales href/src/poster, resuelven a destinos existentes. Se excluyeron respaldos y se normalizaron rutas raíz y parámetros de versión; no se encontraron destinos rotos.
- Revisión estática de imágenes y botones: cero imágenes sin atributo alt y cero botones HTML sin texto o nombre accesible explícito en las páginas activas.
- Sin cambios de interfaz porque esta revisión no encontró un defecto concreto. Esto no certifica WCAG ni cubre controles creados dinámicamente, navegación real con teclado/lector, enlaces externos o comportamiento en navegador.

### Ronda 149

- En Portal BHS, el menú de módulos en móvil deja de ocultar opciones en una franja horizontal desplazable. Hasta 600 px, ahora envuelve los botones en una cuadrícula flexible visible; conserva botones de al menos 44 px, el foco visible global y aria-current para indicar la sección activa.
- git -c core.whitespace=cr-at-eol diff --check -- portal/live.css pasó. La regla CSS cambiada mantiene llaves balanceadas; falta revisar el diseño real en navegador a 320, 375 y 600 px y con zoom.

### Ronda 150

- El acceso y encabezado del Portal BHS usaban el escudo PNG original de 900 × 900 px y 500.405 bytes para renderizarlo a 55 × 65 px. Se generó una variante PNG de 180 × 180 px, con transparencia preservada, de 42.548 bytes (aprox. 91,5 % menos peso), y se cambió únicamente el portal para solicitarla. El recurso original del sitio público no se modificó.
- Inspección visual local de la variante y comprobación de dimensiones, transparencia, referencias y tamaños; falta revisar el portal en navegador con zoom alto y densidad de pantalla alta.

### Ronda 151

- Se reemplazaron 38 referencias del escudo de 900 × 900 px y 500.405 bytes por la variante de 360 × 360 px y 156.360 bytes en las páginas y recursos activos del sitio institucional. La descarga del archivo baja aproximadamente 68,8 % (344 KB); el tamaño 360 px mantiene más detalle para pantallas de alta densidad que la variante compacta del portal.
- El Portal BHS nuevo conserva el PNG de 180 × 180 px y se corrigieron sus atributos width/height para que coincidan con el recurso. Los archivos originales siguen disponibles para código heredado que no se cambió.
- Se comprobó transparencia, tamaño, vista local y resolución de las 38 referencias en 65 archivos fuente sin destinos faltantes. Falta revisar el sitio desplegado en navegadores y medir LCP/transferencia real.

### Ronda 152

- Verificada la imagen principal responsiva de portada: `hero-768.webp` mide 614 × 768 px y su candidato está declarado correctamente como `614w`; `hero-1440.webp` mide 1100 × 1375 px y está declarado `1100w`. La imagen ocupa el ancho del hero y `sizes="100vw"` refleja ese uso. Ambos archivos son WebP pequeños (11,9 KB y 19,5 KB).
- No se cambió el marcado porque los candidatos y tamaños coinciden con los archivos reales. Esta revisión cubre el hero y no completa la auditoría de todas las imágenes ni una medición de rendimiento en navegador.

### Ronda 153

- Asignadas las variantes del escudo según el tamaño de uso: recursos de 44–80 px pasan a 180 × 180 px / 42.548 bytes; la identidad de portada y las tarjetas grandes conservan 360 × 360 px / 156.360 bytes. Se ajustaron 404, favicon, cabeceras, menú móvil, tarjetas de sedes, asistente y marca social; el fallback de las tarjetas de equipo mantiene la variante grande.
- La variante compacta reduce cerca de 73 % la transferencia frente a la de 360 px en los usos pequeños. El navegador puede reutilizar la misma imagen en caché entre referencias de una página.
- Auditoría estática de 65 archivos fuente: 35 referencias compactas y 3 grandes, todas resuelven; los tamaños HTML corresponden al contexto visual (el 404 declara 180 px aunque CSS lo presenta a 64 px). Falta confirmar render y transferencia en navegador real.

### Ronda 154

- El Portal BHS actual usa Node y no registra el service worker legado. La interfaz ya lo desregistraba, pero dejaba en Cache Storage los shells estáticos `bhs-portal-v*` de la versión anterior. Ahora, al cargar acceso o app, también elimina solo esas cachés versionadas y espera la desregistración de los registros limitados al ámbito `/portal/`.
- El worker legado cachea recursos estáticos y evita almacenar respuestas con `Cache-Control: no-store`; no se habilitó para el backend nuevo, que necesita red para consultar PostgreSQL. La limpieza no toca cookies, sesiones ni datos del servidor.
- `node --check portal/live.js` y revisión de espacios pasaron. Falta comprobar en navegador que se limpien los cachés versionados sin afectar otras cachés de origen.

### Ronda 155

- El resumen de notas ahora permite descargar como CSV las filas cargadas con los filtros actuales de estudiante, materia y periodo; la tabla y el archivo comparten orden y alcance, incluido el límite de 200 notas indicado en pantalla.
- La acción explica que el archivo solo incluye calificaciones visibles, no es boletín oficial y debe guardarse en un lugar privado. El CSV usa UTF-8 con BOM, campos entrecomillados y escape de valores que podrían interpretarse como fórmulas en hojas de cálculo.
- `node --check portal/grades-view.js`, balance de llaves CSS y `git -c core.whitespace=cr-at-eol diff --check` pasaron. Falta revisar descarga/lectura en navegador y hoja de cálculo real.

### Ronda 156

- El módulo de asistencia ahora resume en barras los conteos de registros presentes, ausentes, llegadas tarde y faltas justificadas, usando únicamente los registros que la API ya autorizó y sus estados validados.
- Cada categoría conserva un conteo textual; una nota aclara que son cantidades comparativas, no porcentajes ni indicadores oficiales, y que la vista abarca hasta 200 registros recientes. El gráfico no depende del color para comunicar valores.
- `node --check portal/live.js`, balance de llaves CSS y `git -c core.whitespace=cr-at-eol diff --check` pasaron. Falta revisar su lectura visual y con tecnologías de asistencia en navegador.

### Ronda 157

- El módulo de asistencia añade filtros por estudiante permitido y mes (`YYYY-MM`) en la interfaz. El listado y el resumen gráfico se cargan con los mismos filtros; si no hay coincidencias, se muestra el estado vacío correspondiente y se puede limpiar la selección.
- La API valida identificador y mes, verifica acceso al estudiante con la misma regla de `/api/students` y aplica el rango mensual parametrizado en PostgreSQL antes del límite de 200 filas. Así puede consultarse un mes antiguo aunque no aparezca en los 200 registros sin filtro.
- `node --check portal/live.js`, `node --check server/index.js`, balance de llaves CSS y `git -c core.whitespace=cr-at-eol diff --check` pasaron. Falta verificar el SQL contra PostgreSQL, probar roles con asignaciones distintas y revisar la interfaz en navegador.
### Ronda 158

- Las calificaciones ahora admiten filtros por estudiante, materia exacta y periodo. Antes, materia/periodo se filtraban en el navegador después de recibir solo las 200 filas más recientes, por lo que resultados antiguos podían quedar escondidos. La consulta PostgreSQL aplica ahora los filtros parametrizados antes del límite; conserva validación de identificador, autorización del estudiante y periodos 1–4.
- El portal deja claro que la materia debe coincidir exactamente. Gráfico, tabla y CSV consumen el mismo conjunto devuelto por el servidor; el aviso identifica cuando hay más de 200 coincidencias. Se corrigió además el flujo de cero resultados para que informe el estado vacío aunque no se construya el gráfico.
- `node --check` para `portal/grades-view.js`, `portal/live.js` y `server/index.js`, balance de llaves CSS y `git -c core.whitespace=cr-at-eol diff --check` pasaron. Falta probar consultas y permisos con PostgreSQL real, y revisar la interacción en navegador; no se afirma que la integración esté verificada.

### Ronda 159

- El resumen de sedes ahora agrupa visualmente las cuatro fichas por municipio: Cartagena de Indias y Turbaco, Bolívar. Cada tarjeta enlaza a la ficha correspondiente, incluida la ficha Crespo que explica sus dos ubicaciones. La alternativa textual aclara que el esquema no representa distancias ni ubicaciones exactas.
- Se usaron únicamente nombres y agrupaciones ya presentes en el contenido. No se inventaron coordenadas ni se dibujó un mapa geográfico. El elemento pendiente sigue siendo confirmar ubicaciones para agregar pines o un mapa a escala.
- Se comprobó que los cuatro destinos de la visualización existen en la portada, que sus enlaces internos resuelven, que CSS balancea llaves y que `git diff --check` no reporta errores. Falta inspección renderizada en tamaños móvil y escritorio.

### Ronda 160

- Inspección de la portada servida localmente en navegador a 1280 px de ancho CSS. El contenedor del esquema termina en x=1217 px y el grupo Turbaco en x=1188 px dentro del viewport; el ancho del documento (1265 px) no supera el viewport. El DOM muestra los cuatro destinos internos y el texto alternativo de que no representa distancias ni ubicaciones exactas.
- La consola del navegador no registró errores al cargar la portada. La inspección visible confirma el grupo Cartagena y la composición de tarjetas; los límites del recorte de captura impidieron ver toda la franja a la vez, por lo que las dimensiones se contrastaron con rectángulos DOM.
- No se verificó móvil: el navegador de esta sesión no expone control de viewport. El CSS sí declara puntos de quiebre a 720, 520 y 380 px, además de foco visible y movimiento reducido; eso no sustituye la comprobación visual en móvil.

### Ronda 161

- Se unificó la presentación de carga, error y estado vacío del Portal Node en las vistas de registros, calificaciones, auditoría y administración de usuarios/asignaciones. Los errores usan `role="alert"`; carga y vacío usan estados corteses anunciables. Se preservaron los textos contextuales y botones de reintento existentes.
- Añadidos estilos compartidos para diferenciar visualmente carga, error y vacío, con contraste textual, sin depender solo del color. La tabla de calificaciones y sus filtros mantienen sus mensajes específicos; los guardados conservan confirmaciones concretas.
- `node --check` pasó para `portal/live.js`, `portal/grades-view.js` y `portal/manage-users.js`; balance CSS y `git diff --check` también. No se simularon fallos ni se validó con cuentas o base PostgreSQL real en esta ronda.

### Ronda 162

- Los estados en línea de entregas de tareas ahora comparten el patrón visual y accesible del Portal: carga cortés, ausencia de entrega como estado vacío y fallos como alerta. Los errores al guardar formularios se muestran dentro del formulario y se limpian al reintentar; los errores de confirmación de lectura aparecen junto al comunicado afectado. Se quitaron mensajes globales duplicados donde ya existe un mensaje visible específico.
- Se normalizó también el caso de cuentas sin módulos y se eliminó una rama vacía inalcanzable que quedaba después de que la vista ya retornaba al no tener filas. Así los vacíos se expresan en un solo punto por módulo.
- `node --check` pasó en `portal/live.js`, `portal/grades-view.js` y `portal/manage-users.js`; balance de llaves CSS y `git diff --check` pasaron. No se simularon fallos de red ni se probaron entregas con una cuenta real.

### Ronda 163

- Cuando una llamada autenticada devuelve 401 dentro de `app.html`, el portal ahora sustituye la entrada protegida del historial y redirige al acceso con un motivo de sesión terminada. La página de ingreso muestra un aviso específico y accesible para que la persona sepa por qué debe autenticarse de nuevo; no incluye datos sensibles en la URL.
- `node --check portal/live.js` y `git diff --check` pasaron. Se revisó estáticamente el flujo y el mensaje; no se simuló un vencimiento real de cookie ni se probó con sesiones de PostgreSQL.

### Ronda 164

- El Portal ahora abre en una vista Inicio en lugar de entrar automáticamente al primer módulo. Presenta las tres próximas fechas de tareas visibles, la calificación reciente más nueva que tenga materia/periodo/escala válidos, tres comunicados y el resumen gráfico de asistencia. Cada tarjeta permite saltar a su módulo; Inicio queda marcado como página actual en la navegación.
- Los datos se solicitan solo para módulos incluidos en la respuesta autorizada de `/api/me`, y cada API conserva su control de acceso del servidor. Los vacíos son explícitos, los fallos por módulo tienen reintento y la vista indica que usa registros recientes (máximo 200 por módulo). No se calculan estadísticas institucionales ni se muestran pagos en el resumen.
- La grilla se adapta al ancho disponible. `node --check` pasó para el frontend Portal, balance CSS y `git diff --check`; no se inició sesión real ni se probó con datos PostgreSQL en esta ronda.

### Ronda 165

- Se quitó la duplicación del encabezado de asistencia en Inicio: cuando hay registros, el propio resumen gráfico actúa como tarjeta y conserva su título descriptivo; los estados de error y sin datos mantienen un encabezado contextual y acceso al módulo.
- Se alineó el margen de esa tarjeta con la grilla del dashboard para evitar separación extra respecto de las demás tarjetas.
- `node --check portal/live.js` y `git diff --check` pasaron. No se pudo confirmar la composición visual en navegador ni con datos PostgreSQL reales en esta ronda.

### Ronda 166

- El gráfico de asistencia ahora cambia a dos filas por categoría en pantallas estrechas: etiqueta y conteo quedan juntos, y la barra ocupa todo el ancho debajo. Esto reduce el riesgo de que los textos largos compriman la comparación en móvil.
- Se añadieron colores del sistema para las barras en modo de colores forzados, de modo que el contraste alto del sistema mantenga visibles el fondo y el valor.
- La revisión estática de reglas CSS y `git diff --check` pasó. Falta verificar el resultado en un dispositivo móvil y lector de pantalla.

### Ronda 167

- La flecha del enlace “Explorar las cuatro sedes” ahora responde al foco de teclado igual que al puntero, con el foco visible del enlace.
- El modo `prefers-reduced-motion` elimina el desplazamiento de las tarjetas educativas y de la flecha; se conserva la señal de foco sin movimiento.
- Se verificó la presencia y balance de reglas CSS y se revisó el diff. Falta probar teclado y movimiento reducido en navegador.

### Ronda 168

- La portada ya no asegura que las inscripciones estén abiertas: el rótulo se cambió por “Información para familias”. El bloque sigue invitando a consultar admisiones 2027 y remite a confirmar directamente el proceso y sus condiciones vigentes.
- Búsqueda del texto anterior en archivos HTML/JS y revisión de la sección modificada: no quedan otras afirmaciones de “inscripciones abiertas”. No se verificó disponibilidad real con la institución, por lo que el sitio no la promete.

### Ronda 169

- Se corrigió la respuesta de ubicación en las FAQ: antes decía que las cuatro sedes estaban en Cartagena; ahora distingue Crespo, Concepción y Country en Cartagena de Indias, y Turbaco en Bolívar, como ya hace el directorio de la portada.
- Revisión del texto actualizado y del enlace a `#experiencias`; no se cambiaron direcciones ni teléfonos. Falta validar que los datos del directorio sigan vigentes con la institución.

### Ronda 170

- La FAQ de acceso al Portal ya refleja el login actual: identifica el prototipo y sus datos sintéticos, indica usar solo la cuenta de prueba creada por quien administra la demo, aclara que la recuperación por correo aún no está habilitada y enlaza directamente al acceso.
- Se eliminó la instrucción previa de pedir activación a una sede, que no coincide con el flujo del prototipo. Texto contrastado con `portal/index.html`; el enlace `portal/index.html` existe.

### Ronda 171

- La auditoría estática revisó 24 páginas HTML activas (sin copias de respaldo): resuelven los enlaces locales, los fragmentos dentro y entre páginas, y los recursos locales; no quedan rutas rotas en ese alcance.
- Se verificó una dependencia pendiente de salida: `README.md` identifica la URL canónica como provisional; `robots.txt` publica el sitemap en `beverlyhills-portal.vercel.app`; y Vercel añade `X-Robots-Tag: noindex, nofollow, noarchive` globalmente. No se habilitó indexación ni se sustituyó el dominio sin conocer el dominio final. Revisar canonicals, sitemap, robots y cabecera global juntos cuando se defina el dominio de publicación.

### Ronda 172

- El Portal heredado ahora usa `assets/logo-beverlyhills-180.png` en cabecera, credencial, instalación y boletín; el service worker precarga la misma variante. La imagen conserva la proporción y el mismo escudo que el archivo anterior, pero pesa 42 KB en vez de 489 KB (ahorro de 447 KB, cerca de 91 %). Para el uso detectado (hasta 64 px), 180×180 conserva más de 2× densidad de píxeles.
- La comparación visual confirmó que ambos archivos muestran el mismo escudo; el recurso pequeño además se ve más nítido que el PNG de 900×900 heredado. Pendiente comprobar el panel antiguo instalado/PWA en dispositivos reales.

### Ronda 173

- Se propagó la corrección geográfica a la tarjeta de cifras y al texto de Open Graph de la portada, `nosotros.html`, `nosotros/sede.html` y `nosotros/historia.html`: el directorio presenta tres sedes en Cartagena de Indias y una en Turbaco, Bolívar.
- La página interna de sedes dejó de afirmar aulas climatizadas y recursos digitales sin respaldo en el directorio; ahora invita a confirmar direcciones, teléfonos y servicios con el colegio antes de desplazarse.
- Revisión de contenido HTML: no quedan frases que ubiquen las cuatro sedes en Cartagena. Se alinearon estos textos con el directorio publicado; la vigencia externa de sus datos aún requiere confirmación institucional.

### Ronda 174

- El asistente del sitio ahora describe el Portal según su login real: prototipo, datos sintéticos, cuenta de demostración creada por el administrador y sin recuperación por correo. Se quitó la promesa de activación/recuperación mediante la sede.
- La respuesta de sedes distingue Cartagena de Indias y Turbaco, evita repetir una sola dirección de Crespo sin contexto y lleva “Ver sedes y contacto” al directorio `#experiencias`, no al pie de página.
- Se contrastó el texto con `portal/index.html` y las ubicaciones del directorio; `node --check js/assistant-data.js` y revisión de `href`/IDs quedan como validación de esta ronda.

### Ronda 175

- Se eliminó un `if (topic.portal)` vacío que anidaba accidentalmente la condición siguiente; por eso los enlaces de Instagram/Facebook del tema de redes no se renderizaban. La condición social ahora es independiente.
- Las respuestas de Portal y Sedes/Contacto ya no adjuntan el WhatsApp genérico de Crespo. El primero remite solo al acceso de prueba; el segundo usa el enlace al directorio para que la persona elija sede.
- Validación de sintaxis con `node --check js/assistant.js`; comprobación estática de las tres ramas (`social`, `portal`, `contacto`). Falta comprobar las respuestas en navegador y confirmar los contactos con el colegio.

### Ronda 176

- La página pasó de “Conoce el proceso de admisiones” a “Cómo consultar sobre admisiones” para expresar que es una orientación, no un proceso oficial confirmado. El CTA de WhatsApp también nombra la consulta.
- Se eliminó la segunda advertencia sobre disponibilidad y condiciones: la nota orientativa ya comunica que deben confirmarse con el colegio.
- Se revisaron título, H1, CTA y advertencia final; `git diff --check` queda como validación estática de contenido.

### Ronda 177

- El botón principal de la sección de admisiones en portada ahora dice “Cómo consultar admisiones” y enlaza a la página con ese mismo enfoque; antes decía “Conoce admisiones”, sin anticipar que el destino ofrece una orientación.
- Se verificó el enlace `admisiones.html`, su H1 correspondiente y el diff sin errores de espacios.

### Ronda 178

- La página interna “Nuestras Sedes” ahora enlaza al directorio de la portada para que la persona encuentre los contactos de WhatsApp por sede sin replicar números en dos lugares.
- Se validó el destino `../index.html#experiencias` contra el ID de la portada y su presencia de enlaces telefónicos/WhatsApp; queda pendiente confirmar la vigencia de esos contactos.

### Ronda 179

- Se compararon las seis opciones del directorio WhatsApp con los teléfonos mostrados, sus enlaces `tel:` y destinos `wa.me`: Crespo Preescolar/Primaria-Bachillerato comparten el número esperado; Concepción, Country y Turbaco corresponden a sus números; el alterno de Turbaco solo aparece como llamada, etiquetado expresamente como alterno.
- No se cambió ningún dato de contacto porque la consistencia del HTML no demuestra que los números sigan vigentes. Esa confirmación requiere una fuente institucional actual; las direcciones y los resultados de Google Maps también permanecen pendientes de inspección externa.
- Verificación estática en `index.html` y `nosotros/sede.html`; `git diff --check` no reportó errores en los archivos revisados. Pendiente abrir el sitio en móvil/escritorio y probar marcación, WhatsApp y destinos de mapa.

### Ronda 180

- Se revisaron los 37 fragmentos locales de portada y el fragmento de `nosotros/sede.html`; todos encuentran un `id` correspondiente en su mismo documento.
- Se comprobaron los destinos relativos a archivos del repositorio: 78 en portada y 13 en la página interna de sedes; todos existen. Los enlaces externos y su destino real no quedan validados por esta comprobación.
- Validación estática con PowerShell sobre `href` e `id`; no se modificó navegación al no encontrar enlaces rotos. Próximo paso de mayor valor: inspección del Portal en ejecución y revisión de sus datos/estados, además de la vista visual del directorio en móvil y escritorio.

### Ronda 181

- Revisé el flujo de resumen y calificaciones del Portal: el promedio se presenta como simple, identifica escala 0–5, muestra cantidad por materia, ofrece tabla equivalente y advierte que no es boletín oficial; los límites de 200 registros también se comunican. El resumen de asistencia aclara que sus barras son conteos, no porcentajes.
- Revisión estática de `portal/live.css`: filtros de notas pasan a una columna en móvil; tablas tienen desplazamiento horizontal; gráficos tienen alternativa para modo de colores forzados; el tablero usa columnas adaptables. No encontré un defecto visual demostrable por código para corregir a ciegas.
- La inspección en navegador local quedó bloqueada por permisos de socket del entorno: la pestaña de vista previa devolvió `ERR_CONNECTION_TIMED_OUT` y la comprobación local informó que el acceso al socket no estaba permitido. El servidor temporal se cerró. La revisión visual solicitada por el backlog sigue pendiente.
- Próxima ronda: abrir el sitio mediante un navegador/servidor local permitido y capturar Portal y directorio a móvil/escritorio; comparar el render con el CSS y ajustar solo con evidencia.

### Ronda 182

- Corregí el ciclo de asignación de cuentas de estudiante: al retirar su vínculo, la API libera `students.user_id` dentro de la misma transacción; al volver a asignar una cuenta a un perfil sin dueño, vuelve a enlazar ambos campos antes de crear el acceso.
- La ruta bloquea usuario y perfil durante la operación, rechaza vincular una cuenta estudiante a otro perfil propio y evita reclamar un perfil que otra cuenta ya tomó. Así no queda un vínculo de propiedad obsoleto que bloquee futuras asignaciones.
- Verificación estática: `node --check server/index.js` y `git diff --check` sin errores. No se ejecutó la integración PostgreSQL; sigue pendiente probar retiro/reasignación con la base local de demostración antes de producción.

### Ronda 183

- La confirmación de borrado del Portal ahora explica que eliminar una tarea borra también las entregas enviadas por estudiantes y que la acción no se puede deshacer. Otros registros también muestran que el borrado es irreversible.
- Hallazgo verificado en `server/migrations/001.sql`: `submissions.task_id` tiene `ON DELETE CASCADE`; la acción de la interfaz llama a `DELETE /api/records/:module/:id`. El aviso queda antes de ejecutar esa solicitud.
- Verificación estática: `node --check portal/live.js` y `git diff --check` sin errores. No se ejecutó el flujo contra PostgreSQL.

### Ronda 184

- El retiro de una asignación de una cuenta estudiante ahora explica que el perfil y su historial se conservan para poder reasignarlos; el directorio de asignaciones incluye el rol para mostrar esta advertencia solo al caso correspondiente.
- El formulario de creación de perfil aclara que, si la cuenta ya tenía un perfil, debe volver a vincularse desde «Asignaciones» para conservar su historial, evitando inducir una creación duplicada tras retirar un vínculo.
- `node --check` pasó para `server/index.js` y `portal/manage-users.js`. La comprobación de flujo con PostgreSQL sigue pendiente.

### Ronda 185

- Las respuestas de tareas se mostraban con `textContent` (sin interpretar HTML, conservando separación del contenido), pero el CSS colapsaba sus saltos de línea. La tarjeta ahora preserva párrafos y permite ajustar palabras o cadenas largas en pantallas estrechas.
- Revisión de la ruta `/submit`: la consulta está ligada al estudiante del registro de tarea visible; los roles no estudiantes solo leen y la escritura requiere sesión con rol `estudiante`. No se encontró una ruta directa para consultar una tarea fuera del ámbito devuelto por `visible()`.
- `node --check portal/live.js` pasó; revisión estática confirma `textContent`, la clase de formato y la consulta filtrada por `task_id` y `student_id`. La revisión en navegador sigue pendiente por la restricción local de sockets.

### Ronda 186

- `/api/me` expone a la sesión autenticada su expiración absoluta del servidor. El cliente vacía el contenido privado y vuelve al acceso tras 30 minutos sin interacción o al llegar a ese límite de ocho horas.
- El bloqueo detecta interacción de teclado, puntero, clic, entrada y desplazamiento; al volver a una pestaña verifica el tiempo aunque los temporizadores del navegador se hayan pausado. La página informa los límites antes de consultar datos.
- `node --check` pasó para el servidor y el cliente; revisión estática confirma que el guard inicia tras `/api/me`, se instala una sola vez y redirige al aviso de sesión vencida. No se midieron tiempos reales con sesión ni PostgreSQL en ejecución.

### Ronda 187

- Mientras hay actividad en el Portal, el cliente valida `/api/me` como máximo cada cinco minutos; si el servidor ya invalidó la sesión, borra el DOM privado y redirige al acceso. Esto alinea la expiración local con la inactividad que mide realmente el servidor.
- Al volver a una pestaña se comprueba el límite local y, cuando corresponde, se verifica la sesión. El temporizador local sigue cerrando la vista a los 30 minutos sin interacción y usa la expiración absoluta que entrega PostgreSQL.
- `node --check` pasó para `portal/live.js` y `server/index.js`. La verificación con sesión PostgreSQL y la prueba de temporizadores en navegador quedan pendientes.

### Ronda 188

- La revisión de formularios dinámicos confirmó que campos de datos, filtros y asignaciones quedan asociados con etiquetas HTML envolventes; no requirió cambios de accesibilidad.
- Las asignaciones repetidas ahora son idempotentes: solo una inserción/eliminación efectiva revoca sesiones y crea auditoría. Retirar una asignación que no existe ya no libera `students.user_id` accidentalmente. La API indica `changed` en la respuesta para distinguir si hubo modificación.
- `node --check server/index.js` pasó; revisión del bloque confirma que `rowCount` controla revocación, auditoría y liberación de identidad. La concurrencia y persistencia requieren validar con PostgreSQL.

### Ronda 189

- Las tarjetas de tareas ahora muestran «Entrega recibida» o «Sin entrega registrada» sin abrir cada una. El estado se calcula en la consulta desde la fila de entrega asociada al perfil de esa tarea y se incluye solo dentro del conjunto de registros que el servidor ya autorizó.
- Al guardar una respuesta, la tarjeta actualiza su estado al instante; estudiantes con entrega existente ven de entrada la acción «Editar respuesta enviada». Las etiquetas incluyen texto, así que no dependen únicamente del color.
- `node --check` pasó para cliente y servidor; revisión estática confirma `EXISTS` filtrado por tarea y estudiante, estado textual y actualización al guardar. Revisión visual y consulta real de PostgreSQL pendientes.

### Ronda 190

- El estado de entrega no es en tiempo real: las tareas se consultan al entrar a la sección y la API limita el resultado a 200 en orden descendente de registro. La pantalla ahora informa ese alcance y tiene «Actualizar tareas» para recargar datos.
- Revisé el flujo de guardado/edición y borrado: guardar actualiza el estado local; volver a renderizar tareas (incluido el botón de actualización) recalcula el indicador desde PostgreSQL; eliminar una tarea ya advierte sobre las entregas en cascada.
- La revisión detectó una asignación accidental de `sessionGuardStarted=false` en acciones de filtros de asistencia, introducida junto con el estado global; la retiré para que limpiar/aplicar filtros no permita instalar un segundo guard de sesión en una repetición de inicio.
- `node --check` pasó para `portal/live.js` y `server/index.js`; comprobación estática confirma el límite 200, el botón de recarga, el filtrado de entrega por tarea/estudiante y que solo la declaración inicial establece el estado del guard.

### Ronda 191

- Confirmé el límite de calificaciones de extremo a extremo: la API autoriza el `studentId`, aplica materia/periodo en SQL y trae 201 filas solo para detectar exceso; la interfaz conserva las 200 de mayor ID (orden descendente) y muestra el aviso de recorte. El promedio, tabla y CSV usan ese mismo conjunto filtrado.
- La interfaz también valida que cada fila corresponda al estudiante elegido y descarta metadatos inválidos antes de calcular. No encontré mezcla entre perfiles ni error en el cálculo que justificara cambiarlo.
- `node --check portal/grades-view.js` y `node --check server/index.js` pasaron; la revisión de filtros se hizo por inspección estática, sin consulta real a PostgreSQL. Sigue pendiente la revisión visual del gráfico en navegador.

### Ronda 192

- El módulo de pagos ahora muestra en el listado y en el formulario una advertencia contextual: sus valores son sintéticos, no representan cobros/saldos/comprobantes oficiales y no procesan pagos. Antes solo se veía el aviso general del prototipo.
- Confirmé por roles que `admin` y `tesorería` pueden registrar pagos; acudiente puede consultar los de perfiles asignados, mientras estudiante/docente no tienen el módulo financiero. El aviso aplica a cualquiera que llegue a la pantalla.
- `node --check portal/live.js` pasó; comprobación estática confirma que la advertencia se inserta tanto en `render()` del módulo como en `editor()` y tiene texto legible con fondo diferenciado. La inspección visual del navegador sigue pendiente.

### Ronda 193

- El servidor valida coherencia entre estado y vencimiento de pagos con fecha de Bogotá: `vencido` requiere fecha anterior a hoy; `pendiente` no admite fecha pasada; `pagado` puede quedar marcado manualmente sin afirmar que se procesó una transacción.
- El formulario explica esas reglas junto al selector de estado y las conecta con `aria-describedby`. Se mantiene la advertencia financiera de demostración y no se añadió pasarela ni comprobante.
- `node --check` pasó para validación y campos dinámicos; inspección estática confirma que el servidor aplica el control y que el formulario anuncia la ayuda accesible. No se ejecutó una prueba de base de datos.

### Ronda 194

- El servidor ya decodificaba la ruta, rechazaba `..`, aplicaba un allowlist de archivos/extensiones y restringía recursos del portal. La inspección no encontró una ruta de traversal directa ni enlaces simbólicos en carpetas públicas.
- Añadí resolución canónica antes de leer: el candidato debe permanecer bajo la raíz del proyecto y su ruta real debe coincidir con la ruta solicitada. Así un enlace simbólico futuro no puede hacer que un nombre permitido apunte a otro archivo.
- `node --check server/index.js` pasó; revisión estática confirma allowlist + límite de raíz + rechazo de ruta no canónica antes de `readFile`. No se ejecutaron solicitudes HTTP porque este entorno bloquea sockets locales.

### Ronda 195

- El historial de pagos ahora pagina de 200 en 200 con controles anterior/siguiente y rango de filas. La lista explica el límite; pagos nuevos regresan a la primera página y al borrar la última fila de una página todavía se puede volver atrás.
- El servidor obtiene una fila extra para detectar si sigue habiendo resultados y devuelve `{items, hasMore, offset, pageSize}`. El desplazamiento debe ser múltiplo de 200, no puede superar un millón y la consulta conserva el filtro de acceso por rol/perfil; no se envía el historial completo a la vez.
- `node --check` pasó para `server/index.js` y `portal/live.js`; revisión estática confirma respuesta paginada, límite de filas, validación del offset y controles con estado deshabilitado en extremos. La integración con PostgreSQL y revisión visual siguen pendientes.

### Ronda 196

- Reemplacé la paginación financiera por `OFFSET` por cursores sobre el ID del último registro visible. Una inserción nueva al principio ya no desplaza páginas abiertas ni hace que registros se repitan u omitan por el cambio de desplazamiento.
- El servidor valida el cursor como ID entero serial, mantiene el límite de 200 + una fila de detección y conserva el filtro de acceso por perfil/rol. El cliente guarda cursores al avanzar y retrocede por los ya visitados; crear un pago reinicia el historial a la primera página.
- `node --check` pasó para servidor y cliente; revisión estática confirma la condición `id < cursor`, la validación del cursor y el estado de navegación. No se ejecutó PostgreSQL.

### Ronda 197

- La navegación por cursor también bloquea clics repetidos mientras una página carga; así un doble clic rápido no avanza dos páginas con el mismo cursor.
- `node --check` pasó para ambos archivos. Revisión estática confirma que los botones se deshabilitan durante el cambio y se restauran si el control sigue montado. El flujo todavía requiere validación interactiva con base de datos en ejecución.

### Ronda 198

- El servidor ya no permite reasignar a otro estudiante una tarea que tenga entregas: informa que se cree una tarea nueva para el nuevo perfil y conserva intacto el historial existente.
- Guardar una entrega bloquea la fila de la tarea y vuelve a verificar estudiante y acceso justo antes del `INSERT/UPDATE`. Si una reasignación concurrente cambió el perfil desde que se abrió la lista, la entrega se rechaza; la transacción serializa esta ruta con la edición del registro.
- `node --check server/index.js` pasó; revisión estática confirma ambos `FOR UPDATE`, la consulta de existencia de entregas antes de cambiar perfil y la revalidación de acceso antes de persistir. La concurrencia necesita validación con PostgreSQL real.

### Ronda 199

- La sección de admisiones de portada ahora explica tres acciones concretas: consultar nivel/jornada/disponibilidad, programar una visita y confirmar información vigente con el colegio.
- Añadí una nota visible que aclara que el recorrido es orientativo, no inicia una inscripción ni garantiza cupo; no se inventan requisitos ni condiciones.
- La revisión estática confirmó que cada afirmación coincide con `admisiones.html`, y que los enlaces externos con `target="_blank"` del sitio incluyen `rel`; las imágenes HTML revisadas declaran `alt`. Revisión visual móvil/escritorio pendiente.
### Ronda 200

- Una auditoría del portal encontró que el gráfico de calificaciones ya está implementado: agrupa las calificaciones cargadas por materia, muestra promedio simple sobre escala 0–5, cantidad de notas y escala textual. Incluye tabla detallada equivalente y exportación CSV de las filas filtradas.
- Confirmé en el cableado que estudiante, materia y periodo viajan al endpoint; en el servidor las consultas se limitan por perfil autorizado y filtran materia/periodo. El frontend descarta registros de otro estudiante, escalas inválidas y periodos fuera de 1–4. Esto confirma el diseño en el código; no sustituye pruebas de integración con PostgreSQL.
- Marqué ese entregable como implementado y eliminé una definición CSS duplicada de la nota de admisiones, conservando la versión con borde y fondo más claros.
### Ronda 201

- La inspección del flujo de calificaciones confirmó que el selector recibe perfiles visibles para el rol; `GET /records/notas` exige `studentId`, verifica `access()` y aplica filtros de materia y periodo en la consulta del servidor antes de devolver registros.
- Actualicé el backlog para reflejar que filtros y gráfico accesible ya están implementados. No marqué como completada la integración real: quedan pendientes las pruebas de aislamiento con PostgreSQL y revisión interactiva con cuentas de distintos roles.
- `git diff --check` no reportó errores en los archivos del cambio.
### Ronda 202

- El Portal permite descargar en CSV los registros de asistencia que la cuenta ya está viendo después de aplicar filtros; el archivo incluye nombre, grado, sede, fecha y estado, sin copiar el detalle libre del registro.
- El aviso identifica el límite de hasta 200 filas y recuerda guardar el archivo en privado. El escape de campos neutraliza valores que Excel podría interpretar como fórmulas. La API sigue siendo la fuente y el control de acceso; la exportación no acepta un conjunto de filas aportado por el cliente.
- La exportación del boletín oficial sigue pendiente: el Portal aclara que sus calificaciones no son un boletín oficial y no se presentó este CSV como tal. Falta probar descarga con cuentas y datos reales.
### Ronda 203

- La búsqueda local ahora tolera errores de una letra en términos de 5–7 caracteres y hasta dos en términos de 8 o más; los términos cortos conservan coincidencia exacta para evitar ruido. Se mantiene la normalización de tildes y no se envía texto a servicios externos.
- `node --check js/site-search.js` y `git diff --check` pasaron. Falta revisar pertinencia en navegador con consultas reales de familias y validar visualmente los estados de resultados.
### Ronda 204

- Los resultados exactos ahora aparecen antes de las coincidencias aproximadas. El anuncio accesible comunica cuántos resultados dependen de tolerar posibles errores de escritura, para que la familia pueda reconocer por qué aparecen.
- `node --check js/site-search.js` y `git diff --check` pasaron. La calidad de relevancia todavía requiere observación en navegador con consultas habituales.
### Ronda 205

- Comprobé los 24 destinos del índice de búsqueda: existen todos los archivos locales y los cinco fragmentos apuntan a IDs presentes en la portada.
- La comprobación es estática; no confirma el comportamiento del servidor al publicar ni el destino final de enlaces externos.
### Ronda 206

- La comparación aproximada del buscador ahora trata el intercambio de dos letras contiguas como un solo error, además de omisiones/sustituciones; esto cubre un error de escritura frecuente en palabras como «primaria».
- Las coincidencias afectadas siguen identificadas en el anuncio y aparecen después de las exactas. Comprobaciones directas del algoritmo pasaron: transposición de «primaira» a «primaria», sustitución simple y rechazo de una diferencia mayor al límite; también pasaron `node --check js/site-search.js` y `git diff --check`. Falta validar relevancia en navegador.
### Ronda 207

- La consulta se separa por signos de puntuación y símbolos igual que el índice local. Ahora «¿admisiones?», «Turbaco,» y «Básica primaria.» producen términos normalizados útiles en vez de buscar puntuación literal.
- `node --check js/site-search.js`, comprobación directa de esas tres entradas y `git diff --check` pasaron. Falta probar la interacción del formulario en navegador.
### Ronda 208

- Cada tarjeta que depende de tolerancia tipográfica ahora incluye la etiqueta visible «Coincidencia aproximada» junto a su categoría; las coincidencias exactas conservan su etiqueta normal. El texto queda dentro del enlace y está disponible también al recorrer con lector de pantalla.
- `node --check js/site-search.js` y `git diff --check` pasaron. Falta revisar apariencia y lectura en navegador.
### Ronda 209

- El estado sin resultados del buscador ofrece ahora un enlace directo «Ver sedes y canales de contacto» hacia el directorio de la portada; el anuncio `role=status` también sugiere esa alternativa además de limpiar filtros.
- Confirmé estáticamente que `#experiencias` existe en la portada. `node --check js/site-search.js` y `git diff --check` pasaron; falta revisar interacción con lector de pantalla en navegador.
### Ronda 210

- Corregido el caso en que una consulta con solo signos (p. ej. «??») dejaba cero términos y mostraba todas las páginas como si fueran coincidencias. Ahora pide una palabra o un filtro.
- Si hay tema/nivel seleccionados, esos filtros siguen funcionando aunque el texto no contenga palabras buscables; el anuncio aclara que se aplicaron solo los filtros.
- `node --check js/site-search.js` y `git diff --check` pasaron. Falta confirmar la interacción con el lector de pantalla en navegador.
### Ronda 211

- Corregido un selector CSS demasiado amplio: ocultaba todas las etiquetas dentro del formulario, incluidas Tema y Nivel. Ahora solo se oculta visualmente la etiqueta accesible del campo de búsqueda; las etiquetas de los filtros conservan su disposición visible.
- Revisión estática de la cascada confirmó que `site-search-filters label` vuelve a definir su `display:grid` y ya no hereda posicionamiento/clipping de la regla de etiqueta oculta. Falta revisar visualmente a 320 px, escritorio y zoom.
### Ronda 212

- La regla global de foco visible ahora incluye `select` y `textarea`, además de enlaces, botones, campos y resúmenes. Los filtros Tema/Nivel del buscador y los controles de formulario reciben la misma indicación de foco de 3 px con contraste institucional.
- `git diff --check` pasó. La confirmación visual del foco en los estados del navegador queda pendiente.
- `git diff --check` primero detectó CRLF en líneas modificadas de `site.css`; normalicé esos finales de línea y repetí la comprobación, que quedó limpia.
### Ronda 213

- Medí contraste de los tokens declarados del buscador: etiquetas 13.66:1, texto del campo 15.87:1, borde del campo 4.44:1, texto del botón 12.65:1, foco 14.61:1 y texto descriptivo 8.94:1 en los fondos indicados por la paleta.
- Todos superan 4.5:1 para texto pequeño; el borde también supera 3:1 como indicador no textual. Es cálculo de colores declarados sobre extremos claros del fondo, no una inspección de cada estado renderizado ni una auditoría WCAG completa.
### Ronda 214

- Concilié el backlog con la portada actual: el índice visual de admisiones ya está implementado en tres pasos, remite a la página detallada y esta ofrece contacto y aclara que el recorrido orienta, no inicia inscripción ni garantiza cupo.
- Marqué como implementado el contenido, manteniendo pendiente explícita la revisión visual y de interacción en navegador.
### Ronda 215

- El directorio aclara ahora que horarios de atención y visitas deben confirmarse por WhatsApp en la ficha de cada sede. No publica horas estimadas ni afirma que el esquema sea un mapa exacto.
- Revisé el contenido actual: teléfonos, direcciones, WhatsApp y consultas de Maps están presentes; faltan horas oficiales verificadas y revisar los destinos reales de mapa en navegador. `git diff --check` pasó.
### Ronda 216

- Los enlaces telefónicos de la portada ahora tienen nombres accesibles con acción y sede; se diferencia el teléfono alterno de Turbaco. El nombre también conserva el número, útil en listas de enlaces de lector de pantalla.
- Revisión estática encontró 7 enlaces `tel:` y los 7 tienen `aria-label`; `git diff --check` pasó. No se verificó si las líneas siguen activas.
### Ronda 217

- Revalidé los 7 enlaces telefónicos después de añadir sus nombres accesibles: cada `aria-label` identifica la sede/acción e incluye el mismo número que el destino `tel:`. El alterno de Turbaco se distingue tanto en el directorio como en el cuadro de contacto rápido.
### Ronda 218

- Las FAQ de visita ahora enlazan al directorio de contactos por sede; la respuesta sobre grado/edad enlaza a niveles y orienta a pedir confirmación por WhatsApp en la sede elegida. No se afirma una equivalencia edad-grado fija.
- Revisión estática confirma los destinos `#experiencias` y `#niveles` en la portada; `git diff --check` pasó. Las respuestas siguen funcionando como `<details>` sin JavaScript.
### Ronda 219

- Los enlaces `tel:` de las fichas de sede tienen ahora área táctil mínima de 44 px de alto, igual que los botones Copiar y los enlaces de Maps/WhatsApp; el número sigue visible y subrayado.
- Revisión estática confirma `min-height:44px` en el enlace telefónico. `git diff --check` detectó finales CRLF en reglas añadidas previamente en esta hoja; normalicé solo esos finales y repetí la comprobación sin errores. No se midió el tamaño renderizado en navegador.
### Ronda 220

- El brillo blanco radial de los encabezados de sede podía quedar detrás del texto y componer fondos con contraste insuficiente. Reduje solo su alfa de `#39` a `#1f`; con las cuatro mezclas más claras calculadas, el contraste texto blanco/fondo es 9.02:1 Crespo, 5.27:1 Concepción, 5.07:1 Country y 5.00:1 Turbaco.
- El cálculo usa la mezcla de alfa completa sobre el extremo más claro de cada color base, una comprobación conservadora de los tokens declarados; no sustituye medir píxeles renderizados. `git diff --check` pasó.
### Ronda 221

- Reordené la portada para que el hero con H1 preceda al recorrido educativo con H2. Antes el lector de pantalla encontraba el H2 del recorrido antes del H1 principal.
- La revisión estática confirma la secuencia inicial H1 → H2 y conserva los IDs `inicio`, `niveles` y `experiencias`. `git diff --check` pasó; queda revisar el orden visual a móvil y escritorio.
### Ronda 222

- Tras reordenar el hero, revisé los destinos de fragmento de la portada: 74 IDs únicos y 39 referencias internas; no hay fragmentos sin destino.
- Es una comprobación estática del HTML actual; no valida que el ancla quede visible bajo la navegación fija en todos los tamaños.
### Ronda 223

- Revisé el efecto estático del orden nuevo: el hero conserva `min-height:100svh` y las acciones que enlazan a `#inicio` permanecen en ese hero; el recorrido educativo aparece después como sección siguiente. No hay dependencias de orden detectadas en scripts.
- No hice otro cambio visual porque la definición del hero ocupa al menos una pantalla y el orden semántico H1→H2 queda correcto. Sigue pendiente confirmarlo con renderizado real en móvil/escritorio.
### Ronda 224

- Revisión estática de los botones de portada encontró 0 controles sin texto visible y sin `aria-label`. Los botones de icono/cierre usan nombres explícitos; los botones con texto conservan su nombre visible.
- Junto con la revisión anterior, el HTML actual tampoco contiene enlaces `href="#"` ni destinos vacíos. Esto no valida la experiencia con lector de pantalla en navegador.
### Ronda 225

- Revisé consistencia de año: las llamadas a admisiones 2027 coinciden entre portada y metadatos; los enlaces académicos de calendario/manual 2026 se refieren a documentos del año lectivo previo y no cambian el periodo de admisión.
- Actualicé el backlog de FAQ para distinguir la interacción ya implementada (cinco elementos `<details>`, enlaces normales que funcionan sin JS) de la validación institucional pendiente del contenido.

### Ronda 226

- Corregí la transición del menú móvil cuando el ancho de la ventana cruza a escritorio con el panel abierto: se cierra, restaura `aria-expanded`, `aria-hidden`, `inert` y el bloqueo de scroll, y el foco pasa al primer control visible de la navegación de escritorio (con marca como alternativa).
- La comprobación estática confirma que el breakpoint coincide con CSS (`1180px`) y que el foco no se devuelve al botón hamburguesa, que queda oculto en escritorio. `node --check js/main.js` y `git diff --check -- js/main.js MEJORAS-SITIO-BACKLOG.md` se ejecutaron; la revisión visual interactiva sigue pendiente.

### Ronda 227

- El límite de foco del diálogo móvil ahora escucha `focusin` en `document`; antes estaba en el propio panel y no podía detectar que un script llevara el foco hacia un elemento externo. Si el menú está abierto, el foco externo vuelve al botón Cerrar.
- `node --check js/main.js` y `git -c core.whitespace=cr-at-eol diff --check -- js/main.js` pasaron. No se pudo completar renderizado interactivo: el navegador no conectó con el servidor local y bloqueó `file://` por política; queda pendiente la prueba visual real.

### Ronda 228

- Hice tolerante el script de sugerencias de `404.html` a rutas con porcentajes/UTF-8 mal formados: intenta decodificar la ruta y, si falla, continúa con el texto codificado. Los enlaces de navegación del 404 dejan de depender de una decodificación exitosa.
- Verificación estática confirma que la ruta se define primero sin decodificar y que la decodificación queda protegida por `try/catch`; el HTML muestra siempre su navegación estática. No se pudo hacer comprobación renderizada por las restricciones del navegador local ya registradas.
### Ronda 229

- Quité el rebote infinito del número 404: era decorativo, repetitivo y no tenía control de pausa. La página de error conserva su jerarquía visual y el código 404 se entiende igual sin animación. Las transiciones de enlaces siguen respetando `prefers-reduced-motion`.
- Revisión del CSS del 404 confirma que no queda animación automática; validé el script inline y `git diff --check` (reconociendo CRLF configurado) en los archivos de esta ronda. La revisión renderizada sigue pendiente por la restricción de navegador registrada.
### Ronda 230

- Añadí “Saltar al contenido” a las pantallas de ingreso y de Portal BHS. Los destinos `main#contenido` reciben foco programático (`tabindex="-1"`) y el enlace aparece al enfocarlo por teclado.
- La revisión estática excluye respaldos y confirma que ambas páginas del Portal ahora tienen idioma, título, un encabezado principal, un `<main>` y skip link. Revisé también la declaración de foco en `portal/live.css`; queda pendiente inspección renderizada.
### Ronda 231

- Eliminé la apertura automática del diálogo de admisiones (antes aparecía a los 700 ms o inmediatamente con movimiento reducido). Conservé el contenido y añadí en el hero un control explícito “Ver invitación de admisiones”, con nombre accesible, relación al diálogo y área táctil mínima de 44 px.
- Verifiqué estáticamente que el diálogo ya solo se abre desde ese control, que el cierre y el enlace a admisiones continúan disponibles, y que `js/main.js` compila. La vista renderizada sigue pendiente por la limitación de navegador local; no atribuyo comprobación visual a este cambio.
### Ronda 232

- Localicé los promedios de notas para español de Colombia: el gráfico, su `aria-valuetext` y la tabla ahora presentan coma decimal (p. ej., `4,5 / 5`). El CSV conserva punto decimal y valores numéricos para no cambiar su salida.
- `node --check portal/grades-view.js` pasó; comprobé el formato `es-CO` (`4,5`) y revisé que el exportador siga usando `toFixed(1)`. La revisión visual y con lector de pantalla aún está pendiente.
### Ronda 233

- Sincronicé el botón “Limpiar materia y periodo” con el estudiante seleccionado, la materia escrita y el periodo elegido. Antes quedaba deshabilitado al empezar sin filtros y no se actualizaba al modificar campos; ahora se habilita cuando hay filtros y vuelve a deshabilitarse al limpiarlos o al no haber estudiante.
- `node --check portal/grades-view.js` pasó. La revisión estática confirma actualización por `input`, `change`, selección de estudiante y limpieza explícita; falta validar el estado visual en navegador.
### Ronda 234

- Al cambiar el estudiante seleccionado, se limpian materia y periodo antes de guardar los nuevos filtros y consultar las notas. Esto evita reutilizar el nombre de una materia del perfil anterior y mostrar un vacío engañoso; al volver a la sección sin cambiar estudiante, las preferencias aún se conservan.
- `node --check portal/grades-view.js` pasó. La revisión estática confirma el orden limpiar → sincronizar botón → guardar estado → consultar; falta validar la interacción con perfiles diferentes en navegador.
### Ronda 235

- Aclaré el gráfico sin filtro de periodo: muestra todos los periodos y combina las calificaciones visibles. La ayuda especifica que cada barra es media aritmética sin ponderación, con escala 0–5 y número de notas. Evita confundirla con un boletín o con un promedio ponderado.
- `node --check portal/grades-view.js` pasó; la inspección estática confirma que el texto distingue el filtro de periodo y describe el cálculo mostrado. Falta revisión visual y contraste con datos de prueba en navegador.
### Ronda 236

- Revisé imágenes en las 25 páginas HTML actuales: todas declaran `alt`, `width` y `height`. Inspeccioné también generadores visuales del hero, mosaico, tarjetas sociales y visor; usan imágenes decorativas con `alt=""` dentro de regiones no informativas o texto alternativo descriptivo/de respaldo.
- La búsqueda completa solo encontró usos de `assets/logo-beverlyhills.png` en documentación histórica, respaldos y archivos temporales; el sitio actual usa variantes 180/360. No quité el archivo porque los paquetes históricos/README aún lo referencian y no es posible afirmar que sea descartable desde el sitio activo.
### Ronda 237

- Separé errores de red de fallos al interpretar la respuesta JSON en el cliente API del Portal. Si `fetch` falla, el mensaje pide revisar conexión; si el servidor responde con HTML, JSON roto o cuerpo vacío, ahora pide recargar y volver a intentar más tarde. Los abortos se siguen propagando sin convertirse en errores de usuario.
- `node --check portal/live.js` y `git -c core.whitespace=cr-at-eol diff --check -- portal/live.js` pasaron. No hice prueba contra un servidor real en esta ronda.

### Ronda 238

- Endurecí la lectura de páginas de pagos en Portal BHS: el cliente rechaza respuestas JSON incompletas o incoherentes (lista `items`, máximo de 200 registros, `hasMore` booleano y cursor `nextBefore` válido y consistente). Si la estructura no coincide, presenta un mensaje específico y permite reintentar, en vez de mostrar una página vacía como si fuera real.
- `node --check portal/live.js` y `git -c core.whitespace=cr-at-eol diff --check -- portal/live.js` pasaron. La validación se basa en el contrato de la ruta del servidor; no se probó con API desplegada ni con navegador en esta ronda.
### Ronda 239

- Corregí la pausa persistente de movimiento en la hoja activa `css/site.css`: ahora elimina animaciones y transiciones mientras la preferencia está activa, en lugar de dejar animaciones infinitas suspendidas en mitad del ciclo. Las reglas existentes mantienen visibles los elementos que normalmente aparecen por revelado animado y dejan el desplazamiento sin suavizado.
- `node --check js/site-quality.js` y `git -c core.whitespace=cr-at-eol diff --check -- css/site.css` pasaron. No hice revisión en navegador; falta comprobar visualmente el cambio de preferencia, menú y asistente.

### Ronda 240

- Intenté inspeccionar en navegador la ronda 239. La pestaña cargó una página de Divertiarte desde `127.0.0.1:5500`, no la portada BHS de este worktree; al abrir `127.0.0.1:8765` no pude confirmar la respuesta y PowerShell informó que el entorno bloqueó el acceso al socket local. Detuve el servidor estático iniciado para la comprobación. Por ello la inspección visual de la pausa sigue pendiente y este intento no cuenta como validación de BHS.

### Ronda 241

- Revisé las 25 páginas HTML vigentes con comprobaciones estáticas acotadas: rutas y fragmentos internos existentes (0 rotos); idioma, título, `main`, un `h1`, texto alternativo de imágenes y nombre de botones (sin faltantes detectados); enlaces `target="_blank"` con `rel="noopener"` (0 omisiones).
- Estas comprobaciones no demuestran conformidad WCAG completa ni sustituyen lectura con tecnologías de asistencia, contraste, comportamiento real o validación en navegador. La revisión visual de la ronda 239 sigue pendiente por el problema de preview documentado en la ronda 240.
### Ronda 242

- Actualicé los cinco enlaces de ubicación del directorio: ahora abren “Cómo llegar en Google Maps” con la dirección existente como destino. El texto visible y la etiqueta accesible identifican la sede/ubicación. No añadí coordenadas ni cambié las direcciones publicadas.
- La forma `maps/dir/?api=1&destination=...` y la codificación del destino coinciden con la documentación oficial de [Google Maps URLs](https://developers.google.com/maps/documentation/urls/get-started). Comprobación estática: las cinco URLs tienen acción de rutas, `api=1` y destino no vacío; `git -c core.whitespace=cr-at-eol diff --check -- index.html` pasó. No validé los destinos en Maps ni hice revisión visual; queda por confirmar la vigencia de las direcciones.

### Ronda 243

- Optimicé la selección de los logos principales de portada con `srcset` de 180/360 px y `sizes` acordes a su tamaño CSS en escritorio/móvil. El origen de respaldo ahora es la variante de 180 px. Corregí las dimensiones intrínsecas declaradas para los logos de esa portada a 180×180, iguales a los PNG cuadrados, en vez de proporciones rectangulares que podían reservar un aspecto incorrecto.
- Los logos existentes miden 180×180 (42.5 KB) y 360×360 (156.4 KB); la variante pequeña pesa aproximadamente 73 % menos. Comprobé estáticamente que las dos etiquetas responsivas apuntan a archivos cuadrados existentes, conservan lazy-load del pie, y pasé `git -c core.whitespace=cr-at-eol diff --check -- index.html`. No hay comprobación de selección real de candidato o CLS en navegador; la auditoría total de imágenes sigue abierta.

### Ronda 244

- Corregí medidas intrínsecas desproporcionadas en nueve imágenes de las fichas de galería/noticias/nosotros y en los cinco logos de cabecera de páginas internas. Las fotos de Stories ahora declaran su proporción vertical real; el escudo cuadrado interno reserva una caja cuadrada de 48×48 px en HTML y CSS.
- La auditoría estática comparó proporciones declaradas con archivos PNG y WebP en las 25 páginas: 46 imágenes locales HTML revisadas y 0 desajustes al repetir la comprobación. `git -c core.whitespace=cr-at-eol diff --check` pasó en los archivos de esta ronda. No se midió CLS en ejecución y la auditoría no incluye imágenes creadas dinámicamente por JavaScript.

### Ronda 245

- Corregí el fallback de las cifras de portada: HTML ahora muestra 4 sedes, 3 niveles, 3 idiomas y 6 valores desde el primer render. Quité la animación que las mantenía en cero hasta que un `IntersectionObserver` las alcanzara; así fallos o desactivación de JavaScript no presentan cifras falsas y el contenido no salta de su valor real a cero.
- Una comprobación estática confirmó los cuatro números en HTML y que no queda dependencia `data-count`/contador en esa sección; `node --check js/sedes.js` y `git -c core.whitespace=cr-at-eol diff --check -- index.html js/sedes.js` pasaron. No hice revisión visual en navegador.

### Ronda 246

- Añadí una región `role="status"` visualmente oculta para el selector de cuentas de Instagram. Al cambiar la selección, anuncia si se muestran imágenes de esa cuenta o si no hay imágenes en la galería y el perfil está enlazado. Se conserva `aria-pressed` en los botones y el aviso no repite las descripciones de las fotos.
- La comprobación estática confirma la región, el mensaje por disponibilidad y la actualización junto con el cambio de cuenta. `node --check js/landing-refresh.js` y `git -c core.whitespace=cr-at-eol diff --check -- index.html js/landing-refresh.js css/site.css` pasaron. Falta validar el anuncio con lector de pantalla y comprobar la experiencia visual en navegador.

### Ronda 247

- Inspeccioné visualmente los activos WebP de Instagram: muestran diseños provisionales con el escudo y la leyenda “Imagen provisional”, no fotos de musicales, ferias ni vacaciones. Corregí cuatro textos alternativos en `noticias.html`, uno en `nosotros.html`, captions y alt de los seis datos en `js/media-data.js`, y el alt/caption de la imagen de respaldo del selector de grados en `js/main.js` para identificarlos como muestra pendiente.
- `node --check js/main.js`, `node --check js/media-data.js` y `git -c core.whitespace=cr-at-eol diff --check` pasaron. Una búsqueda confirma que no quedan las cuatro descripciones de actividades que se referían a esas plantillas. Falta revisar todas las fuentes de imagen generadas dinámicamente y validar en navegador.

### Ronda 248

- Mejoré el estado vacío del filtro de Instagram para cuentas sin imágenes locales: su enlace al perfil ahora es una tarjeta de ancho completo con jerarquía y área táctil clara, en lugar de un bloque genérico dentro de una sola columna. Corregí también el logo cuadrado a 44×44 px en el DOM y CSS.
- `node --check js/landing-refresh.js` y `git -c core.whitespace=cr-at-eol diff --check -- js/landing-refresh.js css/site.css` pasaron; una comprobación estática confirma que el generador de perfil vacío comparte la clase estilizada y dimensiones cuadradas. Falta validar el estado con navegador en móvil/escritorio.

### Ronda 249

- Reubiqué la región de estado dinámico de Instagram fuera de `role="group"`: el grupo ahora contiene únicamente los tres botones de selección, y el anuncio accesible queda como hermano de la galería.
- Una comprobación estructural confirmó que el grupo no contiene el live status y que existe una sola región `social-photos-status`; `git -c core.whitespace=cr-at-eol diff --check -- index.html` pasó. Falta verificar el orden de lectura con lector de pantalla real.

### Ronda 250

- Eliminé las fichas sintéticas “Ficha pendiente” que aparecían cuando no existían datos de equipo. Ahora solo se crean tarjetas a partir de registros reales; el estado administrativo ya existente explica que el listado sigue pendiente, y el carrusel docente permanece oculto si no hay docentes. El enlace de consulta por WhatsApp de la sede sigue disponible.
- `node --check js/main.js` y `git -c core.whitespace=cr-at-eol diff --check -- js/main.js` pasaron. Una búsqueda confirma que ya no hay generadores `adminCards`/`teacherCards` de relleno; no hice prueba visual ni de lector de pantalla.
### Ronda 251

- Hice explícita junto al selector la acción inicial del resumen de calificaciones cuando hay varios estudiantes: la indicación explica que elegir uno carga promedios y notas, y queda asociada con `aria-describedby` para tecnologías de asistencia. Evita que el usuario tenga que deducir por qué el gráfico aún no aparece.
- `node --check portal/grades-view.js` y `git -c core.whitespace=cr-at-eol diff --check -- portal/grades-view.js portal/live.css` pasaron. No hice una comprobación visual en navegador ni una prueba con lector de pantalla.

### Ronda 252

- Alineé el límite de 200 calificaciones y el aviso “hay más” con las notas válidas que realmente usa el gráfico y la tabla. Antes, las filas inválidas contaban para el límite antes de validar campos; podían disparar el aviso sin haber más de 200 calificaciones utilizables y desplazar una nota válida reciente fuera del resumen.
- `node --check portal/grades-view.js` y `git -c core.whitespace=cr-at-eol diff --check -- portal/grades-view.js` pasaron. La validación fue estática; no ejecuté una consulta con registros de prueba ni una revisión visual.

### Ronda 253

- Añadí la migración `004_grade_constraints.sql`: PostgreSQL ahora rechazará nuevas filas de notas con materia vacía/larga, nota fuera de 0–5 o con más de un decimal, periodo fuera de 1–4 o tipos JSON incorrectos. La API conserva su validación y esta regla añade una segunda barrera si otra ruta o cliente escribe directamente en la tabla.
- La restricción se crea `NOT VALID` para no bloquear la migración por registros históricos; PostgreSQL sí la aplica a nuevas inserciones y actualizaciones. Los registros antiguos no quedan certificados hasta auditarse y validar la restricción. Confirmé que el migrador aplica en orden archivos numéricos `.sql`, `node --check server/setup.js` y `git -c core.whitespace=cr-at-eol diff --check -- server/migrations/004_grade_constraints.sql` pasaron. No ejecuté la migración ni comprobé la sintaxis contra una instancia PostgreSQL; falta aplicarla y revisar datos existentes antes de validarla completamente.

### Ronda 254

- El resumen de calificaciones ahora diferencia “no existen notas” de “hay registros guardados pero sus campos no permiten mostrarlos”. Si algunos registros están mal formados, el estado informa cuántos se omitieron y recomienda revisión administrativa; si todos están mal formados, ya no afirma que no hay calificaciones. Esto cubre datos históricos que una restricción `NOT VALID` todavía no certifica.
- `node --check portal/grades-view.js` y `git -c core.whitespace=cr-at-eol diff --check -- portal/grades-view.js` pasaron. La comprobación fue estática; no hay una base PostgreSQL conectada para confirmar los estados con filas reales y falta la validación completa de la migración sobre registros existentes.

### Ronda 255

- Eliminé la contraseña por defecto de `compose.yaml`: ahora Compose exige `POSTGRES_PASSWORD` y falla si no se define, evitando levantar silenciosamente una base con la clave local de ejemplo en un entorno mal configurado. Añadí esa variable a `.env.example` para que el inicio de desarrollo siga siendo directo; está marcada solo para uso local y el servidor ya rechaza esa contraseña en producción.
- `docker compose --env-file .env.example config --quiet` confirmó que la configuración se resuelve correctamente y `git -c core.whitespace=cr-at-eol diff --check -- compose.yaml .env.example` pasó. No levanté contenedores ni conecté a una base; hay que cambiar ambas credenciales coordinadas (`DATABASE_URL` y `POSTGRES_PASSWORD`) fuera de desarrollo.

### Ronda 256

- Documenté el comportamiento de contraseña persistente de PostgreSQL en Compose: cambiar `POSTGRES_PASSWORD` no actualiza el rol dentro de un volumen ya inicializado. Añadí el procedimiento de rotación coordinada con `DATABASE_URL`, aclaré que no se debe borrar el volumen para sincronizar la clave y reflejé la precaución también en el apartado VPS.
- `git -c core.whitespace=cr-at-eol diff --check -- NODE-POSTGRES.md` pasó y revisé las instrucciones y el comando interactivo `\\password` en el texto. No roté credenciales ni inicié contenedores.

### Ronda 257

- Revisé las reglas de indexación de Node y Vercel y confirmé que `X-Robots-Tag: noindex` se aplica globalmente. Aunque bloquea también páginas públicas, mantuve la protección porque la auditoría previa confirma que el dominio canónico y sitemap todavía apuntan a una URL provisional; habilitar indexación ahora expondría la URL temporal en buscadores. El cambio de reglas se revirtió tras contrastarlo con ese dato. Reabrirlo cuando exista dominio definitivo, canonicals y sitemap alineados; mantener `noindex` en Portal y archivos internos.
- `node --check server/index.js`, el parseo de `vercel.json` y `git diff --check` pasaron después de revertir el cambio. No consulté cabeceras HTTP de un despliegue real; proxies/CDN externos pueden añadir o reemplazar políticas.

### Ronda 258

- Revisé expiración de sesión en API y frontend. El servidor comprueba inactividad de 30 minutos y límite absoluto de 8 horas; el cliente programa el bloqueo al vencimiento, comprueba `/api/me` periódicamente y vacía el DOM antes de volver al acceso cuando detecta expiración. Cualquier respuesta `401` dentro de la aplicación también redirige al acceso y muestra el aviso de sesión terminada. No encontré una brecha reproducible que justificara cambiar ese flujo.
- La revisión fue estática de `server/index.js`, `portal/live.js`, `portal/index.html` y `portal/app.html`; no esperé 30 minutos ni probé el vencimiento con reloj/control de sesión en navegador. La comprobación dinámica de expiración sigue pendiente dentro de la auditoría integral.

### Ronda 259

- Audité la sección de sedes antes de añadir datos cartográficos: el esquema agrupa las cuatro fichas por municipio, explicita que no muestra distancias ni ubicaciones exactas y dirige a cada sede; Crespo aclara que tiene dos ubicaciones. No añadí coordenadas ni pines sin una fuente verificada.
- Un chequeo estático encontró 4 tarjetas de navegación del esquema y 5 enlaces externos de cómo llegar con `target="_blank"` y `rel="noopener noreferrer"`. `git -c core.whitespace=cr-at-eol diff --check -- index.html css/sedes.css MEJORAS-SITIO-BACKLOG.md` pasó. El chequeo no valida si las direcciones actuales están confirmadas ni si Maps conduce al punto correcto; queda pendiente contraste institucional.

### Ronda 260

- Corregí la ambigüedad del contacto en el pie de página: ahora distingue Crespo preescolar (Cra. 2 # 67-35) de primaria y bachillerato (Cra. 2 # 67-71), igual que la ficha detallada. Así el único domicilio que aparecía en el pie no parecía ser la dirección de todos los niveles.
- La comparación estática confirma ambas direcciones en la ficha y el pie, y `git -c core.whitespace=cr-at-eol diff --check -- index.html` pasó. La consistencia interna no confirma que las direcciones sigan vigentes en la realidad.

### Ronda 261

- Reduje la CSP específica de `/portal/*`: sus dos políticas ahora limitan `connect-src` al mismo origen. La aplicación Node activa solo hace `fetch` a `/api`; Supabase y Pwned Passwords pertenecían al frontend legado y no aparecen en los módulos activos. La CSP general del sitio conserva el origen externo de imágenes porque las páginas de galería/noticias todavía cargan activos desde allí.
- El parseo de `vercel.json` pasó y la inspección de ambas políticas de Portal confirma `connect-src 'self'`; no se encontraron referencias a Supabase/Pwned Passwords en los módulos activos. `git diff --check -- vercel.json` pasó. No comprobé la CSP aplicada por Vercel ni hice una prueba de navegación en producción.

### Ronda 262

- Revisé la visualización de calificaciones y sus reglas responsivas: en menos de 700 px el formulario pasa a una columna y el encabezado de cada barra apila materia y valor; las tablas tienen desplazamiento horizontal con pista y una región enfocable solo cuando requiere scroll. Las barras muestran valor y cantidad en texto, exponen un medidor accesible y tienen estilo de colores forzados. El gráfico no usa animación ni transición CSS, así que no requiere una excepción de movimiento reducido.
- No cambié estilos porque la inspección estática no reveló una barrera concreta que corregir sin evidencia visual. La revisión no cubre rendering real, zoom del navegador ni tecnología asistiva; falta el recorrido visual accesible en navegador anotado en P0.

### Ronda 263

- Revisé enlaces sociales y teléfonos repetidos en portada, sección de vida escolar, directorio y pie. Los perfiles institucionales repetidos de Instagram/Facebook/TikTok conservan el mismo destino; las salidas sociales incluyen `rel="noopener noreferrer"`. Los números de WhatsApp coinciden con las fichas visibles: Crespo 573008642309, Concepción 573508087949, Country 573508087948 y Turbaco 573508087947; el número alterno Turbaco solo figura como teléfono tel:, no WhatsApp.
- Un chequeo estático confirmó destinos y atributos en `index.html`; `git diff --check` pasó. No abrí perfiles externos ni confirmé que las cuentas o números sigan activos; esa vigencia depende de sus responsables y queda pendiente.

### Ronda 264

- Audité pagos en la API y el frontend. `canWrite` limita escritura a administración y tesorería; coordinación no puede crear/editar pagos; docentes y estudiantes son bloqueados del módulo financiero en lecturas API; acudientes reciben solo los registros de sus estudiantes vinculados por la consulta de acceso. La interfaz deriva módulos/acciones de `/api/me`, pero la barrera efectiva permanece en servidor.
- Inspeccioné las reglas de `server/security.js`, `server/index.js`, el filtrado de módulos y la prueba de roles existente (sin ejecutarla). No encontré discrepancia demostrable que requiera cambiar permisos; no probé una sesión real con varios roles ni acceso directo contra PostgreSQL.

### Ronda 265

- Sincronicé el estado de “Limpiar filtros” de asistencia con lo que el usuario tiene seleccionado ahora, no solo con los filtros ya aplicados. Antes, tras abrir el formulario sin filtros y escoger estudiante/mes, el botón seguía deshabilitado; ahora se habilita/deshabilita al cambiar el selector o el control de mes, en teclado y controles táctiles.
- `node --check portal/live.js` y `git -c core.whitespace=cr-at-eol diff --check -- portal/live.js` pasaron. No hice prueba con selector de mes real en navegador ni verifiqué lectores de pantalla.

### Ronda 266

- Unifiqué la nota más reciente del dashboard con el formato del detalle: ahora muestra el decimal según `es-CO` (coma decimal) en lugar de punto. El panel ya se identifica explícitamente como reciente, conserva el periodo/estudiante y la aclaración de que no reemplaza el boletín.
- `node --check portal/live.js` y `git -c core.whitespace=cr-at-eol diff --check -- portal/live.js` pasaron. Verifiqué la expresión de formato de manera estática; no comprobé el panel en navegador ni con una nota real.

### Ronda 267

- Conservé el formulario y filtros de asistencia cuando falla la consulta. Antes, el bloque de error reemplazaba toda la vista y el botón de reintento obligaba a perder el contexto visual; ahora el título, filtros seleccionados, error y reintento permanecen juntos. Los estados vacíos de respuesta exitosa ya diferenciaban filtros sin coincidencias de una lista realmente vacía.
- `node --check portal/live.js` y `git -c core.whitespace=cr-at-eol diff --check -- portal/live.js` pasaron. El flujo de error se validó por lectura estática; no simulé una caída de red en navegador.

### Ronda 268

- Revisé callbacks de reintento de módulos, panel de inicio, bitácora, administración y calificaciones. Las acciones vuelven a cargar su función/vista y los filtros de notas/asistencia se mantienen en estado; los errores muestran título contextual y acción de reintento. No encontré un callback que mandara a una sección distinta ni una pérdida de filtro pendiente de corregir.
- Inspección estática de `portal/live.js`, `portal/grades-view.js` y `portal/manage-users.js`; no ejecuté fallos de red simulados ni interacción en navegador. `git -c core.whitespace=cr-at-eol diff --check -- portal/live.js portal/grades-view.js portal/manage-users.js MEJORAS-SITIO-BACKLOG.md` pasó.

### Ronda 269

- Contrasté consulta, resumen y descarga de asistencia. El formulario guarda los filtros de estudiante/mes y los envía a la API; la vista usa las mismas filas para el resumen y la exportación CSV. El servidor limita las consultas a 200 registros y el aviso de descarga aclara ese alcance. La descarga no solicita un segundo conjunto distinto ni ignora los filtros aplicados.
- La inspección estática de `portal/live.js` y `server/index.js`, `node --check portal/live.js` y `git -c core.whitespace=cr-at-eol diff --check -- portal/live.js server/index.js` pasaron. No usé registros reales para cotejar el archivo generado ni validé la descarga en navegador.

### Ronda 270

- Revisé la carrera entre dashboard y navegación. Las consultas de las tarjetas se cancelan al cambiar de vista y `renderOverview` comprueba `request!==renderRequest || !isCurrentView(request)` después de resolverlas, antes de reemplazar el DOM o mover el foco. La primera lectura parecía indicar que faltaba esta comprobación, pero el bloque completo ya la tenía; retiré la inserción redundante y no alteré el comportamiento.
- `node --check portal/live.js` y `git -c core.whitespace=cr-at-eol diff --check -- portal/live.js` pasaron. La comprobación fue estática; no forcé demoras de red ni navegué durante solicitudes en navegador.

### Ronda 271

- Revisé los formularios administrativos y sus reintentos. Si falla guardar usuario/asignación/estudiante, `submit()` mantiene el formulario conectado, muestra el error dentro del mismo formulario y vuelve a habilitar “Guardar”; las pantallas de carga (`Usuarios`, `Asignaciones`, `Crear estudiante`) tienen un reintento ligado a la función actual. No encontré un flujo que borre entradas sin guardar o reintente una sección equivocada.
- `node --check portal/live.js`, `node --check portal/manage-users.js` y `git -c core.whitespace=cr-at-eol diff --check -- portal/live.js portal/manage-users.js` pasaron. Fue una revisión estática; no simulé errores del API con formularios llenos en navegador.

### Ronda 272

- Verifiqué autorización server-side de usuarios, asignaciones y bitácora: lectura y mutaciones de esos endpoints requieren rol `admin`; no dependen de que la interfaz esconda los botones. La lista de estudiantes aplica alcance por relación para docente/acudiente/estudiante y permite el directorio completo solo a los roles institucionales usados por el portal. No encontré una ruta de administración expuesta a una cuenta común.
- `node --check server/index.js`, `node --check portal/live.js` y `git -c core.whitespace=cr-at-eol diff --check -- server/index.js portal/live.js` pasaron. La revisión fue estática, sin intentar llamadas con sesiones de cada rol ni inspeccionar una base poblada.

### Ronda 273

- Añadí `005_module_metadata_constraints.sql` como segunda barrera para nuevas filas de asistencia, tareas y pagos: limita los estados a valores conocidos, exige materia de 1–80 caracteres, monto COP entero hasta 1.000.000.000 y campos de fecha con formato calendario `YYYY-MM-DD`. Las validaciones de Node siguen siendo la autoridad para comprobar que la fecha exista en el calendario y reglas temporales como vencimientos.
- Las tres restricciones son `NOT VALID`: permiten instalarse aunque haya metadatos históricos incompletos, pero las escrituras nuevas y actualizaciones deben cumplirlas. `node --check server/setup.js`, la revisión del orden de migraciones y `git diff --check` pasaron. No ejecuté el SQL en PostgreSQL ni inspeccioné datos históricos; falta aplicarla y revisar cuándo validar las filas previas.

### Ronda 274

- Añadí junto al campo de monto de pagos una ayuda visible y accesible: especifica pesos enteros sin centavos y el límite de mil millones que valida el servidor. `aria-describedby` enlaza el monto con la explicación; se mantiene el mensaje de estado manual y vencimiento en Bogotá.
- `node --check portal/academic-fields.js` y `git -c core.whitespace=cr-at-eol diff --check -- portal/academic-fields.js` pasaron. Revisé que la validación de Node y el máximo HTML coincidan; no probé el formulario en navegador.

### Ronda 275

- Hice transparente el resumen de asistencia cuando hay filas con estado vacío o desconocido. El gráfico ahora indica cuántos registros con estado reconocido cuenta y cuántos omitió; si todos carecen de un estado válido, muestra un estado informativo en vez de desaparecer sin explicación. Las barras siguen comparando cantidades, con etiquetas y conteos numéricos, sin insinuar porcentajes.
- `node --check portal/live.js` y `git -c core.whitespace=cr-at-eol diff --check -- portal/live.js` pasaron. La comprobación fue estática; no construí registros de cada estado ni comprobé el resultado visualmente en navegador.

### Ronda 276

- Mejoré la recuperación ante errores parciales del dashboard: las tarjetas de tareas, comunicados y asistencia ahora mantienen un enlace directo a su módulo cuando falla la carga del resumen, además del botón que reintenta el dashboard completo. Las demás tarjetas y datos siguen visibles mientras una consulta falla.
- `node --check portal/live.js` y `git -c core.whitespace=cr-at-eol diff --check -- portal/live.js` pasaron; revisé estáticamente que los tres errores conservan su enlace de módulo. No simulé fallas parciales de API ni probé la navegación en navegador.

### Ronda 277

- Aclaré en la introducción del dashboard cómo se seleccionan los registros resumidos: hasta 200 por sección, según el orden de registro del portal. Evita que “recientes” se interprete como fecha de vencimiento, periodo o promedio oficial; cada tarjeta conserva su contexto.
- `node --check portal/live.js` y `git -c core.whitespace=cr-at-eol diff --check -- portal/live.js` pasaron. La aclaración se contrastó con el orden `ORDER BY r.id DESC` del servidor; no revisé el texto en navegador.

### Ronda 278

- Ajusté el subtítulo de la ficha Crespo para anunciar claramente las dos ubicaciones: una para preescolar y otra para primaria/bachillerato. Las subsecciones conservan sus direcciones, destinos de Google Maps y mensajes distintos de WhatsApp; el modal repite las dos opciones con el teléfono compartido.
- La comparación estática encontró las mismas direcciones y nivel en cada CTA; `git -c core.whitespace=cr-at-eol diff --check -- index.html` pasó. No confirmé la vigencia externa de las direcciones/teléfono ni revisé la ficha renderizada en navegador.

### Ronda 279

- La página de admisiones llevaba todas las consultas a un WhatsApp de Crespo, aunque el directorio del sitio distingue Crespo por nivel y ofrece números de Concepción, Country y Turbaco. Añadí opciones de WhatsApp por sede (y por nivel en Crespo), con mensajes que identifican el motivo y sin prometer cupo ni condiciones.
- Contrasté los cinco destinos con el directorio ya publicado en index.html; el CSS permite tarjetas responsivas con foco visible. git diff --check para admisiones.html, css/site-quality.css y MEJORAS-SITIO-BACKLOG.md pasó. No confirmé vigencia de números externos ni validé el resultado renderizado en navegador; esa confirmación sigue pendiente.

### Ronda 280

- Revisión estática del recorrido educativo: la sección tiene un único encabezado principal para la ruta, una lista ordenada con nombre accesible y enlaces válidos a preescolar, primaria, bachillerato y sedes. Las reglas existentes cambian a una columna en móvil, marcan foco de teclado y respetan movimiento reducido; no apareció un defecto de código demostrable para corregir con esta evidencia.
- Intenté inspeccionar la portada en Brave con el servidor local activo en 127.0.0.1:8765; el navegador aislado no pudo alcanzar localhost y mostró timeout. Por eso no afirmo que el render se haya visto: queda pendiente obtener inspección visual real en navegador.

### Ronda 281

- Revisé destinos de búsqueda y referencias ARIA/fragmentos de las páginas. Los 24 destinos del buscador existen; en las 25 páginas HTML servibles no hallé IDs duplicados ni referencias ARIA o anclas internas rotas. Un archivo de respaldo excluido del deploy sí tiene una ancla antigua inválida, pero .vercelignore ya excluye la carpeta y vercel.json redirige sus rutas; no se necesita exponer ni tocar ese respaldo.
- El chequeo estático de referencias terminó sin hallazgos en páginas desplegables. No hice cambios de código en esta ronda. Este control no sustituye un recorrido con teclado/lector de pantalla ni la inspección visual responsive, aún pendiente en P0.

### Ronda 282

- Revisé de extremo a extremo el flujo de resumen de calificaciones: el filtro de estudiante/materia/periodo se envía al servidor, la gráfica solo usa filas válidas dentro de escala 0–5, indica escala, valor, cantidad y carácter no ponderado, y la tabla/CSV usan las mismas filas cargadas. El estado sin resultados identifica el contexto filtrado y los errores ofrecen reintento; el tope de 200 se anuncia por separado. No hallé discrepancia demostrable que justificara cambiar código en esta revisión.
- Comprobación por lectura de portal/grades-view.js y el cableado en portal/live.js; no ejecuté llamadas contra registros reales ni validé la gráfica en navegador. Se mantienen pendientes datos reales de PostgreSQL y la inspección renderizada accesible anotadas en P3/P0.

### Ronda 283

- Aclaré la navegación del historial de pagos: “Página anterior/siguiente” ya no sugiere una cronología ambigua; sus nombres accesibles explican que la página anterior contiene registros más recientes y la siguiente, más antiguos. El estado de cada página informa cantidad y direcciones disponibles sin inventar un total que la API no consulta. La nota explica el orden por registro, del más reciente al más antiguo.
- Al paginar, el DOM se reemplaza y el botón original desaparece; ahora el foco pasa al estado accesible de la página recién cargada para que teclado/lector de pantalla no pierda el contexto. node --check portal/live.js pasó y la revisión estática confirmó mensajes y retorno de foco. No ejecuté el flujo contra PostgreSQL ni comprobé visualmente en navegador.

### Ronda 284

- Corregí la pérdida inesperada de foco al abrir entregas: estudiante y personal ahora recuperan el botón de acción después de un error si el navegador dejó el foco en el documento. Al cargar la respuesta del estudiante, el foco pasa al campo solo si seguía en el botón que inició la acción; si la persona navegó a otro control mientras esperaba, no se le roba el foco.
- node --check portal/live.js y git diff --check pasaron; la revisión estática confirmó las dos ramas y las condiciones de retorno de foco. No forcé errores de red ni lo comprobé con lector de pantalla en navegador.

### Ronda 285

- Hice explícito el alcance de listas con límite de 200 filas: tareas advierte que pueden quedar registros fuera; asistencia explica que un filtro con más de 200 deja datos fuera del resumen y CSV y propone ajustar sede/mes o pedir una consulta mayor; comunicados y observaciones avisan que no tienen paginación y orientan a administración. No afirmé cantidades totales que la consulta no obtiene.
- node --check portal/live.js y git diff --check pasaron. La inspección estática confirmó que los avisos se muestran en sus módulos. La paginación de tareas/comunicados/observaciones y la consulta de asistencia por encima de 200 siguen siendo una limitación funcional registrada para otra ronda; no probé con una base poblada.

### Ronda 286

- Implementé paginación real por cursor para tareas, asistencia, comunicados y observaciones. El servidor busca 201 filas por ID descendente, devuelve máximo 200 y un cursor `nextBefore`; la API mantiene su respuesta antigua en arreglo salvo que el cliente solicite explícitamente `paged=1`. La autorización por rol/perfil sigue en la misma consulta.
- Portal BHS muestra páginas anterior/siguiente y anuncia la cantidad y si quedan registros en cada dirección. Conserva filtros de estudiante/mes para asistencia, reinicia la página cuando cambian esos filtros, y mantiene navegación desde una página vacía. Añadí y verifiqué validación de la forma del cursor/respuesta; notas y pagos conservan sus flujos separados.
- `node --check server/index.js`, `node --check portal/live.js`, comprobación estática de contrato/filtros/estados vacíos, `git diff --check` y `npm test` pasaron (8 correctas; la integración se omitió por no haber PostgreSQL local ni BHS_TEST_ORIGIN). Falta recorrer varias páginas con datos en PostgreSQL real y comprobar foco/render en navegador.

### Ronda 287

- La paginación expuso una regresión funcional: acciones de registros ubicados después de la primera página (entrega, confirmar lectura, editar o borrar) buscaban el ID dentro de la lista truncada de 200 y respondían como si el registro no existiera. Añadí una ruta de lectura puntual por ID, limitada a una fila, en la misma consulta SQL parametrizada y conservando los filtros de módulo y acceso al estudiante. Las listas y su paginación no cambian.
- `node --check server/index.js`, `node --check portal/live.js`, comprobación estática del filtro SQL/rol y `npm test` pasaron: 8 pruebas correctas, 1 integración omitida porque no hay entorno PostgreSQL local configurado. No verifiqué la acción de una cuenta real con un registro creado después de los primeros 200; queda pendiente en integración.

### Ronda 288

- Contrasté el cursor con la consulta y el esquema: `ORDER BY r.id DESC` conserva el orden estable y la migración `002` ya crea el índice `records_module_id` para módulo/ID descendente. No se necesita agregar otro índice para esta página por cursor.
- La verificación contra PostgreSQL no se pudo ejecutar en este entorno: no hay `DATABASE_URL`, `.env`, `BHS_TEST_ORIGIN` ni herramientas PostgreSQL; Docker tampoco puede conectar con su daemon. No inicié ni modifiqué una base de datos. La integración con una instancia local aislada sigue pendiente; continúo con mejoras de código independientes.

### Ronda 289

- Reduje el riesgo de desplazamiento horizontal en Portal BHS con nombres de cuenta o títulos largos: el contenedor del encabezado puede encogerse, nombre/títulos/estados pueden partir palabras largas y los botones se ajustan al ancho disponible. Esto protege la lectura a zoom alto y en móvil sin ocultar texto.
- El CSS contiene las reglas objetivo y `git diff --check -- portal/live.css` pasó. La revisión identifica textos de cuenta aceptados de hasta 120 caracteres y controles con títulos dinámicos; no pude hacer inspección visual a anchos móviles porque el navegador local no alcanza este workspace.

### Ronda 290

- Hice que el aviso de desplazamiento horizontal de calificaciones dependa del desbordamiento real de la tabla, no solo de que el viewport mida 700 px o menos. Así aparece también con ventana dividida o contenedor estrecho en escritorio; al desaparecer el desbordamiento, se oculta y el área deja de entrar al recorrido de Tab. Al abrir la tabla se vuelve a calcular y al cerrarla se restablece el estado.
- `node --check portal/grades-view.js` y `git diff --check` pasaron; la revisión estática confirmó que aviso y foco comparten el cálculo de overflow. No comprobé lectores de pantalla ni la vista renderizada en navegador.

### Ronda 291

- Revisé el recorrido de admisiones entre portada y página de detalle. La portada dirige al proceso orientativo y la página deja elegir cinco destinos de WhatsApp (Crespo por nivel, Concepción, Country y Turbaco); los cinco números ya aparecen en el directorio publicado. Los enlaces externos abren en nueva pestaña con `noopener noreferrer`, y ambas páginas indican que cupo/condiciones deben confirmarse con el colegio. No encontré contradicción ni repetición engañosa que requiriera cambio.
- Un chequeo estático confirmó 5/5 destinos existentes y seguros, enlace portada→detalle y aviso de no garantía; `git diff --check` pasó. No confirmé que los números sigan activos ni revisé el flujo visual en navegador.

### Ronda 292

- Ordené ambos paginadores con el estado primero en el DOM y los botones después. En pantallas de hasta 520 px, el estado ocupa una fila completa y anterior/siguiente quedan como dos controles de ancho equilibrado; se mantiene el mínimo táctil de 44 px de la regla global y el texto largo puede envolver. Esto evita que el indicador se inserte entre los botones al quebrar líneas.
- `node --check portal/live.js`, verificación estática de orden/columnas y `git diff --check` pasaron. No confirmé la apariencia en navegador ni con zoom físico.

### Ronda 293

- Audité la legibilidad textual de las dos gráficas del portal para texto ampliado: calificaciones muestran escala, valor y número de notas junto a la barra y exponen el valor del medidor a tecnología asistiva; asistencia presenta nombre de estado y conteo, mientras el área coloreada es decorativa. La asistencia ya cambia su composición por debajo de 520 px y mantiene los conteos como texto. No encontré dependencia del color o cifra dentro de una barra que requiriera corrección CSS.
- Verificación estática de marcado/clases y enlaces accesibles pasó. No ejecuté lector de pantalla ni vi el resultado renderizado con ampliación en navegador.

### Ronda 294

- Corregí el acceso desde las tarjetas del resumen del portal: abrir Tareas, Notas, Comunicados o Asistencia ahora pasa por el mismo cambio de sección que el menú. Antes, al entrar desde el resumen, las vistas paginadas podían conservar el cursor de otro módulo y mostrar una página vacía o equivocada.
- Centralicé el cambio de sección para que ambos caminos reinicien la paginación/cursor del módulo elegido y mantengan `aria-current` sincronizado. `node --check portal/live.js`, revisión estática de los dos puntos de entrada y `git diff --check` pasaron. No verifiqué con base de datos poblada ni en navegador.

### Ronda 295

- Amplié la revisión estática de accesibilidad a las 47 páginas HTML detectadas fuera de respaldos y directorios generados: todas tienen exactamente un landmark `<main>`, al menos un `<h1>`, `<title>` y atributo de idioma en `<html>`. Tampoco encontré imágenes HTML estáticas sin atributo `alt`.
- Es un filtro estructural, no certificación WCAG: no evalúa si cada texto alternativo es pertinente, el orden real de encabezados, contraste, controles creados por JavaScript, lector de pantalla o renderizado. No hice cambios de interfaz; quedan pendientes esas verificaciones y la inspección visual con navegador.

### Ronda 296

- Revisé el esquema del directorio antes de añadir otro gráfico: ya organiza las cuatro fichas por municipio y enlaza las cuatro tarjetas a destinos existentes; las fichas tienen cinco enlaces de indicaciones en Maps y cinco contactos de WhatsApp. Comprobación estática: 4/4 anclas de sede válidas, 4 fichas, 5 rutas, 7 enlaces `tel:` y 5 WhatsApp. Mantengo el esquema declarado como organizativo, sin asignar coordenadas o distancias no verificadas.
- Intenté completar la revisión visual en Brave. No hay servidor local activo; el navegador muestra `ERR_CONNECTION_REFUSED` y el entorno rechazó abrir el socket del servidor estático local. Por eso no cambié CSS sin evidencia de render y sigue pendiente la inspección móvil/escritorio cuando el preview sea accesible.

### Ronda 297

- Corregí la cabecera de Vercel que enviaba `X-Robots-Tag: noindex, nofollow, noarchive` a todo el sitio. Eso podía sacar de los buscadores las páginas públicas de la institución. El bloqueo de indexación ahora se mantiene solo en `/portal/*`; las respuestas de extensiones internas conservan su regla `noindex`.
- `vercel.json` se parseó correctamente y una comprobación de alcance confirmó que la regla global no contiene `X-Robots-Tag`, que el portal sí conserva `noindex` y que archivos internos mantienen su cabecera. `git diff --check` pasó. La plataforma desplegada no se pudo consultar desde este entorno; falta confirmar cabeceras después del próximo deploy.

### Ronda 298

- Corregí el aislamiento del menú móvil: el fondo del diálogo modal ahora queda `inert` mientras el cajón está abierto, incluido el encabezado que contiene el botón hamburguesa. El cierre restaura el estado `inert` original antes de devolver el foco al botón o al destino elegido. Antes, una excepción mantenía todo el encabezado expuesto al recorrido del lector de pantalla.
- El control queda centralizado junto a abrir/cerrar en `main.js`; eliminé el `MutationObserver` que aplicaba la excepción incompleta desde `site-quality.js`. `node --check` pasó en ambos archivos y la revisión estática confirma `aria-modal`, el foco al cierre y la restauración del fondo. Falta probar teclado/lector de pantalla en navegador.

### Ronda 299

- La revisión del orden real de scripts detectó un caso no cubierto por la ronda anterior: el widget del asistente se adjunta dinámicamente al `<body>` después de cargar `main.js`, así que la lista estática de hermanos del menú no lo aislaba. Ahora se consultan los hermanos al abrir y cerrar, y se conserva el estado `inert` original de cada elemento en un `WeakMap`; también se restaura correctamente si el elemento apareció después.
- `node --check js/main.js` y `git diff --check` con CRLF pasaron. La inspección estática confirmó que el asistente se monta después del script principal y que la lista de hermanos se recalcula en cada transición. Falta comprobar el menú abierto con tecnologías asistivas en navegador.

### Ronda 300

- Corregí el estado actual de navegación de cuentas administrativas: Usuarios y Auditoría ahora participan en el mismo sincronizador de `aria-current` que los módulos, en lugar de dejar seleccionado visualmente otro módulo. Mi cuenta también queda marcada mientras está abierta y se desmarca al cambiar a otra vista.
- Las tres acciones siguen siendo botones y apuntan al contenido con `aria-controls`; el estado actual se anuncia en un único control de navegación/cuenta según la vista activa. `node --check portal/live.js` y `git diff --check` con CRLF pasaron. No hay una sesión administrativa real disponible para comprobar el árbol accesible en navegador.

### Ronda 301

- Corregí el aviso del límite de calificaciones: el servidor trae 201 filas como sentinel para detectar más de 200, pero el frontend antes basaba el aviso en el conteo posterior a descartar formatos inválidos. Una fila inválida podía ocultarlo aunque existieran registros fuera de la consulta. Ahora se detecta con el tamaño original de la respuesta y el texto explica que gráfica, tabla y CSV incluyen hasta 200 calificaciones válidas.
- `node --check portal/grades-view.js` y `git diff --check` pasaron. Revisión estática: `server/index.js` usa límite 201 para calificaciones filtradas y la tabla/CSV/gráfica consumen el mismo arreglo `notes`. Falta verificar la condición con PostgreSQL poblado, incluido el caso de nota inválida entre las 201 filas.

### Ronda 302

- Afiné el alcance anunciado por el resumen gráfico de asistencia. En el dashboard aclara que usa los registros más recientes disponibles; dentro del módulo dice explícitamente que resume solo la página visible y los filtros aplicados, también al navegar a páginas antiguas. La explicación de las barras aclara que comparan conteos dentro de la lista y que no son porcentajes.
- El CSV conserva la misma página y filtros que el resumen de asistencia; la nota de exportación ya limitaba su alcance a los registros visibles. `node --check portal/live.js` y `git diff --check` con CRLF pasaron. No hay base poblada ni navegador accesible para probar un recorrido real entre páginas.

### Ronda 303

- Corregí el marcado generado por el selector de niveles: las pestañas son botones y antes incluían un `<h3>` como hijo, contenido no permitido dentro de `<button>`. El nombre visual ahora es un `<span class="opc-title">`; actualicé estilos del sitio, la hoja fuente y las reglas responsive para conservar tipografía, color seleccionado y tamaños por breakpoint.
- `node --check js/main.js` y `git diff --check` con CRLF pasaron. Una revisión estática confirmó que la plantilla de pestaña ya no genera encabezados dentro de botones y que los selectores CSS apuntan al nuevo título. Falta la inspección visual en navegador.

### Ronda 304

- Añadí al encabezado del asistente el botón visible «Cerrar asistente», con nombre accesible explícito, y lo conecté a la misma rutina de cierre usada por Escape. El CSS ya contenía estilos base y posicionamiento responsive para `.da-close`, pero el componente no generaba el control.
- `node --check js/assistant.js` y `git diff --check` pasaron. La revisión estática confirma que el control aparece dentro del diálogo y llama a `close`, que devuelve el foco al botón flotante. Falta validar el aspecto y el foco en navegador móvil/escritorio.

### Ronda 305

- Revisé los estados de búsqueda local: muestra orientación inicial, exige dos caracteres, describe consultas sin palabras, comunica cero resultados con una salida a sedes/contacto, informa aproximaciones y anuncia el total. Al limpiar, restablece consulta/filtros y devuelve el foco al campo; no requiere estado de carga ni error de red porque usa un índice JavaScript local.
- Validación estática: `node --check js/site-search.js`, 24/24 destinos existentes, 9/9 temas conectados a reglas y 3/3 niveles con páginas asociadas. No encontré una inconsistencia de código que ameritara cambiar los estados; la búsqueda todavía requiere JavaScript y el propio `<noscript>` ofrece orientación al menú y accesos rápidos. No ejecuté lector de pantalla ni inspección visual.

### Ronda 306

- Unifiqué la comprobación de movimiento reducido de `main.js`: ahora consulta la preferencia del sistema en tiempo real y también respeta el control manual «Pausar animaciones» (`motion-paused`) antes de iniciar transiciones Web Animations API, animaciones del equipo y contadores. El texto rotativo del hero también comprueba ambas preferencias en cada ciclo, por lo que responde si cambian durante la visita.
- `node --check js/main.js` pasó y la búsqueda estática confirma que ya no quedan comprobaciones basadas en una captura inicial de `prefers-reduced-motion`. Falta probar cambios de preferencia y el control manual en navegador con animaciones en curso; la inspección visual no estuvo disponible en esta sesión.

### Ronda 307

- Audité la salida vigente de gráficos académicos del Portal BHS antes de proponer una nueva animación: cada materia muestra promedio y cantidad de notas en texto, explica escala y cálculo, y ofrece tabla equivalente con encabezados y descripción del contexto. La barra tiene nombre y valor accesibles; `portal/live.css` también contempla colores forzados. No añadí movimiento porque las páginas Node actuales no cargan `portal/portal-motion.js` y la hoja activa `portal/live.css` no define animaciones; copiar controles al portal sería trabajo sin efecto en la interfaz actual.
- Evidencia revisada: `portal/grades-view.js`, `portal/live.css`, `portal/index.html`, `portal/app.html` y el cierre de `portal/live.js` (que retira el service worker legado del portal). Es una auditoría estática, no una prueba con lector de pantalla ni datos reales; la validación visual en navegador sigue pendiente.

### Ronda 308

- Añadí en las páginas públicas internas un control persistente «Pausar animaciones / Reanudar animaciones», con estado `aria-pressed`, preferencia compartida `bhs-motion` y estado desactivado cuando el sistema fuerza movimiento reducido. La portada conserva su control en el pie. Al pausar, se finalizan animaciones Web Animations finitas, se detienen animaciones/transiciones CSS y se muestran los elementos de entrada que podrían quedar ocultos.
- Cambios en `js/motion-plus.js` y `css/motion-plus.css`. `node --check js/motion-plus.js` y `git diff --check` pasaron. La revisión estática confirmó que el selector existe solo en páginas no iniciales y que su estado se deriva de la preferencia manual y del sistema. Falta validar visualmente en móvil/escritorio y probar preferencias del sistema, almacenamiento bloqueado y foco de teclado en navegador.

### Ronda 309

- Corregí una diferencia entre la preferencia del sistema y la pausa manual en la portada. Si el sistema iniciaba con movimiento reducido, `site-quality.js` guardaba también esa condición en la variable manual; al desactivar después la preferencia del dispositivo, las animaciones podían seguir pausadas. Ahora la variable manual solo refleja `bhs-motion`, mientras el estado efectivo combina ambos valores al aplicar el control. El texto identifica cuando la reducción viene del dispositivo.
- `node --check js/site-quality.js` y `git diff --check` pasaron. La inspección estática confirma que al cambiar `prefers-reduced-motion` se vuelve a calcular el estado efectivo sin escribir la preferencia manual. Falta simular el cambio del sistema en navegador y comprobar cómo se adapta la etiqueta dentro del pie en pantallas pequeñas.

### Ronda 310

- Cerré otra excepción de movimiento en `landing-refresh.js`: las apariciones de tarjetas de la galería y el desplazamiento del carrusel ahora consultan la preferencia actual del dispositivo y la pausa manual compartida. Si están pausados, las tarjetas quedan estáticas y el carrusel usa desplazamiento `auto` en vez de suave.
- `node --check js/landing-refresh.js` y `git diff --check` pasaron; la búsqueda confirma que el archivo ya no usa una lectura puntual de `prefers-reduced-motion` para estas interacciones. Falta validar en navegador el cambio de preferencia mientras una tarjeta está visible y el desplazamiento del carrusel con teclado.

### Ronda 311

- Corregí el contacto del asistente: antes todas las consultas no relacionadas con el Portal se enviaban al WhatsApp de Crespo, pese a que el directorio ofrece números diferentes por sede y el número genérico estaba marcado como pendiente de confirmación. Ahora el asistente abre el selector oficial de contactos del sitio y la familia elige la sede; se quitó la dependencia del número genérico del archivo de datos.
- `node --check js/assistant.js`, `node --check js/assistant-data.js` y `git diff --check` pasaron. La revisión estática confirma que el enlace alternativo conserva navegación a sedes cuando no existe el selector y que no quedan referencias `config.whatsapp`. Falta probar en navegador la transición entre los dos diálogos y el cierre con teclado.

### Ronda 312

- Alineé el asistente con el control global de movimiento reducido. Su apertura/cierre por Web Animations API, scroll automático de conversación y breve espera de respuesta ahora consultan en el momento tanto `prefers-reduced-motion` como la pausa manual (`motion-paused`). El scroll sin movimiento usa `auto` por compatibilidad.
- `node --check js/assistant.js` y `git diff --check` pasaron. La búsqueda estática confirma que las decisiones de animación y desplazamiento ya usan una función dinámica compartida dentro del componente, no una lectura inicial. Falta probar el asistente abierto al cambiar la preferencia del sistema y accionar «Elegir sede» con teclado en navegador.

### Ronda 313

- Mejoré el foco tras los enlaces internos del asistente: el navegador primero ejecuta el salto nativo del enlace y actualiza la URL; en el siguiente frame se cierra el panel y se enfoca la sección de destino. Así no se marca `inert` el enlace antes de su acción predeterminada. Si el selector de WhatsApp no estuviera disponible, su enlace alternativo también lleva y enfoca sedes; el flujo normal mueve el foco al botón del directorio antes de abrir el diálogo nativo.
- `node --check js/assistant.js` y `git diff --check` pasaron. La revisión de IDs confirma que `admisiones`, `niveles` y `experiencias` existen en `index.html` y están identificados por encabezados. Falta verificar con teclado y lector de pantalla que el anuncio de la sección sea claro tras el cierre animado.

### Ronda 314

- Ajusté el orden de activación de los enlaces internos del asistente: ya no se marca `inert` el panel en el mismo evento que activa el ancla. El navegador actualiza primero el hash y hace el desplazamiento nativo; en el siguiente frame se cierra el panel y se enfoca el destino sin provocar un segundo salto. El mismo flujo se usa para el enlace alternativo a sedes.
- `node --check js/assistant.js` y `git diff --check` pasaron. Verificación estática: los destinos existen; el manejador no cancela el evento nativo ni cambia manualmente la URL. Falta verificar en navegador el desplazamiento con movimiento reducido y el lector de pantalla.

### Ronda 315

- Conservé el tema elegido al pasar del asistente al directorio de WhatsApp. Admisiones 2027, niveles y redes generan un borrador contextual; al escoger una sede, el directorio añade también su nombre y mantiene el número propio de esa sede. Abrir WhatsApp directamente restablece los mensajes originales del directorio. El texto queda editable en WhatsApp y no incluye datos personales.
- Cambios en `js/assistant-data.js`, `js/assistant.js` y `js/sedes.js`. `node --check` en los tres archivos y `git diff --check` pasaron. Falta probar que cada opción conserva teléfono correcto y mensaje en navegador y móvil; no se envía nada hasta que la persona lo confirme en WhatsApp.

### Ronda 316

- Cerré la revisión estática del puente entre asistente y directorio: ambos usan el evento `bhs:open-whatsapp-directory`, las tres respuestas con contacto aportan mensaje contextual, el directorio enlaza solo números ya presentes en sus fichas, y cada apertura restablece primero los href originales. Añadí una guarda para no llamar `showModal()` sobre un diálogo que ya esté abierto.
- `node --check js/assistant.js`, `node --check js/assistant-data.js`, `node --check js/sedes.js` y `git diff --check` pasaron. Revisé que el botón y el diálogo existen en `index.html`; esta comprobación no sustituye probar teléfono/mensaje en WhatsApp ni el comportamiento de foco en navegador.

### Ronda 317

- Cerré tres carreras de movimiento reducido: el contador de portada ahora consulta la pausa en cada frame y termina en su valor final; el rebote de salida de tarjetas no se vuelve a iniciar si se pausó entre pulsar y soltar; el destello de un encabezado vuelve a consultar la preferencia después de su espera de 450 ms antes de animar.
- `node --check js/main.js`, `node --check js/motion-plus.js` y `git diff --check` pasaron. La búsqueda de animaciones pendientes confirmó que las demás transiciones públicas consultan `calm()` al iniciarse o se cancelan/finalizan al cambiar la preferencia. Falta probar visualmente la pausa mientras el contador y el temporizador del destello están activos.

### Ronda 318

- El barrido de scripts cargados en páginas públicas encontró un mensaje flotante del asistente que se programaba para aparecer 12 segundos después y no volvía a comprobar la pausa. Ahora el callback cancela el saludo cuando está activa la preferencia de movimiento reducido o la pausa manual. Confirmé que los scripts de animación antiguos del portal no los cargan las páginas Node actuales (`portal/index.html` y `portal/app.html`); no cambié esa ruta legado.
- `node --check js/motion-extra.js` y `git diff --check` pasaron. Falta validar en navegador el tiempo de aparición, el cierre manual y las preferencias en vivo; el barrido estático no sustituye esa prueba.

### Ronda 319

- El selector de niveles generaba las pestañas y solo después añadía sus IDs, relación `aria-controls` y estado de tabulación roving al activar el primer nivel. Ahora cada pestaña sale con su vínculo al panel `#ficha`, ID estable y `tabindex` inicial correcto desde el marcado generado; la selección posterior solo actualiza estado y foco.
- `node --check js/main.js` y `git -c core.whitespace=cr-at-eol diff --check -- js/main.js MEJORAS-SITIO-BACKLOG.md` pasaron. Sin esa configuración Git interpreta los finales CRLF preexistentes del archivo como espacios finales. La inspección estática confirma que `#ficha` declara `role="tabpanel"` y `aria-labelledby` se actualiza al ID seleccionado. Falta comprobar el árbol de accesibilidad y navegación por flechas con lector de pantalla en navegador.

### Ronda 320

- Los filtros de búsqueda ya tenían etiquetas individuales, pero el contenedor anunciaba «Filtros de búsqueda» con `aria-label` sin un rol que diera semántica a esa agrupación. Ahora usa `role="group"` para que las tecnologías de asistencia puedan identificar el conjunto Tema/Nivel.
- Revisé los enlaces locales y fragmentos declarados en las páginas HTML activas (excluí la carpeta archivada `_backup_pre_animaciones`); no encontré archivos ni IDs de destino inexistentes. La raíz `/` de la página 404 se resolvió como la ruta de inicio. Esta comprobación estática no valida respuestas del servidor, enlaces externos ni navegación real con lector de pantalla.

### Ronda 321

- Los enlaces del esquema de sedes desplazaban la vista hasta cada tarjeta, pero el destino (`article`) no recibía foco. Las cuatro fichas ahora usan `tabindex="-1"` para admitir enfoque programático sin añadir paradas al orden normal de Tab; el CSS muestra un contorno de foco visible al llegar desde teclado.
- Verificación estática: los cuatro `href="#sede-*"` coinciden con IDs que ahora pueden recibir foco y mantienen `scroll-margin-top`. `git -c core.whitespace=cr-at-eol diff --check` pasó para `index.html`, `css/sedes.css` y este registro. Falta probar comportamiento nativo del navegador y lector de pantalla.

### Ronda 322

- El aviso de teléfono copiado permanecía fijado y podía cruzarse con los accesos flotantes de WhatsApp y del asistente en móvil. Ahora se limpia a los 4,5 segundos (reiniciando el temporizador en cada resultado), se oculta visualmente cuando está vacío y en anchos móviles queda por encima de ambos controles respetando el área segura del dispositivo. El mensaje de error de copia también usa el mismo ciclo temporal y sigue anunciado como `role="status"`.
- `node --check js/sedes.js` y `git -c core.whitespace=cr-at-eol diff --check -- js/sedes.js css/sedes.css MEJORAS-SITIO-BACKLOG.md` pasaron. Falta probar la superposición y el anuncio de estado en Safari iOS/Chrome Android reales.

### Ronda 323

- El resumen «Próximas fechas de tareas» aceptaba cualquier cadena con forma `AAAA-MM-DD`; una fecha imposible (por ejemplo, 30 de febrero) podía ser normalizada por JavaScript y mostrarse como otro día. Añadí validación ISO con comprobación de ida y vuelta para las próximas tareas y la etiqueta de entrega vencida; el formateador muestra «Fecha no disponible» cuando recibe un valor inválido.
- `node --check portal/live.js` y `git -c core.whitespace=cr-at-eol diff --check -- portal/live.js MEJORAS-SITIO-BACKLOG.md` pasaron. La revisión estática confirma que el resumen filtra con `isValidIsoDate`; falta comprobar casos límite en ejecución con datos de demostración y de producción.

### Ronda 324

- Apliqué la misma validación de fecha a la exportación CSV de asistencia. Antes podía escribir literalmente una fecha con forma ISO pero imposible (como `2026-02-30`) recibida en metadata; ahora esa celda queda vacía si no representa una fecha real. La descarga sigue exportando el resto de campos válidos del registro.
- `node --check portal/live.js` y `git -c core.whitespace=cr-at-eol diff --check -- portal/live.js MEJORAS-SITIO-BACKLOG.md` pasaron. La búsqueda estática confirma que el CSV usa `isValidIsoDate`; falta probar generación/lectura del CSV con datos sintéticos.

### Ronda 325

- Confirmé que el backend ya rechaza fechas de calendario inválidas al crear o editar asistencia, tareas y pagos. En datos históricos malformados, las tarjetas de pagos y asistencia podían ocultar la fecha sin explicarlo; ahora muestran «Fecha no disponible» en vez de omitirla, gracias al mismo formateador validado del dashboard.
- `node --check portal/live.js` y `git -c core.whitespace=cr-at-eol diff --check -- portal/live.js MEJORAS-SITIO-BACKLOG.md` pasaron. La validación de backend se comprobó en `server/validation.js`; falta probar cómo se ven los avisos con un registro histórico inválido en navegador.

### Ronda 326

- Añadí nombres accesibles a los formularios de filtros de calificaciones y asistencia («Filtros de calificaciones» y «Filtros de asistencia»). Al navegar entre formularios con tecnología de asistencia, ahora se entiende el propósito del formulario además del nombre individual de cada campo.
- `node --check portal/grades-view.js`, `node --check portal/live.js` y `git -c core.whitespace=cr-at-eol diff --check -- portal/grades-view.js portal/live.js MEJORAS-SITIO-BACKLOG.md` pasaron. La inspección estática confirma ambos `aria-label`; falta comprobar cómo los anuncian lectores de pantalla reales.

### Ronda 327

- El filtro mensual de asistencia del servidor compara el texto de fecha para seleccionar el mes. Aunque la API impide guardar fechas imposibles nuevas, un registro histórico como `2026-02-30` podía entrar en los resultados de febrero y alterar el resumen. La interfaz ahora lo excluye cuando se aplica mes y anuncia cuántos registros con fecha inválida omitió; el cursor de paginación sigue usando la página original del servidor para no saltar registros válidos.
- `node --check portal/live.js` y `git -c core.whitespace=cr-at-eol diff --check -- portal/live.js MEJORAS-SITIO-BACKLOG.md` pasaron. La inspección estática confirma que el filtrado ocurre después de verificar el cursor y antes de resumen/exportación; falta validar con datos históricos de prueba y paginación real.

### Ronda 328

- Las cinco acciones del directorio decían «Cómo llegar» y abrían rutas de Google Maps aunque las direcciones no están confirmadas como ubicaciones exactas. Ahora abren una búsqueda de dirección, se llaman «Buscar dirección en Google Maps» y el texto del directorio aclara que son referencias sin coordenadas verificadas; pide revisar el resultado y confirmar la ubicación antes de desplazarse. No añadí pines ni coordenadas.
- La estructura `maps/search/?api=1&query=...` sigue la documentación oficial de [Google Maps URLs](https://developers.google.com/maps/documentation/urls/get-started). Revisión estática: 5/5 enlaces usan acción `search`, `api=1`, `query` no vacío y `target="_blank" rel="noopener noreferrer"`; falta confirmar cada dirección en Maps y validar el destino real con el colegio.

### Ronda 329

- Renombré la clase CSS `sede-directions` a `sede-map-search` en los cinco enlaces de la portada, ya que ahora abren búsquedas de direcciones y no rutas de navegación. El selector visual se mantiene asociado a esas acciones y coincide con su función actual.
- Revisión estática: 5 enlaces usan `sede-map-search`, no quedan usos activos de `sede-directions` en HTML/CSS y `git -c core.whitespace=cr-at-eol diff --check -- index.html css/sedes.css MEJORAS-SITIO-BACKLOG.md` pasó.

### Ronda 330

- Contrasté las cinco direcciones de búsqueda de portada con el directorio público del sitio institucional actual: Crespo (preescolar y primaria/bachillerato), Concepción, Country y Turbaco coinciden. El texto ahora indica que las direcciones corresponden a ese directorio, pero que los enlaces buscan el texto y no fijan coordenadas.
- Fuente consultada: [directorio público de Beverly Hills School](https://beverlyhillsschool.aule.co/app/pages/WBR8nCLf5lTkJy9/pages/gallery.html). La herramienta web no pudo abrir los enlaces cortos de Google Maps que publica esa página; por ello no afirmo que el resultado/pin de Maps sea preciso ni que horarios y vigencia estén confirmados. `git -c core.whitespace=cr-at-eol diff --check -- index.html MEJORAS-SITIO-BACKLOG.md` pasó.

### Ronda 331

- La página interna `nosotros/sede.html` ya advertía que se debe confirmar la vigencia de los datos, pero no explicaba que sus enlaces de Maps son búsquedas de texto. Añadí que no garantizan un pin exacto, para que esta limitación también aparezca al entrar por esa página y no solo por la portada.
- Revisión estática: la página usa cinco enlaces `maps/search`, no rutas `/dir`; `git -c core.whitespace=cr-at-eol diff --check -- nosotros/sede.html MEJORAS-SITIO-BACKLOG.md` pasó. Sigue sin comprobarse el pin devuelto por Maps ni la vigencia de direcciones/horarios.

### Ronda 332

- El selector de niveles de la portada usa pestañas con navegación por flechas e Inicio/Fin. Añadí una instrucción breve visible y la asocié con `aria-describedby`, para que tanto visitantes como lectores de pantalla conozcan esas teclas sin tener que descubrirlas por ensayo.
- Revisión estática: el texto describe las teclas que maneja `js/main.js`; el identificador `niveles-ayuda` es único y el tablist lo referencia. `node --check js/main.js` y `git -c core.whitespace=cr-at-eol diff --check -- index.html css/styles.css MEJORAS-SITIO-BACKLOG.md` pasaron. Falta validarlo visualmente en tamaños móvil/escritorio y probar teclas con lector de pantalla.

### Ronda 333

- Revisé las reglas responsive del selector: desde 960 px las etapas se distribuyen en dos columnas; en móvil se reducen los círculos a 76 px y en pantallas de hasta 380 px baja el tamaño del título. La ayuda añadida en la ronda anterior queda antes del selector y asociada al tablist, por lo que permanece disponible en todas esas anchuras.
- Intenté inspeccionar el sitio en Brave, pero `localhost:8765` devuelve `ERR_CONNECTION_REFUSED`; el entorno impide abrir un socket local (`Intento de acceso a un socket no permitido`). Detuve el servidor de vista previa. No pude verificar el renderizado real ni el árbol de accesibilidad en navegador; no concluyo que la vista visual pasó.

### Ronda 334

- La auditoría de metadatos encontró cuatro páginas internas de Nosotros (equipo, historia, proyecto y sedes) sin descripción ni canonical y, a diferencia de las maquetas académicas/admisiones, sin marca `noindex`. Como contienen datos institucionales pendientes de confirmación y no están en el sitemap, añadí `noindex` para evitar que buscadores las presenten como fichas oficiales mientras se verifican; los enlaces siguen siendo rastreables. Siguen accesibles desde la navegación del sitio.
- Repetí la revisión sobre las 25 páginas HTML activas, resolviendo rutas desde la raíz de despliegue y comprobando fragmentos contra IDs del destino; no quedan enlaces locales o anclas rotas. Las páginas indexables actuales tienen un título, una descripción y un canonical cada una; no encontré IDs duplicados. El primer resultado del comprobador fue un falso positivo por el `href` de recomendación que `404.html` construye en JavaScript; el análisis actualizado lo excluye expresamente. `git -c core.whitespace=cr-at-eol diff --check -- nosotros/equipo.html nosotros/historia.html nosotros/proyecto.html nosotros/sede.html MEJORAS-SITIO-BACKLOG.md` pasó. No comprobé metadatos en HTTP ni resultados reales de buscadores porque no hay servidor local accesible.

### Ronda 335

- En la gestión del Portal, las cuentas y la lista de asignaciones mostraban los códigos internos de rol (`acudiente`, `coordinacion`, `tesoreria`) directamente. Ahora se presentan nombres en español —Acudiente, Coordinación, Tesorería, etc.— mientras los valores enviados a la API siguen siendo los códigos esperados. También reemplacé «estudiante sintético» por «perfil de estudiante», que describe mejor la acción para quien administra el prototipo.
- Revisión estática: lista, selector de rol y selector de usuario usan las etiquetas humanas; las opciones conservan los valores originales del backend. `node --check portal/manage-users.js` y `git -c core.whitespace=cr-at-eol diff --check -- portal/manage-users.js MEJORAS-SITIO-BACKLOG.md` pasaron. No pude confirmar el formulario renderizado con una sesión Portal conectada a PostgreSQL.

### Ronda 336

- El cambio de contraseña elimina todas las sesiones del usuario y devuelve al formulario de ingreso. Añadí una nota visible que explica que habrá que autenticarse de nuevo y la relacioné con el campo de nueva contraseña mediante `aria-describedby`.
- Revisión estática: el aviso está en el formulario enviado, el ID existe una sola vez y el servidor efectivamente elimina las sesiones tras cambiar el hash; `node --check portal/live.js` y `git -c core.whitespace=cr-at-eol diff --check -- portal/live.js MEJORAS-SITIO-BACKLOG.md` pasaron. Falta confirmar el anuncio de lector de pantalla y el flujo completo con sesión válida y PostgreSQL.

### Ronda 337

- En el formulario de edición de cuentas aclaré dos efectos que antes solo se descubrían al guardar: el servidor impide cambiar el rol mientras haya perfiles de estudiante asignados, y desactivar bloquea el ingreso/revoca las sesiones pero conserva los vínculos para una futura reactivación. Cada ayuda queda asociada a su selector con `aria-describedby`.
- Revisión estática: el backend aplica el conflicto por rol en la transacción y revoca sesiones en cada actualización; ambos avisos solo se muestran al editar una cuenta y sus IDs son únicos en la vista. `node --check portal/manage-users.js` y `git -c core.whitespace=cr-at-eol diff --check -- portal/manage-users.js MEJORAS-SITIO-BACKLOG.md` pasaron. Falta comprobar la explicación y los estados con una cuenta realmente asignada en PostgreSQL.

### Ronda 338

- Revisé retirar y reasignar un perfil: el backend elimina solo la fila de acceso, conserva el perfil y los registros, y libera `students.user_id` cuando se trata de una cuenta estudiante. Si el administrador abre Asignaciones antes de crear el primer perfil, ahora ve un acceso directo «Crear perfil de estudiante» en el mismo estado vacío, sin volver al menú de usuarios.
- Revisión estática: la acción solo aparece cuando no hay perfiles; la función de creación vuelve a la pantalla de usuarios al terminar y el enlace de asignaciones existente sirve para vincular después. `node --check portal/manage-users.js` y `git -c core.whitespace=cr-at-eol diff --check -- portal/manage-users.js MEJORAS-SITIO-BACKLOG.md` pasaron. No probé escrituras ni reasignaciones en PostgreSQL.

### Ronda 339

- Si se enviaba por error la misma asignación dos veces, PostgreSQL la mantenía única (`ON CONFLICT DO NOTHING`) y la API respondía `changed:false`, pero la interfaz siempre decía «Asignación guardada». Ahora el mensaje distingue el alta real del vínculo ya existente, para no reportar como cambio una operación idempotente sin efecto.
- Revisión estática: la interfaz usa el booleano `changed` que devuelve la ruta y mantiene el mensaje de éxito cuando se crea un acceso; `node --check portal/manage-users.js` y `git -c core.whitespace=cr-at-eol diff --check -- portal/manage-users.js MEJORAS-SITIO-BACKLOG.md` pasaron. No hice una escritura duplicada de prueba contra PostgreSQL.

### Ronda 340

- Los cambios de asignación revocan todas las sesiones de la cuenta afectada para que los permisos nuevos se vuelvan a cargar. Ahora la confirmación de retiro explica que el perfil y sus registros se conservan, pero que la cuenta debe iniciar sesión de nuevo; tras vincular o retirar, el mensaje confirma si hubo cambio y las sesiones fueron cerradas.
- Revisión estática: ambas rutas devuelven `changed`; el frontend solo afirma revocación cuando hubo modificación real y el DELETE efectivamente elimina las sesiones del usuario. `node --check portal/manage-users.js` y `git -c core.whitespace=cr-at-eol diff --check -- portal/manage-users.js MEJORAS-SITIO-BACKLOG.md` pasaron. No ejecuté cambios contra PostgreSQL.

### Ronda 341

- La lista administrativa y el selector de asignaciones consumen `GET /api/users`, pero el endpoint recortaba silenciosamente la respuesta a 200 cuentas. Para una instalación escolar que supere ese número, parte de la nómina no podía encontrarse ni asignarse desde la interfaz. Eliminé el límite fijo; el endpoint sigue restringido al rol administrador y conserva el orden estable por ID. Si el volumen crece mucho más, convendrá cambiar a búsqueda y paginación en servidor.
- Revisión estática: `GET /api/users` no acepta parámetros ni filtros arbitrarios, mantiene el `LIMIT` quitado solo en esa consulta y la autorización admin permanece antes del query. `node --check server/index.js` y `git -c core.whitespace=cr-at-eol diff --check -- server/index.js MEJORAS-SITIO-BACKLOG.md` pasaron. No medí latencia con una base poblada ni consulté una lista real.

### Ronda 342

- Añadí búsqueda inmediata en la lista de asignaciones por nombre de la cuenta o del estudiante, sin distinguir mayúsculas ni tildes. El texto de resultados anuncia coincidencias o ausencia de ellas; se usa `textContent` para que una búsqueda nunca se interprete como HTML. Los botones de retiro conservan el nombre de cuenta y perfil en su etiqueta accesible.
- Revisión estática: la búsqueda filtra solo los vínculos ya recibidos, no altera permisos ni escrituras y conserva controles al cambiar texto; `node --check portal/manage-users.js` y `git -c core.whitespace=cr-at-eol diff --check -- portal/manage-users.js portal/live.css MEJORAS-SITIO-BACKLOG.md` pasaron. Sigue sin probarse visualmente con una lista real o lector de pantalla.

### Ronda 343

- Los formularios de asignación tenían selectores de longitud completa para todas las cuentas y estudiantes, lo que se vuelve incómodo al crecer la matrícula. Añadí búsqueda antes de cada selector nativo: cuenta por nombre/rol/correo y estudiante por nombre/grado/sede/ID. Las opciones se filtran conservando selección por ID, se limpia una selección si deja de coincidir, y se anuncia el número de opciones encontradas. Reutilicé la misma búsqueda en la asignación opcional al crear un perfil.
- Revisión estática: las etiquetas y campos son controles HTML nativos; el filtro cambia solo visibilidad de opciones, no los valores enviados ni las reglas de API. `node --check portal/manage-users.js` y `git -c core.whitespace=cr-at-eol diff --check -- portal/manage-users.js portal/live.css MEJORAS-SITIO-BACKLOG.md` pasaron. Debe comprobarse en navegador la compatibilidad de `option.hidden`, teclado, lector de pantalla y listas grandes.

### Ronda 344

- Al revisar el filtro con la asignación opcional de perfil, detecté que la opción activa «Sin cuenta» podía ocultarse al buscar una cuenta. Ahora las opciones sin valor se conservan visibles; la búsqueda sigue limpiando una cuenta seleccionada que ya no coincide y el estado indica cuando «Sin cuenta» sigue disponible. `hidden` es el [atributo global estándar de HTML](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/hidden); esto no sustituye una prueba del control nativo en cada navegador.
- `node --check portal/manage-users.js` y `git -c core.whitespace=cr-at-eol diff --check -- portal/manage-users.js MEJORAS-SITIO-BACKLOG.md` pasaron. Falta comprobar en navegador que el menú nativo actualiza las opciones ocultas como se espera y que el lector de pantalla anuncia el estado.

### Ronda 345

- Revalidé el selector y el entorno para preparar una prueba real: `node --check portal/manage-users.js` y `git -c core.whitespace=cr-at-eol diff --check -- portal/manage-users.js portal/live.css MEJORAS-SITIO-BACKLOG.md` pasaron; la revisión del código confirma filtrado de opciones, limpieza de selección oculta y estado `role="status"`/`aria-live="polite"`.
- No fue posible abrir la aplicación conectada a PostgreSQL en este equipo: no existe `.env`, no está instalado `psql` y, aunque existe el CLI de Docker, el daemon no responde. No inicié servicios ni modifiqué datos. La compatibilidad visual y la interacción con lector de pantalla siguen sin verificarse.

### Ronda 346

- Al navegar desde el esquema de sedes a una ficha, el foco del destino ya era programable, pero el esquema no indicaba cuál ficha estaba abierta. Ahora los enlaces reciben `aria-current="location"` al coincidir con el fragmento actual y una marca visual de borde/doble contorno; la sincronización también se ejecuta si la página carga directamente con `#sede-*` y al cambiar el hash. Los enlaces siguen siendo anclas nativas, así que funcionan sin JavaScript.
- Revisión estática: cada uno de los cuatro destinos del esquema coincide con un `id` de tarjeta; el sincronizador solo inspecciona esos cuatro enlaces y elimina los estados anteriores al navegar a otro fragmento. `node --check js/sedes.js` y `git -c core.whitespace=cr-at-eol diff --check -- js/sedes.js css/sedes.css MEJORAS-SITIO-BACKLOG.md` pasaron. Falta probar foco, ancla, estado actual y contraste en navegador/lector de pantalla.

### Ronda 347

- Los botones «Copiar» de teléfono dependían de JavaScript, pero aparecían también cuando JavaScript no cargaba. Ahora permanecen ocultos hasta que `js/sedes.js` registra el manejador de copia; el enlace `tel:` y el número visible siguen disponibles. Esto evita ofrecer una acción inerte y conserva la llamada o copia manual como alternativas.
- Revisión estática: `node --check js/sedes.js` y `git -c core.whitespace=cr-at-eol diff --check -- js/sedes.js css/sedes.css MEJORAS-SITIO-BACKLOG.md` pasan. Los cinco controles HTML tienen `data-copy-phone` y el estado habilitador se añade después del manejador. Falta validar el comportamiento visual en navegador con JavaScript desactivado y activado.

### Ronda 348

- El selector de etapas de la portada se genera con JavaScript; con scripts desactivados quedaban vacíos el selector, la ficha y la escena. Añadí dentro de `<noscript>` una explicación y enlaces HTML directos a preescolar, primaria y bachillerato, ocultando en ese escenario los contenedores interactivos vacíos. Los enlaces tienen altura táctil mínima de 44 px y foco visible.
- Revisión estática: existen las tres rutas enlazadas; `node --check js/main.js` y `git -c core.whitespace=cr-at-eol diff --check -- index.html css/site.css MEJORAS-SITIO-BACKLOG.md` pasan. No se probó visualmente con scripting desactivado en navegador.

### Ronda 349

- El carrusel de docentes anunciaba la posición como «1–3 / 8», una notación poco clara fuera de contexto. Ahora muestra «Docentes 1–3 de 8» y `aria-atomic="true"` pide anunciar el mensaje completo cuando cambia al desplazarse o cambiar de sede. No se modifican las tarjetas ni el orden.
- Revisión estática: `node --check js/landing-refresh.js` y `git -c core.whitespace=cr-at-eol diff --check -- js/landing-refresh.js index.html MEJORAS-SITIO-BACKLOG.md` pasan. No validé el anuncio con lector de pantalla ni el comportamiento real del scroll.

### Ronda 350

- En la portada móvil, CSS ocultaba el menú principal y mostraba el botón hamburguesa aunque ese botón requiere JavaScript. Sin scripts, el cajón seguía oculto y no había navegación superior utilizable. Añadí dentro de `<noscript>` una barra alternativa con accesos a Inicio, niveles, equipo, admisiones, sedes, vida escolar, Académica y Portal BHS, y oculté el botón hamburguesa que no podría abrir el cajón; en escritorio la barra no aparece porque el menú principal sí queda visible.
- Revisión estática: se confirmaron los seis destinos internos (`inicio`, `niveles`, `equipo`, `admisiones`, `experiencias`, `vida`) y las dos rutas de páginas; `node --check js/main.js` y `git -c core.whitespace=cr-at-eol diff --check -- index.html css/site.css MEJORAS-SITIO-BACKLOG.md` pasan. Falta inspección visual real con ancho móvil y JavaScript desactivado.

### Ronda 351

- El control «Pausar fotos» quedaba habilitado y decía que iba a pausar el mosaico cuando ya aplicaba `prefers-reduced-motion` o la pausa global del sitio. Ahora observa los cambios de preferencia del dispositivo y de la clase global: refleja `aria-pressed`, mantiene el mosaico detenido, y comunica por qué no se puede accionar desde ese botón; cuando no hay una pausa global, el control individual sigue alternando Pausar/Reanudar fotos.
- Revisión estática: `node --check js/main.js` y `git -c core.whitespace=cr-at-eol diff --check -- js/main.js MEJORAS-SITIO-BACKLOG.md` pasan. No simulé el cambio de preferencia ni probé la comunicación con lector de pantalla.

### Ronda 352

- El resumen visual de asistencia comparaba cuatro conteos con longitudes relativas, pero no mostraba sus extremos de escala. Ahora presenta marcas visibles de 0 y del mayor conteo actual, y el texto confirma que todas las barras comparten esa escala y representan registros, no porcentajes. El límite se calcula a partir de los mismos datos visibles, sin inventar cifras ni transformar el conteo en tasa.
- Revisión estática inicial: `node --check portal/live.js` y `git -c core.whitespace=cr-at-eol diff --check -- portal/live.js portal/live.css MEJORAS-SITIO-BACKLOG.md` pasan. En la ronda 354 se corrigió el extremo derecho, que quedaba alineado con los conteos y no con la barra; falta validación visual y con lector de pantalla.

### Ronda 353

- Si falla una escritura en un formulario del Portal, el error aparecía dentro del formulario como alerta, pero el foco permanecía en el botón «Guardando…» y podía perderse la orientación visual/por teclado. Ahora la alerta se vuelve enfocable y recibe el foco al capturarse un error de servidor, además de mantener el anuncio `role="alert"`. La validación nativa previa sigue enfocando por sí misma el campo inválido.
- Revisión estática: `node --check portal/live.js` y `git -c core.whitespace=cr-at-eol diff --check -- portal/live.js MEJORAS-SITIO-BACKLOG.md` pasan. No forcé una respuesta de error en el Portal ni comprobé el anuncio con tecnologías de asistencia.

### Ronda 354

- En la escala de asistencia, la marca del máximo quedaba en la tercera columna (debajo de los conteos) aunque las barras terminan en la segunda. Superpuse las dos marcas en la columna de la barra y alineé la del máximo a su borde derecho; en móvil ambas usan la columna que ocupa el carril. Así el extremo de la escala y la longitud de las barras tienen la misma referencia.
- Revisión estática: `git -c core.whitespace=cr-at-eol diff --check -- portal/live.css MEJORAS-SITIO-BACKLOG.md` pasa. Confirmé que las dos marcas comparten columna y fila, y que el breakpoint móvil las asigna a la columna única del carril; no está verificado por captura de pantalla real.

### Ronda 355

- El botón de la galería cambiaba de texto a «Reanudar fotos» pero mantenía dibujado el icono de pausa. Ahora muestra el icono de reproducción solo cuando la pausa individual está activa y el botón puede reanudar; con pausas globales o del dispositivo conserva el icono de pausa y el estado explicativo. El SVG se marcó decorativo porque el texto del botón comunica la acción y el estado.
- Revisión estática: `node --check js/main.js` y `git -c core.whitespace=cr-at-eol diff --check -- js/main.js index.html MEJORAS-SITIO-BACKLOG.md` pasan. No inspeccioné el render en navegador.

### Ronda 356

- Revisé el respaldo sin JavaScript contra la política CSP de la portada: `style-src-elem 'self'` permite hojas locales, pero bloquea los `<style>` inline que se habían añadido dentro del cuerpo de `<noscript>`. Por eso esos estilos no podían ocultar los contenedores vacíos ni el botón hamburguesa. Los moví a `css/no-script.css`, cargada desde un `<noscript><link>` válido en el `<head>` y permitida por CSP; quité las reglas duplicadas de la hoja principal. Así los enlaces alternativos y el selector limpio pueden operar bajo la política configurada.
- Revisión estática: las directivas CSP autorizan CSS propio, la hoja condicional existe, las dos etiquetas `<noscript>` del cuerpo ya no incluyen estilos inline y `git -c core.whitespace=cr-at-eol diff --check -- index.html css/site.css css/no-script.css MEJORAS-SITIO-BACKLOG.md` pasa. No pude validar en navegador realmente sin JavaScript.

### Ronda 357

- La barra móvil sin JavaScript tenía un enlace genérico «Académica» que llevaba a preescolar. Lo reemplacé por tres destinos explícitos —Preescolar, Primaria y Bachillerato— para que cada familia pueda abrir directamente la etapa que busca.
- Revisión estática: las tres páginas existen; los destinos internos de la barra (`inicio`, `niveles`, `equipo`, `admisiones`, `experiencias`, `vida`) tienen margen de scroll para el encabezado fijo; `git -c core.whitespace=cr-at-eol diff --check -- index.html MEJORAS-SITIO-BACKLOG.md` pasa. Falta ver el comportamiento en un teléfono sin JavaScript.

### Ronda 358

- Cambié la lista visual del resumen de asistencia por una lista de definiciones HTML: cada estado (`dt`) queda asociado semánticamente a su conteo (`dd`), mientras el carril permanece decorativo para lectores de pantalla. La barra conserva su alternativa textual completa y el orden de lectura estado → cantidad.
- Revisión estática: `node --check portal/live.js` y `git -c core.whitespace=cr-at-eol diff --check -- portal/live.js portal/live.css MEJORAS-SITIO-BACKLOG.md` pasan; el render construye `dl > div > dt + carril + dd` para cada estado. Falta validar lectura con tecnologías de asistencia y la composición móvil en navegador.

### Ronda 359

- En los filtros de calificaciones, «Aplicar filtros» y «Limpiar materia y periodo» tenían idéntico tratamiento visual. Asigné una clase al botón principal violeta y un estilo secundario claro con borde al de limpieza; ambos conservan altura táctil mínima de 44 px y el estado deshabilitado nativo.
- Revisión estática: `node --check portal/grades-view.js` y `git -c core.whitespace=cr-at-eol diff --check -- portal/grades-view.js portal/live.css MEJORAS-SITIO-BACKLOG.md` pasan. El estilo secundario usa texto #34334a y borde #555273 sobre blanco; no comprobé visualmente el ancho móvil.

### Ronda 360

- La navegación del Portal en pantallas de hasta 600 px usaba flex con base mínima de 140 px, que terminaba en una columna a anchos pequeños y ocupaba muchas filas cuando una cuenta tenía varios módulos. La cambié a una cuadrícula de dos columnas con anchos mínimos cero; las etiquetas largas pueden envolver y cada botón conserva una altura táctil base de 44 px. No cambia el orden ni la selección de módulos.
- Revisión estática: `git -c core.whitespace=cr-at-eol diff --check -- portal/live.css MEJORAS-SITIO-BACKLOG.md` pasa; el breakpoint aplica dos columnas y permite que el texto envuelva. Falta comprobar con viewport estrecho y zoom real.

### Ronda 361

- Con la cuadrícula móvil de dos columnas, etiquetas largas como «Observaciones» podían acercarse al ancho interior de cada botón en pantallas estrechas. Reduje solo la tipografía de los botones de navegación a 15 px y fijé interlineado de 1,3 en ese breakpoint; siguen siendo de ancho completo y mantienen la altura mínima global de 44 px.
- Revisión estática: `git -c core.whitespace=cr-at-eol diff --check -- portal/live.css MEJORAS-SITIO-BACKLOG.md` pasa. El límite real depende de fuente, plataforma y zoom; falta inspección visual a 320 px.

### Ronda 362

- Los mensajes globales de guardado/error del Portal se insertan antes de `#view`. Tras una lista larga, los usuarios podían desplazarse y perder de vista la confirmación o el error. Ahora `#status` queda pegado al borde superior mientras contiene texto, con fondo opaco, límite de ancho y salto de palabras; al vaciarse no conserva la tarjeta. Su anuncio sigue siendo `role="status"` cortés, no una alerta interruptiva.
- Revisión estática: `git -c core.whitespace=cr-at-eol diff --check -- portal/live.css MEJORAS-SITIO-BACKLOG.md` pasa. No verifiqué solapamiento ni comportamiento sticky con scroll real en móvil/escritorio.

### Ronda 363

- Al revisar el estado fijo encontré que el párrafo vacío aún retenía `min-height:28px` y márgenes, pese a no mostrar la tarjeta. Añadí una regla `:empty` que elimina altura, márgenes, padding y borde solo cuando no tiene texto; no usa `display:none`, de modo que el nodo de estado permanece en el DOM con su región viva.
- Revisión estática: `git -c core.whitespace=cr-at-eol diff --check -- portal/live.css MEJORAS-SITIO-BACKLOG.md` pasa; la regla vacía no coincide cuando `msg()` inserta un texto y la regla sticky sigue activa para estados no vacíos. No validé anuncios ni layout shift visualmente.

### Ronda 364

- La confirmación de descarga de asistencia solo decía que el CSV se había descargado, sin indicar cuántos registros exportó ni si se aplicaron filtros. Ahora el mensaje de estado anuncia el número exacto de filas visibles y resume los filtros de mes y estudiante, además del recordatorio de privacidad. El nombre del archivo no revela identidad estudiantil.
- Revisión estática: `node --check portal/live.js` y `git -c core.whitespace=cr-at-eol diff --check -- portal/live.js MEJORAS-SITIO-BACKLOG.md` pasan. No comprobé descarga real, lector de pantalla ni anuncio del mensaje en navegador.

### Ronda 365

- La confirmación de exportación académica solo daba el total, aunque el archivo depende de estudiante, materia y periodo elegidos. Ahora el estado anuncia el total y el alcance de esos filtros, y conserva que el CSV no es un boletín oficial y contiene información que debe guardarse en privado. No agrega nombres al archivo descargado.
- Revisión estática: `node --check portal/grades-view.js` pasa. No comprobé la interacción ni el anuncio con tecnologías de asistencia en navegador.

### Ronda 366

- Se detectó un filtro de estudiante que podía quedar obsoleto tras cambiar las asignaciones. La primera normalización ocurría al construir el formulario, después de enviar la consulta; por eso no garantizaba que la página ya cargada coincidiera con «Todos». Se corrigió en la ronda 367, limpiando el filtro antes de crear la consulta y reiniciando su cursor.


### Ronda 367

- La normalización del filtro obsoleto ahora ocurre al inicio de `render()`, antes de crear la petición de asistencia. Si el estudiante ya no está asignado o queda un único perfil y desaparece el selector, se limpia el filtro y se reinicia la paginación; consulta, formulario y exportación quedan en el mismo alcance.
- Revisión estática: `node --check portal/live.js` pasa. Falta reproducir la reasignación de estudiantes con el backend activo.

### Ronda 368

- Revisé por cálculo de luminancia algunos pares de texto/fondo de `portal/live.css`: botón y enlace principal 12.65:1, texto auxiliar #56566b sobre blanco 7.15:1, texto principal #24213f sobre el fondo de página #f4f3fa 13.96:1 y foco #c8281e sobre blanco 5.56:1. No requirieron cambios.
- El alcance es solo estos colores en sus fondos indicados: no prueba todos los componentes, estados hover/disabled, transparencias, contraste no textual, temas del sistema ni lectura con tecnología de asistencia. WCAG 2.2 AA sigue pendiente de revisión completa.

### Ronda 369

- El dashboard buscaba tareas con fecha futura dentro de las 200 tareas más recientes, por lo que podía omitir entregas próximas de tareas más antiguas. Añadí `GET /api/dashboard/tasks`, que devuelve las tres fechas futuras más cercanas con un filtro SQL de visibilidad según asignación/rol; tesorería recibe denegación explícita. El inicio usa este endpoint para su tarjeta de próximas tareas. Compartí `todayInBogota()` desde la validación para comparar fechas en la zona horaria configurada para el prototipo.
- Revisión estática: `node --check server/index.js`, `node --check server/validation.js` y `node --check portal/live.js` pasan. No consulté PostgreSQL ni probé los permisos por rol en runtime; hace falta ejecutar migraciones y validar el endpoint integrado.

### Ronda 370

- Ajusté los estados de la tarjeta de tareas para que ya no digan «recientes»: el endpoint busca fechas futuras de cualquier tarea visible y el vacío ahora aclara que no hay fechas futuras en las secciones disponibles para esa cuenta. También cambié la protección del endpoint de una denegación específica a una lista permitida explícita de roles académicos; un rol nuevo no obtiene acceso por defecto.
- Revisión estática: `node --check server/index.js` y `node --check portal/live.js` pasan. La política SQL y la lista de roles requieren validación integrada por rol al conectar PostgreSQL.

### Ronda 371

- La auditoría HTML encontró páginas sin meta description, pero todas las afectadas están marcadas `noindex` (contenido de demostración pendiente, Portal o 404). No agregué metadatos que pudieran dar apariencia de contenido oficial. La segunda pasada no encontró páginas indexables sin descripción.
- En la misma revisión estática del HTML publicado no aparecieron imágenes sin atributo `alt`, IDs duplicados, botones vacíos, enlaces `href="#"` ni enlaces `_blank` sin `noopener noreferrer`. Esto no verifica nombres accesibles calculados por JavaScript, contraste completo, interacción por teclado ni lector de pantalla.

### Ronda 372

- Las restricciones de metadata de tareas están declaradas `NOT VALID`, así que datos históricos podrían contener fechas que parecen ISO pero no existen en el calendario. La consulta de próximas tareas ahora filtra formato, días máximos por mes y años bisiestos antes de ordenar y aplicar `LIMIT 3`; una fecha imposible ya no puede desplazar una fecha válida.
- Revisión estática: `node --check server/index.js`, `node --check server/validation.js` y `node --check portal/live.js` pasan. No ejecuté la expresión SQL contra PostgreSQL, por lo que falta validarla con la base levantada y datos heredados de prueba.

### Ronda 373

- Tras crear un perfil desde Usuarios, la pantalla administrativa regresaba a la lista de cuentas pero el arreglo global `students` seguía con la respuesta anterior. Ahora la gestión refresca ese arreglo con `GET /students` y confirma el alta solo cuando la lista también quedó actualizada. Si falla el refresco, informa que el perfil se creó y pide recargar antes de crear registros para él.
- Revisión estática: `node --check portal/manage-users.js` y `node --check portal/live.js` pasan. No probé la operación con PostgreSQL conectado.

### Ronda 374

- Corregí el texto del dashboard que decía que todas las tarjetas usaban las 200 filas recientes: notas, asistencia y comunicados usan esa ventana; tareas muestra las tres próximas fechas futuras en los registros permitidos. Cambié «Calificación más reciente» por «Calificación reciente válida» para no prometer que un dato inválido posterior queda incluido.
- Revisión estática: `node --check portal/live.js` pasa. La consulta y el alcance descritos dependen de la validación de PostgreSQL pendiente.

### Ronda 375

- El resumen del dashboard convertía un `period` booleano (`true`) al número 1, mientras que la gráfica de calificaciones lo rechaza por tipo. Agregué la misma comprobación de valor numérico finito antes de aceptar el periodo; una fila histórica de formato inválido ya no puede aparecer en el resumen como Periodo 1.
- Revisión estática: `node --check portal/live.js` pasa. No probé filas históricas en PostgreSQL.

### Ronda 376

- El recorrido por etapas usaba una columna `1fr` con tamaño mínimo intrínseco automático. La cambié a `minmax(0,1fr)` en escritorio y móvil, y permití que la descripción se parta ante palabras largas, para reducir desbordamientos cuando el contenido cambia o se amplía el texto.
- Revisión estática: comprobé que ambas grillas usan un mínimo flexible y que la regla permite ajustar el texto. Falta inspección visual a 320 px, zoom alto y navegador real.

### Ronda 377

- Si el texto del buscador tenía un carácter, los resultados se vaciaban y el mensaje solo pedía escribir más, aunque el usuario quisiera buscar con filtros de tema/nivel. Ahora el estado explica que también puede borrar el texto y conservar esos filtros.
- Revisión estática: `node --check js/site-search.js` pasa. No revisé interacción visual ni anuncios en navegador.

### Ronda 378

- Revisé todos los `href` internos del HTML publicado: los archivos destino y fragmentos apuntan a destinos existentes. El recorrido de admisiones tiene rutas internas válidas y sus consultas por sede abren enlaces directos de WhatsApp; la página aclara que el flujo es orientativo y no inscribe ni garantiza cupo.
- El rastreo no comprueba enlaces externos en la red ni rutas construidas por JavaScript; tampoco confirma que teléfonos o disponibilidad estén vigentes.

### Ronda 379

- Contrasté los 24 destinos del índice del buscador local con los IDs de `index.html` y los archivos presentes. No encontré rutas o fragmentos inexistentes, por lo que no cambié el índice.
- La verificación no ejecuta el buscador en navegador ni prueba si destinos externos responden; solo comprueba coincidencia estática entre href y archivos/IDs locales.

### Ronda 380

- Revisé el cambio de sección con teclado/lector de pantalla en el código: el botón de la sección activa mantiene `aria-current="page"`, el contenedor de contenido conserva nombre accesible y al terminar cada carga se enfoca su encabezado `h2` con `tabindex="-1"`. La ruta de error también enfoca el encabezado. No encontré desajuste estático entre módulo seleccionado y sección anunciada.
- Esta revisión no simula tecnologías de asistencia ni confirma el orden de foco en navegador móvil; la comprobación interactiva sigue pendiente.

### Ronda 381

- Revisé las señales de estado de asistencia y pagos: las etiquetas visuales incluyen texto explícito («Estado · Presente/Ausente…», «Pendiente/Pagado/Vencido»), así que el significado no depende del color. Los gráficos de asistencia ocultan los carriles decorativos a lectores de pantalla y mantienen etiquetas y conteos; la gráfica de notas ofrece valores `meter` textuales. Hay reglas de alto contraste para los carriles.
- No encontré una dependencia exclusiva del color en estas vistas. La inspección de código no sustituye una prueba en escala de grises, modo de colores forzados y tecnologías de asistencia.

### Ronda 382

- El esquema de sedes ya se apila en una columna por debajo de 720 px y vuelve las tarjetas a una columna por debajo de 380 px. Añadí `min-width: 0` a las áreas de descripción/enlaces y ajuste de quiebre a los nombres de sede, para que contenido largo no imponga su ancho mínimo a la cuadrícula.
- Revisión estática: comprobé las reglas y breakpoints en `css/sedes.css`. Falta inspección visual con nombres largos, viewport de 320 px y zoom real.

### Ronda 383

- Revisé estáticamente prioridad y carga de imágenes de portada y galería. La imagen principal del hero tiene `fetchpriority="high"`; los recursos secundarios de portada y las tarjetas de galería declaran `loading="lazy"`, dimensiones y `decoding="async"` donde corresponde. No encontré una imagen secundaria marcada como prioritaria ni una corrección clara sin datos de red.
- Esta revisión no mide bytes transferidos, LCP, caché ni disponibilidad de la fuente externa de galería; requiere análisis en navegador/red y entorno publicado.

### Ronda 384

- El servidor Node aplicaba `X-Robots-Tag: noindex` y `Cache-Control: no-store` a todas las rutas, bloqueando indexación y caché también para páginas públicas. Además, su CSP omitía el host externo aprobado para imágenes de la galería. Ahora distingue rutas públicas, `/portal/` y `/api/`: el sitio público conserva una CSP que permite ese host y usa caché corta de 5 minutos; Portal/API permanecen `no-store` y noindex. Añadí directivas `worker-src`, manifest y protección de Trusted Types según el despliegue previsto.
- Revisión estática: `node --check server/index.js` pasa y confirmé las ramas de CSP, indexación y caché en el código. No inicié HTTP ni probé encabezados desde un navegador/servidor desplegado.

### Ronda 385

- El servidor estático solo debe publicar archivos visuales y código necesarios para las páginas. No encontré ninguna referencia del sitio Node a archivos JSON estáticos o manifiestos web; retiré esas extensiones de la lista MIME permitida para evitar que un archivo de datos colocado por accidente en `assets/`, `js/` o `public/` quedara expuesto. La API JSON sigue respondiendo por sus rutas explícitas.
- La lista de rutas también rechaza `..`, resuelve el path bajo la raíz, valida `realpath` para impedir symlinks y limita `/portal/` a archivos concretos. Revisión estática: `node --check server/index.js` pasa; el comportamiento HTTP requiere validación en servidor activo.

### Ronda 386

- Revisé los caminos de éxito y error tras separar las cabeceras en la ronda 384. Las rutas `/api/` reciben `private, no-store` antes de generar JSON; `portal/` usa el mismo control; el fallback HTML de login mantiene `no-store` explícito. La respuesta API no reemplaza las cabeceras ya fijadas al establecer solo su `Content-Type`.
- No encontré un camino de autenticación que pueda cachear datos de sesión. Esta es una revisión de flujo/código; no confirma el comportamiento de proxy inverso, navegador ni CDN.

### Ronda 387

- Revisé la revocación de acceso: cada petición vuelve a comprobar que la cuenta esté activa y que la sesión no haya vencido; cambiar rol o desactivar la cuenta elimina las sesiones en la misma transacción; cambiar asignaciones elimina las sesiones cuando sí hubo cambio; el cambio de contraseña también cierra todas las sesiones del usuario. Las lecturas de registros y perfiles vuelven a filtrar por asignaciones actuales.
- No encontré una sesión persistente evidente en el flujo revisado. La inspección es estática y no cubre carreras de peticiones concurrentes ni una prueba real de revocación en PostgreSQL.

### Ronda 388

- Encontré un fallo en el descubrimiento de migraciones: `server/setup.js` solo aceptaba nombres con formato `NNN.sql`, por lo que omitía silenciosamente `004_grade_constraints.sql` y `005_module_metadata_constraints.sql`. Ahora acepta sufijos descriptivos numerados y ordena las migraciones por su prefijo numérico; estas restricciones ya podrán registrarse y aplicarse al ejecutar el setup.
- Revisión estática: `node --check server/setup.js` pasa y los cinco nombres actuales cumplen el patrón de descubrimiento. No ejecuté el setup contra PostgreSQL; falta verificar el registro `schema_migrations` y la aplicación de las restricciones en una base real, especialmente para datos existentes.

### Ronda 389

- Las reglas SQL previas para asistencia, tareas y pagos comprobaban forma `AAAA-MM-DD`, pero podían aceptar fechas inexistentes como 31 de febrero si los datos entraban por fuera de la validación Node. Añadí la migración `006_metadata_calendar_dates.sql`: protege escrituras futuras con reglas de días por mes y años bisiestos; conserva `NOT VALID` para no bloquear despliegues con registros heredados que aún requieren saneamiento.
- Revisión estática: `node --check server/setup.js` pasa y confirmé que el nombre 006 coincide con el patrón de descubrimiento. No ejecuté ni validé la sintaxis de estas restricciones en PostgreSQL; antes de desplegar se debe aplicar en una copia de la base y revisar filas antiguas antes de validar las restricciones históricas.

### Ronda 390

- Revisé de nuevo el SQL de la migración 006: cada `CASE` convierte día/mes/año solo después de validar la forma de fecha, limita febrero según la regla gregoriana de años bisiestos y deja el resto de meses en 30 o 31 días. Confirmé que el runner aplica SQL y registra el nombre dentro de la misma transacción, así que un error no deja el ledger marcado como aplicado.
- No encontré una inconsistencia estática que requiriera otro cambio. `node --check server/setup.js` pasa y los tres constraints son `NOT VALID`. PostgreSQL aún no está verificado: `psql` no está instalado en el entorno y esta revisión no ejecutó contenedor ni migración; se requiere validación en una base de staging antes de despliegue.

### Ronda 391

- La activación de las restricciones hacía fallar el seed de demostración: insertaba tareas, asistencias y pagos con metadata vacía. Ahora crea fechas de hoy/mañana en la zona Bogotá y metadata sintética que satisface las reglas de cada módulo; los pagos siguen marcados explícitamente como ejemplos sin validez académica.
- Revisión estática: `node --check server/setup.js` pasa. No ejecuté `db:seed` ni consultas SQL, porque PostgreSQL no está disponible en el entorno; falta comprobar la carga en una base desechable con migraciones aplicadas.

### Ronda 392

- El modo `db:seed` verificaba entorno de producción y contraseña después de ejecutar las migraciones; un seed que debía rechazarse podía cambiar el esquema antes de fallar. Moví ambos prechecks al inicio del flujo, antes de adquirir una conexión o aplicar SQL. El modo normal `db:migrate` conserva su ejecución habitual.
- Revisión estática: `node --check server/setup.js` pasa y el orden del código sitúa las guardas antes de `db.connect()`. No ejecuté comandos contra PostgreSQL; falta validar `db:seed` con base desechable y confirmar operacionalmente que el precheck en producción no abre conexión.

### Ronda 393

- La protección de base vacía del seed miraba solo `users`; una base parcial con estudiantes u otros registros podía pasar y las asignaciones demo por ID podían apuntar a perfiles preexistentes. Ahora revisa todas las tablas de aplicación y aborta si encuentra filas. Además, toma un advisory lock exclusivo para serializar dos seeds simultáneos antes de esa revisión. También confirmé estáticamente que el runner serializa migraciones con advisory lock y registra cada archivo aplicado dentro de la misma transacción, lo que permite recuperar 004–006 omitidas por versiones anteriores sin volver a crear constraints ya registrados.
- Revisión estática: `node --check server/setup.js` pasa. No ejecuté PostgreSQL, así que el query de preflight y el seed siguen pendientes de validar en una base desechable; tampoco probé dos instancias concurrentes.

### Ronda 394

- En el esquema de sedes, la advertencia de que no representa distancias ni ubicaciones exactas estaba antes del landmark de navegación, pero no vinculada a él. Ahora el landmark del directorio referencia esa descripción con `aria-describedby`, de modo que quien navegue directamente entre landmarks también reciba el alcance del esquema y la advertencia de verificación de direcciones.
- Revisión estática: comprobé que `aria-describedby` apunta al ID único de la descripción existente y que los enlaces internos siguen apuntando a fichas presentes. No hice una prueba real con lector de pantalla ni inspección de navegador móvil.

### Ronda 395

- Editar una entrega actualizaba `created_at`, por lo que se perdía la hora de recepción original. La migración `007_submission_update_time.sql` agrega `updated_at` y copia `created_at` a filas existentes; el endpoint conserva la primera entrega y avanza solo la fecha de edición al guardar cambios. La consulta de personal muestra ambas fechas cuando hubo una edición posterior.
- Revisión estática: `node --check server/index.js` y `node --check portal/live.js` pasan; el runner descubre el nombre de migración 007. No probé migración ni envío en PostgreSQL; sigue pendiente validarlo en una base desechable y confirmar el texto en navegador.

### Ronda 396

- La API verificaba que las entregas correspondieran a tareas y al perfil actual, pero el esquema SQL solo exigía que `task_id` existiera en `records`. Un script u otra ruta de escritura podía asociar una entrega a un comunicado o a un estudiante diferente. La migración `008_submission_task_integrity.sql` agrega una clave compuesta de referencia y una marca de módulo fija a `tareas`; las nuevas filas quedan protegidas por PostgreSQL. Constraints `NOT VALID` preservan registros heredados para revisión sin borrarlos.
- Revisión estática: `node --check server/index.js` pasa y el nombre 008 coincide con el descubridor del setup. No validé la clave foránea ni compatibilidad con datos preexistentes en PostgreSQL; falta aplicarla en staging y revisar inconsistencias heredadas.

### Ronda 397

- Añadí en calificaciones una vista imprimible de las filas visibles para el estudiante, materia y periodo seleccionados. El documento se identifica como resumen de consulta no oficial, incluye escala, filtros y hora de generación, advierte si el conjunto supera 200 filas o si se omitieron datos inválidos, y no imprime la interfaz ni controles del Portal. La tabla mantiene encabezados accesibles y los registros provienen de la respuesta ya autorizada por la API.
- Revisión estática: `node --check portal/grades-view.js` pasa y comprobé que el reporte se construye solo con notas cargadas/validadas. La integración existente cubre algunos límites de rol, pero no las entregas ni todos los cruces de perfil; no ejecuté pruebas. No hice previsualización en navegador ni probé impresoras/PDF móvil; tampoco sustituye un boletín institucional.

### Ronda 398

- Compose ya publica PostgreSQL solo en loopback (`127.0.0.1:5432`), pero la documentación pedía respaldos/restauraciones sin procedimiento. Añadí pasos PowerShell para crear dump custom, copiarlo al host, calcular su hash y restaurarlo a una base de ensayo nueva; la guía advierte que el volumen no es respaldo y pide copias cifradas fuera del VPS. Excluí `backups/` y `*.dump` de Git para reducir el riesgo de subir datos personales.
- Revisión estática: confirmé el binding de loopback, los pasos y controles de salida por comando, y que las reglas de `.gitignore` cubren esos artefactos. No ejecuté dump ni restauración; el flujo debe probarse con PostgreSQL de staging y acordar RPO/RTO antes de producción.

### Ronda 399

- El endpoint `/api/health` verificaba solo `SELECT 1`, así que podía anunciar disponibilidad aunque faltaran tablas o restricciones añadidas por migraciones nuevas. Ahora carga los nombres migratorios presentes en esta versión y responde `503` hasta confirmar que todos aparecen en `schema_migrations`, además de comprobar la conexión. Actualicé la guía de Node para usarlo como señal de readiness y recordar ejecutar `db:migrate` antes de desplegar.
- Revisión estática: `node --check server/index.js` pasa; el endpoint no requiere autenticación y la API mantiene `private, no-store`. No probé las respuestas HTTP ni una base con migraciones atrasadas porque PostgreSQL de staging no está disponible.

### Ronda 400

- Sin JavaScript, la búsqueda mostraba controles que no podían filtrar y un texto de estado que parecía invitar a usarlos. Ahora esos controles/estado se ocultan solo en el modo sin scripts y aparece un directorio estático, agrupable con lectura y enlaces directos a niveles, admisiones, sedes, ayuda y Portal. Los títulos siguen marcando páginas de muestra o pendientes de confirmación.
- Revisión estática: validé IDs de fragmento y destinos de archivo de los enlaces nuevos. No hice prueba con scripts desactivados en un navegador ni evaluación con lector de pantalla.

### Ronda 401

- Revisé las gráficas actuales del Portal: asistencia etiqueta cada estado con su conteo, explica la escala compartida y los carriles decorativos están ocultos a lectores de pantalla; calificaciones anuncian el valor textual, escala 0–5, cantidad, e incluyen una tabla equivalente. Hay reglas de colores forzados y estos componentes no dependen de animación para comunicar datos. No encontré discrepancias estáticas que justificaran modificar los gráficos.
- La revisión del CSS confirma que filtros/tabla se apilan o permiten desplazamiento horizontal en pantallas angostas. No inspeccioné renderizado de navegador, contraste medido ni salida de lector/alto contraste real; faltan esas comprobaciones manuales.

### Ronda 402

- El buscador describía las páginas de vida escolar y galería como contenido de experiencias/fotos institucionales, pero las miniaturas locales están marcadas provisionalmente. Actualicé sus descripciones: noticias aclara que es muestra y la galería diferencia las miniaturas provisionales del enlace al repositorio oficial de fotos.
- Revisión estática: `node --check js/site-search.js` pasa; confirmé en `noticias.html` y `galeria.html` que las miniaturas llevan alt provisional y que `galeria.html` ofrece el enlace oficial citado. No inspeccioné el resultado visual en navegador.

### Ronda 403

- Las miniaturas locales WebP de `noticias.html` y la primera galería de `galeria.html` ya usan `loading="lazy"` y variantes responsivas, pero no `decoding="async"`. Añadí el atributo a las 12 referencias locales. Las fotos institucionales remotas ya declaraban decodificación asíncrona y no se modificaron.
- Revisión estática: comprobé que todas las imágenes locales diferidas de esas páginas declaran `decoding="async"`, y que las imágenes remotas existentes conservan su atributo, texto alternativo y host CSP. No medí tiempos de render ni bytes en navegador; la mejora reduce la posibilidad de que la decodificación de estas imágenes bloquee el renderizado, pero su efecto real debe medirse en el sitio servido.

### Ronda 404

- La auditoría estática de imágenes en HTML encontró cuatro logos pequeños de portada con `loading="lazy"` pero sin `decoding="async"`. Añadí la decodificación asíncrona para uniformar el comportamiento de los recursos diferidos. La revisión también confirma que la portada no tiene un formulario para recibir mensajes: actualmente publica teléfono, correo y enlaces a WhatsApp; no se anuncia un envío que el servidor no procese.
- Revisión estática: el parser HTML encontró cero imágenes sin `alt` o dimensiones, y cero imágenes diferidas sin decodificación asíncrona en el repositorio revisado. En `index.html` confirmé cuatro logos con ambos atributos y que las rutas de contacto son enlaces. No probé representación ni clics en navegador; el correo/WhatsApp dependen de las aplicaciones y canales externos del visitante.

### Ronda 405

- Ejecuté la suite automatizada existente del servidor: 8 pruebas unitarias pasan y 1 prueba integral se omite porque no se definió `BHS_TEST_ORIGIN`. Esta prueba integral cubre inicio de sesión entre cuentas, persistencia, CSRF, revocación y archivos privados; todavía no hay evidencia de esos flujos funcionando en runtime.
- Comprobé el entorno: Node v26.13.1 y la dependencia `pg` están instalados; Docker Desktop se intentó iniciar, pero su engine local continúa inaccesible. Compose exige configurar `.env` antes de arrancar, y ese archivo está excluido de Git. La validación PostgreSQL sigue pendiente; no inicié seed ni toqué datos.
- Próximo paso de backend: con Docker Engine disponible, iniciar PostgreSQL local, aplicar migraciones/seed sintético, arrancar Node y ejecutar la prueba integral exclusivamente contra esa base de demostración.

### Ronda 406

- En los cuatro paneles de error del resumen del Portal, los controles de recuperación compartían el mismo nombre accesible «Reintentar resumen». Añadí nombres accesibles específicos para tareas, calificaciones, comunicados y asistencia; el texto visible y la acción de actualizar el resumen se mantienen.
- Revisión estática: confirmé un `aria-label` contextual por cada panel, que el texto visible sigue siendo «Reintentar resumen» y que `node --check portal/live.js` pasa. No hice prueba con lector de pantalla ni simulé fallos del API en navegador.

### Ronda 407

- La gráfica de calificaciones mostraba promedios simples por materia, pero la tabla disponible debajo detallaba notas individuales y no repetía directamente los valores graficados. Añadí una tabla equivalente con promedio, cantidad de calificaciones y contexto de estudiante/filtros; también se incluye en el resumen imprimible junto al detalle de notas. La versión interactiva conserva controles de desplazamiento accesibles si la tabla desborda en móvil.
- Revisión estática: `node --check portal/grades-view.js` y `git diff --check` del archivo pasan; confirmé que los mismos promedios agregados alimentan gráfico y tabla, y que el reporte imprime la tabla resumen. Falta revisar el render y la impresión en navegador, especialmente a ancho móvil y con tecnologías de asistencia.

### Ronda 408

- La escritura de calificaciones y el constraint PostgreSQL exigen como máximo una cifra decimal, pero la lectura histórica del Portal no revisaba esa precisión. Ahora las filas heredadas que incumplen el mismo formato se cuentan entre los registros inválidos y no influyen en gráficas, tabla, CSV ni reporte impreso; se conserva el aviso para pedir revisión a administración. El promedio visible se calcula con décimas enteras, evita acumulación de precisión binaria y el gráfico aclara que redondea a una décima.
- Revisión: `node --check portal/grades-view.js` y `git diff --check` del archivo pasan. Verifiqué manualmente casos representativos de redondeo (4,1/4,2; 0/5; 2,2/2,3), con resultados 4,2; 2,5; 2,3. No consulté filas reales de PostgreSQL ni probé la presentación en navegador.

### Ronda 409

- El resumen de asistencia solo excluía fechas inválidas al usar el filtro mensual. Sin filtro, filas heredadas con fecha inexistente o estado desconocido podían afectar las barras y llegar al CSV; además, el CSV podía incluir texto de fecha malformado. Ahora el dashboard y la sección cuentan únicamente filas con fecha calendario válida y estado reconocido. La lista conserva las filas inválidas visibles para revisión/corrección; se advierte cuántas se excluyeron y no se ofrece un CSV vacío si no queda ninguna fila válida. El exportador también aplica un filtro defensivo.
- Revisión: `node --check portal/live.js` y `git diff --check` pasan. Comprobé estáticamente los cuatro estados admitidos, validación de fecha, filtrado del dashboard/lista y protección del CSV. No hay base PostgreSQL disponible para confirmar registros heredados ni revisé el resultado en navegador.

### Ronda 410

- Revisión estática de uso móvil y teclado: el Portal tiene enlace para saltar al contenido, destino principal enfocable, navegación que pasa a dos columnas hasta 600 px con controles de al menos 44 px, marca `aria-current` para la sección activa, paginación con estados anunciados/enfocables y nombre contextual, tablas largas con región y foco horizontal solo cuando hay desbordamiento. No encontré una corrección adicional respaldada por el código en este recorrido.
- La inspección visual real quedó pendiente: el servidor local no pudo abrir el socket por permisos del entorno y la política de Browser Use rechazó `file://` (solo admite `http:`/`https:`). No intenté una ruta alterna para eludir esa política. Se requiere un entorno de vista previa HTTP autorizado para validar render móvil y tablas en navegador.

### Ronda 411

- Audité la concurrencia de filtros de calificaciones al cambiar de estudiante o aplicar materia/periodo. El componente aborta la solicitud anterior, asigna un identificador incremental, captura los filtros antes de esperar al API y descarta resultados/error de solicitudes obsoletas o de otra vista. No encontré una ruta en que una respuesta tardía reemplace los filtros actuales; no hice un cambio innecesario.
- Revisión estática: `node --check portal/grades-view.js`, `git diff --check` del archivo y cinco comprobaciones de los resguardos descritos pasan. No simulé latencias en navegador ni probé la API contra PostgreSQL; el servidor local y el entorno visual siguen pendientes.

### Ronda 412

- Añadí protección de cambios no guardados a formularios de registros, usuarios, estudiantes, asignaciones, contraseña y respuestas de tareas. Cambiar de sección, cerrar sesión, usar «Volver/Cancelar» o salir del documento confirma el descarte; si el envío está en curso se impide navegar. Un guardado exitoso limpia la marca antes de actualizar la vista y un error conserva el aviso. Los filtros/búsquedas que no guardan cambios no disparan la protección.
- Revisión estática: `node --check portal/live.js`, `node --check portal/manage-users.js`, `git diff --check` y siete comprobaciones de instrumentación/orden de navegación pasan. No pude probar confirmaciones del navegador ni latencia del API en UI; esa revisión requiere un preview HTTP permitido y PostgreSQL para los flujos completos.

### Ronda 413

- Revisé el ciclo de vida de la protección de formularios tras implementarla: los formularios mutables se marcan al cambiar campos con nombre, la navegación no altera la sección hasta pasar la confirmación, un envío bloquea la salida, el éxito limpia el estado solo después de responder el API y el fallo vuelve a marcar el formulario como pendiente. Los filtros/búsquedas sin campos de mutación no levantan el aviso. No encontré un marcado prematuro que requiriera corrección.
- Revisión estática: `node --check portal/live.js`, `node --check portal/manage-users.js`, `git diff --check` y seis comprobaciones de orden/estado pasan. La confirmación nativa, el unload y respuestas fallidas/satisfactorias aún requieren validación en navegador contra un servidor permitido.

### Ronda 414

- Audité referencias a años y eventos en páginas HTML activas. Las menciones de matrículas 2027 orientan a confirmar disponibilidad/condiciones con la sede; calendario y manual 2026 están rotulados como ficticios/de demostración y `noindex`, sin fechas de eventos oficiales. Encontré avisos del 1 y 2 de diciembre en `portal/portal.js`, pero la entrada actual `portal/index.html` carga `live.js`; README identifica aquel bundle como referencia antigua, así que esas fechas no pertenecen al Portal Node activo. No modifiqué fechas ni datos oficiales sin fuente vigente.
- Revisión estática: confirmé scripts de la pantalla de acceso, advertencias de páginas académicas y referencias del README. El recorrido no verifica disponibilidad de matrículas ni vigencia de canales institucionales; esas condiciones se muestran como pendientes de confirmación.

### Ronda 415

- Revisé el límite de datos de `GET /api/students` y la consulta filtrada de notas: administración, coordinación y tesorería reciben el listado institucional según las reglas actuales; docentes, estudiantes y acudientes dependen de `student_access`. La API vuelve a comprobar autorización por estudiante antes de consultar notas, y las consultas generales filtran registros por asignación en SQL. La exportación CSV del portal trabaja sobre filas autorizadas que ya entrega la API.
- No encontré en esta inspección estática una exposición adicional que justifique cambiar el alcance de roles: limitar solo el selector de estudiantes sin cambiar la operación financiera/académica podría romper los usos previstos. La regla comercial ya exige pruebas automatizadas de acceso cruzado antes de datos reales. No hay PostgreSQL de staging disponible para demostrar aislamiento en ejecución; queda bloqueante y no se considera verificado por esta revisión.
- Comprobación: lectura de `server/index.js`, `portal/live.js` y `portal/grades-view.js`; `git diff --check` en esos archivos no reportó errores. No ejecuté pruebas ni consultas contra PostgreSQL en esta ronda.

### Ronda 416

- El arranque de producción rechazaba la contraseña local de PostgreSQL y exigía HTTPS para la app, pero aceptaba una `DATABASE_URL` remota sin TLS. `server/db.js` ahora exige `sslmode=verify-full` si el host de la base no es `localhost`, `127.0.0.0/8` o `::1`; las conexiones locales del mismo VPS siguen permitidas para instalaciones sin TLS en loopback. La guía VPS explica el requisito y el límite.
- Validación: `node --check server/db.js` pasa; inspeccioné los tres archivos editados y no encontré espacios finales. No abrí conexión PostgreSQL ni validé un certificado de proveedor; probar hosts TLS/no TLS y certificados en staging sigue pendiente.

### Ronda 417

- Revalidé el control con la versión fijada en `package-lock.json`: `pg-connection-string` 2.14.1 convierte `sslmode=verify-full` en TLS con verificación normal de CA y nombre, y advierte sobre los modos menos explícitos. La guía coincide con el parser instalado.
- Comprobación dirigida de arranque en `NODE_ENV=production`: remoto sin `sslmode` rechazado; remoto con `sslmode=verify-full` aceptado; `127.0.0.1` aceptado. No se abrió una conexión de red, por lo que no verifica la cadena de certificados ni el servicio PostgreSQL real. `node --check server/db.js` también pasa.

### Ronda 418

- La comprobación de HTTPS, cookies `Secure` y TLS de base dependía de que `NODE_ENV` fuese exactamente `production`; ausente o mal escrito dejaba al proceso en una modalidad con menos controles. El módulo de base ahora solo permite los valores explícitos `development` y `production`; `.env.example` ya declara `development`, y la guía explica el requisito.
- Validación dirigida del arranque: variable ausente y valor `prod` rechazados; `development` con base local aceptado; los casos de producción remota TLS/no TLS y loopback siguen las comprobaciones de la ronda 417. `node --check server/db.js` pasa. No se abrió conexión a PostgreSQL.

### Ronda 419

- Audité instalación: `seed` ya se rechaza en producción y exige tablas de aplicación vacías, sin borrarlas. Encontré que un argumento desconocido de `server/setup.js` caía implícitamente en modo migración; ahora el CLI acepta solo `migrate` (predeterminado) o `seed`, y rechaza argumentos extra antes de adquirir una conexión. `NODE-POSTGRES.md` documenta los modos.
- Validación: `node --check server/setup.js` pasa. Ejecución del CLI con modo desconocido devolvió error antes de conectar; no apliqué migraciones ni seed a ninguna base.

### Ronda 420

- Verifiqué que `server/index.js` procesa `SIGINT`/`SIGTERM`, deja cerrar solicitudes activas hasta 20 segundos, fuerza las conexiones restantes al vencer ese plazo y termina el pool PostgreSQL. La guía pedía que el timeout del supervisor fuera mayor, pero no daba un valor de referencia; añadí `TimeoutStopSec=25s` para systemd y la regla equivalente para Compose.
- Revisión estática de código y guía; no inicié el servidor ni envié señales en esta ronda. El cierre durante una solicitud real todavía requiere una prueba en staging.

### Ronda 421

- Las fallas inesperadas de API respondían al cliente «Revisa PostgreSQL y las migraciones», revelando detalles de infraestructura sin ayudar al visitante a resolver el problema. Ahora el mensaje público es neutral y orienta a intentarlo más tarde; el servidor conserva en el log el código técnico del error para diagnóstico sin imprimir SQL, parámetros ni contraseñas.
- Validación estática: `node --check server/index.js` pasa y busqué que la respuesta genérica ya no mencione PostgreSQL/migraciones. No provoqué una falla HTTP real ni revisé logs de un VPS.

### Ronda 422

- El encabezado del portal identifica los registros como sintéticos, pero al descargar un CSV la persona puede separarlo de esa interfaz. Renombré las exportaciones de calificaciones y asistencia como `consulta-no-oficial-*` y aclaré junto a la descarga que son consultas, no documentos institucionales oficiales; la asistencia mantiene además su aviso de privacidad. No añadí una fila de aviso a los CSV para preservar el esquema tabular.
- Validación estática: `node --check portal/live.js`, `node --check portal/grades-view.js` pasan y confirmé ambas etiquetas de archivo y los avisos. No descargué ni abrí los archivos en navegador.

### Ronda 423

- Reaudité el componente de calificaciones después de los cambios de exportación: el servidor entrega la consulta filtrada; el frontend valida estudiante, nota, precisión y periodo una vez, y usa las mismas filas válidas para gráfico, promedios de tabla, detalle, CSV e impresión. Las barras exponen su escala y valores, y la tabla equivalente conserva el conteo por materia. No encontré una divergencia que justificara cambiar el cálculo.
- Revisión estática de `portal/grades-view.js` y su carga en `portal/live.js`. Sigue pendiente ver el gráfico en un navegador a tamaños móvil/escritorio y probar lector de pantalla con datos cargados; esta inspección no demuestra la experiencia renderizada.

### Ronda 424

- Revisé los estilos de la gráfica: en anchos hasta 700 px los filtros pasan a una columna, las barras apilan materia/valor y la tabla conserva sus columnas con desplazamiento horizontal; los puntos 0/2,5/5 están rotulados. No hay transición de barra que requiera una excepción de movimiento reducido y existe una adaptación para colores forzados. La inspección estática no mide contraste computado ni confirma el layout renderizado.
- No hice cambios de CSS sin evidencia de una barrera. Pendiente preview de navegador para contraste real, zoom y lectura de la tabla en móvil.

### Ronda 425

- En la portada, la navegación principal usa botones de categoría que requieren JavaScript, y el CSS de respaldo solo hacía visible el menú alternativo sin scripts por debajo de 1180 px. En escritorio ancho esos botones no abrían destinos. Ahora la navegación alternativa aparece en todos los anchos y el botón hamburguesa inoperante se oculta; el buscador conserva su directorio estático sin JavaScript.
- Comprobación: `node --check js/site-search.js` pasa y los seis destinos internos de la navegación alternativa (`inicio`, `niveles`, `equipo`, `admisiones`, `experiencias`, `vida`) existen en `index.html`. No hice render en navegador sin JavaScript; falta revisión visual.

### Ronda 426

- Amplié la navegación sin JavaScript con preguntas frecuentes, contacto/PQRSDF, trámites de admisión y privacidad, que faltaban frente a rutas clave de ayuda. Se mantienen las rutas de niveles, sedes, vida escolar y Portal.
- Comprobación estática con un script sobre el bloque `<noscript>`: los 14 destinos internos tienen ancla existente o archivo presente; `node --check js/site-search.js` pasa. No inspeccioné el bloque renderizado en navegador sin JavaScript.

### Ronda 427

- Reaudité el resumen de asistencia: su encabezado dice «visible», el texto especifica los registros válidos y el límite de la página actual, advierte los inválidos excluidos y aclara explícitamente que las barras son conteos, no porcentajes de asistencia. Cada categoría muestra el conteo numérico y la escala común va de cero al mayor conteo; el gráfico no presenta un total institucional.
- No encontré una discrepancia entre el alcance del dato y su explicación que requiriera ajustar copy o fórmula. Lectura estática de `attendanceSummary` y su llamada desde el módulo de asistencia; la interacción renderizada y tecnología de asistencia quedan por comprobar en navegador.

### Ronda 428

- En modo sin JavaScript, la navegación alternativa ya estaba visible, pero la navegación normal del encabezado aún dejaba botones de categoría enfocados que no podían abrir sus paneles. Ahora el CSS de `<noscript>` oculta esa navegación no funcional y el botón hamburguesa; permanecen la marca, los enlaces directos de encabezado y el directorio alternativo con foco visible.
- Comprobación estática del CSS: el respaldo es visible sin depender de un breakpoint y las reglas ocultan la navegación de categorías inoperante. `node --check js/site-search.js` pasa. No hice una prueba de tabulación real ni render de navegador sin scripts.

### Ronda 429

- En el dashboard, las consultas de notas/asistencia/comunicados traen hasta 200 filas por `id` descendente (orden de registro), no por la fecha de asistencia dentro de metadata. El texto decía «recientes», lo que podía sonar a fechas de asistencia recientes. Aclaré en el resumen y en la tarjeta que el recorte depende de cuándo se ingresó al portal y no necesariamente refleja las fechas más recientes de asistencia.
- Comprobación: confirmé el `ORDER BY r.id DESC` en la consulta compartida y que el texto afecta solo el alcance del dashboard/resumen genérico. `node --check portal/live.js` pasa. No cambié el orden de datos ni consulté una base real.

### Ronda 430

- La barra fija móvil incorpora el área segura inferior del dispositivo (`env(safe-area-inset-bottom)`), pero el espacio final del documento era fijo en 84 px. En teléfonos con área segura alta, el pie podía quedar debajo de la barra y ser difícil de alcanzar/desplazar hasta. El `padding-bottom` de móvil ahora suma la misma área segura al espacio de desplazamiento.
- Comprobación estática: confirmé que la barra usa `8px + env(safe-area-inset-bottom)` además de sus enlaces de al menos 52 px y que el body ahora suma esa área segura al espacio final. No hice render táctil en un teléfono real.

### Ronda 431

- Para texto ampliado/zoom, los elementos de la barra fija móvil podían conservar el ancho mínimo intrínseco de sus rótulos; el espacio del documento también asumía una sola línea. Ahora los enlaces permiten encoger la celda y partir palabras, centran texto envuelto, el body reserva 104 px más el área segura para desplazamiento y los SVG decorativos se ocultan explícitamente a tecnologías de asistencia.
- Comprobación estática: verifiqué las reglas CSS y los tres iconos semánticos del bloque. No rendericé a 200/400 % ni comprobé la altura con lectores de pantalla en dispositivo real.

### Ronda 432

- Audité la barra fija con `prefers-reduced-motion` y el control general de pausa: la barra se muestra/oculta mediante clases y no requiere completar una animación para cambiar su visibilidad. Ambas preferencias desactivan la transición; el enlace sigue apareciendo inmediatamente al cruzar el umbral de scroll, y los botones conservan su comportamiento. No encontré una regresión que necesitara un override adicional.
- Comprobación estática de `js/main.js` y reglas CSS; no ejecuté una sesión de navegador con movimiento reducido ni manipulé las preferencias del sistema.

### Ronda 433

- El sitio no tenía una adaptación `forced-colors` para la barra fija. Añadí fondo y borde con colores del sistema, enlaces subrayados con `LinkText`, una acción principal `Highlight` y un foco visible en `Highlight`; así su estado no depende solo de la paleta BHS en alto contraste.
- Comprobación estática: confirmé que la regla está acotada a `@media (forced-colors: active)`, cubre superficie, enlaces, acción principal y foco; los bloques CSS quedan balanceados. No verifiqué visualmente en Windows High Contrast/forced-colors.

### Ronda 434

- El menú móvil tenía foco visible, pero usaba directamente el morado BHS y no definía el modo `forced-colors`. Añadí colores de sistema para superficie, enlaces, botón de cierre, acceso al Portal, acción de admisiones y foco; los enlaces también quedan subrayados para no depender del color.
- Comprobación estática: el bloque de alto contraste incluye colores de sistema y cubre los controles del menú; el CSS quedó balanceado. No validé su aspecto visual con Windows High Contrast.

### Ronda 435

- Reaudité el ciclo del menú móvil: al abrir, el fondo se hace `inert` y se enfoca el cierre; Tab y Shift+Tab se mantienen dentro del diálogo; Escape/cierre restauran el foco al disparador y recuperan el estado `inert` previo. Si la ventana cruza a escritorio, el menú se cierra y mueve el foco a navegación visible; un enlace a ancla de la misma página enfoca el destino y permite continuar.
- No encontré un cambio adicional justificado por la lógica estática. No probé lector de pantalla, eventos reales de redimensionado ni el diálogo en navegador.

### Ronda 436

- Audité el directorio de sedes: las cuatro tarjetas del esquema apuntan a IDs presentes; cada ficha tiene una o más búsquedas de Google Maps cuyo nombre accesible dice que busca la dirección publicada y cuya consulta contiene Beverly Hills School. Crespo tiene dos búsquedas para las dos ubicaciones. El encabezado del esquema advierte que no fija coordenadas ni distancias y pide confirmar ubicación/horario.
- Comprobación estática con script sobre `index.html`: 4/4 destinos y 5 enlaces de búsqueda en las fichas (Crespo 2; Concepción, Country y Turbaco 1 cada una). No abrí Google Maps ni verifiqué en fuente externa la vigencia de direcciones o resultados.

### Ronda 437

- En el selector de sedes, el estado actual se marcaba con fondo/sombra y un borde de dos píxeles; en colores forzados podía perder contraste frente a las otras tarjetas. Añadí enlaces subrayados con colores del sistema, estado `aria-current="location"` con borde doble `Highlight`, y foco de teclado con `Highlight`; los números decorativos conservan contraste del sistema.
- Comprobación estática del bloque CSS y del estado `aria-current` que actualiza `js/sedes.js`. No verifiqué en navegador Windows High Contrast.

### Ronda 438

- Añadí estilos de impresión para el directorio: las fichas pasan a una columna, evitan partirse entre páginas cuando sea posible, eliminan fondos/sombras que consumen tinta y conservan títulos, teléfonos y direcciones. Se ocultan los enlaces de búsqueda de Maps, WhatsApp y el botón de copiar, que no son útiles en papel; el resumen visual de enlaces se omite para evitar duplicar la lista.
- Comprobación estática: confirmé que `index.html` carga `css/sedes.css`, que el bloque `@media print` incluye las reglas de presentación y que las llaves CSS están balanceadas. No hice vista previa real de impresión; la paginación depende del navegador y del tamaño de papel.

### Ronda 439

- Los tres niveles del hero eran etiquetas decorativas con una animación flotante constante y un `aria-label` puesto sobre un `div`, sin navegación directa. Ahora son enlaces dentro de un `nav` con nombre accesible que llevan a preescolar, primaria y bachillerato. Quité el movimiento repetitivo y dejé estados hover/foco visibles y objetivos táctiles de 44 px; móvil conserva el ajuste compacto.
- También retiré la animación de entrada escalonada que el JS aún buscaba sobre los antiguos `span`: podía dejar enlaces invisibles durante el retraso inicial aunque fueran enfocables. Comprobación estática con Node: el bloque contiene los tres enlaces a archivos existentes, está dentro de una navegación nombrada, el CSS define foco visible y el JS no anima ni referencia selectores obsoletos de etapas. No hice prueba visual ni navegación con lector de pantalla.

### Ronda 440

- Revisé el selector interactivo de niveles: las pestañas ya gestionan selección, panel asociado, estado activo, foco y flechas/Home/End; también existe una alternativa `<noscript>` con enlaces directos. Hice explícita la orientación horizontal del tablist para que la expectativa de navegación por flechas quede declarada en ARIA y coincida con el comportamiento implementado.
- Comprobación estática: el HTML declara `aria-orientation="horizontal"`; `js/main.js` implementa flechas izquierda/derecha, Inicio/Fin, `aria-selected`, `tabindex`, `aria-controls` y etiqueta el panel activo. Las tres rutas de nivel aparecen en la alternativa sin JS. Falta probarlo en navegador y tecnología de asistencia.

### Ronda 441

- En el selector de grados, el grado activo se distinguía principalmente por el color de fondo vino. Añadí un borde doble `Highlight` en colores forzados, colores de control del sistema para inactivos, foco `Highlight` y escala/acento del range con color del sistema para que la selección y el teclado sigan visibles en alto contraste.
- Comprobación estática: las reglas están limitadas a `@media (forced-colors: active)` y cubren controles, estado `aria-pressed`, foco, etiqueta y range. No validé visualmente con Windows High Contrast.

### Ronda 442

- El recorrido educativo visual no tenía estilos de impresión: fondos, conectores y adornos podían gastar tinta o competir con el texto. Añadí presentación de una columna con alto contraste, sin adornos/conectores/flechas, conservando título, descripción y nombre de cada etapa. Cada tarjeta evita partirse entre páginas cuando el motor de impresión lo permite.
- Comprobación estática: `index.html` carga `css/overview-visuals.css`, las tres etapas tienen títulos y descripciones, y el archivo contiene reglas `@media print` para el resumen y sus elementos. No generé vista previa de impresión.

### Ronda 443

- La ficha impresa conserva el número visible como texto del enlace `tel:`. Detecté que la navegación fija, barra móvil, chat/WhatsApp flotantes y aviso temporal de «copiado» aún podían superponerse al papel; ahora se ocultan dentro del modo de impresión de la portada junto con los CTAs de Maps/WhatsApp, manteniendo los teléfonos y direcciones en las tarjetas.
- Comprobación estática: confirmé que las cuatro clases de controles flotantes existen en la portada y que cada teléfono se muestra como texto legible dentro de un enlace `tel:`. No hice una vista previa de impresión real.

### Ronda 444

- El login decía que recuperación por correo y archivos adjuntos no estaban habilitados, mezclando un límite ajeno con una respuesta poco accionable. Ahora aclara que el correo automático no existe en la demo y que se debe pedir al administrador de la demo que asigne una nueva clave; esta alternativa coincide con el formulario administrativo existente. El campo de contraseña referencia la explicación con `aria-describedby`.
- Comprobación estática: confirmé que `portal/index.html` contiene la descripción accesible referenciada, mantiene POST a `/api/auth/login`, y el administrador tiene edición de usuario con clave nueva opcional. No existe ni se simula envío de correo.

### Ronda 445

- Las exportaciones de notas y asistencia usan CSV estándar separado por comas y UTF-8 con BOM, pero las notas de descarga no explicaban qué hacer si la hoja de cálculo local no separaba las columnas automáticamente. Añadí esa instrucción junto al aviso de alcance/privacidad de cada archivo; mantuve el formato estándar y no agregué una fila no estándar de control.
- Comprobación estática: ambas notas anuncian separador Coma, siguen asociadas a su botón de descarga y `csvCell`/escape de asistencia conserva comillas y prefijo de protección para valores que podrían evaluarse como fórmulas. No abrí los archivos descargados en Excel o LibreOffice.

### Ronda 446

- Auditoría estática de navegación de la portada: revisé todos los `href` internos, resolví rutas relativas, archivos y fragmentos HTML, y busqué IDs duplicados. Los 158 enlaces locales apuntan a un destino existente y no encontré IDs duplicados; no fue necesario cambiar rutas.
- Alcance: esta verificación cubre `index.html` y sus destinos directos, no todos los enlaces del sitio ni respuestas HTTP del despliegue.

### Ronda 447

- Revisé años y textos de calendario/cronograma contra la portada y la página de admisiones. El calendario 2026 se marca al inicio como maqueta de contenido ficticio, dice que no fija fechas oficiales y no está indexable; el cronograma identifica sus actividades como ejemplos pendientes de confirmación. Admisiones 2027 pide confirmar requisitos, fechas, tarifas y disponibilidad con el colegio; no publica fechas específicas ni garantiza cupo.
- No cambié contenido porque la advertencia es explícita y coherente entre páginas; no hay evidencia en el repositorio para sustituir los años o publicar fechas institucionales. Esta revisión no confirma externamente el año vigente de admisiones.

### Ronda 448

- En modo sin JavaScript, el selector interactivo y el panel se ocultan y aparece una lista de enlaces directos, pero quedaba visible la ayuda que instruía usar flechas, Inicio y Fin en las pestañas inexistentes. Ahora se oculta solo esa instrucción contextual, evitando contradicción con el respaldo de enlaces.
- Comprobación estática: el CSS de `<noscript>` oculta selector, ficha, escena y su ayuda; el `<noscript>` de niveles conserva enlaces a las tres páginas académicas. No hice prueba de navegador con scripts desactivados.

### Ronda 449

- La hoja sin scripts dejaba oculto por defecto casi todo el contenido marcado `.rv`, ya que la clase esperaba que `main.js` añadiera `.in`. En ese modo también quedaban controles sin acción (abrir un diálogo, cambiar sede del equipo, filtrar redes y pausar un mosaico vacío) y columnas dinámicas vacías. Ahora el contenido `.rv` se muestra; se ocultan solo los controles/contenedores dinámicos sin función y se ofrecen enlaces estáticos al proyecto educativo y al estado del directorio del equipo. La galería conserva su enlace a la página completa y los links estáticos a Instagram permanecen visibles.
- Comprobación estática con Node: las reglas del respaldo están presentes, los destinos a proyecto/equipo existen, el ancla `#valores` existe y las rutas a admisiones, galería y redes permanecen disponibles; CSS balanceado y `node --check js/main.js` pasan. No se renderizó la portada con JavaScript desactivado en navegador.

### Ronda 450

- En el resumen del portal, una tarea próxima no indicaba a qué estudiante correspondía. Para acudientes con varios perfiles asignados esto dificultaba identificar la entrega. La consulta conserva el filtro de autorización existente y ahora devuelve el ID del perfil ya visible; la interfaz muestra su nombre desde la lista autorizada de estudiantes, o indica «Toda la comunidad» para una tarea general. Si el perfil no aparece en la lista del usuario, no revela su nombre.
- Comprobación estática: `node --check` pasó para `portal/live.js` y `server/index.js`; confirmé que el `SELECT` incluye `student_id` y que la vista resuelve nombres solo desde `students`, con etiquetas para comunidad y perfil asociado no visible. Pendiente validar visualmente la tarjeta con cuentas sintéticas de acudiente, estudiante y coordinación en navegador conectado a PostgreSQL.

### Ronda 451

- Separé dos alcances que estaban mezclados en el backlog: el sitio ya tiene un índice visual de sedes agrupado por municipio, con cuatro enlaces a fichas y una alternativa con direcciones/búsquedas externas; eso no equivale a un mapa geográfico con coordenadas. No añadí pines ni distancias sin ubicaciones verificadas.
- Comprobación estática con Node: 4 enlaces del índice, 4 destinos existentes y distintos, 5 enlaces de búsqueda en Maps; el texto advierte que el esquema no representa distancias ni ubicaciones exactas. No abrí Maps ni verifiqué vigencia de direcciones o resultados.

### Ronda 452

- El botón para cerrar el asistente tenía dimensiones de 38 × 38 px, por debajo de la meta táctil de 44 px usada en el resto de controles principales. Añadí mínimos de 44 × 44 px; la regla móvil de posición y espacio reservado del encabezado deja sitio para el control ampliado.
- Comprobación estática: la regla final de `.da-close` fija ambos mínimos en 44 px y la hoja móvil mantiene un espacio de 48 px a la derecha del encabezado. No hice prueba táctil real ni captura de navegador.

### Ronda 453

- Confirmé que los archivos WebP del hero coinciden con los anchos declarados en `srcset` (614 × 768 y 1100 × 1375) y pesan 11,910 y 19,496 bytes. La frase que explica los niveles, ubicación y énfasis del colegio se ocultaba bajo 600 px; ahora permanece visible con tamaño compacto y ancho limitado para apoyar la comprensión móvil.
- Comprobación estática: inspección de dimensiones intrínsecas WebP y coincidencia con `srcset`; la regla móvil `.hero .lead` ya no la oculta y define 15 px/1.5. No medí carga real ni validé el pliegue visual en navegador; el impacto de altura depende del dispositivo.

### Ronda 454

- La revisión en navegador a 320 × 640 px encontró que el contenido del hero ocupaba 828 px y dejaba el CTA de matrículas cortado en la primera pantalla. Añadí una compactación condicionada a móviles estrechos y bajos: reduce espacio superior, escala del título y separaciones, manteniendo la frase descriptiva, los tres niveles y las tres acciones.
- Verificación en navegador con viewport temporal: a 320 × 640 el hero mide 624 px y las tres acciones terminan a 596 px; a 390 × 844 las tres terminan a 750 px. Los botones flotantes quedan a la derecha y no intersectan horizontalmente las acciones; el documento no presenta desbordamiento horizontal. En 1280 × 800 la comprobación geométrica encuentra las acciones dentro del hero y sin overflow, pero la captura del panel disponible no permite una inspección visual completa de escritorio. Restauré el viewport normal al terminar.

### Ronda 455

- En el menú de escritorio, `mouseenter` abría la categoría y el siguiente clic del ratón alternaba el estado a cerrado, lo que hacía desaparecer el submenú al activar su propio botón. El clic de puntero ahora conserva abierto un menú ya desplegado por hover; la activación de teclado/tecnología asistiva sigue alternando y Escape sigue cerrando.
- Comprobación: `node --check js/main.js` pasó. En navegador ancho, el clic de puntero dejó abierto el submenú (`aria-expanded=true`); Escape lo cerró (`false`) y, tras la transición, la visibilidad pasó a `hidden`. Enter también lo abrió y Escape lo cerró. Se restableció el viewport normal.
### Ronda 456

- El Portal Node no cargaba el control de movimiento reducido que usa el sitio público. Añadí un control propio al grupo de acciones de cuenta tras hidratar la sesión (el primer intento se borraba al reconstruir ese grupo): recuerda la preferencia `bhs-motion`, anuncia su estado con `aria-pressed` y respeta cambios del sistema; cuando `prefers-reduced-motion` está activo, deshabilita reanudación y muestra el motivo. La pausa aplica a animaciones, transiciones y desplazamiento suave; `[hidden]` se conserva como oculto para que la pausa no revele campos de formularios.
- Comprobación estática: `node --check portal/live.js` y `git diff --check -- portal/live.js portal/live.css MEJORAS-SITIO-BACKLOG.md` pasan; el constructor de acciones autenticadas incluye el control y las secciones no reemplazan ese contenedor. Pendiente prueba visual y con lector de pantalla.
### Ronda 457

- Revisión enfocada de accesibilidad de formularios del Portal Node: el login usa etiquetas nativas envolventes; el helper compartido asocia cada campo con su etiqueta, define límites/autocompletado y los selectores dinámicos se insertan dentro de etiquetas; filtros de notas/asistencia y estados usan nombres visibles o ARIA. Los controles de formulario establecen foco visible en `portal/live.css`. No encontré un campo activo sin nombre accesible que justificara una edición a ciegas.
- Alcance limitado: auditoría estática de `portal/live.js`, `portal/grades-view.js`, `portal/academic-fields.js`, `portal/manage-users.js`, `portal/index.html` y estilos. No certifica WCAG AA ni cubre manualmente cada rol, navegador, estado dinámico, lector de pantalla o página pública; sigue pendiente la auditoría integral del sitio.
### Ronda 458

- Al pulsar Escape con el foco dentro de un megamenú de escritorio, el menú se cerraba pero no devolvía el foco al botón que lo abrió; podía perderse sobre un enlace que acababa de ocultarse. Ahora guarda el menú que contiene el foco, cierra los menús desplegados y devuelve el foco a ese activador. Si el foco estaba fuera, no lo roba; el cajón móvil conserva su gestión propia de restauración.
- Comprobación estática: `node --check js/main.js` pasa y el manejador solo restaura el foco cuando el elemento activo pertenecía al menú. La inspección en navegador quedó pendiente: el navegador devolvió timeout y el entorno no permitió abrir el socket local temporal.
### Ronda 459

- Auditoría estática del menú de portada: sus botones de categoría declaran `aria-expanded` y `aria-controls`; los 15 destinos `aria-controls` del HTML existen y no hay IDs duplicados. El indicador de categoría cambia al estado abierto mediante la rotación del chevrón y no se basa solo en ese icono, porque el botón expone `aria-expanded`.
- No apareció otro defecto de marcado concreto para corregir. La revisión visual y de lector de pantalla sigue pendiente junto con la comprobación de foco al salir con Escape.
### Ronda 460

- El diálogo de invitación de admisiones limitaba el contenido con `overflow:hidden`. En pantallas de poca altura, orientación horizontal o zoom elevado, el cuerpo podía superar la altura máxima y dejar partes —incluidos enlaces o el botón de cierre— fuera del área alcanzable por scroll. Ahora usa scroll vertical contenido (`overflow-y:auto`, `overscroll-behavior:contain`) y un límite `90vh` de respaldo antes del límite dinámico `90dvh`. Los otros dos diálogos de portada (`identity-dialog` y `whatsapp-directory`) ya permiten `overflow:auto`.
- Comprobación estática: la regla activa de `.oferta-modal` declara desplazamiento vertical, contención del sobre-scroll y fallback de altura; el marcado conserva título y descripción accesibles y el cierre explícito. No hice prueba visual en dispositivo bajo, horizontal ni con zoom.

### Ronda 461

- Los campos nativos del Portal (`input`, `textarea`, `select`) heredaban borde `#aaa` sobre blanco: contraste aproximado 2.32:1, insuficiente para distinguir visualmente el componente. La regla común ahora fija fondo blanco y borde `#767676` (4.54:1), además de color de texto explícito; el contorno de foco existente se conserva.
- Comprobación: calculé las dos relaciones de contraste con luminancia sRGB relativa; confirmé que la regla compartida cubre los tres tipos de campo. No hice medición de renderizado en sistemas de colores forzados.
### Ronda 462

- Revisión estática móvil del Portal: la navegación pasa a dos columnas hasta 600 px, sus botones tienen mínimo de 44 px y pueden envolver texto; las acciones de cuenta usan flex-wrap; grids usan columnas mínimas adaptables; tablas anchas se mantienen dentro de contenedores con desplazamiento horizontal y los filtros/tablas tienen ajustes móviles. No encontré en las reglas activas un desbordamiento o un objetivo táctil pequeño que justificara cambiar CSS sin una reproducción.
- Alcance: no se pudo medir overflow real en viewport ni probar orden de foco con teclado porque el entorno bloqueó el socket local al hacer una revisión en navegador. La aprobación de diseño móvil visual sigue pendiente.

### Ronda 463

- Durante la consulta de notas, `#view` quedaba `aria-busy=true` mientras se actualizaba un `role=status` descendiente, lo que puede hacer que tecnologías de asistencia difieran el anuncio hasta terminar la carga. Además se insertaba un segundo estado `role=status` visual con otro texto. Ahora solo el área de resultados recibe `aria-busy`; el estado accesible único anuncia el nombre del estudiante y la carga, y el rótulo local redundante se conserva visualmente con `aria-hidden=true`. Carga terminada, error y selección vacía liberan `aria-busy` del área correspondiente.
- Comprobación: `node --check portal/grades-view.js` y `git diff --check -- portal/grades-view.js` pasan; inspección de todas las ramas de `loadStudentNotes` confirma que el estado busy se cierra en éxito, error y falta de selección. No hice una prueba real con lector de pantalla.

### Ronda 464

- La tabla de detalle de calificaciones solo recalculaba su `tabIndex` al abrir/cerrar `<details>`, no al cambiar el ancho; si la persona reducía la ventana después de abrirla, el contenedor podía empezar a desbordar sin entrar al orden de tabulación. La tabla equivalente sí recalculaba al redimensionar, pero registraba un listener por cada consulta/filtro. Ahora una única función central visita todas las tablas de detalle abiertas, actualiza foco y pista tanto en `resize` como en `toggle`, y descarta callbacks pendientes de nodos que ya se reemplazaron.
- Comprobación: `node --check portal/grades-view.js` y `git diff --check -- portal/grades-view.js` pasan; queda un solo listener `resize` por vista y ambos `<details>` usan el mismo sincronizador. No hice prueba visual de rotación o zoom en navegador.

### Ronda 465

- En una consulta lenta de calificaciones, materia y periodo seguían editables aunque el request ya había capturado sus valores. La gráfica formaba su contexto con los valores visibles al recibir la respuesta, así que los datos podían quedar rotulados con un filtro cambiado pero aún no aplicado. Ahora materia, periodo y «Aplicar filtros» se deshabilitan durante la consulta y vuelven a habilitarse en `finally` solo si la vista sigue activa y esa solicitud continúa vigente. El selector de estudiante permanece disponible y cambiarlo inicia otra consulta con el filtro anterior reiniciado.
- Comprobación estática: `node --check portal/grades-view.js` y `git diff --check -- portal/grades-view.js` pasan; se inspeccionaron las salidas de selección vacía, éxito, ausencia de notas, error y cancelación por cambio de vista. No simulé latencia de servidor en navegador.

### Ronda 466

- Para evitar que el gráfico reciba etiquetas de un filtro distinto al consultado sin sacar del foco controles que estaban temporalmente deshabilitados, cada solicitud de notas captura `studentId`, materia y periodo antes de llamar al servidor. La petición, los estados vacíos y `updateChart` consumen ese mismo objeto; los filtros permanecen activos y una nueva selección/envío aborta la petición anterior mediante la protección existente por `requestId` y `AbortController`. Así el usuario conserva el foco y una respuesta tardía nunca mezcla el contexto de una edición no aplicada.
- Comprobación estática: `node --check portal/grades-view.js` y `git diff --check -- portal/grades-view.js` pasan; inspección confirma que carga, petición, gráfico y estado vacío usan la captura. No simulé respuestas fuera de orden en navegador.

### Ronda 467

- En la pantalla de ingreso del Portal, el enlace «Colegio» era un enlace de texto sin área táctil mínima. `header > a` ahora tiene caja clicable mínima de 44 × 44 px. Para el enlace de encabezado y el de salto al contenido, el foco usa contorno dorado de 3 px; su contraste calculado frente al morado del encabezado es 7.45:1.
- Comprobación estática: el CSS activo declara ambos mínimos y los dos enlaces existen en `portal/index.html`; `git diff --check -- portal/live.css` pasa. No medí el tamaño renderizado en un dispositivo táctil.

### Ronda 468

- En las subpáginas institucionales, el enlace de encabezado «Volver al inicio» solo tenía la altura de su línea de texto; el logo era el único destino de encabezado con un área grande. Añadí al último enlace directo del encabezado un mínimo de 44 px, padding interno y radio para conservar un objetivo táctil razonable tanto en escritorio como en el encabezado apilado móvil. El selector deja intacto el enlace del logo.
- Comprobación estática: el selector coincide con el segundo enlace del encabezado institucional, el cual aparece como «Volver al inicio» en las páginas muestreadas; `git diff --check -- css/institutional.css` no informó errores (solo avisó conversión CRLF de la hoja). No medí el tamaño renderizado en un dispositivo.

### Ronda 469

- Completo la mejora táctil de la ronda 468: el enlace «Volver al inicio» ahora recibe contorno de foco explícito de 3 px en los encabezados institucionales, en lugar de depender del estilo predeterminado del navegador. El color `#805b00` alcanza 6.15:1 sobre el fondo blanco del encabezado y 5.73:1 sobre el fondo general `#f4f8f3`.
- Comprobación estática: CSS contiene el selector enfocado con color y grosor explícitos; el recuento de 16 páginas institucionales confirma que todas tienen dos enlaces de encabezado y que el último lleva etiqueta de retorno; cálculo de contraste por luminancia sRGB. `git diff --check -- css/institutional.css` no informó errores (solo la advertencia de finales CRLF). No hice prueba de teclado en navegador.

### Ronda 470

- Auditoría de carga: 14 páginas institucionales/contenido revisadas, 45 imágenes con dimensiones explícitas. Las 16 imágenes sin atributo `loading` son logos de encabezado o imágenes principales que aparecen al inicio; no se les añadió carga diferida porque puede perjudicar la primera vista. El logo PNG de 180 px pesa 42 KB y se repite en encabezados.
- No se conservó una edición de `srcset`: las variantes actuales miden 180 y 360 px, pero 180 px continúa siendo la descarga mínima y no reduce bytes para el logo renderizado a 48–65 px. El entorno no tiene `sharp`, Squoosh, ImageMagick, `cwebp` ni `ffmpeg` disponibles para generar una variante optimizada real. Próximo paso: optimizar el logo y medir tamaño/calidad antes de cambiar las referencias.
- Comprobación estática: conteo de páginas, imágenes, dimensiones y tamaños locales; sin mediciones Lighthouse ni navegación de red.

### Ronda 471

- La regla de foco móvil de la portada usaba solo un contorno rojo. Sobre el morado institucional oscuro ese color pierde definición. Añadí un halo exterior crema de 2 px manteniendo el contorno rojo; la regla de fuente y sus dos copias integradas de la portada quedaron sincronizadas. El rojo mide 5.56:1 sobre blanco y el crema 14.72:1 sobre el morado institucional.
- Comprobación estática: la hoja fuente móvil contiene la nueva regla y la copia cargada por portada contiene sus dos variantes por breakpoint. No hice una prueba de teclado en navegador ni revisé cada fondo de los controles.

### Ronda 472

- Auditoría estática del buscador: los filtros anuncian cambios en la región de estado, el botón de limpieza devuelve el foco al campo y el mensaje cubre consulta vacía, longitud insuficiente y ausencia de resultados. Revisé los 24 enlaces curados; todos resuelven a un archivo y, cuando incluyen fragmento, a un ancla existente. No encontré una falla reproducible que justificara cambiar el flujo.
- Alcance: no ejecuté la búsqueda con teclado/lector de pantalla en navegador ni comprobé calidad de resultados con consultas reales de familias; el índice sigue siendo curado y no busca dentro de todo el texto del sitio.

### Ronda 473

- El Portal ya asignaba `aria-current="page"` a «Mi cuenta», pero el estado visual activo solo estaba definido para módulos dentro de `#nav`. Añadí al botón de cuenta el mismo fondo morado, subrayado y acento dorado, para que la orientación visual coincida con la semántica accesible.
- Comprobación estática: `syncModuleSelection` asigna y retira el estado al control `data-account-view` y CSS aplica el estilo solo al botón cuando ese estado está presente. No hice comprobación visual en navegador.

### Ronda 474 · Backend y seguridad

- Revisé servidor Node, PostgreSQL, configuración de despliegue y controles de autenticación. El código incluye hashes scrypt con sal aleatoria, consultas parametrizadas, cookie HttpOnly/SameSite y Secure en producción, verificación de origen/CSRF para mutaciones, límite de intentos por IP+correo, expiración por inactividad y duración máxima, separación de permisos por rol y vínculo estudiante-cuenta, respuestas genéricas ante errores internos, allowlist de archivos estáticos y verificación TLS del certificado para PostgreSQL remoto.
- Bloqueo de despliegue confirmado: Vercel está configurado como salida estática (outputDirectory: ., sin build ni rewrites de API) y .vercelignore excluye server, package.json y package-lock.json. compose.yaml levanta solo PostgreSQL. No encontré Dockerfile, servicio de sistema ni configuración de proxy/TLS/operación para ejecutar Node en el VPS. El frontend del Portal llama /api; servido solo desde esa configuración de Vercel no tiene backend conectado.
- Brechas antes de datos reales: no hay MFA ni recuperación de contraseña para usuarios (la pantalla indica restablecimiento por administrador); el esquema no tiene tenant_id/institution_id y por tanto exige una base/instancia aislada por institución o un trabajo explícito de multitenencia; el rate limit del login depende de IP+correo y requiere que el proxy confiable sobrescriba X-Real-IP, además de controles contra abuso distribuido; no hay evidencia de restauración de respaldos ni monitoreo operado.
- Las pruebas existentes cubren utilidades y un flujo de integración acotado; este último se omite si no se define BHS_TEST_ORIGIN. No las ejecuté en esta revisión ni hice pentest. Dictamen técnico de esta ronda: prototipo demostrable, no producto listo para operar el Portal con datos reales ni para vender como SaaS activo. Puede ofrecerse como demo/proyecto de implementación con el alcance y los bloqueos claramente declarados.

### Ronda 475 · Verificación de credenciales

- Endurecí verifyPassword para que un hash persistido con formato inválido no lance una excepción interna ni distinga la cuenta mediante una salida de error rápida. Aun con un hash malformado, deriva una clave scrypt con sal de fallback y compara búferes del mismo tamaño; el resultado siempre es rechazo. Los hashes generados actualmente mantienen su formato salt/hash hexadecimal.
- Revisión estática: comprobé longitudes y alfabeto hexadecimal del formato creado por hashPassword, el camino de fallback y comparación con timingSafeEqual. No ejecuté la suite ni medí tiempos; la equivalencia temporal no está probada empíricamente.

### Ronda 476 · Dependencias del backend

- Revisé el lockfile: usa pg 8.23.1. La página oficial de avisos del mantenedor no muestra avisos publicados al momento de esta revisión; el changelog oficial del proyecto registra la serie 8.23.x. No encontré evidencia para marcar pg como vulnerable con los datos consultados.
- La comprobación completa del árbol quedó pendiente: npm audit --omit=dev no pudo contactar registry.npmjs.org por error DNS (ENOTFOUND). La página de avisos del paquete no sustituye el análisis de dependencias transitivas; no afirmo que el árbol esté limpio. Repetir npm audit desde un entorno con acceso al registry antes del despliegue.

### Ronda 477 · Autorización y revocación concurrente

- En POST/PUT/DELETE de registros y POST de entregas, el acceso al perfil antes se comprobaba antes de iniciar la transacción. Una revocación simultánea podía confirmar después una escritura basada en ese permiso obsoleto. Ahora cada transacción vuelve a bloquear/validar la cuenta activa y rol del actor; bloquea el registro existente y el vínculo estudiante-cuenta con FOR KEY SHARE hasta terminar. Una revocación que ya se confirmó se rechaza; si la escritura obtiene primero el bloqueo, la revocación espera y ocurre después.
- Verificación estática: node --check server/index.js pasa; las rutas revisadas usan lockActor y lockAccess en la transacción y las escrituras siguen registrándose en audit dentro de la transacción. No ejecuté la suite ni una prueba concurrente contra PostgreSQL; debe añadirse esa verificación antes de producción.

### Ronda 478 · Cambios de rol y sesiones

- Extendí la revalidación transaccional a creación de perfiles, operaciones administrativas de usuarios/asignaciones y cambio de contraseña. En login, la verificación de hash y creación de sesión ahora ocurren bajo una transacción que mantiene FOR SHARE sobre la cuenta. El cambio de clave bloquea la misma fila con FOR UPDATE, vuelve a revisar estado/clave vigente y revoca sesiones antes del commit; si la clave se cambia primero, un login con la anterior se rechaza; si el login gana primero, la sesión creada se elimina al completar el cambio.
- En las rutas de usuario administrador, el bloqueo advisory de transacción se obtiene antes de bloquear/revalidar al actor para evitar que dos acciones concurrentes del mismo administrador mantengan bloqueos de cuenta mientras esperan el serializador global.
- Verificación: node --check server/index.js pasó; inspección estática confirmó el orden de bloqueo, la transacción de login, la revalidación de cuenta/rol y la revocación de sesiones. No ejecuté pruebas concurrentes con PostgreSQL; el comportamiento de bloqueo aún requiere esa validación en un entorno DB.

### Ronda 479 · Lectura privada de entregas

- La lectura GET de una entrega verificaba primero la visibilidad de la tarea y luego consultaba el contenido de la entrega fuera de la misma transacción. La revocación de acceso entre consultas podía dejar pasar esa lectura. Ahora se bloquean la cuenta y la fila de tarea, se vuelve a comprobar el vínculo estudiante-cuenta y se lee el contenido antes de confirmar la transacción. También se vuelve a denegar el módulo académico si el rol ya pasó a tesorería.
- Verificación estática: node --check server/index.js pasó; inspección confirmó BEGIN/COMMIT, bloqueo FOR SHARE de actor/tarea y lockAccess antes del SELECT de contenido. No ejecuté una prueba concurrente contra PostgreSQL.

### Ronda 480 · Acceso de desarrollo y pantalla del Portal

- La captura del portal mostraba estilos globales ausentes en `live.css`: cuerpo con tipografía del navegador, escudo sobredimensionado y contenido a ancho completo. Añadí base visual compartida para acceso y aplicación, con tipografías locales, encabezado y contenido centrados, tamaños responsivos y controles táctiles. El error CORS del `file://` es independiente: el portal debe abrirse desde el servidor Node porque carga módulos ES y llama a la API.
- Para permitir una revisión desde otro equipo de la red local, el servidor escucha en `0.0.0.0` solo en desarrollo; producción conserva `127.0.0.1` detrás del proxy HTTPS. No se activó ningún proxy ni se abrió un puerto de producción.
- Comprobación estática: `node --check server/index.js`, `node --check portal/live.js` y `git diff --check` de los archivos tocados pasan. No hubo prueba visual HTTP ni sesión real: el Docker Engine está inaccesible y PostgreSQL/Portal no están levantados. Queda pendiente validar la página sirviéndola por Node con DB sintética, revisar exposición LAN esperada y probar producción detrás del proxy.

### Ronda 481 · Límite del chequeo público de salud

- `GET /api/health` era público y ejecutaba dos consultas PostgreSQL en cada solicitud, sin límite. Añadí una cuota en memoria de 30 consultas por IP por ventana de 60 segundos, con limpieza de entradas vencidas y respuesta 429 al excederla. El control usa la IP de la conexión TCP; no confía en encabezados de proxy enviados por el cliente.
- Comprobación estática: `node --check server/index.js` pasa y revisé la rama para confirmar que el límite corre antes de las consultas. Sin PostgreSQL no probé respuesta `200/503` ni el umbral `429`. El mapa es local al proceso y no sustituye límites del proxy cuando se ejecutan varias réplicas; queda documentar el valor en el monitoreo del VPS.

### Ronda 482 · Revocación concurrente al confirmar lectura

- La escritura de confirmación de lectura de comunicados usaba la sesión cargada al inicio de la solicitud y hacía un `INSERT` directo. Si una cuenta se desactivaba o se retiraba el vínculo al estudiante mientras se procesaba la operación, podía confirmarse con permisos revocados. Ahora se abre una transacción, se vuelve a bloquear/revisar la cuenta activa y el rol, se bloquea el comunicado y el vínculo de estudiante antes de insertar el recibo.
- Verificación estática: `node --check server/index.js` y `git diff --check` pasan; inspeccioné que la consulta conserva `ON CONFLICT DO NOTHING`, que el acceso se comprueba para comunicados dirigidos y que `COMMIT/ROLLBACK` libera recursos en los dos caminos. No ejecuté PostgreSQL ni competencia concurrente; añadir esa prueba de integración sigue pendiente antes de datos reales.

### Ronda 483 · Cobertura y recorrido de la bitácora

- Amplié la auditoría transaccional para registrar entregas y primeras confirmaciones de lectura; no se almacena el texto entregado. El recibo y su evento se confirman o revierten juntos; una confirmación repetida no duplica el evento.
- El endpoint de bitácora ahora usa cursor descendente, devuelve hasta 200 eventos y señala si quedan anteriores. La interfaz de administración permite recorrer páginas antiguas sin una consulta ilimitada ni ocultar silenciosamente que hay más historial.
- Verificación estática: `node --check server/index.js`, `node --check portal/live.js` y `git diff --check` pasan; revisé que la creación de cada evento comparte transacción con la acción correspondiente y que el cursor se valida antes de la consulta. El historial previo sigue disponible y no requiere migración. No comprobé contra PostgreSQL ni realicé pruebas de abuso/concurrencia.

### Ronda 484 · Límite agregado de intentos de ingreso

- El control existente contaba fallos por hash de IP+correo; rotar correos permitía mantener intentos desde la misma IP sin alcanzar ese umbral. Añadí un contador paralelo por IP (máximo 50 en 15 minutos) además del máximo de 10 por combinación. Ambos identificadores se guardan como digest en la tabla existente y se reinician al ingresar correctamente; el flujo no persiste IP/correo en claro.
- Verificación estática: `node --check server/index.js` y `git diff --check` pasan; inspeccioné que se validen los dos umbrales antes de verificar la contraseña y que la limpieza de los dos contadores solo ocurra tras autenticación exitosa. No medí concurrencia ni validé persistencia PostgreSQL; los límites locales por IP no sustituyen mitigación de botnets, WAF o rate limiting del proxy.

### Ronda 485 · Guía de red coherente con el modo de escucha

- `NODE-POSTGRES.md` afirmaba que Node siempre escucha en loopback, aunque en desarrollo escucha en todas las interfaces para permitir vista desde la LAN. Corregí la guía: el modo LAN debe usarse solo en red confiable y detenerse al terminar; producción conserva loopback y Compose publica PostgreSQL únicamente en `127.0.0.1`.
- Verificación estática: comparé la guía con el `listenHost` del servidor y el mapeo `ports` de Compose. No hice prueba de firewall ni escaneo de puertos del host.

### Ronda 486 · Cerrar acceso LAN incompleto en desarrollo

- Revertí la escucha de desarrollo en `0.0.0.0`: la API aún valida las escrituras contra `APP_ORIGIN` (por defecto `http://localhost:3000`), así que entrar desde una IP LAN podía cargar recursos pero fallar al autenticar. Ahora Node escucha en `127.0.0.1` en ambos modos, reduciendo exposición y manteniendo una única ruta de origen local. Actualicé `NODE-POSTGRES.md` para reflejarlo.
- Verificación: `node --check server/index.js` y `git diff --check` para servidor, guía y backlog pasan; inspeccioné que `listenHost` y la documentación coincidan. No ejecuté el servidor ni medí reglas de firewall.

### Ronda 487 · Secreto para identificadores del limitador

- Revisé el supuesto de privacidad del contador de login: SHA-256 simple oculta los valores directos, pero un volcado permitiría comprobar diccionarios de IP y correos conocidos. Cambié esas claves a HMAC-SHA-256 con `DATABASE_URL` como secreto disponible en el backend. La misma base y secreto generan claves consistentes entre instancias; rotar la credencial deriva claves nuevas y el contador anterior vence en 15 minutos.
- Actualicé `NODE-POSTGRES.md` para describir el HMAC. La limpieza periódica existente descarta contadores vencidos.
- Verificación estática: `node --check server/security.js`, `node --check server/index.js` y `git diff --check` pasan; confirmé que el HMAC solo se usa para los contadores y los tokens de sesión aleatorios siguen usando SHA-256 normal. No probé el comportamiento ante rotación del secreto ni conecté varias instancias.

### Ronda 488 · Plazo explícito para respuestas limitadas

- Las respuestas `429` de login y chequeo de salud no incluían tiempo de espera, lo que favorecía reintentos inmediatos de scripts o monitores. Ahora envían `Retry-After`: 900 segundos para el bloque de login y el tiempo restante de la ventana de salud. Actualicé la guía operativa para el comportamiento del API.
- Verificación estática: `node --check server/index.js` y `git diff --check` pasan; inspeccioné los dos caminos `429` y confirmé que el header se deriva del contador/ventana, sin alterar el resto de errores. No hice solicitudes HTTP a un servidor activo ni validé monitores reales.

### Ronda 489 · Cabeceras de aislamiento al servir con Node

- Comparé el middleware Node con las cabeceras de Vercel: el despliegue Node no aplicaba varias defensas del sitio, aunque sí mantenía CSP, frame denial, nosniff y referrer policy. Añadí Permissions-Policy más restrictiva, COOP/CORP same-origin, bloqueo de políticas cross-domain, desactivación de DNS prefetch y Origin-Agent-Cluster. HSTS ahora usa `includeSubDomains` solo en producción. No añadí COEP, que podría bloquear recursos cross-origin aprobados por el sitio.
- Actualicé NODE-POSTGRES.md. Verificación estática: `node --check server/index.js` y `git diff --check` pasan; comparé CSP/recursos del Portal y confirmé que headers se establecen antes de rutas y respuestas. No inspeccioné cabeceras por HTTP real ni comprobé todos los flujos de ventanas externas en navegadores.

## Control de versiones

- Preferencia del usuario: crear y subir un commit cada 10 rondas del backlog para llevar control de los cambios del sitio.
- Checkpoint de ronda 490: commit creado y rama `codex/checkpoint-490` subida a `origin`; incluyó los 90 archivos que estaban acumulados en el árbol de trabajo, no solo las rondas 481–490. No se subió `.env` (no existía) ni volcados/datos locales. `main` no se actualizó para evitar activar el despliegue estático de Vercel, que no ejecuta el backend Node.
- Revisión del checkpoint: 51 archivos JavaScript pasaron `node --check`; `git diff --cached --check` pasó tratando CRLF como fin de línea de Windows. Sin prueba de PostgreSQL, revisión visual completa ni auditoría de dependencias en red.
- Checkpoint de ronda 500: commit `81d2255` publicado en `origin/codex/checkpoint-490`; rama sincronizada y árbol limpio. Se revisó el diff, pasó la validación de sintaxis y se excluyeron `.env` (no existe en este checkout), respaldos y volcados. `main` sigue sin cambios hasta resolver el despliegue real del backend; este portal Node no está publicado por el despliegue estático de Vercel.

### Ronda 491 · Fallo temprano para origen y base remotos

- El origen de desarrollo podía configurarse con host/puerto que el servidor no escucha o que no coincide con la validación Origin de escrituras. Ahora el arranque exige origen sin ruta/credenciales; desarrollo solo acepta HTTP en `localhost`/`127.0.0.1` con puerto igual a `PORT`, y producción exige HTTPS.
- Antes, una URL PostgreSQL remota sin TLS se rechazaba solo en producción. Ahora todas las configuraciones remotas exigen `sslmode=verify-full`; conexiones locales loopback pueden seguir sin TLS. Se valida también que DATABASE_URL tenga esquema postgres/postgresql y URL parseable.
- Verificación estática: `node --check server/index.js`, `node --check server/db.js` y `git diff --check` pasan; comparé las reglas con `.env.example` y la guía. No se conectó a PostgreSQL, no se validó negociación TLS ni se ejecutó el servidor porque Docker está detenido y no hay `.env`.

### Ronda 492 · Cierre acotado del backend

- El plazo de 20 s solo cubría `server.close()`; se cancelaba antes de `db.end()`, así que un cierre de pool atascado podía superar el margen de systemd/Compose. Ahora el temporizador permanece activo hasta que el pool termina, fuerza cierre HTTP y salida no cero al vencer, y los errores de escucha (p. ej., puerto ocupado) se registran por código y disparan cierre con estado fallido.
- Actualicé NODE-POSTGRES.md con los límites y el comportamiento de error.
- Verificación estática: `node --check server/index.js` y `git diff --check` pasan; revisé que `clearTimeout` ocurra después de `db.end()` y que `error` HTTP pase por el mismo cierre idempotente. No provoqué cierres demorados ni ocupación de puerto en un servidor activo.

### Ronda 493 · Limpieza de respaldos fallidos

- El ejemplo PowerShell de respaldo borraba el dump temporal solo si `pg_dump` y `docker compose cp` terminaban bien; al fallar podía dejar datos en `/tmp` del contenedor o un archivo parcial bajo `backups/`. Ahora usa nombres únicos, ejecuta la limpieza del contenedor en `finally`, elimina el destino local incompleto y conserva/hash el archivo solo tras comprobar existencia y tamaño mayor que cero.
- Verificación estática: revisé el orden de fallos/salida y que la eliminación local use el nombre único de esta ejecución con `-LiteralPath`; `git diff --check` pasa. No ejecuté el procedimiento porque Docker no está disponible; la limpieza del contenedor también depende de que Docker responda.

### Ronda 494 · Secreto independiente para el limitador

- En la revisión de exportaciones confirmé que la API limita los datos por cuenta/asignación antes de que el cliente genere CSV, y que los campos se protegen contra fórmulas de hoja de cálculo. Encontré que el HMAC del limitador usaba `DATABASE_URL`, acoplando la privacidad del contador al secreto de conexión de la base. Ahora usa `RATE_LIMIT_SECRET` independiente, obligatorio con mínimo 32 caracteres y con rechazo del valor de demo en producción. Se añadió un valor exclusivamente local en `.env.example` y documentación de generación/uso compartido entre réplicas.
- Verificación estática: `node --check server/security.js`, `node --check server/index.js` y `git diff --check` pasan; el diff confirma que DATABASE_URL no es el secreto HMAC. No probé rotación entre instancias ni conexiones a base.

### Ronda 495 · Correlación segura de errores

- Confirmé que los errores internos no envían mensajes de PostgreSQL ni stack traces, pero los logs guardaban solo el código, sin forma de relacionarlos con la solicitud reportada. Cada respuesta Node ahora lleva `X-Request-ID` aleatorio; los errores internos registran ese ID y el código técnico, sin datos de solicitud. Las respuestas JSON 5xx incluyen la referencia para soporte, manteniendo el mensaje genérico; el formulario HTML conserva su texto genérico y el ID en header.
- Actualicé NODE-POSTGRES.md para documentar el comportamiento y la minimización de logs.
- Verificación estática: `node --check server/index.js` y `git diff --check` pasan; inspeccioné que el ID se genera en servidor, no se acepta del cliente y solo los errores internos loguean su código. No inspeccioné headers ni logs en una solicitud HTTP real.

### Ronda 496 · Auditoría de cambios de credenciales

- La ruta de cambio de contraseña ya revocaba todas las sesiones dentro de la transacción, pero no registraba el evento en la bitácora. Ahora inserta `CHANGE password` con el ID del actor, en la misma transacción que el hash nuevo y la revocación; una falla de auditoría revierte la operación completa. No se registra la contraseña ni el hash.
- Verificación estática: `node --check server/index.js` y `git diff --check` pasan; confirmé el orden `UPDATE → revocar sesiones → auditar → COMMIT`, y que `ROLLBACK` cubre errores. No ejecuté el flujo con sesión/PostgreSQL.

### Ronda 497 · Menos viajes a PostgreSQL en el limitador de acceso

- Cada intento de login actualizaba el contador por correo/IP y el contador global por IP, y después hacía dos consultas adicionales para leerlos. Ahora los dos `UPSERT` devuelven `attempts` con `RETURNING`, reduciendo cuatro consultas a dos sin cambiar umbrales, ventana, HMAC ni bloqueo compartido entre instancias.
- Verificación estática: `node --check server/index.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan. Inspeccioné que ambos `RETURNING attempts` usen el mismo UPSERT y sus claves previas. No se conectó a PostgreSQL ni se hizo carga concurrente; el comportamiento bajo concurrencia requiere confirmación en una base real.

### Ronda 498 · Dimensionamiento del pool PostgreSQL

- El pool estaba fijo en 10 conexiones por proceso, lo que podía exceder el tope de PostgreSQL al escalar réplicas o usar una base administrada pequeña. Ahora `DB_POOL_MAX` permite ajustar de 1 a 50, valida la configuración al arrancar y conserva 10 por defecto. `.env.example` y NODE-POSTGRES.md explican dimensionarlo contra `max_connections` y reservar conexiones operativas.
- Verificación estática: `node --check server/db.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; revisé que el valor validado sea el que recibe `pg.Pool` y que la guía describa el presupuesto agregado entre réplicas. No se ha conectado a PostgreSQL ni se ha medido carga real.

### Ronda 499 · Integridad del historial de migraciones

- El ledger guardaba nombres aplicados, pero permitía que un archivo SQL ya ejecutado se editara sin advertencia. Ahora conserva una huella SHA-256 por migración, compara el archivo con su registro y detiene la operación si difiere, indicando que se restaure el original y se cree una migración nueva. En bases existentes, las filas antiguas reciben su primera huella al actualizar; no es posible probar retroactivamente si ya habían sido alteradas.
- Actualicé NODE-POSTGRES.md con ese límite de transición.
- Verificación estática: `node --check server/setup.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; comprobé que el checksum normaliza CRLF/LF para que Git en Windows/Linux no produzca falsos cambios, y que la comparación/fill de filas antiguas corre bajo el mismo advisory lock/transacción de migraciones. No se probó contra PostgreSQL.

### Ronda 500 · Checkpoint de código y documentación

- Publicado el checkpoint `81d2255` con los cambios acumulados en las rondas 491–499 sobre `codex/checkpoint-490`; siguiente checkpoint en la ronda 510.
- Se excluyen `.env`, respaldos y volcados locales; `main` no se actualiza mientras el destino de producción Node/VPS siga separado del despliegue estático Vercel.

### Ronda 501 · Evitar crecimiento de contadores tras límite de IP

- El login actualizaba el contador IP+correo aun cuando la IP ya había superado su límite global, permitiendo generar filas temporales con correos arbitrarios desde un mismo origen. Ahora primero incrementa y evalúa el contador HMAC de IP; tras superar 50 intentos en 15 minutos responde `429` sin crear más contadores por correo. El límite por cuenta y el periodo no cambian.
- Verificación estática: `node --check server/index.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; inspeccioné que el límite de IP se evalúe antes del UPSERT por correo. No hubo PostgreSQL activo para revisar tamaño de tabla ni concurrencia.

### Ronda 502 · Readiness en un solo viaje a PostgreSQL

- El endpoint `/api/health` consultaba `SELECT 1` y luego verificaba las migraciones. La consulta del ledger ya depende de una conexión y falla si la base o la tabla no están disponibles; eliminé el viaje duplicado y conservo la respuesta `503` ante migraciones faltantes.
- Verificación estática: `node --check server/index.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; inspeccioné que la consulta del ledger detecte tanto PostgreSQL inaccesible como migraciones faltantes sin un `SELECT 1` separado. No se ejerció el endpoint contra PostgreSQL activo.

### Ronda 503 · Límite explícito a desafíos SCRAM

- La versión instalada `pg@8.23.1` limita por defecto los desafíos SCRAM a 100.000 iteraciones, y su parser crea objetos de fila sin prototipo. El rango de `package.json` aún permitía que una regeneración del lockfile eligiera una versión anterior a la opción de límite. Subí el mínimo declarado a 8.21, alineé el lockfile y configuré explícitamente `scramMaxIterations: 100_000`.
- `npm ls --omit=dev --depth=0` confirma `pg@8.23.1` y una comprobación local confirma que manifiesto y lockfile coinciden. `npm audit --omit=dev` no pudo llegar a `registry.npmjs.org` (DNS no disponible); no afirmo que se haya completado el inventario remoto de advisories. Falta validar la conexión TLS/SCRAM contra PostgreSQL staging.

### Ronda 504 · Límite de salud por IP real detrás del proxy

- `/api/health` usaba la dirección TCP del socket, que en VPS detrás de Nginx es normalmente `127.0.0.1` para todos los visitantes. Una persona podía agotar la cuota compartida con el monitor. Producción ahora usa `X-Real-IP` validado (el proxy debe sobrescribirlo, no reenviar valor del cliente); desarrollo continúa usando la dirección TCP. El mapa de cuotas se limita a 5.000 IPs para acotar memoria ante muchas IP únicas.
- Verificación estática: `node --check server/index.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; inspeccioné la selección de IP por entorno, validación con `isIP` y borrado del registro más antiguo al alcanzar 5.000 entradas. No se simuló el proxy ni carga distribuida.

### Ronda 505 · Unicidad de correo sin distinguir mayúsculas

- `userInput` normaliza correos a minúsculas, pero la restricción única de PostgreSQL diferenciaba mayúsculas y minúsculas. Añadí migración que detecta duplicados normalizados y aborta antes de cambiar datos, normaliza los existentes cuando no hay conflicto, crea índice único sobre `lower(email)` y exige minúsculas con un CHECK para escrituras directas futuras.
- Verificación estática: `node --check server/setup.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; confirmé que el nombre `009_user_email_case_insensitive.sql` coincide con el filtro de migraciones. No se revisó una base real; si existen colisiones, la transacción se detiene para resolverlas explícitamente.

### Ronda 506 · Mayor detalle seguro en auditoría de cuentas

- Las operaciones de administración registraban solo `UPDATE user <id>`, sin distinguir cambio de rol, estado, correo o restablecimiento de contraseña. Ahora la acción de auditoría lista los nombres de los campos cambiados (o `none`); no guarda sus valores, contraseñas ni hashes. La creación conserva el evento `CREATE user <id>`.
- Verificación estática: `node --check server/index.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; inspeccioné que el evento se inserta antes del COMMIT y que solo contiene nombres de campos e ID, nunca valores ni secretos. No se validó contra PostgreSQL ni se consultó la interfaz del registro.

### Ronda 507 · Separar rol de migración y rol de runtime

- El mismo `DATABASE_URL` se usaba para migrar esquema y atender solicitudes; eso podía dar al proceso web permisos para modificar DDL. Añadí `MIGRATION_DATABASE_URL` para `db:migrate`, obligatoria en producción, con usuario distinto y mismo nombre de base. El setup exige que ambos roles sean no-superusuario, otorga al rol de runtime `USAGE` en `public`, DML en tablas y `USAGE/SELECT` en secuencias; retira DML del ledger `schema_migrations`. `/api/health` ahora valida en una sola consulta que el rol de runtime no sea superusuario, no pueda crear en `public` ni sea miembro/dueño de objetos del esquema.
- Actualicé NODE-POSTGRES.md y `.env.example`. Las bases existentes cuyos objetos pertenecen al antiguo usuario runtime requieren transferencia de propiedad planificada; no se automatiza.
- Verificación estática: `node --check server/db.js`, `node --check server/setup.js`, `node --check server/index.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan. Revisé que en producción falte de forma cerrada `MIGRATION_DATABASE_URL`, que los nombres de rol se citen como identificadores SQL y que readiness use una sola consulta para comprobar migraciones y privilegios. No se probaron grants, transferencia de ownership ni permisos con PostgreSQL real; el readiness `503` debe validarse en staging.

### Ronda 508 · Detectar privilegios peligrosos heredados por membresía

- La validación de roles PostgreSQL detectaba privilegios directos y membresía en roles superusuario, pero no membresía en roles con `CREATEDB`, `CREATEROLE`, `REPLICATION` o `BYPASSRLS`. Ahora el setup valida los privilegios directos y heredados de los roles de migración/runtime, y `/api/health` aplica la misma detección al usuario conectado. Así evita aceptar un usuario aparentemente limitado que hereda capacidades elevadas de otro rol.
- Verificación estática: `node --check server/setup.js`, `node --check server/index.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; revisé que ambas validaciones enumeren los cinco atributos de rol y usen `pg_has_role(..., 'MEMBER')`. No se probó con roles reales de PostgreSQL; revisar membresías anidadas y resultados de readiness en una base de staging sigue pendiente.

### Ronda 509 · Detectar falta de CONNECT antes de desplegar

- La guía exigía que el rol runtime tuviera `CONNECT`, pero el setup solo comprobaba que pudiera iniciar sesión y luego concedía permisos de esquema/tablas. Ahora consulta `has_database_privilege(..., 'CONNECT')` durante la preparación y falla con una instrucción clara si el administrador no lo concedió, evitando descubrir el problema cuando el servicio ya se está desplegando.
- Actualicé NODE-POSTGRES.md para describir esta comprobación. Verificación estática: `node --check server/setup.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; revisé que el permiso se consulta para el usuario runtime y la base conectada. No se probó con PostgreSQL activo.

### Ronda 511 · Fallar temprano ante privilegios DDL de runtime

- Antes, `db:migrate` podía terminar de aplicar el esquema y grants aunque el usuario runtime conservara `CREATE` en `public` o fuera propietario/miembro del propietario de objetos. En ese caso solo `/api/health` reportaba `503` después de desplegar. Ahora el setup valida esas condiciones antes de conceder acceso y se detiene con indicaciones de revocación o transferencia de propiedad. `/api/health` conserva la comprobación independiente como defensa en profundidad.
- Actualicé NODE-POSTGRES.md. Verificación estática: `node --check server/setup.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; comparé los criterios SQL del setup con los de readiness para cubrir CREATE y los mismos tipos de objetos. No se probó con PostgreSQL real.

### Ronda 512 · Prevalidar propietarios antes de migrar

- En una base existente, objetos de `public` aún podían pertenecer al usuario runtime u otro rol. Una migración posterior fallaría al modificar el objeto, con un error SQL menos claro. Antes de ejecutar archivos SQL, el setup ahora verifica que el rol de migración sea dueño directo de tablas, secuencias y vistas del esquema y da instrucciones para transferir la propiedad. En la base vacía, valida también el ledger recién creado.
- Actualicé NODE-POSTGRES.md para reflejar el requisito y el momento de la comprobación. Verificación estática: `node --check server/setup.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; inspeccioné el orden de la comprobación antes del bucle de migraciones y el conjunto de tipos PostgreSQL incluidos. No se probó con PostgreSQL activo.

### Ronda 513 · Comprobar dueño del ledger antes de alterarlo

- Al revisar el preflight de la ronda 512 encontré un caso límite: `schema_migrations` existente podía ser de otro dueño y el `ALTER TABLE` del checksum ocurría antes de comprobar propiedad, devolviendo un error de permisos poco claro. Reordené setup: crea el ledger si hace falta, precomprueba propiedad de los objetos de `public` y solo después altera el ledger. La transacción sigue revirtiendo todo si la verificación falla.
- Verificación estática: `node --check server/setup.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; confirmé el orden `CREATE IF NOT EXISTS → preflight ownership → ALTER → migraciones`. No se probó con tabla de ledger preexistente ni PostgreSQL activo.

### Ronda 514 · Validar ambos roles antes de DDL

- La revisión de archivos SQL mostró que la ronda anterior aún comprobaba el rol migrador al final, después de ejecutar migraciones. Aunque el bloque transaccional revertía los cambios ante una configuración insegura, no es correcto ejecutar DDL bajo un rol cuya capacidad no fue validada primero. Ahora valida privilegios, ownership de `public` y sus objetos, conexión y límites del rol runtime antes de crear/alterar el ledger o ejecutar un archivo SQL. Los grants al runtime quedan después de aplicar las migraciones.
- Verificación estática: `node --check server/setup.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; inspeccioné el orden de validaciones, preflight, DDL, migraciones y grants. No se ejecutó con PostgreSQL real; debe verificarse en staging con los dos roles.

### Ronda 515 · Bitácora de auditoría de solo anexado para runtime

- La API solo inserta eventos en `audit`; el rol runtime recibía DML general para cada tabla, por lo que también podía leer, editar o borrar la bitácora si la credencial se comprometía. Ahora el setup revoca todos sus permisos directos sobre `audit`, concede únicamente `INSERT` y verifica que no herede SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES o TRIGGER desde otros roles/grants; si encuentra alguno, aborta.
- Actualicé NODE-POSTGRES.md. Verificación estática: `node --check server/setup.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; `rg` confirma que las rutas de aplicación escriben en `audit` y no hacen SELECT/UPDATE/DELETE allí. No se ejecutaron los grants contra PostgreSQL.

### Ronda 517 · Confirmar destino común de ambas URL PostgreSQL

- `db:migrate` solo comparaba el nombre de base en el path. Las URL podían usar servidores distintos con el mismo path: las migraciones concluían en una base y la API conectaba a otra y quedaba sin readiness. Ahora compara host, puerto y base efectivos (incluidos overrides de query `host`, `port` y `database`) antes de abrir el pool migrador; credenciales distintas siguen permitidas.
- Actualicé NODE-POSTGRES.md. Verificación estática: `node --check server/setup.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; inspeccioné que los overrides sigan la precedencia del parser local `pg-connection-string` y que no se comparen usuario/contraseña. No se conectó a servidores PostgreSQL.

### Ronda 518 · Exigir TLS según el host efectivo de pg

- `pg-connection-string` permite que el query parameter `host` reemplace el hostname del URL. `createDbPool` clasificaba local/remoto mirando solo el hostname, así una URL con hostname local pero `?host=servidor-remoto` podía saltarse la exigencia de `sslmode=verify-full`. Ahora valida el último `host` efectivo que usa el parser, y conserva verificación estricta para hosts remotos.
- Actualicé NODE-POSTGRES.md. Verificación estática: `node --check server/db.js`, `node --check server/setup.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; inspeccioné la precedencia del parser instalado y la clasificación loopback/host remoto. No se intentó una conexión remota.

### Ronda 519 · Normalizar puertos equivalentes en destinos PostgreSQL

- La comparación de destino ya contemplaba el override `port`, pero comparaba texto literal. Node-postgres convierte ese valor a entero; una URL con `port=05432` y otra con puerto `5432` podían identificar el mismo puerto y aun así fallar como destinos distintos. Ahora normaliza el puerto con la misma conversión base 10 del parser, manteniendo igualdad estricta para host y base.
- Verificación estática: `node --check server/setup.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; contrasté la normalización con `pg-connection-string` instalado. No se ejecutaron conexiones PostgreSQL.

### Ronda 521 · Reducir privilegios en secuencias

- El backend usa `serial`/`bigserial` para IDs y crea filas con valores automáticos, pero no consulta secuencias directamente ni usa `setval`. El runtime recibía `USAGE, SELECT` sobre todas las secuencias. Ahora revoca todos los grants directos, concede solo `USAGE` para permitir `nextval` en inserciones y falla si la cuenta hereda `SELECT` o `UPDATE` en alguna secuencia pública.
- Actualicé NODE-POSTGRES.md. Verificación estática: `node --check server/setup.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; `rg` no encontró uso de `currval`, `setval` o `nextval` directo en el backend. La documentación PostgreSQL confirma que `USAGE` permite `nextval`, mientras `UPDATE` permite `setval` y `SELECT` permite leer el estado. No se probó la inserción con rol runtime contra PostgreSQL.

### Ronda 523 · Rechazar privilegios de tabla heredados de más

- Reaplicar grants no eliminaba permisos adicionales heredados por `PUBLIC` u otros roles, por ejemplo `TRUNCATE` o `TRIGGER`. El setup ahora revoca primero los privilegios directos del runtime en tablas `public`, vuelve a conceder solo SELECT/INSERT/UPDATE/DELETE requeridos y verifica que no queden efectivos `TRUNCATE`, REFERENCES, TRIGGER ni `MAINTAIN` (este último solo se consulta en PostgreSQL 17+). La bitácora y el ledger conservan sus restricciones particulares.
- Actualicé NODE-POSTGRES.md. Verificación estática: `node --check server/setup.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; revisé que `MAINTAIN` quede protegido por versión y que `REFERENCES` revise también privilegios a nivel de columna. No se probó en PostgreSQL ni en versiones 14–18.

### Ronda 524 · Detectar grants por columna en bitácora y ledger

- La validación previa usaba solo `has_table_privilege` en `audit` y no comprobaba grants de escritura por columna en `schema_migrations`. PostgreSQL conserva ACL de columna separadas; ahora el setup usa `has_any_column_privilege` para rechazar lectura/actualización de columnas de auditoría y escritura por columnas del ledger, además de los permisos de tabla relevantes.
- Actualicé NODE-POSTGRES.md. Verificación estática: `node --check server/setup.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; contrasté las funciones con la documentación oficial de privilegios por columna y confirmé los roles/privilegios comprobados. No se ejecutó en una base real.

### Ronda 525 · Evitar que runtime delegue privilegios PostgreSQL

- Un permiso con `WITH GRANT OPTION` permite que un rol otorgue el permiso a otros. Las comprobaciones solo verificaban que el runtime tuviera ciertos permisos efectivos, no si podía delegarlos. Ahora el preflight revisa opciones de grant en DML de tablas y por columna, `USAGE` de esquema/secuencias, SELECT en el ledger e INSERT en auditoría; falla antes de migrar si una de ellas está activa.
- Actualicé NODE-POSTGRES.md. Verificación estática: `node --check server/setup.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; confirmé que los chequeos usan la sintaxis `WITH GRANT OPTION` admitida por las funciones de privilegios PostgreSQL. No se probaron grants en una base real.

### Ronda 526 · Cubrir SELECT por columna con grant option en el ledger

- El runtime necesita SELECT normal en `schema_migrations` para readiness, pero la opción de delegar esa lectura también debe prohibirse. El chequeo ya cubría `SELECT WITH GRANT OPTION` a nivel de tabla; ahora incluye explícitamente privilegios `SELECT` con opción de grant a nivel de columna.
- Actualicé NODE-POSTGRES.md. Verificación estática: `node --check server/setup.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; comprobé que `has_any_column_privilege` evalúe la concesión de columna y que el permiso SELECT sin opción de grant siga permitido. No se probó contra PostgreSQL real.

### Ronda 527 · Readiness detecta deriva en auditoría y ledger

- Los grants podían cambiar después de `db:migrate`; `/api/health` antes solo revalidaba privilegios de clúster, ownership y CREATE. Ahora readiness también revisa los permisos efectivos de `audit` y `schema_migrations`: en producción responde `503` si auditoría deja de ser de solo anexado o si el runtime puede escribir el ledger o delegar su lectura.
- Actualicé NODE-POSTGRES.md. Verificación estática: `node --check server/index.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; comparé las condiciones de health con el preflight de migración para esos dos objetos. No se simuló deriva ni se conectó PostgreSQL.

### Ronda 528 · Alinear readiness con los grants del preflight

- El preflight de `db:migrate` bloqueaba grants excesivos en tablas/secuencias y `MAINTAIN` en PostgreSQL 17+, pero readiness solo revisaba ownership/DDL y auditoría/ledger. Si los grants cambiaban después del despliegue, el monitor seguía viendo `200`. `/api/health` ahora revisa también privilegios efectivos excesivos en todas las tablas y secuencias de `public`, opción de grant de `USAGE` de esquema y `MAINTAIN` con la misma condición de versión.
- Actualicé NODE-POSTGRES.md. Verificación estática: `node --check server/index.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; comparé los predicados SQL de setup y readiness. No se probó con cambios de ACL ni PostgreSQL 14–18 activos.

### Ronda 529 · Quitar operaciones DML que la API no usa

- El backend no borra usuarios, estudiantes, recibos ni entregas, y no actualiza asignaciones ni recibos. Tras otorgar los permisos directos de la app, el setup ahora revoca esas operaciones innecesarias; rechaza si siguen efectivas por membresía o grants heredados. `/api/health` también marca deriva si reaparecen en producción.
- Actualicé NODE-POSTGRES.md. Verificación estática: `node --check server/setup.js`, `node --check server/index.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; inspeccioné las rutas SQL para confirmar que no requieran esas operaciones. No se ejecutaron flujos CRUD contra PostgreSQL real.

### Ronda 531 · Compartir y cachear brevemente readiness

- `/api/health` ejecutaba el escaneo completo de privilegios PostgreSQL por cada solicitud aceptada. Añadí caché de 2 segundos y single-flight: solicitudes concurrentes comparten una consulta y ráfagas breves no compiten tanto con las consultas del portal. Los errores de la consulta no quedan cacheados; una respuesta puede tardar hasta dos segundos en reflejar cambios de ACL o migraciones.
- Verificación estática: `node --check server/index.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; inspeccioné que las llamadas concurrentes compartan la promesa, el snapshot venza en 2 s y `finally` libere la promesa tras éxito o error. No se hizo carga ni prueba del endpoint con PostgreSQL.

### Ronda 532 · No conservar IP literal en limitador de salud

- El limitador público de `/api/health` mantenía la IP del visitante como clave de un `Map` en memoria durante la ventana de 60 s. Ahora utiliza `privateDigest('health|' + IP)`, el HMAC con secreto ya usado para intentos de login, sin cambiar el límite ni el comportamiento de la cuota.
- Actualicé NODE-POSTGRES.md. Verificación estática: `node --check server/index.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; confirmé que `Map.get/set` usan la clave HMAC y la limpieza sigue funcionando sobre sus entradas. No se probó el limitador en servidor activo.

### Ronda 533 · Explicar el bloqueo al abrir el portal como archivo local

- La pantalla de acceso abría sin CSS ni JavaScript funcional cuando se hacía doble clic en `portal/index.html`; los módulos fallan bajo `file://` por el origen `null`, como en el error compartido. Añadí un aviso accesible que aparece solo con `file://`, recomienda seguir el arranque local y abrir `http://localhost:3000/portal/index.html`, y permití servir su pequeño script clásico por la lista cerrada del servidor. Con HTTP normal el aviso permanece oculto.
- Documenté por qué no se debe abrir el HTML directamente. Verificación estática: `node --check server/index.js`, `node --check portal/file-protocol.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; inspeccioné que el recurso quedó permitido y que no se añadió JavaScript inline. No se inició PostgreSQL ni se comprobó el aviso en navegador.

### Ronda 534 · Evitar el envío del formulario fuera del servidor

- Extendí la advertencia de `file://`: el acceso local ahora intercepta el envío del formulario y muestra el mismo origen HTTP requerido en el estado accesible, en vez de intentar navegar a una ruta `/api` que no existe bajo el protocolo de archivos. En el origen servido normalmente, el manejador no cambia el formulario.
- Verificación estática: inspeccioné el guard por protocolo y el `preventDefault` limitado al origen `file:`; `node --check portal/file-protocol.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan. No se ejecutó el formulario en navegador.

### Ronda 535 · Mantener el escudo compacto sin CSS

- La imagen del login declaraba 180×180 px y dependía de `live.css` para mostrarse a 64×64; si la hoja no carga durante una apertura `file://`, el logo desplaza el formulario y hace que la pantalla se vea más rota. Ahora el HTML declara el tamaño compacto; CSS conserva el mismo tamaño cuando sí está activo.
- Verificación estática: confirmé que atributos HTML y CSS coinciden en 64×64, y que el archivo de imagen existe. No se hizo inspección en navegador.

### Ronda 536 · Devolver la página 404 del sitio en navegaciones

- Las rutas HTML inexistentes se respondían como JSON aunque el repositorio tiene una página 404 propia. El servidor ahora devuelve la página pública en navegaciones HTML GET/HEAD. Recursos faltantes como CSS, JS e imágenes y rutas `/api` mantienen sus respuestas existentes; HEAD no envía cuerpo.
- Verificación estática: `node --check server/index.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; revisé las condiciones de método, Accept, exclusión de API y estado/cabecera. No se hizo petición HTTP contra un servidor activo.

### Ronda 537 · Corregir el filtro de API en el manejador de 404

- La revisión del nuevo manejador encontró que intentaba leer `isApiPath`, una constante local del bloque `try`; en tiempo de ejecución eso podía lanzar `ReferenceError` dentro del propio `catch`. La exclusión ahora consulta el `pathname` que sí está disponible en ese ámbito.
- Verificación estática: `node --check server/index.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; inspeccioné que la detección opcional cubra rutas normales y `pathname` indefinido sin ocultar errores API. No se hizo petición HTTP.

### Ronda 538 · 404 independiente para las rutas privadas del portal

- La página pública 404 incluye estilos inline que la política CSP del portal bloquea; reutilizarla dentro de `/portal/` dejaría el error sin su diseño. Añadí `portal/not-found.html` con CSS local, navegación de regreso al acceso y `noindex`; el servidor la carga al iniciar y la selecciona solo para rutas HTML 404 del portal. Las demás páginas inexistentes usan la 404 pública; API y recursos no HTML conservan su respuesta.
- Verificación estática: `node --check server/index.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; inspeccioné que la nueva página no contiene scripts ni estilos inline y carga `/portal/live.css`. No se probó por HTTP ni navegador.

### Ronda 539 · Marcar todas las 404 HTML como no indexables

- La página 404 ya llevaba meta `noindex`, pero los crawlers pueden rechazar el HTML, y las rutas inválidas del portal son internas. La respuesta HTTP 404 ahora añade `X-Robots-Tag: noindex, nofollow, noarchive` junto a `Cache-Control: no-store`, para las páginas públicas y del portal. La API y recursos ausentes no HTML no cambian.
- Verificación estática: `node --check server/index.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; confirmé que la cabecera se aplica solo al ramo de 404 HTML GET/HEAD. No se consultó un crawler ni servidor activo.

### Ronda 540 · Checkpoint de mejoras 531–539

- Checkpoint solicitado cada diez rondas: agrupar las rondas 531–539 en la rama `codex/checkpoint-490`, conservando `main` sin cambios. La ronda 540 documenta la publicación de este commit.
- Antes de publicar: pasan `node --check server/index.js`, `node --check portal/file-protocol.js` y `git -c core.whitespace=cr-at-eol diff --check`. No se ejecutaron pruebas funcionales ni se inició PostgreSQL.

### Ronda 541 · Aceptar la raíz corta del portal

- Escribir `/portal` o `/portal/` llevaba a la página 404 aunque ambas son direcciones naturales de entrada. El servidor ahora redirige GET/HEAD a `/portal/index.html` con 308 y `Cache-Control: no-store`; los métodos de escritura siguen el control general 405.
- Verificación estática: `node --check server/index.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; inspeccioné que la redirección quede después del filtro de método y antes de la resolución de archivos. No se hizo petición HTTP activa.

### Ronda 542 · Reducir escrituras de actividad de sesión

- Cada petición autenticada escribía `sessions.last_seen`, incluso durante ráfagas de navegación. El servidor ahora actualiza la marca como máximo una vez cada 5 s; la lectura sigue comprobando en cada petición las ventanas de 30 min inactiva y 8 h máxima. La expiración por inactividad puede adelantarse hasta 5 s respecto de la última petición; esto reduce escrituras duplicadas sin alterar de forma perceptible la ventana.
- Actualicé NODE-POSTGRES.md. Verificación estática: `node --check server/index.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; comparé el filtro de actualización con la condición de vigencia consultada antes del update. No se probó con carga concurrente ni PostgreSQL activo.

### Ronda 543 · Rechazar cookies de sesión malformadas temprano

- Las rutas protegidas calculaban un hash y consultaban PostgreSQL incluso cuando no había cookie o el valor no podía ser un token válido. Ahora exigen antes del acceso a la base 64 caracteres hexadecimales, formato de los tokens de 32 bytes emitidos por el servidor; si hay una cookie inválida, se borra. La comparación de sesión existente contra el hash almacenado sigue siendo obligatoria.
- Actualicé NODE-POSTGRES.md. Verificación estática: `node --check server/index.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; inspeccioné el orden: solo después del formato se calcula digest y se hace SELECT. No se probó contra PostgreSQL ni con carga.

### Ronda 544 · Tolerar cookies de sesión duplicadas

- La validación temprana tomaba el primer `bhs_session`; una cookie residual malformada o un token aleatorio bien formado podía ocultar una sesión válida repetida y mantener el acceso bloqueado. El parser ahora recoge valores con formato válido, calcula sus hashes y los comprueba juntos en una consulta parametrizada ordenada por cookie; solo acepta una sesión aún activa del servidor. Si no hay candidatos se rechaza antes del pool; si no coincide ninguno, se limpia la cookie y se rechaza.
- Verificación estática: `node --check server/index.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; revisé ausencia, valores malformados, duplicados con token inválido bien formado y sesión válida como parte de la lista. No se probó con navegador ni PostgreSQL.

### Ronda 545 · Limpiar sesiones vencidas junto con intentos

- Las sesiones vencidas se borraban únicamente dentro de la transacción de un login exitoso. Moví ese borrado a la limpieza autenticadora de 60 segundos que ya ocurre en la ruta de login antes de validar la contraseña; ahora se ejecuta también con intentos fallidos. El login exitoso ya no repite el `DELETE` dentro de su transacción.
- Verificación estática: `node --check server/index.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; inspeccioné que el barrido corra antes del límite/verificación de credenciales y fuera de la condición de éxito. No se verificó PostgreSQL.

### Ronda 546 · Compartir limpieza y reintentar si falla

- La marca de intervalo se movía antes de que terminaran los `DELETE`; si una consulta fallaba, el siguiente intento podía omitir la limpieza durante 60 s. La rutina ahora comparte una sola promesa entre solicitudes concurrentes y marca la limpieza solo tras completar ambas consultas. Si PostgreSQL falla, el `finally` libera la promesa y el siguiente login puede reintentar.
- Verificación estática: `node --check server/index.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; revisé el flujo de éxito, rechazo y llamadas concurrentes de `cleanupExpiredAuthData`. No se simuló un fallo de PostgreSQL.

### Ronda 547 · Aislar la cookie de sesión de subdominios

- La cookie de producción usaba un nombre genérico que podría coexistir con una cookie del mismo nombre sembrada desde un subdominio. En producción ahora se emite y limpia como `__Host-bhs_session`; ese prefijo exige `Secure`, `Path=/` y ausencia de `Domain`, y el parser solo consume ese nombre. Desarrollo conserva `bhs_session` para HTTP local.
- Actualicé NODE-POSTGRES.md. Verificación estática: `node --check server/index.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; confirmé que emitir, leer y limpiar comparten el nombre y atributos requeridos en producción. No se verificó en navegador HTTPS real.

### Ronda 548 · Verificar compatibilidad del prefijo de cookie

- Revisé el alcance del cambio de cookie antes de checkpoint: desarrollo sigue usando `bhs_session`; la prueba de integración toma el nombre desde `Set-Cookie`, sin asumirlo en el código; no hay columna ni migración acoplada al nombre. Confirmé además que `portal/not-found.html` y sus dependencias están permitidas por el servidor.
- Resultado: no hace falta cambio de esquema ni abrir la lista de archivos. Verificación documental/estática; no corrí la prueba de integración ni desplegué HTTPS.

### Ronda 549 · Exigir protocolo HTTPS del proxy

- La cookie segura estaba alineada con `APP_ORIGIN=https`, pero el backend no verificaba el protocolo recibido del proxy. En producción ahora rechaza solicitudes sin `X-Forwarded-Proto: https`. Documenté que el proxy redirija HTTP antes de reenviar y sobrescriba `X-Forwarded-Proto` junto con `X-Real-IP`.
- Verificación estática: `node --check server/index.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; confirmé que la guardia aplica solo en producción, después de resolver la ruta y antes de procesar handlers. No se probó con un proxy HTTPS real.

### Ronda 550 · Checkpoint de mejoras 541–549

- Checkpoint solicitado cada diez rondas: publicar el trabajo acumulado 541–549 en `codex/checkpoint-490`; `main` permanece sin cambios.
- Antes de publicar: pasan `node --check server/index.js` y `git -c core.whitespace=cr-at-eol diff --check`. No se ejecutaron pruebas funcionales ni se inició PostgreSQL.

### Ronda 551 · Aclarar acceso y retención de auditoría

- Detecté que el runbook pedía revisar logs de acciones, pero el runtime tiene solo `INSERT` en `audit` y el portal no ofrece visor/exportación. No se debe resolver dando `SELECT`/`DELETE` al rol de la aplicación ni inventando un plazo legal. Documenté un proceso de operación separado, con retención aprobada, archivo/exportación y alertas de crecimiento, y lo añadí como puerta bloqueante de salida a producción.
- Verificación documental: confirmé grants append-only en `server/setup.js` y `NODE-POSTGRES.md`; `git -c core.whitespace=cr-at-eol diff --check` pasa. No se alteró el esquema ni se concedieron permisos.

### Ronda 552 · Barrer sesiones vencidas aunque no haya logins

- La limpieza de sesiones e intentos expirados estaba acoplada a solicitudes de login; con el sitio activo pero sin logins, las filas podían permanecer indefinidamente. Añadí un timer no bloqueante de 60 s que reutiliza la rutina single-flight, registra errores sin datos de usuario y se cancela en el cierre ordenado. El login aún puede ejecutarla antes del siguiente tick.
- Actualicé NODE-POSTGRES.md. Verificación estática: `node --check server/index.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; revisé `unref`, limpieza del timer al apagar y reintento tras fallo. No se ejecutó el servidor contra PostgreSQL.

### Ronda 553 · Esperar limpieza activa antes de cerrar PostgreSQL

- El timer está liberado con `unref` y se cancela en SIGINT/SIGTERM, pero una limpieza que ya estaba corriendo podía quedar fuera de las solicitudes HTTP; `server.close()` podía llamar `db.end()` antes de que terminara su segunda consulta. El callback de cierre ahora espera esa promesa, registra el fallo y establece error de salida si no termina, antes de cerrar el pool.
- Verificación estática: `node --check server/index.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; inspeccioné el orden de cancelar timer → cerrar HTTP → esperar limpieza → cerrar pool y el timeout de fuerza existente. No se simuló SIGTERM ni PostgreSQL.

### Ronda 554 · Reducir UPDATE de sesiones a last_seen

- El grant genérico concedía `UPDATE` en toda la tabla `sessions`, aunque el backend solo actualiza `last_seen`. `db:migrate` ahora revoca ese permiso amplio y otorga únicamente UPDATE de la columna necesaria; preflight y `/api/health` detectan permisos efectivos heredados sobre otras columnas o a nivel de tabla.
- Actualicé NODE-POSTGRES.md. Verificación estática: `node --check server/setup.js`, `node --check server/index.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; inspeccioné todas las escrituras a `sessions` y confirmé que solo `last_seen` usa UPDATE. No se conectó a PostgreSQL.

### Ronda 555 · Verificar compatibilidad de revocación de sesiones

- Reinspeccioné login, logout, cambio de contraseña y revocaciones por desactivación/cambio de asignación. Las operaciones restantes son `INSERT` o `DELETE`; ninguna requiere ampliar UPDATE fuera de `last_seen`. La comprobación dinámica también contempla columnas nuevas distintas de `last_seen`.
- Resultado: no se necesita otro permiso para los flujos actuales. Verificación estática/documental; no ejecuté pruebas de integración ni conecté PostgreSQL.

### Ronda 556 · Revisar deriva heredada y columnas futuras

- Confirmé que el preflight y `/api/health` revisan privilegios efectivos, incluida membresía de roles, permisos UPDATE de tabla completa y grants por columna distintos de `last_seen`; la consulta recorre también nuevas columnas no borradas. Las operaciones restantes de sesión usan INSERT/DELETE o SELECT necesario para validar token, CSRF y expiración.
- La firma `has_column_privilege` admite número de atributo `pg_attribute.attnum`, conforme a la [documentación oficial de PostgreSQL](https://www.postgresql.org/docs/current/functions-info.html). Verificación estática: `node --check server/setup.js`, `node --check server/index.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan. No se validó el SQL en un servidor PostgreSQL real.

### Ronda 557 · Alinear preflight y readiness de sesiones

- Comparé los dos predicados: setup y `/api/health` revisan el mismo permiso UPDATE de tabla, columnas distintas de `last_seen` y presencia de UPDATE en `last_seen`; solo cambia el sujeto entre el rol de runtime configurado y `current_user`. No encontré un caso donde migración pase y readiness falle por una regla diferente.
- Verificación estática: comparé las expresiones SQL, `node --check server/setup.js`, `node --check server/index.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan. No ejecuté el SQL contra PostgreSQL.

### Ronda 558 · Fallar readiness si falta permiso de last_seen

- `/api/health` solo aplicaba `session_privilege_drift` bajo producción; en desarrollo podía devolver 200 aunque las rutas protegidas fallaran al actualizar `last_seen`. Ahora devuelve 503 con un mensaje de configuración de sesión si hay UPDATE excesivo o falta el permiso mínimo, en cualquier entorno. Los demás chequeos de privilegios excesivos siguen limitados a producción.
- Verificación estática: `node --check server/index.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; revisé el orden de migración pendiente → drift mínimo de sesión → política de privilegios de producción. No se simuló la pérdida del grant.

### Ronda 559 · Ocultar causas internas del endpoint de salud

- `/api/health` revelaba si faltaba una migración o qué grupo de privilegios PostgreSQL fallaba. Ahora todos esos casos responden con el mismo `503` genérico y el identificador de solicitud; el servidor conserva solo una categoría interna en el log, con límite de un registro por minuto y tipo de falla.
- Actualicé `NODE-POSTGRES.md` para describir el contrato público y el registro local. Verificación estática: `node --check server/index.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan. No se conectó PostgreSQL ni se simuló una respuesta de deriva.

### Ronda 560 · Acotar solicitudes simultáneas del proceso Node

- El pool PostgreSQL expiraba una solicitud en espera a los 5 s, pero no definía un máximo de solicitudes HTTP simultáneas en proceso. Añadí `MAX_IN_FLIGHT_REQUESTS` (100 predeterminado, rango 25–1000); al llegar al límite responde `503` con `Retry-After: 1` antes de iniciar otra consulta y drena el cuerpo entrante. El handler decrementa el contador tanto si termina bien como si rechaza inesperadamente.
- Documenté el ajuste y añadí la variable a `.env.example`. Verificación estática: `node --check server/index.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; revisé las dos ramas de finalización del contador y que la saturación responda antes del handler. No realicé prueba de carga; el valor debe ajustarse con mediciones del VPS.

### Ronda 561 · Ajustar la protección de concurrencia al VPS inicial

- La revisión del valor por defecto de la ronda 560 mostró que 500 solicitudes activas podía ser demasiado alto para un VPS pequeño sin mediciones. Bajé el predeterminado a 100 y el máximo configurable a 1000; el servicio sigue rechazando con `503`/`Retry-After` antes de entrar al handler. Añadí nosniff, anti-frame y referrer policy también a esa respuesta rápida.
- Actualicé `.env.example` y `NODE-POSTGRES.md`. Verificación estática: `node --check server/index.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; confirmé que documentación, validación de entorno y respuesta de saturación usan los valores/cabeceras consistentes. No hice prueba de carga ni asigné un tamaño de VPS como supuesto.

### Ronda 562 · Espaciar reintentos de readiness no disponible

- Los fallos conocidos de `/api/health` respondían `503` sin indicar cuándo reintentar, así que un monitor podía consultar repetidamente durante una migración pendiente o deriva de permisos. Ahora esas respuestas incluyen `Retry-After: 5`, conservando mensaje genérico e identificador de solicitud.
- Actualicé la guía de salud. Verificación estática: `node --check server/index.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; confirmé que `fail` propaga `retryAfter` al header en el manejador común. No se probó un monitor externo.

### Ronda 563 · Cerrar conexiones rechazadas por saturación

- La ruta de sobrecarga leía y drenaba cuerpos HTTP rechazados aunque el servidor ya respondía `503`, permitiendo consumir ancho de banda y mantener conexiones abiertas mientras estaba lleno. Ahora devuelve `503` con `Connection: close`; no entra al handler normal, no consulta PostgreSQL y no drena el cuerpo. Mantiene las cabeceras de seguridad y `Retry-After`.
- Actualicé la guía operativa. Verificación estática: `node --check server/index.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; inspeccioné que la rama de saturación termina antes de `handleRequest`. No se realizó prueba de carga ni de socket HTTP real.

### Ronda 564 · Cortar pronto cuerpos de API excesivos

- El parser limitaba el buffer a 16 KiB, pero continuaba leyendo y descartando el resto de un cuerpo `chunked` de tamaño ilimitado hasta que terminara o venciera el timeout de 120 s. Ahora pausa la lectura al exceder el límite, responde `413` con `Connection: close` y evita reservar más memoria o ancho de banda de entrada para esa solicitud. Los tipos de contenido no admitidos también se rechazan cerrando la conexión.
- Actualicé NODE-POSTGRES.md. Verificación estática: `node --check server/index.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; inspeccioné limpieza de listeners en las rutas de fin, error y aborto. No se simuló transmisión chunked con un socket activo.

### Ronda 565 · Mantener cupo durante el envío de respuesta

- El límite de concurrencia liberaba un cupo cuando el handler ejecutaba `res.end`, antes de que la respuesta terminara de salir al socket. Clientes lentos podían acumular respuestas grandes fuera del límite. Ahora un cupo se libera solo cuando terminaron tanto el handler como el evento `finish` o `close` de la respuesta; el cierre temprano del cliente tampoco libera mientras quede trabajo del handler.
- Actualicé la documentación del pool/concurrencia. Verificación estática: `node --check server/index.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; inspeccioné liberación idempotente para ambos órdenes de finalización. No se midió comportamiento con clientes lentos ni carga real.

### Ronda 566 · Cerrar sockets HTTP inactivos

- `headersTimeout` y `requestTimeout` acotan la recepción inicial, pero el timeout de socket de Node queda desactivado por defecto; un socket que quedara inactivo después de entrar al handler podía permanecer abierto sin límite. Configuré 60 s y destrucción explícita del socket en el evento `timeout`; se mantienen los límites existentes de cabeceras, cuerpo y keep-alive.
- Actualicé NODE-POSTGRES.md. La [documentación oficial de Node HTTP](https://nodejs.org/api/http.html) distingue estos límites y advierte que, al usar el evento `timeout`, la aplicación debe manejarlo. Verificación estática: `node --check server/index.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; no se abrió una conexión deliberadamente inactiva para medir el cierre.

### Ronda 567 · Preparar contenedor Node para el VPS

- El repositorio solo tenía Compose para PostgreSQL local y no tenía una forma reproducible de ejecutar Node bajo el proxy del VPS. Añadí una imagen Node 24 LTS, usuario sin privilegios, filesystem solo lectura, capacidades descartadas, healthcheck y publicación del puerto host únicamente en loopback. `HOST` conserva `127.0.0.1` por defecto y acepta `0.0.0.0` solo cuando se solicita explícitamente para la red interna del contenedor.
- Añadí `.dockerignore`, plantilla de entorno no secreta y exclusión Git para el archivo real. Documenté migración con credencial temporal en contenedor efímero, PostgreSQL remoto con TLS y límites de lo que la plantilla no cubre. Contraste de versión: Node oficial marca v24 LTS ([ciclo de releases](https://nodejs.org/en/about/previous-releases)); el orden de precedencia para `docker compose run -e` y la forma de pasar variables se verificaron en la [documentación oficial de Docker Compose](https://docs.docker.com/compose/how-tos/environment-variables/set-environment-variables/). Pendiente validar el build/config con Docker Engine y desplegar/recuperar en VPS real.

### Ronda 568 · Excluir archivos de entorno de la imagen

- La primera versión del `.dockerignore` negaba la regla `.env.*` para volver a incluir `.env.example`, y copiaba `deploy/portal.env.example`; aunque son plantillas con valores ficticios, no se necesitan en runtime y podían confundir al operador o revelar valores de demo al distribuir la imagen. Eliminé esas excepciones y excluí todo `deploy/` del contexto Docker. Los ejemplos siguen versionados en el repositorio, fuera de la imagen.
- Verificación estática: `git diff --check` pasa; inspeccioné todas las reglas de entorno/contexto y confirmé que `deploy/portal.env` ya está además excluido por Git. No se construyó imagen porque Docker Engine no está disponible en el equipo.

### Ronda 569 · Instalar dependencias Docker sin root

- El primer Dockerfile ejecutaba `npm ci` como root durante la construcción; un lifecycle script de dependencia tendría privilegios innecesarios. La instalación de producción ahora se ejecuta con el usuario `node` y el directorio de trabajo es suyo. Las dependencias actuales del lockfile no requieren herramientas nativas; si una futura dependencia necesita permisos/build tools adicionales, habrá que revisarla explícitamente.
- Verificación estática: revisé el orden de ownership → `USER node` → `npm ci` y `git diff --check` pasa. No se construyó la imagen: el Docker Engine de este equipo sigue apagado.

### Ronda 570 · Añadir ejemplo de proxy HTTPS para VPS

- El contenedor ya queda accesible solo por el loopback del host, pero faltaba una configuración de referencia para el proxy que debe terminar TLS y sobrescribir `X-Real-IP`/`X-Forwarded-Proto`. Añadí un vhost de Nginx de ejemplo con redirección HTTP, TLS 1.2/1.3, límite de cuerpo/tiempos, proxy sin reintentar operaciones y límite moderado de ráfaga en login. Actualicé la guía de despliegue y añadí a la puerta comercial evidencia concreta de build, `nginx -t`, health público y migración real.
- La sintaxis y comportamiento de `limit_req_zone`/`limit_req` se contrastaron con la [documentación oficial de Nginx](https://nginx.org/en/docs/http/ngx_http_limit_req_module.html); HTTPS con la [guía oficial TLS de Nginx](https://nginx.org/en/docs/http/configuring_https_servers.html). Revisión manual estática; no se ejecutó `nginx -t`, no hay certificado/dominio ni VPS disponibles. Es plantilla: primero sustituir dominio/rutas de certificado y revisar el tratamiento de IP si existe CDN.

### Ronda 571 · Rechazar hosts no configurados en Nginx

- La plantilla inicial no definía un `default_server`: Nginx podía dirigir un Host desconocido al primer vhost, redirigirlo a `https://$host` o exponer el portal. Añadí catch-all HTTP y HTTPS que responden `444`; el portal solo responde en `portal.example.com`. La guía ahora advierte desactivar o integrar el sitio welcome para evitar conflictos de `default_server`.
- Contrasté el comportamiento con la [documentación oficial de selección de servidores virtuales de Nginx](https://nginx.org/en/docs/http/request_processing.html). Revisión estática de nombres, default_server y `return 444`; no se ejecutó `nginx -t` porque Nginx no está instalado en este equipo.

### Ronda 572 · Aplicar vhosts seguros también por IPv6

- La plantilla Nginx solo abría listeners IPv4. En un VPS con IPv6 habilitado, las solicitudes podían caer en otro vhost predeterminado y no recibir ni el cierre de Host desconocido ni la configuración TLS de BHS. Añadí listeners IPv6 para HTTP/HTTPS, para el catch-all y el dominio; fijé TLS 1.2/1.3 también en el catch-all HTTPS.
- Actualicé la fecha de revisión del checklist comercial al 6 de diciembre de 2026. Verificación estática: `git diff --check` pasa; comparé puertos y `default_server` IPv4/IPv6 en los cuatro bloques. No se ejecutó `nginx -t` ni se inspeccionó un VPS con IPv6.

### Ronda 573 · Rechazar URL PostgreSQL incompleta en producción

- `createDbPool` validaba esquema y TLS remoto, pero dejaba pasar URLs de producción sin usuario, contraseña o nombre de base; el error aparecía más tarde al conectarse y podía producir una configuración ambigua. Ahora ambas URLs usadas por app y migraciones fallan al inicio con un mensaje que solo indica el nombre de variable, sin exponer secretos.
- Actualicé la guía de despliegue. Verificación estática: `node --check server/db.js`, `node --check server/index.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; confirmé que la validación corre en `createDbPool` antes de crear el pool y solo en `NODE_ENV=production`. No se probó autenticación PostgreSQL real.

### Ronda 574 · Rechazar secreto de demo también en migraciones

- La API rechazaba la contraseña local `bhs_local_only` en producción, pero `db:migrate` importa el pool sin arrancar la API y no aplicaba esa protección al rol runtime ni al rol migrador. Moví el rechazo a `createDbPool`, compartido por ambos procesos; también rechaza un componente de contraseña con escape porcentual mal formado sin revelar su contenido.
- Eliminé la validación duplicada de `server/index.js` y precisé la guía. Verificación estática: `node --check server/db.js`, `node --check server/index.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; confirmé que la regla corre para ambas URLs y solo bajo producción. No se conectó a PostgreSQL.

### Ronda 575 · Impedir que el secreto migrador llegue al proceso HTTP

- La guía ordena no proporcionar `MIGRATION_DATABASE_URL` al servicio permanente, pero la API podía iniciarse si esa variable quedaba configurada por error. Ahora `server/index.js` en producción aborta antes de escuchar cuando detecta la URL migradora. `server/setup.js` sigue aceptándola para el comando puntual de migración.
- Actualicé la guía de roles. Verificación estática: `node --check server/index.js`, `node --check server/db.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan; revisé que el guard exista solo en API y no bloquee `db:migrate`. No se ejecutó proceso de producción con secretos reales.

### Ronda 576 · Revisar ciclo de vida de pools al fallar configuración

- Verifiqué que las nuevas validaciones de `createDbPool` ocurran antes de construir `pg.Pool`, y que los fallos posteriores de `server/setup.js` pasen por `finally`, que cierra el pool runtime y, si se creó, el pool de migración. El proceso HTTP solo crea el pool de `DATABASE_URL`; su guard de producción rechaza `MIGRATION_DATABASE_URL` antes de escuchar.
- Resultado: no encontré una ruta donde la validación nueva deje una conexión PostgreSQL abierta o cargue el rol migrador en el servicio HTTP. Verificación estática: `node --check server/db.js`, `server/index.js`, `server/setup.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan. No se ejecutó PostgreSQL ni un proceso de migración real.

### Ronda 530 · Checkpoint de backend y seguridad

- Publico el checkpoint acumulado de las rondas 521–529 en la rama `codex/checkpoint-490`; el siguiente checkpoint corresponde a la ronda 540. Se mantiene fuera de `main` mientras backend Node/VPS y despliegue estático Vercel sigan separados.
- Antes de publicar: pasan `node --check server/db.js`, `server/setup.js`, `server/index.js` y `git diff --check`. No se probó contra una base PostgreSQL real.

### Ronda 577 · Vincular encabezados de proxy a su origen

- El backend confiaba en `X-Forwarded-Proto` y `X-Real-IP` de cualquier conexión entrante. Si el puerto del contenedor/host se expusiera por error, un cliente podría falsificar ambos, evadir HTTPS o manipular el límite por IP. Ahora la producción acepta encabezados solo cuando el socket proviene de `TRUSTED_PROXY_ADDRESS`; se añadió la variable al ejemplo de entorno y la guía exige ajustarla a la topología real.
- La sonda de Compose usa `/internal/health`, que el backend solo admite si la conexión viene de loopback; el Nginx de ejemplo bloquea esa ruta explícitamente. Verificación estática: revisar los caminos públicos/internos del handler, `node --check server/index.js` y `git -c core.whitespace=cr-at-eol diff --check`. No se ejecutó contenedor ni se confirmó la IP origen de un VPS.

### Ronda 578 · Aceptar loopback IPv4 mapeado en la sonda interna

- En servidores Node con sockets dual-stack, una conexión local IPv4 puede aparecer como `::ffff:127.x.x.x`. La ruta interna de readiness reconocía solo `127.0.0.1` y `::1`, lo que podía marcar el contenedor como no saludable según cómo el sistema represente el socket. Ahora se reconoce loopback IPv4-mapeado sin aceptar redes remotas.
- Verificación estática: `node --check server/index.js`, revisión de la condición de acceso y `git -c core.whitespace=cr-at-eol diff --check` pasan. No se probó en Docker; la representación real del socket se confirmará al desplegar.

### Ronda 579 · Confirmar minimización de datos en auditoría

- Revisé todas las inserciones de auditoría y el esquema: se guardan el actor, una acción fija, el ID del registro cuando aplica y la fecha; no se copian nombres, calificaciones, contraseñas, entregas ni contenido libre del formulario. Los campos variables de cambio de usuario son una lista fija de nombres de columnas.
- No encontré exposición adicional en las escrituras revisadas. El control de retención y consulta operativa sigue pendiente de definir antes de producción; no inventé un plazo de conservación. Revisión estática de consultas y migración, sin datos reales.

### Ronda 580 · Reparar el visor administrativo de auditoría

- Detecté que `/api/audit` y el botón «Auditoría» consultaban directamente la tabla `audit`, pero el rol runtime solo tiene INSERT. El endpoint fallaba siempre con el esquema endurecido. Añadí la vista `audit_admin_view`, con campos mínimos de bitácora, y el setup concede SELECT únicamente sobre esa vista; la tabla base sigue sin lectura. El API conserva el control admin y readiness/setup verifican que la vista solo tenga permisos de lectura.
- Actualicé la documentación comercial y técnica. Verificación estática: `node --check server/index.js`, `server/setup.js`, `server/db.js` y `git diff --check` pasan; confirmé que `010_audit_admin_view.sql` queda después de la migración 009. No hay PostgreSQL aquí para aplicar la migración ni validar los grants en servidor.

### Ronda 581 · Limitar HSTS al host del portal

- La respuesta de producción enviaba `includeSubDomains` para un dominio que aún no existe ni se controla desde este repositorio. Si otros subdominios institucionales atendieran solo HTTP, esta política los bloquearía en navegadores tras la primera visita al portal. HSTS ahora se aplica solo al host donde se sirve el portal; se podrá ampliar cuando toda la zona haya sido verificada.
- Verificación estática: `node --check server/index.js` y `git diff --check` pasan; la cadena de respuesta contiene `max-age=31536000` sin `includeSubDomains`. No se probó en un dominio/VPS real.

### Ronda 582 · Revalidar administrador al leer auditoría

- La ruta de auditoría autorizaba usando el rol copiado en la sesión antes de consultar eventos. Ahora abre una transacción, vuelve a leer y bloquea la fila actual del actor con `lockActor`, confirma que siga activo y tenga rol admin, y luego consulta la vista proyectada antes de confirmar la lectura. Un cambio concurrente de rol o baja se serializa con esta lectura sensible.
- Verificación estática: `node --check server/index.js`, `server/setup.js` y `git diff --check` pasan; la autorización y lectura usan el mismo cliente/tx. No se ejecutó PostgreSQL.

### Ronda 583 · Revalidar la sesión de auditoría ante logout concurrente

- La ronda anterior serializaba cambios de rol/desactivación, pero no una revocación explícita de sesión por logout mientras una lectura ya autenticada llegaba al visor. Ahora la transacción de auditoría bloquea y comprueba también el registro de sesión vigente antes de consultar la vista; si el logout ya se confirmó, limpia la cookie y devuelve 401.
- Verificación estática: `node --check server/index.js` y `git diff --check` pasan; revisé el orden de bloqueo usuario → sesión frente a cambio de cuenta y logout. No se ejecutó una prueba concurrente en PostgreSQL.

### Ronda 584 · Hacer estable la identidad en el historial

- El visor mostraba el nombre actual de la cuenta, así que un cambio posterior de nombre podía reetiquetar visualmente acciones antiguas. La vista ya no une ni expone nombres: devuelve el ID inmutable de la cuenta autora, y la interfaz administrativa lo presenta como identificador de cuenta. Se reduce la información personal proyectada y se evita atribución ambigua por cambios de nombre.
- Verificación estática: `node --check server/index.js`, `node --check portal/live.js` y `git diff --check` pasan; los campos seleccionados en el API coinciden con `010_audit_admin_view.sql`. Sin base PostgreSQL para aplicar/consultar la vista.

### Ronda 585 · Exigir la IP real del proxy en producción

- El ejemplo permitía arrancar producción con `TRUSTED_PROXY_ADDRESS=127.0.0.1`, valor que puede no coincidir con el origen del Nginx del host al pasar por un bridge Docker; eso causa rechazo de tráfico legítimo o una configuración engañosamente lista. Ahora la variable es obligatoria y se rechaza al inicio si falta o no es IP válida. Se normalizan sockets IPv4-mapeados para comparar con IPv4 configurado. El ejemplo usa un placeholder que debe reemplazarse y la guía explica la diferencia del gateway.
- Verificación estática: `node --check server/index.js` y `git diff --check` pasan; revisé todos los usos del valor confiable en protocolo, health y login. No se inspeccionó el gateway de un VPS, que sigue siendo configuración del despliegue.

### Ronda 586 · Validar contrato y proyección de la vista de auditoría

- El healthcheck verificaba grants, pero no que el rol runtime pudiera proyectar los campos usados por `/api/audit`, ni que la vista no hubiera ganado columnas adicionales. Añadí una consulta sin lectura de filas que valida acceso a los cinco campos y comprobación de catálogo que exige exactamente `id bigint`, `action text`, `actor_id integer`, `record_id integer` y `created_at timestamptz`. La readiness falla cerrada ante deriva del contrato.
- Verificación estática: `node --check server/index.js`, `server/setup.js` y `git diff --check` pasan; los nombres/tipos coinciden con migración 010 y consulta del endpoint. No hay PostgreSQL disponible para ejecutar la consulta contra servidor.

### Ronda 587 · Validar loopback por versión de IP

- La sonda interna reconocía `127.0.0.1`, `::1` y IPv4-mapeada, pero no otras direcciones válidas de loopback IPv4 (rango `127/8`). Reemplacé el patrón permisivo por `isIP` y comprobación de la red loopback después de normalizar IPv4-mapeada; entradas con forma IPv4 inválida no se aceptan.
- Verificación estática: `node --check server/index.js` y `git diff --check` pasan; el acceso de `/internal/health` sigue dependiendo de IP loopback únicamente. No se ejecutó en un contenedor.

### Ronda 588 · Cerrar correctamente la migración 010

- La última edición de la proyección eliminó la unión a `users`, pero dejó la sentencia `CREATE VIEW` sin terminador. Aunque el driver PostgreSQL puede aceptar sentencias sin punto y coma, agregué el terminador para que el archivo SQL sea autocontenido y herramientas de migración/verificación lo interpreten sin ambigüedad.
- Verificación estática: confirmada la terminación `;`, `node --check server/index.js` y `git diff --check` pasan. El motor PostgreSQL no está disponible para ejecutar la migración.

### Ronda 589 · Revisar contrato de auditoría de extremo a extremo

- Hice un cruce estático entre la migración 010, los grants y sus verificaciones en setup/readiness, la consulta transaccional admin del endpoint y los campos usados por la interfaz. Los cinco campos/tipos coinciden; la tabla base conserva solo anexado para runtime; la lectura administrativa vuelve a validar actor y sesión en la misma transacción. No apareció otra divergencia que requiera cambio de código.
- Verificación: `node --check server/index.js`, `server/setup.js`, `portal/live.js` y `git diff --check` pasan. Aún no se puede demostrar ejecución/grants reales sin PostgreSQL; esta limitación sigue bloqueando la puerta de despliegue, no el checkpoint de código.

### Ronda 590 · Rechazar una vista de auditoría inválida al migrar

- Antes, `db:migrate` concedía permisos y confirmaba la transacción sin comprobar la forma final de `audit_admin_view`; solo la readiness detectaba después una proyección incorrecta. Ahora setup verifica dentro de la misma transacción que existan exactamente cinco columnas con los tipos esperados y cancela la migración antes de `COMMIT` si el contrato no coincide. Readiness mantiene una verificación independiente en tiempo de ejecución.
- Actualicé la guía de PostgreSQL. Verificación estática: `node --check server/setup.js`, `server/index.js` y `git diff --check` pasan; no hay PostgreSQL local para ejecutar esa comprobación ni la migración.

### Ronda 591 · Crear el primer administrador de producción

- Al deshabilitar seed demo en producción, la base podía quedar sin ningún admin: `/api/users` requiere un admin para crear cuentas. Añadí `server/bootstrap-admin.js` y `npm run db:bootstrap-admin`. Exige `NODE_ENV=production`, rol de migración temporal distinto al runtime y validado como no privilegiado/dueño de `public`, más variables temporales para nombre/correo/contraseña, esquema migrado con checksum SHA-256 coincidente para cada migración de esta versión y tablas de aplicación vacías; toma advisory lock, crea un único usuario admin y evento de auditoría en una transacción. Rechaza toda base que ya tenga usuarios o datos, así no funciona como mecanismo posterior de escalación.
- Actualicé el runbook de VPS y la puerta comercial. Verificación estática: revisar restricciones, SQL y modo de ejecución; `node --check server/bootstrap-admin.js`, `server/index.js`, `server/setup.js`, `git diff --check` pasan. No se probó con PostgreSQL.

### Ronda 592 · Endurecer el destino y la condición de base vacía del bootstrap

- La primera implementación comparaba URL con una lógica propia y enumeraba solo las tablas existentes conocidas. Ahora `setup.js` y el bootstrap comparten el mismo normalizador de host/puerto/base; bootstrap exige usuarios explícitos distintos para las dos URL. Antes de crear el admin consulta el catálogo de PostgreSQL y comprueba todas las tablas/particiones persistentes del esquema `public`, así una tabla futura con datos también detiene el proceso. Los nombres proceden del catálogo, no de entrada del usuario, y el alta/auditoría siguen en una transacción.
- Verificación estática: `node --check server/database-target.js`, `server/bootstrap-admin.js`, `server/setup.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan. No se pudo ejecutar el catálogo ni el flujo contra PostgreSQL real; confirmar SQL, permisos del rol de migración y bootstrap en una base desechable antes de producción.

### Ronda 593 · Serializar bootstrap con migraciones y escrituras

- Bootstrap valida ahora que el rol temporal permita login y `CONNECT`, sea dueño de `public` y no sea privilegiado ni miembro de un rol privilegiado. Comparte el mismo bloqueo advisory de transacción que `db:migrate`, bloquea en orden las tablas persistentes de `public` y solo entonces confirma que están vacías; así las inserciones de la app no se intercalan entre revisión y alta. La contraseña se valida, se elimina del entorno antes de abrir conexión y solo se persiste como hash.
- Verificación estática: `node --check server/bootstrap-admin.js`, `server/database-target.js`, `server/setup.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan. No se ejecutó PostgreSQL; verificar específicamente bloqueo de tablas/particiones, roles y dos procesos concurrentes con una base desechable antes de VPS.

### Ronda 594 · Corregir el entorno del contenedor de bootstrap

- El runbook pasaba la URL de migración pero no `DATABASE_URL` como variable Compose explícita. `env_file` carga las variables dentro del contenedor de servicio, pero `docker compose run -e NAME` requiere que el valor venga del entorno Compose anfitrión; ahora el runbook pide exportar ambas URL temporalmente y pasar `-e DATABASE_URL -e MIGRATION_DATABASE_URL` tanto a migración como a bootstrap. La URL runtime se entrega también a bootstrap solo para comprobar que el destino coincide y que los roles difieren; el secreto de migración nunca se incorpora al servicio persistente.
- Los nombres de las tablas que se bloquean ahora se califican y escapan desde el catálogo (`public.tabla`) para evitar ambigüedad de `search_path`. Verificación estática: revisar comandos Compose y `node --check server/bootstrap-admin.js`, `server/setup.js`, `server/database-target.js`, más `git diff --check`. No se ejecutó Docker ni PostgreSQL.

### Ronda 595 · Rechazar historiales de migración adelantados o incompletos

- Bootstrap comprobaba que cada migración del checkout apareciera con checksum correcto, pero aceptaba nombres adicionales de una versión posterior. Ahora exige que el conjunto completo del ledger coincida en tamaño y nombres con los archivos SQL presentes antes de validar SHA-256. No debe inicializar un administrador usando un servidor con esquema más nuevo o historial desconocido.
- Verificación estática: `node --check server/bootstrap-admin.js`, `server/setup.js`, `server/database-target.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan. Falta probar ledger faltante, sobrante y checksum alterado contra PostgreSQL de prueba.

### Ronda 596 · Impedir seed sintético en bases remotas

- El seed demo solo se detenía con `NODE_ENV=production`; una configuración accidental como `development` podía cargar cuentas/datos sintéticos en PostgreSQL remoto. Ahora `db:seed` también exige destino loopback (localhost, rango IPv4 127/8 o ::1), usando el mismo helper de detección que aplica TLS en `db.js`. El mensaje final dejó de enumerar correos de las cuentas demo; la documentación aclara que seed es solo local.
- Verificación estática: `node --check server/database-target.js`, `server/db.js`, `server/setup.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan. No se probó intento de seed remoto ni creación local contra PostgreSQL.

### Ronda 597 · Alinear seed y bootstrap al verificar tablas vacías

- La revisión dinámica del bootstrap incluía `schema_migrations`, que siempre contiene filas tras aplicar el esquema: el primer administrador habría sido rechazado en toda instalación migrada. Excluí el ledger técnico del conteo de datos de aplicación. El seed demo también usaba un lock separado y una lista fija de tablas; ahora comparte el lock con migraciones/bootstrap, compara el ledger completo y sus checksums y bloquea/verifica todas las tablas persistentes de `public` salvo el ledger antes de sembrar.
- Verificación estática: `node --check server/setup.js`, `server/bootstrap-admin.js`, `server/database-target.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan. No hay PostgreSQL para comprobar alta/seed real ni concurrencia; validar ambas rutas en una base desechable.

### Ronda 598 · Unificar descubrimiento y checksum de migraciones

- Setup, seed y bootstrap repetían su propio filtro/orden de archivos y normalización SHA-256. Extraje esas reglas a `server/migration-files.js`; ahora los tres procesos comparten exactamente la enumeración, el orden y el checksum, y cualquier archivo `.sql` cuyo nombre no cumpla el formato numerado detiene el procedimiento en vez de ignorarse silenciosamente. Documenté el contrato para migraciones futuras.
- Verificación estática: `node --check server/migration-files.js`, `server/setup.js`, `server/bootstrap-admin.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan. No se probó aplicación/rechazo de migraciones contra PostgreSQL.

### Ronda 599 · Bloquear migración hacia atrás sobre ledger desconocido

- A diferencia del bootstrap, `db:migrate` no rechazaba nombres extra en `schema_migrations`; un despliegue accidental de código antiguo podía ignorar cambios posteriores. Ahora compara los nombres ya registrados con la lista de migraciones de esta versión antes de ejecutar SQL y falla ante cualquier migración desconocida. Las migraciones faltantes de la versión actual siguen aplicándose normalmente.
- Verificación estática: `node --check server/setup.js`, `server/migration-files.js`, `server/bootstrap-admin.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan. No se conectó PostgreSQL para simular downgrade o migraciones faltantes.

### Ronda 600 · Hacer que la validación de URL refleje el driver PostgreSQL

- Inspeccioné el parser instalado `pg-connection-string`: para URLs `postgres://`, el nombre de base sale de la ruta `/nombre`; un parámetro query `database=...` se sobrescribe y no identifica el destino real. `createDbPool` lo aceptaba como suficiente para producción y `databaseTarget` lo usaba al comparar runtime/migración. Ahora solo acepta el segmento de ruta como nombre explícito y el normalizador comparte esa interpretación, evitando que el chequeo de destino y la conexión apunten a bases distintas.
- Verificación basada en la implementación local de `pg-connection-string`, `node --check server/db.js`, `server/database-target.js`, `server/setup.js`, `server/bootstrap-admin.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan. No se abrió una conexión PostgreSQL.

### Ronda 601 · Rechazar prefijos duplicados de migración

- El descubridor compartido ordenaba migraciones con el mismo prefijo por nombre, dejando que dos archivos pretendieran ser la misma versión y dependieran de un orden alfabético accidental. Ahora exige prefijos numéricos únicos y seguros, y rechaza entradas/directorios `.sql` que no sean archivos válidos antes de operar. Actualicé el contrato del runbook.
- Verificación estática: `node --check server/migration-files.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan. No se alteró el conjunto actual (001–010); no se probó contra PostgreSQL.

### Ronda 602 · Limitar el tamaño de cada acción de auditoría

- La API registra etiquetas generadas por servidor, pero la columna `audit.action` aceptaba texto sin límite desde cualquier futuro flujo de escritura. Añadí migración `011_audit_action_size.sql` con límite de 1–512 bytes; la validación de la restricción revisa también filas previas y cancela la migración si hay datos fuera del contrato. Mantiene la bitácora como evento compacto, no como almacenamiento de contenido.
- Verificación estática: el límite supera ampliamente las acciones actuales de `/api` y bootstrap revisadas; la migración usa el prefijo único siguiente. La restricción se agrega `NOT VALID` y la validación histórica es un paso posterior. `git -c core.whitespace=cr-at-eol diff --check` pasa. No se ejecutó SQL en PostgreSQL ni se midió el tamaño histórico real.

### Ronda 603 · Preservar precisión y acceso por índice en el cursor de auditoría

- El visor convertía el cursor `bigserial` a `Number`, aunque PostgreSQL admite IDs por encima del entero seguro de JavaScript. Ahora conserva el cursor como cadena decimal, valida el máximo de `bigint` y pasa ese valor directamente al driver. La consulta de página inicial va separada de la consulta con `id < cursor`, para mantener un predicado simple que pueda usar el índice de la clave primaria; no se añade índice redundante.
- Verificación estática: `node --check server/index.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan. No se consultó un PostgreSQL con IDs grandes ni se midió el plan de ejecución.

### Ronda 604 · Documentar preflight no destructivo de auditoría

- La migración 011 agrega la restricción primero `NOT VALID`; la validación previa de datos corre después del commit en transacción aparte. Añadí al runbook una consulta previa que devuelve solo ID y tamaño de la acción, nunca su contenido, para localizar incompatibilidades sin modificar la bitácora. Si falla o excede cinco minutos, nuevas escrituras ya respetan el límite, readiness sigue cerrado y `db:migrate` puede reintentarse. No se recorta ni borra evidencia automáticamente.
- Verificación estática: revisé la consulta de preflight contra el predicado SQL y el flujo de commit/validación/readiness. `node --check server/setup.js`, `server/index.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan. No se midió el lock en PostgreSQL.

### Ronda 605 · Evitar lock fuerte durante validación histórica de auditoría

- `011_audit_action_size.sql` añadía y validaba el CHECK dentro de una única transacción de migraciones; el lock fuerte de `ALTER TABLE ADD CONSTRAINT` podía quedar retenido durante el escaneo completo. La migración ahora agrega solo `NOT VALID`; tras confirmar y liberar ese lock, `db:migrate` valida en una transacción aparte, bajo advisory lock, con timeout de cinco minutos. PostgreSQL usa el lock de `VALIDATE CONSTRAINT`, compatible con escrituras normales. Si la validación falla o vence, las nuevas filas ya cumplen el CHECK, la constraint histórica queda pendiente y readiness devuelve 503 hasta reintentar la migración. Readiness comprueba `pg_constraint.convalidated`; también usa el descubridor compartido, que rechaza nombres ambiguos.
- Verificación estática: `node --check server/setup.js`, `server/index.js`, `server/migration-files.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan. No hay PostgreSQL para medir locks, validar una tabla grande ni simular timeout/reintento.

### Ronda 606 · Rechazar ledger adelantado también en readiness

- Setup ya fallaba si el ledger contenía nombres de migración que el checkout no reconoce, pero readiness solo detectaba migraciones faltantes. En un rollback de aplicación la API podía anunciarse lista aunque la base estuviera adelantada. Ahora health trata como pendiente cualquier diferencia entre los nombres esperados y registrados (faltantes o sobrantes), igual que setup; continúa compartiendo la lista validada de `migration-files.js`.
- Verificación estática: comparé ambas direcciones de conjunto en readiness y setup; `node --check server/index.js` y `git -c core.whitespace=cr-at-eol diff --check` pasan. No se consultó un ledger PostgreSQL real.

### Ronda 607 · Bloquear bootstrap si auditoría sigue sin validar

- La migración 011 queda registrada al confirmar el CHECK como `NOT VALID`; si el escaneo histórico falla o vence, readiness devuelve 503, pero bootstrap solo comprobaba ledger/checksum y podía crear el primer admin en ese estado. Ahora consulta `pg_constraint.convalidated` antes de revisar tablas vacías y rechaza la inicialización hasta corregir/reintentar `db:migrate`. El runbook deja claro que el comando de migración debe terminar con éxito.
- Verificación estática: `node --check server/bootstrap-admin.js` y revisión de consulta/runbook; falta simular restricción ausente, no validada y validada contra PostgreSQL desechable.

### Ronda 608 · Validar la definición de la restricción de auditoría en readiness

- Readiness comprobaba el nombre, tabla y estado `convalidated` de `audit_action_size`, pero un CHECK alterado manualmente con la misma identidad podía aprobar. Ahora exige exactamente una constraint con el nombre esperado, tipo CHECK, validada y con `pg_get_expr` igual a la expresión normalizada del límite 1–512 bytes de la migración. Se mantiene 503 ante ausencia o deriva; la forma evita depender del envoltorio `CHECK (...)` de `pg_get_constraintdef`.
- Verificación estática: `node --check server/index.js` y diff whitespace; falta confirmar la salida normalizada de `pg_get_expr` en las versiones soportadas y probar drift en PostgreSQL desechable.

### Ronda 610 · Alinear el contrato de auditoría en bootstrap

- Bootstrap rechazaba una constraint ausente o no validada, pero no detectaba una definición incorrecta bajo el nombre `audit_action_size`; readiness sí lo hacía. Ahora bootstrap requiere exactamente una constraint CHECK validada con la misma expresión que la migración 011 y readiness, antes de crear el primer admin. Esto alinea el control previo al alta con el control que mantiene el servicio disponible.
- Verificación estática: `node --check server/bootstrap-admin.js` y `git diff --check`; falta verificar `pg_get_expr` en PostgreSQL soportado y ejercitar constraint correcta/incorrecta en una base desechable.

### Ronda 611 · Comprobar checksums de migración también en readiness

- Readiness comparaba solo nombres de migración, aunque `db:migrate` y bootstrap rechazan cambios en el checksum de archivos ya aplicados. Ahora el proceso calcula SHA-256 de las migraciones al iniciar y readiness exige que el ledger coincida en nombre y checksum, incluyendo rechazar filas antiguas sin checksum, extras o diferencias. El endpoint deja de marcar listo un despliegue cuya base no corresponde al código.
- Verificación estática: `node --check server/index.js` y diff whitespace; no se ejecutó PostgreSQL para simular ledger correcto, incompleto, adelantado o checksum alterado.

### Ronda 612 · Revisar aislamiento de perfiles en rutas API

- Revisé rutas de lectura de estudiantes, calificaciones, asistencia, tareas, comunicados, entregas, pagos y administración de asignaciones. Las lecturas de registros académicos aplican filtro por `student_access`; las lecturas de notas/asistencia por ID verifican el estudiante solicitado; las mutaciones de asignación/registro y entrega revalidan actor y acceso bajo transacción/bloqueo. Pagos rechaza roles académicos y tesorería no entra a módulos académicos. No encontré en esta revisión estática una omisión concreta que justifique cambiar los permisos.
- Evidencia limitada: inspección de `server/index.js`, `server/security.js` y claves foráneas/índices de `server/migrations/001.sql` y `008_submission_task_integrity.sql`. Falta verificar aislamiento y carreras concurrentes con cuentas de roles distintos en PostgreSQL desechable; no se ejecutaron pruebas.

### Ronda 613 · Documentar el timeout de espera del pool PostgreSQL

- Revisé la relación de concurrencia HTTP, pool y healthcheck. En la versión instalada `pg-pool` 8.23.1, `connectionTimeoutMillis=5000` también vence solicitudes esperando un cliente mientras el pool está lleno, no solo intentos de abrir conexión. La guía ahora lo explica junto a los límites existentes para poder diagnosticar correctamente la saturación del VPS; no cambié topes sin mediciones de carga.
- Verificación: inspección de `node_modules/pg-pool/index.js` (ramas de `connect`/cola y timeout), `node --check server/db.js` y diff whitespace; no se hizo benchmark ni prueba de carga.

### Ronda 614 · Revisar privilegios y exposición de red del contenedor

- Inspeccioné `Dockerfile` y `compose.portal.yaml`: Node ya corre con `USER node`; el contenedor usa filesystem de solo lectura, elimina capacidades, activa `no-new-privileges`, tiene `/tmp` temporal y publica 3000 solo en `127.0.0.1` del host para el proxy. No encontré una omisión que justifique duplicar directivas ni cambiar topología sin datos del VPS.
- Verificación estática de archivos de despliegue; pendiente confirmar UID efectivo, bind real de puerto, IP remota que observa Node y operación de Nginx tras instalarlo en el VPS. No se ejecutó Docker ni se modificó la topología.

### Ronda 615 · Contrastar validadores de notas y fechas con PostgreSQL

- Comparé `details()` en `server/validation.js` con las restricciones de notas/metadatos y fechas en migraciones 004–006. Node normaliza valores numéricos antes de persistirlos; ambos lados limitan notas a 0–5 con un decimal y periodos 1–4. Asistencia, vencimiento de tareas y pagos tienen validación de fecha real en Node y revisión de días/mes/año bisiesto en PostgreSQL. No detecté una divergencia que justifique una nueva migración.
- Evidencia estática: lectura de validadores y SQL; no se ejecutó PostgreSQL para confirmar casos límite ni datos históricos. No se hicieron pruebas automatizadas.

### Ronda 616 · Revisar monto y semántica del módulo de pagos

- Contrasté `academic-fields.js`, `validation.js`, el permiso `visible()` y CHECK de pagos. El formulario y API coinciden en entero COP de 1 a 1.000.000.000; la tabla/consulta niega acceso a docentes y estudiantes, mientras tesorería/admin/coordinación conservan el flujo previsto. La UI avisa que “Pagado” es estado manual y no confirma una transacción. El módulo sigue siendo un registro administrativo: no es contabilidad, conciliación ni recaudo electrónico.
- Verificación estática de controles de formulario, validación, query de permisos y migración 005; no se conectó PostgreSQL ni se probó con roles. No hubo cambio funcional porque no apareció discrepancia concreta.

### Ronda 617 · Revisar paginación de pagos

- Contrasté el cursor por ID en `server/index.js` con la navegación de `portal/live.js`. El servidor lee hasta 201 filas para distinguir `hasMore`, responde 200 más el ID de la última fila visible; el cliente valida consistencia de `items`, `hasMore` y `nextBefore`, y mantiene cursores al avanzar/retroceder. El ID `serial` de PostgreSQL cabe en el entero validado por cliente y servidor. El estado sin filas conserva el control para volver a la página anterior.
- Revisión estática; falta validar con páginas concurrentemente insertadas/eliminadas contra una base real. No apareció discrepancia funcional y no cambié el contrato API.

### Ronda 618 · Minimizar datos personales visibles para tesorería

- La lista compartida de `/api/students` devolvía grado y sede a tesorería, aunque el módulo financiero solo necesita identificar al estudiante para vincular el pago. Ahora ese rol recibe únicamente ID/nombre; los roles de gestión conservan los campos necesarios para asignaciones y perfiles. El selector acepta respuesta sin grado.
- Verificación estática: `node --check server/index.js`, `node --check portal/live.js`, `git diff --check` y revisión de consumos de `grade`/`site`; no se probó la API con PostgreSQL/roles.

### Ronda 620 · Revisar rutas alternativas del rol financiero

- Seguí las rutas `/api/records`, `/api/dashboard/tasks`, entrega/lectura de comunicados, `/api/students`, asignaciones y pagos. `canWrite` limita tesorería a `pagos`; las rutas académicas la rechazan y los writes vuelven a comprobar el rol actual bajo `lockActor`/transacción. Las lecturas de pagos bloquean docentes/estudiantes y el query mantiene filtro por estudiante para acudientes. No encontré bypass por una ruta alternativa.
- Evidencia: inspección estática de `server/index.js` y `server/security.js`. No se probaron peticiones con sesiones por rol ni cambios de permisos concurrentes contra PostgreSQL.

### Ronda 621 · Revisar traversal y exposición de archivos estáticos

- Inspeccioné el flujo de rutas de archivos en `server/index.js`: decodifica el pathname una vez, exige una forma/extensión de lista permitida, rechaza `..`, calcula ruta dentro del root y compara `realpath` con la ruta candidata antes de leer. No encontré traversal bajo el modelo de despliegue actual; el contenedor también es de solo lectura. No relajé ni dupliqué una lista que ya restringe recursos.
- Evidencia estática; falta fuzzing HTTP con variantes de encoding y validar el mismo flujo en el sistema de archivos/topología real de producción. No se ejecutaron pruebas automatizadas.

### Ronda 622 · Revocar privilegios PostgreSQL expuestos a PUBLIC

- Los chequeos anteriores validaban permisos efectivos del rol runtime, pero una capacidad CRUD permitida al runtime podía provenir de un grant a `PUBLIC`, abriendo la misma acción a otros roles del servidor con acceso al esquema. El setup ahora revoca privilegios de `PUBLIC` en tablas, secuencias y funciones existentes en `public`, revoca los privilegios predeterminados para objetos futuros del rol de migración y rechaza funciones de `public` no poseídas por el rol de migración o ejecutables por runtime. Readiness detecta grants públicos efectivos en ACL de relaciones, secuencias y funciones, ejecución de funciones y propiedad de funciones, y mantiene 503 si reaparecen. El runbook aclara que el esquema `public` debe reservarse para la aplicación.
- Verificación estática: `node --check server/setup.js`, `node --check server/index.js` y `git diff --check`; falta probar `aclexplode`/`acldefault`, ACL heredadas, migración/reintento y creación de objetos en las versiones de PostgreSQL soportadas.

### Ronda 623 · Revocar defaults globales, no solo por esquema

- Contrasté el guard con la documentación oficial de `ALTER DEFAULT PRIVILEGES`: los ACL por esquema se suman a los globales, y una revocación por esquema no puede neutralizar un grant global; además las funciones reciben `EXECUTE` para `PUBLIC` por defecto. Cambié las tres revocaciones de defaults a globales para el rol de migración (tablas, secuencias y funciones) y aclaré que ese rol debe reservarse para esta app, pues el cambio cubre objetos que cree en cualquier esquema. Se mantienen las revocaciones de ACL para objetos existentes en `public` y el chequeo de readiness.
- Evidencia: documentación oficial PostgreSQL sobre [ALTER DEFAULT PRIVILEGES](https://www.postgresql.org/docs/current/sql-alterdefaultprivileges.html), líneas de reglas global/per-schema y ejemplo de revoke global. `node --check server/setup.js`, `node --check server/index.js` y diff whitespace pasan; falta validar el resultado en una base PostgreSQL limpia y una con ACLs heredadas.

### Ronda 624 · Detectar grants públicos por columna

- La revocación de todos los privilegios sobre tablas existentes también elimina los grants de columna correspondientes, según la referencia oficial de `REVOKE`. Readiness no consultaba `pg_attribute.attacl`, así que un grant público posterior limitado a una columna podía pasar inadvertido. Añadí esa ACL a `public_object_privilege_drift`; si se reintroduce, `/ready` queda en 503.
- Evidencia: [REVOKE en PostgreSQL](https://www.postgresql.org/docs/current/sql-revoke.html) confirma el comportamiento de la revocación a nivel tabla y la sintaxis separada para columnas. La verificación estática se registra en la ronda 625; aún no se ha ejecutado contra PostgreSQL.

### Ronda 625 · Cerrar verificación estática del guard de ACL

- Revisé que el readiness inspeccione sólo atributos de columnas activas (`attnum > 0`, `NOT attisdropped`) de tablas, particiones, vistas y vistas materializadas dentro de `public`. Una ACL nula no produce grants al expandirse. Actualicé `NODE-POSTGRES.md` para documentar que la guardia cubre también columnas.
- `node --check server/index.js`, `node --check server/setup.js` y `git diff --check` pasan. `psql` no está instalado; por tanto la consulta SQL y la migración siguen sin ejecución real en PostgreSQL. No ejecuté pruebas automatizadas.

### Ronda 626 · Evitar falso positivo por propiedad de funciones

- La verificación de ejecución efectiva en funciones públicas también veía el `EXECUTE` implícito del dueño como si fuera un grant. Ahora esa rama excluye al dueño y a los miembros de su rol; los grants directos o heredados desde otros roles siguen bloqueando readiness, y las ACL explícitas de `PUBLIC` continúan detectándose aparte. Esto evita degradar una base local donde runtime y dueño coinciden sin debilitar el control en producción, que exige roles separados y prohíbe propiedad al runtime.
- Verificación estática: `node --check server/index.js`, `node --check server/setup.js` y `git diff --check` pasan. `psql` no está instalado, así que la semántica de `pg_has_role` y la consulta completa siguen sin validación en una instancia PostgreSQL real. No ejecuté pruebas automatizadas.

### Ronda 627 · Revisar atomicidad y recuperación de migraciones

- Seguí el ciclo de `server/setup.js` y `migration-files.js`: toma advisory lock transaccional, aplica cada migración y escribe su checksum dentro de la misma transacción; un error revierte los cambios y el ledger. La validación de la restricción de auditoría se separa deliberadamente en otra transacción acotada a cinco minutos; si falla, el archivo ya queda en el ledger y el siguiente `db:migrate` vuelve a intentar la validación pendiente. No encontré una ventana de historial marcado como aplicado con su SQL revertido.
- Revisión estática de `server/setup.js`, `server/migration-files.js` y migración 011; no se conectó a PostgreSQL ni se simularon interrupciones.

### Ronda 628 · Evitar datos sensibles en errores operativos

- `db:migrate` y `db:bootstrap-admin` imprimían `error.message` íntegro ante fallos de PostgreSQL/infraestructura; PostgreSQL puede adjuntar detalles con valores de filas. Añadí un formateador común que conserva códigos de error seguros y reemplaza mensajes con código por una instrucción para consultar el registro protegido. Los errores de configuración/validación propios, que no incluyen códigos externos, mantienen su mensaje útil.
- `node --check server/safe-error.js`, `server/setup.js` y `server/bootstrap-admin.js`, más `git diff --check`, pasan. No ejecuté pruebas ni comandos contra la base.

### Ronda 629 · Revisar expiración y revocación de sesiones

- Seguí el flujo de `/api`: cada solicitud autentica el hash de cookie contra una sesión no vencida, con actividad reciente, y una cuenta activa; cookies inválidas se limpian. Logout elimina la sesión actual. Cambio de contraseña revoca todas las sesiones de la cuenta, y cambios administrativos de rol, estado, correo o contraseña también las revocan. Las escrituras de módulos/usuarios revalidan el actor dentro de una transacción antes de modificar datos. No vi una ruta que conserve acceso en solicitudes nuevas después de revocar una sesión.
- Revisión estática de `server/index.js`; no se probaron concurrencia ni revocación HTTP real contra PostgreSQL. `node --check server/index.js`, `server/setup.js`, `server/bootstrap-admin.js`, `server/safe-error.js` y `git diff --check` pasan.

### Ronda 630 · Revisar caché y encabezados HTTP del API

- Inspeccioné la política de respuesta: todas las rutas `/api/` y `/portal/` reciben `Cache-Control: private, no-store`; las páginas de acceso/error y respuestas de sobrecarga también deshabilitan caché. Las respuestas JSON mantienen `Content-Type` explícito y `nosniff`; los estáticos públicos usan caché breve de cinco minutos y los recursos del portal permanecen privados. No detecté una respuesta autenticada que herede caché pública.
- Revisión estática de `server/index.js`; falta inspección de respuestas HTTP en navegador/proxy de producción. No ejecuté pruebas automatizadas.

### Ronda 631 · Revisar saturación y desconexión del pool

- Revisé `server/db.js` junto con los límites HTTP y la guía de despliegue: cada proceso limita conexiones a 1–50 (10 por defecto), el pool espera hasta 5 s por conexión/cupo y libera conexiones ociosas con el comportamiento predeterminado de `pg`. Consultas, locks y transacciones inactivas tienen límites; el tope de solicitudes HTTP rechaza nuevas peticiones con 503 antes de cargar más trabajo a PostgreSQL. Errores de clientes inactivos no revelan la URL ni credenciales. No agregué reintentos automáticos porque repetir escrituras tras un corte puede duplicar operaciones.
- Revisión estática de configuración y documentación; falta observar failover, reconexión y presión real con límites del VPS/base contratada. No ejecuté pruebas de carga.

### Ronda 632 · Revisar superficie del contenedor de producción

- Contraste `compose.portal.yaml`, `Dockerfile`, `.dockerignore` y el runbook: el servicio corre como `node`, con filesystem de solo lectura, capacidades descartadas y `no-new-privileges`; expone el puerto solo en loopback del host y no recibe `MIGRATION_DATABASE_URL`. `.dockerignore` excluye `.env*`, despliegue y respaldos del build context. El healthcheck usa Node 24 y solo la ruta interna de loopback.
- No se ve una fuga evidente de secretos ni una exposición directa del puerto. La plantilla aún trae valores de ejemplo para host/base/proxy y no debe arrancarse hasta reemplazarlos; faltan validación de `docker compose config` y despliegue real en VPS. Revisión estática; no ejecuté Docker.

### Ronda 633 · Minimizar datos en auditoría y logs

- Revisé los `console.*` del backend y los eventos de auditoría: no se escriben contraseñas/correos, y los errores internos del API exponen solo códigos y request ID. El comando de bootstrap sí imprimía el ID numérico del admin creado; lo quité del mensaje de éxito, conservando la instrucción de retirar las variables temporales. Los eventos administrativos continúan registrando IDs para trazabilidad y no valores personales editados.
- `node --check server/bootstrap-admin.js`, revisión de los mensajes CLI y `git diff --check` pasan. No se ejecutaron comandos contra PostgreSQL.

### Ronda 634 · Revisar fechas civiles frente a timestamps

- Contrasté el manejo de calendario del backend: asistencia, tareas y vencimientos se guardan como fechas civiles `YYYY-MM-DD`, y los vencimientos se comparan con `todayInBogota()`; la zona horaria local del VPS no cambia ese día. Sesiones, auditoría y marcas de actualización usan `timestamptz` con el reloj de PostgreSQL y se envían como timestamps con zona. No encontré conversiones de fechas civiles a medianoche UTC en el flujo de persistencia.
- Revisión estática de validación y migraciones 001–007; no se probaron relojes desincronizados ni serialización en una instancia PostgreSQL real.

### Ronda 635 · Contrastar validadores de metadata Node/SQL

- Comparé `details()` con CHECK de migraciones 004–006: materia/periodo/nota, estados de asistencia, campos de tareas, COP entero y estados de pago comparten forma y límites; la migración 006 agrega días válidos de calendario y años bisiestos. Documenté la limitación que la base no expresa: la relación del estado del pago con la fecha actual usa el día de Bogotá en Node y puede cambiar por el tiempo, así que las escrituras administrativas SQL deben respetarla explícitamente.
- Revisión estática de validadores/migraciones y documentación; no consulté PostgreSQL ni ejecuté pruebas.

### Ronda 636 · Seguir todas las rutas del módulo financiero

- Revisé `/api/me`, `/api/students`, lectura paginada y por ID de `/api/records/pagos`, acciones secundarias y escritura. Docentes/estudiantes reciben 403 en lecturas de pagos; `canWrite` reserva escrituras a admin/tesorería y el rol se vuelve a comprobar en la transacción. Tesorería recibe solo ID/nombre en su selector de estudiantes. No encontré ruta API de exportación que omita estas reglas.
- Revisión estática de `server/index.js`, `server/security.js` y rutas de `portal/live.js`; no se probó con sesiones reales por rol ni base de datos.

### Ronda 637 · Revisar archivos y respaldos publicados

- Revisé la lista de rutas estáticas y la huella de archivos: solo admite extensiones HTML/JS/CSS/imágenes/fuentes, rechaza `..`, resuelve `realpath` y niega enlaces que salgan de la ruta esperada. El portal usa un allowlist cerrado de archivos; no publica migraciones, SQL, JSON de contenido, `.env`, backups ni logs. `.dockerignore` excluye secretos y respaldos del contexto de imagen.
- No encontré un endpoint de carga/descarga de archivos ni un bypass estático evidente. Revisión estática; queda comprobar rutas codificadas con tráfico HTTP real en el entorno de despliegue. No ejecuté pruebas.

### Ronda 638 · Revisar cabeceras de proxy confiable

- Seguí `TRUSTED_PROXY_ADDRESS` desde la configuración de inicio hasta las comprobaciones HTTP: en producción es obligatorio; Node solo admite conexiones recibidas desde esa IP y exige `X-Forwarded-Proto: https`. Usa `X-Real-IP` solo en esas conexiones, y valida que sea una IP antes de rate limiting. Nginx sobrescribe ambos valores, cierra hosts desconocidos y envía el `Host` seleccionado por el virtual host. La guía advierte configurar correctamente CDN/LB y no confiar en encabezados elegidos por el cliente.
- Revisión estática de `server/index.js`, `deploy/nginx-portal.conf.example` y `NODE-POSTGRES.md`; falta validar IP del bridge, CDN real y reglas Nginx en el VPS. No ejecuté Nginx.

### Ronda 639 · Revisar CSRF y semántica de métodos HTTP

- Revisé el guard global de API: métodos de escritura requieren `Origin` exacto y token CSRF de sesión; las lecturas GET/HEAD no aceptan escritura de módulos. Las acciones secundarias por GET (`submit`) solo leen entregas dentro de transacción; marcar comunicado leído requiere POST. No encontré operación de negocio que cambie datos por GET.
- `node --check server/index.js` y `git diff --check` pasan; no se ejecutaron peticiones reales ni pruebas automatizadas.

### Ronda 640 · Alinear filtros del gráfico de notas con la API

- Seguí filtros de materia y periodo desde `grades-view.js` al query de `/api/records/notas`: el estudiante es obligatorio y se valida acceso antes de leer; materia se compara exacta tras recortar espacios y periodo se limita a 1–4. La respuesta viene por ID descendente, el cliente señala cuando supera 200 y aplica los mismos filtros/datos válidos a gráfica, tabla, impresión y CSV; el gráfico declara promedio simple sin ponderación y escala 0–5.
- Revisión estática de UI y backend; no se contrastó el resultado con datos PostgreSQL ni navegador.

### Ronda 641 · Revisar aislamiento entre perfiles y entregas

- Seguí lecturas generales y por ID, el resumen de tareas, creación de estudiantes, asignaciones y entrega/confirmación de tarea. Acudiente/estudiante/docente quedan filtrados por `student_access`; los listados de estudiantes devuelven perfiles asignados, y lecturas/escrituras sensibles de tarea vuelven a comprobar acceso bajo bloqueo transaccional. La FK compuesta de migración 008 obliga a que cada entrega pertenezca a la misma tarea/estudiante y módulo `tareas`.
- No encontré ruta que permita cruzar perfiles asignados. Revisión estática de `server/index.js` y migración 008; no se probaron concurrencia o aislamiento con roles reales en PostgreSQL.

### Ronda 642 · Acotar limpieza de tablas de autenticación

- Las filas expiradas se borraban sin límite en cada pasada, lo que podía concentrar I/O y locks tras una ráfaga distribuida. Ahora se eliminan hasta 1.000 intentos y 1.000 sesiones por pasada, en orden de vencimiento, con `FOR UPDATE SKIP LOCKED` para que procesos concurrentes tomen filas diferentes. Los índices por `expires_at` ya existían. Documenté el límite operacional.
- Sintaxis y semántica de `SKIP LOCKED` contrastadas con [documentación oficial SELECT de PostgreSQL](https://www.postgresql.org/docs/current/sql-select.html). `node --check server/index.js` y `git diff --check` pasan; falta ejecutar las consultas contra PostgreSQL. No ejecuté pruebas.

### Ronda 643 · Clasificar crecimiento y retención por tipo de dato

- `sessions` y `login_attempts` son transitorios: tienen índices de vencimiento y limpieza acotada, con capacidad de 1.000 filas por tabla y por proceso cada minuto; una acumulación mayor se drena gradualmente. `records`, `submissions` y `receipts` son datos académicos/operativos con borrados ligados a acciones del producto; no deben purgarse automáticamente sin política institucional. `audit` no se purga ni se archiva desde el runtime, y puede crecer indefinidamente; hace falta un procedimiento externo controlado con plazo de conservación acordado antes de producción.
- Revisión estática de migraciones y flujos `DELETE`; no se midió crecimiento con volumen real ni se definió retención institucional. No cambié la retención de datos académicos o de auditoría.

### Ronda 644 · Revisar índices de consultas de registros

- Revisé `visible()` y los listados de `/api/records`: `records_module_id(module,id DESC)` sirve el filtro principal y la paginación; `records_student_module(student_id,module)` sirve la selección por perfil; `student_access` tiene la clave `(user_id,student_id)` y el índice inverso `(student_id,user_id)`; `submissions` y `receipts` tienen claves únicas que respaldan sus comprobaciones `EXISTS`.
- Los filtros opcionales por fecha/materia/periodo consultan expresiones de `metadata`. No añadí índices especulativos: la cláusula tiene filtros opcionales y no hay estadísticas de volumen ni planes reales. En VPS, medir las consultas representativas con `EXPLAIN (ANALYZE, BUFFERS)` y tamaño/uso de tablas; añadir índices solo si el plan muestra lecturas o sort costosos que ameriten el costo adicional de almacenamiento y escritura.
- Revisión estática de `server/index.js` y migraciones 001–002; no se conectó PostgreSQL ni se ejecutaron pruebas.

### Ronda 645 · Verificar límites de recursos HTTP y PostgreSQL

- Seguí los límites desde la entrada HTTP hasta la base: encabezados de hasta 16 KiB/100 campos, cuerpo JSON o formulario de máximo 16 KiB, solicitudes activas acotadas por `MAX_IN_FLIGHT_REQUESTS`, timeouts de recepción/socket, y en el pool PostgreSQL límites de conexión, espera, sentencia, lock y transacción inactiva. La guía ya explica que la concurrencia escala por proceso y que los valores de VPS requieren medición; no encontré una ausencia que justificara endurecer límites sin conocer el proxy y la latencia real.
- Revisión estática de `server/index.js`, `server/db.js` y `NODE-POSTGRES.md`; no se ejecutaron pruebas de carga ni mediciones del VPS. Validé formato con `git diff --check`.

### Ronda 646 · Revisar barreras del seed sintético y bootstrap inicial

- Confirmé que `db:seed` falla en `production`, solo acepta destino PostgreSQL loopback, exige contraseña exclusiva de prueba, comprueba que migraciones y checksums estén al día y bloquea las tablas de aplicación antes de verificar que estén vacías. Crea cuentas y registros explícitamente sintéticos; no imprime la contraseña. El bootstrap de administrador es un comando distinto, requiere producción, migraciones/constraint válidas y tablas vacías, y registra el alta en auditoría.
- Las diez cuentas de seed comparten la contraseña `DEMO_PASSWORD`; queda restringida a la demo local y no debe reutilizarse ni compartirse como credencial para un VPS. Documentación ya lo advierte. No encontré un bypass obvio de aislamiento ni una modificación necesaria en el código.
- Revisión estática de `server/setup.js`, `server/bootstrap-admin.js`, `server/database-target.js` y guía de operación; no se ejecutaron scripts ni se conectó a PostgreSQL.

### Ronda 647 · Revisar cierre ordenado y despliegues

- Confirmé el flujo ante `SIGINT`/`SIGTERM`: detiene el timer de limpieza, deja de aceptar conexiones nuevas, espera al cierre HTTP, espera una limpieza activa y termina el pool; un límite de 20 segundos fuerza el cierre con salida de error. Los fallos del listener también asignan salida no cero. Compose reserva 25 segundos y la guía da el mismo margen mínimo para `systemd`.
- No encontré una carrera evidente en el cierre a partir del flujo estático. En despliegue, el supervisor debe permitir más de 20 segundos y cualquier cambio de ese límite debe sincronizarse; no se simuló una señal con solicitudes PostgreSQL activas.
- Revisión estática de `server/index.js`, `compose.portal.yaml` y `NODE-POSTGRES.md`; no se ejecutaron pruebas.

### Ronda 648 · Revisar readiness de producción y ruta interna

- Seguí `GET /api/health` y `/internal/health`: la ruta interna requiere GET desde loopback y el proxy Nginx no la expone; la pública aplica proxy confiable, rate limit por IP y caché breve de una consulta compartida. Readiness contrasta ledger/checksums, contrato de auditoría y privilegios efectivos del rol runtime; devuelve detalle genérico al cliente y mantiene 503 si detecta deriva.
- No encontré un camino obvio para que `/internal/health` salte las validaciones de preparación; cambiar las comprobaciones exige ajustar conjuntamente setup, query y guía. Revisión estática; no se ejecutó PostgreSQL ni se probaron reglas de red del VPS.

### Ronda 649 · Revisar errores operativos y exposición de datos

- Seguí los errores del API, readiness, limpieza, migraciones y bootstrap: los fallos inesperados de solicitudes devuelven mensaje genérico e ID de solicitud, mientras el servidor registra código y correlación sin incluir SQL, body, correo ni contraseña; la conexión del pool y la limpieza también registran solo texto genérico/código. Los comandos administrativos conservan mensajes explícitos propios para corregir validación/configuración y sanitizan errores PostgreSQL mediante `safeOperationalError`.
- No detecté exposición directa de excepciones o credenciales al visitante en las rutas revisadas. Los logs actuales son locales a stdout/stderr; antes del VPS hace falta definir retención y acceso a esos logs en el supervisor/servicio. Revisión estática, sin reproducir fallos reales.

### Ronda 650 · Verificar trazabilidad y acceso a auditoría

- Seguí las mutaciones principales: cambios de usuario/rol/estado, altas de perfiles, asignaciones, cambios de contraseña, creación/edición/borrado de registros, entregas y confirmación de lectura producen evento de auditoría dentro de la misma transacción. Los eventos conservan tipo de acción e IDs; no copian contraseñas, correo ni contenido académico. El API de consulta exige rol admin y vuelve a comprobar la sesión activa; expone una vista de cinco columnas con paginación por cursor. El runtime solo inserta en `audit` y consulta `audit_admin_view`.
- El login/logout y los intentos fallidos no generan eventos de auditoría de negocio; eso reduce datos de seguimiento, pero limita investigación de accesos. Los intentos se controlan por rate limit con HMAC efímero. Cualquier ampliación debe definir primero alcance y retención, pues la tabla audit no tiene purga automática.
- Contrasté rutas, grants, migraciones 010–011 y runbook; revisión estática, sin consultas reales ni pruebas de roles.

### Ronda 651 · Verificar el flujo de derechos de titulares en el backend

- Revisé rutas Node y documentación comercial: el portal activo no implementa recepción ni seguimiento de solicitudes de consulta/copia, corrección, revocación o supresión; tampoco hay exportación integral de un titular desde la API. El CRUD administrativo y las exportaciones parciales de notas no sustituyen ese proceso. El runbook contempla atención humana, pero faltaba hacer explícita la brecha del producto.
- Añadí una puerta bloqueante a `LISTA-SALIDA-COMERCIAL.md`: definir responsable/canal, verificar identidad y alcance, localizar y entregar/corregir/suprimir solo con autorización, registrar respuesta y fundamento de retención. No implementé borrado automático ni un endpoint que pueda exponer datos de menores sin reglas aprobadas. Confirmé que el portal antiguo no forma parte de la lista de archivos servidos por Node.
- Revisión estática de rutas, allowlist, checklist y runbook; no se ejecutaron pruebas ni se conectó a PostgreSQL.

### Ronda 652 · Revocar sesiones al vincular un perfil de estudiante

- Encontré que `POST /api/students` podía enlazar cuenta y perfil e insertar `student_access`, pero no revocaba sesiones existentes, a diferencia de `/api/assignments`. Ahora elimina esas sesiones dentro de la misma transacción y registra los IDs internos del estudiante y cuenta vinculada en la acción de auditoría, sin incluir nombre, correo ni otros datos personales. Si no se proporciona `userId`, el flujo no cambia.
- `node --check server/index.js` y `git diff --check` pasan. No ejecuté solicitudes ni pruebas con PostgreSQL; falta validar que las sesiones previas queden rechazadas en integración.

### Ronda 653 · Habilitar corrección administrativa de perfiles

- El backend solo creaba estudiantes y obligaba a usar SQL para corregir nombre, grado o sede. Añadí `PUT /api/students/:id`, exclusivo de administración, con validación de los mismos límites que el alta, bloqueo de fila, auditoría de los nombres de campos cambiados (sin valores personales) y conservación del historial/asignaciones. Un envío sin cambios responde sin crear un evento redundante.
- Añadí «Editar perfil» a la vista administrativa de asignaciones para corregir esos campos desde el portal y refrescar la lista local de estudiantes tras guardar. No se ofrece borrado ni desactivación del perfil: su efecto sobre registros históricos y retención requiere definir el procedimiento.
- `node --check server/index.js`, `node --check portal/manage-users.js` y `git diff --check` pasan. No se ejecutó prueba de integración ni navegador; queda comprobar rol no admin, campos inválidos, 404 y persistencia en PostgreSQL.

### Ronda 654 · Revisar estados de error en edición administrativa

- Revisé el helper común de formularios y la nueva edición de perfiles: deshabilita el submit mientras guarda, impide doble envío, presenta el error del API junto al formulario y mantiene el estado sucio al fallar. Tras guardar, actualiza la lista compartida de estudiantes; si falla esa recarga, informa que el cambio de base sí se guardó y pide actualizar antes de crear registros. No detecté un falso éxito en esta ruta.
- `node --check portal/manage-users.js` y `git diff --check` pasan. Revisión estática; falta observar estados con errores HTTP reales en navegador.

### Ronda 655 · Aclarar permisos e impacto de corrección del perfil

- La pantalla de edición ya estaba dentro de la gestión administrativa y el endpoint exige rol `admin`; añadí esa condición al texto visible para que el permiso no dependa solo de descubrir la ruta de navegación. La pantalla explica qué campos cambian, que registros y asignaciones se conservan y que auditoría guarda nombres de campos sin valores personales.
- `node --check portal/manage-users.js` y `git diff --check` pasan. Revisión de texto y control de acceso estático; no se probó con un usuario real ni lector de pantalla.

### Ronda 656 · Revisar archivo y retiro de perfiles

- Confirmé que el API no permite borrar ni archivar estudiantes. Las FK de `student_access`, `records` y `submissions` no tienen cascada desde el perfil; eso evita perder historial por un DELETE accidental. Un estado de archivo, sin embargo, debe definir si bloquea escrituras/entregas, qué accesos se revocan y quién puede consultar el historial. No añadí una acción de retiro sin esa semántica.
- Añadí una puerta de salida bloqueante en `LISTA-SALIDA-COMERCIAL.md` para diseñar y probar el archivo sin cascada destructiva, con retención, integridad histórica y revocación. `git diff --check` pasa. Revisión estática de migraciones, API y asignaciones; no se hicieron cambios al esquema ni pruebas PostgreSQL.

### Ronda 657 · Unificar validación de alta y corrección de perfiles

- El alta y el nuevo `PUT /api/students/:id` repetían límites y mensajes de nombre/grado/sede. Extraje `studentProfile()` a `server/validation.js` y ambas rutas consumen ahora el mismo objeto normalizado; mantiene los topes existentes y conserva `userId` opcional para el alta.
- `node --check server/validation.js`, `node --check server/index.js` y `git diff --check` pasan. No ejecuté pruebas; queda probar límites, trim y payloads con PostgreSQL/API.

### Ronda 658 · Rechazar nuevas asignaciones a cuentas inactivas

- Confirmé que el cambio de rol bloquea cuentas con asignaciones existentes y que asignar/desasignar bloquea primero la fila de usuario, serializando esa operación con edición/desactivación de cuenta. Encontré que la UI ocultaba cuentas inactivas, pero la API aceptaba un POST directo hacia ellas. Ahora el servidor rechaza la asignación nueva con 409 bajo el mismo bloqueo de fila; DELETE sigue permitido para retirar asignaciones antiguas. Las cuentas que se desactivan conservan vínculos existentes por diseño actual y sus sesiones se invalidan.
- `node --check server/index.js` y `git diff --check` pasan. No ejecuté pruebas concurrentes ni peticiones PostgreSQL.

### Ronda 659 · Verificar proyección y alcance de listas de estudiantes

- Revisé `GET /api/students` y usos del resultado en gestión/portal: admin y coordinación reciben nombre, grado y sede de todos los perfiles; tesorería recibe solo ID/nombre; los demás roles reciben únicamente perfiles enlazados por `student_access`. El endpoint no expone el `user_id` del estudiante. Las listas se usan como selección académica y la gestión de perfiles/links está dentro de vista admin.
- No hay estado archivado que filtrar todavía; no añadí un filtro inventado. El retiro/archivo continúa como puerta de salida bloqueante hasta acordar conservación y accesos. Revisión estática; no se probó con sesiones de cada rol.

### Ronda 660 · Verificar CSRF y permisos del endpoint de corrección

- Seguí el `PUT /api/students/:id` desde el dispatcher HTTP: los métodos de escritura requieren `Origin` igual al origen configurado y luego cookie de sesión válida y token `X-CSRF-Token`; el handler exige admin antes del body y vuelve a comprobar el rol bajo bloqueo transaccional antes de actualizar. El frontend llama por `api()` con token, `Content-Type` JSON y `cache: no-store`.
- Revisión estática de `server/index.js` y `portal/live.js`; `node --check server/index.js` y `git diff --check` pasan. No intenté bypass HTTP ni sesiones de roles distintos.

### Ronda 661 · Comprobar invariantes de asignación y cambio de rol

- Seguí la toma/liberación de `students.user_id` junto con `student_access`: las altas y asignaciones escriben/eliminan ambas referencias dentro de una transacción; antes de cambiar rol el endpoint exige retirar todas las filas de acceso. Los cambios de usuario y asignación bloquean la fila del usuario, lo que serializa transiciones de rol y POST/DELETE; el cambio de estado de cuenta también revoca sesiones.
- No encontré una mutación activa que deje esas referencias a medias si termina correctamente. El esquema no impone por sí solo que `students.user_id` corresponda a un usuario con rol estudiante; la aplicación lo mantiene por transacción, pero cambios manuales de SQL podrían romper esa relación y readiness no la comprueba. No añadí trigger sin caso de migración/legado probado.
- Revisión estática de `server/index.js`, migraciones 001–002 y setup; `git diff --check` pasa. No se probó concurrencia real.

### Ronda 662 · Detectar vínculos de estudiante inconsistentes en readiness

- Readiness no comprobaba cambios manuales que separaran `students.user_id`, el rol `estudiante` y `student_access`. Añadí una consulta de solo lectura para detectar ambas direcciones de la inconsistencia: perfiles enlazados a cuentas que no son estudiante/no tienen acceso, y asignaciones de cuentas estudiante que no apuntan de vuelta a su perfil. Ante deriva devuelve 503 con categoría interna genérica; nunca corrige datos automáticamente.
- Documenté que el operador debe reconciliar una inconsistencia mediante procedimiento controlado antes de volver a marcar listo. La verificación añade joins/existencias sobre claves existentes; falta validar su costo y sintaxis contra la versión PostgreSQL desplegada.
- `node --check server/index.js` y `git diff --check` pasan. No se ejecutó PostgreSQL.

### Ronda 663 · Hacer diagnosticable la alerta de vínculos

- Revisé ambas ramas de la consulta de readiness: las cuentas estudiante sin ningún perfil/acceso no disparan la alarma; los perfiles sin `user_id` también son válidos. Cada comprobación relaciona claves únicas/primarias; la lectura completa de perfiles y asignaciones puede crecer con la base, aunque el resultado compartido se cachea dos segundos y se limita por IP. No hay volumen real para justificar un índice nuevo.
- Añadí a `NODE-POSTGRES.md` dos consultas SQL de solo lectura que exponen IDs y rol, no nombres ni registros, para localizar perfiles no espejados y asignaciones sin perfil de vuelta. El procedimiento advierte no actualizar/borrar hasta revisar identidad y retención.
- `node --check server/index.js` y `git diff --check` pasan. La consulta de readiness y las de diagnóstico siguen sin ejecutarse en PostgreSQL.

### Ronda 664 · Revisar exposición y correlación de readiness

- Seguí la alerta de vínculos desde el resultado SQL hasta el HTTP: readiness registra por máximo una vez/minuto la categoría fija `vinculos_estudiante_inconsistentes` con el request ID; el cuerpo público contiene solo `Servicio no disponible.` y el ID de solicitud, además de `Retry-After: 5`. No incluye IDs afectados, nombres, rol concreto ni SQL. La documentación ofrece diagnóstico manual por separado con el usuario operativo autorizado.
- La categoría está en un conjunto finito y la bitácora se limita por tipo; no crea un mapa creciente por cada vínculo defectuoso. Revisión estática; `git diff --check` pasa. No se simuló una respuesta HTTP.

### Ronda 665 · Alinear las consultas operativas con readiness

- Comparé las dos ramas `EXISTS` de readiness con las dos consultas manuales del runbook. Los casos cubiertos coinciden: perfil con cuenta que no es estudiante o carece de la asignación reflejo; asignación de cuenta estudiante que no vuelve al perfil vinculado. El diagnóstico usa `IS DISTINCT FROM`, por lo que también muestra cuenta ausente/rol NULL si se viola una FK manualmente; perfiles sin cuenta quedan válidos.
- No encontré un tipo de inconsistencia detectado por readiness que quede invisible en las consultas documentadas. Revisión lógica/estática y `git diff --check`; sin ejecución PostgreSQL.

### Ronda 666 · Limitar logs y espaciar reintentos ante fallo de readiness

- Si fallaba la consulta SQL de salud, el rechazo compartido llegaba al handler genérico y cada petición podía registrar una línea de error. Ahora `GET /api/health` convierte esa falla en la categoría fija `consulta_health_fallida`, aplica el límite existente de un log por minuto/tipo, devuelve 503 genérico con ID de solicitud y `Retry-After: 5`, igual que las demás fallas de preparación. El detalle SQL no se registra ni devuelve.
- Actualicé `NODE-POSTGRES.md` para describir la limitación también para errores de consulta. `node --check server/index.js` y `git diff --check` pasan. No se simuló indisponibilidad PostgreSQL ni se midió el límite de logs en ejecución.

### Ronda 667 · Revisar limpieza de promesa y correlación concurrente

- Seguí el rechazo de la promesa compartida `healthQueryPromise`: su `finally` limpia la referencia tanto al resolverse como al fallar, así una consulta futura puede reintentarse; cada handler captura el rechazo y llama al limitador de categoría, que amortigua el log común. El manejador HTTP construye respuesta con el `requestId` local de cada petición, aunque el log rate-limited conserve solo el ID de la primera que detectó la falla.
- No encontré una promesa rechazada que permanezca atascada ni un ID compartido entre respuestas. `node --check server/index.js` y `git diff --check` pasan; no se simuló concurrencia.

### Ronda 668 · Fijar el esquema de las consultas de integridad

- La base de la app se reserva en `public`, pero la consulta nueva dependía implícitamente de `search_path`. Califiqué `students`, `users` y `student_access` como `public.*` en readiness y en las consultas operativas del manual. Así el control mide el esquema de aplicación y no objetos temporales/de otro esquema que tengan el mismo nombre.
- `node --check server/index.js` y `git diff --check` pasan. No se validó `search_path` con PostgreSQL.

### Ronda 669 · Confirmar permisos runtime requeridos por el chequeo

- Contrasté columnas consultadas por `student_link_integrity_drift` (`students.id/user_id`, `users.id/role`, `student_access.user_id/student_id`) con setup: al runtime se le concede SELECT sobre tablas de `public`; solo se restringen DELETE en algunas tablas, UPDATE en relaciones concretas y UPDATE de sesiones. El nuevo chequeo es de solo lectura y no requiere grants adicionales.
- Los grants de SELECT excesivos/intencionales se mantienen dentro del modelo actual del portal; setup/readiness fallarían si se revocara acceso mínimo y la consulta pasara a 503 seguro. Revisión estática de query y grants; sin verificación de privilegios efectivos en PostgreSQL. `git diff --check` pasa.

### Ronda 670 · Alinear timeout del healthcheck con PostgreSQL

- El healthcheck interno de Compose tenía timeout de 5 s, menor que `connectionTimeoutMillis=5000` más `statement_timeout=15000`; una consulta lenta podía hacer expirar el proceso de sondeo antes de recibir el 503 de readiness. Aumenté el timeout del healthcheck a 25 s y documenté el margen. Los límites de conexión/consulta no cambian y readiness sigue marcando fallo antes del timeout cuando PostgreSQL devuelve error o excede statement timeout.
- Revisión estática de `compose.portal.yaml`, `server/db.js` y `NODE-POSTGRES.md`; `git diff --check` pasa. No ejecuté Docker Compose ni medí tiempos reales.

### Ronda 671 · Revisar interacción de timeout del healthcheck y apagado

- Confirmé que `healthcheck.timeout` solo limita el comando de sondeo y no altera `stop_grace_period`, señales, política `restart: unless-stopped` ni el cierre de Node. `start_period=45s`, `interval=30s` y `retries=3` permanecen intactos. El timeout 25s permite recibir el 503 normal tras los límites 5+15s; no reinicia el contenedor por sí solo.
- Revisión estática de Compose, shutdown del servidor y guía; `git diff --check` pasa. No ejecuté Docker Compose ni simulé una parada.

### Ronda 672 · Dar pasos de diagnóstico a las alertas de readiness

- Documenté comandos de solo inspección para `docker compose ps`, logs recientes y respuesta HTTPS de `/api/health`, aclarando que el cuerpo es genérico y que los logs limitan cada categoría a una línea/minuto (el ID de respuesta solo correlaciona si aparece una línea). Añadí una tabla de siguiente paso por categoría: revisar conectividad PostgreSQL, migrar, diagnosticar vínculos solo lectura, revisar grants o contrato de auditoría.
- Aclaré que `unhealthy` no reinicia el contenedor por sí solo con la política actual y que hay que exigir 200 de readiness antes de declarar listo. `git diff --check` pasa; no ejecuté Docker, curl ni comandos sobre un despliegue real.

### Ronda 673 · Alinear la guía con categorías emitidas

- Comparé las categorías de `readinessUnavailable()` con la tabla operativa: están las ocho razones emitidas actualmente, con los mismos nombres exactos, agrupando solo las tres relacionadas con privilegios. Los pasos distinguen error de consulta, migración, vínculos, privilegios, vista y constraint; los casos que requieren cambio de grants indican revisar membresías y remover grants antes de reintentar setup.
- Revisión estática de logger y guía; `git diff --check` pasa. No reproduje cada tipo de falla.

### Ronda 674 · Validar Compose y separar diagnóstico de PostgreSQL administrado

- Docker Compose v5.7.1 está disponible. `docker compose -f compose.portal.yaml config --no-env-resolution --quiet` terminó con código 0, validando la estructura/YAML y el timeout sin crear contenedores ni secretos. `deploy/portal.env` no existe en este checkout, por eso se omitió resolver env files; la validación no prueba valores de despliegue.
- Aclaré que `docker compose ps/logs` se ejecutan en el host del portal y no presuponen una base local. Para PostgreSQL administrado, la guía indica usar el panel/proveedor o cliente autorizado para correr los SELECT de diagnóstico, y reservar `docker compose exec database` para cuando exista ese servicio local.
- `git diff --check` pasa; no se iniciaron servicios ni se contactó un proveedor de base.

### Ronda 675 · Preservar respuestas de readiness en Nginx

- El proxy de ejemplo no tenía caché ni interceptación de errores configurados, y Nginx pasa los encabezados de upstream por defecto. Dejé esos comportamientos explícitos (`proxy_cache off`, `proxy_intercept_errors off`) y declaré el paso de `Cache-Control`, `Retry-After` y `X-Request-ID` para que una configuración futura no esconda el diagnóstico de readiness.
- Revisión estática del bloque HTTPS y `git diff --check` pasan. No se ejecutó Nginx ni se verificó un proxy desplegado.

### Ronda 676 · Precisar los dos límites de login

- La guía afirmaba que todo `429` de login incluía `Retry-After`, aunque el limitador de ráfagas de Nginx puede responder antes de Node y no añade ese encabezado. Separé ese rechazo de borde (ráfaga, esperar con backoff) del límite persistente por IP/cuenta de la API (15 minutos y `Retry-After`). Evita que un cliente trate ambos bloqueos como si tuvieran la misma duración.
- Revisión estática de `deploy/nginx-portal.conf.example`, handler de login y guía; `git diff --check` pasa. No se generaron respuestas reales de Nginx/Node.

### Ronda 677 · Dar un mensaje útil al 429 del proxy

- El `429` de ráfaga que Nginx puede emitir antes de Node usa una respuesta HTML; el helper JSON del portal la convertía en “respuesta inesperada”. Si el cuerpo no es JSON y el estado es 429, ahora el login informa que hay una ráfaga y pide esperar brevemente. Las respuestas 429 JSON de Node siguen mostrando su mensaje y `Retry-After` mediante el flujo existente.
- `node --check portal/live.js` y `git diff --check` pasan. No se generó un 429 en Nginx activo.

### Ronda 678 · Evitar rechazo sin manejar en transición de tema

- `portal/portal-motion.js` llamaba `document.startViewTransition()` sin fallback si el navegador rechazaba la invocación por falta de opt-in, y usaba `.finally()` sobre `finished`, lo que podía crear un rechazo sin manejar. Ahora una excepción aplica el cambio de tema directamente; una transición abortada limpia su clase tanto al resolver como al rechazar.
- `node --check portal/portal-motion.js` y `git diff --check` pasan. El módulo es del portal visual anterior y no está incluido por el acceso Node actual; no se reprodujo el error en navegador, así que queda pendiente confirmar si la captura venía de esa versión/caché.

### Ronda 680 · Verificar revocación de sesión y carrera con login

- Revisé el cambio administrativo de cuenta, cambio de contraseña y asignación: cada operación bloquea la fila de usuario cuando aplica, revoca las sesiones en la misma transacción y registra auditoría antes de confirmar. El login toma `FOR SHARE` sobre esa fila antes de emitir cookie; por tanto, una desactivación/cambio de clave que gana la carrera impide emitir sesión antigua, y si el login termina primero, la transacción administrativa elimina esa sesión.
- Las escrituras críticas vuelven a validar el actor con `lockActor`; una solicitud ya iniciada puede terminar solo según sus propias comprobaciones/locks, por eso revocar sesión no cancela trabajo que ya estaba en vuelo. No encontré una inconsistencia que justifique cambiar código en esta ronda.
- Revisión estática de transacciones, locks y orden de revocación; `git diff --check` pasa. No se probaron carreras reales con PostgreSQL.

### Ronda 681 · Rechazar campos no reconocidos en usuarios

- El handler de administración construye su lista de columnas de forma explícita, pero `userInput` aceptaba silenciosamente propiedades extra. Ahora rechaza claves que no sean `name`, `email`, `role`, `active` o `password`, manteniendo el contrato alineado con `manage-users.js` y fallando cerrado ante campos desconocidos.
- `node --check server/validation.js` y `git diff --check` pasan. Revisé que el formulario envíe solo los campos permitidos; no hice solicitudes HTTP ni añadí/ejecuté pruebas.

### Ronda 682 · Rotar logs JSON del contenedor

- Compose usaba el controlador `json-file` predeterminado sin límite local, por lo que los logs podían crecer indefinidamente y consumir disco del VPS. Limité los logs del servicio `portal` a tres archivos de 10 MB y documenté que la retención local máxima es aproximada de 30 MB; para conservar historial debe configurarse un recolector externo.
- `docker compose -f compose.portal.yaml config --no-env-resolution --quiet` y `git diff --check` pasan. La validación ignora la resolución de `deploy/portal.env` (no está en este checkout); no inició contenedores ni probó rotación real.

### Ronda 683 · Limitar procesos del contenedor del portal

- Añadí `pids_limit: 128` al servicio Node para limitar cuántos procesos/hilos Linux puede crear el contenedor. El tope queda por encima de las necesidades normales de Node, pero contiene crecimiento anómalo; no reemplaza límites HTTP, CPU/memoria ni conexiones PostgreSQL.
- Documenté el alcance junto a logging rotation. `docker compose -f compose.portal.yaml config --no-env-resolution --quiet` y `git diff --check` pasan. No se levantó el contenedor ni se midió el uso real de procesos.

### Ronda 684 · Validar Compose antes de desplegar

- Añadí al procedimiento de VPS `docker compose -f compose.portal.yaml config --quiet` antes del build. El modo silencioso valida la configuración combinada sin imprimir valores de entorno; el texto delimita que no comprueba placeholders, secretos válidos, certificados, DNS ni conectividad PostgreSQL.
- `docker compose -f compose.portal.yaml config --no-env-resolution --quiet` y `git diff --check` pasan sobre este checkout. La validación local no resuelve `deploy/portal.env` porque ese archivo de producción no existe aquí; el comando final documentado debe correrse en el VPS tras preparar el archivo.

### Ronda 685 · Rechazar contraseñas presentes pero inválidas

- Al actualizar usuarios, `userInput` trataba `password: false`, `null` o cadena vacía como si el campo se hubiera omitido. El formulario ya elimina la clave vacía antes de enviar, así que ahora el backend valida la presencia con `Object.hasOwn`: si la propiedad viene, debe ser cadena de 12–128 caracteres; si no viene, conserva la clave actual.
- `node --check server/validation.js` y `git diff --check` pasan. Revisión del contrato UI/API; no envié solicitudes HTTP ni añadí/ejecuté pruebas.

### Ronda 686 · Limitar campos de perfiles de estudiante

- `studentProfile` antes devolvía todas las propiedades del JSON y dejaba que `userId: false`, `null` u otros valores falsy se interpretaran como “sin cuenta”. Ahora el alta permite solo `name`, `grade`, `site` y opcionalmente `userId` (cadena vacía significa sin cuenta; si tiene valor debe ser un ID positivo válido); la edición acepta solo los tres campos del perfil. El resultado del validador también se construye con campos explícitos.
- Contrasté el alta/edición de `server/index.js` y los formularios de `manage-users.js`. `node --check server/validation.js`, `node --check server/index.js` y `git diff --check` pasan. No probé peticiones HTTP ni añadí/ejecuté pruebas.

### Ronda 687 · Validar estrictamente payloads académicos

- `details()` aceptaba e ignoraba propiedades de metadatos no definidas; ahora cada módulo permite solo sus campos actuales (notas, asistencia, tareas, pagos; comunicados y observaciones no admiten metadatos adicionales). `validateRecord()` también rechaza propiedades superiores desconocidas y solo permite `version` en PUT, no en POST. La versión sigue validándose como entero positivo por el handler.
- `node --check server/validation.js`, `node --check server/security.js`, `node --check server/index.js` y `git diff --check` pasan. Contrasté campos con `academic-fields.js` y el editor; no envié solicitudes ni ejecuté pruebas.

### Ronda 688 · Confirmar compatibilidad de allowlists de registros

- Contrasté las claves permitidas con `takeMetadata()`/`academicFields()` y el editor: POST envía título, detalle, estudiante y metadata; PUT agrega `version`; DELETE no requiere cuerpo. La seed vigente usa metadatos de notas/tareas/asistencia/pagos compatibles; `currency` de pagos se genera en escritura y el formulario no lo reenvía. Comunicados/observaciones guardan metadata vacía. El allowlist no bloquea los datos que el editor actual produce.
- `node --check server/validation.js`, `node --check server/security.js`, `node --check server/index.js` y `git diff --check` pasan. Revisión estática de contrato, seed y UI; no se probó contra una base con datos históricos.

### Ronda 690 · Rechazar payloads ambiguos de login

- El parser común de login aceptaba campos no definidos y `URLSearchParams` resolvía nombres duplicados quedándose con el último valor. Como `body(req,true)` solo se usa en `/api/auth/login`, ahora admite únicamente `email` y `password`, y rechaza nombres repetidos en formularios antes de construir el objeto. JSON inválido y tamaño/formato siguen usando las respuestas 400/413/415 existentes.
- `node --check server/index.js` y `git diff --check` pasan. Revisé que la única llamada con formularios es el login; no envié solicitudes HTTP ni probé cuerpos malformados en ejecución.

### Ronda 691 · Evitar coerciones numéricas no decimales

- La función compartida `numeric()` usaba `Number()` directamente sobre cadenas, lo que interpreta formatos ajenos al número decimal, como hexadecimal (`0x10`). Ahora las cadenas deben seguir la sintaxis decimal admitida por los campos numéricos HTML (incluida notación científica) antes de convertirlas; se conserva la compatibilidad del formulario y se rechazan coerciones hexadecimales. Los números JSON continúan sujetos a finitud, rangos y reglas de nota, periodo y monto.
- `node --check server/validation.js` y `git diff --check` pasan. Revisión estática del formulario numérico y validadores por campo; no envié payloads HTTP ni ejecuté pruebas.

### Ronda 692 · Rechazar claves JSON duplicadas

- `JSON.parse` conserva solo el último valor de una clave repetida. Añadí un escáner de claves tras validar sintaxis JSON para rechazar duplicados en cualquier objeto, incluidos los anidados; compara las claves ya decodificadas para detectar también grafías escapadas equivalentes. Los formularios siguen rechazando nombres repetidos. El límite existente de 16 KiB acota el trabajo del escáner.
- Documenté el comportamiento del parser. `node --check server/index.js` y `git diff --check` pasan. Revisión estática; no envié solicitudes malformadas ni medí rendimiento.
### Ronda 693 · Alinear límites de datos académicos

- Contrasté `academic-fields.js`, `validation.js` y constraints SQL: nota de 0–5 con una cifra decimal, periodo 1–4, monto entero COP 1–1.000.000.000 y estados permitidos coinciden. Las fechas ISO de asistencia/tarea/pago validan día del calendario tanto en API como en las restricciones SQL. No encontré discrepancia de rango que requiera cambio.
- `node --check portal/academic-fields.js`, `node --check server/validation.js` y `git diff --check` pasan. Revisión estática de migraciones 004–006; no ejecuté las constraints contra PostgreSQL.

### Ronda 694 · Acotar versión de registro al tipo SQL

- La validación de PUT aceptaba cualquier entero JSON positivo, pero `records.version` es PostgreSQL `integer`. Un valor superior a 2.147.483.647 podía pasar la validación y fallar al castear el parámetro SQL como indisponibilidad en vez de error de entrada. Ahora se rechaza fuera del rango 1–2.147.483.647 con 400 antes de iniciar la transacción.
- `node --check server/index.js` y `git diff --check` pasan. Revisé el tipo de la migración 002 y la rama PUT; no envié un valor extremo a una base.

### Ronda 695 · Mantener el buffer de solicitudes en Nginx

- El proxy ya limita el cuerpo a 16 KiB y la lectura entre fragmentos a 15 s, pero `proxy_request_buffering` no estaba explícito. Lo fijé en `on` para que el proxy lea el cuerpo completo y lo almacene antes de reenviar la petición pequeña a Node, evitando que clientes lentos ocupen handlers del backend durante la carga. El socket cliente sigue sujeto a los timeouts de Nginx.
- Revisión estática de Nginx y parser Node; `node --check server/index.js` y `git diff --check` pasan. No hay Nginx instalado en este entorno, por lo que no ejecuté `nginx -t` ni simulé una subida lenta.

### Ronda 696 · Verificar rechazo por saturación y proxy

- Seguí el límite `MAX_IN_FLIGHT_REQUESTS`: cuando se alcanza, Node responde 503 con `Retry-After: 1`, `Cache-Control: no-store` y `Connection: close`, sin abrir handler/consulta a PostgreSQL. El ejemplo Nginx no intercepta errores, no reintenta upstream y pasa esos encabezados; por tanto el cliente conserva el consejo de reintento y la conexión no vuelve al keep-alive.
- `node --check server/index.js` y `git diff --check` pasan. Revisión estática del handler y proxy; no se saturó un servidor ni se ejecutó `nginx -t` (Nginx no está instalado aquí).

### Ronda 697 · Limitar el ensayo de backup a datos sintéticos

- El ejemplo local de `pg_dump` genera y copia un archivo sin cifrar, incluso cuando `backups/`/`*.dump` se excluyen de Git y Docker. Aclaré que solo debe usarse con datos sintéticos, que la exclusión no restringe acceso al disco y que no debe dejarse en una carpeta sincronizada. Para producción la guía exige copias cifradas fuera del VPS y claves separadas.
- Revisión estática del flujo y archivos de exclusión `.gitignore`/`.dockerignore`; `git diff --check` pasa. No se creó ningún dump ni se probó un proveedor de respaldos.

### Ronda 698 · Comprobar el índice del dump antes de copiar

- Tras `pg_dump` y antes de copiar el archivo fuera del contenedor, el procedimiento ejecuta `pg_restore --list` y aborta/limpia el temporal si el archivo no se reconoce como dump legible. Dejé claro que esa lectura del índice no prueba todos los bloques; la restauración en base desechable sigue siendo la verificación integral y no borra bases preexistentes.
- `git diff --check` pasa. Revisión estática del comando; no inicié PostgreSQL ni generé/restauré un dump.

### Ronda 700 · Evitar que los CLIs impriman errores externos crudos

- `setup` y `bootstrap-admin` mostraban `error.message` cuando la excepción no tenía código. Eso podía exponer detalles de drivers, filesystem o consultas. Ahora solo se conservan mensajes creados explícitamente como operativos por el proyecto; los errores externos sin código usan el fallback y los errores con código muestran únicamente el código. Documenté la regla para operación en el runbook.
- `node --check` pasó para los cuatro módulos modificados y `git diff --check` pasó. Revisión estática; no conecté a PostgreSQL ni provoqué fallos para inspeccionar logs.

### Ronda 701 · Acotar contador de intentos de acceso

- El login seguía incrementando cada fila bloqueada durante la ventana de 15 minutos. Ahora el contador satura en 51: conserva la condición de bloqueo por IP (`>50`) y por IP/correo (`>10`) y no puede acercarse al desbordamiento del `integer` por intentos repetidos.
- `node --check server/index.js` y `git diff --check` pasan. Revisión del SQL de upsert y los umbrales; no ejecuté carga contra PostgreSQL.

### Ronda 702 · Manejar rechazos de View Transitions

- La animación circular del cambio de tema gestionaba el rechazo de `finished`, pero dejaba sin manejar `ready` y `updateCallbackDone`. Ahora los tres estados retiran la clase temporal tanto al completarse como al rechazarse, evitando promesas no atendidas y estilos atascados cuando el navegador aborta la transición.
- El aviso de `file://` ya existe en la página de acceso; ese error CORS requiere servir el portal desde Node (`http://localhost:3000/portal/index.html`). `node --check portal/portal-motion.js` y `git diff --check` pasan. No abrí un navegador en esta ronda.

### Ronda 703 · Mostrar ayuda al abrir cualquier vista como archivo

- La indicación `file://` solo aparecía en el login y dependía de que el script clásico la revelara. Ahora queda visible por defecto y `file-protocol.js` la oculta cuando se sirve por HTTP; la vista de aplicación también muestra la ruta correcta al arrancar desde un archivo, en vez de quedar vacía al fallar el módulo ES.
- El portal Node ya desregistra el worker heredado y elimina sus cachés versionadas al cargar; confirmé que no hace falta modificar el shell del worker antiguo para este aviso. Abrí `index.html` y `app.html` con `file://` en Brave: ambas vistas muestran el aviso, cargan estilos y exponen la alerta en el árbol accesible.
- `node --check portal/file-protocol.js` y `git diff --check` pasan. No confirmé el caso HTTP: no existe `.env` en el workspace y el sandbox rechazó el bind de `npm start` con valores sintéticos (`EACCES`). En el equipo local, crea `.env` desde `.env.example`, ejecuta `npm start` y abre `http://localhost:3000/portal/index.html`.

### Ronda 704 · Aislar el aviso local de la caché heredada

- Inspeccioné el registro de service worker y Cache Storage: `live.js` ya limita la limpieza a registros `/portal/` y cachés `bhs-portal-vN`, y el actual frontend Node no registra el worker viejo. Revertí el cambio tentativo de shell/cache version, porque ese worker heredado no sirve el portal actual y la versión de caché no afecta al nuevo aviso.
- Confirmé visualmente en `file://` que `live.css` sí aplica y el aviso actual se anuncia como alerta en ambas vistas. El inicio por HTTP queda pendiente de ejecutar fuera de este sandbox por `EACCES`; `git diff --check` y la revisión del estado del worker pasan.

### Ronda 705 · Evitar escrituras repetidas en contadores bloqueados

- El login ya saturaba los intentos, pero cada solicitud adicional de una IP o pareja correo/IP bloqueada seguía creando una nueva versión de fila en PostgreSQL. El upsert ahora usa el umbral como límite y no actualiza filas vencidas aún vigentes que ya llegaron a él; la ausencia de `RETURNING` se interpreta como bloqueada. IP conserva el tope 51 y pareja IP/correo 11.
- `node --check server/index.js` y `git diff --check` pasan. Revisé condiciones y valores límite estáticamente; no conecté ni generé carga de login en PostgreSQL.

### Ronda 706 · Rechazar modos TLS duplicados en URL PostgreSQL

- El validador consultaba el primer `sslmode`, mientras `pg-connection-string` conserva el último valor repetido. Una URL remota con `sslmode=verify-full&sslmode=disable` pasaba el control y podía desactivar TLS. Ahora se exige exactamente un parámetro `sslmode=verify-full` para destinos remotos; el caso loopback conserva la política local existente.
- `node --check server/db.js` y `git diff --check` pasan. Revisé la implementación del parser instalada y alineé la validación con su comportamiento; no hice conexión a PostgreSQL.

### Ronda 707 · Comparar el usuario PostgreSQL efectivo

- El comparador de migración verificaba solo el nombre de usuario antes de `@`, pero `pg-connection-string` permite que el query param `user` lo reemplace y usa el último valor repetido. `setup` y `bootstrap-admin` ahora comparan el mismo usuario efectivo que usará el pool, incluida la regla de fallback al username de URL si el query param está vacío.
- `node --check server/database-target.js`, `node --check server/setup.js`, `node --check server/bootstrap-admin.js` y `git diff --check` pasan. Contrasté la regla con el parser instalado; no conecté a PostgreSQL.

### Ronda 708 · Excluir formatos comunes de backup

- `.gitignore` y `.dockerignore` ya cubrían `backups/` y `*.dump`, pero un dump movido a otra carpeta como `.backup`, `.pgdump` o `.sql.gz` podía entrar al repositorio o a la imagen Docker. Añadí esos patrones para reducir el riesgo de incluir datos accidentales en el siguiente commit o build.
- `git check-ignore` confirma el control para ejemplos de cada formato; `git diff --check` pasa. No creé dumps ni modifiqué archivos ignorados existentes.

### Ronda 709 · Revisar y consolidar checkpoint

- Revisé el diff acumulado de 700–709 y confirmé que solo contiene fuentes, documentación y reglas de exclusión del proyecto; no incluye `deploy/portal.env`, `.env`, dumps ni archivos ignorados. El checkpoint quedó publicado en `codex/checkpoint-490` como `8ebc73c`.
- `git diff --check` pasó; la validación fue estática. El fetch ordinario fue denegado por el sandbox, pero el fetch autorizado confirmó la base remota `08f40c3` antes de crear el commit.

### Ronda 710 · Cubrir también errores generados por Nginx

- El backend añade HSTS y cabeceras defensivas, pero respuestas creadas en Nginx (como el 429 de `limit_req` o un 413) no las reciben. El vhost TLS ahora aplica HSTS, `nosniff`, `DENY` y `Referrer-Policy` con `always`; oculta las copias iguales del upstream para que cada respuesta tenga un solo valor.
- Revisión estática de herencia de cabeceras, ubicaciones y proxy; `git diff --check` pasa. Nginx no está instalado en el entorno, así que `nginx -t` queda pendiente antes de instalar el ejemplo en VPS.

### Ronda 711 · Auditar alcance y límites de los gráficos de notas

- Verifiqué el recorrido API → gráfico → tabla/CSV/impresión: el servidor valida acceso al estudiante y usa filtros SQL parametrizados por materia/periodo; ordena por ID y devuelve 201 para que la UI detecte exceso, presenta y exporta como máximo 200. Las vistas comparten el mismo conjunto; la UI identifica promedio simple, escala, mezcla de periodos cuando no hay filtro y que no es boletín oficial.
- Revisión estática en `server/index.js`, `portal/live.js` y `portal/grades-view.js`; no encontré discrepancias ni cifras inventadas. `git diff --check` pasa; no consulté base de datos ni datos académicos.

### Ronda 712 · Revisar reintento y atomicidad de migraciones

- Revisé el flujo de `db:migrate`: aplica cada lote y su checksum bajo transacción y advisory lock, rechaza migraciones que desaparecen o cambian, y valida por separado la restricción histórica de auditoría con otro lock. Si esa validación falla después del commit principal, el ledger queda registrado pero la siguiente ejecución vuelve a intentar la validación y readiness/bootstrap la rechazan mientras siga pendiente; no encontré un estado que permita operar como listo.
- Auditoría estática de `server/setup.js`, `migration-files.js`, `011_audit_action_size.sql` y los checks de readiness/bootstrap; no ejecuté migraciones sin PostgreSQL. `git diff --check` pasa.

### Ronda 713 · Auditar descargas CSV y módulos heredados

- Revisé las dos exportaciones del frontend Node: calificaciones y asistencia escapan comillas y anteponen apóstrofo a celdas que podrían iniciar fórmula; ambas limitan el archivo a filas visibles (máximo 200), describen filtros y advierten que los datos son privados y no oficiales. Las extensiones heredadas que descargan respaldos del almacenamiento local no están en la allowlist estática de Node ni se importan desde `live.js`/`app.html`.
- Auditoría estática de `portal/live.js`, `grades-view.js`, `app.html` y la allowlist en `server/index.js`; no descargué información real ni encontré un cambio necesario. `git diff --check` pasa.

### Ronda 714 · Confirmar antes de conceder acceso a un perfil

- El alta de asignación requería seleccionar una cuenta y un estudiante, pero enviaba el cambio sin una revisión final. Ahora pide confirmar correo y rol de la cuenta, nombre/grado/sede/código del perfil y explica que se habilita la información permitida para ese rol; si se cancela, no se envía la petición.
- El servidor conserva su control de rol, validación de cuenta y perfil, transacción, cierre de sesiones y auditoría. `node --check portal/manage-users.js` y `git diff --check` pasan; no concedí accesos ni consulté datos personales.

### Ronda 715 · Verificar la confirmación de asignaciones

- Revisé el flujo real en `portal/manage-users.js`: el aviso incluye cuenta, correo, rol, nombre, grado, sede y código del perfil. Una cancelación retorna antes del POST; el `finally` compartido de `submit()` (`portal/live.js`) limpia el estado de guardado y reactiva el botón. La confirmación ya estaba en el archivo, por lo que no fue necesario duplicar el cambio.
- `node --check portal/manage-users.js` y `git diff --check` pasan. No concedí acceso ni consulté datos personales. No hice una prueba manual en navegador porque requiere cargar cuentas reales y no debo ejecutar una mutación de asignación durante la verificación.

### Ronda 716 · Auditar permisos del API administrativo

- Recorrí las rutas de `server/index.js` para usuarios, perfiles, asignaciones, bitácora y registros. Usuarios/asignaciones exigen administrador; la bitácora vuelve a bloquear actor y sesión activa dentro de la transacción; escrituras administrativas revalidan rol mediante `lockActor`; consulta de estudiantes/registros comprueba acceso por vínculo. La vista de auditoría solo expone ID, acción, actor, registro y fecha, con permisos SQL restringidos de solo lectura al runtime. No encontré una omisión concreta que justifique un cambio de backend en esta ronda.
- `node --check server/index.js`, `node --check portal/manage-users.js` y `git diff --check` pasan. Revisión estática; no conecté a PostgreSQL ni usé cuentas/datos reales.

### Ronda 717 · Revalidar la sesión dentro de operaciones transaccionales

- `lockActor()` comprobaba que la cuenta siguiera activa, pero no la sesión concreta. Una solicitud autenticada antes de un cambio de contraseña podía esperar por el lock de usuario y continuar luego de que se borraran todas las sesiones. Ahora bloquea primero la cuenta y después exige/bloquea la misma sesión todavía vigente; el orden coincide con el cambio de contraseña y serializa ambas operaciones.
- La comprobación también cubre las rutas transaccionales que llaman `lockActor`, como asignaciones, cambios de usuarios/perfiles, entregas, confirmaciones y escrituras de registros. `node --check server/index.js` y `git diff --check` pasan. Revisión estática; sin PostgreSQL no ejecuté una prueba concurrente real.

### Ronda 718 · Comprobar consistencia de la revocación de sesiones

- Revisé todos los usos de `lockActor()` y las rutas que borran sesiones: cambio de contraseña propio, actualización administrativa de usuarios, asignaciones y las operaciones transaccionales académicas/administrativas. La sesión consultada por el middleware incluye `id_hash`; la nueva comprobación confirma que siga vigente y bloquea cuenta y sesión en el orden usado por el cambio de contraseña. Así, operaciones concurrentes quedan serializadas antes de la revocación o fallan al revalidar.
- `node --check server/index.js` y `git diff --check` pasan. Revisión de código estática, sin PostgreSQL para reproducir carreras con transacciones reales.

### Ronda 719 · Publicar checkpoint de las rondas 710–719

- Revisé el diff completo: cambios limitados a `server/index.js`, `portal/manage-users.js`, `deploy/nginx-portal.conf.example` y este backlog. Respaldos, `.env`, `node_modules` y otros archivos ignorados quedan fuera del commit.
- `node --check server/index.js`, `node --check portal/manage-users.js` y `git diff --check` pasan. Se publicará el checkpoint de las rondas 710–719 en `codex/checkpoint-490` tras verificar que la rama remota no tenga commits nuevos.

### Ronda 720 · Indexar revocaciones de sesiones por usuario

- El backend revoca todas las sesiones con `DELETE FROM sessions WHERE user_id=$1` al cambiar una contraseña, actualizar una cuenta o asignar acceso. La tabla solo tenía clave primaria por `id_hash` e índice de vencimiento, así que esas revocaciones podían recorrer toda la tabla. Añadí `012_sessions_user_index.sql` con un índice por `user_id`, que también ayuda al borrado en cascada al eliminar usuarios.
- El cargador reconoce la migración 012 en orden y sin prefijos repetidos; `node --check server/index.js` y `git diff --check` pasan. No ejecuté la migración contra PostgreSQL; se aplicará en el siguiente `npm run db:migrate`.

### Ronda 721 · Revisar aplicación y control de la migración 012

- Verifiqué que `migrationFiles()` ordena por prefijo numérico, rechaza prefijos repetidos y el runner serializa cada migración con advisory lock y transacción, guardando checksum. La 012 se detecta como la siguiente y no altera migraciones previas. El índice acelera revocaciones, que ocurren dentro de transacciones existentes.
- El cargador devuelve `012_sessions_user_index.sql`; `node --check server/index.js` y `git diff --check` pasan. No ejecuté `db:migrate`: el entorno no tiene credenciales/instancia PostgreSQL configurada. La ejecución y latencia de creación quedan por confirmar al desplegar.

### Ronda 722 · Auditar límites y limpieza del login

- Revisé el límite por IP y por pareja IP/correo, la ventana de 15 minutos, el tope saturado, el upsert concurrente y la limpieza acotada por lotes. `login_attempts(expires_at)` ya tiene índice; además, la misma limpieza es compartida entre solicitudes concurrentes y se ejecuta periódicamente. No encontré una omisión puntual que justifique cambiar umbrales sin telemetría de carga.
- Revisión estática de `server/index.js` y migraciones 001–003; no hice carga ni conecté a PostgreSQL. `node --check server/index.js` y `git diff --check` pasan.

### Ronda 723 · Auditar logs, errores y acciones de bitácora

- Revisé los logs del runtime, fallos de readiness, errores HTTP y acciones de auditoría. La consola registra request ID, código/error interno o razón operacional acotada; las respuestas 5xx no exponen mensajes internos y validaciones usan textos controlados. La bitácora registra tipo de acción, identificadores y nombres de campos modificados, sin contraseñas, correos ni contenido académico. No encontré una exposición concreta que requiera cambio.
- Revisión estática de `server/index.js`, `server/setup.js`, `server/bootstrap-admin.js`, `server/safe-error.js` y `RUNBOOK-OPERACION-SEGURA.md`. `node --check` y `git diff --check` pasan; no provoqué errores ni conecté a producción.

### Ronda 724 · Contrastar cabeceras y caché entre Node y Nginx

- Comparé ambos límites HTTP: Node aplica `private, no-store` al portal/API, CSP por tipo de ruta, cookies HttpOnly/SameSite y Secure en producción; Nginx desactiva caché e interceptación, conserva `Cache-Control`/diagnóstico y aplica cabeceras defensivas `always` también en respuestas propias. No hay `add_header` por ubicación que rompa la herencia en el ejemplo. No encontré discrepancias que requieran cambio.
- Revisión estática de `server/index.js` y `deploy/nginx-portal.conf.example`; no hay Nginx/runtime en este entorno para inspeccionar respuestas reales. `node --check server/index.js` y `git diff --check` pasan.

### Ronda 725 · Revisar pool y liberación de conexiones PostgreSQL

- Audité `createDbPool()` y las adquisiciones explícitas en rutas y CLIs: las conexiones se liberan en `finally`; hay límites de conexión/consulta/lock/transacción y el servidor limita solicitudes HTTP activas. `DB_POOL_MAX` acepta 1–50 por proceso; `NODE-POSTGRES.md` ya explica multiplicarlo por réplicas y reservar capacidad operativa, así que no dupliqué documentación en el `.env`.
- Revisión estática de `server/db.js`, `server/index.js`, `setup.js`, `bootstrap-admin.js`, `.env.example`, `deploy/portal.env.example` y `NODE-POSTGRES.md`. `node --check server/db.js`, `node --check server/index.js` y `git diff --check` pasan; no hay instancia PostgreSQL disponible para medir carga.

### Ronda 726 · Completar la recuperación de roles PostgreSQL

- La guía de respaldo advertía que `pg_dump` no incluye roles globales, pero no daba un procedimiento seguro. Documenté que en un servicio administrado se use el mecanismo del proveedor y que en PostgreSQL propio se pueda exportar globals con `pg_dumpall --globals-only --no-role-passwords`; los roles/grants se deben recrear con secretos nuevos antes de restaurar/arrancar. Si se preservan hashes, el archivo requiere controles de secreto.
- Contraste con la documentación oficial de PostgreSQL 17 para `pg_dump` y `pg_dumpall`. `git diff --check` pasa; no ejecuté comandos de backup ni restore.

### Ronda 727 · Auditar el orden de actualización en VPS

- Revisé la secuencia documentada: validar Compose sin imprimir secretos, construir, ejecutar migraciones con rol separado en contenedor efímero, bootstrap solo para base vacía, configurar Nginx/TLS y después iniciar/verificar la app por HTTPS. El healthcheck loopback no se confunde con readiness pública. No encontré un orden que exponga una versión incompatible ni que inicialice datos durante una actualización normal.
- Revisión estática de `NODE-POSTGRES.md`, `compose.portal.yaml`, `Dockerfile`, `server/setup.js` y `package.json`; no ejecuté despliegue. `git diff --check` pasa.

### Ronda 728 · Añadir auditoría de dependencias al despliegue

- El proceso usaba `package-lock.json` y `npm ci`, pero no verificaba avisos conocidos antes de construir/promover una versión. Añadí `npm audit --omit=dev` al paso previo al build de VPS y a la rutina operativa; se pide revisar el reporte y el diff del lockfile, sin aplicar `npm audit fix --force` a ciegas.
- Contraste con la documentación oficial de npm sobre `npm audit` y `--omit`. `git diff --check` pasa; no ejecuté el escaneo de red ni modifiqué dependencias.

### Ronda 729 · Publicar checkpoint de las rondas 720–729

- Revisé el diff: contiene `server/migrations/012_sessions_user_index.sql`, la actualización de `NODE-POSTGRES.md`, el control `npm audit --omit=dev` en guías de despliegue/operación y este backlog. No se incluyen `.env`, dumps ni respaldos ignorados.
- `migrationFiles()` reconoce 012 como última migración y calcula su checksum; `node --check server/index.js`, `node --check server/db.js` y `git diff --check` pasan. Publicaré luego de comparar la rama remota.

### Ronda 730 · Auditar aislamiento entre perfiles y cuentas familiares

- Recorrí consultas de perfiles, dashboard, registros, notas/asistencia, tareas/entregas, accesos y el flujo de asignación/revocación. Las consultas de roles no administrativos filtran por `student_access`; tareas y entregas revalidan/bloquean el vínculo dentro de transacción; la asignación restringe roles elegibles y revoca sesiones al cambiar acceso. No encontré una ruta concreta que omita el vínculo.
- Revisión estática de `server/index.js`, migraciones de `student_access`/`submissions` y módulos de gráficos/exportación. `node --check server/index.js` y `git diff --check` pasan. Sin una base y cuentas preparadas, no validé el aislamiento con sesiones reales.

### Ronda 731 · Exigir cuenta estudiante activa al crear perfil

- La interfaz solo listaba cuentas estudiante activas para vincular, pero `POST /api/students` validaba únicamente existencia y rol. Ahora la consulta transaccional bloquea y exige que la cuenta siga activa al crear perfil, manteniendo la regla aunque el cliente se manipule o la cuenta cambie de estado concurrentemente.
- `node --check server/index.js` y `git diff --check` pasan. No creé perfiles reales ni ejecuté contra PostgreSQL.

### Ronda 732 · Revisar permisos académicos y preservación de entregas

- Confirmé que `canWrite()` permite calificaciones/asistencia solo a roles previstos y el servidor repite la comprobación antes de escribir; lecturas aplican alcance de estudiante autorizado. Además, una tarea con entregas no se elimina accidentalmente: aunque la FK inicial de `submissions.task_id` usa cascada, la FK compuesta añadida en migración 008 no especifica `ON DELETE CASCADE` y bloquea borrar el registro padre mientras existan entregas.
- Auditoría estática de `server/security.js`, `server/index.js` y migración 008; no encontré una omisión concreta. `node --check server/index.js`, `node --check server/security.js` y `git diff --check` pasan; sin base real no ejecuté una transacción de borrado.

### Ronda 733 · Auditar validación de escala y periodo de notas

- Comparé formulario, validador Node y constraint SQL: nota es finita entre 0–5 con máximo una décima; periodo es entero 1–4; materia se recorta y limita a 80 caracteres. La consulta exige periodo válido y materia exacta acotada; el gráfico además excluye filas con metadatos inválidos antes de calcular promedios/exportar.
- Revisión estática de `server/validation.js`, `server/migrations/004_grade_constraints.sql`, `portal/academic-fields.js` y `portal/grades-view.js`. `node --check server/validation.js`, `node --check server/index.js` y `git diff --check` pasan. No hay base real para verificar los constraints con inserciones.

### Ronda 734 · Impedir registrar asistencia futura

- `details('asistencia')` validaba calendario y estado, pero permitía fechas posteriores a hoy; eso podía sumar asistencias futuras en resúmenes y exportaciones. El API ahora rechaza fechas futuras según la hora de Bogotá y el editor establece `max` con la misma fecha para dar feedback antes de enviar. La validación del servidor sigue siendo obligatoria.
- `node --check server/validation.js`, `node --check portal/live.js` y `git diff --check` pasan. No modifiqué datos históricos ni conecté a PostgreSQL.

### Ronda 735 · Evitar desfase al presentar fechas ISO

- Revisé el filtro mensual: usa límites ISO `YYYY-MM-DD` con inicio inclusivo y próximo mes exclusivo, sin conversión de zona horaria; Bogota se usa solo para «hoy». El formateo de una fecha de calendario usaba `Date.UTC(year,...)`, que convierte los años 0000–0099 en 1900–1999. Ahora parsea el ISO con medianoche UTC y conserva exactamente el año validado.
- `node --check portal/live.js` y `git diff --check` pasan. Revisión estática; no hay instancia/datos para comprobar gráficas o CSV en navegador.

### Ronda 736 · Verificar alcance del resumen de asistencia

- Revisé dashboard y vista paginada: el dashboard describe el conteo como asistencia visible y advierte que usa hasta 200 registros recientes por ID, no necesariamente por fecha de asistencia. En la vista, filtro de estudiante/mes se aplica en servidor; tabla, resumen y CSV usan los registros visibles de esa misma página y las notas aclaran el límite.
- El filtro mensual compara fechas ISO como texto con inicio inclusivo y fin exclusivo del mes siguiente; las fechas de calendario se muestran en UTC para no desplazarse por la zona local. `node --check portal/live.js`, `node --check server/index.js` y `git diff --check` pasan; revisión estática sin datos reales.

### Ronda 737 · Proteger también el borrado contra vistas obsoletas

- La edición ya usaba control optimista por `version`, pero DELETE eliminaba por ID sin comprobar qué versión había visto quien confirmó. El frontend ahora envía `version`; el API exige únicamente ese campo entero y borra con `WHERE id=$1 AND version=$2`. Si alguien guardó cambios después de cargar la vista, el borrado devuelve 409 y pide recargar, preservando la versión actual.
- `node --check server/index.js`, `node --check portal/live.js` y `git diff --check` pasan. Revisión estática; no borré registros ni conecté a PostgreSQL.

### Ronda 738 · Evitar la solicitud CORS al abrir el portal como archivo

- La captura coincide con `portal/index.html` abierto mediante `file://`: el navegador intenta cargar `live.js` como módulo y lo bloquea antes de que el usuario pueda seguir el aviso. Quité la referencia estática al módulo de las páginas de entrada y ahora `file-protocol.js` lo inyecta solo cuando el origen es HTTP o HTTPS. Al abrir con doble clic, se muestra el aviso sin solicitar el módulo; las rutas del servidor siguen cargándolo.
- `node --check portal/file-protocol.js` y `git diff --check` pasan. No usé navegador ni base de datos; la comprobación del comportamiento en Chromium queda pendiente.

### Ronda 739 · Verificar la carga del módulo bajo la CSP del portal

- Revisé la política efectiva del backend: `script-src 'self'` permite el `file-protocol.js` y el módulo `live.js` del mismo origen; no hace falta habilitar scripts inline ni ampliar dominios. El checkpoint de las rondas 730–739 reúne el control de cuentas activas, fechas, presentación de fechas, borrado concurrente y esta corrección del modo `file://`.
- `node --check server/index.js`, `node --check portal/live.js`, `node --check portal/file-protocol.js` y `git diff --check` pasan. La consola del navegador sigue pendiente de comprobación visual.

### Ronda 740 · Comprobar el aviso de apertura directa en Brave

- Abrí `portal/index.html` desde `file://` en Brave. La hoja `live.css` presenta la página con su diseño, el aviso explicativo y el formulario; la interfaz ya no queda como en la captura. Como el HTML no declara `live.js` y `file-protocol.js` solo lo agrega con protocolo HTTP/HTTPS, la causa CORS de la captura queda eliminada por construcción. No usé credenciales ni envié formularios.
- No hay servidor Node escuchando en `localhost:3000`, así que no comprobé el módulo/API en una sesión servida. El mensaje de View Transition no se pudo inspeccionar en consola; la página del portal no declara `@view-transition`.

### Ronda 741 · Alinear la participación del portal en transiciones entre páginas

- El sitio público declara `@view-transition{navigation:auto}` en `css/motion-plus.css`, mientras que ambas páginas nuevas del portal comparten `portal/live.css` y no optaban por la transición. Según la documentación de Chrome, los dos documentos deben participar para que se ejecute una transición entre páginas. Añadí el opt-in al CSS compartido del portal y lo deshabilité cuando el dispositivo solicita movimiento reducido.
- Verificación estática del alcance: `index.html` y `app.html` cargan `live.css`, el sitio público conserva su regla, y `git diff --check` pasa. No pude reproducir/confirmar el mensaje exacto en consola; el servidor local no está iniciado.

### Ronda 742 · Auditar errores y protección de formularios del portal

- Revisé el cliente API y el manejador compartido de formularios. Las respuestas HTTP fallidas se muestran como alerta junto al formulario y reciben foco; los errores de conexión no exponen detalles internos; el botón queda deshabilitado durante el envío y la navegación bloquea descartar un guardado en curso o cambios no confirmados. No encontré una omisión concreta que amerite cambiar este flujo.
- `node --check portal/live.js` y `git diff --check` pasan. Auditoría estática; no envié formularios ni conecté a PostgreSQL.

### Ronda 743 · Invalidar confirmaciones antiguas al editar comunicados

- El portal conserva recibos de lectura por `record_id`; editar el título, texto, destinatarios o metadatos del mismo comunicado dejaba esas confirmaciones asociadas a una versión que el usuario todavía no había leído. Ahora el servidor compara esos campos dentro de la transacción y borra los recibos solo si alguno cambió y la actualización pasó el control de versión. La lectura concurrente y la edición quedan serializadas por el bloqueo del registro.
- `node --check server/index.js` y `git diff --check` pasan. No se editaron comunicados ni recibos reales; la transacción requiere validación posterior con PostgreSQL.

### Ronda 744 · Verificar el ciclo de vida de los recibos de lectura

- Revisé la estructura SQL y los caminos de lectura/edición/borrado: `receipts` tiene clave única por usuario y comunicado; la confirmación bloquea el comunicado con `FOR SHARE`; la edición bloquea el mismo registro con `FOR UPDATE`, borra los recibos obsoletos tras actualizar y el borrado de comunicado los elimina por FK en cascada. La bitácora conserva eventos históricos separados del estado actual del recibo. El control evita que una edición concurrente se cuele entre la comparación y la invalidación.
- `node --check server/index.js` y `git diff --check` pasan. El esquema indica `metadata jsonb`; falta probar en PostgreSQL el comparador con metadata idéntica y distinta.

### Ronda 745 · Hacer visible en auditoría cuántas lecturas se invalidaron

- Reforcé la corrección de la ronda 743: al actualizar realmente un comunicado, el servidor cuenta las filas de recibos que invalida y registra el número en la misma acción de auditoría (`UPDATE comunicados; reset N read receipts`). No guarda identificadores de acudientes/estudiantes en esa acción. Si no había confirmaciones que invalidar, registra el evento de actualización normal.
- `node --check server/index.js` y `git diff --check` pasan. La restricción SQL de auditoría permite acciones de hasta 512 bytes; el evento queda muy por debajo. Falta revisar la transacción con PostgreSQL.

### Ronda 746 · Comprobar privacidad de eventos de confirmación

- Contrasté el nuevo evento con la vista y la pantalla de auditoría: el runtime registra solo el número de recibos invalidados junto al ID del comunicado; no añade usuarios afectados ni contenido. La consulta administrativa expone `action`, actor numérico, ID relacionado y fecha, y solo administración puede leerla. El valor no rebasa el límite de 512 bytes de la acción.
- Revisión estática de escritura, vista y renderizado; `node --check server/index.js`, `node --check portal/live.js` y `git diff --check` pasan. No hay PostgreSQL disponible para comprobar la salida real de la vista.

### Ronda 747 · No revocar sesiones si una edición de cuenta no cambia nada

- En la administración de usuarios, el backend eliminaba todas las sesiones incluso al guardar exactamente los mismos campos. Ahora solo revoca sesiones si `changedFields` contiene al menos un cambio real. Cambios de nombre, correo, rol, estado o contraseña siguen cerrando sesiones; cambios concurrentes continúan serializados por el bloqueo de la cuenta.
- Revisé también la operación de asignaciones: ambas rutas bloquean primero la misma fila de usuario, así que una reasignación y un cambio de rol no se cruzan. `node --check server/index.js` y `git diff --check` pasan; no usé cuentas ni sesiones reales.

### Ronda 748 · Contrastar política de contraseñas en UI y servidor

- Comparé alta/edición de usuarios, login, cambio de contraseña, validación compartida y bootstrap del primer administrador. Creación, cambio administrativo y cambio propio exigen 12–128 caracteres; login acepta hasta 128 para poder autenticar cuentas existentes; las contraseñas se guardan con sal aleatoria y scrypt. No encontré una discrepancia de límites ni una ruta que persista texto plano.
- Revisión estática de `server/validation.js`, `server/security.js`, `server/index.js`, `server/bootstrap-admin.js` y formularios del portal. `node --check` de los archivos de servidor relevantes y `git diff --check` pasan; no utilicé credenciales ni ejecuté pruebas.

### Ronda 749 · Publicar checkpoint de las rondas 740–749

- El diff contiene el aviso/arranque del portal verificado en Brave, la participación del portal en transiciones respetando movimiento reducido, invalidación de confirmaciones al editar comunicados con conteo en auditoría y evitar revocar sesiones cuando una edición de cuenta no cambia campos. Incluye este registro; no incluye datos de usuarios ni secretos.
- `git diff --check`, `node --check server/index.js`, `node --check portal/live.js` y `node --check portal/file-protocol.js` pasan. La validación con PostgreSQL sigue pendiente; publicaré el checkpoint tras confirmar que la rama remota no avanzó.

### Ronda 750 · Rechazar campos inesperados en asignaciones

- Revisé el flujo de alta/retiro de asignaciones: bloquea cuenta y perfil dentro de la transacción, revoca sesiones al cambiar acceso y el formulario envía solo los dos identificadores necesarios. El servidor ahora también rechaza explícitamente cualquier campo adicional en `POST`/`DELETE /api/assignments`, igual que los otros endpoints de escritura.
- `node --check server/index.js` y `git diff --check` pasan. Revisión estática, sin cambiar asignaciones ni consultar una base real.

### Ronda 751 · Auditar descargas CSV de notas y asistencia

- Revisé ambas exportaciones del portal: convierten cada celda en texto CSV entre comillas y duplican comillas internas; neutralizan `=`, `+`, `-` o `@` incluso tras espacios/caracteres de control para reducir inyección de fórmulas. Notas y asistencia exportan únicamente las filas visibles y describen el alcance; la interfaz advierte que son consultas no oficiales y contienen datos personales.
- No encontré una diferencia de sanitización que justifique cambiar una de las rutas. `node --check portal/live.js`, `node --check portal/grades-view.js` y `git diff --check` pasan; no descargué datos ni ejecuté pruebas.

### Ronda 752 · Comprobar el límite de la consulta de calificaciones

- Seguí los filtros desde el formulario hasta el API y exportación: el servidor autoriza el perfil y filtra estudiante/materia/periodo antes del límite; trae como máximo 201 para detectar desbordamiento; la vista descarta inválidas, limita a 200 y avisa si hay más. Gráfica, tablas, impresión y CSV usan el mismo conjunto visible, y los textos explican que no es un boletín ni necesariamente incluye registros anteriores.
- No encontré discrepancia entre el conteo, los filtros ni el alcance declarado. `node --check portal/grades-view.js`, `node --check portal/live.js` y `git diff --check` pasan. Revisión estática, sin estudiantes ni notas reales.

### Ronda 753 · Auditar el alcance del módulo de pagos sintético

- Revisé permisos, consulta paginada, validación y presentación: docencia/estudiante no pueden leer pagos; tesorería recibe nombres/IDs necesarios y la consulta queda filtrada por perfil para acudientes; el servidor limita el monto a COP enteros entre 1 y 1.000.000.000, restringe estados/fechas y fija la moneda COP. El módulo advierte que es demostrativo, no procesa pagos ni genera comprobantes o saldos oficiales; no ofrece exportación financiera.
- No encontré una exposición o afirmación financiera engañosa que requiera cambio. `node --check server/index.js`, `node --check server/validation.js`, `node --check portal/live.js` y `git diff --check` pasan. Revisión estática, sin transacciones reales.

### Ronda 754 · Revisar la paginación de pagos

- Contrasté `GET /api/records/pagos` y el paginador del portal: el servidor consulta por ID descendente con 201 filas de sondeo, entrega máximo 200 y usa el último ID visible como cursor; el cliente conserva cursores por página, valida la forma de la respuesta y etiqueta dirección/cantidad visibles sin inventar un total. Crear un pago reinicia la paginación.
- No encontré mezcla de páginas ni una afirmación de total completo. `node --check server/index.js`, `node --check portal/live.js` y `git diff --check` pasan. Revisión estática sin sesión financiera ni datos reales.

### Ronda 755 · Contrastar alta/edición financiera con constraints SQL

- Comparé validación Node, campos del formulario y constraints SQL: COP entero positivo con tope, estado enumerado, fecha ISO de calendario y metadatos desconocidos rechazados. La regla temporal del estado se aplica en el servidor usando Bogotá; el esquema estático no intenta codificar una condición que cambia con la fecha. El acceso de escritura sigue restringido por rol y perfil.
- No encontré discrepancia entre edición, creación y persistencia. `node --check server/index.js`, `node --check server/validation.js` y `git diff --check` pasan. Revisión estática; no se insertaron pagos.

### Ronda 756 · Auditar errores del módulo financiero

- Seguí las rutas de pago y el manejador HTTP: validaciones esperadas devuelven mensajes de dominio acotados; errores de PostgreSQL/runtime responden 503 genérico con request ID y el servidor registra solo el código técnico, sin consulta, parámetros ni datos financieros. Los permisos denegados no confirman si otro perfil tiene pagos.
- No encontré una respuesta que revele detalles internos o de otro estudiante. `node --check server/index.js`, `node --check server/safe-error.js` y `git diff --check` pasan. Revisión estática, sin provocar fallos ni operar pagos.

### Ronda 757 · Registrar los campos financieros modificados

- Las ediciones de pagos antes aparecían en auditoría como `UPDATE pagos`, sin distinguir si cambiaron título, perfil, monto, vencimiento o estado. Ahora el servidor compara esos campos bajo el bloqueo transaccional del registro y guarda solo la lista de nombres cambiados en la acción de auditoría; no copia montos, fechas ni otros valores. Si no cambió ningún campo, registra `none`.
- `node --check server/index.js` y `git diff --check` pasan. La consulta de comparación requiere validación sintáctica/funcional con PostgreSQL; no se modificaron pagos reales.

### Ronda 758 · Verificar eventos de alta, edición y eliminación financiera

- Confirmé que creación y eliminación de pagos registran actor y `record_id`; las ediciones añaden el nombre de cada campo alterado, y cambios de comunicado registran cuántas confirmaciones se invalidaron. La vista administrativa presenta actor, fecha, acción e ID relacionado; no incluye valores de pago ni texto del comunicado. El límite de 512 bytes cubre el tamaño de las acciones generadas.
- Revisión estática de rutas, SQL y vista. `node --check server/index.js` y `git diff --check` pasan. La gramática/comportamiento de la consulta JSONB/ARRAY sigue pendiente de un PostgreSQL real.

### Ronda 759 · Publicar checkpoint de las rondas 750–759

- El checkpoint reúne validación estricta de asignaciones, auditorías de filtros/calificaciones y módulo financiero, y detalle de campos alterados en auditoría de pagos sin almacenar sus valores. Incluye el registro de rondas 750–758; no contiene secretos ni datos de usuarios.
- `node --check server/index.js`, `node --check server/validation.js`, `node --check server/safe-error.js`, `node --check portal/live.js`, `node --check portal/grades-view.js` y `git diff --check` pasan. Falta verificar en PostgreSQL la consulta de campos modificados; no se usaron datos financieros reales.

### Ronda 760 · Endurecer la comprobación de sesión activa

- La consulta periódica de sesión ahora tiene límite de 10 segundos, detecta respuestas HTTP fallidas y reintenta después de un corte breve. Al volver a una pestaña también revisa el tiempo inactivo/expiración y comprueba la sesión; el servidor sigue siendo la autoridad para rechazar solicitudes y aplicar el límite de 30 minutos/8 horas.
- `node --check portal/live.js` y `git diff --check` pasan. Revisión estática: no se probaron expiraciones temporales en navegador ni contra una base activa.

### Ronda 761 · Auditar caché de páginas privadas y API

- Revisé encabezados en respuestas correctas y de error: el middleware pone `private, no-store` en `/portal` y `/api`; los archivos públicos mantienen caché corta, y páginas 404/login de error llevan `no-store`. La política se establece antes de enrutar, así que también cubre datos de sesión y API JSON.
- No encontré una respuesta privada que permita caché compartida o persistente. Revisión estática; no se modificó código ni se probaron proxies de producción.

### Ronda 762 · Mejorar la respuesta ante un cierre de sesión fallido

- El botón «Salir» ahora evita una promesa rechazada sin manejar: se desactiva mientras el servidor revoca la sesión y, ante error de red/servidor, muestra un mensaje claro y permite reintentar. El cierre solo se confirma y redirige cuando el endpoint responde con éxito; 401 sigue redirigiendo por la capa API.
- `node --check portal/live.js` y `git diff --check` pasan. No se probaron llamadas contra una base de datos activa ni pérdida artificial de red.

### Ronda 763 · Auditar revocación tras cambios de usuario y permisos

- Seguí las rutas administrativas: cambios reales de nombre/correo/rol/estado/contraseña eliminan las sesiones de la cuenta dentro de la transacción; cambios de asignación también las eliminan. El servidor vuelve a validar usuario activo, sesión y rol dentro de las operaciones sensibles, y evita desactivar al último administrador activo.
- No encontré un cambio de privilegio que conserve una sesión anterior. Revisión estática de SQL y rutas; no se modificó código ni se probaron carreras concurrentes con PostgreSQL.

### Ronda 764 · Revalidar sesión tras un cambio de contraseña ambiguo

- Si la solicitud de cambio de contraseña falla, el portal ahora consulta `/api/me` antes de conservar la pantalla privada. Una sesión revocada o que no se puede confirmar redirige al acceso; una sesión todavía válida conserva el mensaje de error original para corregir o reintentar.
- `node --check portal/live.js` y `git diff --check` pasan. No se simuló pérdida de respuesta ni revocación en navegador/backend activo.

### Ronda 765 · Distinguir sesión vencida de sesión no confirmada

- El acceso muestra mensajes distintos cuando la sesión sí venció y cuando la interfaz no logró confirmar su estado tras un cambio de contraseña. Esto evita atribuir a expiración una posible falla de red o una respuesta perdida.
- `node --check portal/live.js` y `git diff --check` pasan. Mensajes revisados estáticamente; no se reprodujeron ambos estados en navegador.

### Ronda 766 · Fallar de forma segura ante vencimiento inválido

- El guard de sesión ya no inventa una expiración local de ocho horas si la fecha enviada por `/api/me` falta o no se puede parsear. En ese caso borra la vista privada y vuelve al acceso con un mensaje de sesión no confirmada.
- `node --check portal/live.js` y `git diff --check` pasan. Se verificó el camino por inspección estática; el API activo ya entrega `expires_at`, pero no se manipuló una respuesta en navegador.

### Ronda 767 · Vaciar la vista privada al recibir una sesión inválida

- La capa API ahora borra el documento del portal inmediatamente al recibir un 401, antes de iniciar la redirección al acceso. Se evita que los datos que ya estaban renderizados sigan visibles durante la transición; la condición solo se activa en la app autenticada.
- `node --check portal/live.js` y `git diff --check` pasan. Revisión estática, sin provocar un 401 en un navegador conectado.

### Ronda 768 · Comprobar sesión al reanudar una pestaña

- Al volver a una pestaña visible, la comprobación de sesión ocurre si la última verificación fue hace al menos 30 segundos, en vez de esperar cinco minutos. `pageshow` y `visibilitychange` comparten el mismo límite para reducir solicitudes duplicadas; una sesión revocada recibe 401 y limpia el documento privado.
- `node --check portal/live.js` y `git diff --check` pasan. No se simularon pestañas suspendidas/revocación en runtime.

### Ronda 769 · Publicar checkpoint de las rondas 760–769

- Reúne el endurecimiento de comprobación/reanudación de sesión, vaciado de la vista ante 401, manejo del cierre y cambio de contraseña con errores ambiguos, y la auditoría de caché y revocación administrativa. No incluye datos reales ni secretos.
- `node --check portal/live.js` y `git diff --check` pasan. Verificado el remoto antes de publicar: la rama no estaba adelantada ni atrasada; las comprobaciones de flujo de autenticación siguen siendo estáticas.

### Ronda 770 · Auditar la creación del administrador inicial

- Revisé `db:bootstrap-admin`: está limitado a producción, rechaza secretos como argumentos, separa roles de runtime y migración, exige migraciones/checksums y restricción de auditoría válidos, verifica tablas de aplicación vacías bajo bloqueo, crea un solo admin y registra la acción en la misma transacción. Los mensajes operativos evitan imprimir secretos.
- No encontré una vía para crear otro administrador mediante el bootstrap ni reutilizarlo sobre una base poblada. `node --check server/bootstrap-admin.js` y `git diff --check` pasan; sin conexión a la base de producción.

### Ronda 771 · Revisar rate limit del inicio de sesión

- Confirmé que producción acepta IP cliente solo desde la dirección exacta del proxy confiable, el ejemplo Nginx reemplaza `X-Real-IP`, y `isIP` rechaza valores inválidos. Se limitan 50 intentos por IP y 10 por combinación IP/correo en ventana de 15 minutos; las claves se guardan con HMAC, cuyo secreto exige 32 caracteres y rechaza el valor local en producción. El barrido elimina filas vencidas por lotes.
- Riesgo residual: una fuente distribuida puede repartir intentos contra una cuenta; no agregué bloqueo por correo porque permitiría que terceros bloqueen la cuenta de la víctima. Conviene planear MFA/alertas o mitigación adaptativa antes de producción. Revisión estática; no se generó tráfico ni se probó con proxy real.

### Ronda 772 · Auditar limpieza de sesiones e intentos vencidos

- El barrido usa índices por `expires_at`, borra lotes limitados a 1.000 filas por tabla y utiliza `SKIP LOCKED` para convivir con otras instancias. Login y temporizador comparten una promesa; ante error no adelanta el momento de última limpieza y puede reintentar. El intervalo se detiene durante el cierre ordenado.
- No hallé una carrera que invalide sesiones activas o duplique trabajo sin límite. `node --check server/index.js` y `git diff --check` pasan. Revisión estática; no se observó el plan SQL ni carga con PostgreSQL real.

### Ronda 773 · Revisar exposición y acceso de health checks

- El endpoint público expone solo `{ok:true}` o error genérico; detalles de readiness se limitan en logs por causa y se asocian a request ID. El chequeo consulta una instantánea compartida por 2 segundos, limita por IP y acota el mapa en memoria. `/internal/health` exige loopback y Nginx de ejemplo lo bloquea; en producción las demás rutas requieren proxy confiable y HTTPS.
- No encontré filtración de configuración ni bypass público en las rutas revisadas. `node --check server/index.js` y `git diff --check` pasan. Revisión estática; falta validar topología real del VPS/proxy.

### Ronda 774 · Auditar respuestas y logs de errores

- Revisé middleware HTTP, driver PostgreSQL, limpieza, readiness, bootstrap y migraciones: los logs operativos guardan códigos acotados/request ID o mensajes fijos, no SQL, parámetros, credenciales ni objetos de error completos. Las respuestas 5xx son genéricas y llevan request ID; mensajes de validación son de dominio.
- No encontré una ruta que devuelva detalles internos o datos privados en errores. `node --check server/index.js`, `node --check server/bootstrap-admin.js` y `git diff --check` pasan. Revisión estática sin provocar fallas reales.

### Ronda 775 · Revisar solicitudes HTTP lentas e incompletas

- El cuerpo JSON/form tiene tope de 16 KiB incluso en streaming; request/header/socket tienen timeouts, concurrencia activa limitada y conexiones excedentes reciben 503 sin consultar DB. Nginx aplica cuerpo de 16 KiB y timeout de cuerpo de 15 s; pool/consulta/bloqueo PostgreSQL también tienen topes. El shutdown espera 20 s y luego cierra sockets restantes.
- No encontré una espera sin límite evidente. `node --check server/index.js` y `git diff --check` pasan. Inspección estática; no se ejecutaron pruebas de carga/slowloris.

### Ronda 776 · Rechazar solicitudes nuevas durante el apagado

- El callback HTTP ahora consulta `shuttingDown` antes de contar o procesar solicitudes. Peticiones que lleguen por conexiones existentes durante el cierre reciben 503, `Retry-After`, `no-store` y cierre de conexión; no alcanzan el handler ni PostgreSQL. Las solicitudes que ya estaban activas continúan con el cierre ordenado existente.
- `node --check server/index.js` y `git diff --check` pasan. Revisión de control de flujo, sin señal SIGTERM ni tráfico concurrente en runtime.

### Ronda 777 · Auditar liberación del cupo HTTP

- El cupo se libera solo cuando termina el handler y la respuesta emite `finish` o `close`; esto contempla un cliente desconectado mientras Node aún espera la operación, y evita decrementar dos veces con una bandera idempotente. Las respuestas rechazadas antes de incrementar no afectan el contador.
- No encontré una ruta que deje el cupo retenido tras completarse handler/respuesta. `node --check server/index.js` y `git diff --check` pasan. Revisión estática; no se simuló desconexión de cliente.

### Ronda 778 · Auditar traversal del servidor de archivos

- La ruta se decodifica una sola vez; caracteres no permitidos, `..`, extensiones desconocidas y recursos del portal fuera de una lista explícita se rechazan. `path.resolve` exige contención en raíz y `realpath` debe coincidir con el candidato (comparación sin distinción de mayúsculas en Windows), lo que niega symlinks/junctions que apunten fuera.
- No encontré traversal alcanzable por HTTP en el código revisado. `node --check server/index.js` y `git diff --check` pasan. Revisión estática, sin crear symlinks ni lanzar peticiones malformadas contra el servidor.

### Ronda 779 · Publicar checkpoint de las rondas 770–779

- Este checkpoint agrupa la revisión del bootstrap admin, rate limit, limpieza de autenticación, health checks, respuestas/logs de errores, recursos HTTP, ciclo de apagado, liberación de cupos y contención de rutas estáticas. Incluye el rechazo 503 de solicitudes recibidas mientras el servidor se apaga.
- `node --check server/index.js`, `node --check server/bootstrap-admin.js`, `node --check server/security.js` y `git diff --check` pasan. Las auditorías de runtime/proxy/PostgreSQL quedan indicadas como pendientes donde corresponde.

### Ronda 780 · Auditar tipos MIME de archivos estáticos

- Los tipos se resuelven desde una lista cerrada para HTML/JS/CSS, imágenes y fuentes; `X-Content-Type-Options: nosniff` se fija globalmente antes del enrutamiento. SVG solo se entrega como `image/svg+xml` bajo CSP de origen propio y no existe ruta de carga de archivos de usuario.
- No encontré una extensión desconocida que pueda servir contenido activo con MIME arbitrario. `node --check server/index.js` y `git diff --check` pasan. Revisión estática, sin probar encabezados por HTTP.

### Ronda 781 · Auditar errores 404 y rutas locales

- Archivos/rutas inexistentes devuelven mensajes fijos o páginas 404 estáticas; no interpolan el nombre de ruta ni la ruta resuelta del disco. `ENOENT` no se registra como error interno, y las páginas 404 usan `no-store` y `noindex` bajo la política de seguridad común.
- No encontré filtración de paths del servidor en respuestas o logs. `node --check server/index.js` y `git diff --check` pasan. Revisión estática; no inspeccioné una respuesta HTTP real.

### Ronda 782 · Auditar cabeceras y cookies de producción

- CSP distingue sitio público de portal/API; producción añade `upgrade-insecure-requests`. HSTS está en Node y Nginx con `always`; Nginx oculta duplicados de HSTS/`nosniff`/frame/referrer y conserva la CSP del backend. Cookie de sesión usa `HttpOnly`, `SameSite=Strict`, ocho horas y en producción `Secure` con nombre `__Host-`.
- No encontré una política más débil entre proxy y Node en la configuración revisada. `node --check server/index.js` y `git diff --check` pasan. Revisión estática, pendiente comparar encabezados del despliegue real.

### Ronda 783 · Auditar IDs de solicitud y contrato de errores 5xx

- El backend genera request ID aleatorio, lo devuelve en `X-Request-ID` y también en JSON 5xx; el log interno correlaciona ID/código técnico sin cuerpo, IP, correo, SQL ni datos académicos. Respuestas por saturación incluyen ID y `Retry-After`; apagado informa estado genérico y también evita detalles internos.
- No encontré discrepancia entre la respuesta y el dato seguro de diagnóstico ni exposición de información del usuario. `node --check server/index.js` y `git diff --check` pasan. Revisión estática sin errores provocados en runtime.

### Ronda 784 · Auditar Origin y CSRF de escrituras

- La API limita métodos a GET/POST/PUT/DELETE; toda mutación exige `Origin` exactamente igual al `APP_ORIGIN`, luego una sesión vigente y su token CSRF almacenado. El cliente envía ambos; la cookie añade `SameSite=Strict`. No hay CORS permisivo que amplíe el origen.
- No encontré una escritura autenticada que evada estos controles. `node --check server/index.js` y `git diff --check` pasan. Revisión estática; no se enviaron solicitudes CSRF desde navegador externo.

### Ronda 785 · Auditar integridad y permisos de tareas entregadas

- La entrega solo permite rol estudiante; bloquea la tarea, exige que el perfil coincida con la sesión y revalida la asignación antes de escribir. La FK compuesta exige que tarea, estudiante y módulo coincidan; eliminar una tarea tiene cascada para entregas, y cambiar de estudiante se rechaza si ya hay entregas.
- No encontré ruta de acceso cruzado ni registro huérfano en el flujo revisado. `node --check server/index.js` y `git diff --check` pasan. SQL/race review estática; no se validó la FK contra PostgreSQL.

### Ronda 786 · Auditar aislamiento del módulo de pagos

- Docente y estudiante reciben 403 para pagos; tesorería solo puede consultar el módulo financiero; administración/coordinación tienen alcance institucional; acudientes se filtran mediante `student_access`. La consulta devuelve hasta 200 por página (más una fila de sondeo), y la constraint de `records` exige estudiante para pagos.
- No encontré lectura de pagos ajenos por consulta directa ni registros de pago sin perfil. `node --check server/index.js` y `git diff --check` pasan. Revisión estática; sin cuentas ni pagos reales en PostgreSQL.

### Ronda 787 · Auditar fechas y estado de pagos

- El API valida fechas calendario ISO y calcula el día actual con `America/Bogota`, no con la zona del navegador/proceso. Vencido requiere vencimiento anterior a hoy; pendiente exige hoy o futuro. Monto es entero COP positivo hasta 1.000 millones; la interfaz aclara que «pagado» es un estado manual, no evidencia de transacción.
- No encontré desfase de zona horaria entre reglas del servidor y mensajes de la UI. `node --check server/validation.js`, `node --check portal/live.js` y `git diff --check` pasan. Revisión estática sin ejecutar casos de medianoche.

### Ronda 788 · Auditar alcance de listas y exportaciones financieras

- El módulo de pagos no ofrece descarga; presenta los datos como sintéticos/no oficiales y pagina en bloques de 200 con navegación sin afirmar un total. Las exportaciones disponibles para notas/asistencia informan filtros y cantidad visible, protegen celdas CSV ante fórmulas y recuerdan el manejo privado del archivo.
- No encontré una exportación que sugiera un estado financiero completo ni mezcle páginas. `node --check portal/live.js`, `node --check portal/grades-view.js` y `git diff --check` pasan. Revisión estática; no se descargaron datos.

### Ronda 789 · Publicar checkpoint de las rondas 780–789

- Agrupa auditorías de MIME/404/rutas, encabezados/cookies, trazabilidad de 5xx, CSRF/Origin, integridad de entregas, acceso financiero, fechas COP/Bogotá y alcance de exportaciones. Conserva las limitaciones de validación runtime en cada ronda.
- `node --check server/index.js`, `node --check server/validation.js`, `node --check portal/live.js`, `node --check portal/grades-view.js` y `git diff --check` pasan. Se revisará el remoto antes de publicar.

### Ronda 790 · Auditar ediciones concurrentes de registros

- PUT y DELETE requieren versión entera cargada por el cliente, bloquean el registro y condicionan la modificación/eliminación a esa versión. Una segunda edición concurrente que llega con versión vieja no pisa los datos: recibe 409. Pagos usa el mismo control, y las tareas vuelven a comprobar cambios de perfil bajo bloqueo.
- No encontré sobrescritura silenciosa de registros en estas rutas. `node --check server/index.js` y `git diff --check` pasan. Revisión estática; no se ensayó concurrencia en PostgreSQL.

### Ronda 791 · Evitar sobrescritura concurrente de cuentas

- Añadí `users.version` con migración `013_users_version.sql`. La lista administrativa expone la versión y el formulario la devuelve al editar; bajo bloqueo, el API compara con la versión actual y rechaza formularios obsoletos con 409 antes de sobrescribir. Los cambios reales incrementan la versión y revocan sesiones; un guardado sin cambios conserva versión/sesiones y se informa correctamente en la UI.
- `node --check server/index.js`, `node --check portal/manage-users.js` y `git diff --check` pasan. La migración no se aplicó a ninguna base y no se probaron conflictos concurrentes con PostgreSQL.

### Ronda 792 · Auditar concurrencia de asignaciones de acceso

- Las mutaciones bloquean la fila objetivo de usuario y la de estudiante; tras esperar, verifican nuevamente rol, estado, vínculo de estudiante y asignaciones actuales. Las operaciones de rol/estado también bloquean el usuario, la clave primaria compuesta impide duplicados y un cambio real de vínculo revoca sesiones dentro de la transacción.
- No hallé una ruta de carrera que asigne una cuenta inactiva/no compatible ni deje acceso duplicado. `node --check server/index.js` y `git diff --check` pasan. Análisis estático; sin PostgreSQL concurrente.

### Ronda 793 · Hacer que readiness verifique `users.version`

- El health check ya compara el ledger de migraciones, pero ahora además verifica que `users.version` exista con tipo `integer`, `NOT NULL` y default `1`. Si esa columna se elimina o altera fuera de las migraciones, readiness devuelve 503 con causa interna acotada en vez de anunciar servicio listo mientras la edición de usuarios falla.
- `node --check server/index.js` y `git diff --check` pasan. SQL revisado estáticamente; no se ejecutó en PostgreSQL.

### Ronda 794 · Revisar campos del API administrativo de usuarios

- `GET /api/users` devuelve solo ID, nombre, correo, rol, estado y versión; no expone hashes. PUT exige versión y la validación rechaza campos no permitidos; el campo de contraseña es opcional al editar. Ajusté el mensaje de éxito para diferenciar creación, cambio con cierre de sesiones y guardado sin cambios.
- `node --check server/index.js`, `node --check portal/manage-users.js` y `git diff --check` pasan. Revisión estática, sin cuentas activas.

### Ronda 795 · Acotar overflow de `users.version`

- La migración 013 añade `users_version_positive` (`version >= 1`) como `NOT VALID`; la 014 la valida en un paso separado para no mantener el lock fuerte del cambio de tabla durante el escaneo. Readiness exige la constraint exacta y validada, además del tipo/default/not-null de la columna. Si el contador llega al máximo de `integer`, una edición que cambiaría datos devuelve 409 legible en vez de desbordar a 500.
- `node --check server/index.js` y `git diff --check` pasan. No se aplicó la migración ni se ejecutó el SQL en PostgreSQL.

### Ronda 796 · Habilitar corrección segura de perfiles

- La pantalla de asignaciones ahora muestra los perfiles con acción «Editar perfil»; antes `editStudent()` existía, pero no había forma de abrirla desde la interfaz. Administración recibe la versión del perfil en la lista y el formulario la envía al guardar.
- Añadí `students.version` con constraint positiva en dos migraciones (`015` y `016`), y readiness exige tipo, default, `NOT NULL` y constraint validada. El PUT compara versión bajo bloqueo y responde 409 cuando el formulario quedó obsoleto; solo incrementa en cambios reales y controla el límite entero. La auditoría sigue registrando campos modificados sin sus valores.
- `node --check server/index.js`, `node --check portal/manage-users.js` y `git diff --check` pasan. Migraciones no aplicadas; no se probó concurrencia ni el flujo en PostgreSQL/navegador.

### Ronda 797 · Quitar transición entre documentos del portal

- La hoja `portal/live.css` optaba por View Transitions automáticas entre páginas, aunque el portal no necesita esa transición entre documentos. Al abrir HTML con `file://` el navegador bloquea módulos por CORS y esa navegación puede interrumpir la transición; quité el opt-in del portal para eliminar el error de estado abortado sin afectar su navegación interna.
- `node --check portal/file-protocol.js`, `node --check portal/live.js` y `git diff --check` pasan. Confirmé que la hoja del portal ya no declara `@view-transition`; la apertura local sigue siendo solo una pantalla informativa y el portal funcional requiere Node/PostgreSQL por HTTP.

### Ronda 798 · Contrastar la captura con el cargador actual

- `portal/index.html` enlaza `live.css` por ruta relativa, y esta importa `portal-fonts.css`; las hojas y fuentes referenciadas existen. El servidor permite servir las hojas del portal y las fuentes locales bajo `assets/fonts` por HTTP.
- `portal/file-protocol.js` solo crea la etiqueta de `live.js` para `http:`/`https:`; si se abre el código actual por `file://`, no debería intentar importar el módulo y sí debería mostrar el aviso. El error de la captura no coincide con ese cargador actual; no se puede atribuir su origen solo con la captura.
- La política del navegador de esta sesión rechazó abrir una URL `file://`, así que no hice una reproducción visual ni cambié el CSS sin evidencia. Para revisar el portal funcional, usar `npm start` y `http://localhost:3000/portal/index.html`. Inspección estática de rutas/archivos; sin navegador ni servidor ejecutados.

### Ronda 799 · Publicar checkpoint de las rondas 790–799

- Checkpoint de las rondas 790–799: control de versiones en registros, cuentas y perfiles; readiness de esquema; revisión de asignaciones/pagos/fechas/exportaciones; corrección accesible de perfiles; retirada del opt-in de View Transitions del portal; diagnóstico documentado de apertura `file://`.
- Validación estática: `node --check server/index.js`, `node --check portal/manage-users.js`, `node --check portal/live.js`, `node --check portal/file-protocol.js` y `git diff --check` pasan. Las migraciones 013–016 siguen pendientes de aplicar en una base; no se hicieron pruebas de runtime ni de navegador.

### Ronda 800 · Auditar carga de la pantalla de acceso

- Confirmé que `portal/index.html` incluye `file-protocol.js` como script diferido; el aviso para `file://` aparece de forma predeterminada y el script solo agrega `live.js` cuando `location.protocol` es HTTP o HTTPS. La API requiere el mismo origen, documentado en `NODE-POSTGRES.md`.
- El error CORS de la captura no se puede reproducir desde el flujo actual del repositorio y sugiere que el navegador está viendo una copia/versión distinta o desactualizada; la causa exacta queda sin verificar. El intento de inspección visual fue bloqueado por la política de URL del navegador para `file://`, así que no hice cambios visuales especulativos.
- Confirmación estática: archivos CSS/módulos presentes, rutas relativas correctas, `node --check portal/file-protocol.js` y `git diff --check` pasan. Para resolver la discrepancia se debe abrir con `npm start` y comparar la ruta HTTP `/portal/index.html`; si el error persiste, la consola y URL HTTP permitirán ubicar el recurso que intenta cargar.

### Ronda 801 · Buscar perfiles para edición

- En Asignaciones añadí un filtro accesible para la lista de perfiles: encuentra por nombre, grado, sede o código, ignora diferencias de mayúsculas y tildes, anuncia el número de coincidencias y muestra un estado vacío si no hay resultados. La búsqueda local solo cambia los perfiles visibles; el filtro de cuentas/asignaciones permanece independiente.
- La lista conserva el acceso «Editar perfil» y los nombres/campos se crean como texto, no HTML. `node --check portal/manage-users.js` y `git diff --check` pasan. Revisión estática; falta verificar interacción real con teclado/lector de pantalla y una lista extensa en navegador.

### Ronda 802 · Evitar anuncios duplicados al filtrar

- Revisé carga/error/vacío de Asignaciones: la carga marca `aria-busy`, los errores dan botón Reintentar y el estado sin vínculos permanece visible. En el nuevo filtro de perfiles, el contador y el mensaje vacío se anunciaban a la vez en dos regiones vivas. Dejé el contador como único anuncio accesible y el mensaje visual vacío como presentacional, para evitar repetición en lectores de pantalla.
- `node --check portal/manage-users.js` y `git diff --check` pasan. Es una revisión del DOM/ARIA estática; falta comprobar el anuncio con un lector de pantalla real.

### Ronda 803 · Conservar resultado al reabrir Asignaciones

- Al guardar un perfil, `beginView()` limpiaba el estado mientras se recargaba Asignaciones; por eso el aviso «sin cambios» y el éxito con actualización parcial fallida desaparecían. Ahora `assignments()` devuelve si terminó en la vista vigente y esos mensajes se muestran después del render solo cuando no hubo navegación a otra vista. Los errores de carga siguen mostrando su propio estado con Reintentar.
- `node --check portal/manage-users.js` y `git diff --check` pasan. Revisión estática de las rutas de retorno y del cambio de vista; no se simuló latencia/red ni interacción en navegador.

### Ronda 804 · Conservar avisos de cambios en asignaciones

- La recarga de Asignaciones ahora distingue vista obsoleta, carga correcta y error de carga. Tras corregir perfiles, crear vínculos o retirarlos, el aviso de cambio solo se publica si Asignaciones sigue siendo la vista actual; si la escritura se guardó pero el refresco falla, el estado aclara que el cambio ocurrió y que hay que recargar la lista. Así el mensaje no tapa un error ni aparece sobre otra sección.
- `node --check portal/manage-users.js` y `git diff --check` pasan. Revisión estática; falta simular fallos de red y navegación concurrente en navegador.

### Ronda 805 · Reducir campos redundantes en vínculos

- Revisé los contratos de `GET /api/students` y `GET /api/assignments`: ambos requieren sesión; los vínculos son exclusivos de administración. Tesorería recibe solo ID/nombre de estudiantes, los roles restantes quedan restringidos a sus perfiles asignados, y únicamente administración recibe versión del perfil. La consulta de vínculos incluía además `user_role`, que la interfaz no consume y que ya obtiene de `/api/users`; retiré ese campo redundante.
- `node --check server/index.js`, búsqueda estática de consumidores de `user_role` y `git diff --check` pasan. No se consultó una base activa ni se probó cada rol en runtime.

### Ronda 806 · Dar salida directa a los estados sin elegibles

- Si faltaban cuentas activas elegibles, Asignaciones solo mostraba Volver; si también faltaban perfiles, el mensaje ocultaba una de las dos causas. Ahora informa cada ausencia y ofrece crear directamente una cuenta asignable o un perfil, según corresponda. El botón Vincular sigue deshabilitado hasta tener ambas opciones.
- La lista vacía de vínculos conserva el formulario de creación y su mensaje; el filtro sin coincidencias muestra contador accesible con mensaje visual no duplicado. `node --check portal/manage-users.js` y `git diff --check` pasan. Estados revisados estáticamente, sin cuentas de prueba ni navegador.

### Ronda 807 · No perder confirmaciones al volver a Usuarios

- Crear/editar usuario y crear perfil regresaban a Usuarios después de guardar. Los avisos de alta/guardado se enviaban antes o sin esperar la carga, y `beginView()` podía borrarlos. `users()` ahora informa carga correcta, error o vista obsoleta; los avisos se presentan después del render y solo si sigue vigente. Si la escritura se guardó pero falló la recarga, el aviso lo explica y convive con el error visible.
- Los errores del formulario siguen dentro del formulario, con `role=alert` y foco en el mensaje; los datos quedan en el formulario para corregir/reintentar. `node --check portal/manage-users.js` y `git diff --check` pasan. Revisión estática; sin prueba de red/teclado real.

### Ronda 808 · Aclarar la cuenta opcional al crear perfil

- Contrasté el formulario con `POST /api/students`: el servidor solo vincula cuentas activas con rol estudiante y crea el vínculo de acceso dentro de la misma transacción; la interfaz filtra cuentas ya asignadas y permite crear perfil sin cuenta. Cuando no había elegibles, el selector mostraba solo «Sin cuenta» y su contador podía decir «1 opción disponible», ambiguo. Ahora explica ese caso y que la asociación se puede hacer después desde Asignaciones; cuando sí hay opciones, aclara el significado de «Sin cuenta» y el manejo del historial existente.
- `node --check portal/manage-users.js` y `git diff --check` pasan. La validación de reglas es estática, sin base activa ni pruebas de asignación concurrente.

### Ronda 809 · Publicar checkpoint de las rondas 800–809

- Este checkpoint reúne la auditoría de carga local del portal, búsqueda de perfiles, anuncios ARIA, persistencia de mensajes y estados vacíos, coherencia de asignaciones, el contrato de cuenta opcional, reducción del campo redundante de rol y protección contra retornos obsoletos al fallar la recarga.
- En la revisión final añadí guardas en los `catch` de refresco de perfil/estudiante: si el usuario ya navegó a otra sección mientras fallaba `refreshStudents()`, el flujo no lo devuelve automáticamente a Usuarios o Asignaciones.
- `node --check server/index.js`, `node --check portal/manage-users.js`, `node --check portal/live.js`, `node --check portal/file-protocol.js` y `git diff --check` pasan. No se ejecutó PostgreSQL ni validación interactiva; las migraciones 013–016 requieren aplicarse por `npm run db:migrate` en la instalación.

### Ronda 810 · Buscar cuentas en el panel administrativo

- Añadí búsqueda local al listado de Usuarios por nombre, correo, rol, estado e ID. El contador anuncia coincidencias; el mensaje sin resultados queda como alternativa visual no duplicada en lectores de pantalla. Los resultados conservan los datos existentes y su acción Editar; el estado sin cuentas conserva la opción de crear la primera.
- `node --check portal/manage-users.js` y `git diff --check` pasan. El filtro trabaja sobre la respuesta completa ya cargada por el API; no implementa paginación ni reduce tráfico. Falta interacción real con teclado/lector de pantalla y validación con un listado grande.

### Ronda 811 · Paginar y buscar usuarios desde PostgreSQL

- La búsqueda del panel de Usuarios ya es global y keyset-paginada: `GET /api/users?q=…&after=…` valida parámetros, limita la búsqueda a 120 caracteres, consulta hasta 101 filas para entregar 100 y usa ID ascendente como cursor. La búsqueda literal incluye nombre, correo, rol, estado e ID; normaliza mayúsculas y acentos frecuentes del español. La forma existente `GET /api/users` sin parámetros conserva su respuesta de lista para los selectores administrativos actuales.
- La interfaz busca tras 250 ms, invalida respuestas de búsquedas anteriores, conserva cursores por página y expone navegación anterior/siguiente con estado accesible. Al guardar una cuenta, vuelve a buscarla por el correo nuevo para que un cambio de correo no deje al usuario fuera de la lista visible.
- `node --check server/index.js`, `node --check portal/manage-users.js` y `git diff --check` pasan. No se ejecutó PostgreSQL; el contrato SQL y cursores requieren verificación runtime antes de uso productivo. Otros selectores todavía usan el endpoint legacy completo y quedan como trabajo de escalabilidad.

### Ronda 812 · Endurecer búsqueda con entradas especiales

- Cerré la búsqueda de usuarios contra parámetros repetidos (`q`/`after`) y caracteres de control C0/DEL, que no deben llegar como texto al driver PostgreSQL. La coincidencia continúa literal (`strpos`, sin comodines SQL), ahora normaliza vocales latinas con acento circunflejo, grave, diéresis, tilde y la `ñ`; verifiqué estáticamente que cada carácter fuente tenga exactamente un destino. Cursor se limita a ID serial entero positivo, máximo 2.147.483.647; búsqueda a 120 caracteres.
- `node --check server/index.js`, comprobación de correspondencia de 27 caracteres y `git diff --check` pasan. La semántica de `translate/strpos` y filtros requiere confirmación en PostgreSQL runtime, aún no disponible.

### Ronda 813 · Reintentar la página de usuarios que falló

- Revisé el cambio de filtro, cursores al volver de edición y respuestas de solicitudes obsoletas: el contador de secuencia descarta páginas atrasadas, y la búsqueda nueva reinicia cursor/índice; guardar una cuenta reinicia la consulta al correo actualizado. Encontré que un error al abrir una página posterior dejaba el botón Reintentar apuntando a la página anterior, porque el índice solo se confirma tras la respuesta. Ahora el reintento captura el cursor e índice originales de esa solicitud.
- `node --check portal/manage-users.js` y `git diff --check` pasan. Revisión de transiciones de estado estática; no se simularon respuestas HTTP concurrentes en navegador.

### Ronda 814 · Ubicar cargas completas en los selectores administrativos

- La vista Usuarios ya opta a búsqueda/paginación, pero `assignments()` continúa llamando `GET /api/users` sin parámetros y `createStudent()` carga todas las cuentas y todos los vínculos para construir un selector. Estos consumidores son solo de gestión y pueden migrarse de forma explícita; otras rutas del Portal siguen esperando la respuesta legacy completa y deben conservarla hasta adaptar sus contratos.
- `/api/users` exige administración y su ruta paginada ya maneja búsqueda/cursor. La opción de cuenta en perfil requiere además filtrar cuenta estudiante activa sin vínculo; el selector de asignaciones necesita acotar a roles elegibles. No hice cambios en esta ronda de revisión. Confirmación por búsqueda estática; falta medir volumen real de cuentas y asignaciones.

### Ronda 815 · Filtrar cuentas elegibles en PostgreSQL

- Amplié el endpoint paginado con `eligible=assignment` y `eligible=unassigned-student`. El primero devuelve cuentas activas de docente/acudiente y estudiante sin vínculo ya usado; el segundo, solo cuentas estudiante activas sin `student_access` ni `students.user_id`. Ambos se combinan con búsqueda global/cursor para que los selectores no tengan que descargar usuarios y filtrar toda la tabla en el navegador.
- La forma legacy sin parámetros permanece igual; filtros inválidos/repetidos se rechazan. `node --check server/index.js` y `git diff --check` pasan. Falta validar el contrato y las subconsultas de elegibilidad con PostgreSQL activo; el cliente aún no usa los filtros.

### Ronda 816 · Conectar selectores administrativos a búsqueda remota

- Añadí `remoteUserSelect`: busca con debounce, carga hasta 100 opciones por página desde el servidor, permite «Cargar más», evita duplicar IDs, descarta respuestas obsoletas y reintenta con el cursor de la página que falló. La opción vacía de perfil sigue siendo seleccionable; el selector requerido de asignaciones exige una cuenta válida.
- `assignments()` ya no descarga todas las cuentas: pide solo cuentas elegibles y conserva la consulta de estudiantes/vínculos necesaria para la lista. `createStudent()` dejó de descargar todas las cuentas y vínculos, y busca solo cuentas estudiante activas no vinculadas. El empty state de asignaciones ofrece crear cuenta asignable si el filtro vacío no devuelve ninguna.
- `node --check portal/manage-users.js`, `node --check server/index.js` y `git diff --check` pasan. No se probaron PostgreSQL ni interacciones concurrentes en navegador; otros consumidores aún pueden usar `GET /api/users` legacy.

### Ronda 817 · Eliminar la respuesta ilimitada de usuarios

- Confirmé que los dos clientes activos del portal usan búsqueda/cursor y los selectores administrativos usan filtros elegibles; ninguno necesita `GET /api/users` sin parámetros. El endpoint ahora exige la misma respuesta acotada a 100 filas incluso en la primera página, y rechaza parámetros desconocidos, repetidos o entradas inválidas. Se añadió cobertura de integración para comprobar el rechazo de la respuesta sin paginación, el contrato de la primera página y parámetros duplicados.
- `node --check server/index.js`, `node --check server/integration.test.js` y `git diff --check` pasan. La prueba de integración requiere servidor local con PostgreSQL y no se ejecutó aquí; consumidores externos/antiguos de la API deben migrar a la forma paginada.

### Ronda 818 · Revisar índices y límites del selector

- Verifiqué en migraciones que `student_access` tiene clave primaria `(user_id, student_id)`, índice inverso `(student_id, user_id)` y `students.user_id` es único. Las subconsultas de elegibilidad por `user_id` cuentan con índices existentes, por lo que esta ronda no agrega una migración redundante.
- Queda medir `EXPLAIN ANALYZE` y latencia con una base PostgreSQL de volumen representativo; la lista de perfiles y vínculos en Asignaciones todavía se carga completa y debe ser el siguiente análisis de escalabilidad. La revisión de índices fue estática.

### Ronda 820 · Auditar la carga de perfiles antes de limitarla

- Revisé los consumidores de `/api/students`: además de Asignaciones, `portal/live.js` mantiene el catálogo global para Inicio, módulos académicos y formularios de edición/creación. Por eso no es seguro añadir un límite silencioso a esa ruta ni paginarla sin adaptar los formularios dependientes. Asignaciones también descarga todos los vínculos y arma filtros locales; el siguiente cambio debe dar a administración rutas paginadas explícitas de perfiles/vínculos, con búsqueda y navegación, conservando el contrato de catálogo para los módulos actuales hasta migrarlos con una estrategia de selección completa.
- No cambié comportamiento en esta ronda. Evidencia: referencias de `/students` en `portal/live.js` y `portal/manage-users.js`, endpoint por rol en `server/index.js`; estado de Git limpio al iniciar. La lista completa sigue siendo un límite de escalabilidad conocido, no un defecto corregido.

### Ronda 821 · Rechazar filtros no admitidos en perfiles

- `GET /api/students` y `GET /api/assignments` rechazan query strings, ya que aún no ofrecen búsqueda/paginación. Añadí comprobaciones de integración para consultas con parámetros desconocidos en ambas rutas. Las respuestas y el acceso por rol permanecen iguales cuando se llaman sin parámetros.
- `node --check server/index.js`, `node --check server/integration.test.js` y `git diff --check` pasan. La integración real no se ejecutó; sigue pendiente migrar Asignaciones a endpoints paginados explícitos y adaptar las pantallas dependientes antes de limitar listas.

### Ronda 822 · Validar el cursor de pagos

- `GET /api/records/pagos` acepta ahora únicamente un `before` sin duplicados; parámetros desconocidos o cursores repetidos se rechazan con 400. Añadí cobertura de integración para ambos casos, manteniendo el uso actual del paginador.
- `node --check server/index.js`, `node --check server/integration.test.js` y `git diff --check` pasan. Falta ejecutar la prueba contra PostgreSQL local; solo se verificó sintaxis y diff.

### Ronda 823 · Validar el cursor de auditoría

- `GET /api/audit` ahora rechaza parámetros distintos de `before` y cursores repetidos, conservando su paginación descendente existente. La prueba de integración cubre query desconocida y cursor duplicado junto con las rutas administrativas revisadas en rondas previas.
- `node --check server/index.js`, `node --check server/integration.test.js` y `git diff --check` pasan. La integración requiere PostgreSQL local y no se ejecutó en esta ronda.

### Ronda 824 · Validar parámetros por módulo académico

- Los GET de colecciones de registros ahora permiten solo los parámetros reconocidos por el módulo: cursor en pagos, filtros de asistencia, filtros de notas, o cursor/paginación en módulos paginados. Rechazan filtros desconocidos y parámetros repetidos. Agregué aserciones de integración para query no reconocida en asistencia y cursor duplicado en tareas; se conserva el conjunto actual de filtros de la interfaz.
- `node --check server/index.js`, `node --check server/integration.test.js` y `git diff --check` pasan. Sin runtime PostgreSQL no se ejecutó la integración; queda verificar que otros clientes no dependan de parámetros ignorados.

### Ronda 825 · Cerrar parámetros del resumen de tareas

- El endpoint `GET /api/dashboard/tasks` ahora rechaza query strings porque el resumen aún no implementa filtros. Añadí una aserción de integración contra un parámetro desconocido. Confirmé que los filtros válidos enviados por el frontend para notas y asistencia permanecen dentro de las listas permitidas de la ronda 824.
- `node --check server/index.js`, `node --check server/integration.test.js` y `git diff --check` pasan. La prueba requiere una instancia local del portal con PostgreSQL; no se ejecutó.

### Ronda 826 · Rechazar query strings en acciones de registro

- Las acciones de registro con sufijo (`read`, `submit`) ahora rechazan query strings, dado que no implementan opciones. Añadí una aserción para la consulta de entrega con parámetro desconocido; la comprobación ocurre antes de buscar/leer el registro.
- `node --check server/index.js`, `node --check server/integration.test.js` y `git diff --check` pasan. No se ejecutó el servidor con PostgreSQL.

### Ronda 827 · Declarar rutas de autenticación sin parámetros

- Login, perfil de sesión, cierre de sesión y cambio de contraseña ahora rechazan query strings. Se agregaron aserciones de integración para `/me`, logout y password con parámetros desconocidos; login usa el mismo guard antes de procesar el cuerpo o tocar el limitador.
- `node --check server/index.js`, `node --check server/integration.test.js` y `git diff --check` pasan. Pruebas reales de sesión/credenciales no ejecutadas en esta ronda.

### Ronda 828 · Cubrir query inválida en login

- Añadí una comprobación de integración directa para `POST /api/auth/login?unexpected=1`; verifica que el servidor rechace la URL antes de procesar credenciales. Las verificaciones autenticadas de `/me`, logout y cambio de contraseña también están incluidas en el flujo de integración.
- `node --check server/index.js`, `node --check server/integration.test.js` y `git diff --check` pasan. La integración todavía requiere una instancia de prueba con PostgreSQL.

### Ronda 829 · Cerrar el contrato de autenticación y cursores

- Revisé el diff y confirmé guardas efectivos en login, `/me`, logout y cambio de contraseña. Al auditar cursores de registros detecté que `before` podía llegar sin `paged=1` y quedar ignorado; ahora esa combinación se rechaza y añadí cobertura de integración junto al cursor duplicado.
- `node --check server/index.js`, `node --check server/integration.test.js` y `git diff --check` pasan. No se ejecutó integración PostgreSQL; el checkpoint agrupa rondas 820–829.

### Ronda 830 · Añadir búsqueda paginada de perfiles de administración

- Añadí `GET /api/admin/students?q=&after=` para administración: devuelve hasta 100 perfiles, `hasMore` y cursor por ID; busca literalmente por código, nombre, grado o sede con normalización de acentos, valida parámetros repetidos/controles y niega a otros roles. El catálogo global `/api/students` conserva su contrato para los módulos académicos existentes.
- La integración ahora comprueba el formato y tope de página, acceso no administrativo y rechazo de parámetros duplicados. Siguiente paso: conectar el selector de Asignaciones a esta ruta y luego paginar la lista visual; aún no hay consumidor de frontend.

### Ronda 831 · Conectar el selector de perfil a búsqueda remota

- El selector de estudiante al crear una asignación ya usa `/api/admin/students`: búsqueda con 250 ms de espera, cursor por páginas de 100, botón «Cargar más perfiles», reintento y descarte de respuestas atrasadas. La confirmación usa los datos de la opción seleccionada; no hace otra consulta completa para validar el nombre.
- `node --check portal/manage-users.js` pasa. Asignaciones aún trae la colección global de estudiantes para su lista visual y descarga todos los vínculos; falta paginar ambas secciones antes de reducir esas cargas.

### Ronda 832 · Paginar el listado de perfiles administrativos

- Asignaciones ya consulta el primer bloque por `/api/admin/students` y renderiza perfiles en grupos de 100. El filtro busca en el servidor; botones anterior/siguiente usan cursores de ID, muestran progreso/errores y ofrecen reintento. La vista dejó de cargar el catálogo global `/api/students` completo para mostrar y seleccionar perfiles, reduciendo consultas y nodos en esa pantalla.
- El portal mantiene el catálogo global para los módulos académicos donde todavía se necesita. La lista de vínculos en Asignaciones sigue completa y queda como siguiente límite de escala. Validación de sintaxis y diff pendiente al cierre de esta ronda.

### Ronda 833 · Añadir consulta paginada de asignaciones

- Añadí `GET /api/admin/assignments?q=&after=` con búsqueda por nombres, correos, grados, sedes e identificadores; responde 100 vínculos por página usando cursor compuesto `(user_id, student_id)` y el orden de la clave primaria de `student_access`. Solo administración puede consultarla; cursor compuesto, controles, duplicados y filtros se validan.
- Agregué comprobaciones de integración para permisos, tope/forma de página y cursor malformado. La ruta todavía no está conectada a la vista; se hará en la siguiente ronda. Falta ejecutar SQL en PostgreSQL para confirmar tipos/cursor en runtime.

### Ronda 834 · Conectar vínculos a búsqueda paginada

- Asignaciones ya carga la lista inicial desde `/api/admin/assignments?q=` y presenta los resultados en páginas de 100, con búsqueda por cuenta/estudiante, cursores compuestos, anterior/siguiente y reintento. Retirar acceso conserva la confirmación y vuelve a cargar la vista para mostrar el estado actual.
- La pantalla ya no descarga el array completo de `/api/assignments`; tanto perfiles como vínculos se consultan paginados en administración. `node --check server/index.js`, `node --check portal/manage-users.js`, `node --check server/integration.test.js` y `git diff --check` pasan. La consulta SQL y cursor compuesto aún necesitan probarse con PostgreSQL real.

### Ronda 835 · Cubrir límites del cursor compuesto

- Extendí integración de `/api/admin/students` y `/api/admin/assignments` para búsquedas sobre 120 caracteres y cursor compuesto por encima del máximo integer de PostgreSQL. Estos casos verifican límites que complementan el tope de 100, el permiso por rol y la estructura de página.
- `node --check server/integration.test.js` y `git diff --check` pasan. Las aserciones todavía requieren ejecución con la instancia PostgreSQL de integración.

### Ronda 836 · Verificar disponibilidad de PostgreSQL local

- Revisé `package.json`, `.env.example` y el entorno: el proyecto tiene `npm run db:migrate` y la integración condicionada por `BHS_TEST_ORIGIN`; no hay comando `psql` instalado y `docker ps` confirma que no hay daemon de Docker accesible. No ejecuté pruebas ni intenté levantar servicios en esta ronda.
- El endpoint nuevo y su integración quedan estáticamente comprobados; la validación de SQL, cursor compuesto y resultados requiere un entorno PostgreSQL activo.

### Ronda 837 · Retirar listado ilimitado de vínculos

- La búsqueda completa del repositorio no encontró consumidores de `GET /api/assignments` sin parámetros fuera del servidor. Tras migrar Asignaciones a `/api/admin/assignments`, el endpoint antiguo ahora responde 400 indicando usar la ruta paginada, en vez de serializar todos los vínculos. Las operaciones POST/DELETE permanecen en `/api/assignments`.
- Añadí comprobación de integración para evitar que vuelva a habilitarse la lectura ilimitada. Los consumidores del portal ya usan la ruta nueva; los externos deberán migrar.

### Ronda 838 · Validar páginas antes de renderizar

- Los consumidores administrativos nuevos verifican que `items` sea arreglo de máximo 100, `hasMore` sea booleano y coherente con `nextAfter`, y que el cursor corresponda al último resultado (ID de perfil o pareja de ID de vínculo). Si el contrato cambia o se corrompe, muestran error/reintento sin avanzar la paginación.
- `node --check server/index.js`, `node --check portal/manage-users.js`, `node --check server/integration.test.js` y `git diff --check` pasan. PostgreSQL permanece sin validar en runtime.

### Ronda 839 · Publicar checkpoint 830–839

- Este checkpoint integra las rutas administrativas paginadas de perfiles y vínculos, búsqueda/cursores en Asignaciones, validación del contrato de respuesta y retiro del GET ilimitado de vínculos; también registra la falta de entorno PostgreSQL local.
- Chequeos estáticos de servidor, cliente, integración y diff pasan. La consulta real con PostgreSQL y el recorrido interactivo del selector/listas quedan pendientes.

### Ronda 840 · Omitir búsqueda textual en páginas iniciales

- Ajusté las consultas paginadas de perfiles y asignaciones: cuando `q` está vacío, el SQL ya no normaliza y compara textos por cada fila. Los resultados y cursores mantienen el mismo orden; las búsquedas con término siguen usando coincidencia literal y normalización de acentos.
- La mejora reduce trabajo en la carga inicial, aunque la búsqueda no vacía sigue siendo un recorrido textual y se debe medir con PostgreSQL representativo antes de estimar capacidad.

### Ronda 841 · Asegurar respuestas administrativas sin caché

- Verifiqué que las rutas `/api/*` reciben `Cache-Control: private, no-store` antes de despachar; agregué aserción de integración para la respuesta paginada de vínculos, que contiene datos personales y escolares. No hizo falta añadir una cabecera local duplicada.
- `node --check server/integration.test.js` pasa. La aserción requiere el entorno de integración; no se ejecutó PostgreSQL en esta ronda.

### Ronda 842 · Optimizar el primer listado de usuarios

- La primera página de Usuarios también omite ahora la normalización/comparación textual cuando `q` está vacío; la búsqueda escrita y filtros por elegibilidad conservan su comportamiento. Alinea el caso común con las nuevas rutas paginadas de perfiles y vínculos.
- La consulta mantiene el cursor por ID y límite 101 para entregar 100. La ganancia necesita medición con PostgreSQL; sin datos representativos solo se confirma el cambio lógico y sintaxis.

### Ronda 843 · Validar también la página inicial

- Detecté que `validatedPage()` se usaba en cursores siguientes, pero la primera respuesta de perfiles y vínculos se renderizaba directamente. Ahora ambas respuestas iniciales pasan por la misma validación de máximo 100 filas, `hasMore`, cursor nulo/coherente y correspondencia con la última fila antes de construir la vista.
- `node --check portal/manage-users.js` pasa. No hay prueba de interfaz automatizada para simular contrato malformado; PostgreSQL y recorrido de navegador siguen pendientes.

### Ronda 844 · Confirmar consumidores legacy restantes

- Búsqueda estática confirma que Asignaciones ya no usa GET completo de vínculos: el viejo `/api/assignments` queda solo para POST/DELETE y su GET responde 400. `/api/students` continúa en `portal/live.js` para el catálogo global que alimenta inicio y módulos académicos; no se limita sin migrar esas pantallas.
- No cambié contrato en esta auditoría. El siguiente análisis de escala debe migrar el catálogo global a selección/paginación por módulo, preservando búsquedas, gráficas y formularios de todos los roles.

### Ronda 845 · Validar forma de cada fila administrativa

- Amplié la validación del cliente para revisar cada fila de las páginas iniciales y siguientes: perfiles requieren ID/version enteros positivos y nombre/grado/sede textuales; vínculos requieren ambos IDs positivos y ambos nombres textuales. Un registro parcial o corrupto pasa al estado de error/reintento, sin romper el renderizado ni la acción de retirar acceso.
- `node --check portal/manage-users.js` pasa. No se simuló respuesta malformada en navegador; la verificación de contrato SQL sigue pendiente de PostgreSQL.

### Ronda 846 · Comprobar continuidad del cursor en integración

- Extendí integración para verificar que `hasMore` corresponda a `nextAfter`, que las páginas con continuación tengan exactamente 100 filas y que el cursor coincida con la última fila: ID para perfiles y pareja de IDs para vínculos.
- `node --check server/integration.test.js` pasa. La comprobación necesita ejecutar la integración con PostgreSQL y más de 100 elementos para cubrir la rama de continuación.

### Ronda 847 · Validar también páginas de usuarios

- Extendí `validatedPage()` al listado de Usuarios y a los selectores remotos de cuentas: cada fila requiere ID/versión enteros positivos y campos de cuenta esperados, además de coherencia del cursor. La integración ahora comprueba la relación entre `hasMore` y `nextAfter` de `/api/users`.
- `node --check portal/manage-users.js` y `node --check server/integration.test.js` pasan. La rama real de más de 100 cuentas requiere PostgreSQL con suficientes filas.

### Ronda 848 · Fijar el esquema de fila de usuario

- Añadí a integración aserciones del esquema entregado por `/api/users`: `id`, `version`, `name`, `email`, `role` y `active` deben cumplir los tipos que el cliente paginado necesita para renderizar y editar.
- `node --check server/integration.test.js` pasa. La validación requiere base conectada y no se ejecutó en este entorno.

### Ronda 849 · Publicar checkpoint 840–849

- Este checkpoint agrupa optimización de búsquedas vacías, validación de páginas iniciales y siguientes para Usuarios/Perfiles/Asignaciones, contratos de respuesta y revisión de rutas legacy.
- Los chequeos estáticos de servidor, frontend, integración y diff pasan. El SQL de listados y las pruebas con más de 100 filas siguen pendientes de PostgreSQL; el entorno local no tiene `psql` ni daemon Docker activo.

### Ronda 850 · Revisar límites de conexiones PostgreSQL

- La API ya configura pool por proceso (`DB_POOL_MAX=10` por defecto, rango 1–50), conexión máxima de 5 s, `statement_timeout=15 s`, `lock_timeout=5 s` y `idle_in_transaction_session_timeout=30 s`. Estos límites protegen el VPS de consultas colgadas y transacciones ociosas; una sola instancia podría abrir hasta 50 conexiones si se configura al máximo, así que el valor debe coordinarse con el límite de conexiones del proveedor y el número de procesos Node.
- Las búsquedas con término siguen recorriendo texto; no agregué `pg_trgm` porque el repo no configura esa extensión y aún no se conoce el PostgreSQL destino ni sus privilegios. Medir `EXPLAIN ANALYZE` y decidir índice después de disponer del entorno real.

### Ronda 851 · Confirmar documentación operativa del pool

- Revisé `NODE-POSTGRES.md`: ya explica el presupuesto agregado como `DB_POOL_MAX × procesos/réplicas`, los tiempos de conexión/consulta/bloqueo y el límite de solicitudes activas. No dupliqué ese detalle; queda pendiente decidir los números tras elegir PostgreSQL y tamaño de VPS.

### Ronda 852 · Revisar límites de recursos del contenedor

- `compose.portal.yaml` ya aplica usuario no privilegiado, filesystem de solo lectura, límite de procesos, tmpfs y rotación de logs, pero no declara límites de CPU/memoria. No fijé cuotas arbitrarias sin conocer RAM/CPU del VPS y la convivencia con proxy/base de datos.
- Al elegir el VPS, definir cuotas para el proceso Node, pool HTTP/DB y alertas de OOM/CPU; verificar con carga representativa que las cuotas no corten solicitudes válidas.

### Ronda 853 · Revisar límites de tiempo HTTP

- Contrasté el timeout de recepción HTTP de Node (120 s) con Nginx (15 s para recepción del cuerpo) y el proxy de producción local. No cambié un límite sin datos: Nginx almacena cuerpos pequeños antes de enviarlos y el servicio Node solo acepta al proxy configurado en producción.

### Ronda 854 · Confirmar techo de cuerpos y cargas

- El portal admite cuerpos de hasta 16 KiB tanto en Nginx como en Node; no encontré carga de archivos ni una ruta de streaming que justifique elevarlo. Se conserva el límite actual.

### Ronda 855 · Revisar estructuras de rate limit en memoria

- El registro de consultas de salud tiene tope de 5.000 IPs y limpia ventanas vencidas cada minuto. El rate limit de autenticación se guarda en PostgreSQL con expiración y limpieza acotada; no encontré un mapa sin límite alimentado por clientes.

### Ronda 856 · Revisar exposición de métricas y logs

- Readiness es el único chequeo de salud y consulta la base con caché corta, límite por IP y acceso interno adicional para Docker. No hay endpoint público de métricas ni se exponen estadísticas del pool; no añadí uno que revele estado operacional sin autenticación.

### Ronda 857 · Documentar dimensionamiento del VPS

- Añadí a `RUNBOOK-OPERACION-SEGURA.md` un procedimiento para medir CPU, RAM, OOM, latencia, errores, conexiones PostgreSQL y saturación antes de fijar cuotas. Incluye el presupuesto de conexiones por proceso/réplica y advierte no prometer capacidad hasta probar en el VPS elegido.

### Ronda 858 · Revisar preparación del checkpoint

- El remoto `origin` coincide con `https://github.com/Jesussscy/BHS.git`; la próxima ronda cierra el bloque 850–859. Revisaré el diff y las comprobaciones estáticas antes de crear y subir el checkpoint.

### Ronda 860 · Auditar el aislamiento de roles PostgreSQL

- Revisé `server/setup.js`, `server/db.js`, las migraciones y readiness: producción exige roles distintos, dueño de esquema dedicado para migrar, runtime sin membresía/DDL ni acceso de lectura a la tabla base de auditoría. El proceso web rechaza que se filtre `MIGRATION_DATABASE_URL`.

### Ronda 861 · Detectar hueco de aprovisionamiento

- La guía describía con detalle los privilegios esperados, pero pedía crear roles sin dar una secuencia operativa inicial. Esto podía llevar a entregar el rol propietario al proceso web por confusión, debilitando la separación ya exigida por el código.

### Ronda 862 · Documentar creación de roles sin revelar claves

- Añadí a `NODE-POSTGRES.md` un flujo para una base nueva: roles distintos, `psql \password` interactivo, base dedicada, conexión, propiedad de `public` y revocación de `CREATE` a `PUBLIC`. No se incluyen contraseñas en SQL ni en comandos.

### Ronda 863 · Alinear el ejemplo con las validaciones del setup

- Contrasté el ejemplo con `databaseTarget`, `databaseUser` y las verificaciones de propietario/permisos en `server/setup.js`. La guía exige mismo servidor/puerto/base, dueño de `public` como rol migrador y runtime sin membresía de ese rol.

### Ronda 864 · Revisar restricciones de proveedores administrados

- La guía ahora señala que algunos proveedores pueden impedir crear roles o transferir el esquema; pide confirmar esas capacidades antes de contratar y no degradar al usar propietario como runtime. Para bases existentes, advierte preparar inventario, ventana y reversión.

### Ronda 865 · Verificar secretos y acceso de runtime

- El ejemplo `deploy/portal.env.example` usa `bhs_runtime`, y el runbook pasa `MIGRATION_DATABASE_URL` solo al trabajo efímero de migración/bootstrap. La nueva secuencia conserva esa separación y recomienda gestor de secretos y TLS verificado en conexiones remotas.

### Ronda 866 · Comprobar sintaxis documental y diff

- Revisé que los comandos `\password`, `CREATE DATABASE`, `GRANT CONNECT`, `ALTER SCHEMA` y `REVOKE CREATE` aparezcan legibles y en el orden operativo descrito. `git diff --check` pasa; no ejecuté SQL contra una base real.

### Ronda 867 · Confirmar límites de validación

- La guía explica el caso de base nueva y marca como controlado el cambio de propiedad en una base existente. No afirma que PostgreSQL administrado acepte esos comandos ni que el procedimiento haya sido ejecutado; eso depende del proveedor y del entorno real.

### Ronda 868 · Preparar checkpoint 860–869

- Los cambios de este bloque son documentación de aprovisionamiento, sin cambios de esquema ni permisos aplicados a bases externas. En la ronda 869 revisaré el diff final y subiré el checkpoint acordado.

### Ronda 869 · Cerrar checkpoint 860–869

- Revisé el diff de `NODE-POSTGRES.md` y el registro de rondas; `git diff --check` pasa. El bloque quedó listo para commit y push al remoto configurado.

### Ronda 870 · Verificar propiedad de `public` en PostgreSQL moderno

- Contrasté la guía con la documentación oficial: PostgreSQL 15+ asigna el esquema `public` nuevo a `pg_database_owner`, rol con membresía implícita del dueño de la base. La secuencia inicial necesitaba especificar quién debía ejecutar la transferencia.

### Ronda 871 · Aclarar quién cambia el dueño del esquema

- Actualicé `NODE-POSTGRES.md` para ejecutar `ALTER SCHEMA public OWNER TO bhs_migrator` conectado como el dueño de la base. Añadí el caso de bases antiguas/actualizadas donde `public` mantiene otro propietario y debe intervenir el DBA si el proveedor limita la operación.

### Ronda 872 · Precisar el requisito de `ALTER SCHEMA`

- La guía ahora indica que el rol que cambia el dueño debe tener membresía en el nuevo dueño y `CREATE` sobre la base; no propone convertir el rol runtime en propietario ni asignarle privilegios de clúster.

### Ronda 873 · Revisar creación de base fuera de transacción

- Añadí que `CREATE DATABASE` se ejecuta como sentencia independiente, fuera de un bloque de transacción, antes de otorgar conexión. Evita que un operador copie el ejemplo a una herramienta que envuelve todo en una transacción y falle.

### Ronda 874 · Confirmar procedimiento de contraseña interactiva

- Verifiqué en la documentación oficial de `psql` que `\password` solicita el secreto, lo cifra y evita que quede en claro en el historial, logs del servidor o comando ALTER ROLE visible. El ejemplo mantiene esta forma.

### Ronda 875 · Contrastar bootstrap con roles documentados

- `server/bootstrap-admin.js` usa el rol indicado por `MIGRATION_DATABASE_URL`, exige que sea distinto al runtime y dueño de `public`; inserta el primer administrador solo tras validar esquema y base vacía. La guía de despliegue ya pasa ese secreto solo al contenedor efímero.

### Ronda 876 · Revisar alcance del cambio operativo

- Los cambios solo describen la base nueva; no ejecuté `CREATE ROLE`, `CREATE DATABASE`, `ALTER SCHEMA` ni migraciones en un PostgreSQL real. Los permisos efectivos dependerán del proveedor contratado.

### Ronda 877 · Revisar referencia a proveedores administrados

- La documentación advierte verificar creación de roles, permisos de conexión y cambio de propiedad antes de elegir el proveedor. No asume que una cuenta “admin” administrada sea superusuario.

### Ronda 878 · Verificar el diff del checkpoint

- Comparé la secuencia actual con los checks de rol de `server/setup.js` y las variables del ejemplo de despliegue; `git diff --check` pasa. Queda el commit de las rondas 870–879.

### Ronda 879 · Cerrar la ronda 870–879

- Reordené el registro para mantener las rondas cronológicas y confirmé que el ejemplo distingue propiedad implícita de `public` en PostgreSQL 15+ de bases antiguas. La revisión final pasa `git diff --check`; listo para subir el checkpoint.

### Ronda 880 · Verificar MFA en el producto

- Revisé login (`server/index.js`), esquema/migraciones y frontend: la autenticación usa contraseña y sesión; no encontré implementación de TOTP, WebAuthn/passkeys ni MFA. El checklist pedía MFA para operadores, pero no advertía que la app aún no lo soporta.

### Ronda 881 · Corregir expectativa del runbook

- Actualicé `RUNBOOK-OPERACION-SEGURA.md`: declara que no hay MFA nativo y lo conserva como bloqueo antes de producción para roles privilegiados. Permite un control externo solo si cubre portal y API y bloquea el acceso directo al backend.

### Ronda 882 · Alinear puerta comercial con el estado real

- `LISTA-SALIDA-COMERCIAL.md` ahora pide implementar MFA o aplicar un control externo completo, y exige evidencia de que no puede eludirse por los endpoints/API. No presenta un control pendiente como capacidad ya disponible.

### Ronda 883 · Revisar recuperación de cuentas

- La API permite cambiar contraseña con clave actual y revoca sesiones activas; no ofrece recuperación automática por correo. La guía sigue exigiendo recuperación controlada y no promete que exista un flujo de autoservicio.

### Ronda 884 · Revisar alcance del control externo

- Una capa de acceso exterior solo sería aceptable si bloquea rutas API y puerto Node directo además de la interfaz; un MFA aplicado únicamente a la pantalla de acceso no protegería llamadas directas al backend.

### Ronda 885 · Confirmar separación de secretos de bootstrap

- El bootstrap consume `MIGRATION_DATABASE_URL` en proceso efímero, borra variables del admin antes de abrir conexión y no imprime credenciales. Las variables deben retirarse del entorno del operador tras ejecutarlo, según NODE-POSTGRES.

### Ronda 886 · Registrar dependencia de producción

- MFA sigue pendiente en código; no añadí un control a medias sin flujo de enrolamiento, desafío, recuperación, revocación y compatibilidad frontend. La salida comercial ahora refleja ese riesgo explícitamente.

### Ronda 887 · Revisar coherencia de documentación

- Contrasté el runbook y checklist con la ruta real de login y el endpoint de cambio de contraseña. `rg` no encontró implementaciones de TOTP, WebAuthn/passkeys o MFA en servidor/portal.

### Ronda 888 · Preparar checkpoint 880–889

- Los cambios de este bloque declaran una brecha real de seguridad en runbook y checklist, sin cambiar autenticación ni afectar sesiones existentes. Revisaré el diff en la ronda siguiente.

### Ronda 889 · Cerrar checkpoint 880–889

- La revisión de `git diff --check` pasa. `rg` confirmó que la referencia MFA aparece solo en documentación y no existe implementación en `server/` ni `portal/`; el checkpoint recoge la brecha de forma explícita.

### Ronda 890 · Auditar decodificación de cuerpos HTTP

- El parser convertía bytes con `Buffer.toString()`, que sustituye secuencias UTF-8 inválidas por `�`. Esto podía dejar que el validador procesara un texto distinto de los bytes recibidos en JSON o formularios.

### Ronda 891 · Rechazar UTF-8 malformado

- `server/index.js` ahora decodifica los cuerpos con `TextDecoder('utf-8', {fatal:true})`; un cuerpo inválido obtiene `400` y cierra la conexión de la misma manera que otros cuerpos rechazados.

### Ronda 892 · Mantener errores de cliente

- El error de decodificación se convierte explícitamente en `400` y no cae en la ruta genérica `503` de fallos internos. No se registran ni reflejan bytes o contenido sensible de la solicitud.

### Ronda 893 · Preservar el tratamiento del BOM

- Activé `ignoreBOM:true` para que un BOM no se quite silenciosamente y cambie la interpretación histórica del parser; JSON con BOM continúa rechazándose como sintaxis inválida.

### Ronda 894 · Confirmar límites existentes del parser

- La validación nueva ocurre después del límite de 16 KiB y de la comprobación de tipo de contenido, y antes de parsear JSON, detectar claves duplicadas o construir formularios. No se relajaron límites existentes.

### Ronda 895 · Revisar compatibilidad de Node

- El proyecto requiere Node 22 o superior y la imagen usa Node 24; `TextDecoder` está disponible en esos runtimes. No se añadió dependencia externa.

### Ronda 896 · Revisar gestión de cuerpos rechazados

- La función ya cierra conexión para entradas de tipo, tamaño y formato no aceptadas; el caso UTF-8 reutiliza `requestError(400, ...)` y mantiene el mismo camino de respuesta.

### Ronda 897 · Comprobación estática del parser

- `node --check server/index.js` y `git diff --check` pasan. No ejecuté pruebas ni una integración HTTP contra PostgreSQL.

### Ronda 898 · Preparar checkpoint 890–899

- El cambio es acotado al borde de entrada HTTP; revisaré el diff y guardaré el bloque en el próximo checkpoint.

### Ronda 899 · Cerrar checkpoint 890–899

- La revisión final confirma cambio en parser, registro de ronda y ausencia de nuevas dependencias. La sintaxis y el diff pasan; no se probó la ruta con un servidor conectado a base real.

### Ronda 900 · Revisar exportaciones y privacidad

- Revisé el API y los CSV activos de notas/asistencia: respuestas autenticadas llevan `private, no-store`; las exportaciones limitan el alcance visible, neutralizan celdas que iniciarían fórmulas y advierten que contienen información personal. No encontré una corrección concreta en ese flujo.

### Ronda 901 · Revisar textos que llegan a PostgreSQL

- La validación central aceptaba NUL escrito como escape JSON (`\u0000`) en varios campos. PostgreSQL no permite guardar el carácter de código cero en tipos `text`; esos valores alcanzaban la consulta y podían responder como error interno en vez de validación 400.

### Ronda 902 · Añadir detección reutilizable de NUL

- Añadí `hasNullByte` a `server/validation.js` para detectar el carácter NUL sin bloquear tildes, emojis, saltos de línea ni tabulaciones válidas.

### Ronda 903 · Validar campos comunes de texto

- El helper `text()` ahora rechaza NUL; cubre nombre/correo de usuario y materias usadas en metadatos. La validación de perfil también aplica la regla a nombre, grado y sede.

### Ronda 904 · Validar textos de registros académicos

- `validateRecord` rechaza NUL en título y detalle antes de abrir transacción; el contenido de entregas de tareas también se valida antes de tomar conexión SQL.

### Ronda 905 · Validar correo durante el login

- El endpoint de login ahora rechaza correo con NUL como credencial inválida 400 antes de construir la consulta PostgreSQL; la contraseña sigue admitiendo cualquier texto permitido por longitud porque se procesa con scrypt y no se almacena como `text`.

### Ronda 906 · Confirmar que no se generaliza a controles

- La corrección solo prohíbe U+0000, que PostgreSQL no puede almacenar en `text`; no recorta ni elimina controles silenciosamente y conserva la validación explícita existente de cada campo.

### Ronda 907 · Revisar alcance de parámetros SQL

- Recorrí los campos dinámicos enviados a PostgreSQL desde API: perfil, usuarios, correo de login, títulos/detalles, materias y entregas quedan cubiertos por validaciones; fechas/estados/IDs ya usan formatos cerrados. No se añadieron queries ni privilegios.

### Ronda 908 · Comprobación estática

- `node --check` pasa para `server/index.js`, `server/security.js` y `server/validation.js`; `git diff --check` pasa. No ejecuté pruebas automatizadas ni una conexión PostgreSQL.

### Ronda 909 · Cerrar checkpoint 900–909

- Revisaré el diff final y guardaré el checkpoint en `main`, como indicó el usuario. La rama local ya sigue `origin/main`.

### Ronda 910 · Auditar revocación de rol en lecturas admin

- Verifiqué que los cambios de cuenta eliminan sesiones y que cambios de asignación revocan las sesiones afectadas. Las consultas administrativas paginadas de perfiles, cuentas y asignaciones aún decidían acceso con el rol de la sesión cargado antes de ejecutar su SQL.

### Ronda 911 · Añadir lectura administrativa serializada

- Añadí `adminRead` en `server/index.js`: abre transacción, vuelve a validar actor y sesión mediante `lockActor`, exige que siga siendo admin, ejecuta la consulta y confirma antes de responder.

### Ronda 912 · Proteger el listado paginado de perfiles

- `GET /api/admin/students` ahora ejecuta su búsqueda bajo `adminRead`; un rol revocado antes de que se tome el bloqueo no puede usar la copia anterior de sesión para leer el directorio.

### Ronda 913 · Proteger la búsqueda paginada de usuarios

- `GET /api/users` usa el mismo guard transaccional para listar cuentas, correos, roles, estados y resultados de elegibilidad de asignación.

### Ronda 914 · Proteger la vista paginada de asignaciones

- `GET /api/admin/assignments` vuelve a validar la sesión actual dentro de la transacción que lee nombres y vínculos de estudiante/cuenta.

### Ronda 915 · Serializar lectura frente a cambios de cuenta

- `lockActor` mantiene bloqueada la fila del actor y la sesión activa hasta que termina la lectura; un cambio concurrente de rol/estado espera o la consulta se rechaza tras la revocación. Se conservan los límites y cursores de 100 elementos.

### Ronda 916 · Mantener consultas parametrizadas

- Los tres listados conservan SQL fijo y parámetros para búsqueda/cursor; `adminRead` recibe únicamente las consultas estáticas definidas por las rutas, no texto de SQL desde la solicitud.

### Ronda 917 · Comprobación estática

- `node --check server/index.js` y `git diff --check` pasan. No ejecuté una prueba concurrente ni una consulta contra PostgreSQL.

### Ronda 918 · Preparar checkpoint sobre `main`

- Confirmé que el worktree está en `main`, siguiendo `origin/main`. No abrí una rama paralela; el commit de la ronda 919 se publicará directamente en `main`.

### Ronda 919 · Cerrar checkpoint 910–919

- La revisión final confirma que las tres lecturas administrativas usan `adminRead` y que las mutaciones existentes mantienen sus propias transacciones. El alcance queda registrado para commit directo en `main`.

### Ronda 920 · Auditar lecturas protegidas por rol

- Revisé el listado de estudiantes y las lecturas de registros. Ambos autorizaban datos usando el rol cargado al iniciar sesión, aunque una modificación concurrente podía haber cambiado el rol o revocado la sesión.

### Ronda 921 · Serializar el listado de estudiantes

- `GET /api/students` ahora vuelve a validar actor y sesión dentro de una transacción, deriva de ese actor las columnas permitidas y mantiene el bloqueo hasta terminar la consulta.

### Ronda 922 · Serializar lecturas de registros

- `visible()` valida actor y sesión dentro de la transacción de lectura y decide permisos académicos/financieros y acceso global con el rol vigente. La consulta conserva filtros, paginación y parámetros actuales.

### Ronda 923 · Revisar rutas que consumen registros

- Las rutas de notas, asistencia, pagos, comunicados, tareas y otros módulos pasan por `visible()`. Las lecturas específicas de entrega y las mutaciones ya tenían una transacción propia con `lockActor`.

### Ronda 924 · Mantener límites de resultados

- Se conservaron los límites de 200/201 filas, cursor, filtro por perfil, periodo y materia; la corrección solo cambia la validación transaccional de permisos.

### Ronda 925 · Comprobación estática

- `node --check server/index.js` y `git diff --check` pasan. No se ejecutó una prueba de concurrencia ni una consulta contra PostgreSQL.

### Ronda 926 · Revisar impacto del bloqueo

- Las lecturas terminan confirmando o revirtiendo explícitamente su transacción y liberan el cliente en `finally`; la fila del actor/sesión queda protegida solo durante la consulta.

### Ronda 927 · Confirmar cambios del alcance

- El diff queda limitado a `server/index.js` y este backlog. No se cambiaron contratos de API, campos de respuesta ni datos institucionales.

### Ronda 928 · Preparar checkpoint

- El checkpoint se mantiene sobre `main`, según la instrucción del usuario de publicar allí los avances.

### Ronda 929 · Cerrar checkpoint 920–929

- Registré el endurecimiento de lecturas de perfiles y registros. Queda pendiente su verificación con PostgreSQL real y una prueba concurrente de revocación de rol/sesión.

### Ronda 930 · Revisar sincronía de permisos de interfaz

- Detecté que `GET /api/me` construía los módulos y acciones visibles con el rol copiado al iniciar sesión. El backend protegía las operaciones, pero la interfaz podía quedar mostrando permisos antiguos tras un cambio administrativo.

### Ronda 931 · Leer rol vigente en `/api/me`

- El endpoint ahora bloquea actor y sesión con `lockActor`, carga nombre/correo actuales y forma `modules`/`writable` desde el rol actual dentro de una transacción.

### Ronda 932 · Mantener contrato de respuesta

- Conservé las propiedades `user`, `csrf`, `sessionExpiresAt`, `modules` y `writable`; solo se actualiza su fuente para evitar que una sesión abierta conserve capacidades de interfaz obsoletas.

### Ronda 933 · Alinear autorización y presentación

- Las lecturas sensibles y los permisos de interfaz consultan ahora el rol vigente. La UI sigue siendo informativa: las rutas de escritura mantienen sus propias comprobaciones en servidor.

### Ronda 934 · Revisar límites de consulta

- La consulta adicional está acotada por el usuario y la sesión ya autenticados; no recibe identificadores desde parámetros de URL ni altera datos.

### Ronda 935 · Comprobación estática

- `node --check server/index.js` y `git diff --check` pasan. No se ejecutaron pruebas HTTP ni una lectura de PostgreSQL.

### Ronda 936 · Revisar concurrencia

- `lockActor` protege la fila de usuario y sesión hasta confirmar la respuesta calculada; una modificación concurrente espera o la lectura falla si la sesión ya no está activa.

### Ronda 937 · Revisar impacto funcional

- El cambio mantiene el esquema de respuesta de `/api/me`; las cuentas que no han cambiado conservan exactamente el mismo conjunto de módulos y capacidades.

### Ronda 938 · Preparar checkpoint

- El worktree continúa en `main`; el checkpoint se publicará directamente a `origin/main` de acuerdo con la instrucción del usuario.

### Ronda 939 · Cerrar checkpoint 930–939

- Registré la sincronización del rol del dashboard con el backend. La validación en runtime y con cambios concurrentes de rol queda pendiente de una instancia PostgreSQL disponible.

### Ronda 940 · Auditar artefactos de respaldo

- Revisé `bhs-backup-pre-fusion.tar` y `bhs-fusion.bundle`: son archivos locales ignorados por Git, no están rastreados, y el tar inspeccionado contiene recursos del portal, no archivos `.env` ni volcados SQL.

### Ronda 941 · Confirmar exclusión del contexto Docker

- Detecté que el `.bundle` local con historial Git quedaba dentro del contexto Docker. Añadí `*.bundle` a `.dockerignore`; junto con las exclusiones existentes, evita incluir `.env`, respaldos y artefactos históricos en la imagen.

### Ronda 942 · Revisar cierre del servicio

- El servidor maneja `SIGINT`/`SIGTERM`, deja de aceptar conexiones, espera las solicitudes activas y cierra el pool PostgreSQL antes de terminar.

### Ronda 943 · Auditar dependencias de producción

- `npm audit --omit=dev --audit-level=moderate` consultó el registro y reportó cero vulnerabilidades para el árbol de producción del lockfile actual.

### Ronda 944 · Mantener versiones verificadas

- No actualicé paquetes: el análisis no reportó avisos y no había una corrección de seguridad que justificara cambiar el lockfile.

### Ronda 945 · Revisar configuración DB

- `server/db.js` exige PostgreSQL, valida parámetros de pool y requiere `sslmode=verify-full` para bases remotas; el modo producción rechaza la contraseña local de demostración.

### Ronda 946 · Confirmar límites de despliegue

- `compose.portal.yaml` publica Node solo en loopback, usa filesystem de solo lectura, descarta capacidades y privilegios, y limita reinicio/logs/tiempo de cierre.

### Ronda 947 · Separar hallazgos de evidencia

- Las verificaciones anteriores son estáticas o del análisis del lockfile; no prueban el estado de un VPS ni una instancia PostgreSQL desplegada.

### Ronda 948 · Mantener bloqueos comerciales visibles

- La auditoría de dependencias no elimina los bloqueantes ya registrados en `LISTA-SALIDA-COMERCIAL.md`, entre ellos el flujo operativo de derechos de titulares, el despliegue TLS/MFA y la revisión independiente.

### Ronda 949 · Cerrar checkpoint 940–949

- Registré evidencia de artefactos, configuración del contenedor, apagado del servidor y dependencias sin avisos. No se modificaron versiones ni se presentaron estas comprobaciones como certificación o aprobación de producción.

### Ronda 960 · Revisar índices de tablas relacionadas

- Contrasté las consultas por `task_id` y `record_id` con el esquema. `receipts` y `submissions` tenían claves primarias compuestas cuyo primer campo no era el identificador usado por las operaciones de mantenimiento.

### Ronda 961 · Verificar el índice de intentos de login

- La revisión también confirmó que `server/migrations/003.sql` ya crea `login_attempts_expiry`. No añadí un índice redundante; corregí el hallazgo inicial antes de cambiar el esquema.

### Ronda 962 · Acelerar búsqueda de entregas por tarea

- Añadí índice `submissions_task_id(task_id)`, usado al impedir cambios de estudiante en tareas con entregas y al eliminar tareas por cascada.

### Ronda 963 · Acelerar recibos por comunicado

- Añadí índice `receipts_record_id(record_id)` para eliminar recibos cuando cambia un comunicado y al borrar un registro con cascada.

### Ronda 964 · Mantener claves existentes

- Los índices nuevos son auxiliares; no cambian restricciones únicas, claves foráneas, formato de datos ni consultas de API.

### Ronda 965 · Integrar con el flujo de migraciones

- La migración `017_record_child_lookup_indexes.sql` usa el prefijo numérico siguiente y `IF NOT EXISTS`; el cargador existente ordena y calcula checksum automáticamente.

### Ronda 966 · Revisar reversibilidad operacional

- La migración solo crea índices. Para revertirla en una instancia administrada se pueden borrar esos índices por nombre en una ventana de mantenimiento, sin modificar filas.

### Ronda 967 · Comprobación estática

- `git diff --check` pasa y los nombres de los índices coinciden con las dos tablas y columnas consultadas. No ejecuté `db:migrate` ni medí planes con datos PostgreSQL.

### Ronda 968 · Preparar checkpoint

- El cambio queda limitado a una migración aditiva y este backlog; se mantiene el envío directo a `main`.

### Ronda 969 · Cerrar checkpoint 960–969

- Quedó registrado el índice de búsqueda en las tablas hijas y la corrección del falso hallazgo sobre intentos de login. La efectividad real debe confirmarse con `EXPLAIN` en una base representativa.

### Ronda 970 · Priorizar seguimiento de derechos

- La lista de salida comercial marcaba como bloqueante la falta de solicitudes de titulares. Revisé los artículos 8, 14 y 15 de la Ley 1581 como contexto para construir una herramienta de seguimiento sin decidir por el colegio la verificación, la representación ni la retención.

### Ronda 971 · Delimitar el canal del prototipo

- La radicación se limita a cuentas autenticadas del portal; una solicitud sobre un estudiante requiere el perfil propio de la cuenta estudiante o una asignación del acudiente. Las personas sin cuenta siguen necesitando un canal institucional.

### Ronda 972 · Crear almacenamiento de casos

- La migración `018_privacy_requests.sql` añade solicitudes, estado/versionado, verificación manual, respuesta y eventos de gestión; las referencias restringen borrados de usuarios/perfiles con casos asociados.

### Ronda 973 · Radicar consultas y reclamos

- `POST /api/privacy-requests` valida tipo, derecho, detalle acotado y el vínculo al estudiante dentro de una transacción autenticada. La API no acepta nombre/correo libre ni archivos adjuntos.

### Ronda 974 · Aislar lecturas por solicitante

- `GET /api/privacy-requests` filtra los casos por titular autenticado; solo administración puede consultar el directorio global, notas internas, verificación y eventos.

### Ronda 975 · Exigir revisión humana antes de responder

- El caso comienza en revisión de identidad; los estados siguen transiciones permitidas, usan control de versión y requieren verificación manual más una resolución antes de responder. Cuando administración pide información adicional, quien radicó puede responder desde su cuenta y el caso vuelve a revisión. El sistema no calcula plazos ni ejecuta cambios/supresiones de datos.

### Ronda 976 · Preservar trazabilidad del caso

- La gestión guarda eventos internos y escribe una referencia en `audit`; las respuestas registradas solo se muestran a quien radicó cuando el estado es respondido o cerrado.

### Ronda 977 · Restringir privilegios de runtime

- El rol de la aplicación no puede borrar solicitudes, modificarlas en columnas de origen ni modificar eventos. Solo inserta los campos de radicación permitidos y actualiza estado, verificación, notas, resolución, versión y fecha; setup y readiness comprueban los grants restringidos.

### Ronda 978 · Integrar con el Portal BHS

- Añadí la vista autenticada “Datos personales” para radicar y consultar casos; el administrador puede verificar identidad, gestionar estados y registrar una respuesta o motivo de cierre.

### Ronda 979 · Cerrar checkpoint 970–979

- `node --check` para servidor y módulos cliente, además de `git diff --check`, pasan. No hay una contraseña local `POSTGRES_PASSWORD` disponible para iniciar Compose, así que la migración, permisos SQL y recorridos HTTP quedan pendientes de verificación en PostgreSQL.

### Ronda 980 · Revisar trazabilidad de identidad

- Revisé el recorrido de administración y detecté que se podía marcar una identidad verificada sin documentar el método usado.

### Ronda 981 · Exigir evidencia operativa mínima

- La API exige una nota interna al marcar verificación por primera vez, además de exigirla cuando cambia el estado.

### Ronda 982 · Evitar recopilar documentos en notas

- El mensaje de validación y la etiqueta del formulario piden registrar el método sin copiar números ni documentos sensibles.

### Ronda 983 · Conservar el actor que verificó

- El evento existente guarda la cuenta administradora, la fecha, el tipo de evento y la nota interna; la cuenta solicitante no puede alterar la verificación.

### Ronda 984 · Mantener puerta antes de responder

- La transición a `answered` sigue requiriendo verificación manual y respuesta visible no vacía; la nota no sustituye la revisión humana.

### Ronda 985 · Mantener el historial interno privado

- Las notas y eventos permanecen en la respuesta administrativa; el titular solo ve la solicitud, el estado y la respuesta publicada al responder/cerrar o la petición de información.

### Ronda 986 · Revisar documentación del prototipo

- `NODE-POSTGRES.md` explica el registro del método y evita sugerir que el software valida documentos o autoridad legal.

### Ronda 987 · Comprobación estática

- `node --check` en los módulos afectados y `git diff --check` pasan; no ejecuté el flujo sin PostgreSQL.

### Ronda 988 · Mantener el límite de cumplimiento

- El cambio mejora la trazabilidad técnica, pero el procedimiento, plazos, identidad/representación y retención requieren definición y comprobación operativa.

### Ronda 989 · Cerrar checkpoint 980–989

- Registré la nota de verificación obligatoria y su límite de minimización. El worktree permanece sobre `main` para publicar este checkpoint.

### Ronda 990 · Revisar respuestas administrativas sin límite

- La lista de solicitudes estaba paginada, pero el historial de eventos se consultaba completo para cada una de hasta 50 solicitudes.

### Ronda 991 · Acotar eventos por caso

- La API administrativa carga como máximo los 100 eventos más recientes por solicitud, usando el índice existente por `request_id` e `id`.

### Ronda 992 · Mantener visible el tamaño del historial

- Cada caso incluye el total de eventos para que la interfaz no confunda el fragmento reciente con el historial completo.

### Ronda 993 · Explicar el recorte en el Portal

- El historial administrativo indica cuando hay más de 100 eventos y muestra que se presentan los más recientes.

### Ronda 994 · Acotar el tamaño de respuesta

- La lista administrativa queda limitada a 50 casos y 100 eventos por caso (hasta 5.000 eventos), en vez de crecer con todo el historial acumulado.

### Ronda 995 · Preservar los eventos originales

- No se borran ni modifican eventos; el límite afecta solo la lectura de la página administrativa.

### Ronda 996 · Mantener separada la vista del titular

- La lista de quien radicó no consulta eventos internos y conserva su respuesta pública filtrada por estado.

### Ronda 997 · Revisar la consulta acotada

- La selección conserva la ordenación por ID y usa lectura lateral por solicitud; no añade una migración ni cambia permisos.

### Ronda 998 · Comprobación estática

- `node --check` y `git diff --check` se ejecutaron sobre los archivos afectados. No se validó SQL en PostgreSQL porque este entorno no tiene una base local confirmada.

### Ronda 999 · Cerrar checkpoint 990–999

- El endpoint administrativo entrega historiales acotados con indicación del total y documenta el límite de verificación pendiente en base real.

### Ronda 1000 · Revisar recuperación de la cuenta

- La cuenta permitía cerrar la sesión actual o cambiar la contraseña para cerrar todas; no había una acción para expulsar otros dispositivos conservando el actual.

### Ronda 1001 · Revocar sesiones por titular

- Añadí una operación autenticada que elimina las otras sesiones de la cuenta activa y no acepta un identificador de usuario desde el cliente.

### Ronda 1002 · Conservar la sesión que solicita el cierre

- La eliminación excluye el hash de la sesión autenticada, por lo que el usuario puede terminar las sesiones de otros dispositivos sin bloquearse a sí mismo.

### Ronda 1003 · Confirmar sesión vigente dentro de la transacción

- La operación vuelve a bloquear y validar el actor y su sesión antes de revocar, para evitar basar el cambio solo en datos de sesión leídos antes.

### Ronda 1004 · Exigir protección CSRF existente

- La acción usa `POST`, token CSRF y validación de origen del middleware de API; no añade un canal de escritura nuevo fuera de esas protecciones.
- También valida el cuerpo JSON vacío mediante el límite común de 16 KiB y rechaza campos inesperados.

### Ronda 1005 · Registrar la revocación

- La revocación y su entrada de auditoría se confirman juntas; si falla la auditoría, la transacción revierte el cierre de sesiones.

### Ronda 1006 · Mostrar la acción en Seguridad de la cuenta

- Añadí un control para cerrar las otras sesiones e informar cuántas se revocaron, manteniendo activa la sesión actual.

### Ronda 1007 · Mantener el cambio de contraseña

- La operación existente de cambio de contraseña sigue cerrando todas las sesiones, incluida la actual, y mantiene el flujo de nuevo ingreso.

### Ronda 1008 · Documentar el alcance

- `NODE-POSTGRES.md` describe la revocación por titular y su entrada de auditoría.

### Ronda 1009 · Cerrar checkpoint 1000–1009

- `node --check` y `git diff --check` pasan. La operación SQL aún requiere validación de extremo a extremo con PostgreSQL; quedó registrada esa limitación.

### Ronda 1010 · Ejecutar pruebas existentes para preparar la demo

- La primera ejecución encontró un fallo al normalizar valores numéricos de formularios y una fecha de pago fija que ya estaba vencida.

### Ronda 1011 · Corregir la conversión numérica

- El validador convertía cadenas numéricas después de comprobar finitud, por lo que rechazaba datos como `"4.5"`; ahora convierte antes de la comprobación.

### Ronda 1012 · Cubrir valores numéricos de formulario

- Las pruebas de notas y pagos confirman tanto valores numéricos como valores numéricos serializados como cadenas.

### Ronda 1013 · Hacer estable la prueba de fechas

- La prueba de vencimientos usa el día siguiente en la zona horaria de Bogotá, no una fecha que envejece y cambia el resultado según cuándo se ejecute.

### Ronda 1014 · Ampliar el recorrido de sesión

- La prueba de integración ahora cubre CSRF, campos inesperados, cierre de otras sesiones y conservación de la sesión activa.

### Ronda 1015 · Comprobar aislamiento entre cuentas

- El recorrido confirma que se revoca la sesión secundaria de la cuenta probada y que otra cuenta conserva acceso.

### Ronda 1016 · Limpiar sesiones de prueba

- Al terminar correctamente, la integración cierra las sesiones que creó para evitar acumular actividad sintética.

### Ronda 1017 · Hacer más robusto el seed local

- El seed usa los IDs devueltos por PostgreSQL para perfiles, asignaciones y registros, sin asumir que las secuencias comienzan en uno.

### Ronda 1018 · Documentar validación en PowerShell

- `NODE-POSTGRES.md` indica cómo ejecutar la prueba integrada desde Windows y advierte que modifica solo una base sintética local.

### Ronda 1019 · Cerrar checkpoint 1010–1019

- `npm test` pasa las ocho pruebas unitarias; la integración queda omitida porque Docker Desktop y PostgreSQL no están disponibles en este equipo. `node --check` en los módulos afectados y `git diff --check` pasan.

### Ronda 1020 · Eliminar IDs fijos de integración

- La prueba de acceso entre cuentas usaba `studentId: 1`, lo que no era compatible con el seed ya corregido para secuencias avanzadas.

### Ronda 1021 · Resolver perfiles desde la API

- La prueba obtiene los perfiles sintéticos usando `/api/students`, sin depender de que la primera secuencia PostgreSQL empiece en uno.

### Ronda 1022 · Elegir un perfil fuera del acudiente

- La prueba identifica un estudiante no asignado al acudiente y usa ese perfil para verificar el aislamiento real entre cuentas.

### Ronda 1023 · Separar pruebas unitarias e integradas

- `npm test` ejecuta solo pruebas unitarias; `npm run test:integration` ejecuta explícitamente el recorrido que necesita Portal y PostgreSQL.

### Ronda 1024 · Evitar integración silenciosamente omitida

- El comando de integración valida que se haya configurado un origen local y una contraseña de demo antes de lanzar el proceso de pruebas.

### Ronda 1025 · Rechazar destinos externos de pruebas

- El runner y la propia prueba solo admiten HTTP en `localhost` o `127.0.0.1`, sin credenciales, rutas, consultas ni fragmentos.

### Ronda 1026 · Documentar la orden integrada para Windows

- La guía usa `npm run test:integration` desde PowerShell y explica qué datos sintéticos crea y limpia.

### Ronda 1027 · Reproducir las dependencias locales

- La guía de arranque recomienda `npm ci`, que instala las versiones fijadas en el lockfile.

### Ronda 1028 · Mantener el foco de la demo escolar

- Dejé registrado que el alcance activo es estabilidad del backend, seed y validación con datos sintéticos; las mejoras visuales quedan pausadas mientras rija esta instrucción.

### Ronda 1029 · Verificación y límite local

- Las ocho pruebas unitarias pasan y el runner rechaza un origen remoto sin conectarse. Docker Desktop está instalado, pero el daemon local no está disponible; no fue posible ejecutar la integración PostgreSQL.

### Ronda 1030 · Volver a comprobar el daemon local

- En la reanudación, Docker sigue instalado pero `docker info` no conecta con el engine; no hay proceso/servicio disponible que permita migrar una base en este entorno.

### Ronda 1031 · Hacer readiness la primera integración

- La prueba de extremo a extremo exige `GET /api/health` con estado 200 antes de intentar autenticación o escrituras.

### Ronda 1032 · Evitar carreras al iniciar PostgreSQL

- La guía local espera que Compose marque PostgreSQL saludable antes de ejecutar migraciones: `docker compose up -d --wait --wait-timeout 120 database`.

### Ronda 1033 · Verificar el destino de la base de prueba

- El origen HTTP local no bastaba para evitar que pruebas de escritura llegaran a una base PostgreSQL remota configurada por error.

### Ronda 1034 · Exigir modo de desarrollo

- El runner de integración rechaza `NODE_ENV` distinto de `development` antes de lanzar las pruebas.

### Ronda 1035 · Restringir la base a loopback

- Runner y prueba exigen que el host efectivo de `DATABASE_URL` sea loopback, incluso si se especifica con el parámetro `host`.

### Ronda 1036 · Pedir confirmación de mutaciones sintéticas

- La prueba integrada requiere `BHS_ALLOW_INTEGRATION_MUTATIONS=1`, además de una contraseña demo válida, antes de abrir el proceso de test.

### Ronda 1037 · Cubrir hosts PostgreSQL de forma unitaria

- Añadí pruebas para localhost, IPv4/IPv6 loopback, direcciones remotas y el parámetro `host` efectivo.

### Ronda 1038 · Confirmar que no se intenta una base externa

- La comprobación manual del runner con origen local y base remota se rechaza antes de iniciar conexiones; la suite unitaria sigue verde.

### Ronda 1039 · Cerrar checkpoint 1030–1039

- Actualicé la guía con readiness antes de migrar. La integración real sigue pendiente de iniciar Docker Desktop y validar el volumen PostgreSQL sintético local.

### Ronda 1040 · Revalidar disponibilidad local

- Docker Desktop sigue instalado, pero el engine no está disponible; la integración PostgreSQL no se puede ejecutar en esta sesión.

### Ronda 1041 · Revisar residuos de pruebas fallidas

- La integración cerraba las sesiones al final del recorrido exitoso, pero una aserción intermedia podía dejar sesiones y un registro sintético.

### Ronda 1042 · Registrar limpieza desde el inicio

- Añadí `t.after` al test integrado para ejecutar limpieza tanto en éxito como en error.

### Ronda 1043 · Seguir sesiones creadas

- Cada login de prueba se registra inmediatamente para que la limpieza pueda revocarlo aunque falle un paso posterior.

### Ronda 1044 · Limpiar el registro sintético

- El identificador del registro creado se conserva para borrarlo al finalizar la prueba, incluso cuando falla una aserción posterior.

### Ronda 1045 · Tolerar una sesión ya revocada

- La limpieza acepta `401` para la sesión secundaria que la propia prueba ya revocó y exige respuesta válida para las demás.

### Ronda 1046 · Reportar fallas de limpieza

- El hook de limpieza reporta errores al revocar sesiones o borrar el registro, en vez de ocultarlos.

### Ronda 1047 · Facilitar revisión de la integración

- Formateé el flujo de acceso y permisos en pasos legibles manteniendo las comprobaciones existentes.

### Ronda 1048 · Repetir validaciones sin PostgreSQL

- `npm test` pasa las diez pruebas unitarias; `node --check` y `git diff --check` pasan sobre la integración modificada.

### Ronda 1049 · Cerrar checkpoint 1040–1049

- La prueba queda preparada para reruns limpios, pero el comportamiento de la base no se afirma verificado hasta que Docker esté activo.

### Ronda 1050 · Revisar el fallo durante el login de prueba

- El cleanup podía perder una sesión si el login respondía con cookie pero el cuerpo fallaba al parsearse.

### Ronda 1051 · Registrar cookie antes de parsear JSON

- La integración agrega cada cookie válida al registro de cleanup antes de leer el token CSRF del cuerpo.

### Ronda 1052 · Recuperar CSRF para limpiar la sesión

- Si el token no quedó disponible, el hook intenta recuperar el valor mediante la respuesta autenticada de `/api/me` antes de cerrar sesión.

### Ronda 1053 · Mantener visible el fallo de cleanup

- Si la recuperación o revocación no funciona, el hook hace fallar la integración y deja constancia del residuo potencial.

### Ronda 1054 · Preservar el borrado del registro temporal

- El hook sigue eliminando el registro que creó antes de cerrar las cuentas de prueba.

### Ronda 1055 · Confirmar guardas previas a la conexión

- El runner sigue rechazando una `DATABASE_URL` remota antes de lanzar el test integrado.

### Ronda 1056 · Repetir la suite unitaria

- Las diez pruebas unitarias pasan; no requieren Docker ni abren conexiones a PostgreSQL.

### Ronda 1057 · Comprobar sintaxis del runner

- `node --check` pasa en la integración y el runner.

### Ronda 1058 · Comprobar el diff

- `git diff --check` no reporta errores de whitespace.

### Ronda 1059 · Cerrar checkpoint 1050–1059

- El cleanup de integración ahora cubre también una respuesta de login incompleta. La prueba end-to-end sigue pendiente porque el daemon Docker no está activo.

### Ronda 1060 · Revisar Docker al reanudar

- El engine sigue sin iniciar y no hay ventana targetable de Docker Desktop en la sesión de Windows.

### Ronda 1061 · Intentar abrir la app instalada

- La app registrada y el ejecutable existente se intentaron abrir; ninguno expuso una ventana operable.

### Ronda 1062 · Consultar el daemon con permisos de lectura

- El contexto Docker por defecto responde `Docker Desktop is unable to start`; el contexto `desktop-linux` no expone su pipe.

### Ronda 1063 · Diagnosticar WSL

- `wsl --status` devuelve `Wsl/CallMsi/Install/REGDB_E_CLASSNOTREG`, indicio de instalación/registro WSL dañado o ausente.

### Ronda 1064 · Evitar cambios del sistema fuera del proyecto

- No cambié características de Windows ni instalé WSL; esas acciones pueden requerir permisos elevados y reinicio del equipo.

### Ronda 1065 · Confirmar requisitos oficiales del backend

- Revisé la documentación de Docker y Microsoft: Docker Desktop puede usar WSL 2 sin exigir una distribución Linux personal.

### Ronda 1066 · Añadir diagnóstico local

- `NODE-POSTGRES.md` incluye `wsl --status`, `docker info` y el umbral de readiness antes de migrar o sembrar.

### Ronda 1067 · Enlazar recuperación oficial

- La guía apunta a Microsoft Learn y a la documentación de backend WSL 2/solución de problemas de Docker Desktop.

### Ronda 1068 · Mantener protegida la base demo

- La guía indica no ejecutar migraciones o seed mientras Docker no conecte y Compose no confirme que PostgreSQL está saludable.

### Ronda 1069 · Cerrar checkpoint 1060–1069

- El bloqueo queda identificado como configuración WSL de Windows, fuera del repositorio; la validación integrada permanece pendiente.

### Ronda 1070 · Añadir CI real para el backend

- `.github/workflows/backend.yml` ejecuta pruebas unitarias, auditoría de dependencias de producción, migraciones, seed sintético y la integración contra PostgreSQL 17 efímero en GitHub Actions.

### Ronda 1071 · Limitar el alcance de GitHub Actions

- El workflow solo requiere permiso de lectura del repositorio y usa credenciales/datos sintéticos exclusivos del job; no usa secretos ni una base externa.

### Ronda 1072 · Automatizar actualizaciones de dependencias

- `.github/dependabot.yml` solicita actualizaciones semanales para npm y mensuales para las acciones de GitHub.

### Ronda 1073 · Revisar robustez de integración en CI

- El paso de integración espera readiness real, muestra el log de Node si el servidor cae y garantiza su cierre al terminar el job.

### Ronda 1074 · Mantener verificación pendiente hasta GitHub

- Los archivos y comandos se revisarán localmente; la ejecución de PostgreSQL y `npm audit` solo quedará demostrada cuando GitHub ejecute el workflow.

### Ronda 1075 · Verificar la suite unitaria tras configurar CI

- `npm test` pasa 10/10 casos sin fallos ni omisiones.

### Ronda 1076 · Revisar cambios del checkpoint

- `git diff --check` pasa y no se modifican lógica de autorización, credenciales personales ni datos de producción.

### Ronda 1077 · Acotar permisos del job

- El workflow declara solo `contents: read`; PostgreSQL y sus credenciales existen únicamente durante el job de integración.

### Ronda 1078 · Documentar alcance de la verificación automatizada

- `NODE-POSTGRES.md` explica qué ejecuta CI y deja claro que un resultado local no equivale a un check aprobado por GitHub.

### Ronda 1079 · Cerrar checkpoint 1070–1079

- Queda preparado el primer CI backend con integración PostgreSQL y auditoría npm; falta la ejecución autoritativa en GitHub para validar el propio workflow.

### Ronda 1080 · Revisar versiones de acciones oficiales

- La documentación de GitHub recomienda fijar acciones a SHA completo para mayor estabilidad y seguridad; los releases oficiales consultados son checkout v7.0.0 y setup-node v7.2.0.

### Ronda 1081 · Fijar checkout a commit inmutable

- El workflow fija `actions/checkout` al commit completo `9c091bb21b7c1c1d1991bb908d89e4e9dddfe3e0` de su release verificado v7.0.0.

### Ronda 1082 · Fijar setup-node a commit inmutable

- El workflow fija `actions/setup-node` al commit completo `8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce` de su release verificado v7.2.0.

### Ronda 1083 · Conservar actualizaciones controladas

- Dependabot permanece habilitado para identificar nuevas versiones de acciones y abrir propuestas revisables para actualizar estos SHA.

### Ronda 1084 · Revisar ejecución en pull requests

- El workflow no usa `pull_request_target`, no carga secretos y entrega al job solo permiso `contents: read`, incluso cuando el cambio viene de un fork.

### Ronda 1085 · Confirmar referencias inmutables

- Los SHA del checkout y setup-node tienen 40 caracteres y corresponden a commits de releases oficiales con firma verificada.

### Ronda 1086 · Repetir pruebas unitarias

- `npm test` pasa 10/10 casos con las referencias actualizadas del workflow.

### Ronda 1087 · Comprobar formato del cambio

- `git diff --check` pasa sin errores de espacios o líneas.

### Ronda 1088 · Registrar límite de validación local

- Este entorno no tiene un validador YAML ni acceso al estado de ejecuciones de GitHub; la validez final del workflow debe confirmarse con el check remoto.

### Ronda 1089 · Cerrar checkpoint 1080–1089

- Se endurecieron las referencias de acciones externas; la integración PostgreSQL local continúa pendiente y el CI remoto aún no puede confirmarse desde esta sesión.

### Ronda 1090 · Cubrir configuración de arranque de PostgreSQL

- `server/db-config.test.js` importa la configuración en procesos aislados para validar los fallos de inicio sin abrir conexiones a una base.

### Ronda 1091 · Exigir entorno explícito

- La prueba verifica que el proceso rechaza la ausencia de `NODE_ENV`.

### Ronda 1092 · Rechazar URLs inválidas

- Las pruebas cubren `DATABASE_URL` ausente y esquemas que no son PostgreSQL.

### Ronda 1093 · Limitar el tamaño del pool

- Se comprueban valores cero, fraccionarios, mayores que 50 y no numéricos para `DB_POOL_MAX`.

### Ronda 1094 · Exigir TLS fuerte para PostgreSQL remoto

- La suite rechaza URLs remotas sin TLS, con `sslmode=require` o con modos duplicados, y acepta `verify-full`.

### Ronda 1095 · Rechazar secretos de demo en producción

- Una prueba comprueba que el secreto de contraseña local no puede inicializar un pool de producción.

### Ronda 1096 · Validar credenciales de producción

- Se cubren usuario, contraseña, nombre de base y codificación porcentual malformada en `DATABASE_URL`.

### Ronda 1097 · Confirmar configuración productiva válida

- La configuración de un pool remoto con TLS `verify-full` se construye sin necesitar conectividad al host de prueba.

### Ronda 1098 · Verificar regresión unitaria

- `npm test` pasa 17/17 casos; el diff de trabajo pasa `git diff --check`.

### Ronda 1099 · Cerrar checkpoint 1090–1099

- Queda probada localmente la validación de configuración del pool; la integración con PostgreSQL disponible y los checks remotos aún requieren verificación externa.

### Ronda 1100 · Diagnosticar el fallo de readiness en GitHub

- El run `47679639773` pasó instalación, 17 pruebas, `npm audit`, migraciones y seed; falló cuando el runtime se conectó como dueño de las tablas y reportó `privilegios_sesion`.

### Ronda 1101 · Contrastar con el contrato de producción

- `server/setup.js` exige en el modo de privilegios separados que migraciones y runtime usen roles distintos y valida los permisos mínimos de sesión.

### Ronda 1102 · Separar la demo local del entorno productivo

- La cuenta única de `.env.example` es local y propietaria; el chequeo de permisos de sesión solo debe bloquear readiness en producción, donde aplica el modelo restringido.

### Ronda 1103 · Crear roles efímeros en CI

- El workflow ahora crea `bhs_migrator` y `bhs_runtime` usando la cuenta administradora temporal del contenedor PostgreSQL.

### Ronda 1104 · Asignar propiedad y conectividad

- CI transfiere `public` al rol de migración y concede `CONNECT` explícito a ambos roles sin exponer PostgreSQL externo.

### Ronda 1105 · Ejecutar migraciones con el rol correcto

- `MIGRATION_DATABASE_URL` apunta al migrador y `DATABASE_URL` al runtime; la creación del esquema ejercita los controles reales de grants.

### Ronda 1106 · Usar runtime restringido en la integración

- El servidor de prueba y el seed se conectan con el rol runtime para que readiness compruebe el esquema resultante desde esa identidad.

### Ronda 1107 · Corregir readiness de desarrollo

- En modo desarrollo no se rechaza una base sintética local por permisos implícitos de propiedad; en producción el chequeo de `sessions` sigue activo.

### Ronda 1108 · Documentar la diferencia de roles

- `NODE-POSTGRES.md` aclara que el usuario local de demo no debe usarse en el VPS y describe la separación que valida CI.

### Ronda 1109 · Validar y preparar el siguiente checkpoint

- `npm test` pasa 17/17; `node --check` pasa para servidor y prueba; `git diff --check` pasa. El resultado definitivo depende del nuevo run remoto tras publicar este ajuste.

### Ronda 1110 · Leer el segundo fallo de CI

- El paso de preparación de roles falló antes de migrar: el URL del administrador usaba `bhs_admin`, pero el servicio PostgreSQL todavía inicializaba el rol `bhs`.

### Ronda 1111 · Alinear usuario del contenedor

- `POSTGRES_USER` ahora inicializa el contenedor temporal con el mismo `bhs_admin` usado por el paso de roles.

### Ronda 1112 · Confirmar que el fallo no era de auditoría

- El log del mismo run muestra `npm audit` con cero vulnerabilidades y las pruebas unitarias previas pasan 17/17.

### Ronda 1113 · Evitar exponer detalles SQL en CI

- El log de setup conserva el mensaje genérico; el diagnóstico opt-in solo emitirá nombre de etapa, clase de error y código seguro.

### Ronda 1114 · Añadir etapas al proceso de migración

- `server/setup.js` marca conexión, validación de roles, migraciones, grants, restricción de auditoría y seed para ubicar fallos futuros.

### Ronda 1115 · Restringir diagnóstico a desarrollo

- `BHS_SETUP_DIAGNOSTICS=1` solo imprime el diagnóstico con `NODE_ENV=development`; producción mantiene salida genérica.

### Ronda 1116 · Activar diagnóstico en CI sintético

- El workflow activa la opción únicamente en su PostgreSQL desechable con datos de prueba.

### Ronda 1117 · Documentar alcance seguro

- `NODE-POSTGRES.md` explica el uso del diagnóstico sin registrar sentencias ni parámetros.

### Ronda 1118 · Verificar regresión del backend

- `npm test` pasa 17/17 y `node --check server/setup.js` no reporta errores.

### Ronda 1119 · Cerrar checkpoint 1110–1119

- La configuración del usuario administrador del servicio ya coincide; se prepara un run nuevo con diagnóstico de etapa seguro para completar el fallo de migración.

### Ronda 1120 · Ubicar el fallo de migración por etapa

- El diagnóstico opt-in localizó un `ReferenceError` dentro de `grants mínimos del rol runtime`.

### Ronda 1121 · Corregir el alcance del usuario runtime

- `appUser` se conservaba dentro del bloque que valida roles, pero se reutilizaba después al conceder permisos; ahora vive en el alcance de toda la transacción.

### Ronda 1122 · Aplicar migraciones con rol separado al sembrar

- `db:seed` también usa `MIGRATION_DATABASE_URL` cuando está configurada; evita intentar crear/alterar el ledger con el rol runtime.

### Ronda 1123 · Dar solo lectura del ledger al runtime

- Las migraciones conceden `SELECT` sobre `schema_migrations`, mantienen revocados `INSERT`, `UPDATE` y `DELETE`, y comprueban explícitamente la lectura.

### Ronda 1124 · Hacer que readiness detecte el ledger por consulta

- La verificación de checksums que ejecuta `/api/health` requiere el mismo permiso de lectura que valida el setup; una deriva devuelve servicio no listo.

### Ronda 1125 · Verificar las pruebas unitarias tras el ajuste

- `npm test` pasa 17/17; `node --check server/setup.js` y `git diff --check` pasan.

### Ronda 1126 · Mantener pendiente la aceptación PostgreSQL

- Las comprobaciones locales no ejecutan una base PostgreSQL; el siguiente run remoto debe verificar migración, grants, seed y el recorrido HTTP completo.

### Ronda 1127 · Revisar lock requerido por el seed

- `LOCK TABLE ... IN SHARE MODE` requiere privilegios que el runtime restringido no tiene en todas las tablas; el seed necesita proteger la comprobación de base vacía.

### Ronda 1128 · Ejecutar el seed como dueño del esquema

- `db:seed` usa el pool migrador cuando existe; con la configuración local de una sola cuenta sigue usando ese mismo pool.

### Ronda 1129 · Mantener el runtime sin grants adicionales

- No se conceden privilegios de lock/alteración al rol web solo para habilitar una herramienta administrativa de datos sintéticos.

### Ronda 1130 · Detectar la edición bloqueada por validación

- La integración confirmó que `PUT /api/records/notas/:id` respondía `400` aunque el registro y la versión fueran válidos.

### Ronda 1131 · Separar payload de edición y eliminación

- El endpoint ahora aplica “solo version” a `DELETE`; `PUT` admite campos editables más `version` según la whitelist existente.

### Ronda 1132 · Conservar controles de campos permitidos

- `validateRecord(..., true)` sigue rechazando propiedades ajenas y exige título, detalle y estudiante válidos para el registro.

### Ronda 1133 · Conservar control de concurrencia

- `PUT` y `DELETE` siguen exigiendo una versión entera válida y responden conflicto cuando el registro fue modificado.

### Ronda 1134 · Repetir pruebas unitarias

- `npm test` pasa 17/17 casos.

### Ronda 1135 · Verificar sintaxis de rutas HTTP

- `node --check server/index.js` pasa tras corregir la validación.

### Ronda 1136 · Mantener validación PostgreSQL pendiente

- La corrección funcional se confirmará de nuevo en el workflow de GitHub, que ya pasa migraciones y seed.

### Ronda 1137 · Limpiar el diff

- `git diff --check` pasa sin errores de formato.

### Ronda 1138 · Mantener alcance del hotfix

- El cambio se limita al contrato de payload en la ruta de registros; no afloja la validación de otros endpoints.

### Ronda 1139 · Cerrar checkpoint 1130–1139

- El siguiente push vuelve a probar crear, leer, actualizar con versión, rechazar una edición obsoleta y borrar el registro sintético.

### Ronda 1140 · Revisar la siguiente aserción de integración

- El run pasó la actualización válida y falló porque el test esperaba `400` al pedir la ruta paginada de usuarios sin filtros.

### Ronda 1141 · Alinear el test con el contrato de listado

- `GET /api/users` conserva la respuesta predeterminada de primera página; el test ahora provoca el `400` con un parámetro realmente desconocido.

### Ronda 1142 · Mantener cobertura de primera página

- La prueba sigue comprobando la respuesta normal de listado, paginación y límite de resultados sin exigir un filtro vacío.

### Ronda 1143 · Encontrar fallo en limpieza de integración

- El run recorrió el flujo HTTP y falló en `t.after` porque intentó borrar el registro de prueba sin enviar la versión obligatoria.

### Ronda 1144 · Limpiar con control de concurrencia válido

- El test ahora guarda la versión observada y la actualiza tras el `PUT`; el `DELETE` de limpieza envía esa versión.

### Ronda 1145 · Preservar limpieza cuando una aserción falla

- El estado de la versión se actualiza solo después de confirmar el `PUT`, para que la limpieza use la última versión persistida.

### Ronda 1146 · Comprobar sintaxis de integración

- `node --check server/integration.test.js` pasa tras añadir versionado a la limpieza.

### Ronda 1147 · Repetir suite unitaria

- `npm test` pasa 17/17 casos; la prueba HTTP requiere PostgreSQL y se valida en CI.

### Ronda 1148 · Verificar formato de archivos

- `git diff --check` pasa sin errores.

### Ronda 1149 · Cerrar checkpoint 1140–1149

- Se corrigen dos expectativas del runner (listado paginado y limpieza con versión); el siguiente run debe confirmar cierre limpio del test E2E.

### Ronda 1150 · Confirmar CI remoto del checkpoint

- El run `47682745447` terminó `success` sobre el commit `c9db613` de `main`.

### Ronda 1151 · Verificar migración y seed con roles separados

- El log confirma migración aplicada, seed sintético creado y uso exitoso de los roles migrador/runtime.

### Ronda 1152 · Verificar auditoría de paquetes

- `npm audit --omit=dev --audit-level=high` terminó con cero vulnerabilidades en las dependencias de producción.

### Ronda 1153 · Confirmar integración HTTP PostgreSQL

- El test E2E pasó 1/1; ejercita autenticación, aislamiento, CSRF, edición con versión, paginación, permisos y limpieza del registro sintético.

### Ronda 1154 · Cerrar validación de CI local

- La verificación remota reemplazó la limitación del Docker/WSL local para este checkpoint; la prueba con usuarios/datos reales del colegio sigue siendo una etapa posterior.

### Ronda 1155 · Priorizar riesgo de backend

- El trabajo de esta ronda se limita a estabilidad y seguridad del backend para una demostración técnica; no modifica presentación visual.

### Ronda 1156 · Revisar solicitudes de privacidad

- Revisé contrato de creación, listado, respuesta a aclaraciones, gestión administrativa, versionado optimista e identidad del módulo.

### Ronda 1157 · Cubrir radicación sintética

- La integración HTTP ahora crea una solicitud sintética autenticada y comprueba su estado inicial `identity_check`.

### Ronda 1158 · Comprobar límites de roles

- El test confirma que el solicitante no administra estados y que la administración recibe el historial de eventos.

### Ronda 1159 · Limitar datos expuestos

- La prueba comprueba que las respuestas del solicitante no incluyan la nota interna administrativa, incluso cuando se muestra una resolución.

### Ronda 1160 · Validar requisitos de transición

- Se verifica que el estado `awaiting_information` requiera una explicación visible para el solicitante.

### Ronda 1161 · Probar concurrencia del trámite

- Se cubre conflicto `409` con versión obsoleta, para impedir sobrescritura de una solicitud modificada concurrentemente.

### Ronda 1162 · Cubrir respuesta del solicitante

- La aclaración del solicitante mueve el trámite a `in_review`; el endpoint rechaza una segunda respuesta fuera de estado.

### Ronda 1163 · Exigir identidad antes de responder

- La integración prueba que no se marca `answered` sin identidad verificada y que una respuesta válida queda visible al solicitante.

### Ronda 1164 · Validar el checkpoint de privacidad

- `node --check server/integration.test.js`, `npm test` (17/17) y `git diff --check` pasaron. La integración HTTP/PostgreSQL aún debe ejecutarse en CI o contra la base sintética local; el registro sintético queda en estado de respuesta en esa base.

### Ronda 1165 · Corregir expectativa de ID PostgreSQL

- El primer CI del flujo falló porque `node-postgres` entrega columnas PostgreSQL `BIGINT` como texto; la prueba esperaba un `Number` seguro. Ahora valida la forma decimal positiva sin pérdida de precisión.

### Ronda 1166 · Confirmar estado de la rama

- La rama `main` estaba sincronizada y limpia después del hotfix de integración; el CI de `f4fc928` quedó verde.

### Ronda 1167 · Auditar barreras de producción

- Revisé las validaciones de secreto HMAC, origen HTTPS, proxy directo, límites HTTP y separación del rol de migración.

### Ronda 1168 · Confirmar alcance de autenticación

- Los intentos de inicio de sesión ya usan registros PostgreSQL; el límite no depende exclusivamente de memoria de un proceso.

### Ronda 1169 · Detectar hueco de regresión

- Las barreras de configuración estaban implementadas, pero `npm test` no verificaba que el servidor de producción se negara a iniciar ante una configuración insegura.

### Ronda 1170 · Añadir pruebas de arranque

- `server/startup-config.test.js` ejecuta el proceso real con entornos fallidos y comprueba el rechazo antes de atender solicitudes.

### Ronda 1171 · Probar secretos obligatorios

- Se cubre secreto de limitación ausente, corto y valor local de ejemplo.

### Ronda 1172 · Probar proxy y transporte

- Se cubren origen HTTP, origen con barra final y dirección de proxy no válida como bloqueos de producción.

### Ronda 1173 · Proteger separación operativa

- Se prueba que `MIGRATION_DATABASE_URL` no llegue al proceso HTTP y que host, puerto y concurrencia inválidos detengan el arranque.

### Ronda 1174 · Cerrar cobertura de configuración

- Integré las pruebas de arranque al script `npm test`; suite unitaria total: 22/22, incluyendo las nuevas barreras de producción. `node --check` y `git diff --check` pasaron.

### Ronda 1175 · Revisar recuperación documentada

- El repositorio ya describía `pg_dump` y restauración manual local, pero no ofrecía un comando único que ejecutara ambos pasos y comparara resultados.

### Ronda 1176 · Separar entorno de demostración

- Confirmé que los procedimientos existentes son para la base local sintética; las copias reales de producción siguen dependiendo del proveedor y de controles externos.

### Ronda 1177 · Comprobar capacidad de ensayo

- Docker CLI está presente, pero no hay daemon activo en este equipo; Compose también carece de `POSTGRES_PASSWORD` local. No ejecuté comandos destructivos sobre una base no disponible.

### Ronda 1178 · Acotar herramienta de respaldo

- Añadí `scripts/backup-and-verify-postgres.ps1`, limitado al servicio local `database` y con confirmación explícita `-ConfirmSyntheticDatabase`.

### Ronda 1179 · Evitar respaldos parciales

- El script utiliza nombre aleatorio, copia inicialmente a un archivo parcial y solo publica el nombre final después de verificar existencia y tamaño.

### Ronda 1180 · Validar archivo de respaldo

- Calcula SHA-256 y usa `pg_restore --list` para comprobar que el archivo generado tiene un índice legible.

### Ronda 1181 · Ensayar restauración aislada

- Restaura con `--exit-on-error --no-owner` en una base temporal de nombre único; conserva la base temporal si la restauración o validación falla.

### Ronda 1182 · Comparar restauración

- La verificación compara cantidad de migraciones y conteos de usuarios, estudiantes, registros, entregas y solicitudes de privacidad contra el origen.

### Ronda 1183 · Documentar alcance operativo

- `NODE-POSTGRES.md` explica el uso, límites de datos sintéticos, ausencia de cifrado y el hecho de que esto no reemplaza el respaldo externo de producción.

### Ronda 1184 · Validar artefacto de recuperación

- El parser de PowerShell aceptó el script, la confirmación y el preflight fallaron de forma segura como se esperaba, `npm test` pasó 22/22 y `git diff --check` pasó. La restauración integral aún no se ha ejecutado: falta un daemon Docker local disponible.

### Ronda 1185 · Revisar evidencia de recuperación

- El restore local era ejecutable, pero no se podía completar en este equipo por falta del daemon Docker; además, el CI no ensayaba aún la restauración.

### Ronda 1186 · Aprovechar base PostgreSQL efímera

- El job ya crea una base PostgreSQL aislada para migraciones, seed y pruebas HTTP; extendí ese mismo entorno temporal sin usar datos persistentes.

### Ronda 1187 · Generar dump en CI

- El workflow exporta la base sintética en formato custom de PostgreSQL y calcula SHA-256 dentro del job.

### Ronda 1188 · Validar el archivo creado

- Antes de restaurar, el pipeline comprueba que el archivo no esté vacío y que `pg_restore --list` pueda leer el índice.

### Ronda 1189 · Aislar la base de ensayo

- El job crea una base temporal con nombre por ejecución; no restaura sobre la base fuente ni sobre datos persistentes.

### Ronda 1190 · Restaurar con error estricto

- El restore usa `--exit-on-error --no-owner`; cualquier error detiene el pipeline y activa la limpieza del entorno efímero.

### Ronda 1191 · Comparar integridad sintética

- CI compara ledger y checksums de migraciones, usuarios, estudiantes, registros, entregas, solicitudes de privacidad, eventos y auditoría.

### Ronda 1192 · Limpiar artefactos de CI

- Un `trap` elimina base temporal, dump del contenedor y directorio temporal tanto si la verificación termina bien como si falla.

### Ronda 1193 · Precisar alcance del ensayo

- La documentación distingue la prueba técnica del CI y del script local frente a respaldos cifrados, externos y recuperación real de proveedor/VPS.

### Ronda 1194 · Validar el pipeline de recuperación

- `git diff --check` pasa; la ejecución de dump/restore del CI se considera pendiente hasta que termine la acción del commit de esta ronda. No se presenta como una prueba de restauración de producción.

### Ronda 1195 · Revisar bootstrap de admin

- Inspeccioné `server/bootstrap-admin.js`: exige producción, rol migrador separado, migraciones con checksum actual, tabla de auditoría validada y tablas de aplicación vacías.

### Ronda 1196 · Mantener el alcance de una sola alta

- El bootstrap toma un bloqueo transaccional y se niega a inicializar bases con datos; no necesita cambios de lógica según esta revisión.

### Ronda 1197 · Detectar ausencia de pruebas

- `npm test` no cubría las precondiciones ni errores del comando de bootstrap.

### Ronda 1198 · Probar modo de ejecución

- Añadí pruebas que exigen `NODE_ENV=production` y rechazan argumentos de línea de comandos que podrían exponer credenciales.

### Ronda 1199 · Probar separación del migrador

- Se cubren credencial migradora ausente, mismo usuario y destino de base distinto.

### Ronda 1200 · Validar antes de conectar

- Una contraseña sintética inválida debe fallar antes de abrir PostgreSQL y la salida no debe incluir su valor.

### Ronda 1201 · Cubrir base ya poblada

- La integración, cuando está configurado `MIGRATION_DATABASE_URL`, intenta bootstrap contra el esquema sintético poblado y exige el rechazo por base no vacía.

### Ronda 1202 · Evitar fuga del secreto de prueba

- La prueba de integración comprueba que la contraseña sintética de la tentativa no aparezca en stderr.

### Ronda 1203 · Integrar al conjunto backend

- Añadí `server/bootstrap-admin.test.js` al script `npm test`; no se conecta a PostgreSQL en sus casos de rechazo.

### Ronda 1204 · Validar protección de bootstrap

- `node --check` para ambos tests y `npm test` (26/26) pasaron; `git diff --check` pasó. La prueba contra una base PostgreSQL poblada espera el CI de este checkpoint.

### Ronda 1205 · Revisar respuestas de alta

- El endpoint POST `/api/users` creaba cuentas, pero no devolvía `version`, aunque el flujo de edición requiere esa versión.

### Ronda 1206 · Corregir contrato de usuario

- La inserción ahora devuelve `id,version`, manteniendo el contrato que la UI necesita para ediciones optimistas posteriores.

### Ronda 1207 · Verificar ciclo de credenciales

- Amplié la integración para crear una cuenta sintética temporal, iniciar dos sesiones y cambiar su contraseña por la ruta autenticada.

### Ronda 1208 · Revocar sesiones al cambiar clave

- El E2E comprueba que ambas sesiones antiguas quedan invalidadas y que la cookie actual se borra al rotar la contraseña.

### Ronda 1209 · Rechazar clave anterior

- El test verifica que la contraseña anterior ya no permite un inicio de sesión después del cambio.

### Ronda 1210 · Confirmar nueva clave

- La cuenta solo acepta una nueva autenticación con la contraseña rotada.

### Ronda 1211 · Comprobar salida explícita

- El flujo también cierra sesión, comprueba `Max-Age=0` y confirma que la cookie revocada ya no abre `/api/me`.

### Ronda 1212 · Limitar limpieza de pruebas

- La eliminación de la cuenta temporal se ejecuta solo con un rol migrador distinto en la misma base loopback ya validada por el test runner.

### Ronda 1213 · Evitar residuos sintéticos

- El identificador/email aleatorio se usa como filtro parametrizado al limpiar la cuenta; no se incorpora capacidad de borrar usuarios a la API.

### Ronda 1214 · Validar ciclo de sesión

- `node --check` de los tests, `npm test` (26/26) y `git diff --check` pasan. El flujo E2E de alta, cambio, revocación y limpieza espera validación CI PostgreSQL.

### Ronda 1215 · Corregir limpieza con auditoría

- CI confirmó que el cambio de contraseña crea una fila de auditoría que referencia al usuario; la limpieza de prueba ahora elimina solo ese evento sintético y la cuenta en una transacción.

### Ronda 1216 · Confirmar límite de recuperación

- No existe proveedor de correo ni entrega de enlace de recuperación configurada; un token sin canal de entrega no se habilita como si fuera recuperación funcional.

### Ronda 1217 · Revisar acceso administrativo

- La administración puede desactivar cuentas y el servidor ya elimina sus sesiones al cambiar el estado.

### Ronda 1218 · Extender ciclo de cuenta sintética

- La integración ahora crea una cuenta temporal y la desactiva mientras conserva sesiones abiertas para comprobar el efecto real.

### Ronda 1219 · Confirmar control optimista

- El estado se cambia con la versión inicial retornada por POST; la desactivación y reactivación deben incrementar la versión.

### Ronda 1220 · Revocar sesiones de cuenta inactiva

- El E2E confirma que todas las sesiones abiertas reciben 401 después de desactivar la cuenta.

### Ronda 1221 · Bloquear acceso mientras inactiva

- Una contraseña válida tampoco puede iniciar sesión mientras la cuenta está desactivada.

### Ronda 1222 · No resucitar cookies revocadas

- Tras reactivar la cuenta, cookies previamente revocadas continúan rechazadas y se requiere un nuevo inicio de sesión.

### Ronda 1223 · Preservar acceso tras reactivación

- La contraseña sigue válida después de reactivar; una sesión nueva puede autenticarse y luego completar el cambio con revocación global.

### Ronda 1224 · Conservar aislamiento de pruebas

- La cuenta se crea con correo aleatorio y la limpieza parametrizada usa solo un rol migrador distinto en la misma base loopback.

### Ronda 1225 · Validar ciclo activo/inactivo

- `node --check server/integration.test.js`, `npm test` (26/26) y `git diff --check` pasaron; falta la validación E2E de desactivación en el nuevo CI PostgreSQL.

### Ronda 1226 · Revisar manejo de archivos

- No existe endpoint de carga/descarga de archivos binarios; las entregas académicas actuales almacenan texto en PostgreSQL.

### Ronda 1227 · Revisar ruta de entregas

- Las rutas GET/POST `tareas/:id/submit` comprueban rol, perfil actual, asignación y coincidencia entre tarea y estudiante.

### Ronda 1228 · Crear tarea aislada de prueba

- La integración crea una tarea temporal para el perfil propio del estudiante sintético, sin reutilizar ni modificar las tareas sembradas.

### Ronda 1229 · Verificar entrega vacía del dueño

- El E2E confirma que el propietario puede consultar inicialmente una lista de entregas vacía.

### Ronda 1230 · Bloquear lectura cruzada

- Otro estudiante y un acudiente sin acceso deben recibir 404 al intentar consultar la entrega ajena.

### Ronda 1231 · Bloquear entrega cruzada

- Un estudiante distinto no puede publicar contenido en la tarea ajena.

### Ronda 1232 · Probar escritura del dueño

- El estudiante asignado puede enviar texto de prueba y recuperarlo por su sesión autenticada.

### Ronda 1233 · Confirmar lectura administrativa

- La administración puede consultar la entrega cuando tiene acceso global autorizado.

### Ronda 1234 · Limpiar el fixture de tarea

- La limpieza E2E elimina la tarea temporal mediante la API; la FK de entregas elimina el contenido asociado en cascada.

### Ronda 1235 · Validar aislamiento de entregas

- Sintaxis, `npm test` (26/26) y `git diff --check` pasaron. El aislamiento E2E de entregas espera validación PostgreSQL en CI; esto no cubre adjuntos binarios porque el producto aún no los soporta.

### Ronda 950 · Revisar plantilla del proxy

- Inspeccioné la plantilla Nginx de producción. `server_tokens off` estaba definido solo en el virtual host HTTPS principal, mientras que HTTP y el servidor TLS por defecto tenían bloques separados.

### Ronda 951 · Confirmar alcance de la directiva

- La documentación oficial de Nginx permite `server_tokens` en contexto `http`, además de `server` y `location`; aplicarla globalmente cubre las respuestas de todos los bloques incluidos.

### Ronda 952 · Ocultar versión en todos los hosts

- Moví `server_tokens off` al nivel `http` de `deploy/nginx-portal.conf.example`, para evitar exponer la versión de Nginx en respuestas generadas por sus virtual hosts.

### Ronda 953 · Conservar límites de login

- Dejé intactos la zona por IP, el límite de solicitudes y el `429` de login; este ajuste no cambia el comportamiento de limitación.

### Ronda 954 · Revisar alcance TLS/HTTP

- La plantilla incluye explícitamente HTTP, TLS predeterminado y TLS del dominio; la directiva global se hereda en cada uno de esos contextos.

### Ronda 955 · Comprobación de diff

- `git diff --check` pasa. No ejecuté `nginx -t`: la plantilla requiere reemplazar el dominio y certificados de ejemplo antes de validar una configuración de host real.

### Ronda 956 · Mantener límites de evidencia

- El cambio reduce divulgación de versión en el ejemplo; no sustituye actualización de Nginx, escaneo del VPS ni revisión de TLS en el despliegue.

### Ronda 957 · Confirmar archivos del cambio

- El alcance es la plantilla Nginx y el registro de mejoras. No cambié la configuración de un servidor activo ni datos de dominio/certificado.

### Ronda 958 · Preparar checkpoint en `main`

- Verifiqué que el worktree seguía en `main`; el cambio se enviará al repositorio según la instrucción de publicar allí los checkpoints.

### Ronda 959 · Cerrar checkpoint 950–959

- Quedó documentado el ocultamiento global de la versión en la plantilla de proxy, con validación estática del diff y sin afirmar que la plantilla ya fue aplicada en un VPS.

### Ronda 1236 · Corregir permisos del bloqueo de acceso

- La integración PostgreSQL detectó que el rol runtime no puede usar `FOR KEY SHARE` sobre `student_access`; el endpoint de consulta/entrega devolvía 503 con el rol restringido.
- Cambié la serialización de lecturas y cambios de asignación a bloqueos advisory transaccionales, manteniendo SELECT de lectura y sin ampliar permisos SQL del runtime.
- `node --check` en servidor e integración, `npm test` (26/26) y `git diff --check` pasan localmente. La corrección requiere confirmación en la integración PostgreSQL de CI; esta máquina no ejecuta esa base de datos.

### Ronda 1237 · Cubrir límites de intentos de acceso en PostgreSQL

- Añadí al flujo E2E intentos sintéticos contra un correo inexistente para comprobar el límite por pareja IP/correo (10 intentos) y por IP (50 intentos), junto con `Retry-After: 900`.
- El caso corre al final para no bloquear inicios de sesión que usan otros pasos del mismo escenario.
- Sintaxis e integración saltada localmente (no hay origen/PostgreSQL local configurado), suite unitaria 26/26 y `git diff --check` pasan; la confirmación real requiere el job PostgreSQL de CI.

### Ronda 1238 · Verificar repetición de migraciones en CI

- Añadí una segunda ejecución de `db:migrate` en la base PostgreSQL sintética después del seed para confirmar que el despliegue puede volver a evaluar una base poblada sin alterar datos ni fallar por reaplicación.
- La cobertura se ejecutará en CI junto con la integración real; localmente no hay PostgreSQL configurado.

### Ronda 1239 · Acotar carga de autenticación en VPS

- Encerré el flujo completo de login (incluidas las consultas PostgreSQL y Scrypt) en una puerta de concurrencia por proceso: máximo 8 activos y 24 en cola; al llenarse devuelve 503 con `Retry-After: 1`.
- Así las solicitudes en cola no ocupan conexiones PostgreSQL ni lanzan verificaciones Scrypt adicionales. Documenté el límite y que su ajuste depende de mediciones del VPS.
- Añadí pruebas unitarias de límite activo, cola justa, sobrecupo y liberación del cupo ante errores.
- `npm test` pasa con 28/28 casos; `node --check` del servidor y de la integración, y `git diff --check` también pasan. No pude correr el E2E PostgreSQL local porque Docker no está disponible.

### Ronda 1240 · Probar restablecimiento administrativo de contraseña

- Amplié el ciclo E2E con una cuenta sintética: el admin cambia la contraseña, las sesiones previas quedan revocadas, la clave anterior ya no inicia sesión, y la cuenta puede entrar con la nueva y cambiarla por sí misma.
- La prueba cubre el flujo de soporte sin introducir tokens de recuperación ni servicios de correo que aún no existen.
- Pendiente de CI con PostgreSQL sintético; no hay Docker local disponible.

### Ronda 1241 · Verificar revocación al cambiar roles

- Añadí al escenario E2E el cambio de la cuenta sintética de acudiente a docente mientras mantiene dos sesiones; se comprueba que ambas cookies dejan de autenticar y que el rol se puede restablecer.
- Esta comprobación cubre la invalidación inmediata de privilegios antiguos al cambiar un rol.
- `node --check` y `git diff --check` pasan; el flujo PostgreSQL espera el job CI.

### Ronda 1242 · Limpiar las solicitudes sintéticas de integración

- El teardown ahora elimina por ID la solicitud de privacidad sintética, sus eventos y solo las acciones de auditoría asociadas a ese ID, además de limpiar la cuenta E2E.
- Hice obligatorio el rol de migración local separado para la suite, validando loopback, misma base y usuario distinto; las solicitudes HTTP siguen probando el rol runtime.
- Documenté la precondición para que el E2E no deje datos de prueba huérfanos en una base sintética local.
- `node --check` en integración, harness y servidor, `npm test` (28/28) y `git diff --check` pasan. El teardown requiere CI o un PostgreSQL loopback local para comprobarse en ejecución.

### Ronda 1243 · Aislar efectos colaterales de integración

- La limpieza quita acciones de auditoría asociadas a los IDs sintéticos de usuario, registros, tareas y solicitud de privacidad; elimina eventos de privacidad antes de su solicitud.
- Moví la prueba de revocación de sesiones desde un docente de seed a la cuenta temporal del escenario, para que la integración no modifique cuentas compartidas.
- Sintaxis del E2E y `git diff --check` pasan; PostgreSQL local/CI debe confirmar las FKs y la transacción de teardown.

### Ronda 1244 · Exigir dos roles explícitos en integración

- El harness ahora rechaza DATABASE_URL/MIGRATION_DATABASE_URL que no sean esquemas PostgreSQL, apunten fuera de loopback o no incluyan usuarios explícitos y distintos en la misma base.
- Esta validación ocurre antes de iniciar el servidor o abrir conexiones de prueba.
- La comprobación del E2E con PostgreSQL continúa pendiente por falta de Docker local.

### Ronda 1245 · Restaurar estado del limitador tras E2E

- La prueba de rate limit guarda sus correos sintéticos; el teardown calcula las claves HMAC para direcciones loopback y borra únicamente esas entradas junto con el contador IP de prueba.
- Una ejecución ya no deja la IP local bloqueada durante 15 minutos ni conserva pares de correos sintéticos en `login_attempts`.

### Ronda 1246 · Confirmar CI del checkpoint backend

- El commit `afcd6b2` pasó el workflow Backend CI (run `47690742426`): pruebas unitarias, `npm audit --omit=dev`, roles PostgreSQL aislados, migración y seed, repetición de migraciones, backup/restore y E2E PostgreSQL.
- La integración confirmó limpieza, limitadores de login, recuperación administrativa, revocación de sesiones/cambios de rol y privacidad de entregas sobre PostgreSQL sintético.

### Ronda 1247 · Probar que la bitácora no copie datos sensibles

- Extendí el E2E para comprobar que las acciones de alta y restablecimiento de usuario no registren correo ni contraseña.
- También verifica que la auditoría de solicitudes de privacidad conserve eventos resumidos sin copiar detalles, notas internas ni resoluciones.
- `node --check` y `git diff --check` pasan; falta ejecutar estas aserciones con PostgreSQL en el job CI.

### Ronda 1248 · Probar límites de privilegio de administración

- Añadí al E2E una tentativa de docente para crear un usuario admin y una tentativa del admin activo para desactivarse/degradarse.
- Ambas deben responder 403/400 sin cambio de cuenta ni sesión.
- Sintaxis y diff pasan; las aserciones esperan la siguiente integración PostgreSQL de CI.

### Ronda 1249 · Limpiar sesiones vencidas por inactividad

- Extendí la limpieza de autenticación para borrar sesiones cuyo último uso supere 30 minutos aunque no hayan alcanzado su vencimiento absoluto de 8 horas.
- Añadí un índice sobre `sessions.last_seen`; la eliminación sigue limitada a 1000 filas por ciclo con `SKIP LOCKED` para no bloquear las solicitudes concurrentes.
- Actualicé el procedimiento técnico. La migración y el comportamiento PostgreSQL deben confirmarse en CI, ya que no hay Docker local.
- `migrationFiles()` reconoce la nueva migración como la 019; `npm test` pasa 28/28, sintaxis y `git diff --check` pasan. La ejecución de DDL/limpieza real queda para CI PostgreSQL.

### Ronda 1250 · Alinear documentación de la limpieza periódica

- Actualicé el runbook para precisar los dos criterios de borrado (vencimiento absoluto e inactividad), lotes separados de 1000 filas y ciclos posteriores si hay backlog.
- `git diff --check` pasa; el cambio de documentación no cambia el comportamiento.

### Ronda 1251 · Verificar el barrido de sesiones inactivas en PostgreSQL

- El E2E inserta con rol migrador una sesión sintética inactiva desde hace un día cuyo vencimiento absoluto aún está vigente; espera hasta 70 segundos al worker y exige que la fila desaparezca.
- El teardown elimina esa fila por ID si el barrido no llegó a ejecutarse o falló la prueba.
- Sintaxis y diff pasan; falta comprobar esta aserción con el worker y la migración en CI PostgreSQL.

### Ronda 1252 · Revocar acceso al retirar una asignación

- El E2E asigna al acudiente sintético el perfil de estudiante ya usado por la prueba, comprueba que aparece en `/api/students`, retira el vínculo y exige que la sesión del acudiente quede revocada.
- El teardown borra la relación y sus eventos de auditoría por IDs/acciones de la cuenta sintética, sin tocar vínculos de cuentas seed.
- Sintaxis y diff pasan; la verificación real requiere el PostgreSQL de integración en CI.

### Ronda 1253 · Confirmar que el acceso no regresa al iniciar sesión

- Extendí el E2E de asignaciones: luego de retirar el vínculo, comprueba tanto la revocación de la sesión vigente como que un nuevo inicio de sesión del acudiente ya no devuelve el perfil desvinculado.
- La comprobación ejercita el estado persistido del vínculo además de la invalidación de cookies/sesiones.
- `npm test` pasa 28/28 y la sintaxis/diff están limpios. PostgreSQL real no pudo arrancarse localmente porque Docker Desktop denegó acceso a su named pipe; la integración queda pendiente de CI.

### Ronda 1254 · Cubrir el acceso a calificaciones tras desvincular

- El E2E confirma que el vínculo activo permite consultar el endpoint de calificaciones y que, después de retirarlo, incluso una sesión nueva recibe 403 al consultar ese perfil.
- Se cubren el listado de perfiles y el recurso académico sensible, además de la revocación de la sesión antigua.
- Falta ejecutar la integración con PostgreSQL; Docker Desktop sigue denegando el acceso a su named pipe. Próximo checkpoint de Git: ronda 1255.

### Corrección del checkpoint 1255 · Corregir alcance en la prueba E2E

- El primer Backend CI encontró `ReferenceError: changedPassword is not defined`: la prueba de asignaciones usa la contraseña sintética fuera del bloque que la declaraba.
- Moví la variable al alcance de toda la prueba; ejecutaré de nuevo CI para validar el ciclo completo sobre PostgreSQL antes de dar el checkpoint por sano.
- El segundo CI detectó un caso real: si un login limpiaba datos justo antes del tick periódico, la protección contra ejecuciones repetidas hacía que ese tick se omitiera y el siguiente se retrasara hasta 120 segundos.

### Ronda 1256 · Hacer predecible el barrido periódico de autenticación

- El worker periódico ahora fuerza su ejecución cada minuto; las llamadas activadas por login conservan la deduplicación y no duplican un barrido concurrente.
- Esto corrige la demora observada en el E2E de sesiones inactivas y alinea el comportamiento con el runbook.
- Validación del cambio pendiente: Backend CI debe confirmar barrido, migración 019 y pruebas E2E en PostgreSQL.
