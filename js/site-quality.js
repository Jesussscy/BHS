(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const control = document.createElement('button');
  control.type = 'button';
  control.className = 'motion-control';
  let paused = false;
  try { paused = localStorage.getItem('bhs-motion') === 'paused'; } catch {}
  function applyMotion() {
    const active = paused || reduced.matches;
    document.documentElement.classList.toggle('motion-paused', active);
    control.setAttribute('aria-pressed', String(active));
    control.textContent = reduced.matches ? 'Movimiento reducido por el dispositivo' : paused ? 'Animaciones pausadas' : 'Pausar animaciones';
    control.disabled = reduced.matches;
    if (active) {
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

  document.querySelectorAll('img').forEach(image => {
    image.decoding = 'async';
  });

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

})();
new IntersectionObserver(entries => {
  document.documentElement.classList.toggle('footer-in-view', entries[0].isIntersecting);
}, {threshold:0}).observe(document.querySelector('.pie'));
