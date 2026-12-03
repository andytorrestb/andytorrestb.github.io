# Moving Orbit Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the gold orbits on Home and in the open menu move continuously, with these behaviors:
- the satellite whips through perigee and drifts slowly through apogee;
- a speed trail follows it;
- on Home, the ring crosses in front of and behind the name;
- it starts from a random point;
- a pause button stops it, and the choice is remembered.

**Architecture:**
- **`src/lib/orbit.ts`** holds all the orbit math as pure functions. It is unit-tested with `node --test`, and Astro imports it at build time to draw the still rings.
- **`src/components/OrbitLayer.astro`** renders one orbit SVG: a ring or half a ring, an empty trail group and a resting satellite. Home stacks two of these layers around the `h1`, and the menu uses one.
- **`src/scripts/orbit.ts`** is the browser driver. It runs one `requestAnimationFrame` loop, which starts and stops with:
  - whether an orbit is on screen;
  - the menu opening and closing;
  - the reduced-motion setting;
  - the pause button.
- **`src/lib/orbit-pause.ts`** saves the pause choice.

**Tech Stack:** Astro 7, strict TypeScript, plain CSS, Node 24 `node --test` (which imports `.ts` directly through type stripping), and Playwright with `@axe-core/playwright`.

**Spec:** `docs/superpowers/specs/2026-12-02-orbit-animation-design.md`
- The approved mockup has working math for every formula below: `.superpowers/brainstorm/2922-1796259790/content/orbit-ring-shape.html`.
- It is gitignored, so it exists only in this local checkout.

## Global Constraints

- **Motion:**
  - speed ratio **15** (perigee speed ÷ apogee speed);
  - one lap in **45 s**;
  - perigee at the **right** end (`φ = 0`);
  - `φ` **decreases** over time;
  - a trail covering **0.45 s**, with at most **30** segments per orbit.
- **Rings (SVG user units):**

  | Ring | viewBox | Center | rx × ry | Tilt | Satellite r | Ring stroke |
  |---|---|---|---|---|---|---|
  | `hero` | `0 0 280 96` | (140, 48) | 122 × 16 | −12° | 3.5 | `#f5c76b8c` |
  | `menu` | `0 0 600 260` | (300, 130) | 280 × 110 | −8° | 4 | `#f5c76b73` |

  Both ring strokes are 1 px wide with `vector-effect: non-scaling-stroke`.
- **Resting spot:** `φ = 0`.
  - Home: (259.33, 22.63).
  - Menu: (577.28, 91.03).
  - Used for reduced motion, without JavaScript, and for pages loaded while paused.
- **Depth:** `depth = sin φ`.
  - Near side (`depth ≥ 0`): opacity 1, scale `1 + 0.15·depth`.
  - Far side: opacity `1 − 0.5·|depth|`, scale `1 − 0.2·|depth|`.
- **Trail segments.** `age` runs from 0 (now) to 1 (0.45 s ago).
  - Width: `1.3·r·(1 − age) + 0.15`.
  - Opacity: `0.7·(1 − age)^1.6 ×` the depth opacity above.
  - Stroke `--accent`, round caps.
- **Pause button:**
  - accessible name exactly **“Pause orbit animation”** (`t.pauseOrbit`), with its state in `aria-pressed`;
  - stored in `localStorage` key **`orbit-paused`**, value `'1'` while paused and removed when playing;
  - at least 44 × 44 px, and `data-js-only`.
- **No CSS `animation` or `transition`** anywhere in this work. The stars test asserts `document.getAnimations().length === 0`. The stars stay still, and the menu still opens and closes instantly.
- **Node must be able to import `src/lib/*.ts` directly:** no `import`s, enums, namespaces or parameter properties in those files.
- **Git:**
  - Work on branch `orbit-animation`, which is checked out at `51d938b`.
  - Never push or merge to `main`.
  - End every commit message with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Running tests:**
  - Unit tests: `node --test tests/unit/orbit.test.mjs`.
  - Browser tests serve `dist/`, so build first: `npm run build && npx playwright test tests/browser/orbit.spec.ts`.
  - Everything: `npm run verify && npx playwright test`.

## Review Focus

1. **Coming back to a tab after it was hidden:** the satellite carries on from where it was. It doesn't leap or restart. *Task 3 test.*
2. **30 fps and 120 Hz screens:** a lap still takes 45 s. *Task 1 test.*
3. **Turning on reduced motion while the page is open:** the satellite returns to rest, the trail clears and nothing moves. *Task 3 test.*
4. **Blocked storage** (private browsing or disabled storage): the pause button still works on the current page, and nothing throws. *Task 4 unit test.*
5. **Opening and closing the menu several times:** only one frame loop runs (no doubled speed), and each opening starts at a new point. *Task 3 test.*

---

### Task 1: Orbit math

**Files:**
- Create: `src/lib/orbit.ts`
- Test: `tests/unit/orbit.test.mjs`

**Interfaces:**
- Produces (used by Tasks 2–4):

```ts
export interface Ring { width: number; height: number; cx: number; cy: number; rx: number; ry: number; tilt: number /* degrees */; satelliteRadius: number }
export const RINGS: { hero: Ring; menu: Ring };            // values from the Global Constraints table
export const ORBIT: { speedRatio: 15; lapSeconds: 45; perigeeAngle: 0; restAngle: 0; trailSeconds: 0.45; maxTrailSegments: 30 };
export interface RingPoint { x: number; y: number; depth: number }
export function ringPoint(ring: Ring, angle: number): RingPoint;
export function speedAt(angle: number): number;            // relative speed, 1 + k at perigee
export function lapRate(ring: Ring): number;               // scale that makes one lap last ORBIT.lapSeconds
export function advance(ring: Ring, angle: number, seconds: number, rate: number): number; // returns a smaller angle
export function randomStart(random?: () => number): number; // [0, 2π), defaults to Math.random
export function arcPath(ring: Ring, from: number, to: number): string; // SVG path data "M x y L x y …"
export function satelliteLook(depth: number): { scale: number; opacity: number };
export interface TrailSample { time: number /* seconds */; angle: number }
export interface TrailSegment { x1: number; y1: number; x2: number; y2: number; width: number; opacity: number; front: boolean }
export function trailSegments(ring: Ring, history: TrailSample[], now: number): TrailSegment[]; // newest first
```

- [ ] **Step 1: Write the failing tests** in `tests/unit/orbit.test.mjs`

```js
import test from 'node:test';
import assert from 'node:assert/strict';
const load = () => import('../../src/lib/orbit.ts');
const close = (a, b, tol, msg = '') => assert.ok(Math.abs(a - b) <= tol, `${msg} ${a} vs ${b}`);

test('perigee is 15 times faster than apogee', async () => {
  const { speedAt } = await load();
  close(speedAt(0) / speedAt(Math.PI), 15, 1e-9);
});

test('one lap takes 45 seconds at any frame rate, mostly in the slow half', async () => {
  const { RINGS, lapRate, advance } = await load();
  for (const fps of [30, 60, 120]) {
    const rate = lapRate(RINGS.hero);
    let angle = 0, slow = 0;
    for (let i = 0; i < 45 * fps; i++) {
      angle = advance(RINGS.hero, angle, 1 / fps, rate);
      if (Math.cos(angle) < 0) slow += 1 / fps;
    }
    close(angle, -2 * Math.PI, 0.02, `${fps} fps lap`);
    close(slow, 31.6, 0.6, `${fps} fps slow half`);
  }
});

test('the satellite moves with decreasing angle', async () => {
  const { RINGS, lapRate, advance } = await load();
  assert.ok(advance(RINGS.hero, 1, 0.1, lapRate(RINGS.hero)) < 1);
});

test('angle 0 is the right end and the near side is below the center', async () => {
  const { RINGS, ringPoint } = await load();
  const right = ringPoint(RINGS.hero, 0);
  close(right.x, 259.33, 0.01); close(right.y, 22.63, 0.01); close(right.depth, 0, 1e-12);
  const menuRight = ringPoint(RINGS.menu, 0);
  close(menuRight.x, 577.28, 0.01); close(menuRight.y, 91.03, 0.01);
  const near = ringPoint(RINGS.hero, Math.PI / 2), far = ringPoint(RINGS.hero, -Math.PI / 2);
  close(near.depth, 1, 1e-12); close(far.depth, -1, 1e-12);
  assert.ok(near.y > RINGS.hero.cy && far.y < RINGS.hero.cy);
});

test('random starts cover the whole ring', async () => {
  const { randomStart } = await load();
  assert.equal(randomStart(() => 0), 0);
  close(randomStart(() => 0.5), Math.PI, 1e-12);
  const last = randomStart(() => 0.999999);
  assert.ok(last > 6.28 && last < 2 * Math.PI);
});

test('a ring half starts and ends at the two ends of the ring', async () => {
  const { RINGS, ringPoint, arcPath } = await load();
  const d = arcPath(RINGS.hero, 0, Math.PI);
  assert.match(d, /^M/);
  const n = d.match(/-?\d+(\.\d+)?/g).map(Number);
  const right = ringPoint(RINGS.hero, 0), left = ringPoint(RINGS.hero, Math.PI);
  close(n[0], right.x, 0.01); close(n[1], right.y, 0.01);
  close(n.at(-2), left.x, 0.01); close(n.at(-1), left.y, 0.01);
});

test('the satellite grows on the near side and dims on the far side', async () => {
  const { satelliteLook } = await load();
  assert.deepEqual(satelliteLook(0), { scale: 1, opacity: 1 });
  const near = satelliteLook(1), far = satelliteLook(-1);
  close(near.scale, 1.15, 1e-12); close(near.opacity, 1, 1e-12);
  close(far.scale, 0.8, 1e-12); close(far.opacity, 0.5, 1e-12);
});

test('the trail covers the last 0.45 s with at most 30 tapering segments', async () => {
  const { RINGS, ORBIT, ringPoint, trailSegments } = await load();
  const now = 10, history = [];
  for (let i = 0; i <= 240; i++) history.push({ time: now - 1 + i / 240, angle: 1 - i / 240 }); // 240 Hz samples, angle = time-dependent
  const segs = trailSegments(RINGS.hero, history, now);
  assert.ok(segs.length > 0 && segs.length <= ORBIT.maxTrailSegments);
  const newest = ringPoint(RINGS.hero, history.at(-1).angle);
  close(segs[0].x1, newest.x, 1e-9); close(segs[0].y1, newest.y, 1e-9);
  const edge = ringPoint(RINGS.hero, 0.45); // where the satellite was 0.45 s ago
  assert.ok(Math.hypot(segs.at(-1).x2 - edge.x, segs.at(-1).y2 - edge.y) < 3);
  for (let i = 1; i < segs.length; i++) {
    assert.ok(segs[i].width <= segs[i - 1].width && segs[i].opacity <= segs[i - 1].opacity);
  }
  close(segs[0].width, 1.3 * 3.5 + 0.15, 0.05);
  assert.ok(segs.every(s => s.front));
  assert.ok(trailSegments(RINGS.hero, history.map(s => ({ ...s, angle: -s.angle - 0.1 })), now).every(s => !s.front));
  assert.deepEqual(trailSegments(RINGS.hero, [{ time: 9, angle: 1 }, { time: 9.1, angle: 0.9 }], now), []);
});
```

- [ ] **Step 2: Run them to verify they fail**

Run: `node --test tests/unit/orbit.test.mjs`
Expected: all 8 fail with `ERR_MODULE_NOT_FOUND` for `src/lib/orbit.ts`.

- [ ] **Step 3: Implement `src/lib/orbit.ts`**

The formulas, with `θ` as the tilt in radians and `k = (15 − 1)/(15 + 1) = 0.875`:
- **`ringPoint`:**
  - `x = cx + rx·cos φ·cos θ − ry·sin φ·sin θ`
  - `y = cy + rx·cos φ·sin θ + ry·sin φ·cos θ`
  - `depth = sin φ`
- **`speedAt`:** `sqrt(1 + k² + 2k·cos(φ − perigeeAngle))`
- **`lapRate`:**
  - Arc stretch: `stretch(φ) = hypot(rx·sin φ, ry·cos φ)`.
  - Rate: `Σ stretch(φ)/speedAt(φ)·Δφ`, summed over 720 midpoints of the circle, then divided by `lapSeconds`.
- **`advance`:**
  - Split `seconds` into `max(1, ceil(seconds·240))` equal substeps.
  - In each substep, do `φ −= rate·speedAt(φ)/stretch(φ)·dt`.
- **`randomStart`:** `random()·2π`.
- **`arcPath`:** 181 evenly spaced points from `from` to `to`, written to 2 decimal places.
- **`satelliteLook`:** uses the depth rule in Global Constraints.
- **`trailSegments`:**
  - Keep the samples no older than `trailSeconds`.
  - If more than `maxTrailSegments + 1` remain, thin them to `maxTrailSegments + 1`, evenly by index, always keeping the newest and the oldest.
  - Join neighbors newest-first.
  - Width and opacity follow Global Constraints, using the age of each segment’s newer end. The newest segment therefore starts at full width.
  - `front` is the depth sign of the segment’s newer end.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `node --test tests/unit/orbit.test.mjs && npm run check`
Expected: 8 pass, 0 fail, and `astro check` reports 0 errors.

- [ ] **Step 5: Commit**

```bash
git add src/lib/orbit.ts tests/unit/orbit.test.mjs
git commit -m "feat: add orbit math for perigee and apogee motion"
```

---

### Task 2: The still split ring on Home, and a shared orbit layer

**Files:**
- Create: `src/components/OrbitLayer.astro`
- Modify: `src/pages/index.astro:19-22` (the hero `svg`)
- Modify: `src/components/Navigation.astro:26-29` (the menu `svg`)
- Modify: `src/styles/global.css:69-71` (menu orbit) and `:79-81` (hero orbit)
- Test:
  - `tests/browser/portfolio.spec.ts`
  - create `tests/browser/orbit.spec.ts`

**Interfaces:**
- **Consumes** from Task 1: `RINGS`, `ORBIT`, `ringPoint`, `arcPath`.
- **Produces** (used by Tasks 3–4): `<OrbitLayer ring="hero" | "menu" layer="back" | "front" | "whole" class="…" />`. It renders:

```html
<svg class="{class}" viewBox="0 0 {width} {height}" data-orbit="{ring}" data-layer="{layer}" aria-hidden="true" focusable="false">
  <path class="orbit-ring" d="…" />   <!-- back: arcPath(π, 2π) · front: arcPath(0, π) · whole: arcPath(0, 2π) -->
  <g class="orbit-trail"></g>
  <circle class="orbit-satellite" cx="…" cy="…" r="{satelliteRadius}" opacity="…" />  <!-- at ringPoint(restAngle); opacity "0" on back, "1" otherwise -->
</svg>
```

- **Home:** `.hero-name` contains, in this order, `<OrbitLayer ring="hero" layer="back" class="hero-orbit" />`, the `h1`, and then `<OrbitLayer ring="hero" layer="front" class="hero-orbit" />`.
- **Menu:** `<OrbitLayer ring="menu" layer="whole" class="menu-orbit" />` takes the place of today’s `svg`.

- [ ] **Step 1: Write the failing tests**

**In `portfolio.spec.ts`:**
- **Rename** `the night sky is a static page background behind a transparent header` to `the stars are a static page background behind a transparent header`. Keep its assertions unchanged.
- **In** `the home hero circles the name with a decorative gold orbit`:
  - point `orbit` at `.home-hero svg.hero-orbit[data-layer="back"]`;
  - before the box checks, add:

```ts
await expect(page.locator('.home-hero svg.hero-orbit')).toHaveCount(2);
```

- **In** `printed pages are black on white without the night sky`, replace `await expect(page.locator('.hero-orbit')).toBeHidden();` with:

```ts
await expect(page.locator('.hero-orbit:visible')).toHaveCount(0);
```

**Create `tests/browser/orbit.spec.ts`:**

```ts
import { test, expect, type Page } from '@playwright/test';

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
```

- [ ] **Step 2: Run them to verify they fail**

Run: `npm run build && npx playwright test tests/browser/orbit.spec.ts -g "near half|without JavaScript"`
Expected: both fail. There is no `[data-layer]` SVG yet.

- [ ] **Step 3: Create `OrbitLayer.astro` and use it on Home and in the menu**

Its props are `{ ring: 'hero' | 'menu'; layer: 'back' | 'front' | 'whole'; class?: string }`. All geometry is computed in the frontmatter from `src/lib/orbit.ts`.

- [ ] **Step 4: Update the styles in `global.css`**
  - **`.hero-orbit`** keeps today’s position and size. Drop its `z-index`, then add `.hero-orbit[data-layer="back"] { z-index: -1; }` and `.hero-orbit[data-layer="front"] { z-index: 1; }`.
  - **`.orbit-ring`:** `fill: none; stroke-width: 1; vector-effect: non-scaling-stroke`. The stroke is `#f5c76b8c` under `.hero-orbit` and `#f5c76b73` under `.menu-orbit`.
  - **Satellite and trail:** `.orbit-satellite { fill: var(--accent); }` and `.orbit-trail line { stroke: var(--accent); stroke-linecap: round; }`.
  - **Remove** the old `.hero-orbit ellipse/circle` and `.menu-orbit ellipse/circle` rules.
  - **Print:** the existing `.hero-orbit { display: none; }` print rule now covers both layers.

- [ ] **Step 5: Run the tests to verify they pass**

Run: `npm run build && npx playwright test`
Expected:
- every test passes, including the two new ones and the three updated ones;
- the 360–1440 px no-horizontal-overflow tests still pass.

- [ ] **Step 6: Commit**

```bash
git add src/components/OrbitLayer.astro src/pages/index.astro src/components/Navigation.astro src/styles/global.css tests/browser/portfolio.spec.ts tests/browser/orbit.spec.ts
git commit -m "feat: draw the home orbit in front of and behind the name"
```

---

### Task 3: Motion

**Files:**
- Create: `src/scripts/orbit.ts`
- Modify: `src/scripts/site.ts:5-13` (menu open and close)
- Modify: `src/styles/global.css` (the hidden-until-placed rule)
- Test: `tests/browser/orbit.spec.ts`

**Interfaces:**
- **Consumes:**
  - from Task 1: `RINGS`, `ORBIT`, `ringPoint`, `lapRate`, `advance`, `randomStart`, `satelliteLook`, `trailSegments`, `TrailSample`;
  - from Task 2: the `svg[data-orbit][data-layer]` markup.
- **Produces** (used by Task 4):

```ts
export interface OrbitControls { menuOpened(): void; menuClosed(): void }
export function initOrbits(): OrbitControls;
```

- **Satellite and trail elements.**
  - The script writes `cx`, `cy`, `r` (`satelliteRadius × scale`) and `opacity` on the `.orbit-satellite` circles. On Home, the layer that isn’t holding the satellite gets `opacity="0"`.
  - Each `g.orbit-trail` gets 30 `<line>` elements, created once. Their `x1`, `y1`, `x2`, `y2`, `stroke-width` and `opacity` are updated each frame, and unused lines get `opacity="0"`.
- **`data-placed`:** the script adds this attribute to each orbit SVG once it has positioned that SVG’s satellite.

- [ ] **Step 1: Write the failing tests** in `tests/browser/orbit.spec.ts`

Add these helpers next to `satellite`:

```ts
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
```

Add these tests. Each one’s assertions:

| Test | Setup | Assertions |
|---|---|---|
| `the home satellite keeps orbiting with a trail` | `goto('/')` | Both hero SVGs get `[data-placed]`. The position moves by more than 0.01 over 600 ms. `visibleTrail(page,'hero')` has more than 0 lines. |
| `reduced motion keeps the orbit still at its resting spot` | `emulateMedia({ reducedMotion: 'reduce' })`, then `goto('/')` | The position is close to (259.33, 22.63) (`toBeCloseTo(…, 1)`). It hasn’t moved after 1000 ms. The visible trail count is 0. |
| `turning on reduced motion stops the orbit and returns it to rest` | `goto('/')`, wait 300 ms, then `emulateMedia({ reducedMotion: 'reduce' })` | Within 200 ms the position is close to (259.33, 22.63). It hasn’t moved after another 500 ms. The visible trail count is 0. |
| `the satellite stays hidden until the script places it` | Stop the site script from running: `page.route('**/_astro/**/*.js', r => r.abort())`. Also route `http://127.0.0.1:4321/` through `route.fetch()`, then `route.fulfill({ response, body })` with every `<script type="module"…>…</script>` removed (`/<script type="module"[\s\S]*?<\/script>/g`). Astro currently inlines the site script. Then `goto('/')`. | `getComputedStyle` of `.hero-orbit[data-layer="front"] .orbit-satellite` has `visibility` `hidden`. The inline `data-js` flag script is not a module, so it still runs. |
| `the menu satellite moves while the menu is open` | `goto('/about/')`, then click **Menu** | The `menu` satellite moves by more than 0.01 over 600 ms. |
| `reopening the menu runs one loop from a new start each time` | `countFrames`, `goto('/about/')`, then open and close the menu 4 times (Menu, then **Close menu**), recording the `menu` position right after each opening. Open it again, then set `__frames = 0`. | The 4 recorded positions aren’t all equal. After 1000 ms, `__frames` is ≤ 75. |
| `no frames run while no orbit is visible, and the orbit carries on when it returns` | `countFrames`, then `goto('/')`. Scroll `#contact` into view, wait 300 ms, read the hero position `a`, then set `__frames = 0`. | After 1000 ms, `__frames` is 0. Scroll to the top, then read `b`: `moved(a, b) < 16`. |
| `a hidden tab freezes the orbit and it carries on when shown again` | `goto('/')`, `setTabHidden(page, true)`, wait 100 ms, read `a` | After 800 ms the position still equals `a`. Then `setTabHidden(page, false)` and wait 600 ms: the position `c` has `0.01 < moved(a, c) < 16`. |

The bound of 16 is the farthest the Home satellite can travel in 0.75 s (21.7 units/s at perigee). A restart or a leap would almost always exceed it.

- [ ] **Step 2: Run them to verify they fail**

Run: `npm run build && npx playwright test tests/browser/orbit.spec.ts`
Expected:
- the 8 new tests fail (nothing moves yet; `data-placed` is missing; the hidden-until-placed rule doesn’t exist);
- the Task 2 tests still pass.

- [ ] **Step 3: Implement `initOrbits()` in `src/scripts/orbit.ts`**

These requirements aren’t pinned down by the tests above:
- **One loop.** All orbits share a single `requestAnimationFrame` loop. It is scheduled only while at least one orbit is active:
  - Home: the `.hero-name` is intersecting (`IntersectionObserver`), `!document.hidden`, and reduced motion is off;
  - menu: between `menuOpened()` and `menuClosed()`, with reduced motion off.
- **Each frame.** `dt = min(0.1, elapsed seconds)`, and it is 0 on the first frame after any (re)start. The frame then:
  1. advances each active orbit’s angle with `advance(ring, angle, dt, lapRate(ring))`, computing the rate once per ring;
  2. pushes `{ time: now / 1000, angle }` onto that orbit’s history, dropping samples older than the trail;
  3. draws the satellite with `satelliteLook(depth)`, in the front layer when `depth ≥ 0` and in the back layer otherwise;
  4. draws `trailSegments()` into the layer its `front` flag picks. The menu ignores `front` and uses its single layer.
- **Start.**
  - Home: `randomStart()` at init.
  - Menu: `randomStart()` on every `menuOpened()`.
  - Both clear their history when they start.
  - **Synchronous placement.** `initOrbits()` and `menuOpened()` position the satellite right away, before the next frame, and set `data-placed`. The tests read the position immediately after the menu opens.
- **Pages without a hero** (every page but Home) run only the menu orbit.
- **Reduced motion.** Read `matchMedia('(prefers-reduced-motion: reduce)')` and listen for `change`. While it matches, place every satellite at `ORBIT.restAngle` with the depth-0 look, clear the trails and run no loop. When it stops matching, Home restarts from rest (and the menu too, if it’s open).
- **Hidden tab and resuming.** On `visibilitychange`, stop or restart the loop. When an orbit comes back on screen or the tab is shown again, it keeps its angle.
- **`data-placed`.** Set it on an orbit’s SVGs after their first placement, including a placement at rest.

- [ ] **Step 4: Hook up the menu in `src/scripts/site.ts`**
  - Call `const orbits = initOrbits();` once.
  - Call `orbits.menuOpened()` right after `menu.showModal()`.
  - Call `orbits.menuClosed()` in the existing `close` listener.

- [ ] **Step 5: Add the hidden-until-placed rule to `global.css`**

```css
@media (prefers-reduced-motion: no-preference) {
  html[data-js] svg[data-orbit]:not([data-placed]) .orbit-satellite { visibility: hidden; }
}
```

- [ ] **Step 6: Run the tests to verify they pass**

Run: `npm run build && npx playwright test`
Expected:
- every test passes;
- the stars test still sees `getAnimations().length === 0`;
- the menu axe test still passes.

- [ ] **Step 7: Commit**

```bash
git add src/scripts/orbit.ts src/scripts/site.ts src/styles/global.css tests/browser/orbit.spec.ts
git commit -m "feat: move the orbit satellite through perigee and apogee"
```

---

### Task 4: Pause button and docs

**Files:**
- Create:
  - `src/lib/orbit-pause.ts`
  - `src/components/OrbitPauseButton.astro`
- Modify:
  - `src/data/ui.ts`: add `pauseOrbit: 'Pause orbit animation'`
  - `src/pages/index.astro`: add the button as the last child of `section.home-hero`, after `.hero-content`
  - `src/components/Navigation.astro`: add the button inside the dialog, after `nav` and the orbit
  - `src/scripts/orbit.ts`: add pausing
  - `src/scripts/site.ts`: wire up the button
  - `src/styles/global.css`: button styles, the reduced-motion hide, and `.orbit-pause` in the print hide list at line 315
  - `docs/DESIGN_SYSTEM.md`
- Test:
  - `tests/unit/orbit.test.mjs`
  - `tests/browser/orbit.spec.ts`
  - `tests/browser/portfolio.spec.ts`

**Interfaces:**
- **Consumes** from Task 3: `initOrbits`, `OrbitControls`.
- **Produces:**

```ts
// src/lib/orbit-pause.ts
export const ORBIT_PAUSE_KEY = 'orbit-paused';
export function readOrbitPaused(storage: Pick<Storage, 'getItem'> | null): boolean;
export function writeOrbitPaused(storage: Pick<Storage, 'setItem' | 'removeItem'> | null, paused: boolean): void;
// src/scripts/orbit.ts — extends Task 3
export interface OrbitControls { menuOpened(): void; menuClosed(): void; setPaused(paused: boolean): void }
export function initOrbits(options?: { paused?: boolean }): OrbitControls;
```

- **`<OrbitPauseButton />`** renders `<button class="orbit-pause" type="button" aria-label={t.pauseOrbit} aria-pressed="false" data-orbit-pause data-js-only>`. It holds two `aria-hidden` icons: two pause bars and a play triangle, drawn in `currentColor`.

- [ ] **Step 1: Write the failing unit test** in `tests/unit/orbit.test.mjs`

```js
test('the pause choice is remembered, and blocked storage is ignored', async () => {
  const { ORBIT_PAUSE_KEY, readOrbitPaused, writeOrbitPaused } = await import('../../src/lib/orbit-pause.ts');
  assert.equal(ORBIT_PAUSE_KEY, 'orbit-paused');
  const map = new Map();
  const storage = { getItem: k => map.get(k) ?? null, setItem: (k, v) => map.set(k, v), removeItem: k => map.delete(k) };
  assert.equal(readOrbitPaused(storage), false);
  writeOrbitPaused(storage, true);
  assert.equal(map.get('orbit-paused'), '1'); assert.equal(readOrbitPaused(storage), true);
  writeOrbitPaused(storage, false);
  assert.equal(map.has('orbit-paused'), false);
  const blocked = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); }, removeItem() { throw new Error('blocked'); } };
  assert.equal(readOrbitPaused(blocked), false);
  assert.doesNotThrow(() => writeOrbitPaused(blocked, true));
  assert.equal(readOrbitPaused(null), false);
  assert.doesNotThrow(() => writeOrbitPaused(null, true));
});
```

- [ ] **Step 2: Write the failing browser tests**

**In `portfolio.spec.ts`:**
- In the no-JavaScript test and in the print test, add:

```ts
await expect(page.locator('.orbit-pause:visible')).toHaveCount(0);
```

**In `orbit.spec.ts`:** let `pause = page.getByRole('button', { name: 'Pause orbit animation', exact: true })`.

| Test | Steps and assertions |
|---|---|
| `the pause button stops both orbits and the choice is remembered` | 1. `goto('/')`, then click `pause`. It has `aria-pressed` `true`. Wait 600 ms: the hero position doesn’t change over 800 ms, and `visibleTrail(page,'hero')` has 0 lines.<br>2. `page.reload()`. `pause` is pressed, and the hero is at about (259.33, 22.63).<br>3. `goto('/about/')` and open the menu. `pause` is pressed, and the `menu` satellite is at about (577.28, 91.03) and doesn’t move over 600 ms.<br>4. Click `pause`. It has `aria-pressed` `false`, and the menu satellite moves by more than 0.01 over 600 ms. |
| `the pause button follows Learn more, and the menu links, in tab order` | 1. On `/`, focus the **Learn more** link and press Tab: `pause` is focused.<br>2. Open the menu, focus the **Contact** menu link and press Tab: `pause` is focused. |
| `the pause button is hidden when the system asks for less motion` | `emulateMedia({ reducedMotion: 'reduce' })`, then `goto('/')`: `.orbit-pause:visible` has a count of 0. Open the menu: still 0. |

- [ ] **Step 3: Run them to verify they fail**

Run: `node --test tests/unit/orbit.test.mjs; npm run build && npx playwright test -g "pause|without JavaScript|printed pages"`
Expected:
- the unit test fails with `ERR_MODULE_NOT_FOUND`;
- the three new browser tests fail because there is no button;
- the no-JavaScript and print tests still pass, since their new line holds trivially before the button exists.

- [ ] **Step 4: Implement `orbit-pause.ts`, `OrbitPauseButton.astro` and the `t.pauseOrbit` string**

Wrap every storage call in `try`/`catch`. Only `'1'` reads as paused.

- [ ] **Step 5: Add pausing to `src/scripts/orbit.ts`**
  - `setPaused(true)` freezes each satellite at its current angle and adds no new history samples. The loop keeps drawing until the trail has aged out (0.45 s), then stops.
  - `setPaused(false)` resumes from the frozen angle, with `dt = 0` on its first frame.
  - `initOrbits({ paused: true })` places the satellites at `ORBIT.restAngle`. While paused, `menuOpened()` shows the menu satellite at rest.

- [ ] **Step 6: Wire it up in `src/scripts/site.ts`**
  - Get storage through a guarded `try { localStorage } catch { null }`.
  - Pass `readOrbitPaused(storage)` to `initOrbits`.
  - Set every `[data-orbit-pause]` button’s `aria-pressed` to match.
  - Each button click:
    1. flips the state;
    2. calls `writeOrbitPaused`;
    3. updates every button;
    4. calls `orbits.setPaused`.

- [ ] **Step 7: Style the button in `global.css`**
  - **Look:** `.orbit-pause` uses the `.menu-button` look: 44 × 44 px, round, a `--surface-border` hairline, `--ink` icon, gold on hover.
  - **Icons:** show the play icon only when `[aria-pressed="true"]`, and the pause icon otherwise.
  - **Home position:** `position: absolute` at `right: var(--gutter); bottom: 1.5rem` inside `.home-hero`, which is already `position: relative`.
  - **Menu position:** in normal flow at the end of the open dialog, with `align-self: flex-end` and margins matching the gutter. On a 640 × 360 screen it then sits after the links instead of over them.
  - **Reduced motion:** add `@media (prefers-reduced-motion: reduce) { .orbit-pause { display: none; } }`.
  - **Print:** add `.orbit-pause` to the print `display: none !important` list.

- [ ] **Step 8: Run the tests to verify they pass**

Run: `node --test tests/unit/orbit.test.mjs && npm run build && npx playwright test`
Expected:
- 9 unit tests pass;
- every browser test passes, including the axe checks on Home and with the menu open, and `all menu links stay reachable on a short landscape screen`.

- [ ] **Step 9: Update `docs/DESIGN_SYSTEM.md`**
  - **Opening summary:** a still star field and a moving gold orbit.
  - **“Color” section:**
    - the Home ring cuts across the name, with the near half in front and the far half behind;
    - the satellite moves 15× faster at perigee (right) than at apogee (left), one lap per 45 s, with a speed trail;
    - it starts at a random point;
    - the menu orbit moves the same way, behind the links.
  - **Accessibility:** reduced motion and no JavaScript show the still orbit, and the remembered pause button stops it for anyone. Add “orbit motion, reduced motion and the pause button” to the list of what the tests cover.
  - **Closing sentence:** replace “No animations, tracking scripts…” with “The orbit is the site’s only animation; no tracking scripts, borrowed personal photos, invented credentials or reference-owner content were added.”

- [ ] **Step 10: Verify everything and look at it**

Run: `npm run verify && npx playwright test`
Expected: unit, content, check, build and output checks all pass, along with every browser test.

Then use a short Playwright script against `npm run preview` to screenshot Home and the open menu at 360 and 1440 px. Check that:
- the name and links read clearly;
- the ring halves meet without a gap;
- the pause button doesn’t crowd “Learn more”.

- [ ] **Step 11: Commit**

```bash
git add src/lib/orbit-pause.ts src/components/OrbitPauseButton.astro src/data/ui.ts src/pages/index.astro src/components/Navigation.astro src/scripts/orbit.ts src/scripts/site.ts src/styles/global.css docs/DESIGN_SYSTEM.md tests/unit/orbit.test.mjs tests/browser/orbit.spec.ts tests/browser/portfolio.spec.ts
git commit -m "feat: add a remembered pause button for the orbit and document the motion"
```
