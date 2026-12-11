const warning=document.getElementById('file-protocol-warning');
const openedFromFile=window.location.protocol==='file:';
if(warning)warning.hidden=!openedFromFile;
if(window.isSecureContext&&'serviceWorker' in navigator){
 import('./retire-legacy-service-worker.js').then(({retireLegacyPortalServiceWorkers})=>
  retireLegacyPortalServiceWorkers(navigator.serviceWorker,window.caches,new URL('./',window.location.href).href)
 ).catch(()=>{});
}
if(openedFromFile){
 const form=document.getElementById('login');
 form?.addEventListener('submit',event=>{
  event.preventDefault();
  const status=document.getElementById('status');
  if(status)status.textContent='No se puede iniciar sesión desde un archivo local. Abre el portal desde http://localhost:3000/portal/index.html después de iniciar el servidor Node.js.';
 });
}

