import { test, expect, type Page } from '@playwright/test';

/** Where the visible satellite of an orbit is, in SVG user units. */
async function satellite(page: Page, orbit: 'hero' | 'menu') {
  return page.evaluate(o => {
    const dot = [...document.querySelectorAll(`svg[data-orbit="${o}"] .orbit-satellite`)].find(c => Number(c.getAttribute('opacity')) > 0)!;
    return { x: Number(dot.getAttribute('cx')), y: Number(dot.getAttribute('cy')) };
  }, orbit);
}
const moved = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);
const visibleTrail = (page: Page, orbit: 'hero' | 'menu') => page.locator(`svg[data-orbit="${orbit}"] .orbit-trail line:not([opacity="0"])`);
const countFrames = (page: Page) => page.addInitScript(() => {
  const raf = window.requestAnimationFrame.bind(window);
  (window as any).__frames = 0;
  window.requestAnimationFrame = cb => { (window as any).__frames++; return raf(cb); };
});
const setTabHidden = (page: Page, hidden: boolean) => page.evaluate(h => {
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => h });
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (h ? 'hidden' : 'visible') });
  document.dispatchEvent(new Event('visibilitychange'));
}, hidden);
const HERO_REST = { x: 259.33, y: 22.63 };
const expectAtRest = (point: { x: number; y: number }, rest: { x: number; y: number }) => {
  expect(point.x).toBeCloseTo(rest.x, 1);
  expect(point.y).toBeCloseTo(rest.y, 1);
};

test('the near half of the ring crosses in front of the name and the far half behind it', async ({ page }) => {
  await page.goto('/');
  const layers = await page.evaluate(() => {
    const name = document.querySelector('#intro-title')!;
    return ['back', 'front'].map(layer => {
      const svg = document.querySelector(`.hero-orbit[data-layer="${layer}"]`)!;
      return { z: getComputedStyle(svg).zIndex, afterName: Boolean(name.compareDocumentPosition(svg) & Node.DOCUMENT_POSITION_FOLLOWING), rings: svg.querySelectorAll('.orbit-ring').length };
    });
  });
  expect(layers).toEqual([{ z: '-1', afterName: false, rings: 1 }, { z: '1', afterName: true, rings: 1 }]);
});

test('without JavaScript the still orbit shows both halves and the satellite at rest', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:4321/');
  for (const layer of ['back', 'front']) await expect(page.locator(`.hero-orbit[data-layer="${layer}"] .orbit-ring`)).toBeVisible();
  const rest = await satellite(page, 'hero');
  expect(rest.x).toBeCloseTo(259.33, 1);
  expect(rest.y).toBeCloseTo(22.63, 1);
  await expect(page.locator('.hero-orbit[data-layer="front"] .orbit-satellite')).toBeVisible();
  await context.close();
});

test('the home satellite keeps orbiting with a trail', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.hero-orbit[data-placed]')).toHaveCount(2);
  const a = await satellite(page, 'hero');
  await page.waitForTimeout(600);
  expect(moved(a, await satellite(page, 'hero'))).toBeGreaterThan(0.01);
  expect(await visibleTrail(page, 'hero').count()).toBeGreaterThan(0);
});

test('reduced motion keeps the orbit still at its resting spot', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.hero-orbit[data-placed]')).toHaveCount(2);
  const a = await satellite(page, 'hero');
  expectAtRest(a, HERO_REST);
  await page.waitForTimeout(1000);
  expect(await satellite(page, 'hero')).toEqual(a);
  await expect(visibleTrail(page, 'hero')).toHaveCount(0);
});

test('turning on reduced motion stops the orbit and returns it to rest', async ({ page }) => {
  await page.goto('/');
  await page.waitForTimeout(300);
  expect(await visibleTrail(page, 'hero').count()).toBeGreaterThan(0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForTimeout(200);
  const a = await satellite(page, 'hero');
  expectAtRest(a, HERO_REST);
  await page.waitForTimeout(500);
  expect(await satellite(page, 'hero')).toEqual(a);
  await expect(visibleTrail(page, 'hero')).toHaveCount(0);
});

test('the satellite stays hidden until the script places it', async ({ page }) => {
  await page.route('**/_astro/**/*.js', route => route.abort());
  await page.route('http://127.0.0.1:4321/', async route => {
    const response = await route.fetch();
    const body = (await response.text()).replace(/<script type="module"[\s\S]*?<\/script>/g, '');
    await route.fulfill({ response, body });
  });
  await page.goto('/');
  expect(await page.locator('.hero-orbit[data-layer="front"] .orbit-satellite').evaluate(el => getComputedStyle(el).visibility)).toBe('hidden');
});

test('the menu satellite moves while the menu is open', async ({ page }) => {
  await page.goto('/#about');
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  const a = await satellite(page, 'menu');
  await page.waitForTimeout(600);
  expect(moved(a, await satellite(page, 'menu'))).toBeGreaterThan(0.01);
});

test('reopening the menu runs one loop from a new start each time', async ({ page }) => {
  await countFrames(page);
  await page.goto('/#about');
  const starts: { x: number; y: number }[] = [];
  for (let i = 0; i < 4; i++) {
    await page.getByRole('button', { name: 'Menu', exact: true }).click();
    starts.push(await satellite(page, 'menu'));
    await page.getByRole('button', { name: 'Close menu', exact: true }).click();
  }
  expect(starts.every(s => moved(s, starts[0]) === 0)).toBe(false);
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await page.evaluate(() => { (window as any).__frames = 0; });
  await page.waitForTimeout(1000);
  expect(await page.evaluate(() => (window as any).__frames)).toBeLessThanOrEqual(75);
});

test('no frames run while no orbit is visible, and the orbit carries on when it returns', async ({ page }) => {
  await countFrames(page);
  await page.goto('/');
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => (window as any).__frames)).toBeGreaterThan(0);
  await page.locator('#contact').scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  const a = await satellite(page, 'hero');
  await page.evaluate(() => { (window as any).__frames = 0; });
  await page.waitForTimeout(1000);
  expect(await page.evaluate(() => (window as any).__frames)).toBe(0);
  await page.evaluate(() => window.scrollTo(0, 0));
  expect(moved(a, await satellite(page, 'hero'))).toBeLessThan(16);
});

test('a hidden tab freezes the orbit and it carries on when shown again', async ({ page }) => {
  await page.goto('/');
  await setTabHidden(page, true);
  await page.waitForTimeout(100);
  const a = await satellite(page, 'hero');
  await page.waitForTimeout(800);
  expect(await satellite(page, 'hero')).toEqual(a);
  await setTabHidden(page, false);
  await page.waitForTimeout(600);
  const c = await satellite(page, 'hero');
  expect(moved(a, c)).toBeGreaterThan(0.01);
  expect(moved(a, c)).toBeLessThan(16);
});

const MENU_REST = { x: 577.28, y: 91.03 };
const pauseButton = (page: Page) => page.getByRole('button', { name: 'Pause orbit animation', exact: true });

test('the pause button stops both orbits and the choice is remembered', async ({ page }) => {
  await page.goto('/');
  const pause = pauseButton(page);
  await pause.click();
  await expect(pause).toHaveAttribute('aria-pressed', 'true');
  await page.waitForTimeout(600);
  const frozen = await satellite(page, 'hero');
  await page.waitForTimeout(800);
  expect(await satellite(page, 'hero')).toEqual(frozen);
  await expect(visibleTrail(page, 'hero')).toHaveCount(0);

  await page.reload();
  await expect(pauseButton(page)).toHaveAttribute('aria-pressed', 'true');
  expectAtRest(await satellite(page, 'hero'), HERO_REST);

  await page.goto('/#about');
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  const menuPause = page.getByRole('dialog', { name: 'Menu', exact: true }).getByRole('button', { name: 'Pause orbit animation', exact: true });
  await expect(menuPause).toHaveAttribute('aria-pressed', 'true');
  const rest = await satellite(page, 'menu');
  expectAtRest(rest, MENU_REST);
  await page.waitForTimeout(600);
  expect(await satellite(page, 'menu')).toEqual(rest);

  await menuPause.click();
  await expect(menuPause).toHaveAttribute('aria-pressed', 'false');
  await page.waitForTimeout(600);
  expect(moved(rest, await satellite(page, 'menu'))).toBeGreaterThan(0.01);
});

test('the pause button and menu links follow the expected tab order', async ({ page }) => {
  await page.goto('/');
  await pauseButton(page).focus();
  await expect(pauseButton(page)).toBeFocused();
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  const menu = page.locator('#site-menu');
  await menu.getByRole('link', { name: 'Contact', exact: true }).focus();
  await page.keyboard.press('Tab');
  await expect(menu.getByRole('button', { name: 'Pause orbit animation', exact: true })).toBeFocused();
});

test('the pause button is hidden when the system asks for less motion', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.orbit-pause:visible')).toHaveCount(1);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  await expect(page.locator('.orbit-pause:visible')).toHaveCount(0);
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await expect(page.locator('.orbit-pause:visible')).toHaveCount(0);
});

test('the menu orbit stays centered on the links', async ({ page }) => {
  for (const size of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(size);
    await page.goto('/#about');
    await page.getByRole('button', { name: 'Menu', exact: true }).click();
    const orbit = (await page.locator('.menu-orbit').boundingBox())!;
    const links = (await page.locator('#site-menu .nav-links').boundingBox())!;
    expect(Math.abs(orbit.y + orbit.height / 2 - (links.y + links.height / 2)), `${size.width}px`).toBeLessThan(10);
    await page.getByRole('button', { name: 'Close menu', exact: true }).click();
  }
});
