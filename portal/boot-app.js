/* Arranque de la aplicación (antes script en línea). */
BHS.initApp(document.getElementById('app'));
// El service worker también se registra aquí: así funciona al abrir el portal desde el ícono de inicio.
if ('serviceWorker' in navigator && window.isSecureContext) {
  addEventListener('load', function () { navigator.serviceWorker.register('sw.js', { scope: './' }).catch(function () {}); });
}
