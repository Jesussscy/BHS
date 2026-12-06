/* =====================================================================
   Beverly Hills School · Maqueta · main.js
   JavaScript puro, sin dependencias. Todo el contenido es de ejemplo.
   ===================================================================== */
(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const calm = () => reduceMotion.matches || document.documentElement.classList.contains('motion-paused');
  const curva = '<svg class="curva"><use href="#curva"/></svg>';

  document.documentElement.classList.add('fx');           // activa los efectos extra del CSS

  /* ---------- Datos de ejemplo ---------- */
  const PILARES = [
    {
      title: 'Fe y valores', symbol: '✦', theme: 'gold',
      summary: 'Practicamos la fe al cuidar, respetar y servir a los demás.',
      example: 'La fe toma forma en gestos cotidianos, como escuchar a un compañero y ofrecer ayuda cuando alguien la necesita.'
    },
    {
      title: 'Inglés', symbol: 'Aa', theme: 'sky',
      summary: 'Desde los primeros grados, usamos el inglés para jugar, conversar y compartir ideas.',
      example: 'Una historia, un juego o una conversación nos dan la oportunidad de usar palabras nuevas y ganar confianza al hablar.'
    },
    {
      title: 'Excelencia', symbol: '↗', theme: 'coral',
      summary: 'Aprendemos haciendo preguntas, probando ideas y mejorando con cada intento.',
      example: 'Al compartir un proyecto, explicamos lo que descubrimos, escuchamos sugerencias y decidimos qué mejorar.'
    },
    {
      title: 'Comunidad', symbol: '∞', theme: 'mint',
      summary: 'Estudiantes, familias y docentes crecemos juntos.',
      example: 'Cuando las familias y el colegio conversan sobre cómo va un estudiante, pueden acompañar mejor sus avances y apoyarlo en sus retos.'
    }
  ];

  const NIVELES = [
    { t: 'Preescolar', key: 'preescolar', g: ['Preescolar'], names: ['Preescolar'], txt: 'Un entorno para explorar, jugar y acompañar los primeros aprendizajes, con inglés desde el inicio.' },
    { t: 'Primaria', key: 'primaria', g: ['1\u00ba', '2\u00ba', '3\u00ba', '4\u00ba', '5\u00ba'], names: ['Primero', 'Segundo', 'Tercero', 'Cuarto', 'Quinto'], txt: 'Acompa\u00f1amiento para aprender, crecer y formarse en valores desde primero hasta quinto.' },
    { t: 'Bachillerato', key: 'bachillerato', g: ['6\u00ba', '7\u00ba', '8\u00ba', '9\u00ba', '10\u00ba', '11\u00ba'], names: ['Sexto', 'S\u00e9ptimo', 'Octavo', 'Noveno', 'D\u00e9cimo', 'Und\u00e9cimo'], txt: 'Formaci\u00f3n acad\u00e9mica y en valores para prepararse como ciudadanos del mundo.' }
  ];

  // Directorio pendiente de confirmación. Campos: n (nombre), c (cargo), sede, foto (opcional) y materias (lista).
  const administrativos = [];
  const docentes = [];

  /* ---------- Header: fondo sólido al hacer scroll ---------- */
  const nav = $('#nav');
  const barra = $('#barra');
  const alScroll = () => {
    const y = scrollY;
    nav.classList.toggle('solid', y > 40);
    barra.classList.toggle('on', y > innerHeight * 0.6);
  };
  addEventListener('scroll', alScroll, { passive: true });
  alScroll();

  /* ---------- Mega menús (hover en escritorio, clic con teclado) ---------- */

  $$('.desp').forEach(d => {
    const btn = $('.desp-btn', d);
    const abrir = v => { d.classList.toggle('abierto', v); btn.setAttribute('aria-expanded', v); };
    d.addEventListener('mouseenter', () => abrir(true));
    d.addEventListener('mouseleave', () => { if (!d.contains(document.activeElement)) abrir(false); });
    btn.addEventListener('click', event => {
      const abierto = d.classList.contains('abierto');
      // El puntero ya abrió el menú en mouseenter; no lo cierres al hacer clic en el botón.
      if (abierto && event.detail > 0 && d.matches(':hover')) return;
      abrir(!abierto);
    });
    d.addEventListener('focusout', e => { if (!d.contains(e.relatedTarget) && !d.matches(':hover')) abrir(false); });
  });
  addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const openMenus = $$('.desp.abierto');
    const menuWithFocus = openMenus.find(d => d.contains(document.activeElement));
    openMenus.forEach(d => { d.classList.remove('abierto'); $('.desp-btn', d).setAttribute('aria-expanded', false); });
    if (menuWithFocus) $('.desp-btn', menuWithFocus).focus();
    cerrarCajon();
  });

  /* ---------- Menú móvil (cajón) ---------- */
  const cajon = $('#cajon'), abrirBtn = $('#abrir');
  const inertInicial = new WeakMap();
  const aislarFondo = aislar => [...document.body.children]
    .filter(el => el !== cajon && !['SCRIPT', 'STYLE'].includes(el.tagName))
    .forEach(el => {
      if (!inertInicial.has(el)) inertInicial.set(el, el.inert);
      el.inert = aislar || inertInicial.get(el);
    });
  const abrirCajon = () => {
    aislarFondo(true);
    cajon.inert = false; document.body.classList.add('menu-open');
    cajon.classList.add('open'); cajon.setAttribute('aria-hidden', 'false');
    abrirBtn.setAttribute('aria-expanded', 'true'); document.body.style.overflow = 'hidden';
    $('#cerrar').focus();
  };
  function cerrarCajon(restoreFocus = true) {
    if (!cajon.classList.contains('open')) return;
    cajon.inert = true; document.body.classList.remove('menu-open');
    cajon.classList.remove('open'); cajon.setAttribute('aria-hidden', 'true');
    abrirBtn.setAttribute('aria-expanded', 'false'); document.body.style.overflow = '';
    aislarFondo(false);
    if (restoreFocus) abrirBtn.focus();
  }
  const elementosEnfocablesDelCajon = () => [...cajon.querySelectorAll(
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])'
  )].filter(el => el.getClientRects().length && el.getAttribute('aria-hidden') !== 'true');
  document.addEventListener('focusin', event => {
    if (cajon.classList.contains('open') && !cajon.contains(event.target)) $('#cerrar').focus();
  });
  cajon.addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.preventDefault(); cerrarCajon(); }
    if (event.key !== 'Tab') return;
    const focusable = elementosEnfocablesDelCajon();
    if (!focusable.length) { event.preventDefault(); $('#cerrar').focus(); return; }
    const first = focusable[0], last = focusable.at(-1);
    if (!cajon.contains(document.activeElement)) { event.preventDefault(); first.focus(); return; }
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });
  abrirBtn.addEventListener('click', abrirCajon);
  $('#cerrar').addEventListener('click', cerrarCajon);
  const breakpointMenuMovil = matchMedia('(max-width: 1180px)');
  breakpointMenuMovil.addEventListener('change', event => {
    if (event.matches || !cajon.classList.contains('open')) return;
    cerrarCajon(false);
    const primerControlEscritorio = $$('#nav .menu a[href], #nav .menu button:not([disabled])')
      .find(control => control.getClientRects().length);
    if (primerControlEscritorio) primerControlEscritorio.focus();
    else $('.marca', nav)?.focus();
  });
  cajon.addEventListener('click', e => {
    const link = e.target.closest('a[href]');
    if (!link) return;
    const destination = new URL(link.href, location.href);
    const current = new URL(location.href);
    const samePage = destination.pathname === current.pathname && destination.search === current.search;
    const target = samePage && destination.hash
      ? document.getElementById(decodeURIComponent(destination.hash.slice(1)))
      : null;
    cerrarCajon(!target);
    if (target) {
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      requestAnimationFrame(() => target.focus({ preventScroll: true }));
    }
  });

  /* ---------- Hero: palabras que rotan su resaltado ---------- */
  const rotas = $$('.hero-h1 em.rota');
  let r = 0;
  if (rotas.length) setInterval(() => {
    if(calm() || document.hidden || !document.querySelector('.hero').classList.contains('section-in-view')) return;
    rotas[r].classList.remove('act');
    r = (r + 1) % rotas.length;
    rotas[r].classList.add('act');
  }, 2600);

  /* ---------- Pilares de nuestra identidad ---------- */
  const pillarGrid = $('#pilares');
  const pillarDialog = $('#identity-dialog');
  pillarGrid.innerHTML = PILARES.map((pillar, index) => `
    <button type="button" class="identity-column identity-${pillar.theme}"
      data-pillar="${index}" aria-haspopup="dialog" aria-controls="identity-dialog">
      <span class="identity-stone" aria-hidden="true"><span>${pillar.symbol}</span></span>
      <span class="identity-label">${pillar.title}</span>
      <span class="identity-action">Explorar <span aria-hidden="true">→</span></span>
    </button>`).join('');

  pillarGrid.addEventListener('click', event => {
    const trigger = event.target.closest('[data-pillar]');
    if (!trigger) return;
    const pillar = PILARES[Number(trigger.dataset.pillar)];
    pillarDialog.className = `identity-dialog identity-${pillar.theme}`;
    $('.identity-scene span', pillarDialog).textContent = pillar.symbol;
    $('#identity-title').textContent = pillar.title;
    $('.identity-summary', pillarDialog).textContent = pillar.summary;
    $('.identity-example', pillarDialog).textContent = pillar.example;
    pillarDialog.showModal();
  });

  /* ---------- Niveles (selector con pestañas) ---------- */
  const sel = $('#selector'), ficha = $('#ficha'), escena = $('#escena');
  sel.innerHTML = NIVELES.map((n, i) => `
    <button class="opc" id="level-tab-${i}" role="tab" aria-selected="${i === 0}" aria-controls="ficha" tabindex="${i === 0 ? 0 : -1}" data-i="${i}">
      <span class="circ"><img src="assets/logo-beverlyhills-180.png" alt="" width="80" height="80"></span>
      <span><span class="opc-title">${n.t}</span><span class="grados">${n.g.join(' · ')}</span><span class="raya"></span></span>
    </button>`).join('');

  let selectedLevel = 0;
  let selectedGrade = 0;
  let gradeMedia = window.BHS_GRADES || {};
    let previousGradePosition = 0;
  function renderGrade() {
    const position = selectedLevel * 10 + selectedGrade;
    escena.style.setProperty('--grade-direction', position >= previousGradePosition ? '1' : '-1');
    previousGradePosition = position;
    const level = NIVELES[selectedLevel];
    const key = level.key + '-' + (selectedGrade + 1);
    const media = gradeMedia[key];
    const name = level.names[selectedGrade];
        const gradeDescription = selectedLevel ? name + ' de ' + level.t.toLowerCase() + '. Consulta con el colegio la propuesta académica, la jornada y los requisitos de ingreso.' : level.txt;
    const photo = media?.src || 'assets/instagram/colegio-vacaciones-960.webp';
    escena.innerHTML = '<figure class="grade-photo">' +
      '<img class="on" src="' + photo + '" alt="' + (media?.alt || (media?.src ? 'Imagen de Beverly Hills School' : 'Imagen provisional de Beverly Hills School con su escudo institucional.')) + '" style="object-position:' + (media?.position || 'center') + '">' +
      '<figcaption><strong>' + name + '</strong><span>' + (media?.src ? 'Aprendemos y crecemos juntos' : 'Imagen provisional · pendiente de reemplazo') + '</span></figcaption></figure>';
    ficha.innerHTML = '<div class="grade-track"><label for="grade-range">Explora cada grado <strong>' + name + '</strong></label>' +
      '<input id="grade-range" type="range" min="0" max="' + (level.g.length-1) + '" step="1" value="' + selectedGrade + '" aria-valuetext="' + name + '">' +
      '<div class="grade-stops" role="group" aria-label="Grados de '+level.t+'">' + level.g.map((g,i)=>'<button type="button" data-grade="'+i+'" aria-label="Seleccionar '+level.names[i]+'" aria-pressed="'+(i===selectedGrade)+'">'+g+'</button>').join('') + '</div></div>' +
      '<h3 class="grade-title">'+name+'</h3><p>'+gradeDescription+'</p><a class="link" href="academica/'+level.key+'.html">Conoce '+level.t+' →</a>';
    ficha.style.setProperty('--grade-progress', (selectedGrade / Math.max(1, level.g.length - 1) * 100) + '%');
    if (!calm()) {
      escena.getAnimations({subtree:true}).forEach(animation => animation.cancel());
      escena.querySelector('.grade-photo img').animate([{opacity:.15,transform:'translateX(calc(var(--grade-direction) * 18px)) scale(1.035)'},{opacity:1,transform:'translateX(0) scale(1)'}],{duration:550,easing:'cubic-bezier(.22,1,.36,1)'});
      escena.querySelector('figcaption').animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'translateY(0)'}],{duration:450,delay:70,fill:'backwards',easing:'cubic-bezier(.22,1,.36,1)'});
      ficha.querySelectorAll('.grade-title, p, .link').forEach((el,index)=>el.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:300,delay:index*35,fill:'backwards',easing:'ease-out'}));
    }
    $('#grade-range').addEventListener('input', e => {
      const value = +e.target.value;
      if(value !== selectedGrade) { selectedGrade=value; updateGrade(); }
    });
    $$('[data-grade]',ficha).forEach(button=>button.addEventListener('click',()=>{
      selectedGrade=+button.dataset.grade; renderGrade();
      $('[data-grade="'+selectedGrade+'"]',ficha).focus({preventScroll:true});
    }));
  }
  function updateGrade() {
    const control = $('#grade-range');
    const focus = document.activeElement === control;
    renderGrade();
    $('#grade-range').replaceWith(control);
    control.value = selectedGrade;
    control.setAttribute('aria-valuetext', NIVELES[selectedLevel].names[selectedGrade]);
    if(focus) control.focus({preventScroll:true});
  }
  const verNivel = i => {
    selectedLevel=i; selectedGrade=0;
    $$('.opc',sel).forEach((button,j)=>{button.setAttribute('aria-selected',i===j);button.tabIndex=i===j?0:-1;});
    ficha.setAttribute('aria-labelledby','level-tab-'+i);
    renderGrade();
  };
  sel.addEventListener('click',e=>{const button=e.target.closest('.opc');if(button)verNivel(+button.dataset.i);});
  sel.addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? NIVELES.length-1 : (selectedLevel + (event.key === 'ArrowRight' ? 1 : -1) + NIVELES.length) % NIVELES.length;
    verNivel(next); sel.querySelectorAll('.opc')[next].focus({preventScroll:true});
  });
  verNivel(0);

  /* ---------- Equipo ---------- */
  const icono = '<svg viewBox="0 0 24 24"><path d="M12 21s-8-5-8-11a5 5 0 0 1 8-4 5 5 0 0 1 8 4c0 6-8 11-8 11z"/></svg>';
  const teamCampus = $('#team-campus');
  const teamTrack = $('#docentes');
  const teamCarousel = teamTrack.closest('.teachers-carousel');
  const adminGrid = $('#trio');
  const teamContact = $('.team-campus-contact');
  const campusPhones = {
    crespo: '573008642309',
    concepcion: '573508087949',
    country: '573508087948',
    turbaco: '573508087947'
  };

  function teamCard(person, isTeacher) {
    const subjects = person.materias ?? [];
    const subjectList = subjects.length
      ? `<ul class="team-subjects" aria-label="Asignaturas">${subjects.map(subject => `<li>${subject}</li>`).join('')}</ul>`
      : '<p>Asignaturas pendientes de confirmar.</p>';
    return `<article class="eq-card">
      <div class="eq-panel"><img class="${person.foto ? 'team-photo' : 'team-brand'}" src="${person.foto || 'assets/logo-beverlyhills-360.png'}" alt="" width="160" height="180" loading="lazy"></div>
      <div class="eq-copy">
        <span class="eq-cargo">${person.c || 'Docente'}</span>
        <h4>${person.n}</h4>
        ${isTeacher ? subjectList : ''}
        <span class="eq-ic" aria-hidden="true">${icono}</span>
      </div>
    </article>`;
  }

  function renderTeam(button) {
    const campus = button.dataset.campus;
    const campusName = button.textContent;
    $$('[data-campus]', teamCampus).forEach(option => option.setAttribute('aria-pressed', option === button));
    const matchesCampus = member => member.sede === campus;
    const staff = administrativos.filter(matchesCampus);
    const teachers = docentes.filter(matchesCampus);
    adminGrid.innerHTML = staff.map(person => teamCard(person, false)).join('');
    teamTrack.innerHTML = teachers.map(person => teamCard(person, true)).join('');
    teamCarousel.hidden = teachers.length === 0;
    teamTrack.scrollLeft = 0;

    const scope = campus ? ` para la sede ${campusName}` : '';
    $('#team-admin-status').textContent = staff.length
      ? '' : `El listado del personal administrativo${scope} está pendiente de confirmar.`;
    $('#team-teachers-status').textContent = teachers.length
      ? '' : `El listado de docentes y sus asignaturas${scope} está pendiente de confirmar.`;
    teamContact.hidden = !campus;
    if (campus) {
      const message = encodeURIComponent(`Hola, quisiera consultar el equipo administrativo y docente de la ${campusName}.`);
      teamContact.href = `https://wa.me/${campusPhones[campus]}?text=${message}`;
    }
  }
  teamCampus.addEventListener('click', event => {
    const button = event.target.closest('[data-campus]');
    if (!button || button.getAttribute('aria-pressed') === 'true') return;
    renderTeam(button);
    if (calm()) return;
    $$('.team-group', $('#team-results')).forEach((group, index) => {
      group.getAnimations().forEach(animation => animation.cancel());
      group.animate(
        [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 380, delay: index * 90, easing: 'ease-out', fill: 'backwards' }
      );
    });
  });
  renderTeam($('[aria-pressed="true"]', teamCampus));

  const MOSAICO = [
    [['ph'], ['vino', 'Valores', 'Fe'], ['ph'], ['oro', 'Inglés']],
    [['crema', 'Respeto', 'Valores'], ['ph'], ['noche', 'Excelencia', 'Futuro'], ['ph']],
    [['ph'], ['oro', 'Ciencia'], ['ph'], ['vino', 'Deporte', 'Deporte']]
  ];

  /* ---------- Galería: mosaico en bucle infinito ---------- */
  let galleryPhoto = 0;
  const galleryPhotos = Object.values(window.BHS_MEDIA || {}).flat().filter(item => item.src);
  const nextGalleryPhoto = () => galleryPhotos[galleryPhoto++ % galleryPhotos.length]?.src || 'assets/placeholder/foto.svg';
  const celda = c => c[0] === 'ph'
    ? `<div class="cel"><img src="${nextGalleryPhoto()}" alt="" width="480" height="600" loading="lazy"></div>`
    : `<div class="cel ${c[0]}">${c[2] ? `<small>${c[2]}</small>` : ''}<b>${c[1]}</b></div>`;
  const mos = $('#mosaico');
  mos.innerHTML = MOSAICO.map((col, i) => {
    const h = col.map(celda).join('');
    return `<div class="mcol c${i + 1}">${h}<div aria-hidden="true">${h}</div></div>`;   // contenido duplicado = bucle sin saltos
  }).join('');
  const pausa = $('#mosPausa');
  let galeriaPausada = false;
  function syncGalleryPause() {
    const reduce = reduceMotion.matches;
    const sitePaused = document.documentElement.classList.contains('motion-paused');
    const paused = reduce || sitePaused || galeriaPausada;
    mos.classList.toggle('pausa', paused);
    pausa.setAttribute('aria-pressed', String(paused));
    pausa.disabled = reduce || sitePaused;
    $('span', pausa).textContent = reduce
      ? 'Movimiento reducido por el dispositivo'
      : sitePaused
        ? 'Animaciones pausadas en el control general'
        : galeriaPausada ? 'Reanudar fotos' : 'Pausar fotos';
    $('svg', pausa).innerHTML = galeriaPausada && !reduce && !sitePaused
      ? '<path d="M8 5v14l11-7z"/>'
      : '<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>';
  }
  pausa.addEventListener('click', () => {
    galeriaPausada = !galeriaPausada;
    syncGalleryPause();
  });
  reduceMotion.addEventListener('change', syncGalleryPause);
  new MutationObserver(syncGalleryPause).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  syncGalleryPause();

  /* ---------- Contadores animados ---------- */
  const contar = el => {
    const fin = +el.dataset.n;
    if (calm()) { el.textContent = fin; return; }
    const desde = fin > 100 ? fin - 40 : 0, t0 = performance.now(), dur = 1600;
    const paso = t => {
      if (calm()) { el.textContent = fin; return; }
      const k = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(desde + (fin - desde) * e);
      if (k < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  };

  /* ---------- Aparición al hacer scroll ---------- */
  const io = new IntersectionObserver(entradas => entradas.forEach(en => {
    if (!en.isIntersecting) return;
    const el = en.target;
    el.classList.add('in');
    if (el.matches('.cifra')) contar($('b', el));
    if (el.matches('.niveles')) el.classList.add('vis');
    if (el.matches('.estante')) el.classList.add('cae');
    io.unobserve(el);
  }), { threshold: 0.18, rootMargin: '0px 0px -40px 0px' });
  $$('.rv, .pasos, .niveles, .pie, .crecer h2, .mapa').forEach(el => io.observe(el));

  /* ---------- Año del footer ---------- */
  $('#anio').textContent = new Date().getFullYear();

  /* ---------- Oferta animada de bienvenida ---------- */
  const oferta = $('#oferta-modal');
  if (oferta) {
    $('[data-open-offer]')?.addEventListener('click', () => oferta.showModal());
    $('.oferta-cerrar', oferta).addEventListener('click', () => oferta.close());
    $('.oferta-cta', oferta).addEventListener('click', () => oferta.close());
    oferta.addEventListener('click', event => { if (event.target === oferta) oferta.close(); });
  }
})();

