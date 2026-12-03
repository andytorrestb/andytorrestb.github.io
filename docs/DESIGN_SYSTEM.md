# Design system

The site uses a single night-sky scheme: deep space blue, a faint, still star field, a thin gold orbit whose satellite circles the name, frosted-glass cards and gold accents, set in Sora. An earlier restyle followed Taylor Peterson’s portfolio closely enough to read as a copy of it (purple accent, Montserrat and Open Sans, white cards on gray), so the owner chose this look, from seven mocked-up directions, to make the site their own. The page outline from that restyle stays. The full rationale is in `docs/superpowers/specs/2026-12-02-night-sky-design.md`.

## Color

There is one scheme and no light/dark switch. `:root` sets `color-scheme: dark`, and the page declares `<meta name="color-scheme" content="dark">`. Semantic colors live in `src/styles/tokens.css`:

| Role | Token | Value |
|---|---|---|
| Deep space (page base) | `--page` | `#06071a` |
| Night (middle of the glow) | `--page-mid` | `#0c0e26` |
| Midnight glow (top of each page) | `--page-glow` | `#26306b` |
| Card surface | `--surface` | `#161932` |
| Tables, code, text placeholders | `--surface-alt` | `#1f2342` |
| Card hairline | `--surface-border` | `#373a50` |
| Starlight (headings, primary text) | `--ink` | `#eef0ff` |
| Paragraphs on cards | `--body` | `#c3c8ec` |
| Dates, metadata, captions | `--muted` | `#9aa1d0` |
| Gold accent | `--accent` | `#f5c76b` |
| Text on gold buttons | `--button-ink` | `#06071a` |
| Figure plate | `--figure-bg` | `#ffffff` |

Card surfaces are solid colors that look like glass. There are no translucent fills and no `backdrop-filter`, so the axe contrast checks stay reliable. Inline links are gold and underlined. Focus outlines are gold.

## Background, header and hero

The body background is a radial midnight-blue glow at the top of the page that fades through night to deep space. Over it sits a static star field: eight small dots in two offset tiles (280 × 240 and 410 × 350), so the pattern doesn’t read as a grid. It is drawn in CSS and never moves. The orbit’s satellite is the site’s only animation (below).

The header is transparent on every page, with a hairline below it on inner pages. At every width it shows only the light, letter-spaced “Andy Torres” wordmark and a round ☰ button. The button opens a full-screen night-sky menu: the same sky as the page, the seven links in large Sora Light type centered inside a faint gold orbit (gold for hover and the current page), and a gold ✕ in the button’s place. The menu is a modal dialog, so Escape, the ✕ or choosing a link closes it, focus returns to ☰, and the page behind is inert and doesn’t scroll. The menu orbit’s satellite moves the same way as the hero’s (below). It always stays behind the links and starts from a new random point each time the menu opens. A matching pause button sits after the links. Without JavaScript, the same links show as a plain row in the header.

The Home hero shows the name in Sora Light with a thin, tilted gold ring that cuts across it like a ring around a planet: the far half passes behind the letters and the near half in front.
- **Drawing.** The ring is two decorative inline SVG layers, `.hero-orbit[data-layer="back"]` and `[data-layer="front"]`, both `aria-hidden`. `OrbitLayer.astro` draws them at build time from `src/lib/orbit.ts`.
- **The satellite.** A small gold satellite orbits continuously. It is 15× faster at perigee (the right end) than at apogee (the left end), takes 45 seconds per lap and starts at a random point. A short, tapering speed trail stretches out through perigee. On the far side the satellite dims slightly and passes behind the name; on the near side it passes in front.
- **When it runs.** `src/scripts/orbit.ts` moves the satellite only while the hero is on screen and the tab is visible.

Below the name come the role in small gold capitals, the subtitle and a gold “Learn more” button. A round pause button sits in the hero’s bottom-right corner. An approved `profile.heroImage` would render under a dark overlay, with the orbit above it.

## Typography

Sora (variable, locally hosted from Fontsource) is used for headings and body, and IBM Plex Mono for code. The faces are Latin WOFF2 files with `font-display: swap`, and their SIL Open Font License texts are in `public/licenses/`.

| Use | Weight |
|---|---|
| Display text (hero name, page titles) | 300 |
| Body | 400 |
| Headings | 500–600 |

Headings use no negative tracking. Body text is 16 px with a 1.75 line height.

## Layout and components

The content width is 1100 px with fluid gutters. Home runs: hero, About, Experience, Awards & honors, Featured projects, Skills and Contact. Header links reach those sections from any page, and Projects and Research keep their own pages.

- **Section headings** are small uppercase letter-spaced gold labels with a gold hairline running to the right. A muted one-line description sits beneath where there is one.
- **Cards** have a solid surface, a one-pixel hairline border, a 12 px radius and no shadow. This covers the About panel, experience entries, project cards, awards, skill groups, the Contact panel and the inner-page layout panel.
- **Experience entries** keep their layout: photo on the left; logo, role, organization (gold capitals) and team, then a rule, project and dates, the full description and links on the right. They stack on narrow screens. The CV page reuses them in a compact text-only form.
- **Pills.** Skill tags and status labels are pills. Buttons and project filters are pill-shaped too.
- **Figures** keep their original colors on rounded white plates. Real photographs fill their frame, so no white shows around them.
- **Placeholder images** (`public/images/placeholders/`) are plain gray SVGs until real photos are supplied.

Narrow content switches to a single column at 700 px.

Print removes the glow, stars and orbit and prints black on white with plain gray borders, so the CV stays readable on paper.

## Accessibility

The site keeps:
- native links, buttons and details controls;
- skip navigation and visible focus indicators;
- descriptive image alternatives and live filter counts;
- mathematical markup;
- reduced-motion support: with reduced motion turned on, or without JavaScript, the orbit is still and the satellite rests at the right end;
- a pause button for the orbit (“Pause orbit animation”, with its state in `aria-pressed`). It stops the motion on every page and on later visits, because WCAG 2.2.2 asks for a way to pause motion that lasts more than five seconds.

The stars and orbit are decorative and hidden from assistive technology. Learn More is a native `#about` link and works without JavaScript.

The tests cover:
- the five requested widths;
- axe rules on the primary pages and on an opened technical disclosure;
- the single scheme, including for visitors with an old saved theme preference;
- the Sora typeface;
- the menu: header contents at every width, keyboard opening and closing, focus staying inside, section links, the scroll lock, short landscape screens, and axe with the menu open;
- orbit motion, reduced motion and the pause button;
- print;
- technical details.

Automated checks do not replace manual assistive-technology or real-device review. The orbit is the site’s only animation; no tracking scripts, borrowed personal photos, invented credentials or reference-owner content were added.
