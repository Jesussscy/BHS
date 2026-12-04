/* =====================================================================
   Portal BHS · portal-security.js
   Capa de seguridad del portal. Se carga ANTES de portal.js.
   Importante: en modo demostración todo vive en el navegador. La
   seguridad real (quién puede ver qué) la garantizan Supabase Auth y las
   políticas RLS de supabase/schema.sql cuando se conecte el backend.
   Esta capa reduce riesgos en el cliente: XSS, claves en texto plano,
   fuerza bruta, sesiones eternas, archivos peligrosos, CSV con fórmulas…
   ===================================================================== */
(function () {
  'use strict';
  const W = window, D = document;

  /* ---------- 1. Anti-clickjacking (respaldo de frame-ancestors) ---------- */
  if (W.top !== W.self) {
    D.documentElement.style.display = 'none';
    try { W.top.location.replace(W.self.location.href); } catch (_) { /* marco de otro origen: la página queda oculta */ }
  }

  /* ---------- 2. Escape de texto para HTML y atributos ---------- */
  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;', '=': '&#61;' };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"'`=]/g, c => ESC[c]);

  /* ---------- 3. Limpieza de texto (caracteres de control e invisibles) ---------- */
  const CTRL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F​-‏‪-‮⁦-⁩﻿]/g;
  const CTRL_T = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/;
  const cleanText = (s, max = 2000) => String(s == null ? '' : s).normalize('NFC').replace(CTRL, '').slice(0, max);
  const maskMail = m => { const s = String(m || ''); const i = s.indexOf('@'); return i > 1 ? s[0] + '•••' + s.slice(i - 1) : s; };
  const cleanName = s => cleanText(s, 120).replace(/[\\/:*?"<>|]/g, '_').replace(/^\.+/, '').trim() || 'archivo';

  /* ---------- 4. Sanitizador de HTML (respaldo si algún dato no se escapó) ---------- */
  const BAD_TAGS = new Set(['SCRIPT', 'IFRAME', 'FRAME', 'FRAMESET', 'OBJECT', 'EMBED', 'APPLET', 'BASE', 'META', 'LINK', 'NOSCRIPT', 'PORTAL', 'STYLE', 'FOREIGNOBJECT']);
  const URL_ATTRS = new Set(['href', 'src', 'action', 'formaction', 'xlink:href', 'poster', 'background', 'data', 'cite', 'srcset']);
  const SAFE_URL = /^(?:(?:https?|mailto|tel):|blob:|#|\/|\.{0,2}\/|[^:]*$)/i;
  const SAFE_DATA_IMG = /^data:image\/(?:png|jpe?g|gif|webp);base64,[a-z0-9+/=\s]+$/i;
  const htmlDesc = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
  const outerDesc = Object.getOwnPropertyDescriptor(Element.prototype, 'outerHTML');
  let inside = 0;
  const parser = new DOMParser();
  function sanitize(html) {
    const s = String(html == null ? '' : html);
    if (s.indexOf('<') === -1 && s.indexOf('&') === -1) return s;
    inside++;
    try {
      // Documento inerte aparte: sin CSP, sin scripts y sin cargar imágenes mientras se revisa.
      const tpl = parser.parseFromString('<template>' + s.replace(/<[^>]*>/g, tag => tag.replace(/([\s/"'])on([a-z]+\s*=)/gi, '$1data-x-on$2')) + '</template>', 'text/html').querySelector('template');
      const walker = tpl.ownerDocument.createTreeWalker(tpl.content, NodeFilter.SHOW_ELEMENT);
      const drop = [];
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        if (BAD_TAGS.has(n.nodeName.toUpperCase())) { drop.push(n); continue; }
        for (const a of [...n.attributes]) {
          const name = a.name.toLowerCase();
          const value = a.value.replace(/[\u0000- ]/g, '');
          if (name.startsWith('on') || name.startsWith('data-x-on') || name === 'srcdoc' || name === 'formaction') { n.removeAttribute(a.name); continue; }
          if (URL_ATTRS.has(name) && !(SAFE_URL.test(value) || (name === 'src' && SAFE_DATA_IMG.test(value)))) { n.removeAttribute(a.name); continue; }
          if (name === 'style' && /expression\s*\(|javascript:|url\s*\(\s*['"]?\s*(?:javascript|data:text)/i.test(a.value)) n.removeAttribute(a.name);
        }
        if (n.nodeName === 'A' && n.getAttribute('target') === '_blank') n.setAttribute('rel', 'noopener noreferrer');
      }
      drop.forEach(n => n.remove());
      return htmlDesc.get.call(tpl);
    } finally { inside--; }
  }
  // Todos los innerHTML / outerHTML / insertAdjacentHTML pasan por el sanitizador.
  Object.defineProperty(Element.prototype, 'innerHTML', {
    configurable: true, enumerable: htmlDesc.enumerable, get: htmlDesc.get,
    set(v) { htmlDesc.set.call(this, inside ? v : sanitize(v)); }
  });
  if (outerDesc) Object.defineProperty(Element.prototype, 'outerHTML', {
    configurable: true, enumerable: outerDesc.enumerable, get: outerDesc.get,
    set(v) { outerDesc.set.call(this, sanitize(v)); }
  });
  const iah = Element.prototype.insertAdjacentHTML;
  Element.prototype.insertAdjacentHTML = function (pos, html) { return iah.call(this, pos, sanitize(html)); };
  D.write = D.writeln = () => { throw new Error('document.write está deshabilitado en el Portal BHS'); };

  // Trusted Types (Chrome/Edge): política por defecto que también sanea.
  if (W.trustedTypes && W.trustedTypes.createPolicy) {
    try {
      W.trustedTypes.createPolicy('default', {
        createHTML: s => (inside ? s : sanitize(s)),
        createScriptURL: s => { const u = new URL(s, location.href); if (u.origin !== location.origin) throw new TypeError('URL de script no permitida'); return u.href; },
        createScript: () => { throw new TypeError('Código dinámico no permitido'); }
      });
    } catch (_) { /* ya existe */ }
  }

  /* ---------- 5. Almacenamiento seguro (sin contaminación de prototipos) ---------- */
  const reviver = (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k), reviver); } catch (_) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) { /* almacenamiento lleno o bloqueado */ } }
  };

  /* ---------- 6. Criptografía: claves con PBKDF2-SHA256 + sal ---------- */
  const enc = new TextEncoder();
  const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const randomBytes = n => crypto.getRandomValues(new Uint8Array(n));
  const randomId = (n = 16) => [...randomBytes(n)].map(b => b.toString(16).padStart(2, '0')).join('');
  const hasCrypto = !!(W.crypto && crypto.subtle && W.isSecureContext);
  const ITER = 210000;
  async function derive(pw, salt, it) {
    const key = await crypto.subtle.importKey('raw', enc.encode(String(pw).normalize('NFKC')), 'PBKDF2', false, ['deriveBits']);
    return b64(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: it }, key, 256));
  }
  const sameText = (a, b) => { // comparación en tiempo constante
    a = String(a); b = String(b);
    let r = a.length ^ b.length;
    for (let i = 0; i < Math.max(a.length, b.length); i++) r |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
    return r === 0;
  };
  async function makeRecord(pw) {
    if (!hasCrypto) throw new Error('Abre el portal por https o localhost para proteger las claves.');
    const salt = randomBytes(16);
    return { v: 2, alg: 'PBKDF2-SHA256', it: ITER, salt: b64(salt), hash: await derive(pw, salt, ITER), ts: Date.now() };
  }
  async function setPassword(doc, pw) {
    const all = store.get('bhs_creds') || {};
    all[doc] = await makeRecord(pw);
    store.set('bhs_creds', all);
    // Cambiar la clave rota la sesión de esta pestaña y cierra las demás (incluida la sesión recordada).
    if (sessionStorage.getItem('bhs_sess') === doc) {
      const hadRemember = (store.get('bhs_remember') || {}).doc === doc;
      const meta = JSON.parse(sessionStorage.getItem('bhs_sid') || '{}', reviver);
      meta.sid = randomId(); meta.ua = uaTag();
      sessionStorage.setItem('bhs_sid', JSON.stringify(meta));
      if (hadRemember) store.set('bhs_remember', { doc, rid: randomId(), iat: Date.now(), exp: Date.now() + REMEMBER_DAYS * 864e5, ua: uaTag(), pw: pwVersion(doc) });
      store.set('bhs_logout', Date.now());
    }
  }
  // Claves filtradas: consulta anónima a Have I Been Pwned (solo viajan 5 caracteres del hash SHA-1).
  async function pwned(pw) {
    if (!hasCrypto || !navigator.onLine) return 0;
    try {
      const h = [...new Uint8Array(await crypto.subtle.digest('SHA-1', enc.encode(pw)))].map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();
      const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 3500);
      const res = await fetch('https://api.pwnedpasswords.com/range/' + h.slice(0, 5), { signal: ctl.signal, headers: { 'Add-Padding': 'true' }, referrerPolicy: 'no-referrer', credentials: 'omit', cache: 'no-store' });
      clearTimeout(tm);
      if (!res.ok) return 0;
      const line = (await res.text()).split('\n').find(l => l.startsWith(h.slice(5)));
      return line ? parseInt(line.split(':')[1], 10) || 0 : 0;
    } catch (_) { return 0; } // sin conexión: no se bloquea al usuario
  }
  // true = coincide · false = no coincide · null = el usuario aún no tiene clave propia
  async function verifyPassword(doc, pw) {
    const rec = (store.get('bhs_creds') || {})[doc];
    if (!rec) return null;
    if (rec.pwd != null) { // formato viejo en texto plano: se compara y se migra
      const ok = sameText(rec.pwd, pw);
      if (ok && hasCrypto) await setPassword(doc, pw);
      return ok;
    }
    if (!hasCrypto || !rec.salt || !rec.hash) return false;
    return sameText(await derive(pw, unb64(rec.salt), rec.it || ITER), rec.hash);
  }
  // Migración automática: ninguna clave queda guardada en texto plano.
  async function migrate() {
    if (!hasCrypto) return;
    const all = store.get('bhs_creds') || {};
    let changed = false;
    for (const doc of Object.keys(all)) {
      if (all[doc] && typeof all[doc].pwd === 'string') { all[doc] = await makeRecord(all[doc].pwd); changed = true; }
    }
    if (changed) store.set('bhs_creds', all);
  }
  migrate();

  /* ---------- 7. Política de claves ---------- */
  const COMMON = ['12345678', '123456789', '1234567890', 'password', 'password1', 'contrasena', 'contraseña', 'qwerty123', 'qwertyui', 'abc12345', 'abcd1234', 'colegio1', 'colegio123', 'beverly1', 'beverly123', 'bhs12345', 'portal123', 'cartagena1', 'admin123', 'iloveyou1', 'teamo123', '11111111', '00000000', 'clave123', 'clave1234'];
  const fold = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  function checkPassword(pw, ctx = {}) {
    const v = String(pw || '');
    if (v.length < 8) return 'La clave necesita 8 caracteres o más.';
    if (v.length > 64) return 'La clave puede tener como máximo 64 caracteres.';
    if (!/[a-zñáéíóú]/i.test(v)) return 'La clave necesita al menos una letra.';
    if (!/\d/.test(v)) return 'La clave necesita al menos un número.';
    if (/^\s|\s$/.test(v)) return 'La clave no puede empezar ni terminar con espacios.';
    if (/(.)\1{3,}/.test(v)) return 'Evita repetir el mismo carácter 4 veces seguidas.';
    const f = fold(v);
    if (COMMON.includes(f)) return 'Esa clave es muy común. Elige otra.';
    if (ctx.doc && f.includes(String(ctx.doc))) return 'La clave no puede contener tu documento.';
    if (ctx.first && fold(ctx.first).length > 2 && f.includes(fold(ctx.first))) return 'La clave no puede contener tu nombre.';
    if (/0123|1234|2345|3456|4567|5678|6789|abcd|qwer/.test(f) && v.length < 12) return 'Evita secuencias como 1234 o abcd.';
    return '';
  }
  const passwordScore = pw => {
    const v = String(pw || '');
    let s = 0;
    if (v.length >= 8) s++;
    if (/[a-z]/i.test(v) && /\d/.test(v)) s++;
    if (v.length >= 12 || /[^a-z0-9]/i.test(v)) s++;
    return s;
  };

  /* ---------- 8. Validaciones de entrada ---------- */
  const valid = {
    doc: v => /^\d{4,12}$/.test(String(v)),
    email: v => { const s = String(v).trim(); return s.length <= 254 && /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*\.[a-z]{2,}$/i.test(s) && !/\.\./.test(s); },
    phoneCO: v => /^3\d{9}$/.test(String(v).replace(/\D/g, '').replace(/^57(?=3\d{9}$)/, '')),
    code6: v => /^\d{6}$/.test(String(v).trim()),
    date: v => /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(new Date(v + 'T00:00:00')),
    text: (v, min = 1, max = 2000) => { const s = cleanText(v, max + 1).trim(); return s.length >= min && s.length <= max; }
  };

  /* ---------- 9. Freno a la fuerza bruta (por dispositivo) ---------- */
  const THR = 'bhs_thr';
  const throttle = {
    wait() { const t = store.get(THR); return t && t.until > Date.now() ? Math.ceil((t.until - Date.now()) / 1000) : 0; },
    fail() {
      const t = store.get(THR) || { n: 0 };
      t.n = (t.n || 0) + 1;
      if (t.n >= 3) t.until = Date.now() + Math.min(60, 2 ** (t.n - 2)) * 1000;
      t.last = Date.now();
      store.set(THR, t);
    },
    ok() { localStorage.removeItem(THR); }
  };
  // Tiempo de respuesta parejo: no revela si el documento existe.
  const evenDelay = start => new Promise(r => setTimeout(r, Math.max(0, 650 + Math.random() * 250 - (performance.now() - start))));

  /* ---------- 10. Sesiones con caducidad ---------- */
  const SESSION_HOURS = 8, REMEMBER_DAYS = 14;
  // Huella simple del navegador: una sesión copiada a otro navegador no sirve.
  const uaTag = () => { let h = 2166136261; for (const ch of navigator.userAgent) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16); };
  const pwVersion = doc => ((store.get('bhs_creds') || {})[doc] || {}).ts || 0;
  const deviceId = () => { let d = localStorage.getItem('bhs_dev'); if (!/^[a-f0-9]{16}$/.test(d || '')) { d = randomId(8); try { localStorage.setItem('bhs_dev', d); } catch (_) { /* sin almacenamiento */ } } return d; };
  const browserName = () => { const u = navigator.userAgent; return /Edg\//.test(u) ? 'Edge' : /OPR\//.test(u) ? 'Opera' : /Chrome\//.test(u) ? 'Chrome' : /Safari\//.test(u) ? 'Safari' : /Firefox\//.test(u) ? 'Firefox' : 'Navegador'; };
  const osName = () => { const u = navigator.userAgent; return /iPhone|iPad/.test(u) ? 'iPhone/iPad' : /Android/.test(u) ? 'Android' : /Windows/.test(u) ? 'Windows' : /Mac OS/.test(u) ? 'Mac' : /Linux/.test(u) ? 'Linux' : ''; };
  function logSecurity(act, who) {
    const a = store.get('bhs_audit') || [];
    a.unshift({ t: Date.now(), who: who || sessionStorage.getItem('bhs_sess') || 'sistema', act: String(act).slice(0, 300) });
    store.set('bhs_audit', a.slice(0, 200));
  }
  function recordLogin(doc, via) {
    const all = store.get('bhs_hist') || {};
    const list = Array.isArray(all[doc]) ? all[doc] : [];
    const dev = deviceId();
    if (list.length && !list.some(x => x && x.dev === dev)) logSecurity('Ingreso desde un dispositivo o navegador nuevo', doc);
    list.unshift({ t: Date.now(), dev, nav: browserName(), os: osName(), via });
    all[doc] = list.slice(0, 10);
    store.set('bhs_hist', all);
  }
  const loginHistory = doc => ((store.get('bhs_hist') || {})[doc] || []).filter(x => x && typeof x.t === 'number');
  function startSession(doc, remember, via) {
    const now = Date.now();
    sessionStorage.setItem('bhs_sess', doc);
    sessionStorage.setItem('bhs_sid', JSON.stringify({ sid: randomId(), doc, iat: now, exp: now + SESSION_HOURS * 36e5, ua: uaTag() }));
    if (remember) store.set('bhs_remember', { doc, rid: randomId(), iat: now, exp: now + REMEMBER_DAYS * 864e5, ua: uaTag(), pw: pwVersion(doc) });
    else if (remember === false) localStorage.removeItem('bhs_remember');
    recordLogin(doc, via || (remember ? 'clave (sesión recordada)' : 'clave'));
  }
  function endSession(all) {
    ['bhs_sess', 'bhs_sid', 'bhs_door'].forEach(k => sessionStorage.removeItem(k));
    try { sessionStorage.clear(); } catch (_) { /* nada */ }
    if (all) localStorage.removeItem('bhs_remember');
  }
  function remembered() {
    const r = store.get('bhs_remember');
    const now = Date.now();
    if (!r || !valid.doc(r.doc) || !(r.exp > now) || r.exp > now + (REMEMBER_DAYS + 1) * 864e5 || !r.rid || r.ua !== uaTag() || r.pw !== pwVersion(r.doc)) { if (r) localStorage.removeItem('bhs_remember'); return null; }
    return r;
  }
  function sessionValid() {
    const doc = sessionStorage.getItem('bhs_sess');
    let meta = null;
    try { meta = JSON.parse(sessionStorage.getItem('bhs_sid'), reviver); } catch (_) { meta = null; }
    return !!(doc && valid.doc(doc) && meta && meta.doc === doc && meta.exp > Date.now() && /^[a-f0-9]{32}$/.test(meta.sid || '') && meta.ua === uaTag());
  }
  const isApp = /\/app\.html$/.test(location.pathname);
  if (isApp) {
    if (!sessionValid()) {
      const r = remembered();
      if (r) startSession(r.doc, null, 'sesión recordada');
      else { endSession(false); location.replace('index.html'); }
    }
    // Caducidad absoluta: se revisa cada minuto y al volver a la pestaña.
    const check = () => { if (!sessionValid()) { endSession(false); location.replace('index.html?sesion=expirada'); } };
    setInterval(check, 60000);
    D.addEventListener('visibilitychange', () => { if (!D.hidden) check(); });
    // Cerrar sesión en otra pestaña cierra esta también.
    W.addEventListener('storage', e => { if (e.key === 'bhs_logout') { endSession(false); location.replace('index.html'); } });
  }
  const logoutEverywhere = () => { endSession(true); store.set('bhs_logout', Date.now()); try { navigator.clearAppBadge && navigator.clearAppBadge(); } catch (_) { /* sin insignia */ } };

  /* ---------- 11. Campos: límites y filtrado automático ---------- */
  const LIMITS = { email: 254, search: 80, tel: 20, password: 64, url: 200, text: 120, '': 120 };
  function harden(el) {
    if (el.dataset.sec) return;
    el.dataset.sec = '1';
    if (el.tagName === 'TEXTAREA') { if (el.maxLength < 0) el.maxLength = 2000; return; }
    const t = (el.getAttribute('type') || '').toLowerCase();
    if (['checkbox', 'radio', 'file', 'date', 'range', 'hidden', 'submit', 'button', 'color', 'number'].includes(t)) return;
    if (el.maxLength < 0) el.maxLength = el.inputMode === 'numeric' ? 12 : (LIMITS[t] || 120);
    if (t === 'email' || t === 'password' || el.inputMode === 'numeric') {
      el.setAttribute('autocapitalize', 'off');
      el.setAttribute('autocorrect', 'off');
      el.spellcheck = false;
    }
    if (el.maxLength === 6 && el.inputMode === 'numeric') el.autocomplete = 'one-time-code';
    if (t === 'search' || ['cq', 'q', 'tq', 'xsi', 'xhq', 'ee', 'ew'].includes(el.id)) el.setAttribute('autocomplete', 'off');
  }
  const hardenAll = root => root.querySelectorAll && root.querySelectorAll('input, textarea').forEach(harden);
  new MutationObserver(list => list.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1) { if (n.matches('input, textarea')) harden(n); hardenAll(n); } })))
    .observe(D.documentElement, { childList: true, subtree: true });
  D.addEventListener('DOMContentLoaded', () => hardenAll(D));
  // Quita caracteres invisibles o de control mientras se escribe (no toca las claves).
  D.addEventListener('input', e => {
    const el = e.target;
    if (!(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) || el.type === 'password' || el.type === 'file') return;
    if (!CTRL_T.test(el.value)) return;
    const pos = el.selectionStart;
    const before = el.value.length;
    el.value = el.value.replace(CTRL, '');
    try { el.setSelectionRange(pos - (before - el.value.length), pos - (before - el.value.length)); } catch (_) { /* campo sin cursor */ }
  }, true);

  /* ---------- 12. Archivos adjuntos: tipo, tamaño y firma real ---------- */
  const MAX_FILE = 5 * 1024 * 1024;
  const FILE_TYPES = {
    pdf: { mime: ['application/pdf'], sig: [[0x25, 0x50, 0x44, 0x46]] },
    jpg: { mime: ['image/jpeg'], sig: [[0xFF, 0xD8, 0xFF]] },
    jpeg: { mime: ['image/jpeg'], sig: [[0xFF, 0xD8, 0xFF]] },
    png: { mime: ['image/png'], sig: [[0x89, 0x50, 0x4E, 0x47]] },
    webp: { mime: ['image/webp'], sig: [[0x52, 0x49, 0x46, 0x46]] },
    docx: { mime: ['application/vnd.openxmlformats-officedocument.wordprocessingml.document'], sig: [[0x50, 0x4B, 0x03, 0x04]] }
  };
  async function checkFile(file) {
    if (!file) return '';
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    const rule = FILE_TYPES[ext];
    if (!rule) return 'Solo se aceptan archivos PDF, JPG, PNG, WEBP o DOCX.';
    if (file.size > MAX_FILE) return 'El archivo pesa más de 5 MB. Comprímelo o envía una foto más liviana.';
    if (!file.size) return 'El archivo está vacío.';
    if (file.type && !rule.mime.includes(file.type)) return 'El tipo del archivo no coincide con su extensión.';
    if (/\.(exe|js|html?|svg|bat|cmd|scr|msi|php|sh)\./i.test(file.name)) return 'El nombre del archivo no es válido.';
    const head = new Uint8Array(await file.slice(0, 12).arrayBuffer());
    const sigOk = rule.sig.some(sig => sig.every((b, i) => head[i] === b));
    if (!sigOk) return 'El contenido del archivo no corresponde a un ' + ext.toUpperCase() + ' válido.';
    if (ext === 'webp' && String.fromCharCode(...head.slice(8, 12)) !== 'WEBP') return 'El contenido del archivo no corresponde a un WEBP válido.';
    return '';
  }
  D.addEventListener('change', async e => {
    const input = e.target;
    if (!(input instanceof HTMLInputElement) || input.type !== 'file') return;
    let msg = input.parentElement && input.parentElement.querySelector('.sec-file-msg');
    if (!msg) { msg = D.createElement('div'); msg.className = 'tipbad sec-file-msg'; msg.setAttribute('role', 'alert'); input.after(msg); }
    msg.textContent = '';
    for (const f of input.files) {
      const err = await checkFile(f);
      if (err) { input.value = ''; msg.textContent = err; input.setAttribute('aria-invalid', 'true'); return; }
    }
    input.removeAttribute('aria-invalid');
  }, true);
  // Corrige los "accept" amplios (image/* permite SVG, que puede llevar código).
  D.addEventListener('focusin', e => {
    const i = e.target;
    if (i instanceof HTMLInputElement && i.type === 'file' && !i.dataset.secAccept) {
      i.dataset.secAccept = '1';
      i.accept = '.pdf,.jpg,.jpeg,.png,.webp' + (/doc/.test(i.accept) ? ',.docx' : '');
    }
  }, true);
  D.addEventListener('pointerdown', e => {
    const i = e.target.closest && e.target.closest('input[type=file]');
    if (i && !i.dataset.secAccept) { i.dataset.secAccept = '1'; i.accept = '.pdf,.jpg,.jpeg,.png,.webp' + (/doc/.test(i.accept) ? ',.docx' : ''); }
  }, true);

  /* ---------- 13. CSV sin inyección de fórmulas ---------- */
  const csvCell = v => {
    let s = cleanText(v == null ? '' : v, 5000);
    if (/^[=+\-@\t\r|%]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  };
  const csvRow = arr => arr.map(csvCell).join(',');

  /* ---------- 14. Enlaces seguros ---------- */
  D.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    const href = (a.getAttribute('href') || '').replace(/[\u0000- ]/g, '');
    if (/^(javascript|vbscript|data):/i.test(href)) { e.preventDefault(); return; }
    if (a.target === '_blank') a.rel = 'noopener noreferrer';
  }, true);

  /* ---------- 15. Aviso contra "pega este código en la consola" ---------- */
  try {
    console.log('%c¡Detente!', 'color:#C8281E;font:800 40px system-ui');
    console.log('%cEsta es una herramienta para desarrolladores. Si alguien te pidió pegar algo aquí para "activar" una función o ver notas de otra persona, es un engaño que puede darle acceso a tu cuenta.', 'font:16px system-ui');
  } catch (_) { /* sin consola */ }

  /* ---------- 16. Aviso si el portal no se abre en un contexto seguro ---------- */
  if (!W.isSecureContext) D.addEventListener('DOMContentLoaded', () => {
    const b = D.createElement('div');
    b.setAttribute('role', 'alert');
    b.style.cssText = 'position:fixed;inset:auto 12px 12px;z-index:99;padding:12px 16px;border-radius:12px;background:#C8281E;color:#fff;font:600 14px system-ui';
    b.textContent = 'Conexión no segura: abre el Portal BHS con https:// para proteger tu clave.';
    D.body.append(b);
  });


  /* ---------- 18. Datos locales con forma válida (si alguien los altera, se descartan) ---------- */
  const CATS_OK = ['Académico', 'Administrativo', 'Eventos', 'Salud y bienestar', 'Financiero', 'Urgente'];
  const str = (v, max) => typeof v === 'string' && v.length <= max;
  const SCHEMAS = {
    bhs_news: { max: 200, ok: n => n && str(n.id, 40) && CATS_OK.includes(n.c) && str(n.t, 120) && str(n.x, 2000) && str(n.d, 20) },
    bhs_audit: { max: 200, ok: a => a && typeof a.t === 'number' && str(String(a.who), 20) && str(a.act, 300) },
    bhs_req: { max: 300, ok: r => r && str(r.id, 40) && str(r.tipo, 60) && str(r.det, 700) && (r.nota == null || str(r.nota, 400)) },
    bhs_read: { max: 500, ok: x => str(x, 40) },
    bhs_ack: { max: 500, ok: x => str(x, 40) }
  };
  try {
    for (const [k, rule] of Object.entries(SCHEMAS)) {
      const v = store.get(k);
      if (v == null) continue;
      if (!Array.isArray(v)) { localStorage.removeItem(k); continue; }
      const clean = v.filter(rule.ok).slice(0, rule.max);
      if (clean.length !== v.length) store.set(k, clean);
    }
    const creds = store.get('bhs_creds');
    if (creds && typeof creds === 'object') {
      let bad = false;
      for (const d of Object.keys(creds)) {
        const r = creds[d];
        const ok = valid.doc(d) && r && (typeof r.pwd === 'string' || (r.v === 2 && str(r.salt, 64) && str(r.hash, 64) && typeof r.it === 'number' && r.it >= 100000));
        if (!ok) { delete creds[d]; bad = true; }
      }
      if (bad) store.set('bhs_creds', creds);
    } else if (creds != null) localStorage.removeItem('bhs_creds');
    const contact = store.get('bhs_contact');
    if (contact && typeof contact === 'object') {
      for (const d of Object.keys(contact)) {
        const c = contact[d];
        if (!valid.doc(d) || !c || (c.email && !valid.email(c.email)) || (c.wa && !/^\+57 3\d{2} \d{3} \d{4}$/.test(c.wa))) delete contact[d];
      }
      store.set('bhs_contact', contact);
    }
    // Ninguna clave puede crecer sin límite.
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('bhs_') && (localStorage.getItem(k) || '').length > 400000) localStorage.removeItem(k);
    }
  } catch (_) { /* almacenamiento no disponible */ }

  /* ---------- 19. Más blindaje del navegador ---------- */
  try { if (W.opener && W.opener !== W) W.opener = null; } catch (_) { /* nada */ }
  const winOpen = W.open;
  W.open = function (url, target, features) {
    const u = new URL(url || '', location.href);
    if (!/^https?:$/.test(u.protocol)) return null;
    return winOpen.call(W, u.href, target || '_blank', ((features || '') + ',noopener,noreferrer').replace(/^,/, ''));
  };
  if (W.Range && Range.prototype.createContextualFragment) {
    const ccf = Range.prototype.createContextualFragment;
    Range.prototype.createContextualFragment = function (html) { return ccf.call(this, sanitize(html)); };
  }
  // Soltar un archivo fuera de una casilla de archivo no abre el archivo encima del portal.
  ['dragover', 'drop'].forEach(ev => D.addEventListener(ev, e => {
    if (!(e.target instanceof HTMLInputElement && e.target.type === 'file')) e.preventDefault();
  }));

  /* ---------- 20. Login: trampa para bots y dirección visible ---------- */
  const isLogin = !!D.getElementById('box') || /\/portal\/(index\.html)?$/.test(location.pathname);
  if (isLogin) {
    D.addEventListener('DOMContentLoaded', () => {
      const box = D.getElementById('box');
      if (!box) return;
      const decorate = () => {
        const f = box.querySelector('form#f');
        if (f && !f.querySelector('.sec-hp')) {
          const hp = D.createElement('input');
          hp.type = 'text'; hp.name = 'sitio_web'; hp.className = 'sec-hp'; hp.tabIndex = -1;
          hp.setAttribute('autocomplete', 'off'); hp.setAttribute('aria-hidden', 'true');
          f.prepend(hp);
        }
        if (!box.querySelector('.sec-origin') && (location.protocol === 'https:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname))) {
          const o = D.createElement('p');
          o.className = 'sec-origin';
          o.textContent = '🔒 Estás en ' + location.host + '. Revisa que esta sea la dirección antes de escribir tu clave.';
          box.append(o);
        }
      };
      decorate();
      new MutationObserver(decorate).observe(box, { childList: true });
    });
    // Si la trampa tiene texto, quien llenó el formulario es un programa: se ignora el envío.
    D.addEventListener('submit', e => {
      const hp = e.target.querySelector && e.target.querySelector('.sec-hp');
      if (hp && hp.value) { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
  }

  /* ---------- 21. Portal abierto: privacidad, bloqueo y confirmación de identidad ---------- */
  if (isApp) {
    const doc = () => sessionStorage.getItem('bhs_sess');
    // Al cambiar de app o de pestaña, el contenido se difumina (vista de apps recientes).
    D.addEventListener('visibilitychange', () => D.documentElement.classList.toggle('sec-hidden', D.hidden));

    // Marca de agua al imprimir (boletines, certificados): quién y cuándo.
    const d0 = doc();
    if (d0) D.documentElement.dataset.printMark = 'Impreso por el documento ••' + d0.slice(-3) + ' · ' + new Date().toLocaleString('es-CO');
    W.addEventListener('beforeprint', () => { const d = doc(); if (d) D.documentElement.dataset.printMark = 'Impreso por el documento ••' + d.slice(-3) + ' · ' + new Date().toLocaleString('es-CO'); });

    // Diálogo reutilizable para pedir la clave.
    function askPassword(title, text, opts = {}) {
      return new Promise(resolve => {
        const dlg = D.createElement('dialog');
        dlg.className = 'sec-dlg' + (opts.lock ? ' sec-lock' : '');
        dlg.setAttribute('aria-labelledby', 'sec-t');
        const h = D.createElement('h2'); h.id = 'sec-t'; h.textContent = title;
        const p = D.createElement('p'); p.textContent = text;
        const f = D.createElement('form'); f.noValidate = true;
        const lab = D.createElement('label'); lab.htmlFor = 'sec-pw'; lab.textContent = 'Tu clave';
        const inp = D.createElement('input'); inp.type = 'password'; inp.id = 'sec-pw'; inp.autocomplete = 'current-password'; inp.maxLength = 64;
        const err = D.createElement('div'); err.className = 'tipbad'; err.setAttribute('role', 'alert');
        const acts = D.createElement('div'); acts.className = 'acts';
        const no = D.createElement('button'); no.type = 'button'; no.className = 'btn line'; no.textContent = opts.lock ? 'Salir' : 'Cancelar';
        const ok = D.createElement('button'); ok.className = 'btn'; ok.textContent = opts.lock ? 'Desbloquear' : 'Confirmar';
        acts.append(no, ok); f.append(lab, inp, err, acts); dlg.append(h, p, f);
        D.body.append(dlg);
        let tries = 0;
        const finish = v => { dlg.close(); dlg.remove(); resolve(v); };
        dlg.addEventListener('cancel', e => { e.preventDefault(); if (!opts.lock) finish(false); });
        no.onclick = () => finish(false);
        f.onsubmit = async e => {
          e.preventDefault();
          ok.disabled = true;
          const good = await verifyPassword(doc(), inp.value) === true;
          ok.disabled = false; inp.value = '';
          if (good) { sessionStorage.setItem('bhs_reauth', String(Date.now())); return finish(true); }
          tries++;
          logSecurity(opts.lock ? 'Intento fallido al desbloquear el portal' : 'Confirmación de identidad fallida');
          if (tries >= 3) { err.textContent = 'Demasiados intentos. Cerramos la sesión por seguridad.'; setTimeout(() => { logoutEverywhere(); location.replace('index.html?sesion=expirada'); }, 1200); return; }
          err.textContent = 'La clave no es correcta. Te quedan ' + (3 - tries) + ' intentos.';
        };
        dlg.showModal(); inp.focus();
      });
    }

    // Acciones sensibles: piden la clave si no la confirmaste en los últimos 5 minutos.
    const SENSITIVE = '[data-sw], [data-reset], [data-edit], #xcsv, #xhe, #so';
    const recentAuth = () => Date.now() - (+sessionStorage.getItem('bhs_reauth') || 0) < 5 * 60000;
    D.addEventListener('click', async e => {
      const el = e.target.closest && e.target.closest(SENSITIVE);
      if (!el || recentAuth() || el.dataset.secPass) return;
      e.preventDefault(); e.stopImmediatePropagation();
      const ok = await askPassword('Confirma que eres tú', 'Esta acción muestra o cambia datos sensibles. Escribe tu clave para continuar.');
      if (!ok) return;
      logSecurity('Confirmó su identidad para una acción sensible');
      el.dataset.secPass = '1'; el.click(); delete el.dataset.secPass;
    }, true);

    // Bloqueo por inactividad (15 minutos), también con la sesión recordada.
    let idle, locked = false;
    const LOCK_MS = 15 * 60000;
    const lock = async () => {
      if (locked || !doc()) return;
      locked = true;
      D.documentElement.classList.add('sec-locked');
      logSecurity('Portal bloqueado por inactividad');
      const ok = await askPassword('Portal bloqueado', 'Por tu seguridad bloqueamos el portal tras 15 minutos sin uso. Escribe tu clave para seguir.', { lock: true });
      D.documentElement.classList.remove('sec-locked');
      locked = false;
      if (!ok) { logoutEverywhere(); location.replace('index.html'); return; }
      logSecurity('Desbloqueó el portal');
      arm();
    };
    const arm = () => { clearTimeout(idle); if (!locked) idle = setTimeout(lock, LOCK_MS); };
    ['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach(ev => W.addEventListener(ev, arm, { passive: true, capture: true }));
    arm();
    // Mientras está bloqueado no funcionan los atajos de teclado del portal.
    W.addEventListener('keydown', e => { if (locked && !(e.target.closest && e.target.closest('.sec-dlg'))) { e.stopImmediatePropagation(); } }, true);

    // Aviso del último ingreso (ayuda a notar accesos que no hiciste).
    W.addEventListener('load', () => {
      if (sessionStorage.getItem('bhs_lastshown')) return;
      sessionStorage.setItem('bhs_lastshown', '1');
      const h = loginHistory(doc() || '');
      const prev = h[1];
      if (!prev) return;
      setTimeout(() => {
        const t = D.getElementById('toasts');
        if (!t) return;
        const n = D.createElement('div');
        n.className = 'toast';
        n.textContent = 'Tu ingreso anterior: ' + new Date(prev.t).toLocaleString('es-CO', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) + ' · ' + prev.nav + (prev.os ? ' en ' + prev.os : '');
        t.append(n);
        setTimeout(() => { n.classList.add('out'); setTimeout(() => n.remove(), 300); }, 4500);
      }, 1800);
    });
  }

  /* ---------- 17. Transiciones entre páginas sin errores sueltos ---------- */
  const quiet = e => { const vt = e.viewTransition; if (vt) ['ready', 'finished', 'updateCallbackDone'].forEach(k => vt[k] && vt[k].catch(() => {})); };
  W.addEventListener('pagereveal', quiet);
  W.addEventListener('pageswap', quiet);

  W.BHSSec = Object.freeze({
    esc, sanitize, cleanText, cleanName, store, reviver, randomId,
    setPassword, verifyPassword, checkPassword, passwordScore, hasCrypto,
    valid, throttle, evenDelay, startSession, endSession, logoutEverywhere, remembered, sessionValid,
    checkFile, csvCell, csvRow, pwned, loginHistory, logSecurity, maskMail, browserName, osName
  });
})();
