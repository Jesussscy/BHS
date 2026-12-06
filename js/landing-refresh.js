(() => {
  const container = document.querySelector('#social-photos');
  const status = document.querySelector('#social-photos-status');
  const media = window.BHS_MEDIA || { school: [], afternoon: [] };
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  const motionIsCalm = () => motionPreference.matches || document.documentElement.classList.contains('motion-paused');
  let selected = 'school';
  const accounts = {
    school: { url: 'https://www.instagram.com/beverlyhillsschool/', name: 'Beverly Hills School' },
    afternoon: { url: 'https://www.instagram.com/beverlyhillspreschool/', name: 'Beverly Hills Preschool' },
    turbaco: { url: 'https://www.instagram.com/beverlyhillsturbaco/', name: 'Beverly Hills Turbaco' },
  };
  function render() {
    container.replaceChildren();
    container.dataset.account = selected;
    const items = media[selected] ?? [];
    if (!items.length) {
      const profile = document.createElement('a');
      profile.className = 'social-profile-card';
      profile.href = accounts[selected].url;
      profile.target = '_blank';
      profile.rel = 'noopener noreferrer';
      const logo = document.createElement('img');
      logo.src = 'assets/logo-beverlyhills-180.png';
      logo.alt = '';
      logo.width = 44;
      logo.height = 44;
      const name = document.createElement('strong');
      name.textContent = accounts[selected].name;
      const action = document.createElement('span');
      action.textContent = 'Ver fotos en Instagram ↗';
      profile.append(logo, name, action);
      container.append(profile);
      return;
    }
    items.slice(0, 3).forEach((item, index) => {
      const card = document.createElement('a');
      card.className = 'social-photo social-photo-' + index;
      card.style.setProperty('--card-index', index);
      const sheet = document.createElement('div');
      sheet.className = 'social-sheet';
      card.href = item.url || accounts[selected].url;
      card.target = '_blank';
      card.rel = 'noopener noreferrer';
      const image = document.createElement('img');
      image.src = item.src || 'assets/placeholder/foto.svg';
      image.alt = item.alt || 'Fotografía institucional pendiente';
      image.loading = 'lazy';
      image.width = 480; image.height = 600;
      if(item.srcset){image.srcset=item.srcset;image.sizes='(max-width:600px) 42vw, 350px';}
      const caption = document.createElement('span');
      caption.textContent = item.caption || accounts[selected].name;
      const note = document.createElement('small');
      note.textContent = item.src ? accounts[selected].name : 'Fotografía pendiente · ' + accounts[selected].name;
      sheet.append(image, caption, note);
      card.append(sheet);
      container.append(card);
    });
  }
  document.querySelectorAll('[data-social]').forEach(button => {
    button.addEventListener('click', () => {
      selected = button.dataset.social;
      document.querySelectorAll('[data-social]').forEach(tab =>
        tab.setAttribute('aria-pressed', tab === button));
      render();
      const name = accounts[selected].name;
      status.textContent = (media[selected] ?? []).length
        ? `Se muestran las imágenes disponibles de ${name}.`
        : `No hay imágenes de ${name} en esta galería; su perfil de Instagram está disponible en el enlace.`;
    });
  });
  if (container) render();
  const animatedSections = document.querySelectorAll('.instagram-compact, .hero, .facilities');
  if (animatedSections.length) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry =>
      entry.target.classList.toggle('ambient-active', entry.isIntersecting)), { threshold: 0.05 });
    animatedSections.forEach(section => observer.observe(section));
  }

  const galleryPhotos = document.querySelectorAll('[data-gallery-reveal]');
  if (galleryPhotos.length) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        if (motionIsCalm()) { observer.unobserve(entry.target); return; }
        entry.target.animate(
          [{ opacity: .35, transform: 'translateY(12px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: 380, easing: 'ease-out' }
        );
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.15 });
    galleryPhotos.forEach(photo => observer.observe(photo));
  }

  const track = document.querySelector('#docentes');
  if (!track) return;

  const previous = document.querySelector('[data-teacher-prev]');
  const next = document.querySelector('[data-teacher-next]');
  const position = document.querySelector('.teachers-position');
  function layout() {
    const cards = [...track.children];
    const left = track.scrollLeft;
    const width = track.clientWidth;
    if (!cards.length || !width) return null;

    const origin = cards[0].offsetLeft;
    const max = Math.max(0, track.scrollWidth - width);
    const edges = cards.map(card => card.offsetLeft - origin);
    return { cards, left, width, max, edges };
  }

  function update() {
    const current = layout();
    if (!current) return;
    const { cards, left, width, max, edges } = current;
    const first = edges.findIndex((edge, index) => edge + cards[index].offsetWidth > left + 2);
    const last = edges.findIndex(edge => edge >= left + width - 2);
    const end = last < 0 ? cards.length : last;
    const visibleRange = end > first + 1 ? `${first + 1}–${end}` : `${first + 1}`;
    position.textContent = `Docentes ${visibleRange} de ${cards.length}`;
    previous.disabled = left <= 2;
    next.disabled = max - left <= 2;
  }

  function move(direction) {
    const current = layout();
    if (!current) return;
    const { left, max, edges } = current;
    const target = direction > 0
      ? edges.find(edge => edge > left + 2) ?? max
      : edges.findLast(edge => edge < left - 2) ?? 0;
    track.scrollTo({ left: Math.min(target, max), behavior: motionIsCalm() ? 'auto' : 'smooth' });
  }

  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  track.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      move(event.key === 'ArrowRight' ? 1 : -1);
    }
  });
  track.addEventListener('scroll', update, { passive: true });
  new ResizeObserver(update).observe(track);
  new MutationObserver(update).observe(track, { childList: true });
  update();
})();
