# Moving orbit: perigee and apogee

Status: draft for owner approval · Builds on the full-screen menu (`main` at `57fb351`)

## Why

The owner wants the gold orbits to move, for **polish first and a touch of realism**. After comparing moving mockups, they chose a satellite that orbits continuously and changes speed the way a real orbit does: it whips through perigee and drifts slowly through apogee. The speeds only need to be roughly right, not exact physics. On the home page the owner also wants the ring to read as three-dimensional, with one half passing in front of the name and the other behind it, like a ring around a planet.

The two orbits in scope:
- the hero orbit around “Andy Torres” on Home (`src/pages/index.astro`);
- the orbit behind the links in the open full-screen menu (`src/components/Navigation.astro`).

This reverses the site’s earlier “no decorative motion” rule, deliberately and for the orbit only.

The approved mockup is in `.superpowers/brainstorm/2922-1796259790/content/orbit-ring-shape.html`. It is gitignored, but it works and is the reference for the motion, the trail and the depth effect.

## Goals

- **Continuous orbit in both places.** The satellite never stops while the orbit is on screen.
- **Perigee and apogee.**
  - The satellite is **15× faster at perigee** than at apogee.
  - **One lap takes 45 seconds.**
  - Perigee is the **right** end of the ring and apogee the left. About 32 s of each lap is spent in the slow (left) half and about 13 s in the fast (right) half.
- **Speed trail.** A short, tapering gold streak follows the satellite. It covers a fixed slice of time, so it stretches out through perigee and almost disappears at apogee. This is what makes the change in speed easy to see.
- **Depth on Home.**
  - The ring is reshaped so it cuts across the name (option C in the mockup).
  - Its near (lower) half is drawn in front of the name and its far (upper) half behind it.
  - The satellite and its trail follow the same rule. On the far side the satellite also dims and shrinks a little.
- **A random start.** Each page load, and each time the menu opens, the satellite starts at a random point on the ring.
- **Still for people who ask for less motion,** and still without JavaScript.
- **A pause button for everyone else,** remembered across pages, so the site keeps meeting WCAG 2.2 AA.

## Non-goals

- Moving anything else: the stars stay still, and the menu still opens and closes instantly.
- Splitting the menu’s ring in front of and behind the links. The menu keeps today’s ring shape.
- Exact orbital mechanics. The speed rule only approximates a real orbit.
- The draw-in opening (mockups A and C from the first round). The owner moved past it.
- Controls for visitors to change speed or shape.

## Anti-goals

The change fails, even if the orbit moves, if any of these happen:
- the name or the menu links become harder to read;
- the motion stutters, jumps (after switching tabs, scrolling back up, or on 120 Hz screens) or drifts from 45 s per lap;
- visitors whose system asks for reduced motion still see movement;
- the script keeps working while nobody can see the orbit (scrolled away, tab hidden, menu closed), draining battery;
- without JavaScript, the orbit looks broken: a missing or misplaced satellite, or a gap in the ring;
- printed pages show the orbit.

## Approaches

1. **A small script that moves the satellite frame by frame (chosen).** The approved mockup, cleaned up. The speed rule, the positions and the random start live in a pure math module with unit tests. A short driver redraws the satellite and its trail on each animation frame. It reproduces exactly what the owner approved, and the settings are in one place. The costs are a few kilobytes of script, which runs only while an orbit is visible, and a reduced-motion check of its own, because the site’s CSS reduced-motion rule doesn’t stop scripts.
2. **Browser-run keyframes** (CSS `offset-path` or SVG `animateMotion` with the uneven speed baked in). This needs no script each frame, and the existing reduced-motion rule would cover it. But the trail would become a row of separate “ghost” dots instead of a smooth streak. The in-front/behind swap would need two satellites kept in sync, the random start still needs a script, any change to the speeds means regenerating the keyframes, and Safari’s support for path animation in SVG is uneven.
3. **Canvas.** Dropped. It is less crisp than the current SVG, and layering in front of and behind the name would need two canvases.

## Design

### Orbit math (`src/lib/orbit.ts`, new)

Pure functions with no DOM access, so they can be unit-tested and used both at build time and in the browser.

- **Settings, in one exported object:** speed ratio `15`, lap `45` s, perigee on the `right`, trail length `0.45` s.
- **Ring geometry.** A ring is an ellipse with a center, radii, a tilt and an SVG `viewBox`. A point on the ring is found from an angle `φ`:
  - `φ = 0` is the right end and `φ = π` the left end;
  - `depth = sin φ` runs from −1 at the far (top) side to +1 at the near (bottom) side.
- **The two rings:**

  | Ring | viewBox | Center | Radii | Tilt | Satellite radius |
  |---|---|---|---|---|---|
  | Home (new shape C) | `0 0 280 96` | (140, 48) | 122 × 16 | −12° | 3.5 |
  | Menu (unchanged) | `0 0 600 260` | (300, 130) | 280 × 110 | −8° | 4 |

- **Speed rule.** Speed along the ring is `sqrt(1 + k² + 2k·cos(φ − φ_perigee))` with `k = (ratio − 1)/(ratio + 1)`. For a ratio of 15, `k = 0.875`, which gives exactly 15× between perigee and apogee. This is the shape of a real orbit’s speed curve, applied to our ellipse.
- **Lap time.** The speed is scaled so one full lap takes exactly 45 s. The scale comes from integrating arc length ÷ speed around the ring.
- **Direction.** `φ` decreases over time. The satellite crosses the near side, in front of the name, from left to right.
- **Advancing.** A function moves `φ` forward by a time step. It takes small substeps so the fast swing around perigee stays smooth.
- **Random start.** A function picks a start angle evenly around the ring. It takes an injectable random source for tests.
- **Arc paths.** A function returns SVG path data for part of the ring. It is used to draw the Home ring as two halves.

### Markup

**Home hero** (`src/pages/index.astro`). The single `svg.hero-orbit` becomes two layers with the same `viewBox` and position:
- **The back layer**, before the `h1`, draws the far half of the ring (`φ` from π to 2π). It also holds the satellite and the trail while they’re on the far side.
- **The front layer**, after the `h1`, draws the near half (`φ` from 0 to π). It holds the satellite and the trail while they’re on the near side.
- **Built at build time.** Both halves are path data computed in the Astro frontmatter from `src/lib/orbit.ts`, so the page is correct before any script runs.
- **The resting satellite.** The markup shows it at rest at the right end of the ring (`φ = 0`), at full size and brightness. That is the no-JavaScript and reduced-motion look.
- **Hidden from assistive technology.** Both layers keep `aria-hidden="true"` and `focusable="false"`.

**Menu** (`src/components/Navigation.astro`). The menu orbit keeps its ellipse and a single layer behind the links. It gets a trail group, and its satellite starts at rest at the right end.

Each orbit SVG says which ring it uses, for example `data-orbit="hero-back"`, `"hero-front"` and `"menu"`, so the script can find it.

### Motion (`src/scripts/orbit.ts`, new, imported from `src/scripts/site.ts`)

- **Running.**
  - One `requestAnimationFrame` loop moves the satellite by the real time elapsed, so the lap is 45 s on every screen refresh rate.
  - It updates only attributes: the satellite’s position, size and opacity, and the trail segments. It never rebuilds the SVG.
  - The time step is clamped (about 0.1 s), so a stalled frame can’t make the satellite jump.
- **Depth on Home.**
  - **Near side** (`depth ≥ 0`): the satellite is drawn in the front layer at full opacity, with its radius scaled up to 1.15× at the nearest point.
  - **Far side:** it is drawn in the back layer, with opacity down to 0.5 and radius down to 0.8× at the farthest point.
  - Trail segments switch layers by the same rule.
- **Depth in the menu.** The satellite dims and shrinks the same way, but it always stays in the single layer behind the links.
- **The trail.**
  - It shows where the satellite was over the last 0.45 s, as short segments that taper from about 1.3× the satellite’s radius to nearly nothing and fade with age.
  - The number of segments stays bounded, at about 30, on any refresh rate.
  - It sits under the satellite in the same layer.
- **Start.**
  - Home: a random start angle on every page load.
  - Menu: a new random start angle each time the menu opens.
  - No jump on load. When JavaScript is on and reduced motion is off, the resting satellite stays hidden until the script has placed it at its random start. A pre-paint rule keyed on `html[data-js]` inside `@media (prefers-reduced-motion: no-preference)` does this. Visitors never see the satellite leap from the right end to its start.
- **When it runs.**
  - Home runs only while the hero is on screen (an `IntersectionObserver`) and the tab is visible.
  - The menu runs only while the dialog is open.
  - When nothing is visible, no frame loop is scheduled at all. When the orbit becomes visible again, the satellite carries on from where it was.
- **Reduced motion.**
  - The script reads `prefers-reduced-motion` and listens for changes. When it is set, nothing runs: the satellite sits at its resting spot and no trail shows.
  - If the setting turns on while the orbit is moving, the satellite returns to rest and the trail clears.
- **Without JavaScript.** The page shows the build-time markup: the split ring with the satellite at rest. The menu orbit is already hidden in the no-JavaScript menu.

### Pause button (owner’s choice)

WCAG 2.2.2, “Pause, Stop, Hide”, requires a way to pause moving content that starts on its own, lasts more than 5 seconds and sits next to other content. The site claims WCAG 2.2 AA, and the reduced-motion setting alone doesn’t strictly meet this rule. The owner chose a small pause button over relying on reduced motion only.

- **Where it is.** A quiet round button in the bottom-right corner of the Home hero. A matching one sits in the bottom-right of the open menu, so the menu orbit can be paused on every page, not just Home.
- **What it looks like.** The same style as ☰: about 44 px, round, a `--surface-border` hairline, starlight icon, gold on hover and a gold focus ring. The icon is ⏸ while the orbit moves and ▶ while it’s paused.
- **How it’s announced.** The label stays “Pause orbit animation”, and `aria-pressed="true"` marks the paused state.
- **Remembered.** Pausing or playing applies to both orbits, on every page and on later visits. It is saved in `localStorage` under one key. If storage is unavailable, the button still works for the current page.
- **Paused.** The satellite freezes where it is and the trail fades out. On a page loaded while paused, the satellite sits at its resting spot (the right end), and opening the menu shows it at rest too.
- **Hidden** when nothing would move:
  - without JavaScript, through the existing `data-js-only` rule;
  - when the system asks for reduced motion, through a CSS media query.
- **Tab order.** In the hero, the button comes after “Learn more”. In the menu, it comes after the links.

### Styles (`src/styles/global.css`)

- **The Home layers.** Both are positioned exactly like today’s `.hero-orbit`: centered, 128% of the name’s width, `pointer-events: none`. The back layer sits under the `h1` (`z-index: -1`) and the front layer over it (`z-index: 1`). Both stay inside `.hero-name`’s existing isolation.
- **The ring halves.** They keep today’s stroke: gold at about 55%, 1 px, `vector-effect: non-scaling-stroke`. The two halves must meet at both ends without a visible gap or overlap.
- **The trail and satellite** are filled or stroked in `--accent`, and the trail has round line caps.
- **Print** hides both Home layers. Today’s rule only matches `.hero-orbit`, so make sure it covers the front layer too.

### Tests

**Unit tests** (`tests/unit/orbit.test.mjs`, new):
- The speed at perigee is 15× the speed at apogee, within a small tolerance.
- Advancing in small steps for 45 s brings the satellite back to its start angle (one lap), and the time spent in the left half is about 32 s.
- The satellite moves with decreasing `φ`.
- Points at the near side have positive depth, and the right end is `φ = 0`.
- The random start covers the whole ring when given different random inputs.
- The arc paths start and end at the ring’s two ends.

**Browser tests** (`tests/browser/portfolio.spec.ts`):
- **Update every test that locates `.hero-orbit`.** It now matches two elements, so Playwright’s strict mode would fail. The tests are “the home hero circles the name…” and the print test, which must check that both layers are hidden.
- **Keep** “the night sky is a static page background…”, and rename it to make clear the *stars* are static. Its `getAnimations()` check still holds, because the orbit doesn’t use CSS animations.
- **Add:**
  - On Home, the satellite’s position changes within half a second.
  - With reduced motion emulated, the satellite doesn’t move over a second, sits at the right end of the ring, and shows no trail.
  - The near half of the ring is drawn above the name: the front layer stacks above the `h1`.
  - When the menu is open, its satellite moves.
  - Without JavaScript, both Home ring halves and the resting satellite are visible, and no pause button shows.
  - **The pause button:**
    - Pressing it sets `aria-pressed="true"` and stops the satellite over the next second.
    - The pause carries over to another page’s menu and survives a reload.
    - Pressing it again starts the motion again.
    - It is hidden when reduced motion is emulated.
  - The existing axe checks, on Home and with the menu open, still pass with the pause button present.

### Docs

- **`docs/DESIGN_SYSTEM.md`:**
  - Opening summary: the stars are still and the orbit moves.
  - “Color” section: describe the Home ring crossing the name in front and behind, the perigee/apogee motion and the trail. Mention the menu’s moving satellite.
  - Accessibility: reduced motion and no-JavaScript show the still orbit, and the pause button (remembered across pages) stops it for anyone.
  - Replace the closing “No animations … were added” sentence.
- **`docs/CONTENT_GUIDE.md`** needs no change. It only says the orbit sits above an approved hero photo, which stays true.

## Calls I made (owner can correct)

1. **The satellite starts at an evenly random point along the ring,** not a random moment in time. Picking by time would start about 70% of visits in the slow half. Picking by position starts about half of them on the fast side.
2. **The satellite rests at the right end of the ring** (perigee) for reduced motion and without JavaScript, at full size and brightness.
3. **The menu orbit uses the same 15× and 45 s,** and a new random start each time it opens.
4. **The satellite dims and shrinks on the far side** in the menu too, for consistency, even though it never passes in front of the links.
5. **The orbit carries on where it left off** after being scrolled away or hidden, rather than jumping ahead or restarting.
6. **The satellite is hidden until it is placed** when the orbit will move, so it never jumps from its resting spot to the random start (added after reading the design through as the builder).
7. **The open menu gets its own pause button,** matching the hero’s and sharing the same remembered setting. Without it, visitors on pages other than Home would have no way to pause the menu orbit.
8. **The pause button keeps one label** (“Pause orbit animation”) and uses `aria-pressed` for its state, with the icon switching between ⏸ and ▶.

## Left to the builder

- The exact data structure for the trail history, and whether the trail is built from frame samples or recomputed positions, as long as it covers 0.45 s with about 30 segments or fewer.
- How the script learns that the menu opened and closed: hooks from `site.ts`’s existing open and close handlers, or watching the dialog’s `open` attribute.
- The substep count and the clamp value, within what keeps the perigee swing smooth.
- Small adjustments to the Home ring so it looks right at 360 px. Keep shape C’s character: the ring cuts across the name.

## Verification

- `npm run verify` and `npx playwright test` pass, including the new unit and browser tests.
- Manual check at 360 px and 1440 px, on Home and with the menu open:
  - The motion matches the approved mockup.
  - The name and links stay easy to read.
  - The trail stretches through perigee.
  - The satellite crosses in front of the name on the near side.
  - With reduced motion turned on in the operating system, everything is still.
