import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { profile } from '../../src/data/profile';

const requiredSlugs = ['pyrpod', 'graduate-thesis', 'rarefied-plume', 'senior-design'];

test('the introduction leads directly to the About section', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Learn more', exact: true }).click();
  await expect(page).toHaveURL(/\/#about$/);
  await expect(page.getByRole('heading', { name: 'About me', exact: true })).toBeInViewport();
});

test('homepage sections follow the reference outline', async ({ page }) => {
  await page.goto('/');
  expect(await page.locator('main h2').allTextContents()).toEqual(['About me', 'Experience', 'Awards & honors', 'Featured projects', 'Skills', 'Contact']);
});

test('experience entries show the full role story with a picture instead of a collapsed disclosure', async ({ page }) => {
  await page.goto('/');
  const entries = await page.locator('#experience article').all();
  expect(entries.length).toBeGreaterThanOrEqual(2);
  for (const entry of entries) {
    await expect(entry.locator('h3')).toBeVisible();
    await expect(entry.locator('img').first()).toBeVisible();
    await expect(entry.locator('.experience-dates')).not.toBeEmpty();
    await expect(entry.locator('.experience-description p').first()).toBeVisible();
    await expect(entry.locator('details')).toHaveCount(0);
  }
});

test('header links reach homepage sections from other pages', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/projects/');
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Experience', exact: true }).click();
  await expect(page).toHaveURL(/\/#experience$/);
  await expect(page.getByRole('heading', { name: 'Experience', exact: true })).toBeInViewport();
});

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

test('every visitor gets the single night-sky scheme', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.addInitScript(() => localStorage.setItem('portfolio-theme', 'light'));
  for (const route of ['/', '/projects/', '/cv/']) {
    await page.goto(route);
    await expect(page.getByRole('combobox', { name: 'Color theme' })).toHaveCount(0);
    await expect(page.locator('html')).not.toHaveAttribute('data-theme');
    await expect(page.locator('html')).toHaveAttribute('data-js', '');
    expect(await page.evaluate(() => ({
      scheme: getComputedStyle(document.documentElement).colorScheme,
      page: getComputedStyle(document.body).backgroundColor,
      meta: document.querySelector('meta[name="color-scheme"]')?.getAttribute('content'),
    }))).toEqual({ scheme: 'dark', page: 'rgb(6, 7, 26)', meta: 'dark' });
  }
});

test('open technical details keep AA contrast', async ({ page }) => {
  await page.goto('/projects/pyrpod/');
  await page.getByText('Technical details: integrating distributed surface loads', { exact: true }).click();
  await expect(page.locator('.katex-display')).toBeVisible();
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(results.violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => n.target) }))).toEqual([]);
});

test('headings and body text use Sora', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const families = await page.evaluate(() => [
    getComputedStyle(document.querySelector('main h1')!).fontFamily,
    getComputedStyle(document.querySelector('.about-intro .lead')!).fontFamily,
  ]);
  for (const family of families) expect(family).toMatch(/^"?Sora Variable"?,/);
  expect(await page.evaluate(() => document.fonts.check('400 16px "Sora Variable"'))).toBe(true);
});

test('the header shows only the name and the menu button at every width', async ({ page }) => {
  for (const width of [360, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/projects/');
    await expect(page.getByRole('button', { name: 'Menu', exact: true })).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeHidden();
    expect(await page.locator('.site-header a:visible').count()).toBe(1);
  }
});

test('the open menu keeps focus inside and closes with the close button or Escape', async ({ page }) => {
  await page.goto('/');
  const menuButton = page.getByRole('button', { name: 'Menu', exact: true });
  await menuButton.click();
  await expect(page.locator('#site-menu')).toHaveAttribute('open', '');
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => {
      const active = document.activeElement;
      return active === document.body || Boolean(active?.closest('#site-menu'));
    })).toBe(true);
  }
  await page.getByRole('button', { name: 'Close menu', exact: true }).click();
  await expect(page.locator('#site-menu')).not.toHaveAttribute('open');
  await expect(menuButton).toBeFocused();
  await expect(menuButton).toHaveAttribute('aria-expanded', 'false');
});

test('choosing a section from the menu closes it and scrolls to that section', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Contact', exact: true }).click();
  await expect(page.locator('#site-menu')).not.toHaveAttribute('open');
  await expect(page.getByRole('button', { name: 'Menu', exact: true })).toHaveAttribute('aria-expanded', 'false');
  await expect(page.getByRole('heading', { name: 'Contact', exact: true })).toBeInViewport();
});

test('the page behind does not scroll while the menu is open', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await page.mouse.move(200, 400);
  await page.mouse.wheel(0, 1200);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test('the open menu fills the viewport with the night sky, even after resizing', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  for (const size of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    await page.setViewportSize(size);
    const menu = page.locator('#site-menu');
    const box = (await menu.boundingBox())!;
    expect([Math.round(box.x), Math.round(box.y), Math.round(box.width), Math.round(box.height)]).toEqual([0, 0, size.width, size.height]);
    const look = await menu.evaluate(el => ({
      color: getComputedStyle(el).backgroundColor,
      stars: getComputedStyle(el).backgroundImage.includes('radial-gradient'),
      linkSize: parseFloat(getComputedStyle(el.querySelector('nav a')!).fontSize),
    }));
    expect(look).toMatchObject({ color: 'rgb(6, 7, 26)', stars: true });
    expect(look.linkSize).toBeGreaterThanOrEqual(24);
  }
});

test('all menu links stay reachable on a short landscape screen', async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 360 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  const contact = page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Contact', exact: true });
  await contact.scrollIntoViewIfNeeded();
  await expect(contact).toBeInViewport();
  await contact.click();
  await expect(page.getByRole('heading', { name: 'Contact', exact: true })).toBeInViewport();
});

test('the open menu has no detected WCAG AA violations', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(results.violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => n.target) }))).toEqual([]);
});

test('the home hero circles the name with a decorative gold orbit', async ({ page }) => {
  for (const width of [360, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const orbit = page.locator('.home-hero svg.hero-orbit[data-layer="back"]');
    await expect(page.locator('.home-hero svg.hero-orbit')).toHaveCount(2);
    await expect(orbit).toBeVisible();
    await expect(orbit).toHaveAttribute('aria-hidden', 'true');
    const o = (await orbit.boundingBox())!;
    const n = (await page.locator('#intro-title').boundingBox())!;
    expect(o.x).toBeLessThanOrEqual(n.x);
    expect(o.x + o.width).toBeGreaterThanOrEqual(n.x + n.width);
  }
});

test('the stars are a static page background behind a transparent header', async ({ page }) => {
  for (const route of ['/', '/about/']) {
    await page.goto(route);
    expect(await page.evaluate(() => ({
      stars: getComputedStyle(document.body).backgroundImage.includes('radial-gradient'),
      animations: document.getAnimations().length,
      header: getComputedStyle(document.querySelector('.site-header')!).backgroundColor,
    }))).toEqual({ stars: true, animations: 0, header: 'rgba(0, 0, 0, 0)' });
  }
});

test('home section headings are gold labels', async ({ page }) => {
  await page.goto('/');
  const styles = await page.locator('main h2').evaluateAll(els => els.map(el => {
    const s = getComputedStyle(el); return { transform: s.textTransform, color: s.color, centered: s.textAlign === 'center' };
  }));
  for (const style of styles) expect(style).toEqual({ transform: 'uppercase', color: 'rgb(245, 199, 107)', centered: false });
});

test('content panels are solid glass cards without shadows', async ({ page }) => {
  const panels: Record<string, string[]> = {
    '/': ['.about-panel', '.experience-entry', '.project-card', '.award', '.skill-group', '.contact-panel'],
    '/about/': ['.page-layout'],
  };
  for (const [route, selectors] of Object.entries(panels)) {
    await page.goto(route);
    for (const selector of selectors) {
      const s = await page.locator(selector).first().evaluate(el => {
        const c = getComputedStyle(el);
        return { bg: c.backgroundColor, shadow: c.boxShadow, border: c.borderTopWidth, radius: parseFloat(c.borderTopLeftRadius) };
      });
      expect(s, `${route} ${selector}`).toMatchObject({ bg: 'rgb(22, 25, 50)', shadow: 'none', border: '1px' });
      expect(s.radius, `${route} ${selector}`).toBeGreaterThanOrEqual(10);
    }
  }
});

test('scientific figures sit on rounded white plates', async ({ page }) => {
  await page.goto('/projects/');
  const plate = await page.locator('[data-project="rarefied-plume"] .project-visual').evaluate(el => {
    const c = getComputedStyle(el); return { bg: c.backgroundColor, radius: parseFloat(c.borderTopLeftRadius) };
  });
  expect(plate.bg).toBe('rgb(255, 255, 255)');
  expect(plate.radius).toBeGreaterThan(0);
  await page.goto('/');
  const figure = page.locator('#experience img[src*="surface-centroids"]');
  expect(await figure.evaluate(el => getComputedStyle(el).backgroundColor)).toBe('rgb(255, 255, 255)');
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

test('menu supports keyboard opening, navigation, and Escape', async ({ page }) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 844 });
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
  }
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
  await expect(page.getByRole('button', { name: 'Menu', exact: true })).toBeHidden();
  await expect(page.locator('.orbit-pause:visible')).toHaveCount(0);
  await page.getByRole('link', { name: 'Learn more', exact: true }).click();
  await expect(page).toHaveURL(/\/#about$/);
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Projects', exact: true }).click();
  for (const slug of requiredSlugs) await expect(page.locator(`[data-project="${slug}"]`)).toBeVisible();
  await expect(page.getByRole('combobox', { name: 'Color theme' })).toHaveCount(0);
  await page.getByRole('link', { name: 'Explore project: PyRPOD', exact: true }).click();
  await page.getByText('Technical details: integrating distributed surface loads', { exact: true }).click();
  await expect(page.locator('.katex-display')).toBeVisible();
  await context.close();
});

test('primary pages have no detected WCAG AA violations', async ({ page }) => {
  for (const route of ['/', '/projects/', '/research/', '/about/', '/cv/', '/projects/pyrpod/']) {
    await page.goto(route);
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(results.violations, `${route}: ${JSON.stringify(results.violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => n.target) })))}`).toEqual([]);
  }
});

test('CV shows only configured document downloads and supports print', async ({ page }) => {
  await page.goto('/cv/');
  const documents = [profile.resume, profile.academicCv].filter((value): value is string => Boolean(value));
  expect(await page.locator('a[download]').evaluateAll(links => links.map(link => link.getAttribute('href')))).toEqual(documents);
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('main h1')).toBeVisible();
  await expect(page.locator('.site-header')).toBeHidden();
});

test('printed pages are black on white without the night sky', async ({ page }) => {
  await page.emulateMedia({ media: 'print' });
  for (const route of ['/cv/', '/']) {
    await page.goto(route);
    expect(await page.evaluate(() => ({
      bg: getComputedStyle(document.body).backgroundColor,
      image: getComputedStyle(document.body).backgroundImage,
      ink: getComputedStyle(document.querySelector('main h1')!).color,
    }))).toEqual({ bg: 'rgb(255, 255, 255)', image: 'none', ink: 'rgb(0, 0, 0)' });
  }
  await expect(page.locator('.hero-orbit:visible')).toHaveCount(0);
  await expect(page.locator('.orbit-pause:visible')).toHaveCount(0);
});

test('printed text stays dark on every printed page', async ({ page }) => {
  await page.emulateMedia({ media: 'print' });
  for (const route of ['/', '/projects/', '/cv/']) {
    await page.goto(route);
    const light = await page.evaluate(() => [...document.querySelectorAll('main *')].filter(el => {
      const ownText = [...el.childNodes].some(node => node.nodeType === Node.TEXT_NODE && node.textContent!.trim());
      if (!ownText || !(el as HTMLElement).offsetParent) return false;
      const [r, g, b] = getComputedStyle(el).color.match(/\d+/g)!.map(Number);
      return Math.max(r, g, b) > 102;
    }).map(el => `${el.tagName.toLowerCase()}.${el.className}: ${getComputedStyle(el).color}`));
    expect(light, route).toEqual([]);
  }
});

test('stars stay far dimmer than text so they never read as punctuation', async ({ page }) => {
  await page.goto('/cv/');
  const ratios = await page.evaluate(() => {
    const channel = (c: number) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
    const luminance = ([r, g, b]: number[]) => 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
    const sky = [6, 7, 26];
    const image = getComputedStyle(document.body).backgroundImage;
    return [...image.matchAll(/radial-gradient\(circle[^)]*?rgba\((\d+), (\d+), (\d+), ([\d.]+)\)/g)].map(m => {
      const alpha = Number(m[4]);
      const star = [1, 2, 3].map(i => Number(m[i]) * alpha + sky[i - 1] * (1 - alpha));
      return (luminance(star) + 0.05) / (luminance(sky) + 0.05);
    });
  });
  expect(ratios).toHaveLength(8);
  for (const ratio of ratios) expect(ratio).toBeLessThanOrEqual(2.5);
});

test('404 provides a useful route back to the project library', async ({ page }) => {
  await page.goto('/404.html');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://andytorrestb.github.io/404.html');
  await expect(page.locator('main h1')).toContainText('off course');
  await page.getByRole('link', { name: 'Explore projects', exact: true }).click();
  for (const slug of requiredSlugs) await expect(page.locator(`[data-project="${slug}"]`)).toBeVisible();
});

test('capture representative desktop and mobile pages', async ({ page }) => {
  // The orbit starts at a random point, so capture its still resting look to keep these images stable between runs.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  await page.locator('img').evaluateAll(images => Promise.all(images.map(element => { const image = element as HTMLImageElement; image.loading = 'eager'; return image.decode(); })));
  await page.screenshot({ path: 'docs/screenshots/home-desktop.png', fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: 'docs/screenshots/home-mobile.png', fullPage: true });
  await page.goto('/projects/pyrpod/');
  await page.getByText('Technical details: integrating distributed surface loads', { exact: true }).click();
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: 'docs/screenshots/project-mobile.png', fullPage: true });
});
