/* =====================================================================
   Portal BHS · portal-motion.js
   Capa de animaciones mejoradas del portal. Se carga con "defer", así
   corre después de BHS.initLogin() / BHS.initApp(). Sin dependencias.
   Respeta prefers-reduced-motion.
   ===================================================================== */
(() => {
  'use strict';
  const doc = document.documentElement;
  if (doc.classList.contains('pm')) return;
  doc.classList.add('pm');

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const calm = () => reduce.matches;
  const EASE = 'cubic-bezier(.22,1,.36,1)';
  const SPRING = 'cubic-bezier(.34,1.56,.64,1)';

  /* ---------- Onda al pulsar ---------- */
  const RIPPLE = '.btn, .x-q, .kid, .tab, .out, .seg button, .chips button';
  document.addEventListener('pointerdown', e => {
    if (calm() || e.button > 0) return;
    const el = e.target.closest(RIPPLE);
    if (!el || el.disabled) return;
    const r = el.getBoundingClientRect();
    const size = Math.hypot(r.width, r.height) * 2;
    const dot = document.createElement('span');
    dot.className = 'pm-ripple';
    dot.setAttribute('aria-hidden', 'true');
    dot.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left}px;top:${e.clientY - r.top}px`;
    el.append(dot);
    dot.addEventListener('animationend', () => dot.remove());
  }, { passive: true });

  /* ---------- Cifras que cuentan hasta su valor ---------- */
  const NUM = /^(\$[\s ]?)?(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d+))?([\s ]?%)?$/;
  function countUp(el) {
    if (calm() || el.dataset.pmCount) return;
    const raw = el.textContent.trim();
    const m = raw.match(NUM);
    if (!m) return;
    el.dataset.pmCount = '1';
    const grouped = m[2].includes('.');
    const decimals = m[3] ? m[3].length : 0;
    const target = parseFloat(m[2].replace(/\./g, '') + (m[3] ? '.' + m[3] : ''));
    if (!target) return;
    const fmt = v => {
      let s = decimals ? v.toFixed(decimals).replace('.', ',') : Math.round(v).toString();
      if (grouped) s = Math.round(v).toLocaleString('es-CO');
      return (m[1] || '') + s + (m[4] || '');
    };
    const t0 = performance.now(), dur = 1100;
    el.style.fontVariantNumeric = 'tabular-nums';
    const step = t => {
      if (!el.isConnected) return;
      const k = Math.min(1, (t - t0) / dur);
      const eased = 1 - Math.pow(1 - k, 4);
      el.textContent = k < 1 ? fmt(target * eased) : raw;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ---------- Entrada escalonada del contenido de cada sección ---------- */
  function animateBlock(nodes, base = 0) {
    if (calm()) return;
    nodes.filter(n => n.nodeType === 1 && !n.matches('script,style,dialog')).forEach((el, i) => {
      el.animate([{ opacity: 0, translate: '0 16px' }, { opacity: 1, translate: '0 0' }],
        { duration: 560, delay: base + Math.min(i, 8) * 70, easing: EASE, fill: 'backwards' });
    });
  }
  function enhanceView(view) {
    if (calm()) { return; }
    const kids = [...view.children];
    animateBlock(kids, 60);
    // filas de listas y tablas
    $$('.rows', view).forEach(list => [...list.children].slice(0, 14).forEach((li, i) =>
      li.animate([{ opacity: 0, translate: '-12px 0' }, { opacity: 1, translate: '0 0' }],
        { duration: 460, delay: 220 + i * 45, easing: EASE, fill: 'backwards' })));
    $$('table tbody', view).forEach(tb => [...tb.rows].slice(0, 16).forEach((tr, i) =>
      tr.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, delay: 160 + i * 40, easing: 'ease-out', fill: 'backwards' })));
    // accesos rápidos con rebote
    $$('.x-quick > *', view).forEach((q, i) =>
      q.animate([{ opacity: 0, scale: .9 }, { opacity: 1, scale: 1 }], { duration: 520, delay: 80 + i * 70, easing: SPRING, fill: 'backwards' }));
    // cifras y medidores
    $$('.counters b, .counters .num', view).forEach(countUp);
    $$('.x-mb i', view).forEach(bar => {
      const w = bar.style.width;
      if (!w || w === '0%') return;
      bar.animate([{ width: '0%' }, { width: w }], { duration: 900, delay: 250, easing: EASE, fill: 'backwards' });
    });
  }

  /* ---------- Aplicación ---------- */
  const app = $('#app');
  if (app) {
    let lastView = 0;
    new MutationObserver(list => {
      for (const m of list) {
        if (m.target.id === 'view' && m.addedNodes.length) {
          const now = performance.now();
          if (now - lastView < 60) continue;
          lastView = now;
          requestAnimationFrame(() => enhanceView(m.target));
        }
      }
    }).observe(app, { childList: true, subtree: true });

    const ready = () => {
      const view = $('#view');
      if (view) enhanceView(view);
      const hi = $('.hello h1');
      if (hi && !calm()) hi.classList.add('pm-hi');
      const bell = $('#xbell');
      const bn = bell && $('.x-bn', bell);
      if (bell && bn && bn.textContent.trim() && bn.textContent.trim() !== '0') bell.classList.add('pm-ring');
      wireTheme();
    };
    if (document.readyState === 'complete') ready(); else addEventListener('load', ready);
    setTimeout(wireTheme, 1200);

    // Al cambiar de hijo, el avatar elegido rebota
    app.addEventListener('click', e => {
      const kid = e.target.closest('.kid');
      if (!kid || calm()) return;
      setTimeout(() => {
        const av = $('.kid[aria-pressed="true"] .av', app);
        av?.animate([{ scale: .6 }, { scale: 1.15, offset: .6 }, { scale: 1 }], { duration: 560, easing: EASE });
      }, 30);
    });
  }

  /* ---------- Cambio de tema con revelado circular ---------- */
  function wireTheme() {
    const b = $('#xtheme');
    if (!b || b.dataset.pmTheme || typeof b.onclick !== 'function') return;
    b.dataset.pmTheme = '1';
    const original = b.onclick;
    b.onclick = function (e) {
      if (calm() || !document.startViewTransition) return original.call(this, e);
      const r = b.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const radius = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy));
      doc.style.setProperty('--pm-cx', cx + 'px');
      doc.style.setProperty('--pm-cy', cy + 'px');
      doc.style.setProperty('--pm-r', radius + 'px');
      doc.classList.add('pm-theme-vt');
      let vt;
      try {
        vt = document.startViewTransition(() => original.call(this, e));
      } catch {
        doc.classList.remove('pm-theme-vt');
        return original.call(this, e);
      }
      const cleanup = () => doc.classList.remove('pm-theme-vt');
      for (const state of ['ready', 'updateCallbackDone', 'finished']) {
        const promise = vt[state];
        if (promise && typeof promise.then === 'function') promise.then(cleanup, cleanup);
      }
    };
  }

  /* ---------- Login: cada paso del formulario entra en cascada ---------- */
  const box = $('#box');
  if (box) {
    new MutationObserver(() => {
      if (calm()) return;
      const items = $$('form > *, :scope > *:not(form)', box).filter(el => el.offsetParent !== null || el.getClientRects().length);
      animateBlock(items.slice(0, 12), 0);
    }).observe(box, { childList: true });
    // primera vez: solo los campos, con un pequeño retraso tras la animación del escudo
    if (!calm()) {
      const fields = $$('form > *', box);
      fields.slice(0, 10).forEach((el, i) =>
        el.animate([{ opacity: 0, translate: '0 12px' }, { opacity: 1, translate: '0 0' }],
          { duration: 520, delay: 350 + i * 70, easing: EASE, fill: 'backwards' }));
    }
  }
})();
