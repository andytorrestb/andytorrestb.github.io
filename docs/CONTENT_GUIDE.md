# Maintaining the portfolio

Ordinary updates live in Markdown and small data files. After an update, run `npm run verify`. On Windows PowerShell, substitute `npm.cmd` if required by the execution policy. Review new public material before putting it under `public/`.

## Add or update a project

The homepage project cards are currently switched off: the Projects section shows a "Coming soon" panel instead. To show the cards again, set `projects: true` in `src/data/features.ts`. Project content is still loaded and validated while the cards are hidden, and the tests that need the cards skip themselves until they return.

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

Set `draft: false` only after review and `featured: true` to include the card on the homepage. `featuredOrder` sorts featured cards (lower first); the initial four records use 1–4. The card shows the summary, status, categories, and visual, with a direct repository link when configured. Projects without a repository render without a link. Long-form Markdown/MDX bodies are retained as source material but are not published, and adding a project creates no new route. Use a unique slug; duplicate slugs or unknown related projects fail the build.

Controlled statuses: `completed`, `active-development`, `ongoing-research`, `concept-development`, `archived`, `documentation-pending`. The last one is an evidence status for an entry whose actual maturity has not been established. Never infer completion from a project title. Categories are ordinary strings and may contain multiple areas; the first two appear as card tags.

Optional fields: `repository` (absolute URL), `startDate`, `endDate`, `contributions` (list), and `publicationLinks` (list of `label` / `url`). Each reference uses the same `label` / `url` shape. Related items use their **slug**, not their file path.

### Figures

Put reviewed imagery under `public/images/projects/`. Add `coverImage: /images/projects/your-image.webp`, descriptive `coverAlt`, and an accurate `coverCaption`. Add its source, rights, release status, dimensions, and limitations to `ASSET_INVENTORY.md`, retain required license notices under `public/licenses/`, and link image credits directly to the source where shown. There is no separate credits page.

`visual` selects the existing cover treatment: `pyrpod` (wide logo), `plume` (full uncropped figure), `thesis` (research placeholder), or `design` (design placeholder). Images are contained on white plates and never color-inverted. Keep labels readable and provide the original/full-size link. Do not invent a figure merely to fill a space. Small original PNGs may be preferable to lossy conversions for technical labels.

### Equations, technical details and tables

Inline math uses `$...$`; displayed equations use `$$` on separate lines. KaTeX runs at build time. Use `.mdx` for native `<details><summary>…</summary>…</details>` sections containing Markdown and equations. Keep blank lines around Markdown blocks inside disclosures. Essential conclusions should remain visible outside disclosures. Simple tables render directly; equations have their own horizontal scrolling containers on small screens. Check exceptionally wide tables at 360 px before publication.

## Publications and presentations

Publication and presentation records under `src/content/publications/` are not rendered by the one-page site. Keep any retained records accurate and reviewed; adding a record does not create a section or route. Education and awards continue to render from their data files on the homepage.

The existing `README.md` record is an excluded inventory stub, not a publication. Remove/replace it when adding real records. Do not assign a status such as accepted/published without a source. A supplied paper is not automatically authorized for redistribution.

## Experience and biography

Experience records live in `src/content/experience/`, one file per role, newest first by `order` (lower appears first). Each entry follows the reference layout: photo, logo, role, organization, team, project, dates, a few paragraphs, and links.

- Required: `title` (role), `organization`, `period` (display dates, e.g. `6/2021 – 8/2021`), `order`, `language`, `draft`.
- Optional: `team`, `project`, `location`, `startDate`, `endDate`; `image` + `imageAlt` + `imageCaption` (+ `imageCreditUrl`, + `imagePlate: none` to show a transparent emblem on the card's dark background instead of the white plate); `logo` + `logoAlt`; `links` (list of `label` and `url`, where `url` is a homepage anchor like `/#projects` or an `https://` URL).
- The Markdown body is shown in full: two to four short paragraphs, with the main tools in **bold**.
- There is no separate CV page; the homepage can be printed using the browser.

**Placeholders.** Entries with `placeholder: true` still contain bracketed text such as `[Role title]`. Replace every bracketed value, swap `/images/placeholders/*.svg` for real images in `public/images/`, then delete the `placeholder` line. `npm run check:output` lists each page that still shows placeholder content. It does not fail the build, so check its output before merging to `main`, because merging deploys the site.

Logos: use an organization’s logo only where its brand rules allow. NASA restricts use of its insignia, so a photo, or no logo, is safer for NASA roles.

Degree records live in `src/data/education.ts` and awards in `src/data/awards.ts`. Replace any bracketed placeholder text before removing its `placeholder` flag. Awards with the same `group` are shown together under that heading. Ongoing degrees use `ongoing: true`. Skills shown on Home live in `src/data/skills.ts`; list only tools you can discuss. Update the About section in `src/pages/index.astro` and profile summary in `src/data/profile.ts` as evidence changes. Do not publish private addresses, private phone numbers, restricted procedures, or unrelated personal information.

Retained interest records live in `src/content/interests/` but are not rendered automatically. They use `professional-development` or `concept-development`, not an expertise/completion label. BROVERS remains a concept until documented evidence supports a change.

## Profile, portrait and approved documents

`src/data/profile.ts` contains optional `linkedin`, `email`, `portrait`, `heroImage`, `resume`, and `academicCv` fields. Home’s Contact section shows a bracketed placeholder for a missing email or LinkedIn URL. Verify professional contact URLs before adding them. The retained `resume` and `academicCv` settings allowlist public documents in the output validator; they no longer create links automatically.

For an approved résumé or CV:

1. Review the exact PDF for public distribution and remove private data.
2. Put it in `public/documents/` using a stable filename.
3. Set `profile.resume` or `profile.academicCv` to its `/documents/…pdf` path.
4. Update the asset inventory and content audit.
5. Run `npm run verify`; the output checker permits only the explicitly configured résumé/CV documents. Other public papers require an explicit reviewed allowlist addition in the validator call.

Set `profile.portrait` to the approved image’s absolute site path. It replaces the headshot placeholder in Home’s About panel. Set `profile.heroImage` to an approved wide photograph for the opening background; aim for at least 1600 × 1000 with enough space for centered white text. Until then the hero shows the night sky and gold orbit; an approved photo appears under a dark overlay with the orbit above it. The photo is decorative; the visible name and title carry the introduction.

## Future Spanish and Portuguese editions

Collections carry `language: en | es | pt`. Shared navigation and reusable interface strings are centralized in `src/data/navigation.ts` and `src/data/ui.ts`. English is the only published edition. To add translations, create language-specific collection records and routes, pass the selected language through layouts and collection queries, translate the relevant interface/content strings, and add canonical/alternate-language metadata. The existing English routes can stay stable. No nonfunctional language selector is exposed.

## Final update checks

Run `npm run verify`, then build/browser checks for changes to layout or interactions. Review the public content, screenshots, and `dist/` inventory before pushing. External links use `npm run check:external`. A clean automated run does not verify a credential, scientific result, copyright permission, or physical model: those need source review.
