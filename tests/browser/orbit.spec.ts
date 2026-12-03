import { test, expect, type Page } from '@playwright/test';

/** Where the visible satellite of an orbit is, in SVG user units. */
async function satellite(page: Page, orbit: 'hero' | 'menu') {
  return page.evaluate(o => {
    const dot = [...document.querySelectorAll(`svg[data-orbit="${o}"] .orbit-satellite`)].find(c => Number(c.getAttribute('opacity')) > 0)!;
    return { x: Number(dot.getAttribute('cx')), y: Number(dot.getAttribute('cy')) };
  }, orbit);
}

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
