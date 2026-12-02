# Reference Aesthetic Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Match the owner’s selected reference aesthetic with a cleaner scrolling homepage and consistent styling across the portfolio.

**Architecture:** Retain Astro and content-generated pages. Recompose Home and shared components; replace typography/tokens and the existing stylesheet in place, without layering a second competing theme.

**Tech Stack:** Astro 7, CSS, locally hosted Montserrat/Open Sans, existing native-browser scripts and Playwright.

**Spec:** `docs/superpowers/specs/2026-12-02-reference-aesthetic-design.md`.

## Global Constraints
- Preserve every current route, verified claim, collection and static build.
- Preserve light/dark/system behavior, storage fallback, native details and no-JavaScript access.
- Use only existing authentic figures and approved optional personal imagery.
- Owner chose scrolling sections; do not recreate the old two-column hero/grid composition.
- Work locally on the existing feature branch; do not push or deploy.

## Review Focus
- Native hash navigation works beneath the header and without JavaScript.
- Mobile menu breakpoints agree between CSS, component styles and event handlers.
- Hero/menu/theme controls retain contrast in both themes.
- New row layouts contain scientific figures and long text at 360 px.
- Adding projects/drafts/translations or approved PDFs continues to require content changes only.

### Task 1: Recompose and restyle
**Files:** `src/pages/index.astro`, `src/layouts/BaseLayout.astro`, `src/components/{Navigation,ProjectCard,ExperienceTimeline}.astro`, `src/styles/{tokens,typography,global}.css`, `src/scripts/site.ts`, `src/data/profile.ts`, package manifest/lockfile and font licenses.
**Interfaces:** Keep project data attributes and link targets; add optional `profile.heroImage`; use `#about` as Learn More target.
- [ ] Add and observe a failing browser check for Learn More reaching the visible About section.
- [ ] Install the two reference font families, remove unused prior font packages, and preserve their licenses.
- [ ] Implement the centered hero, About panel, experience/project rows, simple section headings and consistent page styles.
- [ ] Verify type/content/build checks and the focused browser test.

### Task 2: Verify and hand off
**Files:** Existing browser tests/screenshots, `docs/DESIGN_SYSTEM.md`, `docs/CONTENT_GUIDE.md`, `docs/ASSET_INVENTORY.md`, `src/pages/credits.astro`, and verification report.
**Interfaces:** Consume unchanged public routes and output-checker contracts.
- [ ] Run full verification and all browser/a11y/viewport checks; inspect screenshots.
- [ ] Update design, source/font attribution, optional hero-photo instructions and actual results.
- [ ] Request one independent review, resolve material findings, and commit the verified result locally.
