import { matchesCategory } from '../lib/projects';
import { readOrbitPaused, writeOrbitPaused } from '../lib/orbit-pause';
import { initOrbits } from './orbit';

// Reading localStorage itself can throw when storage is blocked; the pause then works for this page only.
const storage = (() => { try { return window.localStorage; } catch { return null; } })();
let orbitPaused = readOrbitPaused(storage);
const orbits = initOrbits({ paused: orbitPaused });
const pauseButtons = document.querySelectorAll<HTMLButtonElement>('[data-orbit-pause]');
const showPaused = () => pauseButtons.forEach(button => button.setAttribute('aria-pressed', String(orbitPaused)));
showPaused();
pauseButtons.forEach(button => button.addEventListener('click', () => {
  orbitPaused = !orbitPaused;
  writeOrbitPaused(storage, orbitPaused);
  showPaused();
  orbits.setPaused(orbitPaused);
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

const filters = document.querySelectorAll<HTMLButtonElement>('[data-filter]');
const cards = document.querySelectorAll<HTMLElement>('[data-project]');
const count = document.querySelector<HTMLElement>('#project-count');
filters.forEach(button => button.addEventListener('click', () => {
  const category = button.dataset.filter ?? 'all';
  filters.forEach(filter => filter.setAttribute('aria-pressed', String(filter === button)));
  let visible = 0;
  cards.forEach(card => {
    const categories: string[] = JSON.parse(card.dataset.categories ?? '[]');
    card.hidden = !matchesCategory(categories, category);
    if (!card.hidden) visible++;
  });
  if (count) count.textContent = `${visible} ${visible === 1 ? 'project' : 'projects'}${category === 'all' ? '' : ` in ${category}`}`;
}));
document.querySelector('#print-cv')?.addEventListener('click', () => window.print());
