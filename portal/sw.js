/* Portal BHS · service worker
   - Caché básica para abrir sin conexión: solo archivos estáticos públicos del propio sitio
     (nunca respuestas de API ni datos personales), solo respuestas 200 del mismo origen.
   - Notificaciones: muestra avisos Web Push saneados y, al tocarlos, abre solo páginas del portal. */
const V='bhs-portal-v14';
const SHELL=['./','index.html','app.html','live.css','live-theme.css','portal.css','portal-ext.css','portal-fonts.css','portal-motion.css','portal-security.css','portal-notify.css','portal-security.js','portal.js','portal-ext-a.js','portal-ext-b.js','portal-ext-c.js','portal-ext-d.js','portal-ext-e.js','portal-ext-f.js','portal-ext-g.js','portal-ext-h.js','portal-ext-i.js','portal-ext-j.js','portal-ext-k.js','portal-ext-l.js','portal-ext-m.js','portal-ext-n.js','portal-ext-o.js','portal-ext-p.js','portal-ext-q.js','portal-ext-r.js','portal-ext-s.js','portal-notify.js','portal-motion.js','theme-init.js','boot-login.js','boot-app.js','manifest.webmanifest','../assets/logo-beverlyhills-180.png','icons/icon-192.png'];
const STATIC=/\.(?:html|css|js|png|webp|svg|woff2|webmanifest)$/i;
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL).catch(()=>{})).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==location.origin||u.search||!(STATIC.test(u.pathname)||r.mode==='navigate'))return;
 e.respondWith(fetch(r).then(res=>{
  if(res.ok&&res.type==='basic'&&!/no-store/.test(res.headers.get('Cache-Control')||'')){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}
  return res
 }).catch(()=>caches.match(r).then(m=>m||(r.mode==='navigate'?caches.match('index.html'):Response.error()))));
});

/* ---------- Notificaciones ---------- */
const SCOPE=new URL(self.registration.scope);
const clean=(v,n)=>String(v==null?'':v).replace(/[\u0000-\u001F\u007F<>‪-‮⁦-⁩]/g,'').trim().slice(0,n);
// Solo se abren páginas del propio portal (nada de enlaces externos dentro de un aviso).
const safeUrl=u=>{try{const x=new URL(u||'app.html',SCOPE);return x.origin===SCOPE.origin&&x.pathname.startsWith(SCOPE.pathname)?x.href:new URL('app.html',SCOPE).href}catch(_){return new URL('app.html',SCOPE).href}};
self.addEventListener('push',e=>{
 let d={};try{d=e.data?e.data.json():{}}catch(_){d={titulo:'Portal BHS'}}
 const title=clean(d.titulo||d.title,60)||'Portal BHS';
 // Por defecto el aviso no muestra detalles en la pantalla bloqueada; el servidor solo manda detalles si la persona lo permitió.
 const body=d.privado===false?clean(d.cuerpo||d.body,140):'Tienes un aviso nuevo. Abre el portal para verlo.';
 const badge=Number.isInteger(d.insignia)&&d.insignia>=0&&d.insignia<1000?d.insignia:undefined;
 e.waitUntil(Promise.all([
  self.registration.showNotification(title,{body,tag:clean(d.tag,40)||'bhs-aviso',icon:'icons/icon-192.png',badge:'icons/icon-192.png',lang:'es-CO',data:{url:safeUrl(d.url)}}),
  self.navigator&&self.navigator.setAppBadge?self.navigator.setAppBadge(badge).catch(()=>{}):null
 ]));
});
self.addEventListener('notificationclick',e=>{
 e.notification.close();
 const url=safeUrl(e.notification.data&&e.notification.data.url);
 e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{
  const w=list.find(c=>c.url.startsWith(SCOPE.href));
  if(w){return w.focus().then(f=>f&&f.navigate?f.navigate(url).catch(()=>f):f)}
  return clients.openWindow(url);
 }));
});
self.addEventListener('pushsubscriptionchange',e=>{
 // El servidor de avisos debe recibir la suscripción nueva; los clientes abiertos se encargan de reenviarla.
 e.waitUntil(clients.matchAll({type:'window'}).then(list=>list.forEach(c=>c.postMessage({tipo:'suscripcion-cambiada'}))));
});
