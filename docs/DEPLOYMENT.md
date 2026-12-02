# GitHub Pages deployment

Deployment is prepared, **not executed**. The target repository API returned 404 during inspection, and no remote repository was available in the local workspace. Nothing was pushed, no repository settings were changed, and no hosted Site was created.

## Owner setup

1. Make the source available in `andytorrestb/andytorrestb.github.io` using the owner’s normal Git workflow. Review the content gaps and approve public assets before publication.
2. In the repository, open **Settings → Pages → Build and deployment → Source → GitHub Actions**.
3. Confirm the repository’s default branch and GitHub Pages environment protection rules. The deploy workflow checks `github.event.repository.default_branch` dynamically; it does not assume the default branch is called `main`.
4. Merge/push the reviewed source to that default branch, or run **Deploy GitHub Pages** manually with the default branch selected.
5. Inspect the successful Actions run and returned Pages URL. A configured workflow is not evidence that a deployment succeeded.

Do not change visibility, DNS, custom domains, or unrelated account settings to run this workflow. Astro is configured for the root user-site URL `https://andytorrestb.github.io`; no repository `base` path is used.

## Workflow behavior

`.github/workflows/checks.yml` validates pull requests using Node 24, `npm ci`, unit tests, Astro/type/content checks, the production build, output validation, and Chromium/axe checks. It has only `contents: read` permission.

`.github/workflows/deploy.yml` runs on pushes/manual dispatch, but its build and deployment jobs run **only when the selected ref is the repository default branch**. It performs the same clean installation and validation, configures Pages, uploads **only `dist/`** with the official Pages artifact action, then deploys using the official deployment action. The build job has `contents: read` and `pages: read` so `configure-pages` can inspect the enabled site. Only the deploy job receives `pages: write` and `id-token: write`. Concurrency is scoped to the Git ref, serializing default-branch releases without allowing a feature-branch run to displace a pending production release.

Generated output is never committed into the source branch. Source docs, screenshots, browser downloads, dependency caches, and raw academic documents are not part of the Pages artifact. The custom 404 is built as `dist/404.html`.

## Local release check

```sh
npm ci
npm run verify
npx playwright install chromium
npm run test:browser
npm run check:external
```

External-site failures are assessed separately: 404/410 are confirmed broken, while authentication walls/rate limits/timeouts/server errors remain inconclusive. Do not turn a transient network restriction into a fabricated link-check success.

## Official references consulted

- [Astro GitHub Pages deployment](https://docs.astro.build/en/guides/deploy/github/): production `site`, user-site base-path exception, lockfile and Actions setup.
- [Astro content collections](https://docs.astro.build/en/guides/content-collections/): content loaders and validated schemas.
- [GitHub custom Pages workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages): artifact/deployment jobs and minimal permissions.
- Official release metadata was checked for `actions/checkout` v7, `setup-node` v7, `configure-pages` v6, `upload-pages-artifact` v5, and `deploy-pages` v5 on 2026-12-01.

Action references track stable major versions. Dependencies use exact npm versions plus the lockfile. Review updates using the same validation commands.
