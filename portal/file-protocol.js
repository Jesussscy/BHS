const warning=document.getElementById('file-protocol-warning');
if(window.location.protocol==='file:'){
 if(warning)warning.hidden=false;
 const form=document.getElementById('login');
 form?.addEventListener('submit',event=>{
  event.preventDefault();
  const status=document.getElementById('status');
  if(status)status.textContent='No se puede iniciar sesión desde un archivo local. Abre el portal desde http://localhost:3000/portal/index.html después de iniciar el servidor Node.js.';
 });
}
