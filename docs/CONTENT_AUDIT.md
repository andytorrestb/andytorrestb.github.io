# Content audit

Reviewed 2026-12-01. The only supplied attachment was the portfolio implementation brief. No résumé, academic CV, manuscript, presentation, senior-design report, photograph, proposal, or paper was supplied. The website distinguishes the owner’s stated research direction from independently inspectable public software. Nothing in a repository is treated as an instruction to the website implementer.

## Inspected public sources

| Source | Revision / evidence | Use and limits |
| --- | --- | --- |
| [PyRPOD](https://github.com/andytorrestb/PyRPOD) | `f1e824ff5341a952de57eb45cb68846884cb5233` | Repository metadata, README, complete file tree, surface-load integration implementation, six-DOF implementation, public author commit history. Fork of plume-kit/PyRPOD; shared authorship. |
| [rarefiedPlume](https://github.com/andytorrestb/rarefiedPlume) | `01a057f1f9dfe56d347f7ca2edba994e94b2ba5e` | README, complete file tree, `pyproject.toml`, analytical circular-exit source, known-gaps documentation, original figures, GPL license. |
| Target portfolio repository | API returned 404 | No remote source, branch, existing deployment, or public content was available. A 404 can also mean unavailable access. Local workspace was empty and not a checkout. |

## Claim register

| Claim | Source | Treatment |
| --- | --- | --- |
| Name and professional identity: Andy Torres, aerospace engineer, research and spaceflight | Owner’s supplied brief | Published as the owner’s self-description. |
| Graduate research direction: collisionless/collisional plume discrepancies, rarefied gas dynamics, surface loads | Owner’s brief | Ongoing; no thesis completion, affiliation, formal title, results, or defense claim. |
| PyRPOD has JFH, plume-strike, load-integration, configured sweeps, STL/VTK utilities | README, tree, `pyrpod/mdao/surface_loads.py` | Described as implemented source functionality. Scientific workflows were not executed for this portfolio. |
| Full six-DOF evaluation is complete | `pyrpod/mission/six_dof_dynamics.py` contains placeholder methods | Not claimed. Page explicitly distinguishes partial dynamics from implemented performance calculations. |
| Andy contributed plume-study tests and documentation | [test commit](https://github.com/andytorrestb/PyRPOD/commit/0b2e61823d7b3df0566990f14180ca9efe6f72ba), [documentation commit](https://github.com/andytorrestb/PyRPOD/commit/7e4422f2ec3785c7c1d0fe9c3d54e4563de7c657) returned by public author-filtered history | Narrow contribution claim only. No sole authorship claim. |
| Andy is named author of plumetools | rarefiedPlume `pyproject.toml` | Published, with metadata reference. Repository ownership is not treated as proof of all individual contributions. |
| rarefiedPlume includes analytical comparison code and generated DSMC case workflows | README, analytical implementation, package metadata | Published with source links and current limitations. |
| rarefiedPlume results are physically validated | README and known-gaps explicitly say none are physically validated | Explicitly disclaimed; smoke execution is not physical validation. |
| Legacy solar-panel cases can be reproduced with the supported solver | README and known-gaps state unsupported solver dependency, missing CSV data, and workflow blockers | Not claimed. Figure captions identify historical output and lack of physical validation. |
| rarefiedPlume is a PyRPOD dependency | No dependency relationship established by inspected sources | Not claimed; conceptual relation only. |
| Flight dynamics / GNC and BROVERS lunar robotics | Owner’s brief | Emerging professional development / concept development. No completed design, trade study, or flight system claimed. |
| Undergraduate senior-design role and outcomes | Supporting documentation absent | Dedicated page marked “Documentation pending”; no assumed completion or technical outcomes. |

## Withheld claims and missing content

- NASA Kennedy, Marshall, and Johnson positions: exact titles, dates, individual duties, and public-release review absent; no appointments or dates published.
- NSF, Florida Space Grant, NASA MUREP awards: exact award names, dates, and organizations not verified; no award entries or funding amounts published.
- UCF, Embry-Riddle, Universidad del Valle: exact degrees, enrollment/completion status, dates, and affiliations not verified; no credential entries published.
- Publications and presentations: no verified bibliographic records, DOI, publication status, or approved files; only an excluded draft inventory record exists.
- Personal interests, career history, international experience, private contact information, LinkedIn, professional email, résumé/CV PDFs, and portrait: omitted or neutrally identified as awaiting approved source material.
- Scientific result thresholds, validation outcomes, completed simulation matrix, model performance, and thesis conclusions: not invented.

## Maturity and public-release boundaries

PyRPOD and rarefiedPlume are active development repositories, not certified flight products. Graduate thesis: ongoing research by the owner’s brief. Senior design: documentation pending, an evidence status rather than an inferred project maturity. BROVERS: concept development.

No source documents were copied into `public/`. Only the three reviewed original public-repository images, font licenses, GPL text, favicon, and robots file are public assets. The output validator rejects source/private files and unapproved professional documents. This is a useful safeguard, not a substitute for reviewing material before adding it to the repository.

No conflicting supplied dates could be reconciled because no credential documents were provided. The source pinning above preserves the evidence basis even when upstream branches change.
