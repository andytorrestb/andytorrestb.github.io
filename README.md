# Andy Torres — Aerospace Engineering Portfolio

A static, evidence-led portfolio for aerospace engineering, scientific software, and research at **https://andytorrestb.github.io**. Built with Astro 7, validated Markdown/MDX content collections, plain CSS, KaTeX, and small native-browser interactions. No backend, paid service, analytics, or client framework is required.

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

The suite starts and stops its own production preview on `127.0.0.1:4321`; keep that port free. Astro 7 allows one preview per checkout; stop an existing preview with `npm run preview -- stop` before running the suite. It exercises themes and persistence, system changes, inaccessible storage, filters, keyboard mobile navigation, technical disclosures, print, the five specified widths, no-JavaScript access, and axe accessibility checks in both themes. Screenshots are written to `docs/screenshots/`. Chromium is the tested browser; Firefox, Safari and manual assistive-technology testing are not implied.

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
public/                 Original approved public assets, licenses, favicon, robots.txt
src/components/         Navigation, footer, projects, timeline, publication listings
src/content/            Markdown/MDX projects, publications, experience, interests
src/data/               Profile, navigation, education, awards, English UI strings
src/layouts/            Shared semantic document and SEO metadata
src/lib/                Tested theme/category behavior
src/pages/              Home, Projects, four case studies, Research, About, CV, credits, 404
src/scripts/            Small progressive-enhancement interactions
src/styles/             Semantic tokens, local fonts, responsive and print styles
scripts/                Output and external-reference validators
tests/                  Node tests and Playwright/axe acceptance tests
docs/                   Content, assets, design, deployment, QA and screenshots
```

## Content and deployment

- [Content guide](docs/CONTENT_GUIDE.md): add a project, publication or experience record; replace figures; update approved PDFs; prepare future translations.
- [Design system](docs/DESIGN_SYSTEM.md): tokens, typography, themes, responsive behavior and accessibility choices.
- [Deployment guide](docs/DEPLOYMENT.md): GitHub Pages settings, permissions and publication steps.
- [Verification report](docs/VERIFICATION_REPORT.md): actual results, limitations and missing content.

Project cards and routes are generated from collection records. Adding a project does not require editing the homepage or project index. Draft records are omitted from public listings. Optional contact and document links are only rendered when configured.

The source is prepared for GitHub Pages using Actions. **No remote repository, push, or deployment was performed.** Generated `dist/`, dependencies, local browser binaries, and environment files are ignored. Only `dist/` is uploaded by the deployment workflow.
