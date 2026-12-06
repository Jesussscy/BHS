(() => {
  'use strict';
  const config=window.BHS_ASSISTANT;
  if(!config)return;
  const host=document.createElement('div');host.className='da-widget';
  host.innerHTML=`<button class="da-launch" aria-expanded="false" aria-controls="da-panel"><img src="assets/logo-beverlyhills-180.png" alt=""><span>¿Te orientamos?<small>Asistente Beverly Hills School</small></span></button><section role="dialog" id="da-panel" class="da-panel" aria-label="Asistente virtual de Beverly Hills School" hidden><header><img src="assets/logo-beverlyhills-180.png" alt=""><div><b>Tu guía Beverly Hills School</b><small>Asistente virtual · información local</small></div><button class="da-close" type="button" aria-label="Cerrar asistente">×</button></header><div class="da-feed" role="log" aria-live="polite" aria-relevant="additions"></div><footer><button class="da-reset">Volver a los temas</button><span>Respuestas locales, sin guardar tu conversación</span></footer></section>`;
  document.body.append(host);
  const panel=host.querySelector('.da-panel'),launch=host.querySelector('.da-launch'),feed=host.querySelector('.da-feed');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const motionIsCalm = () => reducedMotion.matches || document.documentElement.classList.contains('motion-paused');
  let responseTimer;
  let scrollFrame;
  let panelAnimation;
  function scrollConversation() {
    cancelAnimationFrame(scrollFrame);
    scrollFrame = requestAnimationFrame(() => {
      feed.scrollTo({ top: feed.scrollHeight, behavior: motionIsCalm() ? 'auto' : 'smooth' });
    });
  }
  function cancelResponse() {
    clearTimeout(responseTimer);
    feed.querySelector('.da-typing')?.remove();
    feed.querySelectorAll('.da-options button').forEach(b => b.disabled = false);
    feed.removeAttribute('aria-busy');
  }
  function button(text,fn){const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=fn;return b;}
  function focusHashTarget(href){
    const target=document.getElementById(decodeURIComponent(href.slice(1)));
    if(!target)return null;
    if(!target.hasAttribute('tabindex'))target.setAttribute('tabindex','-1');
    return target;
  }
  function closeToHash(href){
    const target=focusHashTarget(href);
    requestAnimationFrame(()=>{
      close();
      target?.focus({preventScroll:true});
    });
  }
  function link(box,text,href){const a=document.createElement('a');a.textContent=text;a.href=href;if(/^https?:/.test(href)){a.target='_blank';a.rel='noopener noreferrer';}a.addEventListener('click',()=>{if(href.startsWith('#'))closeToHash(href);});box.append(a);}
  function message(text,user=false){const p=document.createElement('div');p.className=user?'da-message da-user':'da-message';p.textContent=text;feed.append(p);while(feed.children.length>30)feed.firstElementChild.remove();scrollConversation();return p;}
  function topics(){const box=document.createElement('div');box.className='da-options';box.setAttribute('aria-label','Preguntas frecuentes');config.topics.forEach(t=>box.append(button(t.label,()=>reply(t))));feed.append(box);}
  function contact(box,topic){
    const action=document.createElement('a');
    action.textContent='Elegir sede para escribir por WhatsApp';
    action.href='#experiencias';
    action.addEventListener('click',event=>{
      const directoryButton=document.querySelector('button.school-whatsapp');
      const directory=document.querySelector('#whatsapp-directory');
      if(!directoryButton||!directory){closeToHash(action.href);return;}
      event.preventDefault();
      close();
      directoryButton.focus({preventScroll:true});
      document.dispatchEvent(new CustomEvent('bhs:open-whatsapp-directory',{detail:topic.contactMessage||'Hola, quisiera consultar información de Beverly Hills School.'}));
    });
    const note=document.createElement('small');
    note.textContent='Elige una sede y revisa el mensaje antes de enviarlo.';
    box.append(action,note);
  }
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
      if (topic.social) {
        link(box, '@beverlyhillsschool', 'https://www.instagram.com/beverlyhillsschool/');
        link(box, '@beverlyhillspreschool', 'https://www.instagram.com/beverlyhillspreschool/');
        link(box, 'Facebook', 'https://www.facebook.com/beverlyhillschool/');
      }
      if (!topic.portal && topic.id !== 'contacto') contact(box,topic);
      feed.append(box);
      feed.removeAttribute('aria-busy');
      feed.querySelectorAll('.da-options button').forEach(button => button.disabled = false);
      scrollConversation();
    }, motionIsCalm() ? 0 : 460);
  }
  function start(){cancelResponse();feed.replaceChildren();message('Hola, soy tu guía virtual de Beverly Hills School. Te ayudo a explorar el colegio, las matrículas 2027 y los canales para familias. Elige una de las preguntas para empezar.');topics();}
  function close() {
    panelAnimation?.cancel();
    launch.setAttribute('aria-expanded', 'false');
    panel.inert = true;
    launch.focus({ preventScroll: true });
    if (motionIsCalm()) { panel.hidden = true; return; }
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
    if (!motionIsCalm()) {
      panelAnimation = panel.animate([
        { opacity: 0, transform: 'translateY(20px) scale(.96)' },
        { opacity: 1, transform: 'translateY(0) scale(1)' }
      ], { duration: 320, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' });
    }
    feed.querySelector('button')?.focus({ preventScroll: true });
  };
  host.querySelector('.da-close').onclick=close;
  host.querySelector('.da-reset').onclick=()=>{start();feed.querySelector('button')?.focus();};
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&launch.getAttribute('aria-expanded')==='true'){e.preventDefault();close();}});

  start();
})();

