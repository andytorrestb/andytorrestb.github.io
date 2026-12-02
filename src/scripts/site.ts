import { normalizePreference, resolveTheme, type ThemePreference } from '../lib/theme';
import { matchesCategory } from '../lib/projects';

const root = document.documentElement;
const media = window.matchMedia('(prefers-color-scheme: dark)');
let preference: ThemePreference = normalizePreference(root.dataset.preference);
const select = document.querySelector<HTMLSelectElement>('#theme-select');
function applyTheme() {
  root.dataset.preference = preference;
  root.dataset.theme = resolveTheme(preference, media.matches);
  if (select) select.value = preference;
}
applyTheme();
select?.addEventListener('change', () => {
  preference = normalizePreference(select.value);
  try { localStorage.setItem('portfolio-theme', preference); } catch {}
  applyTheme();
});
media.addEventListener('change', applyTheme);
window.addEventListener('storage', (event) => {
  if (event.key === 'portfolio-theme' || event.key === null) {
    preference = normalizePreference(event.newValue);
    applyTheme();
  }
});

const menu = document.querySelector<HTMLButtonElement>('#menu-toggle');
const nav = document.querySelector<HTMLElement>('#primary-nav');
function closeMenu(returnFocus = false) {
  menu?.setAttribute('aria-expanded', 'false');
  nav?.removeAttribute('data-open');
  if (returnFocus) menu?.focus();
}
menu?.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(open));
  nav?.toggleAttribute('data-open', open);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu?.getAttribute('aria-expanded') === 'true') closeMenu(true);
});
nav?.addEventListener('click', event => { if ((event.target as HTMLElement).closest('a')) closeMenu(); });
window.matchMedia('(min-width: 901px)').addEventListener('change', () => closeMenu());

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
