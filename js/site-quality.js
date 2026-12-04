(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const control = document.createElement('button');
  control.type = 'button';
  control.className = 'motion-control';
  let paused = reduced.matches;
  try { paused ||= localStorage.getItem('bhs-motion') === 'paused'; } catch {}
  function applyMotion() {
    document.documentElement.classList.toggle('motion-paused', paused || reduced.matches);
    control.setAttribute('aria-pressed', String(paused || reduced.matches));
    control.textContent = paused || reduced.matches ? 'Animaciones pausadas' : 'Pausar animaciones';
    control.disabled = reduced.matches;
    if (paused || reduced.matches) {
      document.getAnimations().forEach(animation => {
        if (animation.effect?.getTiming().iterations !== Infinity) animation.finish();
      });
    }
  }
  control.addEventListener('click', () => {
    paused = !paused;
    try { localStorage.setItem('bhs-motion', paused ? 'paused' : 'running'); } catch {}
    applyMotion();
  });
  document.querySelector('.legal')?.append(control);
  reduced.addEventListener('change', applyMotion);
  applyMotion();

  // Visibility tracking pauses each section independently and keeps the reading order.
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => entry.target.classList.toggle('section-in-view', entry.isIntersecting));
  }, {threshold:0});
  document.querySelectorAll('section,.cinta-wrap').forEach(section => sectionObserver.observe(section));
  document.addEventListener('visibilitychange', () =>
    document.documentElement.classList.toggle('page-inactive', document.hidden));

  const links = [...document.querySelectorAll('.menu a[href^="#"]')];
  const sections = [...new Set(links.map(link => document.querySelector(link.getAttribute('href'))).filter(Boolean))];
  function highlight() {
    const current = sections.filter(section => section.getBoundingClientRect().top < 160).at(-1);
    links.forEach(link => {
      if (current && link.hash === '#' + current.id) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  let frame;
  addEventListener('scroll', () => {
    if(frame) return;
    frame = requestAnimationFrame(() => {highlight();frame=0;});
  }, {passive:true});
  highlight();

  // Keep the rest of the page out of keyboard/screen-reader navigation while the menu is open.
  const drawer = document.querySelector('#cajon');
  const background = [...document.body.children].filter(el =>
    el !== drawer && !['SCRIPT','STYLE'].includes(el.tagName));
  const initialInert = new Map(background.map(el => [el,el.inert]));
  new MutationObserver(() => {
    const open = drawer.classList.contains('open');
    background.forEach(el => {
      if (el.contains(document.querySelector('#abrir'))) return;
      el.inert = open || initialInert.get(el);
    });
  }).observe(drawer,{attributes:true,attributeFilter:['class']});

  document.querySelectorAll('img').forEach(image => {
    image.decoding = 'async';
    if (!image.hasAttribute('width')) image.setAttribute('width', '480');
    if (!image.hasAttribute('height')) image.setAttribute('height', '600');
  });

})();
new IntersectionObserver(entries => {
  document.documentElement.classList.toggle('footer-in-view', entries[0].isIntersecting);
}, {threshold:0}).observe(document.querySelector('.pie'));
