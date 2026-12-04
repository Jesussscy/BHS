/* =====================================================================
   Portal BHS · portal-notify.js
   "Agregar a inicio" (instalar la app) y notificaciones del dispositivo.
   - Android, Windows, Mac y Linux: el navegador pide permiso y avisa.
   - iPhone/iPad (iOS 16.4+): primero hay que agregar el portal a la
     pantalla de inicio desde Safari y abrirlo desde ese ícono.
   - Modo demostración: los avisos salen de los datos del navegador
     (comunicados nuevos y tareas por vencer). Con Supabase, el servidor
     envía Web Push (ver NOTIFICACIONES.md y supabase/functions/enviar-aviso).
   ===================================================================== */
BHS.use(function (c) {
  'use strict';
  const { $, $$, store, toast, audit, V, dni, TASKS, news, R } = c;
  const SEC = window.BHSSec;

  // Clave pública VAPID del servidor de avisos. Vacía = modo demostración (sin Web Push real).
  const VAPID_PUBLIC_KEY = '';

  const ua = navigator.userAgent;
  const isIOS = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /android/i.test(ua);
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const supported = 'Notification' in window && 'serviceWorker' in navigator && window.isSecureContext;
  const iosVersion = () => { const m = ua.match(/OS (\d+)_(\d+)/); return m ? +m[1] + +m[2] / 10 : 0; };

  const DEF = { on: false, cats: { comunicados: true, tareas: true, notas: true, pagos: true }, priv: true };
  const prefs = () => { const all = store.get('bhs_notif') || {}; const p = all[dni] || {}; return { ...DEF, ...p, cats: { ...DEF.cats, ...(p.cats || {}) } }; };
  const savePrefs = p => { const all = store.get('bhs_notif') || {}; all[dni] = p; store.set('bhs_notif', all); };
  const seenGet = () => new Set(((store.get('bhs_notif_seen') || {})[dni]) || []);
  const seenAdd = ids => { const all = store.get('bhs_notif_seen') || {}; all[dni] = [...new Set([...(all[dni] || []), ...ids])].slice(-300); store.set('bhs_notif_seen', all); };
  const quietNow = () => { const h = new Date().getHours(); return h >= 21 || h < 6; };
  // El silencio nocturno es la misma preferencia de «Qué avisos quieres recibir» (portal-ext-b).
  const quietPref = () => { const x = (store.get('bhs_prefs') || {})[dni]; return x && typeof x.sil === 'boolean' ? x.sil : true; };

  async function swReg() {
    if (!('serviceWorker' in navigator) || !window.isSecureContext) return null;
    try { return (await navigator.serviceWorker.getRegistration('./')) || (await navigator.serviceWorker.register('sw.js', { scope: './' })); }
    catch (_) { return null; }
  }

  /* ---------- Qué hay pendiente (para avisos e insignia del ícono) ---------- */
  function pending() {
    const read = new Set(store.get('bhs_read') || []);
    const unread = news().filter(n => !read.has(n.id));
    const soon = R === 'estudiante' || R === 'acudiente'
      ? TASKS.filter(t => c.stRank(t) === 'pend' && t.due - Date.now() < 2 * 864e5 && t.due - Date.now() > -864e5) : [];
    return { unread, soon };
  }
  async function updateBadge() {
    const { unread, soon } = pending();
    const n = unread.length + soon.length;
    try { if (navigator.setAppBadge) n ? await navigator.setAppBadge(n) : await navigator.clearAppBadge(); } catch (_) { /* sin insignia */ }
  }

  /* ---------- Revisión de novedades → notificación del sistema ---------- */
  async function check() {
    updateBadge();
    const p = prefs();
    if (!supported || !p.on || Notification.permission !== 'granted' || (quietPref() && quietNow())) return;
    const reg = await swReg(); if (!reg) return;
    const seen = seenGet();
    const items = [];
    const { unread, soon } = pending();
    const ec = ((store.get('bhs_prefs') || {})[dni] || {}).cats;   // categorías elegidas en «Qué avisos quieres recibir»
    if (p.cats.comunicados) unread.filter(n => n.c === 'Urgente' || !Array.isArray(ec) || ec.includes(n.c)).forEach(n => !seen.has('n:' + n.id) && items.push({ id: 'n:' + n.id, title: n.c === 'Urgente' ? 'Comunicado urgente' : 'Nuevo comunicado', body: n.t, url: 'app.html#comunicados' }));
    if (p.cats.tareas) soon.forEach(t => !seen.has('t:' + t.id) && items.push({ id: 't:' + t.id, title: 'Tarea por entregar', body: t.t, url: 'app.html#tareas' }));
    if (!items.length) return;
    const show = items.length > 3 ? [{ id: 'resumen', title: 'Portal BHS', body: `Tienes ${items.length} avisos nuevos.`, url: 'app.html' }] : items;
    for (const it of show) {
      await reg.showNotification(it.title, {
        body: p.priv ? 'Abre el portal para verlo.' : SEC.cleanText(it.body, 120),
        tag: 'bhs-' + it.id, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', lang: 'es-CO',
        data: { url: it.url }
      });
    }
    seenAdd(items.map(i => i.id));
  }

  /* ---------- Web Push real (cuando haya servidor) ---------- */
  const b64ToBytes = b => { const p = '='.repeat((4 - b.length % 4) % 4); const s = atob((b + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(s, ch => ch.charCodeAt(0)); };
  async function subscribePush(reg) {
    if (!VAPID_PUBLIC_KEY || !reg.pushManager) return null;
    try {
      const sub = (await reg.pushManager.getSubscription()) || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(VAPID_PUBLIC_KEY) });
      // Con Supabase: guardar sub.toJSON() en la tabla push_suscripciones (endpoint + claves). Ver NOTIFICACIONES.md.
      return sub;
    } catch (_) { return null; }
  }
  async function unsubscribePush() {
    const reg = await swReg();
    try { const sub = reg && reg.pushManager && await reg.pushManager.getSubscription(); if (sub) await sub.unsubscribe(); } catch (_) { /* nada */ }
  }

  /* ---------- Guía "Agregar a inicio" según el dispositivo ---------- */
  const SHARE = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4"/><path d="M5 11v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8"/></svg>';
  const PLUS = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/></svg>';
  const DOTS = '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>';
  const APP = '<img src="icons/icon-192.png" width="22" height="22" alt="" style="border-radius:6px">';
  function guide(reason) {
    const d = document.createElement('dialog');
    d.className = 'xn-guide';
    d.setAttribute('aria-labelledby', 'xn-gt');
    let steps, extra = '';
    if (isIOS) {
      const old = iosVersion() && iosVersion() < 16.4;
      steps = [[SHARE, 'Abre esta página en <b>Safari</b> y toca <b>Compartir</b> (el cuadro con la flecha).'], [PLUS, 'Elige <b>Agregar a inicio</b> y toca <b>Agregar</b>.'], [APP, 'Abre <b>Portal BHS</b> desde el ícono nuevo, entra a <b>Mi cuenta</b> y activa las notificaciones.']];
      if (old) extra = '<p class="x-small">Tu iPhone tiene una versión anterior a iOS 16.4: podrás instalar el portal, pero las notificaciones necesitan actualizar iOS.</p>';
    } else if (isAndroid) {
      steps = [[DOTS, 'En Chrome, toca el menú <b>⋮</b> (arriba a la derecha).'], [PLUS, 'Elige <b>Instalar app</b> o <b>Agregar a la pantalla principal</b>.'], [APP, 'Abre <b>Portal BHS</b> desde tu pantalla de inicio.']];
    } else {
      steps = [[PLUS, 'En Chrome o Edge, haz clic en el ícono <b>Instalar</b> de la barra de direcciones (o menú → <b>Instalar Portal BHS</b>).'], [APP, 'El portal se abrirá en su propia ventana y quedará en tu menú de aplicaciones.']];
    }
    d.innerHTML = `<h2 id="xn-gt">Agregar Portal BHS a tu pantalla de inicio</h2>${reason ? `<p class="xn-why">${SEC.esc(reason)}</p>` : ''}<ol class="xn-steps">${steps.map(([i, t], n) => `<li style="--i:${n}"><span class="xn-ic">${i}</span><span>${t}</span></li>`).join('')}</ol>${extra}<div class="acts">${!isIOS && document.getElementById('xib') && !standalone() ? '<button class="btn" type="button" id="xn-now">Instalar ahora</button>' : ''}<button class="btn line" type="button" id="xn-close">Entendido</button></div>`;
    document.body.append(d);
    const close = () => { d.close(); d.remove(); };
    $('#xn-close', d).onclick = close;
    d.addEventListener('close', () => d.remove());
    const now = $('#xn-now', d);
    if (now) now.onclick = () => { close(); document.getElementById('xib')?.click(); };
    d.showModal();
  }

  /* ---------- Activar / desactivar ---------- */
  async function enable(vw) {
    if (isIOS && !standalone()) return guide('En iPhone y iPad las notificaciones solo funcionan con el portal agregado a la pantalla de inicio.');
    if (!supported) { toast('Este navegador no permite notificaciones. Prueba con Chrome, Edge o Safari actualizado.'); return; }
    if (Notification.permission === 'denied') { toast('Las notificaciones están bloqueadas. Actívalas en la configuración del navegador para este sitio.'); paint(vw); return; }
    const perm = await Notification.requestPermission();   // siempre tras un clic de la persona
    if (perm !== 'granted') { toast('No se activaron las notificaciones.'); paint(vw); return; }
    const p = prefs(); p.on = true; savePrefs(p);
    const reg = await swReg();
    if (reg) {
      await subscribePush(reg);
      await reg.showNotification('Notificaciones activadas', { body: 'Te avisaremos de comunicados y tareas en este dispositivo.', tag: 'bhs-bienvenida', icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', data: { url: 'app.html' } });
    }
    audit('Activó las notificaciones en un dispositivo');
    // Lo que ya estaba pendiente no se notifica de golpe: solo lo nuevo desde ahora.
    const { unread, soon } = pending();
    seenAdd([...unread.map(n => 'n:' + n.id), ...soon.map(t => 't:' + t.id)]);
    paint(vw);
  }
  async function disable(vw) {
    const p = prefs(); p.on = false; savePrefs(p);
    await unsubscribePush();
    audit('Desactivó las notificaciones en un dispositivo');
    toast('Notificaciones desactivadas en este dispositivo');
    paint(vw);
  }
  async function test() {
    if (!supported || Notification.permission !== 'granted') { toast('Primero activa las notificaciones.'); return; }
    const reg = await swReg(); if (!reg) return;
    const p = prefs();
    await reg.showNotification('Prueba de Portal BHS', { body: p.priv ? 'Abre el portal para verlo.' : 'Así se verá un aviso de un comunicado nuevo.', tag: 'bhs-prueba', icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', data: { url: 'app.html#comunicados' } });
    toast('Notificación de prueba enviada');
  }

  /* ---------- Tarjeta en "Mi cuenta" ---------- */
  function status() {
    const p = prefs();
    if (isIOS && !standalone()) return ['t-pend', 'Agrega el portal a tu pantalla de inicio para recibir avisos en iPhone.'];
    if (!supported) return ['t-late', 'Este navegador no admite notificaciones.'];
    if (Notification.permission === 'denied') return ['t-late', 'Bloqueadas en el navegador.'];
    if (p.on && Notification.permission === 'granted') return ['t-ok', 'Activas en este dispositivo' + (VAPID_PUBLIC_KEY ? '' : ' (modo demostración)') + '.'];
    return ['t-pend', 'Desactivadas.'];
  }
  function paint(vw) {
    const box = $('#xn', vw || document); if (!box) return;
    const [cls, txt] = status(), p = prefs();
    const st = $('#xn-st', box); st.className = 'tagp ' + cls; st.textContent = txt;
    const on = p.on && supported && Notification.permission === 'granted';
    const vis = (id, v) => { $(id, box).style.display = v ? '' : 'none'; };
    vis('#xn-on', !on); vis('#xn-off', on); vis('#xn-test', on);
    $('#xn-inst', box).textContent = standalone() ? 'El portal ya está en tu pantalla de inicio.' : 'Aún no está en tu pantalla de inicio.';
    vis('#xn-g', !standalone());
  }
  const baseC = V.cuenta;
  V.cuenta = () => {
    const p = prefs();
    const ck = (id, on, label) => `<label class="x-ck"><input type="checkbox" id="${id}" ${on ? 'checked' : ''}> ${label}</label>`;
    return baseC() + `<div class="band" style="margin-top:30px"><div class="plain" id="xn"><h3>Notificaciones y pantalla de inicio</h3>
 <p class="x-p">Recibe avisos de comunicados y tareas aunque no tengas el portal abierto.</p>
 <p style="margin:0 0 6px"><span id="xn-st" class="tagp"></span></p><p class="x-small" id="xn-inst" style="margin:0 0 12px"></p>
 <div class="acts" style="justify-content:flex-start;flex-wrap:wrap"><button class="btn" type="button" id="xn-on">Activar notificaciones</button><button class="btn line" type="button" id="xn-test" hidden>Enviar una prueba</button><button class="btn line" type="button" id="xn-off" hidden>Desactivar</button><button class="btn line" type="button" id="xn-g">Cómo agregar a inicio</button></div>
 <form id="xn-f" style="margin-top:16px"><fieldset class="x-fs"><legend>Avisarme de</legend>${ck('xn-c1', p.cats.comunicados, 'Comunicados')}${ck('xn-c2', p.cats.tareas, 'Tareas por entregar')}${ck('xn-c3', p.cats.notas, 'Notas publicadas')}${ck('xn-c4', p.cats.pagos, 'Pagos y vencimientos')}</fieldset>
 <fieldset class="x-fs"><legend>Privacidad</legend>${ck('xn-p', p.priv, 'Ocultar el contenido en la pantalla bloqueada (recomendado)')}<p class="x-small" style="margin:6px 0 0">El horario de silencio se configura arriba, en «Qué avisos quieres recibir».</p></fieldset>
 <button class="btn line">Guardar preferencias de avisos</button></form></div></div>`;
  };
  c.on('cuenta', vw => {
    paint(vw);
    $('#xn-on', vw).onclick = () => enable(vw);
    $('#xn-off', vw).onclick = () => disable(vw);
    $('#xn-test', vw).onclick = test;
    $('#xn-g', vw).onclick = () => guide();
    $('#xn-f', vw).onsubmit = e => {
      e.preventDefault();
      const p = prefs();
      p.cats = { comunicados: $('#xn-c1', vw).checked, tareas: $('#xn-c2', vw).checked, notas: $('#xn-c3', vw).checked, pagos: $('#xn-c4', vw).checked };
      p.priv = $('#xn-p', vw).checked;
      savePrefs(p); audit('Cambió sus preferencias de notificaciones'); toast('Preferencias de avisos guardadas');
    };
    // En iPhone el botón "Instalar" del portal abre la guía paso a paso.
    const ib = $('#xib', vw);
    if (ib && isIOS && !standalone()) ib.onclick = () => guide();
  });

  /* ---------- Arranque ---------- */
  c.ready(() => {
    setTimeout(check, 2500);
    setInterval(check, 5 * 60000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) updateBadge(); });
    // Al leer comunicados, la insignia del ícono se actualiza.
    addEventListener('storage', e => { if (e.key === 'bhs_read') updateBadge(); });
    document.addEventListener('click', () => setTimeout(updateBadge, 400));
    // Primera vez en el ícono de inicio: invitación suave a activar avisos (sin pedir permiso solo).
    if (standalone() && supported && Notification.permission === 'default' && !prefs().on && !sessionStorage.getItem('xn-hint')) {
      sessionStorage.setItem('xn-hint', '1');
      setTimeout(() => toast('Activa las notificaciones en Mi cuenta para no perderte ningún aviso'), 4000);
    }
  });
});
