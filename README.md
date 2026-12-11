# Beverly Hills School · sitio y prototipo de Portal BHS

## Portal BHS y publicación

El Portal BHS usa Node.js y PostgreSQL. Para ejecutarlo localmente, consulta `NODE-POSTGRES.md`. Para publicar el sitio y la API en Vercel con PostgreSQL administrado, sigue `VERCEL.md`.

El portal nuevo reemplaza la pantalla bloqueada de la demo anterior. Los archivos `portal-ext-*`, `portal.js` y el esquema de Supabase se conservan como referencia; no son la implementación activa de Node. La implementación inicial de módulos es de registros de título y detalle, no incluye todavía todos los flujos del prototipo visual.

Sitio público estático (HTML, CSS y JavaScript) y prototipo de Portal BHS para **Beverly Hills School / Corporación Beverly Hills**, Cartagena de Indias. El portal activo usa Node.js y PostgreSQL; sus funciones y datos sintéticos se describen en `NODE-POSTGRES.md`.

## Cómo abrir
1. Abre esta carpeta en VS Code.
2. Usa **Open with Live Server** sobre `index.html` (hace falta servirla por HTTP).

Live Server solo sirve el sitio estático; no inicia la API ni conecta PostgreSQL.

## Identidad
- Logo: `assets/logo-beverlyhills.png` (fondo transparente; versión de baja resolución, pedir SVG al colegio).
- Colores: azul `#2A2778`, azul noche `#1B1950`, dorado `#EBC250`, rojo `#C8281E`, verde `#47781D`.
- Portal académico: `portal/live.js` + `server/` (prototipo Node.js/PostgreSQL con datos sintéticos); `portal/portal.js` y `portal-ext-*` son la versión de referencia antigua.

## Animaciones
- Capa de animaciones mejoradas del sitio público: `css/motion-plus.css` + `js/motion-plus.js`; segunda capa: `css/motion-extra.css` + `js/motion-extra.js`. Los archivos de animación del Portal antiguo no se cargan en el frontend Node. Lista de referencias en `MEJORAS-ANIMACIONES.md`.

## Notificaciones y app
- `NOTIFICACIONES.md` documenta el prototipo Portal/Supabase antiguo. El Portal Node actual no tiene instalación PWA, Web Push ni recuperación de acceso habilitadas.

## Seguridad
- Este repositorio sigue siendo una demostración. El Portal Node autentica contra PostgreSQL y aplica autorización en el servidor, pero el seed es sintético y no debe usarse con datos reales ni desplegarse como servicio escolar hasta completar las puertas de salida documentadas.
- Las cabeceras están configuradas en el código/Vercel y el esquema Node habilita RLS con política para el rol runtime; el despliegue efectivo aún no está verificado. Esa política no limita filas por estudiante/cliente: el ámbito lo impone y debe probarse en la API Node. Los SQL de `supabase/tests/` corresponden al prototipo antiguo, no a la integración actual. Nada de esto constituye auditoría o certificación.
- No desplegar con datos reales hasta completar las puertas de salida en `LISTA-SALIDA-COMERCIAL.md`, revisar el anexo con asesoría jurídica y probar el `RUNBOOK-OPERACION-SEGURA.md`.
- `ANEXO-TRATAMIENTO-DATOS-PLANTILLA.md` es un borrador contractual con campos pendientes, no debe firmarse sin adaptación y revisión por abogado colombiano.
- Las pruebas SQL están en `supabase/tests/rls_pruebas.sql` y solo deben ejecutarse en una base aislada de pruebas.

## Pendientes por confirmar con el colegio
- Fotos reales y autorizadas (las imágenes de `assets/` son provisionales).
- Número oficial de WhatsApp (hoy se usa el de la sede Crespo), dirección exacta de Crespo, rector/a, equipo docente, historia, calendario y manual de convivencia.
- Dominio propio (la URL canónica es provisional).
- Identidad legal/NIT, responsable de tratamiento, política y canales formales de privacidad deben ser confirmados por el colegio.
