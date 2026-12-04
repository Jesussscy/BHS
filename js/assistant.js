(() => {
  'use strict';
  const config=window.BHS_ASSISTANT;
  if(!config)return;
  const host=document.createElement('div');host.className='da-widget';
  host.innerHTML=`<button class="da-launch" aria-expanded="false" aria-controls="da-panel"><img src="assets/logo-beverlyhills.png" alt=""><span>¿Te orientamos?<small>Asistente Beverly Hills School</small></span></button><section role="dialog" id="da-panel" class="da-panel" aria-label="Asistente virtual de Beverly Hills School" hidden><header><img src="assets/logo-beverlyhills.png" alt=""><div><b>Tu guía Beverly Hills School</b><small>Asistente virtual · información local</small></div></header><div class="da-feed" role="log" aria-live="polite" aria-relevant="additions"></div><footer><button class="da-reset">Volver a los temas</button><span>Respuestas locales, sin guardar tu conversación</span></footer></section>`;
  document.body.append(host);
  const panel=host.querySelector('.da-panel'),launch=host.querySelector('.da-launch'),feed=host.querySelector('.da-feed');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let responseTimer;
  let scrollFrame;
  let panelAnimation;
  function scrollConversation() {
    cancelAnimationFrame(scrollFrame);
    scrollFrame = requestAnimationFrame(() => {
      feed.scrollTo({ top: feed.scrollHeight, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
    });
  }
  function cancelResponse() {
    clearTimeout(responseTimer);
    feed.querySelector('.da-typing')?.remove();
    feed.querySelectorAll('.da-options button').forEach(b => b.disabled = false);
    feed.removeAttribute('aria-busy');
  }
  function button(text,fn){const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=fn;return b;}
  function link(box,text,href){const a=document.createElement('a');a.textContent=text;a.href=href;if(/^https?:/.test(href)){a.target='_blank';a.rel='noopener noreferrer';}a.onclick=()=>{if(href.startsWith('#'))close();};box.append(a);}
  function message(text,user=false){const p=document.createElement('div');p.className=user?'da-message da-user':'da-message';p.textContent=text;feed.append(p);while(feed.children.length>30)feed.firstElementChild.remove();scrollConversation();return p;}
  function topics(){const box=document.createElement('div');box.className='da-options';box.setAttribute('aria-label','Preguntas frecuentes');config.topics.forEach(t=>box.append(button(t.label,()=>reply(t))));feed.append(box);}
  function contact(box,topic){const number=config.whatsapp.replace(/\D/g,'');if(number.length>=10&&number.length<=15){const url=new URL('https://wa.me/'+number);url.searchParams.set('text',topic?.message||'Hola, tengo una consulta sobre Beverly Hills School.');link(box,'Preguntar por WhatsApp',url.href);const note=document.createElement('small');note.textContent='Revisa el mensaje en WhatsApp antes de enviarlo.';box.append(note);}else{link(box,'Contactar al colegio','#contacto');link(box,'Llamar al colegio','tel:+573008642309');}}
  function reply(topic) {
    cancelResponse();
    message(topic.label, true);
    feed.querySelectorAll('.da-options button').forEach(button => button.disabled = true);
    const typing = document.createElement('div');
    typing.className = 'da-typing';
    typing.setAttribute('role', 'status');
    typing.setAttribute('aria-label', 'Preparando respuesta');
    typing.innerHTML = '<i></i><i></i><i></i>';
    feed.append(typing);
    feed.setAttribute('aria-busy', 'true');
    scrollConversation();
    responseTimer = setTimeout(() => {
      typing.remove();
      message(topic.answer);
      const box = document.createElement('div');
      box.className = 'da-actions';
      if (topic.action) link(box, topic.action, topic.portal ? config.portal : topic.href);
      if (topic.portal) 
      if (topic.social) {
        link(box, '@beverlyhillsschool', 'https://www.instagram.com/beverlyhillsschool/');
        link(box, '@beverlyhillspreschool', 'https://www.instagram.com/beverlyhillspreschool/');
        link(box, 'Facebook', 'https://www.facebook.com/beverlyhillschool/');
      }
      contact(box, topic);
      feed.append(box);
      feed.removeAttribute('aria-busy');
      feed.querySelectorAll('.da-options button').forEach(button => button.disabled = false);
      scrollConversation();
    }, reducedMotion.matches ? 0 : 460);
  }
  function start(){cancelResponse();feed.replaceChildren();message('Hola, soy tu guía virtual de Beverly Hills School. Te ayudo a explorar el colegio, las matrículas 2027 y los canales para familias. Elige una de las preguntas para empezar.');topics();}
  function close() {
    panelAnimation?.cancel();
    launch.setAttribute('aria-expanded', 'false');
    panel.inert = true;
    launch.focus({ preventScroll: true });
    if (reducedMotion.matches) { panel.hidden = true; return; }
    panelAnimation = panel.animate([
      { opacity: 1, transform: 'translateY(0) scale(1)' },
      { opacity: 0, transform: 'translateY(14px) scale(.97)' }
    ], { duration: 180, easing: 'ease-in', fill: 'forwards' });
    panelAnimation.onfinish = () => { panel.hidden = true; };
  }

  launch.onclick = () => {
    document.querySelectorAll('dialog[open]').forEach(dialog => dialog.close());
    window.bhsChatOpened = true;
    if (launch.getAttribute('aria-expanded') === 'true') { close(); return; }
    panelAnimation?.cancel();
    panel.hidden = false;
    panel.inert = false;
    launch.setAttribute('aria-expanded', 'true');
    if (!reducedMotion.matches) {
      panelAnimation = panel.animate([
        { opacity: 0, transform: 'translateY(20px) scale(.96)' },
        { opacity: 1, transform: 'translateY(0) scale(1)' }
      ], { duration: 320, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' });
    }
    feed.querySelector('button')?.focus({ preventScroll: true });
  };
  host.querySelector('.da-reset').onclick=()=>{start();feed.querySelector('button')?.focus();};
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&launch.getAttribute('aria-expanded')==='true'){e.preventDefault();close();}});

  start();
})();

