const warning=document.getElementById('file-protocol-warning');
const openedFromFile=window.location.protocol==='file:';
if(warning)warning.hidden=!openedFromFile;
if(openedFromFile){
 const form=document.getElementById('login');
 form?.addEventListener('submit',event=>{
  event.preventDefault();
  const status=document.getElementById('status');
  if(status)status.textContent='No se puede iniciar sesión desde un archivo local. Abre el portal desde http://localhost:3000/portal/index.html después de iniciar el servidor Node.js.';
 });
}

if(window.location.protocol==='http:'||window.location.protocol==='https:'){
 const appModule=document.createElement('script');
 appModule.type='module';
 appModule.src='live.js';
 document.head.append(appModule);
}
