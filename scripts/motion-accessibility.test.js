import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);

test('las animaciones del sitio principal respetan la pausa y movimiento reducido', async () => {
  const [siteCss, plusCss, extraCss, main, plus, extra] = await Promise.all([
    readFile(new URL('css/site.css', root), 'utf8'),
    readFile(new URL('css/motion-plus.css', root), 'utf8'),
    readFile(new URL('css/motion-extra.css', root), 'utf8'),
    readFile(new URL('js/main.js', root), 'utf8'),
    readFile(new URL('js/motion-plus.js', root), 'utf8'),
    readFile(new URL('js/motion-extra.js', root), 'utf8'),
  ]);

  assert.match(siteCss, /\.motion-paused\s+\*,\s*\.motion-paused\s+\*::before,\s*\.motion-paused\s+\*::after\s*\{[^}]*animation:none!important[^}]*transition:none!important[^}]*scroll-behavior:auto!important/);
  assert.match(siteCss, /@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)\s*\{\s*\*,\*::before,\*::after\s*\{[^}]*animation:none!important[^}]*transition:none!important[^}]*scroll-behavior:auto!important/);
  assert.match(plusCss, /@media\s*\(prefers-reduced-motion:reduce\)\s*\{[\s\S]*?@view-transition\s*\{\s*navigation:none/);
  assert.match(extraCss, /@media\s*\(prefers-reduced-motion:no-preference\)\s*\{[\s\S]*?animation-timeline:view\(\)/);

  assert.match(plus, /const calm = \(\) => reduce\.matches \|\| doc\.classList\.contains\('motion-paused'\)/);
  assert.match(extra, /const calm = \(\) => reduce\.matches \|\| doc\.classList\.contains\('motion-paused'\)/);
  assert.match(extra, /const anim = \(el, kf, opt\) => \(!el \|\| calm\(\)\) \? null : el\.animate/);
  assert.ok(main.includes("reduceMotion.addEventListener('change', syncGalleryPause)"));
  assert.ok(main.includes("new MutationObserver(syncGalleryPause).observe(document.documentElement"));
});
