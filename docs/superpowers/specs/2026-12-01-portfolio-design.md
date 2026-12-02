# Aerospace portfolio design

Source: the user-supplied “Personal Aerospace Engineering Portfolio — GitHub Pages Implementation” brief (29 sections, 2026-12-01). This document records implementation decisions; the supplied brief remains authoritative.

## Intent
Create Andy Torres’s credible engineering and academic portfolio for recruiters, researchers, and collaborators. Show engineering evidence, distinguish current work from emerging interests, and make ordinary updates possible through Markdown.

## Constraints and approach
The brief selects Astro, static output, npm, Markdown/MDX collections, KaTeX, plain CSS, native browser interactions, and GitHub Pages at https://andytorrestb.github.io. This is the single suitable approach within those constraints. A client-rendered framework adds unnecessary JavaScript; a hosted CMS adds a service dependency. Neither fits the requested implementation.

The workspace is empty and is not a Git checkout. The target repository API returns 404 (not proof that it does not exist). Build locally and prepare Actions; do not create a remote repository, push, or publish. The brief explicitly requests continuous implementation and testing rather than stopping at planning, so proceed without additional design and plan approval rounds.

## Visual direction
Engineering editorial: off-white and midnight surfaces, steel-blue links, restrained brass details, strong Inter headings, Source Sans 3 body, and IBM Plex Mono metadata. Use locally packaged fonts, fine rules, readable text columns, and an airy asymmetric hero. Four project cards form a two-column grid. Avoid decorative charts, false scientific results, stock aerospace imagery, and fabricated portraits. Authentic repository imagery is used only with recorded licensing and explicit context; missing research figures and headshot receive clearly identified neutral placeholders.

## Structure and behavior
Home, Projects, Research, About, CV, four content-generated project pages, and a useful 404. Home follows the requested section order. Project pages expose a concise overview, methodology, limitations, source references, and optional native disclosures with technical equations. Collections cover projects, publications, experience, and interests. Shared data covers profile, education, awards, navigation, and English interface strings. Unverified records are drafts; missing optional PDFs and contact links produce no buttons.

System/light/dark themes initialize before paint, survive navigation and reload, and tolerate blocked storage. The mobile menu and category filter progressively enhance HTML. Every project and all navigation remain reachable without JavaScript. Theme controls appear only when functional.

## Content evidence
Inspect public PyRPOD and rarefiedPlume documentation and relevant source/tests. PyRPOD is a fork of plume-kit/PyRPOD; do not imply sole authorship. rarefiedPlume explicitly disclaims physical validation; preserve that distinction. Graduate-thesis scope and BROVERS interest come from the brief and remain ongoing. Senior-design details, exact NASA roles, education, awards, publications, headshot, and professional PDFs are absent and must be tracked in the content and asset inventories rather than invented.

## Verification and handoff
Validate schemas/types, build cleanly with npm ci, check every output page/internal anchor/local asset, run interaction and accessibility browser checks at 360/390/768/1024/1440 widths, test no-JavaScript and unavailable-storage cases, and capture desktop/mobile screenshots. Prepare minimum-permission pull-request checks and default-branch-only Pages deployment. Record actual commands, results, gaps, and deployment status. Lighthouse targets are measured if tooling permits, not promised.
