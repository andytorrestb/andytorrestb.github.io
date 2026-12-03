# Full-Screen Menu Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the header’s seven links with a ☰ button on every screen size that opens a full-screen night-sky menu.

**Architecture:**
- The existing `<nav id="primary-nav">` moves inside a `<dialog id="site-menu">` in `Navigation.astro`.
- `site.ts` opens it with `showModal()`. The browser then provides an inert background, closing on Escape and returning focus to the ☰ button.
- Without JavaScript, the same dialog is styled as today’s plain link row, so there is one nav landmark either way.

**Tech Stack:** Astro 7, plain CSS, TypeScript (`src/scripts/site.ts`), Playwright + `@axe-core/playwright`.

**Spec:** `docs/superpowers/specs/2026-12-02-hamburger-menu-design.md`

## Global Constraints

- **Links unchanged:** the same seven links, order, targets and `aria-current` logic as `src/data/navigation.ts` and the current `Navigation.astro`.
- **Accessible names:**
  - the ☰ button is `"Menu"`;
  - the ✕ button is `"Close menu"`;
  - the dialog is `aria-label="Menu"`;
  - the single nav keeps `aria-label={t.navigation}` (“Main navigation”).
- **One nav:** exactly one `nav` landmark per page.
- **No motion:** no animation or transition on opening or closing.
- **Without JavaScript:**
  - the links show as a row in the header;
  - the ☰ and ✕ buttons are hidden through the existing `data-js-only` rule;
  - with JavaScript on, the row never flashes, because the pre-paint `data-js` flag is set before paint.
- **Colors:** tokens only. Deep space is `rgb(6, 7, 26)` (`--page`). Gold is `--accent`.
- **Size and contrast:** buttons are at least 44 × 44 px, and the open menu passes the existing axe tags `['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']`.
- **Branch.**
  - Work on `feat/hamburger-menu`.
  - Never push or merge to `main`.
  - End commit messages with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Running tests.** Playwright serves the existing `dist/`, so build first:
  - one test: `npm run build && npx playwright test -g "<name>"`
  - everything: `npm run verify && npx playwright test`

## Review Focus

1. **Home anchors from the menu:** clicking Contact must close the menu, release the scroll lock and land on the Contact section. *Task 1 test.*
2. **Screen-reader state:** after Escape, ✕, or a link click, ☰ must report `aria-expanded="false"` again. *Task 1 test.*
3. **No-JavaScript visitors:** they still reach every link with no ☰ visible. *Task 1 test, by updating the no-JS test.*
4. **Short landscape phones** (640 × 360): all seven large links must remain reachable inside the overlay. *Task 2 test.*
5. **Resizing or rotating while open:** the overlay must keep covering the whole viewport. *Task 2 test.*

---

### Task 1: ☰ button and modal menu behavior

**Files:**
- Modify: `src/components/Navigation.astro` (whole file)
- Modify: `src/scripts/site.ts:3-18` (menu code)
- Modify: `src/data/ui.ts` (add `closeMenu: 'Close menu'`)
- Modify: `src/styles/global.css`:
  - header rules at 59–66
  - the 901 px block (248)
  - the 900 px block (251–259)
  - the 380 px block (302–303)
  - the print hide list (316)
- Test: `tests/browser/portfolio.spec.ts`

**Interfaces:**
- Produces (used by Task 2):
  - `button#menu-button.menu-button` (`aria-label="Menu"`, `aria-haspopup="dialog"`, `aria-expanded`, `aria-controls="site-menu"`, `data-js-only`);
  - `dialog#site-menu.site-menu` (`aria-label="Menu"`), containing `.site-menu-top` (wordmark link plus `button.menu-close`, which has `aria-label="Close menu"`, `autofocus` and `data-js-only`), `nav#primary-nav.nav-links`, and a placeholder `<svg class="menu-orbit" aria-hidden="true">` that Task 2 draws in.
- The dialog sits inside `.header-inner`, after the ☰ button.

- [ ] **Step 1: Update and remove the header tests**

In `portfolio.spec.ts`:
- **Delete** these tests:
  - `header name and links share one row at ${width}px` (the 901/1024 loop)
  - `navigation switches cleanly between the tablet menu and desktop links`
  - `opening the mobile menu on Home keeps links on a solid night background`
- **Update** “header links reach homepage sections from other pages”: open the menu before the nav click.

```ts
await page.getByRole('button', { name: 'Menu', exact: true }).click();
```

- **Rename** `mobile menu supports keyboard opening, navigation, and Escape` to `menu supports keyboard opening, navigation, and Escape`. Wrap its body in `for (const width of [390, 1440])` with `setViewportSize({ width, height: 844 })`. Keep its assertions: Enter opens (`aria-expanded` `true`), Escape closes (`false`, ☰ focused), and clicking Research lands on `Research & inquiry`.
- **No-JS test:** after `page.goto`, add this line.

```ts
await expect(page.getByRole('button', { name: 'Menu', exact: true })).toBeHidden();
```

- **Add these four tests:**

```ts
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
```

- [ ] **Step 2: Run them to verify they fail**

Run: `npm run build && npx playwright test -g "only the name and the menu button|keeps focus inside|choosing a section|does not scroll|keyboard opening|without JavaScript|reach homepage sections"`

Expected: FAIL, because:
- the nav is visible at 1440 px;
- `#site-menu` does not exist;
- the `Menu` button is hidden at 1440 px.

- [ ] **Step 3: Rewrite `Navigation.astro`**

**Header row:** the wordmark link, then `button#menu-button` with the attributes listed under Interfaces. Its content is an inline 24 × 24 SVG with `aria-hidden="true"`, three horizontal lines, `stroke="currentColor"` and `stroke-width="1.5"`.

**Dialog:** `dialog#site-menu.site-menu` holds:
- `.site-menu-top`, containing:
  - the wordmark link (same markup as the header’s);
  - `button.menu-close` with `aria-label={t.closeMenu}`, `autofocus` and `data-js-only`, and an inline ✕ SVG built the same way as the ☰ one.
- `nav#primary-nav.nav-links` with the existing `navigation.map(...)` and `aria-current` expression, unchanged.
- `<svg class="menu-orbit" viewBox="0 0 600 260" aria-hidden="true" focusable="false"></svg>`, left empty for Task 2.

Delete the component’s `<style>` block (the 901 px `order` and `margin-left` rules).

- [ ] **Step 4: Rewrite the menu code in `site.ts`**

Replace lines 3–18 with handlers on `#menu-button` and the `HTMLDialogElement` `#site-menu`:
- **☰ click:** `showModal()`, then set `aria-expanded="true"`.
- **`.menu-close` click:** `close()`.
- **Any click inside the dialog whose target is within an `a`:** `close()`, without `preventDefault`, so the browser still follows the link.
- **The dialog’s `close` event:** sets `aria-expanded="false"`.

No Escape listener and no resize listener are needed, because the dialog handles both natively. The filter and print code stay as they are.

- [ ] **Step 5: Rewrite the header CSS in `global.css`**

**Header:**
- `.header-inner` uses `justify-content: space-between`.
- Delete `.header-controls`, `.menu-toggle` and the `.nav-links[data-open]` and `.home-page .site-header:has(...)` rules.
- Delete the 900 px menu lines (251, 253–259) and the 901 px `display: flex !important` rule.
- Keep `.wordmark-name` sizes at each breakpoint.

**☰ button:**
- `.menu-button`: `inline-grid`, centered, `width` and `height` 44 px, `border-radius: 999px`, `border: 1px solid var(--surface-border)`, `background: transparent`, `color: var(--ink)`.
- On hover, the border and color turn `--accent`.

**Closed and no-JS states:**
- `html[data-js] .site-menu:not([open])` stays hidden (the browser’s own rule, so nothing is needed).
- `html:not([data-js]) .site-menu` is `display: block; position: static; padding: 0; margin: 0; border: 0; background: transparent; color: inherit;`.
- `.site-menu-top` and `.menu-orbit` are hidden in that state, and `.nav-links` keeps today’s row styles.

**Minimal open state** (Task 2 restyles it): `.site-menu[open]` is `width: 100%; height: 100%; max-width: none; max-height: none; margin: 0; background: var(--page); color: var(--ink);`.

**Scroll lock:** `html:has(.site-menu[open]) { overflow: hidden; }`.

**Print:** add `.site-menu` to the print hide list.

- [ ] **Step 6: Run everything to verify it passes**

Run: `npm run verify && npx playwright test`

Expected:
- verify exits 0, with only the placeholder warning;
- all browser tests pass;
- the total is 34 − 4 removed + 4 added = 34. The keyboard test loops over both widths inside a single test.

- [ ] **Step 7: Commit**

```bash
git add -A src tests docs/screenshots
git commit -m "feat: open the site navigation from a menu button at every width"
```

---

### Task 2: Full-screen night-sky menu styling and docs

**Files:**
- Modify: `src/components/Navigation.astro` (orbit SVG contents)
- Modify: `src/styles/global.css` (the `.site-menu[open]` rules from Task 1)
- Modify: `docs/DESIGN_SYSTEM.md` (header and menu paragraph, breakpoint sentence), `README.md:36`
- Test: `tests/browser/portfolio.spec.ts`

**Interfaces:**
- Consumes: `#site-menu`, `.site-menu-top`, `.menu-close`, `.nav-links` and `.menu-orbit` from Task 1.

- [ ] **Step 1: Write the failing tests**

```ts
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
```

- [ ] **Step 2: Run them to verify they fail**

Run: `npm run build && npx playwright test -g "fills the viewport|short landscape|open menu has no detected"`

Expected: FAIL on the first test. There is no star background image, and the link font size is under 24 px. The other two may already pass; they guard the restyle.

- [ ] **Step 3: Style the open menu**

**`.site-menu[open]`:**
- `display: flex; flex-direction: column; inset: 0; padding: 0; border: 0; overflow-y: auto; isolation: isolate`.
- `background-color: var(--page)`.
- The same star and glow `background-image`, `background-size` and `background-repeat` lists as `body`. Move them into custom properties (`--sky-image`, `--sky-size`, `--sky-repeat`) declared on `:root` in `tokens.css`, and use them in both places, so the two stay identical.

**`::backdrop`:** `background: var(--page)`.

**`.site-menu-top`:**
- It reuses `.container` and `.header-inner` sizing, so the wordmark and ✕ sit exactly where the header’s do.
- `.menu-close` looks like `.menu-button`, but in `--accent` with an `--accent` border.

**Open `.nav-links`:**
- `flex: 1; flex-direction: column; justify-content: center; align-items: center; gap: .4rem; padding-block: 2rem 3rem`.
- Links: `font: 300 clamp(1.6rem, 4vw, 2.4rem)/1.3 var(--font-heading); letter-spacing: .03em; text-transform: none; color: var(--ink)`.
- Hover and `[aria-current]` are `--accent`. Remove the underline `::after` in the open state.

**`.menu-orbit`:**
- Draws `<ellipse cx="300" cy="130" rx="280" ry="110" transform="rotate(-8 300 130)"/>` and `<circle cx="560" cy="88" r="4"/>`.
- `position: absolute; left: 50%; top: 50%; width: min(90vw, 760px); max-width: none; transform: translate(-50%, -50%); z-index: -1; pointer-events: none`.
- The ellipse stroke is gold at 45% (`#f5c76b73`), with `fill: none` and `vector-effect: non-scaling-stroke`. The circle fill is `--accent`.

- [ ] **Step 4: Update the docs**

- **`DESIGN_SYSTEM.md`, header paragraph.** Replace it with: the header shows the name and a round ☰ button at every width. ☰ opens a full-screen night-sky menu: the same sky as the page, large Sora Light links centered inside a faint gold orbit, and a gold ✕ in ☰’s place. It is a modal dialog, so Escape closes it, focus returns to ☰ and the page behind is inert and doesn’t scroll. Without JavaScript, the links show as a plain row.
- **`DESIGN_SYSTEM.md`, breakpoint sentence.** Delete “Header and menu behavior uses a consistent 900/901 px breakpoint…”.
- **`README.md:36`.** Change “keyboard mobile navigation” to “keyboard menu navigation”.

- [ ] **Step 5: Run everything to verify it passes**

Run: `npm run verify && npx playwright test`

Expected:
- all pass (37);
- the screenshots are refreshed, and Home still shows the header as name plus ☰.

Then look at the open menu at 360 and 1440 px:
- the links are readable over the orbit;
- the ✕ lines up with where ☰ was.

- [ ] **Step 6: Commit**

```bash
git add -A src tests docs README.md
git commit -m "feat: style the menu as a full-screen night sky and document it"
```
