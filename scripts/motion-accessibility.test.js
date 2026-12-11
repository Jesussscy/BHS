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
  assert.doesNotMatch(extraCss, /mx-halo|\.opc\[aria-selected=["']true["']\].*animation:[^;}]*infinite/);
  assert.match(siteCss, /#niveles\s+\.opc\[aria-selected=true\]\s+\.circ\{box-shadow:/);
  assert.doesNotMatch(siteCss, /wa-ring|school-whatsapp::before\{[^}]*animation:/);
  assert.match(siteCss, /\.school-whatsapp:hover\{transform:translateY\(-4px\)/);

  assert.match(plus, /const calm = \(\) => reduce\.matches \|\| doc\.classList\.contains\('motion-paused'\)/);
  assert.match(extra, /const calm = \(\) => reduce\.matches \|\| doc\.classList\.contains\('motion-paused'\)/);
  assert.match(extra, /const anim = \(el, kf, opt\) => \{[\s\S]*?if \(!el \|\| calm\(\)\) return null;[\s\S]*?el\.animate\(kf/);
  assert.match(extra, /const tidy = \(\) => \{[\s\S]*?if \(!calm\(\)\) return;[\s\S]*?document\.getAnimations\(\)\.forEach\(animation => \{[\s\S]*?animation\.finish\(\)/);
  assert.match(extra, /reduce\.addEventListener\?\.\('change', tidy\)/);
  assert.match(extra, /new MutationObserver\(tidy\)\.observe\(doc, \{ attributes: true, attributeFilter: \['class'\] \}\)/);
  assert.match(extra, /const visibilityPaused = new Set\(\)/);
  assert.match(extra, /const pauseForVisibility = \(\) => \{[\s\S]*?animation\.pause\(\);\s*visibilityPaused\.add\(animation\)/);
  assert.match(extra, /const resumeForVisibility = \(\) => \{[\s\S]*?animation\.play\(\);[\s\S]*?visibilityPaused\.clear\(\)/);
  assert.match(extra, /document\.addEventListener\('visibilitychange',[\s\S]*?if \(document\.hidden\) pauseForVisibility\(\);\s*else resumeForVisibility\(\)/);
  assert.match(extra, /const a = anim\(det,/);
  assert.doesNotMatch(extra, /\b(?:det|s)\.animate\(/, 'la capa extendida centraliza Web Animations API en el wrapper con la guarda de movimiento');
  assert.match(extra, /if \(calm\(\)\) \{ det\.open = !det\.open; return; \}/);
  assert.doesNotMatch(extra, /setInterval|mx-wave/);
  assert.ok(main.includes("reduceMotion.addEventListener('change', syncGalleryPause)"));
  assert.ok(main.includes("new MutationObserver(syncGalleryPause).observe(document.documentElement"));
});
