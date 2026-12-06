/* =====================================================================
   Beverly Hills School · motion-plus.js
   Capa de animaciones mejoradas para todo el sitio público (inicio,
   páginas institucionales y páginas de contenido). Sin dependencias.
   - Usa propiedades individuales (translate, scale, rotate) y la Web
     Animations API para no pisar las transiciones que ya existen.
   - Respeta prefers-reduced-motion y la preferencia "Pausar animaciones"
     guardada en localStorage (bhs-motion).
   ===================================================================== */
(() => {
  'use strict';
  const doc = document.documentElement;
  const body = document.body;
  if (!body || doc.classList.contains('mp')) return;

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const EASE = 'cubic-bezier(.22,1,.36,1)';
  const SPRING = 'cubic-bezier(.34,1.56,.64,1)';

  // La preferencia manual persiste entre las páginas públicas del sitio.
  let manuallyPaused = false;
  try { manuallyPaused = localStorage.getItem('bhs-motion') === 'paused'; } catch (_) { /* sin almacenamiento */ }
  if (manuallyPaused || reduce.matches) doc.classList.add('motion-paused');
  const calm = () => reduce.matches || doc.classList.contains('motion-paused');

  doc.classList.add('mp');
  const isHome = !!$('.hero');
  const isInstitutional = body.classList.contains('institutional-page');
  const isContent = body.classList.contains('content-page');

  // La portada ya muestra su control en el pie; páginas internas necesitan uno propio.
  if (!isHome) {
    const motionControl = document.createElement('button');
    motionControl.type = 'button';
    motionControl.className = 'mp-motion-control';
    motionControl.addEventListener('click', () => {
      manuallyPaused = !manuallyPaused;
      try { localStorage.setItem('bhs-motion', manuallyPaused ? 'paused' : 'running'); } catch (_) { /* la preferencia aplica a esta página */ }
      syncMotionControl();
    });
    function syncMotionControl() {
      const forced = reduce.matches;
      const paused = manuallyPaused || forced;
      doc.classList.toggle('motion-paused', paused);
      motionControl.setAttribute('aria-pressed', String(paused));
      motionControl.textContent = forced ? 'Movimiento reducido por el dispositivo' : paused ? 'Reanudar animaciones' : 'Pausar animaciones';
      motionControl.disabled = forced;
      if (paused) document.getAnimations().forEach(animation => {
        if (animation.effect?.getTiming().iterations !== Infinity) animation.finish();
      });
    }
    reduce.addEventListener('change', syncMotionControl);
    body.append(motionControl);
    syncMotionControl();
  }

  /* ---------- Barra de progreso + botón volver arriba ---------- */
  const progress = document.createElement('div');
  progress.className = 'mp-progress';
  progress.setAttribute('aria-hidden', 'true');
  body.prepend(progress);

  const toTop = document.createElement('button');
  toTop.type = 'button';
  toTop.className = 'mp-top' + (isHome ? ' mp-top-home' : '');
  toTop.setAttribute('aria-label', 'Volver arriba');
  toTop.innerHTML = '<svg viewBox="0 0 52 52" aria-hidden="true"><circle class="mp-top-track" cx="26" cy="26" r="22"/>' +
    '<circle class="mp-top-ring" cx="26" cy="26" r="22" pathLength="100"/><path d="M26 34V18m-7 7 7-7 7 7"/></svg>';
  body.append(toTop);
  const ring = $('.mp-top-ring', toTop);
  toTop.addEventListener('click', () => {
    scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' });
    const first = $('.skip-link') || $('a[href]');
    if (first) first.focus({ preventScroll: true });
  });

  /* ---------- Encabezado: se esconde al bajar, vuelve al subir ---------- */
  const nav = $('#nav');
  let lastY = scrollY, navHidden = false, navAnim = null;
  const setNavHidden = hide => {
    if (!nav || hide === navHidden) return;
    navHidden = hide;
    navAnim?.cancel();
    if (calm()) { nav.style.translate = hide ? '0 -110%' : ''; return; }
    navAnim = nav.animate(
      [{ translate: hide ? '0 0' : '0 -110%' }, { translate: hide ? '0 -110%' : '0 0' }],
      { duration: hide ? 380 : 520, easing: hide ? 'cubic-bezier(.4,0,1,1)' : EASE, fill: 'forwards' }
    );
    navAnim.onfinish = () => {
      nav.style.translate = hide ? '0 -110%' : '';
      navAnim?.cancel(); navAnim = null;
    };
  };
  const navBusy = () => body.classList.contains('menu-open') || $('.desp.abierto') || nav?.contains(document.activeElement);

  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const y = scrollY;
    const max = Math.max(1, doc.scrollHeight - innerHeight);
    const p = Math.min(1, Math.max(0, y / max));
    progress.style.transform = `scaleX(${p})`;
    ring.style.strokeDashoffset = String(100 - p * 100);
    toTop.classList.toggle('on', y > innerHeight * 0.8);
    body.classList.toggle('mp-scrolled', y > 12);

    if (nav) {
      const delta = y - lastY;
      if (y < innerHeight * 0.6 || navBusy()) setNavHidden(false);
      else if (delta > 8) setNavHidden(true);
      else if (delta < -6) setNavHidden(false);
    }
    lastY = y;
    if (isHome) heroParallax(y);
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', () => requestAnimationFrame(onScroll), { passive: true });
  nav?.addEventListener('focusin', () => setNavHidden(false));

  /* ---------- Héroe: parallax y halo que sigue al puntero ---------- */
  const hero = $('.hero');
  const poster = hero && $('.poster', hero);
  const heroWrap = hero && $('.wrap', hero);
  function heroParallax(y) {
    if (!hero || calm()) { if (poster) poster.style.translate = ''; if (heroWrap) { heroWrap.style.translate = ''; heroWrap.style.opacity = ''; } return; }
    const h = hero.offsetHeight || innerHeight;
    if (y > h) return;
    const k = y / h;
    if (poster) poster.style.translate = `0 ${(y * 0.28).toFixed(1)}px`;
    if (heroWrap) { heroWrap.style.translate = `0 ${(y * 0.12).toFixed(1)}px`; heroWrap.style.opacity = String(Math.max(0.15, 1 - k * 1.1)); }
  }
  if (hero && fine.matches) {
    const glow = document.createElement('div');
    glow.className = 'mp-hero-glow';
    glow.setAttribute('aria-hidden', 'true');
    hero.append(glow);
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      glow.style.setProperty('--mp-x', (e.clientX - r.left) + 'px');
      glow.style.setProperty('--mp-y', (e.clientY - r.top) + 'px');
    }, { passive: true });
  }

  /* ---------- Botones magnéticos (CTA principales) ---------- */
  const magnets = $$('.hero .btn, .hero .link, .hero-sello, .adm .btn, .oferta-cta, .content-main .btn');
  magnets.forEach(el => {
    let back = null;
    el.addEventListener('pointermove', e => {
      if (!fine.matches || calm()) return;
      back?.cancel();
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) * 0.22;
      const dy = (e.clientY - (r.top + r.height / 2)) * 0.3;
      el.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`;
    });
    el.addEventListener('pointerleave', () => {
      const from = el.style.translate;
      if (!from) return;
      el.style.translate = '';
      if (calm()) return;
      back = el.animate([{ translate: from }, { translate: '0 0' }], { duration: 650, easing: SPRING });
    });
  });

  /* ---------- Onda al pulsar + compresión suave de tarjetas ---------- */
  const RIPPLE = '.btn, .institutional-page nav a, .content-header nav a, .faq-list summary, .mp-top';
  const PRESS = '.public-review, .eq-card, .identity-column, .social-photo, .cel, .opc, .institutional-page nav a, .stat';
  document.addEventListener('pointerdown', e => {
    if (calm() || e.button > 0) return;
    const target = e.target.closest(RIPPLE);
    if (target && !target.classList.contains('mp-top')) {
      const r = target.getBoundingClientRect();
      const size = Math.hypot(r.width, r.height) * 2;
      const dot = document.createElement('span');
      dot.className = 'mp-ripple';
      dot.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left}px;top:${e.clientY - r.top}px`;
      target.append(dot);
      dot.addEventListener('animationend', () => dot.remove());
    }
    const card = e.target.closest(PRESS);
    if (card) {
      const press = card.animate([{ scale: 1 }, { scale: 0.975 }], { duration: 140, easing: 'ease-out', fill: 'forwards' });
      const release = () => {
        press.cancel();
        if (!calm()) card.animate([{ scale: 0.975 }, { scale: 1 }], { duration: 420, easing: SPRING });
        removeEventListener('pointerup', release); removeEventListener('pointercancel', release);
      };
      addEventListener('pointerup', release); addEventListener('pointercancel', release);
    }
  }, { passive: true });

  /* ---------- Anillo de foco que se desliza (teclado) ---------- */
  const focusRing = document.createElement('div');
  focusRing.className = 'mp-focus';
  focusRing.setAttribute('aria-hidden', 'true');
  body.append(focusRing);
  let focused = null;
  const placeFocus = () => {
    if (!focused || !focused.isConnected) { focusRing.classList.remove('on'); return; }
    const r = focused.getBoundingClientRect();
    if (!r.width && !r.height) { focusRing.classList.remove('on'); return; }
    const radius = parseFloat(getComputedStyle(focused).borderTopLeftRadius) || 10;
    focusRing.style.cssText = `top:${r.top - 4}px;left:${r.left - 4}px;width:${r.width + 8}px;height:${r.height + 8}px;border-radius:${Math.min(radius + 4, 999)}px`;
    focusRing.classList.add('on');
  };
  document.addEventListener('focusin', e => {
    let visible = false;
    try { visible = e.target.matches(':focus-visible'); } catch (_) { visible = false; }
    focused = visible && e.target !== body ? e.target : null;
    if (calm()) focusRing.style.transition = 'none'; else focusRing.style.transition = '';
    placeFocus();
  });
  document.addEventListener('focusout', () => { focused = null; requestAnimationFrame(() => { if (!focused) focusRing.classList.remove('on'); }); });
  document.addEventListener('pointerdown', () => { focused = null; focusRing.classList.remove('on'); }, { passive: true });
  addEventListener('scroll', () => { if (focused) requestAnimationFrame(placeFocus); }, { passive: true, capture: true });

  /* ---------- Mega menú: índice para la cascada ---------- */
  $$('.mega').forEach(m => $$('li', m).forEach((li, i) => li.style.setProperty('--mp-i', i)));

  /* ---------- Tarjetas con inclinación 3D y brillo ---------- */
  const TILT = '.public-review, .eq-card, .identity-column, .stat, .social-photo, .social-profile-card, .institutional-page nav a';
  const tiltReady = new WeakSet();
  function prepareTilt(el) {
    if (tiltReady.has(el)) return;
    tiltReady.add(el);
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.classList.add('mp-tilt');
    el.parentElement?.classList.add('mp-tilt-parent');
    const glow = document.createElement('span');
    glow.className = 'mp-glow';
    glow.setAttribute('aria-hidden', 'true');
    el.append(glow);
  }
  document.addEventListener('pointerover', e => {
    if (!fine.matches) return;
    const el = e.target.closest(TILT);
    if (el) prepareTilt(el);
  }, { passive: true });
  document.addEventListener('pointermove', e => {
    if (!fine.matches || calm()) return;
    const el = e.target.closest('.mp-tilt');
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    el.style.setProperty('--mp-x', (px * 100).toFixed(1) + '%');
    el.style.setProperty('--mp-y', (py * 100).toFixed(1) + '%');
    const max = el.matches('.institutional-page nav a') ? 3 : 6;
    const ax = -(py - 0.5), ay = (px - 0.5);
    const angle = Math.min(1, Math.hypot(ax, ay) * 2) * max;
    if (angle > 0.1) el.style.rotate = `${ax.toFixed(3)} ${ay.toFixed(3)} 0 ${angle.toFixed(2)}deg`;
  }, { passive: true });
  document.addEventListener('pointerout', e => {
    const el = e.target.closest('.mp-tilt');
    if (!el || el.contains(e.relatedTarget)) return;
    const from = el.style.rotate;
    el.style.rotate = '';
    if (from && !calm()) el.animate([{ rotate: from }, { rotate: '0 0 1 0deg' }], { duration: 600, easing: SPRING });
  }, { passive: true });

  /* ---------- Imágenes: aparecen con fundido y enfoque al cargar ---------- */
  const fadeImg = img => {
    if (img.dataset.mpImg || img.closest('.mosaico, .hero')) return;
    img.dataset.mpImg = '1';
    if (img.complete && img.naturalWidth) return;
    img.addEventListener('load', () => {
      if (calm()) return;
      img.animate([{ opacity: 0, filter: 'blur(10px) saturate(.6)' }, { opacity: 1, filter: 'blur(0) saturate(1)' }], { duration: 700, easing: EASE });
    }, { once: true });
  };
  $$('img').forEach(fadeImg);

  /* ---------- Aparición escalonada al hacer scroll ---------- */
  const REVEAL_HOME = [
    '.team-group > *', '.sedes-section .wrap > *:not(.rv)', '.faq-section .kicker', '.faq-section h2',
    '.faq-list details', '.pie-g > *', '.pie .legal'
  ];
  const REVEAL_PAGES = [
    'main > .demo-notice', 'main > .eyebrow', 'main h1', 'main h2', 'main h3', 'main > p', 'main section > p',
    'main li', 'main figure', 'main img', 'main table', 'main tr', 'main nav a', 'main > .btn', 'main article',
    'main .source', 'footer a'
  ];
  const revealList = isHome ? REVEAL_HOME : REVEAL_PAGES;
  const revealIO = new IntersectionObserver(entries => {
    const batch = entries.filter(en => en.isIntersecting).map(en => en.target);
    batch.forEach((el, i) => {
      revealIO.unobserve(el);
      el.classList.remove('mp-pre');
      el.classList.add('mp-in');
      if (calm()) return;
      const isRow = el.matches('li, tr, nav a, details, footer a');
      el.animate(
        isRow
          ? [{ opacity: 0, translate: '-14px 0' }, { opacity: 1, translate: '0 0' }]
          : [{ opacity: 0, translate: '0 26px', filter: 'blur(6px)' }, { opacity: 1, translate: '0 0', filter: 'blur(0)' }],
        { duration: isRow ? 520 : 820, delay: Math.min(i, 10) * 70, easing: EASE, fill: 'backwards' }
      );
    });
  }, { threshold: 0.05, rootMargin: '0px 0px -2% 0px' });
  // Al llegar al final de la página se muestra lo que quede pendiente (pie de página).
  addEventListener('scroll', () => {
    if (scrollY + innerHeight >= doc.scrollHeight - 4) $$('.mp-pre').forEach(el => { const r = el.getBoundingClientRect(); if (r.top < innerHeight) { el.classList.remove('mp-pre'); el.classList.add('mp-in'); } });
  }, { passive: true });

  function setupReveal(root = document) {
    if (calm()) return;
    const seen = new Set();
    revealList.forEach(sel => $$(sel, root).forEach(el => seen.add(el)));
    seen.forEach(el => {
      if (el.dataset.mpRv || el.closest('.rv, .hero, dialog, .cajon, .mega, .mp-pre')) return;
      // evita animar un elemento y también a su contenedor
      for (let p = el.parentElement; p; p = p.parentElement) if (seen.has(p) && p.dataset.mpRv) return;
      el.dataset.mpRv = '1';
      el.classList.add('mp-pre');
      revealIO.observe(el);
    });
  }
  setupReveal();
  // Seguridad: si algo queda oculto (impresión, pestaña en segundo plano), se muestra.
  setTimeout(() => $$('.mp-pre').forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.top < innerHeight && r.bottom > 0) { el.classList.remove('mp-pre'); el.classList.add('mp-in'); }
  }), 2500);
  addEventListener('beforeprint', () => $$('.mp-pre').forEach(el => el.classList.remove('mp-pre')));

  /* ---------- Preguntas frecuentes: despliegue suave ---------- */
  $$('.faq-list details, main details').forEach(det => {
    const summary = $('summary', det);
    if (!summary) return;
    let anim = null;
    summary.addEventListener('click', e => {
      if (calm()) return;
      e.preventDefault();
      anim?.cancel();
      const start = det.offsetHeight;
      if (det.open) {
        const end = summary.offsetHeight + (parseFloat(getComputedStyle(det).paddingTop) || 0) + (parseFloat(getComputedStyle(det).paddingBottom) || 0);
        det.style.overflow = 'hidden';
        anim = det.animate([{ height: start + 'px' }, { height: end + 'px' }], { duration: 320, easing: EASE });
        anim.onfinish = () => { det.open = false; det.style.overflow = ''; anim = null; };
      } else {
        det.open = true;
        const end = det.offsetHeight;
        det.style.overflow = 'hidden';
        anim = det.animate([{ height: start + 'px' }, { height: end + 'px' }], { duration: 420, easing: EASE });
        const content = [...det.children].filter(c => c !== summary);
        content.forEach((c, i) => c.animate([{ opacity: 0, translate: '0 -6px' }, { opacity: 1, translate: '0 0' }], { duration: 380, delay: 90 + i * 40, easing: EASE, fill: 'backwards' }));
        anim.onfinish = () => { det.style.overflow = ''; anim = null; };
      }
    });
  });

  /* ---------- Destino de un enlace interno: el título se ilumina ---------- */
  const flashTarget = hash => {
    if (!hash || hash.length < 2 || calm()) return;
    let target;
    try { target = document.querySelector(decodeURIComponent(hash)); } catch (_) { return; }
    const heading = target && (target.matches('h1,h2,h3') ? target : $('h2, h3', target));
    if (!heading) return;
    setTimeout(() => {
      if (calm()) return;
      heading.animate(
        [{ scale: 1, filter: 'drop-shadow(0 0 0 rgba(235,194,80,0))' },
         { scale: 1.035, filter: 'drop-shadow(0 0 18px rgba(235,194,80,.85))', offset: .35 },
         { scale: 1, filter: 'drop-shadow(0 0 0 rgba(235,194,80,0))' }],
        { duration: 1100, easing: EASE });
    }, 450);
  };
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (a) flashTarget(a.getAttribute('href'));
  });
  if (location.hash) addEventListener('load', () => flashTarget(location.hash));

  /* ---------- Páginas internas: apartado actual marcado ---------- */
  if (isInstitutional) {
    const here = location.pathname.split('/').pop();
    $$('main nav a').forEach(a => { if (a.getAttribute('href') === here) a.setAttribute('aria-current', 'page'); });
  }

  /* ---------- Salida suave si el navegador no soporta View Transitions ---------- */
  if (!('CSSViewTransitionRule' in window)) {
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href]');
      if (!a || calm() || e.defaultPrevented || e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (a.target && a.target !== '_self') return;
      if (a.hasAttribute('download')) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || (url.pathname === location.pathname && url.hash)) return;
      if (!/\.html?$|\/$/.test(url.pathname)) return;
      e.preventDefault();
      doc.classList.add('mp-leaving');
      setTimeout(() => { location.href = url.href; }, 190);
    });
    addEventListener('pageshow', () => doc.classList.remove('mp-leaving'));
  }

  /* ---------- Cambios de preferencia en vivo ---------- */
  const syncCalm = () => {
    if (calm()) {
      $$('.mp-pre').forEach(el => { el.classList.remove('mp-pre'); el.classList.add('mp-in'); });
      setNavHidden(false);
      heroParallax(0);
    }
  };
  reduce.addEventListener?.('change', syncCalm);
  new MutationObserver(syncCalm).observe(doc, { attributes: true, attributeFilter: ['class'] });

  // Contenido que el sitio dibuja después (equipo, redes, galería): nuevas imágenes con fundido.
  new MutationObserver(list => list.forEach(m => m.addedNodes.forEach(n => {
    if (n.nodeType !== 1) return;
    if (n.tagName === 'IMG') fadeImg(n); else $$('img', n).forEach(fadeImg);
  }))).observe(body, { childList: true, subtree: true });

  onScroll();
})();
