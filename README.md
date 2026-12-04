# Beverly Hills School · Maqueta del sitio

Maqueta estática (HTML, CSS y JavaScript) del sitio de **Beverly Hills School / Corporación Beverly Hills**, Cartagena de Indias.

## Cómo abrir
1. Abre esta carpeta en VS Code.
2. Usa **Open with Live Server** sobre `index.html` (hace falta servirla por HTTP).

## Identidad
- Logo: `assets/logo-beverlyhills.png` (fondo transparente; versión de baja resolución, pedir SVG al colegio).
- Colores: azul `#2A2778`, azul noche `#1B1950`, dorado `#EBC250`, rojo `#C8281E`, verde `#47781D`.
- Portal académico: Portal BHS (carpeta portal/, maqueta de demostración).

## Animaciones
- Capa de animaciones mejoradas: `css/motion-plus.css` + `js/motion-plus.js` (sitio público) y `portal/portal-motion.css` + `portal/portal-motion.js` (Portal BHS). Segunda capa del sitio: `css/motion-extra.css` + `js/motion-extra.js`. Lista completa en `MEJORAS-ANIMACIONES.md`.

## Notificaciones y app
- El portal se instala en la pantalla de inicio y envía notificaciones: ver `NOTIFICACIONES.md`.

## Seguridad
- Revisión y 162 mejoras de seguridad en `SEGURIDAD.md` (CSP, claves con hash, sesiones con vencimiento, anti-XSS, validación de archivos, RLS en Supabase).
- Pruebas de la base: `psql "$DB_URL" -f supabase/tests/rls_pruebas.sql` (solo en una base de pruebas).

## Pendientes por confirmar con el colegio
- Fotos reales y autorizadas (las imágenes de `assets/` son provisionales).
- Número oficial de WhatsApp (hoy se usa el de la sede Crespo), dirección exacta de Crespo, rector/a, equipo docente, historia, calendario y manual de convivencia.
- Dominio propio (la URL canónica es provisional).
