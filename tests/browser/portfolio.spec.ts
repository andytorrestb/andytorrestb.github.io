import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { profile } from '../../src/data/profile';

const requiredSlugs = ['pyrpod', 'graduate-thesis', 'rarefied-plume', 'senior-design'];

test('homepage leads to all four readable project case studies', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Andy Torres', exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Explore projects', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Engineering projects' })).toBeVisible();
  for (const slug of requiredSlugs) await expect(page.locator(`[data-project="${slug}"]`)).toBeVisible();
  for (const slug of requiredSlugs) {
    await page.goto(`/projects/${slug}/`);
    await expect(page.locator('main h1')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Evidence & limitations' })).toBeVisible();
  }
});

test('theme choice persists and System follows operating-system changes', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  const theme = page.getByRole('combobox', { name: 'Color theme' });
  await expect(theme).toHaveValue('system');
  await theme.selectOption('light');
  await page.reload();
  await expect(theme).toHaveValue('light');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.goto('/about/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await theme.selectOption('system');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('blocked storage leaves theme controls usable', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('Blocked', 'SecurityError'); } });
  });
  await page.goto('/');
  await page.getByRole('combobox', { name: 'Color theme' }).selectOption('dark');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('link', { name: 'Explore projects', exact: true }).click();
  await expect(page.locator('[data-project="pyrpod"]')).toBeVisible();
});

test('invalid stored preference follows the system during initialization', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('portfolio-theme', 'invalid'));
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  await expect(page.getByRole('combobox', { name: 'Color theme' })).toHaveValue('system');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('scientific thumbnails fit the full image inside their frame', async ({ page }) => {
  await page.goto('/projects/');
  const image = page.locator('[data-project="rarefied-plume"] img');
  await image.scrollIntoViewIfNeeded();
  const bounds = await image.evaluate(element => {
    const image = element.getBoundingClientRect();
    const frame = element.parentElement!.getBoundingClientRect();
    return { imageHeight: image.height, frameHeight: frame.height, imageBottom: image.bottom, frameBottom: frame.bottom };
  });
  expect(bounds.imageHeight).toBeLessThanOrEqual(bounds.frameHeight);
  expect(bounds.imageBottom).toBeLessThanOrEqual(bounds.frameBottom);
});

test('category filtering changes the visible project set and announces the count', async ({ page }) => {
  await page.goto('/projects/');
  const projects = await page.locator('[data-project]').evaluateAll(cards => cards.map(card => ({
    slug: card.getAttribute('data-project'), categories: JSON.parse(card.getAttribute('data-categories') ?? '[]') as string[],
  })));
  for (const category of ['Scientific Software', 'Engineering Design']) {
    const expected = projects.filter(project => project.categories.includes(category)).map(project => project.slug);
    await page.getByRole('button', { name: category, exact: true }).click();
    await expect(page.locator('[data-project]:visible')).toHaveCount(expected.length);
    expect(await page.locator('[data-project]:visible').evaluateAll(cards => cards.map(card => card.getAttribute('data-project')))).toEqual(expected);
    await expect(page.getByRole('status')).toContainText(`${expected.length} ${expected.length === 1 ? 'project' : 'projects'}`);
  }
  await page.getByRole('button', { name: 'All projects', exact: true }).click();
  await expect(page.locator('[data-project]:visible')).toHaveCount(projects.length);
});

test('mobile menu supports keyboard opening, navigation, and Escape', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const menu = page.getByRole('button', { name: 'Menu', exact: true });
  await menu.focus();
  await page.keyboard.press('Enter');
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await expect(menu).toBeFocused();
  await menu.click();
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Research', exact: true }).click();
  await expect(page.locator('main h1')).toHaveText('Research & inquiry');
});

test('technical disclosures reveal rendered equations by keyboard', async ({ page }) => {
  await page.goto('/projects/pyrpod/');
  const summary = page.getByText('Technical details: integrating distributed surface loads', { exact: true });
  await summary.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.katex-display')).toBeVisible();
});

for (const width of [360, 390, 768, 1024, 1440]) {
  test(`all primary pages and a technical case study fit a ${width}px viewport`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ['/', '/projects/', '/research/', '/about/', '/cv/', '/projects/pyrpod/']) {
      await page.goto(route);
      await page.evaluate(() => document.fonts.ready);
      await expect(page.locator('main h1')).toBeVisible();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, `${route} at ${width}px`).toBeLessThanOrEqual(1);
    }
  });
}

test('primary content and navigation work without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:4321/');
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Projects', exact: true }).click();
  for (const slug of requiredSlugs) await expect(page.locator(`[data-project="${slug}"]`)).toBeVisible();
  await expect(page.getByRole('combobox', { name: 'Color theme' })).toHaveCount(0);
  await page.getByRole('link', { name: 'Explore project: PyRPOD', exact: true }).click();
  await page.getByText('Technical details: integrating distributed surface loads', { exact: true }).click();
  await expect(page.locator('.katex-display')).toBeVisible();
  await context.close();
});

for (const theme of ['light', 'dark'] as const) {
  test(`primary pages have no detected WCAG AA violations in ${theme} mode`, async ({ page }) => {
    await page.goto('/');
    await page.getByRole('combobox', { name: 'Color theme' }).selectOption(theme);
    for (const route of ['/', '/projects/', '/research/', '/about/', '/cv/', '/projects/pyrpod/']) {
      await page.goto(route);
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      expect(results.violations, `${route}: ${JSON.stringify(results.violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => n.target) })))}`).toEqual([]);
    }
  });
}

test('CV shows only configured document downloads and supports print', async ({ page }) => {
  await page.goto('/cv/');
  const documents = [profile.resume, profile.academicCv].filter((value): value is string => Boolean(value));
  expect(await page.locator('a[download]').evaluateAll(links => links.map(link => link.getAttribute('href')))).toEqual(documents);
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('main h1')).toBeVisible();
  await expect(page.locator('.site-header')).toBeHidden();
});

test('404 provides a useful route back to the project library', async ({ page }) => {
  await page.goto('/404.html');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://andytorrestb.github.io/404.html');
  await expect(page.locator('main h1')).toContainText('off course');
  await page.getByRole('link', { name: 'Explore projects', exact: true }).click();
  for (const slug of requiredSlugs) await expect(page.locator(`[data-project="${slug}"]`)).toBeVisible();
});

test('capture representative desktop and mobile pages', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/');
  await page.getByRole('combobox', { name: 'Color theme' }).selectOption('light');
  await page.evaluate(() => document.fonts.ready);
  await page.locator('img').evaluateAll(images => Promise.all(images.map(element => { const image = element as HTMLImageElement; image.loading = 'eager'; return image.decode(); })));
  await page.screenshot({ path: 'docs/screenshots/home-desktop-light.png', fullPage: true });
  await page.getByRole('combobox', { name: 'Color theme' }).selectOption('dark');
  await page.screenshot({ path: 'docs/screenshots/home-desktop-dark.png', fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('combobox', { name: 'Color theme' }).selectOption('light');
  await page.screenshot({ path: 'docs/screenshots/home-mobile-light.png', fullPage: true });
  await page.goto('/projects/pyrpod/');
  await page.getByText('Technical details: integrating distributed surface loads', { exact: true }).click();
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: 'docs/screenshots/project-mobile.png', fullPage: true });
});
