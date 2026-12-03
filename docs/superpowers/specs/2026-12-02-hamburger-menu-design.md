# Full-screen night-sky menu

Status: draft for owner approval · Builds on the night-sky restyle (`main` at `4664889`)

## Why

The owner wants the seven header links (About, Experience, Awards, Projects, Research, Skills, Contact) consolidated behind a hamburger icon on every screen size, not just phones. The header becomes the name plus one icon. From three mocked-up menu styles (dropdown card, pull-down band, full-screen), the owner chose **C · Full-screen night sky**. When the menu opens, the whole screen becomes night sky, with large, light links centered inside a faint gold orbit.

## Goals

- **One header at every width:** “Andy Torres” on the left and a round ☰ button on the right.
- **A full-screen night-sky menu** with the same links, in the same order, as today.
- **Fully usable by keyboard and screen reader:**
  - The page behind can’t be reached while the menu is open.
  - Escape closes the menu.
  - Focus returns to ☰ when it closes.
- **Navigation still works without JavaScript.**

## Non-goals

- Changing the link list, its order or its targets.
- Changing page content, the hero or other components.
- Adding animation. The site has no decorative motion, so the menu appears and disappears instantly.

## Anti-goals

The change fails, even if the menu opens, if any of these happen:
- a visitor can get stuck with no obvious way to close the menu;
- Tab can move focus to links hidden behind the overlay;
- the site becomes unnavigable with JavaScript off;
- the seven links flash in the header on page load before the script runs.

## Approaches

1. **Modal `<dialog>` opened with `showModal()` (chosen).** The browser makes everything behind the dialog inert, closes it on Escape, returns focus to the opener and draws it above everything else. Only a few lines of script are needed.
2. **Native popover** (`popover` + `popovertarget`). It opens without any JavaScript, but it isn’t modal. Keyboard and screen-reader users could reach page content hidden behind a full-screen overlay, and fixing that needs script anyway.
3. **Extending the current hand-built toggle** (`data-open` plus a resize handler). It would need hand-written focus trapping, Escape handling and a scroll lock that the dialog already provides.

The owner gave us the how, and the dialog is the one sensible approach for a full-screen, modal menu.

## Design

### Markup (`src/components/Navigation.astro`)

- **Header row:** the wordmark link, then a `button.menu-button` with `aria-label="Menu"`, `aria-haspopup="dialog"`, `aria-expanded="false"`, `aria-controls="site-menu"` and `data-js-only`. Its icon is an inline ☰ SVG with three 1.5 px lines drawn in `currentColor`.
- **The menu itself:** a `<dialog id="site-menu" class="site-menu" aria-label="Menu">` holding:
  - a top row that matches the header’s position: the wordmark link and a ✕ close button (`aria-label="Close menu"`, `data-js-only`) in the same spot as ☰, drawn in gold;
  - the existing `<nav id="primary-nav" aria-label="Main navigation">` with the seven links, keeping `aria-current` as today;
  - a decorative orbit SVG (`aria-hidden="true"`) behind the links.
- **One `nav` only.** The same element is the full-screen menu with JavaScript and the plain link row without it, so there is a single “Main navigation” landmark.

### Behavior (`src/scripts/site.ts`)

- **Opening.** ☰ calls `showModal()` and sets `aria-expanded="true"`.
- **Closing.** Each of these closes the dialog:
  - the ✕ button;
  - Escape (native);
  - clicking any menu link. The dialog closes first, then the browser follows the link, so in-page anchors on Home still scroll to their section.
- **After closing.** The dialog’s `close` event resets `aria-expanded="false"`. Native focus return puts focus back on ☰.
- **Removed:** the old `data-open` toggle, its Escape handler and the `(min-width: 901px)` resize handler.

### Styles (`src/styles/global.css`)

- **Header.** Same at all widths: name and ☰ only. The 900/901 px menu rules and `.home-page .site-header:has(.nav-links[data-open])` are removed.
- **☰ button.** About 44 px, round, with a `--surface-border` hairline, starlight lines and a gold focus ring.
- **Open dialog** (`.site-menu[open]`):
  - Size and frame: fills the viewport (`width: 100%; height: 100%; max-width: none; max-height: none; margin: 0; border: 0`).
  - Background: the same night background as the page (glow, deep space and the dim star tiles), fully opaque.
  - Scrolling: `overflow-y: auto` so short screens can scroll the list.
  - `::backdrop`: deep space.
- **Links.** Centered and stacked, in Sora 300 at about `clamp(1.6rem, 4vw, 2.4rem)`, in starlight. Hover and the current page are gold, and focus outlines are gold.
- **Orbit.** A larger, faint version of the hero orbit (gold at about 45%) sits centered behind the links. It is decorative only and must not reduce link contrast.
- **Scroll lock.** `html:has(.site-menu[open]) { overflow: hidden; }` stops the page behind from scrolling.
- **No-JavaScript fallback:**
  - `html:not([data-js]) .site-menu` displays as a static, inline row of links in the header, which is today’s no-JS layout. Its top row and orbit are hidden.
  - The ☰ and ✕ buttons stay hidden through the existing `data-js-only` rule.
  - The pre-paint `data-js` flag means that with JavaScript on, the row never flashes.
- **Print.** The dialog and buttons are hidden, as the header already is.

### Tests (`tests/browser/portfolio.spec.ts`)

- **Remove:**
  - “header name and links share one row at 901/1024px” (2 tests)
  - “navigation switches cleanly between the tablet menu and desktop links”
  - “opening the mobile menu on Home keeps links on a solid night background”
- **Update:**
  - “header links reach homepage sections from other pages” opens the menu before clicking Experience.
  - The keyboard/Escape menu test runs at 390 and 1440 px and expects focus back on ☰ after Escape.
  - The no-JavaScript test also asserts there is no visible Menu button.
- **Add:**
  - At 360, 768 and 1440 px, only the name and ☰ show in the header; menu links are hidden until it opens.
  - The open menu covers the whole viewport in deep space (`rgb(6, 7, 26)`), and Tab never leaves it.
  - ✕ and Escape both close it, with focus returned to ☰.
  - Clicking “Contact” on Home closes the menu and scrolls the Contact heading into view.
  - The page behind does not scroll while the menu is open.
  - axe finds no violations with the menu open.

### Docs

- `docs/DESIGN_SYSTEM.md`: describe the header (name + ☰ at every width), the full-screen menu, the no-JS row, and remove the 900/901 px menu breakpoint sentence.
- `README.md`: change the test-suite wording from “keyboard mobile navigation” to “keyboard menu navigation”.

## Calls I made (owner can correct)

1. **The name stays visible in the open menu** (top left, as in the mockup) and links to Home.
2. **No open or close animation,** keeping the site’s no-motion rule.
3. **The ✕ is drawn in gold** in the same spot as ☰, so the icon appears to switch in place.
4. **Clicking a link closes the menu automatically.**
5. **Without JavaScript, links show as a plain row** in the header, as they do today.

## Left to the builder

- The exact icon drawing and button size (at least 44 px).
- The overlay orbit’s geometry and its size on phones.
- Link spacing, and whether the list needs to scroll on very short screens.

## Verification

- `npm run verify` and `npx playwright test` pass, including the new menu tests and axe with the menu open.
- Manual check at 360 px and 1440 px:
  - The menu feels like the mockup.
  - The links stay readable over the orbit.
  - Home anchors land on their sections after the menu closes.
