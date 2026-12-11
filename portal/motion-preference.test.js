import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { bindMotionControl } from './motion-preference.js';

function fixture(stored = null, reduced = false) {
  const attrs = new Map();
  const controlEvents = new Map();
  const preferenceEvents = new Map();
  const classes = new Set();
  const writes = [];
  const root = { classList: { toggle(name, force) { force ? classes.add(name) : classes.delete(name); } } };
  const control = {
    disabled: false,
    textContent: '',
    setAttribute(name, value) { attrs.set(name, value); },
    addEventListener(name, callback) { controlEvents.set(name, callback); },
  };
  const preference = {
    matches: reduced,
    addEventListener(name, callback) { preferenceEvents.set(name, callback); },
  };
  bindMotionControl({ root, control, preference, readPreference: () => stored, writePreference: value => writes.push(value) });
  return { attrs, classes, control, controlEvents, preference, preferenceEvents, writes };
}

test('el nombre accesible permanece y aria-pressed anuncia pausa/reanudación', () => {
  const state = fixture();
  assert.equal(state.attrs.get('aria-label'), 'Animaciones del portal');
  assert.equal(state.attrs.get('aria-pressed'), 'false');
  assert.equal(state.control.textContent, 'Pausar animaciones');

  state.controlEvents.get('click')();
  assert.equal(state.attrs.get('aria-label'), 'Animaciones del portal');
  assert.equal(state.attrs.get('aria-pressed'), 'true');
  assert.equal(state.control.textContent, 'Reanudar animaciones');
  assert.deepEqual(state.writes, ['paused']);

  state.controlEvents.get('click')();
  assert.equal(state.attrs.get('aria-pressed'), 'false');
  assert.deepEqual(state.writes, ['paused', 'running']);
});

test('la preferencia del dispositivo fuerza y desactiva el control sin perder la preferencia guardada', () => {
  const state = fixture('paused');
  assert.equal(state.attrs.get('aria-pressed'), 'true');
  assert.equal(state.control.textContent, 'Reanudar animaciones');

  state.preference.matches = true;
  state.preferenceEvents.get('change')();
  assert.equal(state.control.disabled, true);
  assert.equal(state.attrs.get('aria-pressed'), 'true');
  assert.equal(state.control.textContent, 'Movimiento reducido por el dispositivo');
  assert.ok(state.classes.has('motion-paused'));
  state.controlEvents.get('click')();
  assert.deepEqual(state.writes, []);

  state.preference.matches = false;
  state.preferenceEvents.get('change')();
  assert.equal(state.control.disabled, false);
  assert.equal(state.attrs.get('aria-pressed'), 'true');
  assert.equal(state.control.textContent, 'Reanudar animaciones');
});

test('CSS y Web Animations respetan movimiento reducido y pausa manual', async () => {
  const [css, script] = await Promise.all([
    readFile(new URL('./live.css', import.meta.url), 'utf8'),
    readFile(new URL('./live.js', import.meta.url), 'utf8'),
  ]);
  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{\s*\*,\*::before,\*::after\{[^}]*animation-duration:\s*\.01ms!important[^}]*transition-duration:\s*\.01ms!important/);

  const paused = css.match(/html\.motion-paused[^{}]*\{([^}]*)\}/);
  assert.ok(paused, 'La pausa manual debe alcanzar todos los elementos.');
  assert.match(paused[1], /animation:none!important/);
  assert.match(paused[1], /transition:none!important/);
  assert.match(script, /const calm=\(\)=>preference\.matches\|\|root\.classList\.contains\('motion-paused'\)/);
  assert.match(script, /function stop\(\)\{if\(calm\(\)\)for\(const animation of running\)animation\.cancel\(\);\}/);
  assert.match(script, /preference\.addEventListener\('change',stop\)/);
  assert.match(script, /new MutationObserver\(stop\)\.observe\(root,/);
});
