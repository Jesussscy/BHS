/* Arranque del login (antes script en línea). */
BHS.initLogin();
(function(){
  // Aviso cuando la sesión venció por inactividad o por tiempo máximo.
  if(/[?&]sesion=expirada\b/.test(location.search)){
    var box=document.getElementById('box');
    if(box){var n=document.createElement('div');n.className='note';n.setAttribute('role','status');n.textContent='Tu sesión se cerró por seguridad. Vuelve a ingresar.';box.append(n);}
    history.replaceState(null,'',location.pathname);
  }
  if('serviceWorker' in navigator&&window.isSecureContext)
    addEventListener('load',function(){navigator.serviceWorker.register('sw.js',{scope:'./'}).catch(function(){})});
})();
