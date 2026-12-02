# Maintaining the portfolio

Ordinary updates live in Markdown and small data files. After an update, run `npm run verify`. On Windows PowerShell, substitute `npm.cmd` if required by the execution policy. Review new public material before putting it under `public/`.

## Add or update a project

Create `src/content/projects/your-project.md` (or `.mdx` for JSX-compatible rich content). Start with:

```yaml
---
title: Your verified project title
slug: your-project
summary: A concise description of the actual engineering problem and implementation.
categories: [Scientific Software]
status: active-development
featured: false
featuredOrder: 10
visual: design
coverCaption: Original project image awaiting approval.
role: Your verified role and the team context.
evidence: What the available sources establish, and what they do not.
technologies: [Python]
related: []
references: []
language: en
draft: true
---
```

Add a problem statement, methodology, outcomes supported by evidence, limitations, and references below the frontmatter. Set `draft: false` only after review. The library, filters, and case-study route appear automatically. `featured: true` includes it on Home; `featuredOrder` sorts featured cards (lower first). The initial four records use 1–4. Use a unique slug; duplicate slugs or unknown related projects fail the build.

Controlled statuses: `completed`, `active-development`, `ongoing-research`, `concept-development`, `archived`, `documentation-pending`. The last one is an evidence status for an entry whose actual maturity has not been established. Never infer completion from a project title. Categories are ordinary strings and may contain multiple areas; use the existing vocabulary to keep filters useful.

Optional fields: `repository` (absolute URL), `startDate`, `endDate`, `contributions` (list), and `publicationLinks` (list of `label` / `url`). Each reference uses the same `label` / `url` shape. Related items use their **slug**, not their file path.

### Figures

Put reviewed imagery under `public/images/projects/`. Add `coverImage: /images/projects/your-image.webp`, descriptive `coverAlt`, and an accurate `coverCaption`. Add its source, rights, release status, dimensions, and limitations to `ASSET_INVENTORY.md`; update `src/pages/credits.astro` when reusing licensed material.

`visual` selects the existing cover treatment: `pyrpod` (wide logo), `plume` (full uncropped figure), `thesis` (research placeholder), or `design` (design placeholder). Images are contained on white plates and never color-inverted. Keep labels readable and provide the original/full-size link. Do not invent a figure merely to fill a space. Small original PNGs may be preferable to lossy conversions for technical labels.

### Equations, technical details and tables

Inline math uses `$...$`; displayed equations use `$$` on separate lines. KaTeX runs at build time. Use `.mdx` for native `<details><summary>…</summary>…</details>` sections containing Markdown and equations. Keep blank lines around Markdown blocks inside disclosures. Essential conclusions should remain visible outside disclosures. Simple tables render directly; equations have their own horizontal scrolling containers on small screens. Check exceptionally wide tables at 360 px before publication.

## Publications and presentations

Create a `.md` record in `src/content/publications/` with `title`, `authors` (list), `venue`, `year` (number), `kind: publication` or `presentation`, `language: en`, and `draft: true` until verified. Add an optional `url` when a permanent public URL is available; otherwise the title renders as plain text. Optional `doi` is the identifier alone, `paper` is an approved public file or URL, and `bibtex` may be a YAML multiline string (`|`). Publication, presentation, education and award sections appear automatically when verified records exist.

The existing `README.md` record is an excluded inventory stub, not a publication. Remove/replace it when adding real records. Do not assign a status such as accepted/published without a source. A supplied paper is not automatically authorized for redistribution.

## Experience and biography

Experience records live in `src/content/experience/`, one file per role, newest first by `order` (lower appears first). Each entry follows the reference layout: photo, logo, role, organization, team, project, dates, a few paragraphs, and links.

- Required: `title` (role), `organization`, `period` (display dates, e.g. `6/2021 – 8/2021`), `order`, `language`, `draft`.
- Optional: `team`, `project`, `location`, `startDate`, `endDate`; `image` + `imageAlt` + `imageCaption` (+ `imageCreditUrl`); `logo` + `logoAlt`; `links` (list of `label` and `url`, where `url` is a site path like `/projects/pyrpod/` or an `https://` URL).
- The Markdown body is shown in full: two to four short paragraphs, with the main tools in **bold**.
- The CV page reuses the same records in a text-only layout, without photos or logos.

**Placeholders.** Entries with `placeholder: true` still contain bracketed text such as `[Role title]`. Replace every bracketed value, swap `/images/placeholders/*.svg` for real images in `public/images/`, then delete the `placeholder` line. `npm run check:output` lists each page that still shows placeholder content. It does not fail the build, so check its output before merging to `main`, because merging deploys the site.

Logos: use an organization’s logo only where its brand rules allow. NASA restricts use of its insignia, so a photo, or no logo, is safer for NASA roles.

Degree records live in `src/data/education.ts` and awards in `src/data/awards.ts`. Both currently hold placeholder entries (`placeholder: true`) for the institutions and awards named in the original brief. Replace the bracketed text, then remove `placeholder`. Awards with the same `group` are shown together under that heading. Ongoing degrees use `ongoing: true`. Skills shown on Home live in `src/data/skills.ts`; list only tools you can discuss. Highlights in the About panel are `profile.highlights`. Update professional narrative in `src/pages/about.astro` and profile summary in `src/data/profile.ts` as evidence changes. Do not publish private addresses, private phone numbers, restricted procedures, or unrelated personal information.

Current interests live in `src/content/interests/`. They use `professional-development` or `concept-development`, not an expertise/completion label. BROVERS remains a concept until documented evidence supports a change.

## Profile, portrait and approved documents

`src/data/profile.ts` contains optional `linkedin`, `email`, `portrait`, `heroImage`, `resume`, and `academicCv` fields. Undefined optional fields produce no links, except in Home’s Contact section, which shows a bracketed placeholder for a missing email or LinkedIn URL. Verify professional contact URLs before adding them.

For an approved résumé or CV:

1. Review the exact PDF for public distribution and remove private data.
2. Put it in `public/documents/` using a stable filename.
3. Set `profile.resume` or `profile.academicCv` to its `/documents/…pdf` path.
4. Update the asset inventory and content audit.
5. Run `npm run verify`; the output checker permits only the explicitly configured résumé/CV documents. Other public papers require an explicit reviewed allowlist addition in the validator call.

Set `profile.portrait` to the approved image’s absolute site path. It replaces the headshot placeholder in Home’s About panel and the neutral AT placeholder on the About page. Set `profile.heroImage` to an approved wide photograph for the opening background; aim for at least 1600 × 1000 with enough space for centered white text. Until then the hero shows the night sky and gold orbit; an approved photo appears under a dark overlay with the orbit above it. The photo is decorative; the visible name and title carry the introduction.

## Future Spanish and Portuguese editions

Collections carry `language: en | es | pt`. Shared navigation and reusable interface strings are centralized in `src/data/navigation.ts` and `src/data/ui.ts`. English is the only published edition. To add translations, create language-specific collection records and routes, pass the selected language through layouts and collection queries, translate the relevant interface/content strings, and add canonical/alternate-language metadata. The existing English routes can stay stable. No nonfunctional language selector is exposed.

## Final update checks

Run `npm run verify`, then build/browser checks for changes to layout or interactions. Review the public content, screenshots, and `dist/` inventory before pushing. External links use `npm run check:external`. A clean automated run does not verify a credential, scientific result, copyright permission, or physical model: those need source review.
