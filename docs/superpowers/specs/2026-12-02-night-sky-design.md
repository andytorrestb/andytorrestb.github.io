# Night-sky restyle

Status: draft for owner approval · Branch: `feat/aerospace-portfolio` (after `0aae896`)

## Why

The reference restyle worked too well. The site now reads as a copy of Taylor Peterson’s portfolio: purple accent, Montserrat and Open Sans, a centered dark banner over white cards on gray, and centered headings with a short underline. The owner wants the site to feel like their own. The page outline and content from `0aae896` stay. Only the look changes.

The owner compared seven directions (Mission control, Research journal, Research up front, Blueprint, Quiet & minimal, Night sky, Warm & personal) in browser mockups and chose **Night sky**:
- deep space blue with faint stars
- a thin gold orbit around the name
- frosted-glass cards
- a light, wide typeface

They then chose to run it **all the way down the page on every page**, with **no light/dark switch**, and picked **Sora** as the typeface.

## Goals

- One night-sky scheme on every page: Home, Projects, the project write-ups, Research, About, CV, Credits and 404.
- Clearly different from the reference site at a glance. Colors, type, card style, heading style and header all change.
- Text that remains easy to read in long paragraphs, meeting WCAG AA contrast, which the axe tests already check.
- Scientific figures that stay accurate.
- Simpler code: the theme switch and everything behind it is removed.

## Non-goals

- No content, wording, section order or page structure changes. Home keeps About, Experience, Awards & honors, Featured projects, Skills and Contact.
- No replacement of placeholder content. The `check:output` warning stays as it is.
- No new hero photo and no favicon redesign.
- No changes to breakpoints, content width, routes, filters or data contracts.

## Anti-goals

The restyle fails, even if it technically works, if:

- it drifts back toward the reference look: purple, Montserrat or Open Sans, white cards on gray, centered underlined headings, or a dark banner over a light page;
- body text, dates or metadata become hard to read on the dark background;
- the effects make the site heavy or janky, especially on phones: animated stars, backdrop blur, large background images or `background-attachment: fixed`;
- the plume figures are recolored, inverted or placed on dark, which would misrepresent the results.

## Approaches

1. **Restyle in place (chosen).** Replace the color tokens with one night palette and swap the fonts for Sora. Restyle the existing components in `global.css` and remove the theme switch. This keeps the layout, responsive, print and no-JavaScript behavior that already passes the 24 browser tests.
2. **Rewrite the stylesheet from scratch.** Rejected. It throws away working layout, mobile and print rules and adds risk, with no visible gain.
3. **Keep the switch but lock it to dark.** Rejected. It leaves dead code, a stored preference that does nothing and a confusing control.

The owner gave the how to us. This is the one sensible approach.

## Design

The mockups live locally in `.superpowers/brainstorm/` (gitignored) and are not part of the repo, so the values they establish are recorded here.

### Color

There is one palette. `:root` carries `color-scheme: dark`, and `<meta name="color-scheme">` becomes `dark`.

| Role | Value | Use |
|---|---|---|
| Deep space | `#06071a` | Page base, the darkest point |
| Night | `#0c0e26` | Middle of the page glow |
| Midnight glow | `#26306b` | Glow at the top of each page |
| Surface | solid, about `#161932` | Cards: what a 6% white glass layer over deep space looks like |
| Surface border | white at about 14% | One-pixel hairline around cards |
| Starlight | `#eef0ff` | Headings and primary text |
| Body | `#c3c8ec` | Paragraphs on cards |
| Muted | `#9aa1d0` | Dates, metadata, captions |
| Gold | `#f5c76b` | Accent: section labels, organizations, links, focus, buttons |
| Gold hover | slightly lighter gold | Hover |
| Gold rule | gold at about 30% | Hairlines beside section labels |
| Button ink | `#06071a` | Text on gold buttons |
| Figure plate | `#ffffff` | Behind scientific figures |

Card surfaces must be **solid colors** that look like glass, not semi-transparent layers. Translucent layers over a gradient make axe contrast results unreliable. For the same reason there is no `backdrop-filter`. The estimated ratios are muted about 6.7:1 and gold about 10:1 on the surface. The builder may adjust values to keep every text pair at AA or better.

Purple and every value tuned for purple are removed, including the `--hero-*` set wherever the shared tokens now cover it.

### Background

The body background is a radial midnight-blue glow at the top of the page that fades through night to deep space. A faint, static star field covers the whole page: tiny white and pale-blue points at low opacity, tiled so it repeats down long pages.

The stars are drawn in CSS (tiled radial gradients) or a tiny SVG tile, never a photo. Nothing about them animates.

### Typography

Sora (variable, `@fontsource-variable/sora` 5.3.0, OFL-1.1) is used for both headings and body, loaded locally the same way the current fonts are. IBM Plex Mono stays for code.

| Text | Weight |
|---|---|
| Display text (hero name, page titles) | about 300, slight positive tracking |
| Body | 400 |
| Section and card headings | 500–600 |
| Bold within text | 600 |

The current negative letter-spacing on headings goes away. Body size and line height stay as they are (16 px, 1.75) unless Sora’s width calls for a small adjustment.

Montserrat and Open Sans are removed: their packages, their `@font-face` rules and their OFL texts in `public/licenses/`. `OFL-Sora.txt` is added.

### Header and hero

- **Header.** On every page the header sits transparently on the night background, with a hairline border below it on inner pages. The wordmark and links use starlight. Hover and the current-page mark use gold. The theme control is gone.
- **Home hero.**
  - The name is set large and light.
  - A thin gold orbit ellipse, tilted slightly, circles the name, with a small gold "satellite" dot on it.
  - The orbit is an inline decorative SVG (`aria-hidden`) that scales with the name and stays clear of the text on narrow screens.
  - The role line becomes small uppercase letter-spaced gold.
  - The subtitle and the "Learn more" button stay. The button becomes gold-filled.
- **Hero photo.** If `profile.heroImage` is ever set, it still renders under a dark overlay, with the stars and orbit above it. It is unset today.

### Section headings

Home `h2`s become small uppercase letter-spaced gold labels, left-aligned, with a gold hairline running to the right edge. This replaces the centered heading with a purple underline. Each section’s one-line description stays beneath, in muted text.

Heading text and heading levels do not change, so the outline test still reads `About me`, `Experience` and so on. Inner page `h1`s use the light display weight with no underline bar.

### Cards and surfaces

Every white panel becomes a glass card: the solid surface color, a hairline border, about 10–12 px corner radius and no drop shadow. This covers:
- the About panel
- experience entries
- project cards
- awards
- skill groups
- the Contact panel
- the inner-page layout panel
- the footer

The card layouts themselves are unchanged.

| Element | New style |
|---|---|
| Experience organization | Small uppercase gold |
| Role (`h3`) | Starlight |
| Dates | Muted |
| Description | Body color |
| Skill tags and status labels | Pills with a faint gold tint and gold or starlight text |
| `.status-pending` | Keeps a distinct warm notice color |
| Tables and inline code | A slightly lighter dark surface |
| KaTeX | Inherits starlight |

### Figures

Scientific figures and project images sit on **white plates**: the figure-plate color, a little padding and rounded corners inside their dark cards. Their colors are never altered.

Plates are for figures and diagrams drawn on white, such as the plume pressure plots, the surface-centroid figure and the PyRPOD logo. Real photographs fill their frame directly, with rounded corners and no plate. This covers the headshot, once supplied, and experience photos.

The "thesis" and "design" visual placeholders, which are text panels and not figures, use a dark surface instead of white. Placeholder SVGs (headshot, photo, logo, document) use gray tones that look washed out on dark. They may get a dark-tuned variant, or a plate, at the builder’s discretion.

### Controls and links

- **Inline links.** Gold, always underlined, as today’s rule requires a visible underline.
- **Buttons.** Primary buttons are gold-filled with deep-space text. Secondary buttons have a gold outline and gold text.
- **Filter buttons.** Glass, with gold when pressed.
- **Menu toggle.** A starlight hairline.
- **Focus outline.** Gold, clearly visible on every surface.

### Print

A printed CV and pages stay black on white:
- no glow, stars or orbit
- plain borders
- dark text

The existing `@media print` overrides lose their `[data-theme]` selectors and also hide the decorative layers.

### Accessibility

- Contrast is AA for all text, checked with the axe rules once in the single scheme.
- Decorative stars and the orbit carry no content and stay hidden from assistive tech.
- Reduced-motion rules stay, and nothing new moves.
- In Windows high-contrast (forced colors) mode, background images drop out. Text must remain readable there, which is likely by default; check it once.

### Removing the theme switch

| Where | Change |
|---|---|
| `src/components/Navigation.astro` | Remove the `.theme-control` block (label and select) |
| `src/layouts/BaseLayout.astro` | Remove the theme part of the inline pre-paint script. **Keep `document.documentElement.dataset.js = ''`**: the no-JavaScript behavior (`html:not([data-js]) [data-js-only]`) depends on it |
| `src/scripts/site.ts` | Remove the theme import, `applyTheme`, the select listener, the media-query listener and the `storage` listener. Keep the menu, filters and print code |
| `src/lib/theme.ts` | Delete |
| `src/data/ui.ts` | Remove `theme`, `system`, `light` and `dark` strings if nothing else uses them |
| `src/styles/tokens.css` | One `:root` palette; remove the `[data-theme='dark']` block and the `prefers-color-scheme` block |
| `src/styles/global.css` | Remove `.theme-select*` rules, including the 380 px tweak and the home-page overrides |

Visitors who picked a theme before keep a `portfolio-theme` value in their browser storage. Nothing reads it any more, and it is harmless.

### Tests

- **Remove these browser tests:**
  - "theme choice persists and System follows operating-system changes"
  - "blocked storage leaves theme controls usable"
  - the invalid-stored-value test that follows them
- **Remove a unit test:** the theme case in `tests/unit/preferences.test.mjs`. Keep the category and date tests in that file.
- **Change the axe test:** the light/dark loop becomes one run of the WCAG AA check on the primary pages.
- **Change the no-JavaScript test:** keep the "no theme control" assertion, which is now true everywhere.
- **Add a single-scheme regression test:**
  - there is no "Color theme" control;
  - `html` computes `color-scheme: dark`;
  - the page background stays dark even with an OS light preference and a stored `portfolio-theme=light`.
- **Add a typeface test:** a heading and a body paragraph compute to a Sora font family.
- **Screenshots:**
  - The screenshot test writes `home-desktop.png` and `home-mobile.png` (plus `project-mobile.png` as today).
  - Delete the `-light` and `-dark` files and update the links in `docs/VERIFICATION_REPORT.md`.

### Docs and assets

| File | Update |
|---|---|
| `docs/DESIGN_SYSTEM.md` | Rewrite “Color and themes” and “Typography” for the night palette and Sora, and describe the stars, orbit, section labels, glass cards and figure plates. Drop the reference-site framing and keep a line on why the look changed |
| `docs/ASSET_INVENTORY.md` | Swap the font row to Sora and IBM Plex Mono |
| `src/pages/credits.astro` | Fonts paragraph: Sora and IBM Plex Mono, with license links |
| `README.md` | The test-suite sentence no longer mentions themes, persistence or the both-theme axe run |
| `docs/CONTENT_GUIDE.md` | The `heroImage` note: the hero now shows the night sky until a photo is approved |

## Calls I made (owner can correct)

1. **Header name.** The header keeps the full name “Andy Torres”, set light and letter-spaced, instead of the mockup’s “A · T” monogram. Inner pages have no hero, so the header is where visitors see the name.
2. **Section headings.** They become the small gold labels from the mockups, rather than large centered headings.
3. **Static stars.** They do not twinkle, keeping the site’s existing no-decorative-motion rule.
4. **One typeface.** Sora is used for body text as well as headings, as the mockups showed, rather than pairing it with a separate body font.
5. **Figures on white plates.** This keeps their colors accurate.
6. **Solid card colors.** Cards use solid colors that look like glass, for reliable contrast checking.
7. **Print.** Printed pages stay black on white.
8. **Favicon.** Unchanged; it is already dark.

## Left to the builder

- Exact hex values within the palette, as long as AA holds and the look matches the table above.
- How the star tile is built (CSS gradients or a small SVG) and its density.
- The orbit’s exact geometry, and how it adapts at 360–700 px.
- Whether placeholder SVGs get dark-tuned versions or plates.
- Small spacing or size adjustments that Sora’s width requires.

## Verification

- `npm run verify` passes: unit, content, `astro check`, build and `check:output`. The placeholder warning is expected.
- `npx playwright test` passes, including the new single-scheme and typeface tests and the axe run.
- Manual review of fresh screenshots at desktop and 360 px:
  - no purple anywhere;
  - figures on white plates;
  - the orbit clear of the name;
  - print preview of the CV is black on white.
