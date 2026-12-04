/* =====================================================================
   Beverly Hills School · site-security.js
   Protección del sitio público (complementa las cabeceras de vercel.json).
   Se carga en el <head>, antes que los demás scripts.
   ===================================================================== */
(function () {
  'use strict';
  var W = window, D = document;

  // 1. Siempre por HTTPS (salvo pruebas locales).
  if (location.protocol === 'http:' && !/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) {
    location.replace('https://' + location.host + location.pathname + location.search + location.hash);
    return;
  }

  // 2. Anti-clickjacking de respaldo: el sitio no debe mostrarse dentro de marcos ajenos.
  if (W.top !== W.self) {
    D.documentElement.style.display = 'none';
    try { W.top.location.replace(W.self.location.href); } catch (_) { /* marco de otro origen */ }
  }

  // 3. Si otra página abrió esta, se corta el vínculo (evita "tabnabbing").
  try { if (W.opener && W.opener !== W) W.opener = null; } catch (_) { /* nada */ }

  // 4. Sanitizador de HTML: todo innerHTML / outerHTML / insertAdjacentHTML pasa por él.
  var BAD = /^(SCRIPT|IFRAME|FRAME|FRAMESET|OBJECT|EMBED|APPLET|BASE|META|LINK|NOSCRIPT|PORTAL|STYLE|FOREIGNOBJECT)$/i;
  var URL_ATTR = /^(href|src|action|formaction|xlink:href|poster|background|data|cite|srcset)$/i;
  var SAFE_URL = /^(?:(?:https?|mailto|tel):|blob:|#|\/|\.{0,2}\/|[^:]*$)/i;
  var desc = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
  var outer = Object.getOwnPropertyDescriptor(Element.prototype, 'outerHTML');
  var parser = new DOMParser();
  var inside = 0;
  function sanitize(html) {
    var s = String(html == null ? '' : html);
    if (s.indexOf('<') === -1 && s.indexOf('&') === -1) return s;
    inside++;
    try {
      var pre = s.replace(/<[^>]*>/g, function (tag) { return tag.replace(/([\s/"'])on([a-z]+\s*=)/gi, '$1data-x-on$2'); });
      var tpl = parser.parseFromString('<template>' + pre + '</template>', 'text/html').querySelector('template');
      var walker = tpl.ownerDocument.createTreeWalker(tpl.content, NodeFilter.SHOW_ELEMENT), drop = [], n;
      while ((n = walker.nextNode())) {
        if (BAD.test(n.nodeName)) { drop.push(n); continue; }
        for (var i = n.attributes.length - 1; i >= 0; i--) {
          var a = n.attributes[i], name = a.name.toLowerCase(), v = a.value.replace(/[\u0000- ]/g, '');
          if (name.indexOf('on') === 0 || name.indexOf('data-x-on') === 0 || name === 'srcdoc' || name === 'formaction') n.removeAttribute(a.name);
          else if (URL_ATTR.test(name) && !SAFE_URL.test(v)) n.removeAttribute(a.name);
        }
        if (n.nodeName === 'A' && n.getAttribute('target') === '_blank') n.setAttribute('rel', 'noopener noreferrer');
      }
      drop.forEach(function (x) { x.remove(); });
      return desc.get.call(tpl);
    } finally { inside--; }
  }
  Object.defineProperty(Element.prototype, 'innerHTML', { configurable: true, enumerable: desc.enumerable, get: desc.get, set: function (v) { desc.set.call(this, inside ? v : sanitize(v)); } });
  if (outer) Object.defineProperty(Element.prototype, 'outerHTML', { configurable: true, enumerable: outer.enumerable, get: outer.get, set: function (v) { outer.set.call(this, sanitize(v)); } });
  var iah = Element.prototype.insertAdjacentHTML;
  Element.prototype.insertAdjacentHTML = function (p, h) { return iah.call(this, p, sanitize(h)); };

  // 5. Trusted Types (Chrome/Edge): la CSP exige pasar por esta política.
  if (W.trustedTypes && W.trustedTypes.createPolicy) {
    try {
      W.trustedTypes.createPolicy('default', {
        createHTML: function (s) { return inside ? s : sanitize(s); },
        createScriptURL: function (s) { var u = new URL(s, location.href); if (u.origin !== location.origin) throw new TypeError('URL de script no permitida'); return u.href; },
        createScript: function () { throw new TypeError('Código dinámico no permitido'); }
      });
    } catch (_) { /* ya existe */ }
  }

  // 6. window.open solo abre http(s) y sin acceso de vuelta a esta página.
  var wopen = W.open;
  W.open = function (url, target, features) {
    var u = new URL(url || '', location.href);
    if (!/^https?:$/.test(u.protocol)) return null;
    return wopen.call(W, u.href, target || '_blank', ((features || '') + ',noopener,noreferrer').replace(/^,/, ''));
  };

  // 7. Enlaces seguros: nunca javascript:/data:, y las pestañas nuevas no pueden controlar esta página.
  D.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var href = (a.getAttribute('href') || '').replace(/[\u0000- ]/g, '');
    if (/^(javascript|vbscript|data):/i.test(href)) { e.preventDefault(); return; }
    if (a.target === '_blank') a.rel = 'noopener noreferrer';
  }, true);

  // 8. Formularios: no se envía nada a otros sitios.
  D.addEventListener('submit', function (e) {
    var f = e.target;
    if (f.method === 'dialog') return;
    try { if (new URL(f.action, location.href).origin !== location.origin) e.preventDefault(); } catch (_) { e.preventDefault(); }
  }, true);

  // 9. Correo armado en el navegador: los robots que recolectan correos no lo encuentran en el HTML.
  D.addEventListener('DOMContentLoaded', function () {
    D.querySelectorAll('[data-mail][data-domain]').forEach(function (a) {
      var m = a.getAttribute('data-mail') + '@' + a.getAttribute('data-domain');
      if (!/^[a-z0-9._-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(m)) return;
      a.href = 'mailto:' + m;
      a.textContent = m;
    });
  });
})();
