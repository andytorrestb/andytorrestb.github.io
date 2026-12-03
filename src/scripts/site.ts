import { readOrbitPaused, writeOrbitPaused } from '../lib/orbit-pause';
import { initOrbits } from './orbit';
import { initFavicon } from './favicon';

// Reading localStorage itself can throw when storage is blocked; the pause then works for this page only.
const storage = (() => { try { return window.localStorage; } catch { return null; } })();
let orbitPaused = readOrbitPaused(storage);
const orbits = initOrbits({ paused: orbitPaused });
const favicon = initFavicon({ paused: orbitPaused });
const pauseButtons = document.querySelectorAll<HTMLButtonElement>('[data-orbit-pause]');
const showPaused = () => pauseButtons.forEach(button => button.setAttribute('aria-pressed', String(orbitPaused)));
showPaused();
pauseButtons.forEach(button => button.addEventListener('click', () => {
  orbitPaused = !orbitPaused;
  writeOrbitPaused(storage, orbitPaused);
  showPaused();
  orbits.setPaused(orbitPaused);
  favicon.setPaused(orbitPaused);
}));

// The full-screen menu is a modal dialog: the browser makes the page behind inert,
// closes it on Escape and returns focus to the menu button.
const menuButton = document.querySelector<HTMLButtonElement>('#menu-button');
const menu = document.querySelector<HTMLDialogElement>('#site-menu');
menuButton?.addEventListener('click', () => {
  menu?.showModal();
  orbits.menuOpened();
  menuButton.setAttribute('aria-expanded', 'true');
});
menu?.querySelector('.menu-close')?.addEventListener('click', () => menu.close());
menu?.addEventListener('click', event => { if ((event.target as HTMLElement).closest('a')) menu.close(); });
menu?.addEventListener('close', () => {
  orbits.menuClosed();
  menuButton?.setAttribute('aria-expanded', 'false');
});
