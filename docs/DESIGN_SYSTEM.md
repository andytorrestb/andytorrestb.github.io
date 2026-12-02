# Design system

The portfolio uses a restrained engineering-editorial layout: readable text columns, fine rules, a two-column case-study grid, original technical imagery, and clear distinctions among established work, ongoing research, and emerging interests.

## Color and themes

`src/styles/tokens.css` owns semantic CSS variables. Reference palette: midnight `#10151E`, off-white `#F9FAFC`, steel `#517CA7`, slate `#8295AA`, brass `#C19B63`. Accessible semantic foregrounds adapt the reference colors: light-theme links use `#315E8C`, dark-theme links `#9BBFE3`. Brass-like notice colors are limited to documentation-pending labels. Borders and surfaces are restrained; no gradients, glow, decorative data, or animated backgrounds are used.

Light, dark, and system preferences initialize in the document head before primary rendering. Storage failures fall back safely; system mode follows operating-system changes. CSS also follows the OS without JavaScript. Theme controls are hidden until functional. Scientific images retain their original white backgrounds and colors.

## Typography

Inter variable for headings, Source Sans 3 variable for body, IBM Plex Mono normal for secondary metadata. All fonts are locally packaged WOFF2 and use `font-display: swap`; no font-CDN request is required. Body is 18 px at the default root size; regular UI controls are 14–16 px. Secondary metadata uses 12–13 px. Type sizes use rem/clamp and browser font settings are respected. The Latin subsets and licenses are explicit.

## Layout and components

The main content width is 1160 px with fluid gutters. At 760 px and below, hero, project grid, sidebars, experience and interests become single-column. The no-JavaScript mobile navigation remains visible. With JavaScript, Menu toggles it and Escape closes it with focus returned to the button. All navigation remains in normal document flow.

Project imagery has a fixed aspect ratio and full-image containment. Neutral placeholders preserve dimensions and explicitly name missing material. Project pages provide visible overview, role, status, evidence boundary, sources, related projects, and optional technical disclosures. Publication and experience components derive their content from validated collections, omitting drafts.

## Accessibility and motion

Semantic landmarks, one primary h1 per page, descriptive links and alt text, a skip link, visible keyboard focus, native select/details controls, aria-expanded menu state, pressed filter state, and live project counts are included. The site respects reduced motion. KaTeX provides mathematical markup at build time; equations have an independent overflow container. Print CSS hides navigation/controls and formats the CV with high-contrast surfaces.

The automated browser suite checks the 360, 390, 768, 1024 and 1440 px widths, plus axe WCAG A/AA rule sets in light/dark. Automated results do not establish complete WCAG conformance or replace assistive-technology and human review.
