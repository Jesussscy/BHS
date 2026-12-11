// Shared state for the accessible pause/resume animation control.
export function bindMotionControl({ root, control, preference, readPreference, writePreference }) {
  let paused = readPreference() === 'paused';

  function sync() {
    const forced = preference.matches;
    const active = forced || paused;
    root.classList.toggle('motion-paused', active);
    control.disabled = forced;
    // Keep the toggle's accessible name stable; aria-pressed announces its state.
    control.setAttribute('aria-label', 'Animaciones del portal');
    control.setAttribute('aria-pressed', String(active));
    control.textContent = forced
      ? 'Movimiento reducido por el dispositivo'
      : paused ? 'Reanudar animaciones' : 'Pausar animaciones';
  }

  function toggle() {
    if (preference.matches) return;
    paused = !paused;
    writePreference(paused ? 'paused' : 'running');
    sync();
  }

  control.addEventListener('click', toggle);
  preference.addEventListener('change', sync);
  sync();
  return { sync, toggle };
}
