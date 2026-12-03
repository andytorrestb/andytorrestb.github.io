# Andres J. Torres-Figueroa — Aerospace Engineering Portfolio

A static, single-page portfolio for aerospace engineering, scientific software, and research at **https://andytorrestb.github.io**. Built with Astro 7, validated Markdown/MDX content collections, plain CSS, and small native-browser interactions. No backend, paid service, analytics, or client framework is required.

The homepage contains the portfolio sections; menu and footer links jump to them. Software cards link directly to GitHub. The only other generated HTML is the technical `404.html` fallback. The former About, CV, Research, credits, project library, and project detail pages were removed; [the content audit](docs/CONTENT_AUDIT.md#one-page-conversion--2026-12-03) distinguishes repeated content from material no longer displayed.

The initial content is intentionally conservative. Only the implementation brief and the public PyRPOD / rarefiedPlume sources were available. Unverified credential details, publications, appointments, and document downloads have not been invented. See [the content audit](docs/CONTENT_AUDIT.md) and [asset inventory](docs/ASSET_INVENTORY.md).

## Local development

Use **Node.js 24 LTS** and npm. The exact dependencies are pinned in `package-lock.json`.

```sh
npm ci
npm run dev
```

Open the Local URL printed by Astro, normally `http://localhost:4321`. On Windows PowerShell, use `npm.cmd` / `npx.cmd` if the execution policy blocks the `.ps1` launchers. There is no need to change the machine’s execution policy.

```sh
npm test                 # behavior and output-validator fixture tests
npm run test:content     # isolated builds test content additions and draft/translation safety
npm run check            # Astro schemas, TypeScript and component diagnostics
npm run build            # static production output in dist/
npm run check:output     # pages, internal routes, anchors, assets, publication boundaries
npm run verify           # tests, content builds, type checks, build and output validation
npm run preview          # serve the production build locally
```

## Browser checks

```sh
npx playwright install chromium
npm run build
npm run test:browser
```

The suite starts and stops its own production preview on `127.0.0.1:4321`; keep that port free. Astro 7 allows one preview per checkout; stop an existing preview with `npm run preview -- stop` before running the suite. It exercises the single night-sky scheme and typeface, section navigation, GitHub project destinations, the accessible menu and orbit controls, print, the five specified widths, no-JavaScript access, and axe accessibility checks. Homepage screenshots are written to `docs/screenshots/`. Chromium is the tested browser; Firefox, Safari and manual assistive-technology testing are not implied.

For a workspace-local browser download on PowerShell:

```powershell
$env:PLAYWRIGHT_BROWSERS_PATH = Join-Path (Get-Location) '.playwright'
npx.cmd playwright install chromium
npm.cmd run test:browser
```

Run `npm run check:external` after building to check external references separately. Confirmed 404/410 responses fail; rate limits, authentication walls, server errors and network timeouts are reported as inconclusive. This network check is intentionally separate from deterministic CI.

## Structure

```text
.github/workflows/       Pull-request checks and default-branch Pages deployment
public/                 Original approved public assets, licenses, robots.txt
src/components/         Navigation, footer, projects, timeline, publication listings
src/content/            Markdown/MDX projects, publications, experience, interests
src/data/               Profile, navigation, education, awards, English UI strings
src/layouts/            Shared semantic document and SEO metadata
src/lib/                Tested category and date behavior
src/pages/              Single-page portfolio, technical 404, generated favicon SVG
src/scripts/            Small progressive-enhancement interactions
src/styles/             Semantic tokens, local fonts, responsive and print styles
scripts/                Output and external-reference validators
tests/                  Node tests and Playwright/axe acceptance tests
docs/                   Content, assets, design, deployment, QA and screenshots
```

## Content and deployment

- [Content guide](docs/CONTENT_GUIDE.md): add a project, publication or experience record; replace figures; update approved PDFs; prepare future translations.
- [Design system](docs/DESIGN_SYSTEM.md): tokens, typography, the night-sky scheme, responsive behavior and accessibility choices.
- [Deployment guide](docs/DEPLOYMENT.md): GitHub Pages settings, permissions and publication steps.
- [Verification report](docs/VERIFICATION_REPORT.md): actual results, limitations and missing content.

Featured project cards are generated from collection records. Adding a featured project does not require editing the homepage; it does not create another route. Draft and non-English records are omitted from public listings. Long-form project bodies and publication/interest records remain in source but are not displayed. Optional contact links are only rendered when configured.

The repository uses GitHub Pages through Actions. Pushing to the default branch starts verification and deployment. Generated `dist/`, dependencies, local browser binaries, and environment files are ignored. Only `dist/` is uploaded by the deployment workflow.
