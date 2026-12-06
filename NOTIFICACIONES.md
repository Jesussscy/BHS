# Notificaciones y "Agregar a inicio" · Portal BHS antiguo

> **Alcance:** este documento describe la maqueta anterior basada en `portal.js`, `portal-ext-*` y Supabase. No describe el Portal activo Node.js/PostgreSQL (`portal/live.js`): allí la instalación PWA, Web Push y los flujos de notificación aún no están habilitados. Los comandos y pasos siguientes no configuran la implementación Node.

## Cómo funcionaba el prototipo anterior

El portal ya se puede **instalar** (agregar a la pantalla de inicio) y **mandar notificaciones del sistema** desde el navegador:

1. La persona entra a **Mi cuenta → Notificaciones y pantalla de inicio**.
2. Toca **Activar notificaciones**. El navegador pide permiso (nunca se pide solo al cargar la página).
3. Mientras el portal esté abierto (aunque sea en segundo plano), cada 5 minutos revisa si hay **comunicados nuevos** o **tareas por vencer** y muestra un aviso del sistema. Al tocarlo, abre la sección correspondiente.
4. El ícono de la app muestra un **número (insignia)** con lo pendiente, en los sistemas que lo permiten.

Opciones de la persona: qué tipos de aviso recibe, **ocultar el contenido en la pantalla bloqueada** (activado por defecto) y el silencio de 9 p. m. a 6 a. m. (el de «Qué avisos quieres recibir»).

> En modo demostración los avisos salen de los datos guardados en el navegador. Para que lleguen **con el portal cerrado** hace falta el servidor de avisos (Web Push), ya preparado y explicado abajo.

## Por dispositivo

| Dispositivo | Agregar a inicio | Notificaciones |
|---|---|---|
| Android (Chrome, Edge, Samsung) | Menú ⋮ → **Instalar app** (o el botón "Instalar ahora" del portal) | Sí, desde el navegador o la app instalada |
| Windows / Mac / Linux (Chrome, Edge) | Ícono **Instalar** en la barra de direcciones | Sí |
| iPhone / iPad (iOS 16.4 o más) | Safari → **Compartir** → **Agregar a inicio** | **Solo** si se abre desde el ícono de inicio |
| iPhone con iOS anterior a 16.4 | Sí se puede agregar | No (Apple no lo permite) |
| Firefox en escritorio | Instalación limitada o no disponible según la versión | Sí |

El portal detecta el dispositivo y muestra la guía paso a paso que corresponde (botón **Cómo agregar a inicio**). En iPhone, el botón "Activar notificaciones" lleva primero a esa guía.

## Activar el envío real (Web Push con Supabase)

1. **Claves VAPID** (una sola vez):
   ```bash
   npx web-push generate-vapid-keys
   ```
2. **Secretos** en Supabase (nunca en el código ni en el repositorio):
   ```bash
   supabase secrets set VAPID_PUBLIC_KEY=... VAPID_PRIVATE_KEY=... \
     VAPID_SUBJECT=mailto:beverlyhillsschool@hotmail.com \
     PORTAL_ORIGIN=https://beverlyhills-portal.vercel.app
   ```
3. **Base de datos**: aplicar `supabase/schema.sql` (crea `push_suscripciones` y `envios_avisos`).
4. **Función**: `supabase functions deploy enviar-aviso`.
5. **Portal**: poner la clave **pública** en `VAPID_PUBLIC_KEY` dentro de `portal/portal-notify.js` y guardar la suscripción del dispositivo en la tabla `push_suscripciones` (`endpoint`, `keys.p256dh`, `keys.auth`). La clave privada nunca va al navegador.
6. **Envío**: al publicar un comunicado, el portal (o un *Database Webhook* sobre `comunicados`) llama a la función:
   ```http
   POST /functions/v1/enviar-aviso
   Authorization: Bearer <sesión de quien publica>
   { "categoria": "comunicados", "titulo": "Nuevo comunicado", "cuerpo": "Entrega de boletines",
     "url": "app.html#comunicados", "perfiles": ["<uuid>", "..."] }
   ```

## Seguridad de las notificaciones
- El permiso se pide solo cuando la persona toca el botón.
- Por defecto el aviso **no muestra detalles** en la pantalla bloqueada ("Tienes un aviso nuevo").
- El service worker limpia y recorta el texto, y al tocar un aviso **solo abre páginas del portal** (un enlace externo se reemplaza por el portal).
- La tabla de suscripciones tiene RLS (cada quien ve y borra solo las suyas), acepta solo servicios push conocidos (Google, Mozilla, Apple, Microsoft) y como máximo 5 dispositivos por persona.
- La función de envío verifica la sesión y el rol, cierra CORS al dominio del portal, limita a 1 envío por minuto y 30 por hora, respeta el silencio nocturno y borra sola las suscripciones vencidas.
