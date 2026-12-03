import { test, expect, type Page } from '@playwright/test';

const icon = (page: Page) => page.locator('link[rel="icon"]');
const expectStill = (page: Page) => expect(icon(page)).toHaveAttribute('href', '/favicon.svg?v=orbit');

test('the still favicon has gold artwork and readable initials on the night sky', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const pixels = await page.evaluate(async () => {
    const image = new Image();
    image.src = document.querySelector<HTMLLinkElement>('link[rel="icon"]')!.href;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 64;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(image, 0, 0, 64, 64);
    const pixel = (x: number, y: number) => [...ctx.getImageData(x, y, 1, 1).data];
    return { sky: pixel(2, 2), initials: pixel(44, 20), satellite: pixel(58, 24) };
  });
  expect(pixels).toEqual({ sky: [6, 7, 26, 255], initials: [238, 240, 255, 255], satellite: [245, 199, 107, 255] });
});

test('the favicon changes locally rendered PNG frames as the satellite orbits', async ({ page }) => {
  await page.goto('/');
  await expect(icon(page)).toHaveAttribute('type', 'image/png');
  const first = await icon(page).getAttribute('href');
  expect(first).toMatch(/^data:image\/png;base64,/);
  await expect.poll(() => icon(page).getAttribute('href')).not.toBe(first);
  const frame = await page.evaluate(async () => {
    const image = new Image();
    image.src = document.querySelector<HTMLLinkElement>('link[rel="icon"]')!.href;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 64;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(image, 0, 0);
    return { size: [image.naturalWidth, image.naturalHeight], initials: [...ctx.getImageData(44, 20, 1, 1).data] };
  });
  expect(frame).toEqual({ size: [64, 64], initials: [238, 240, 255, 255] });
});

test('the existing pause button freezes and resumes the favicon', async ({ page }) => {
  await page.goto('/');
  await expect(icon(page)).toHaveAttribute('type', 'image/png');
  const pause = page.getByRole('button', { name: 'Pause orbit animation', exact: true });
  await pause.click();
  const frozen = await icon(page).getAttribute('href');
  await page.waitForTimeout(400);
  expect(await icon(page).getAttribute('href')).toBe(frozen);
  await pause.click();
  await expect.poll(() => icon(page).getAttribute('href')).not.toBe(frozen);
});

test('reduced motion keeps the still favicon and follows live preference changes', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expectStill(page);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(icon(page)).toHaveAttribute('type', 'image/png');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expectStill(page);
  await page.waitForTimeout(400);
  await expectStill(page);
});

test('a remembered orbit pause prevents favicon animation on load', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('orbit-paused', '1'));
  await page.goto('/');
  await expect(page.locator('.hero-orbit[data-placed]')).toHaveCount(2);
  await expectStill(page);
  await page.waitForTimeout(400);
  await expectStill(page);
});

test('a hidden tab stops favicon updates and resumes when shown', async ({ page }) => {
  await page.goto('/');
  await expect(icon(page)).toHaveAttribute('type', 'image/png');
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  const frozen = await icon(page).getAttribute('href');
  await page.waitForTimeout(400);
  expect(await icon(page).getAttribute('href')).toBe(frozen);
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect.poll(() => icon(page).getAttribute('href')).not.toBe(frozen);
});

test('unavailable canvas retains the still favicon without breaking the hero', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', { value: () => null }));
  await page.goto('/');
  await expect(page.locator('.hero-orbit[data-placed]')).toHaveCount(2);
  await expectStill(page);
  expect(errors).toEqual([]);
});

test('the SVG favicon remains available without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:4321/');
  await expectStill(page);
  await expect(icon(page)).toHaveAttribute('type', 'image/svg+xml');
  await context.close();
});
