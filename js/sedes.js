(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const directory = document.querySelector('.sedes-section');
  const status = document.querySelector('.sedes-copy-status');

  directory?.addEventListener('click', async event => {
    const button = event.target.closest('[data-copy-phone]');
    if (!button) return;
    const number = button.previousElementSibling;
    const text = number.textContent.trim();

    try {
      await navigator.clipboard.writeText(text);
      status.textContent = 'Teléfono copiado: ' + text;
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(number);
      selection.removeAllRanges();
      selection.addRange(range);
      const copied = document.execCommand('copy');
      if (copied) selection.removeAllRanges();
      status.textContent = copied ? 'Teléfono copiado: ' + text : 'Teléfono seleccionado. Usa la opción Copiar.';
    }
  });

  const whatsappButton = document.querySelector('button.school-whatsapp');
  const whatsappDirectory = document.querySelector('#whatsapp-directory');
  whatsappButton?.addEventListener('click', () => whatsappDirectory.showModal());

  /* ---------- Contadores de cifras ---------- */
  const nums = [...document.querySelectorAll('[data-count]')];
  if (nums.length) {
    const run = el => {
      const end = +el.dataset.count; if (reduce) { el.textContent = end; return; }
      const t0 = performance.now(), dur = 1400;
      const tick = t => { const p = Math.min(1, (t - t0) / dur); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { run(en.target); io.unobserve(en.target); } }), { threshold: .6 });
    nums.forEach(n => io.observe(n));
  }
})();
