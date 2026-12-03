# Asset inventory

Reviewed 2026-12-02. Repository imagery is reproduced unchanged, with source links and a copy of the GPL license in `public/licenses/GPL-3.0.txt`. Organization logos were added 2026-12-03 at the owner's direction, taken from the reference site https://taylorpeterson5.github.io/, from owner-named nasa.gov pages, or supplied by the owner; no other image sources were searched. Source pinning and public credits make attribution inspectable.

| Local asset | Original source | License / release context | Use |
| --- | --- | --- | --- |
| `public/images/projects/pyrpod.png` | [PyRPOD/data/img/PyRPOD.png](https://github.com/andytorrestb/PyRPOD/blob/f1e824ff5341a952de57eb45cb68846884cb5233/data/img/PyRPOD.png) | Public repository GPL-3.0, original contributors; unchanged | Project artwork, not a scientific result or a flight-certification claim. 1824 × 281 PNG. |
| `public/images/projects/surface-centroids.png` | [rarefiedPlume/cases/3d-inflow/centroids.png](https://github.com/andytorrestb/rarefiedPlume/blob/01a057f1f9dfe56d347f7ca2edba994e94b2ba5e/cases/3d-inflow/centroids.png) | Public GPL-3.0-or-later repository, original contributors; unchanged | Home’s About-panel geometry illustration, not a flow prediction. 640 × 480 PNG. |
| `public/images/projects/legacy-plume-pressure.png` | [legacy particle-resolution study image](https://github.com/andytorrestb/rarefiedPlume/blob/01a057f1f9dfe56d347f7ca2edba994e94b2ba5e/cases/solar_panel_particle_resolution_study/Fnum_2.5e15/plume_pressure_h_5_m.0000.png) | Public GPL-3.0-or-later repository; unchanged historical output | Surface-pressure contour. Not physically validated; legacy case not currently runnable on the supported stack. 830 × 771 PNG. |
| `public/images/logos/nasa-meatball.png` | [taylorpeterson5.github.io/assets/img/nasa-logo.png](https://taylorpeterson5.github.io/assets/img/nasa-logo.png) | NASA insignia; owner-directed use for owner's NASA rotations. Transparent margins trimmed and scaled to 224 × 184 PNG (from 700 × 528) | Organization logo on all four NASA experience entries (Kennedy, Marshall, Johnson ×2). |
| `public/images/logos/afmd.png` | [nasa.gov/wp-content/uploads/2023/06/eg-division-logo.jpg](https://www.nasa.gov/wp-content/uploads/2023/06/eg-division-logo.jpg), shown on [JSC Engineering](https://www.nasa.gov/johnson/engineering/) | NASA JSC Aeroscience and Flight Mechanics Division (EG) logo; owner-directed use. White background outside the oval made transparent, trimmed, scaled to 800 × 591 and reduced to a 256-color PNG (from 3000 × 2400 JPEG) | Photo-slot image on the upcoming Johnson Aerosciences CFD / RGD rotation, credited to NASA. |
| `public/images/logos/fod.png` | [nasa.gov/wp-content/uploads/2023/05/fod2023-small.png](https://www.nasa.gov/wp-content/uploads/2023/05/fod2023-small.png), shown on [FOD: Who We Are](https://www.nasa.gov/johnson/nasa-flight-operations-directorate/fod-who-we-are/) | NASA Flight Operations Directorate 2023 emblem; owner-directed use. Transparent margins trimmed and reduced to a 256-color PNG at full 400 × 371 size; the page offers no larger version | Photo-slot image on the current Johnson Trajectory / FOD rotation, credited to NASA. |
| `public/images/logos/msfc-engineering.png` | Supplied by the owner on 2026-12-03 | NASA Marshall Space Flight Center Engineering logo; owner-supplied. Black corners replaced with an anti-aliased circular transparent mask; kept at native 225 × 225 (no upscaling) | Photo-slot image on the Marshall Propulsion CFD entry, credited to NASA. |
| `public/images/logos/nsf.png` | [taylorpeterson5.github.io/assets/img/NSF.PNG](https://taylorpeterson5.github.io/assets/img/NSF.PNG) | National Science Foundation logo; owner-directed use for owner's NSF award. Transparent margins trimmed and scaled to 224 × 224 PNG (from 1722 × 1731, 1.4 MB → 62 KB) | Organization logo on the NSF award entry. |
| `public/images/logos/ucf-seal.png` | [taylorpeterson5.github.io/assets/img/UCFLogo.png](https://taylorpeterson5.github.io/assets/img/UCFLogo.png) | University of Central Florida seal; owner-directed use. Transparent margins trimmed and scaled to 224 × 224 PNG (from 2000 × 1258) | Logo on the NASA MUREP award entry, which UCF administered. |
| `public/images/logos/fsgc.png` | Supplied by the owner on 2026-12-03 | NASA Florida Space Grant Consortium logo; owner-supplied. Transparent margins trimmed and scaled to 224 × 224 PNG (from 600 × 600) | Organization logo on the Florida Space Grant Consortium award entry. |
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
