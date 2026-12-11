# Mejoras de animación · Beverly Hills School

Capa nueva de animaciones (primera ronda: 59 mejoras; segunda ronda, solo sitio público: 55 mejoras más) para el sitio público y el Portal BHS. No reemplaza las animaciones que ya existían: se suma encima, usando propiedades independientes (`translate`, `scale`, `rotate`) y la Web Animations API para no pisar las transiciones actuales. Revisión posterior: se retiraron el pulso infinito del nivel seleccionado y el saludo automático periódico del botón de WhatsApp; el nivel activo mantiene su indicador estático y WhatsApp conserva su realce al pasar el puntero.

**Archivos nuevos**
- `css/motion-plus.css` y `js/motion-plus.js`: todas las páginas públicas (inicio, `academica/`, `admisiones/`, `nosotros/`, admisiones, galería, noticias, nosotros y privacidad).
- `portal/portal-motion.css` y `portal/portal-motion.js`: login y aplicación del portal.
- `portal/sw.js`: caché subida a `bhs-portal-v5` y ahora incluye los dos archivos nuevos.

Todo respeta "reducir movimiento" del sistema y el botón "Pausar animaciones" del pie de página (ahora vale en todas las páginas).

Copia de seguridad de lo anterior: `_backup_pre_animaciones/`.

## Sitio público (todas las páginas)
1. Transición suave entre páginas (View Transitions entre documentos).
2. El escudo del encabezado "viaja" de una página a la siguiente.
3. Salida con fundido en navegadores sin View Transitions.
4. Los enlaces internos dejan el título a la vista, sin quedar tapado por el encabezado fijo.
5. Barra dorada de progreso de lectura arriba de la página.
6. Botón "volver arriba" con un anillo que muestra cuánto falta por leer.
7. Onda al pulsar botones, tarjetas de apartados y preguntas frecuentes.
8. Las tarjetas se comprimen al tocarlas y rebotan al soltarlas.
9. Anillo de foco dorado que se desliza entre elementos al navegar con teclado.
10. El encabezado se esconde al bajar y vuelve al subir (nunca con un menú abierto).
11. Los enlaces del mega menú entran en cascada.
12. Los enlaces del mega menú se desplazan suavemente al pasar el puntero.
13. Inclinación 3D sutil en tarjetas (opiniones, equipo, pilares, cifras, redes).
14. Brillo que sigue al puntero sobre esas tarjetas.
15. Halo de luz dorada que sigue al puntero en la portada.
16. Parallax en la portada: el fondo baja más lento y el texto se desvanece al bajar.
17. Botones magnéticos en las llamadas principales (matrículas, oferta, admisiones).
18. Las fotos aparecen con fundido y enfoque al cargar, incluidas las que se dibujan después (equipo, redes).
19. Aparición escalonada al hacer scroll en las secciones que no tenían animación (equipo, sedes, preguntas frecuentes, pie de página).
20. Preguntas frecuentes: se despliegan y se pliegan con suavidad, y la respuesta entra en cascada.
21. La pregunta abierta se resalta con sombra y borde.
22. Al saltar a una sección desde el menú, su título se ilumina un instante.
23. Subrayado que crece en los enlaces del pie de página.
24. Íconos de redes y escudo del pie con un pequeño rebote.
25. Ventanas emergentes (oferta, pilares) con salida animada y fondo desenfocado.
26. Las animaciones decorativas se detienen cuando la pestaña no está visible.
27. La preferencia "Pausar animaciones" se respeta en todas las páginas.
28. Selección de texto con los colores del colegio.
29. Títulos equilibrados y párrafos sin palabras sueltas al final.

## Páginas internas (Académica, Nosotros, Admisiones y páginas de contenido)
30. Encabezado fijo que se vuelve translúcido, con sombra, al bajar.
31. El escudo del encabezado se balancea al pasar el puntero.
32. La flecha de "Volver al inicio" se desliza.
33. Subrayado dorado y rojo que se dibuja bajo el título principal.
34. Destello que recorre el aviso de maqueta.
35. Viñetas doradas que aparecen con rebote.
36. El contenido (títulos, párrafos, listas, tarjetas) entra escalonado.
37. Tarjetas de apartados con elevación, borde de color y flecha que entra.
38. El apartado en el que estás queda resaltado en el menú de apartados.
39. Filas de tablas resaltadas al pasar el puntero (horario de clases).
40. Imagen de portada con zoom lento en las páginas de contenido.

## Portal BHS
41. El paso del login al portal queda solo con la animación de puertas: se retiró una transición que chocaba con ella y dejaba un error en la consola.
42. Cambio de tema claro/oscuro con revelado circular desde el botón.
43. Onda al pulsar botones, pestañas, accesos rápidos y selector de hijos.
44. Cada paso del login (clave nueva, recuperar clave) entra en cascada.
45. Halo de foco en los campos de los formularios.
46. Al cambiar de pestaña, los bloques, las filas de listas y las de tablas entran escalonados.
47. Accesos rápidos que entran con rebote, se elevan y giran su ícono.
48. Cifras que cuentan hasta su valor (saldo, promedios, pagos, alumnos en riesgo).
49. Barras de porcentaje que crecen al aparecer.
50. Indicador de pestaña con un rebote suave al moverse.
51. Pastilla de color al pasar sobre una pestaña; los contadores rojos aparecen con un "pop".
52. Selector de hijos: la tarjeta se eleva y el avatar elegido rebota.
53. Las filas de tareas y comunicados se deslizan al pasar el puntero.
54. Destello que recorre la tarjeta del promedio.
55. La campana se mueve al entrar si hay notificaciones.
56. Avisos (toasts) que entran con rebote y muestran una barra de tiempo.
57. Diálogos del portal con salida animada y fondo desenfocado.
58. El saludo "Hola, …" entra con un fundido suave.
59. Barra inferior en el celular: el ícono activo da un saltito.

## Segunda ronda · sitio público (55 mejoras más)

Archivos: `css/motion-extra.css` y `js/motion-extra.js`, cargados en las 22 páginas públicas.

### Encabezado y menú
60. El encabezado entra escalonado en la primera visita.
61. El escudo del encabezado brilla al cargar.
62. Un indicador dorado se desliza bajo la opción del menú que señalas.
63. El resto de la página se atenúa cuando un menú desplegable está abierto.
64. En el menú del celular, los apartados se despliegan y pliegan con suavidad.
65. El botón de menú del celular gira con rebote al abrirse.

### Portada
66. La foto de portada entra con un zoom lento.
67. Las etiquetas Preescolar, Primaria y Bachillerato aparecen una por una.
68. El sello "Matrículas 2027" gira más rápido al pasar el puntero.
69. La indicación "Bajar" se desvanece cuando empiezas a bajar.
70. La cinta de mensajes se frena al pasar el puntero.

### Accesos, pilares y niveles
71. Los accesos rápidos llegan en cascada.
72. El ícono de cada acceso salta al pasar el puntero.
73. Los pilares de identidad suben uno tras otro.
74. La ventana de cada pilar nace desde la columna que tocaste.
75. Las formas decorativas de Niveles siguen al puntero.
76. (Retirado en revisión posterior) El nivel elegido conserva su indicador estático de selección sin pulso infinito.
77. Los botones de grado rebotan al elegirlos.
78. El control deslizante de grados brilla y crece al arrastrarlo.

### Equipo
79. Una pastilla se desliza entre las sedes del filtro.
80. Las fichas del equipo entran en cascada al cambiar de sede.
81. Barra de progreso bajo el carrusel de docentes.
82. Las flechas del carrusel se mueven hacia su dirección.

### Admisiones y sedes
83. Los pasos de admisión aparecen de a uno.
84. "2027" brilla al aparecer.
85. Las tarjetas de sedes llegan una por una.
86. La tarjeta de sede se eleva al pasar el puntero.
87. El escudo de cada sede se balancea.
88. "Copiar" cambia a "✓ Copiado" con un rebote verde.
89. La flecha de "Cómo llegar" se desplaza.

### Vida escolar, valores y cifras
90. Zoom suave en la foto del mosaico bajo el puntero, y la columna se detiene.
91. El ícono de "Pausar fotos" gira al cambiar.
92. Las tarjetas de Instagram se abren en abanico.
93. Las tarjetas de redes cambian con un fundido al elegir otra cuenta.
94. La estrella de cada valor gira al pasar el puntero.
95. El borde de cada valor se ilumina en dorado.
96. Las cifras destellan al terminar de contar.
97. La foto de fondo de "¿Sabías que…?" se desplaza con el scroll (navegadores compatibles).
98. Las etiquetas de sección se ajustan con el scroll (navegadores compatibles).

### Preguntas, pie y ayudas
99. El "+" de cada pregunta gira hasta "×" al abrirla.
100. Los títulos del pie de página dibujan una línea dorada.
101. Etiquetas flotantes animadas para los íconos sin texto (redes, volver arriba, menú).
102. (Retirado en revisión posterior) Sin saludo periódico de WhatsApp; conserva el realce al pasar el puntero y reducir movimiento no deja temporizadores activos.
103. El asistente muestra una burbuja de bienvenida una vez por visita.
104. Los mensajes y opciones del asistente entran con suavidad.
105. Las opciones del directorio de WhatsApp aparecen en cascada.
106. La invitación de admisiones celebra con destellos al abrirse.
107. Brillo de espera mientras cargan las fotos.

### Páginas internas y galería
108. Miga de pan (Inicio › Académica › …) con flechas animadas.
109. Los subtítulos dibujan una barra dorada al aparecer.
110. Visor de fotos en la galería: la foto crece desde su miniatura y se navega con flechas.
111. Botón "Ampliar" que aparece con rebote sobre cada foto.
112. Las tarjetas de la galería y de noticias se inclinan con el puntero.
113. Si pausas las animaciones, los efectos activos se limpian al instante.
114. Corregido: los enlaces del pie de las páginas cortas quedaban invisibles al llegar al final.
