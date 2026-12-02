# Aerospace Portfolio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver a tested, maintainable static engineering portfolio and GitHub Pages deployment configuration.

**Architecture:** Astro content collections generate cards and case studies. Shared Astro layouts provide semantic navigation, metadata, native disclosures, print styling, and small progressively enhanced interactions.

**Tech Stack:** Current compatible stable Astro, MDX, sitemap, KaTeX, TypeScript, CSS, npm, Node 24, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-01-portfolio-design.md`, implementing the full user-supplied portfolio brief.

## Global Constraints
- Generate entirely static output; no backend, paid services, React, tracking, or invented credentials/results.
- Production URL: `https://andytorrestb.github.io`; root user site, no repository base path.
- English launch; centralized interface strings and language metadata for future translations.
- Main pages: `/`, `/projects/`, `/research/`, `/about/`, `/cv/`; four featured case studies.
- System/light/dark themes; accessible progressive enhancement; WCAG 2.2 AA target.
- Continue implementation and testing; prepare deployment but do not publish without authorization.

## Review Focus
- Blocked local storage or invalid saved theme must not break initial rendering or controls.
- JavaScript disabled must leave navigation, disclosures, and every project accessible.
- Missing or draft credentials, citations, PDFs, or assets must not become fabricated claims or broken links.
- Long content, equations, and category labels must not overflow at 360 px.
- GitHub workflow must install from the lockfile, validate before upload, and deploy only the default branch.

### Task 1: Verified content and static foundation
**Files:** `package.json`, `package-lock.json`, `astro.config.mjs`, `tsconfig.json`, `src/content.config.ts`, `src/content/**`, `src/data/**`, `src/lib/**`, `tests/unit/**`, `public/images/**`, `docs/CONTENT_AUDIT.md`, `docs/ASSET_INVENTORY.md`.
**Interfaces:** Project records expose slug/title/summary/categories/status/featuredOrder/cover/role/evidence/references/related/language/draft. Publications and experience support draft suppression. Profile data omits absent optional contact/document values.
- [ ] Inspect repository source/tests and asset licensing; record specific source URLs and revisions.
- [ ] Write and run failing behavior tests for safe theme preference/resolution and multi-category filtering (invalid theme falls back to system; all category shows all; category matching is exact).
- [ ] Implement tested helpers, current compatible dependency/configuration, validated content, and source-backed project text.
- [ ] Run unit tests and `npm run check`; expected: all unit tests pass and Astro reports zero errors.

### Task 2: Complete responsive portfolio
**Files:** `src/components/**`, `src/layouts/**`, `src/pages/**`, `src/styles/**`, `src/scripts/**`, `tests/browser/**`, `playwright.config.ts`, `public/favicon.svg`, `public/robots.txt`.
**Interfaces:** Consumes Task 1 collections, profile and helper functions. Produces static routes and accessible theme, menu, filter, and disclosure controls.
- [ ] Write browser acceptance tests for project routes, navigation, themes/persistence/system changes/blocked storage, filters, disclosures, no-JavaScript navigation, and the five specified widths; run before implementing the pages.
- [ ] Build the shared shell, homepage in specified section order, project library and four detail pages, Research, About, printable CV, and 404.
- [ ] Render KaTeX equations, local fonts, metadata/structured data, and neutral-context scientific figures; omit optional links when absent.
- [ ] Run build and browser tests; expected: all specified pages exist, interactions work, and no horizontal overflow.

### Task 3: Validation, deployment preparation, and documentation
**Files:** `scripts/check-output.mjs`, `scripts/check-external-links.mjs`, `tests/unit/output.test.mjs`, `.github/workflows/checks.yml`, `.github/workflows/deploy.yml`, `README.md`, `docs/CONTENT_GUIDE.md`, `docs/DESIGN_SYSTEM.md`, `docs/DEPLOYMENT.md`, `docs/VERIFICATION_REPORT.md`, `docs/screenshots/**`.
**Interfaces:** Consumes Task 2 `dist/`; output validator rejects broken routes, fragments, missing local assets and deployment leakage. Workflow uses the same verification commands locally and in CI.
- [ ] Write and run failing fixture tests for the output checker: valid site succeeds, broken route/fragment/asset fail, private-document/source leakage fails.
- [ ] Implement output/external link validation and minimal-permission CI/Pages workflows.
- [ ] Complete maintenance instructions, source/asset inventories and actual verification report.
- [ ] Run `npm ci`, unit tests, `npm run check`, production build, output validation, browser/a11y checks and representative screenshots; expected: pass with actual evidence recorded.
- [ ] Obtain an independent code review via the applicable review skill, address material findings, and report remaining content gaps and unperformed deployment explicitly.
