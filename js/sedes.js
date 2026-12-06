(() => {
  'use strict';
  const directory = document.querySelector('.sedes-section');
  const status = document.querySelector('.sedes-copy-status');
  const overviewLinks = [...(directory?.querySelectorAll('.sede-overview-links a[href^="#sede-"]') || [])];
  const syncCurrentCampus = () => {
    const current = window.location.hash;
    overviewLinks.forEach(link => {
      if (current && link.hash === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };
  syncCurrentCampus();
  window.addEventListener('hashchange', syncCurrentCampus);
  let statusTimer;
  const announceCopyStatus = message => {
    if (!status) return;
    window.clearTimeout(statusTimer);
    status.textContent = message;
    statusTimer = window.setTimeout(() => { status.textContent = ''; }, 4500);
  };
  const reportCopied = (button, text) => {
    announceCopyStatus('Teléfono copiado: ' + text);
    button.dispatchEvent(new CustomEvent('phonecopied', { bubbles: true }));
  };

  directory?.addEventListener('click', async event => {
    const button = event.target.closest('[data-copy-phone]');
    if (!button) return;
    const number = button.previousElementSibling;
    const text = number.textContent.trim();

    try {
      await navigator.clipboard.writeText(text);
      reportCopied(button, text);
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(number);
      selection.removeAllRanges();
      selection.addRange(range);
      const copied = document.execCommand('copy');
      if (copied) selection.removeAllRanges();
      if (copied) reportCopied(button, text);
      else announceCopyStatus('Teléfono seleccionado. Usa la opción Copiar.');
    }
  });
  directory?.classList.add('sede-copy-ready');

  const whatsappButton = document.querySelector('button.school-whatsapp');
  const whatsappDirectory = document.querySelector('#whatsapp-directory');
  const whatsappLinks = [...(whatsappDirectory?.querySelectorAll('a[href^="https://wa.me/"]') || [])]
    .map(link => ({ link, href: link.href }));
  function openWhatsAppDirectory(message = '') {
    const cleanMessage = typeof message === 'string'
      ? message.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, 300)
      : '';
    whatsappLinks.forEach(({ link, href }) => {
      link.href = href;
      if (!cleanMessage) return;
      const url = new URL(href);
      const campus = link.querySelector('strong')?.textContent.trim();
      url.searchParams.set('text', `${cleanMessage}${campus ? ` Consulta para ${campus}.` : ''}`);
      link.href = url.href;
    });
    if (whatsappDirectory && !whatsappDirectory.open) whatsappDirectory.showModal();
  }
  whatsappButton?.addEventListener('click', () => openWhatsAppDirectory());
  document.addEventListener('bhs:open-whatsapp-directory', event => openWhatsAppDirectory(event.detail));


})();
