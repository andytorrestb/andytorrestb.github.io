# Asset inventory

Reviewed 2026-12-02. Repository imagery is reproduced unchanged, with source links and a copy of the GPL license in `public/licenses/GPL-3.0.txt`. No NASA or university imagery was assumed to be reusable. Source pinning and public credits make attribution inspectable.

| Local asset | Original source | License / release context | Use |
| --- | --- | --- | --- |
| `public/images/projects/pyrpod.png` | [PyRPOD/data/img/PyRPOD.png](https://github.com/andytorrestb/PyRPOD/blob/f1e824ff5341a952de57eb45cb68846884cb5233/data/img/PyRPOD.png) | Public repository GPL-3.0, original contributors; unchanged | Project artwork, not a scientific result or a flight-certification claim. 1824 × 281 PNG. |
| `public/images/projects/surface-centroids.png` | [rarefiedPlume/cases/3d-inflow/centroids.png](https://github.com/andytorrestb/rarefiedPlume/blob/01a057f1f9dfe56d347f7ca2edba994e94b2ba5e/cases/3d-inflow/centroids.png) | Public GPL-3.0-or-later repository, original contributors; unchanged | Home’s About-panel geometry illustration, not a flow prediction. 640 × 480 PNG. |
| `public/images/projects/legacy-plume-pressure.png` | [legacy particle-resolution study image](https://github.com/andytorrestb/rarefiedPlume/blob/01a057f1f9dfe56d347f7ca2edba994e94b2ba5e/cases/solar_panel_particle_resolution_study/Fnum_2.5e15/plume_pressure_h_5_m.0000.png) | Public GPL-3.0-or-later repository; unchanged historical output | Surface-pressure contour. Not physically validated; legacy case not currently runnable on the supported stack. 830 × 771 PNG. |
| `/favicon.svg`, generated from `src/pages/favicon.svg.ts` | Original AT typographic monogram, shared artwork in `src/lib/favicon.ts` | Created for this portfolio | Night-sky icon with a gold square on a tilted orbit. The static build emits the SVG; the browser draws local PNG animation frames. |
| Sora, IBM Plex Mono | Pinned Fontsource npm packages | SIL Open Font License; accompanying texts in `public/licenses/OFL-*.txt` | Local WOFF2 fonts. Latin normal variable headings/body; mono face for technical code. No font CDN requests. |
| KaTeX equation styles and fonts | Pinned KaTeX npm package | MIT; unchanged package copyright and license in `public/licenses/MIT-KaTeX.txt` | Local mathematical typography used by build-time equations. |

PNG originals are small (approximately 120 KB, 64 KB, 60 KB respectively), preserve scientific labels, and have explicit dimensions. Project imagery uses lazy loading; an optional hero photograph is prioritized when configured. Images sit on neutral white plates on the night-sky background. Public image-credit links appear on the relevant pages. No raster conversion was necessary.

## Missing approved assets

| Desired asset | Current treatment | Replacement requirements |
| --- | --- | --- |
| Professional headshot | Neutral AT portrait placeholder on About | Owner-approved photo; useful crop at least 400 × 400, meaningful alt text, no embedded private location metadata. |
| Wide hero photograph | Solid dark opening background | Owner-approved landscape photo, preferably at least 1600 × 1000; configure `profile.heroImage`. The reference site’s personal photograph is not reused. |
| Graduate thesis figure | Clearly labeled neutral figure placeholder | Current manuscript/presentation, exact caption, conditions, maturity and public-release approval. No fabricated plot. |
| Senior-design project image | Clearly labeled neutral project placeholder | Original photo/diagram, source credit, team permissions where applicable. |
| Résumé and academic CV PDFs | No download links | Approved public PDFs with addresses/private phone numbers and restricted material removed. |
| Papers, presentations, posters | No file links | Verified bibliographic record and public distribution rights. |
| Professional-experience imagery | Omitted | Original approved images with a public-release and reuse basis. |
| BROVERS proposal images | Omitted | Approved proposal materials; concept status retained. |

No stock photographs, generated simulation figures, fictional engineering results, synthetic portraits, third-party tracking pixels, or unapproved document downloads are included.
