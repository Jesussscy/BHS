/* =====================================================================
   Beverly Hills School · motion-extra.js
   Segunda capa de animaciones del sitio público. Sin dependencias.
   Usa la Web Animations API y propiedades independientes para no pisar
   las animaciones existentes. Respeta reducir movimiento y la pausa.
   ===================================================================== */
(() => {
  'use strict';
  const doc = document.documentElement;
  if (doc.classList.contains('mx')) return;
  doc.classList.add('mx');
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const calm = () => reduce.matches || doc.classList.contains('motion-paused');
  const EASE = 'cubic-bezier(.22,1,.36,1)', SPRING = 'cubic-bezier(.34,1.56,.64,1)';
  const visibilityPaused = new Set();
  const anim = (el, kf, opt) => {
    if (!el || calm()) return null;
    const animation = el.animate(kf, Object.assign({ duration: 600, easing: EASE, fill: 'backwards' }, opt));
    if (document.hidden) { animation.pause(); visibilityPaused.add(animation); }
    return animation;
  };
  const pauseForVisibility = () => {
    document.getAnimations().forEach(animation => {
      if (animation.playState !== 'running') return;
      animation.pause();
      visibilityPaused.add(animation);
    });
  };
  const resumeForVisibility = () => {
    if (calm()) { tidy(); return; }
    visibilityPaused.forEach(animation => {
      if (animation.playState === 'paused' && animation.effect) animation.play();
    });
    visibilityPaused.clear();
  };
  const tidy = () => {
    if (!calm()) return;
    document.getAnimations().forEach(animation => {
      if (animation.effect?.getTiming().iterations !== Infinity) animation.finish();
    });
    visibilityPaused.clear();
    $$('.deco .mancha, .deco .ico, .content-photo, .vida-photo-gallery').forEach(el => {
      el.style.translate = '';
      el.style.rotate = '';
    });
    $$('.school-whatsapp.mx-wave').forEach(el => el.classList.remove('mx-wave'));
    $$('.mx-bubble').forEach(el => el.remove());
  };
  reduce.addEventListener?.('change', tidy);
  new MutationObserver(tidy).observe(doc, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseForVisibility();
    else resumeForVisibility();
  });
  const once = (key) => { try { if (sessionStorage.getItem(key)) return false; sessionStorage.setItem(key, '1'); } catch (_) { /* sin almacenamiento */ } return true; };
  const onView = (els, fn, opts = { threshold: .25 }) => {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); fn(e.target); } }), opts);
    els.forEach(el => el && io.observe(el));
  };

  /* 1 · Entrada escalonada del encabezado (una vez por visita) */
  const nav = $('#nav');
  if (nav && once('mx-nav')) {
    anim($('.marca', nav), [{ opacity: 0, translate: '-14px 0' }, { opacity: 1, translate: '0 0' }], { duration: 700 });
    $$('.menu > li, .nav .aula, .nav .wrap > a:not(.marca), .nav .wrap > .btn', nav).forEach((el, i) =>
      anim(el, [{ opacity: 0, translate: '0 -10px' }, { opacity: 1, translate: '0 0' }], { duration: 560, delay: 120 + i * 55 }));
    /* 2 · El escudo brilla al cargar */
    anim($('.marca img', nav), [{ filter: 'brightness(1)', scale: 1 }, { filter: 'brightness(1.45)', scale: 1.08, offset: .45 }, { filter: 'brightness(1)', scale: 1 }], { duration: 1100, delay: 500, fill: 'none' });
  }

  /* 3 · Indicador que se desliza bajo el menú principal */
  const menu = $('.nav .menu');
  if (menu && fine.matches) {
    const ind = document.createElement('span');
    ind.className = 'mx-ind'; ind.setAttribute('aria-hidden', 'true');
    menu.append(ind);
    const place = li => {
      const b = $('.desp-btn, a', li); if (!b) return;
      const r = b.getBoundingClientRect(), m = menu.getBoundingClientRect();
      ind.style.width = r.width * .6 + 'px';
      ind.style.translate = (r.left - m.left + r.width * .2) + 'px 0';
      ind.classList.add('on');
    };
    $$(':scope > li', menu).forEach(li => li.addEventListener('pointerenter', () => place(li)));
    menu.addEventListener('pointerleave', () => ind.classList.remove('on'));
  }

  /* 4 · Fondo atenuado con el mega menú abierto */
  if (nav) {
    const dim = document.createElement('div');
    dim.className = 'mx-dim'; dim.setAttribute('aria-hidden', 'true');
    document.body.append(dim);
    new MutationObserver(() => dim.classList.toggle('on', !!$('.desp.abierto', nav) && innerWidth > 900))
      .observe(nav, { subtree: true, attributes: true, attributeFilter: ['class'] });
  }

  /* 5 · Menú móvil: los apartados se despliegan con suavidad */
  $$('.cajon details').forEach(det => {
    const sum = $('summary', det);
    sum && sum.addEventListener('click', e => {
      if (calm()) { det.open = !det.open; return; }
      e.preventDefault();
      if (det.open) {
        const a = anim(det, [{ height: det.offsetHeight + 'px' }, { height: sum.offsetHeight + 'px' }], { duration: 280, easing: EASE });
        det.style.overflow = 'hidden'; a.onfinish = () => { det.open = false; det.style.overflow = ''; };
      } else {
        const h0 = det.offsetHeight; det.open = true; const h1 = det.offsetHeight;
        det.style.overflow = 'hidden';
        const a = anim(det, [{ height: h0 + 'px' }, { height: h1 + 'px' }], { duration: 360, easing: EASE });
        $$('a', det).forEach((l, i) => anim(l, [{ opacity: 0, translate: '-10px 0' }, { opacity: 1, translate: '0 0' }], { duration: 320, delay: 60 + i * 35 }));
        a.onfinish = () => { det.style.overflow = ''; };
      }
    });
  });

  /* ---------- Héroe ---------- */
  const hero = $('.hero');
  if (hero) {
    /* 6 · Zoom de entrada de la portada */
    if (once('mx-hero')) anim($('.poster', hero), [{ scale: 1.1 }, { scale: 1 }], { duration: 2200 });
    /* 8 · El sello gira más rápido al pasar el puntero */
    const seal = $('.sello-giro', hero);
    if (seal) {
      const rate = r => seal.getAnimations({ subtree: true }).forEach(a => { try { a.updatePlaybackRate(r); } catch (_) { a.playbackRate = r; } });
      seal.addEventListener('pointerenter', () => !calm() && rate(4));
      seal.addEventListener('pointerleave', () => rate(1));
    }
    /* 9 · "Bajar" se oculta cuando ya empezaste a bajar */
    const bajar = $('.bajar', hero);
    if (bajar) addEventListener('scroll', () => bajar.classList.toggle('mx-off', scrollY > 80), { passive: true });
  }

  /* 10 · La cinta se frena al pasar el puntero */
  const cinta = $('.cinta-pista');
  if (cinta) {
    const rate = r => cinta.getAnimations().forEach(a => { try { a.updatePlaybackRate(r); } catch (_) { a.playbackRate = r; } });
    cinta.addEventListener('pointerenter', () => rate(.25));
    cinta.addEventListener('pointerleave', () => rate(1));
  }

  /* 11 · Accesos rápidos en cascada */
  onView([$('.accesos')], sec => $$('.acc', sec).forEach((a, i) => anim(a, [{ opacity: 0, translate: '0 18px', scale: .96 }, { opacity: 1, translate: '0 0', scale: 1 }], { duration: 560, delay: i * 80, easing: SPRING })));

  /* 12 · Pilares de identidad: suben uno tras otro */
  onView([$('#pilares')], g => $$('.identity-column', g).forEach((c, i) => anim(c, [{ opacity: 0, translate: '0 40px' }, { opacity: 1, translate: '0 0' }], { duration: 800, delay: i * 110 })));

  /* 13 · El diálogo de cada pilar nace desde la columna pulsada */
  const pd = $('#identity-dialog');
  if (pd) $('#pilares')?.addEventListener('click', e => {
    const col = e.target.closest('[data-pillar]'); if (!col) return;
    const r = col.getBoundingClientRect();
    requestAnimationFrame(() => {
      const d = pd.getBoundingClientRect();
      anim(pd, [{ transformOrigin: `${r.left + r.width / 2 - d.left}px ${r.top + r.height / 2 - d.top}px`, scale: .4, opacity: 0 }, { scale: 1, opacity: 1 }], { duration: 520, easing: SPRING, fill: 'none' });
    });
  });

  /* 14 · Formas decorativas que siguen al puntero (niveles) */
  const niveles = $('#niveles');
  if (niveles && fine.matches) {
    const decos = $$('.deco .mancha, .deco .ico', niveles);
    let raf = 0;
    niveles.addEventListener('pointermove', e => {
      if (calm() || raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = niveles.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        decos.forEach((d, i) => { const k = (i % 3 + 1) * 10; d.style.translate = `${(x * k).toFixed(1)}px ${(y * k).toFixed(1)}px`; });
      });
    }, { passive: true });
  }

  /* 15 · Los botones de grado rebotan al elegirlos */
  document.addEventListener('click', e => {
    const g = e.target.closest('[data-grade], .opc');
    if (g) anim(g, [{ scale: .88 }, { scale: 1.06, offset: .6 }, { scale: 1 }], { duration: 420, fill: 'none' });
  });

  /* ---------- Equipo ---------- */
  /* 16 · Pastilla que se desliza entre sedes */
  const camp = $('#team-campus');
  if (camp) {
    const pill = document.createElement('span');
    pill.className = 'mx-pill'; pill.setAttribute('aria-hidden', 'true');
    camp.prepend(pill); camp.classList.add('mx-has-pill');
    const movePill = () => {
      const b = $('[aria-pressed="true"]', camp); if (!b) return;
      const r = b.getBoundingClientRect(), c = camp.getBoundingClientRect();
      pill.style.width = r.width + 'px'; pill.style.height = r.height + 'px';
      pill.style.top = '0'; pill.style.left = '0';
      pill.style.translate = `${r.left - c.left}px ${r.top - c.top}px`;
    };
    new MutationObserver(movePill).observe(camp, { subtree: true, attributes: true, attributeFilter: ['aria-pressed'] });
    addEventListener('resize', movePill); addEventListener('load', movePill); movePill();
  }
  /* 17 · Las fichas del equipo entran en cascada al cambiar de sede */
  ['#trio', '#docentes'].forEach(sel => {
    const box = $(sel); if (!box) return;
    new MutationObserver(() => [...box.children].slice(0, 8).forEach((c, i) =>
      anim(c, [{ opacity: 0, translate: '0 20px', rotate: '-1.5deg' }, { opacity: 1, translate: '0 0', rotate: '0deg' }], { duration: 520, delay: i * 60 })))
      .observe(box, { childList: true });
  });
  /* 18 · Barra de progreso del carrusel de docentes */
  const track = $('#docentes');
  if (track) {
    const bar = document.createElement('div');
    bar.className = 'mx-track'; bar.setAttribute('aria-hidden', 'true'); bar.innerHTML = '<i></i>';
    track.after(bar);
    const fill = $('i', bar);
    const upd = () => { const max = track.scrollWidth - track.clientWidth; fill.style.transform = `scaleX(${max > 0 ? Math.max(.08, (track.scrollLeft + track.clientWidth) / track.scrollWidth) : 1})`; };
    track.addEventListener('scroll', upd, { passive: true });
    new ResizeObserver(upd).observe(track); upd();
  }

  /* ---------- Admisiones ---------- */
  /* 19 · Los pasos aparecen de a uno */
  onView([$('#pasos')], ol => $$('li', ol).forEach((li, i) => anim(li, [{ opacity: 0, translate: '-18px 0' }, { opacity: 1, translate: '0 0' }], { duration: 600, delay: 250 + i * 280 })));
  /* 20 · "2027" brilla al aparecer */
  onView([$('#t-adm em')], em => anim(em, [{ textShadow: '0 0 0 rgba(235,194,80,0)' }, { textShadow: '0 0 26px rgba(235,194,80,.95)', offset: .5 }, { textShadow: '0 0 0 rgba(235,194,80,0)' }], { duration: 1600, delay: 500, fill: 'none' }));

  /* ---------- Sedes ---------- */
  /* 21 · Las tarjetas de sedes llegan una por una */
  onView([$('.sedes-grid')], g => $$('.sede-card', g).forEach((c, i) => anim(c, [{ opacity: 0, translate: '0 30px', scale: .97 }, { opacity: 1, translate: '0 0', scale: 1 }], { duration: 700, delay: 200 + i * 110 })));
  /* 22 · Confirma visualmente solo cuando el portapapeles sí copió */
  const copyFeedbackTimers = new WeakMap();
  document.addEventListener('phonecopied', e => {
    const b = e.target.closest('[data-copy-phone]'); if (!b) return;
    const previous = copyFeedbackTimers.get(b); if (previous) clearTimeout(previous);
    b.dataset.copyLabel ||= b.textContent;
    b.classList.add('mx-ok'); b.textContent = '✓ Copiado';
    anim(b, [{ scale: .8 }, { scale: 1.1, offset: .6 }, { scale: 1 }], { duration: 450, fill: 'none' });
    copyFeedbackTimers.set(b, setTimeout(() => {
      b.classList.remove('mx-ok'); b.textContent = b.dataset.copyLabel;
      copyFeedbackTimers.delete(b);
    }, 1800));
  });

  /* 23 · Las tarjetas de redes cambian con un fundido */
  const social = $('#social-photos');
  if (social) new MutationObserver(() => [...social.children].forEach((c, i) =>
    anim(c, [{ opacity: 0, translate: '0 16px', scale: .95 }, { opacity: 1, translate: '0 0', scale: 1 }], { duration: 520, delay: i * 70, easing: SPRING })))
    .observe(social, { childList: true });

  /* 24 · Las cifras destellan al terminar de contar */
  $$('.stat b[data-count]').forEach(b => {
    const target = b.dataset.count;
    const mo = new MutationObserver(() => { if (b.textContent.trim() === target) { mo.disconnect(); if (!calm()) { b.classList.add('mx-pop'); setTimeout(() => b.classList.remove('mx-pop'), 800); } } });
    mo.observe(b, { childList: true, characterData: true, subtree: true });
  });

  /* 25 · Títulos del pie: la línea crece al verlos */
  onView($$('.pie-g h3'), h => h.classList.add('mx-in'));

  /* 26 · Etiquetas flotantes para íconos sin texto */
  if (fine.matches) {
    const tip = document.createElement('div');
    tip.className = 'mx-tip'; tip.setAttribute('aria-hidden', 'true');
    document.body.append(tip);
    document.addEventListener('pointerover', e => {
      const el = e.target.closest('.redes a[aria-label], .mp-top[aria-label], .hambur[aria-label]');
      if (!el) return;
      tip.textContent = el.getAttribute('aria-label');
      const r = el.getBoundingClientRect();
      tip.style.left = Math.max(8, Math.min(innerWidth - 8 - tip.offsetWidth, r.left + r.width / 2 - tip.offsetWidth / 2)) + 'px';
      tip.style.top = (r.top - 36) + 'px';
      tip.classList.add('on');
      el.addEventListener('pointerleave', () => tip.classList.remove('on'), { once: true });
    });
  }

  /* 27 · WhatsApp saluda de vez en cuando (máximo 3 veces, solo si no se usó) */
  const wa = $('.school-whatsapp');
  if (wa) {
    let n = 0, used = false;
    wa.addEventListener('click', () => { used = true; });
    const t = setInterval(() => {
      if (used || n >= 3 || document.hidden || calm()) { if (used || n >= 3) clearInterval(t); return; }
      n++; wa.classList.remove('mx-wave'); void wa.offsetWidth; wa.classList.add('mx-wave');
    }, 25000);
  }

  /* 28 · El asistente saluda con una burbuja (una vez por visita) */
  const launch = $('.da-launch');
  if (launch && isFinite(innerWidth) && once('mx-bubble')) {
    setTimeout(() => {
      if (calm() || launch.getAttribute('aria-expanded') === 'true' || $('dialog[open]')) return;
      const b = document.createElement('div');
      b.className = 'mx-bubble'; b.setAttribute('role', 'status');
      b.textContent = '¿Buscas información de admisiones? Te ayudo en segundos.';
      const x = document.createElement('button'); x.type = 'button'; x.setAttribute('aria-label', 'Cerrar mensaje'); x.textContent = '×';
      b.append(x); document.body.append(b);
      requestAnimationFrame(() => b.classList.add('on'));
      const close = () => { b.classList.remove('on'); setTimeout(() => b.remove(), 400); };
      x.addEventListener('click', close); launch.addEventListener('click', close, { once: true });
      setTimeout(close, 9000);
    }, 12000);
  }
  /* 29 · Los mensajes y opciones del asistente entran con suavidad */
  const feed = $('.da-feed');
  if (feed) new MutationObserver(list => list.forEach(m => m.addedNodes.forEach(n => {
    if (n.nodeType !== 1) return;
    anim(n, [{ opacity: 0, translate: '0 10px', scale: .97 }, { opacity: 1, translate: '0 0', scale: 1 }], { duration: 380 });
    $$('button, a', n).forEach((x, i) => anim(x, [{ opacity: 0, translate: '0 8px' }, { opacity: 1, translate: '0 0' }], { duration: 320, delay: 80 + i * 50 }));
  }))).observe(feed, { childList: true });

  /* 30 · El directorio de WhatsApp despliega sus opciones en cascada */
  const wd = $('#whatsapp-directory');
  if (wd) new MutationObserver(() => {
    if (!wd.open) return;
    $$('li', wd).forEach((li, i) => anim(li, [{ opacity: 0, translate: '0 14px' }, { opacity: 1, translate: '0 0' }], { duration: 420, delay: 60 + i * 45 }));
  }).observe(wd, { attributes: true, attributeFilter: ['open'] });

  /* 31 · La oferta de bienvenida celebra con destellos al abrir */
  const of = $('#oferta-modal');
  if (of) new MutationObserver(() => {
    if (!of.open || calm()) return;
    for (let i = 0; i < 14; i++) {
      const s = document.createElement('i');
      s.setAttribute('aria-hidden', 'true');
      s.style.cssText = `position:absolute;left:50%;top:32%;width:8px;height:8px;border-radius:${i % 2 ? '50%' : '2px'};background:${['#EBC250', '#C8281E', '#2A2778', '#47781D'][i % 4]};pointer-events:none;z-index:3`;
      of.append(s);
      const ang = (i / 14) * Math.PI * 2, d = 120 + Math.random() * 90;
      anim(s, [{ translate: '0 0', opacity: 1, rotate: '0deg' }, { translate: `${Math.cos(ang) * d}px ${Math.sin(ang) * d}px`, opacity: 0, rotate: '220deg' }], { duration: 1100 + Math.random() * 400, delay: 350, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'both' })?.finished.then(() => s.remove(), () => s.remove());
    }
  }).observe(of, { attributes: true, attributeFilter: ['open'] });

  /* 32 · Brillo de espera mientras cargan las fotos */
  const mark = img => {
    if (img.complete || img.dataset.mxL) return;
    img.dataset.mxL = '1'; img.classList.add('mx-loading');
    const done = () => img.classList.remove('mx-loading');
    img.addEventListener('load', done, { once: true }); img.addEventListener('error', done, { once: true });
  };
  $$('img[loading="lazy"]').forEach(mark);
  new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(n => n.nodeType === 1 && (n.tagName === 'IMG' ? mark(n) : $$('img[loading="lazy"]', n).forEach(mark)))))
    .observe(document.body, { childList: true, subtree: true });

  /* ---------- Páginas internas ---------- */
  const inst = document.body.classList.contains('institutional-page');
  const content = document.body.classList.contains('content-page');
  /* 33 · Miga de pan con flechas animadas */
  const main = $('main');
  if ((inst || content) && main && !$('.mx-crumbs')) {
    const parts = location.pathname.split('/').filter(Boolean);
    const file = parts.pop() || '';
    const folder = inst ? parts.pop() : '';
    const NAMES = { academica: 'Académica', admisiones: 'Admisiones', nosotros: 'Nosotros' };
    const home = inst ? '../index.html' : 'index.html';
    const h1 = $('h1', main);
    const nav = document.createElement('div'); nav.setAttribute('role', 'navigation'); nav.setAttribute('aria-label', 'Ruta'); nav.className = 'mx-crumbs-wrap';
    const ol = document.createElement('ol'); ol.className = 'mx-crumbs';
    const add = (txt, href, i) => {
      const li = document.createElement('li'); li.style.setProperty('--i', i);
      if (href) { const a = document.createElement('a'); a.href = href; a.textContent = txt; li.append(a); }
      else { li.textContent = txt; li.setAttribute('aria-current', 'page'); }
      ol.append(li);
    };
    add('Inicio', home, 0);
    if (folder && NAMES[folder]) add(NAMES[folder], null, 1);
    if (h1 && file !== 'index.html') { const last = ol.lastElementChild; if (last && !last.querySelector('a')) last.removeAttribute('aria-current'); add(h1.textContent.split('·').pop().trim().slice(0, 60), null, ol.children.length); }
    nav.append(ol);
    const notice = $('.demo-notice', main);
    (notice || h1 || main.firstChild) && main.insertBefore(nav, notice ? notice.nextSibling : (h1 || main.firstChild));
  }
  /* 34 · Subtítulos con barra dorada que crece */
  onView($$('.institutional-page main h2'), h => h.classList.add('mx-in'));

  /* 35 · Galería: visor de fotos con zoom desde la miniatura */
  const photos = $$('.content-photo, .vida-photo-gallery').filter(c => $('img', c));
  if (photos.length) {
    const ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4M11 8v6M8 11h6"/></svg>';
    const lb = document.createElement('dialog');
    lb.className = 'mx-lb'; lb.setAttribute('aria-label', 'Visor de fotos');
    lb.innerHTML = '<figure><img alt=""><figcaption></figcaption></figure><button type="button" class="mx-lb-x" aria-label="Cerrar visor">×</button><button type="button" class="mx-lb-p" aria-label="Foto anterior">‹</button><button type="button" class="mx-lb-n" aria-label="Foto siguiente">›</button>';
    document.body.append(lb);
    const big = $('img', lb), cap = $('figcaption', lb);
    let cur = 0;
    const show = (i, from) => {
      cur = (i + photos.length) % photos.length;
      const src = $('img', photos[cur]);
      big.src = src.currentSrc || src.src; big.alt = src.alt || '';
      cap.textContent = ($('h2', photos[cur]) || {}).textContent || src.alt || '';
      if (from) {
        const a = from.getBoundingClientRect();
        requestAnimationFrame(() => {
          const b = big.getBoundingClientRect();
          if (b.width) anim(big, [{ translate: `${a.left + a.width / 2 - (b.left + b.width / 2)}px ${a.top + a.height / 2 - (b.top + b.height / 2)}px`, scale: a.width / b.width, opacity: .6 }, { translate: '0 0', scale: 1, opacity: 1 }], { duration: 520, fill: 'none' });
        });
      } else anim(big, [{ opacity: 0, scale: .96 }, { opacity: 1, scale: 1 }], { duration: 320, fill: 'none' });
    };
    photos.forEach((c, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'mx-zoom'; b.setAttribute('aria-label', 'Ampliar foto'); b.innerHTML = ICON;
      b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); lb.showModal(); show(i, $('img', c)); });
      c.append(b);
    });
    $('.mx-lb-x', lb).onclick = () => lb.close();
    $('.mx-lb-p', lb).onclick = () => show(cur - 1);
    $('.mx-lb-n', lb).onclick = () => show(cur + 1);
    lb.addEventListener('click', e => { if (e.target === lb || e.target.tagName === 'FIGURE') lb.close(); });
    lb.addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(cur + 1); if (e.key === 'ArrowLeft') show(cur - 1); });
  }
  /* 36 · Las tarjetas de la galería y noticias se inclinan con el puntero */
  if (fine.matches) document.addEventListener('pointermove', e => {
    const c = e.target.closest('.content-photo, .vida-photo-gallery');
    if (!c || calm()) return;
    const r = c.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    c.style.rotate = `${(-y).toFixed(3)} ${x.toFixed(3)} 0 ${(Math.hypot(x, y) * 8).toFixed(2)}deg`;
    if (!c.dataset.mxT) { c.dataset.mxT = '1'; c.parentElement.style.perspective = '1000px'; c.addEventListener('pointerleave', () => { const f = c.style.rotate; c.style.rotate = ''; f && anim(c, [{ rotate: f }, { rotate: '0 0 1 0deg' }], { duration: 500, easing: SPRING, fill: 'none' }); }); }
  }, { passive: true });

  /* 37 · Pausa global y pestaña oculta detienen también efectos secundarios */
})();
