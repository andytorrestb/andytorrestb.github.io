# Design system

The current design follows the owner-selected visual reference, [Taylor Peterson’s portfolio](https://taylorpeterson5.github.io/), and the explicit choice to reorganize Home into clean scrolling sections. It replaces the original engineering-editorial hero/grid with a conventional personal-portfolio layout.

## Color and themes

Semantic colors live in src/styles/tokens.css. Light mode uses a pale-gray page, white content surfaces, dark neutral text and restrained purple accents. Dark mode uses charcoal/plum surfaces and lighter purple links. Scientific figures retain their original white backgrounds and colors. Small shadows separate content rows; headings use a short purple underline.

System/light/dark preferences, pre-paint initialization, storage fallback and OS changes are preserved. Inline links have a visible underline as well as accent color. The dark hero uses its own accessible foreground/control variables in either page theme.

## Typography

Locally hosted Montserrat variable for headings, Open Sans variable for body, and IBM Plex Mono for technical code. These match the reference’s heading/body families while keeping font delivery local. Latin WOFF2 faces use font-display swap and include SIL Open Font License notices.

Body text is 16 px at the default root size with a 1.75 line height. Secondary metadata is 12–13 px; regular controls are 14–15 px. Headings use a conventional hierarchy with less tracking and fewer technical labels.

## Layout and components

The content width is 1100 px with fluid gutters. Home follows the reference’s outline: a centered dark opening, then About (headshot, highlights, education, introduction and a CV card), Experience, Awards & honors, Featured projects, Skills and Contact. Header links jump to those sections from any page, and Projects and Research keep their own pages. Each experience entry is a white card: photo on the left; logo, role, organization and team, then a rule, project and dates, the full description and links on the right. Cards stack on narrow screens. Awards and skill groups are white cards in an auto-fitting grid, and skills appear as rounded tags. Placeholder images (`public/images/placeholders/`) are plain gray SVGs until real photos are supplied. An approved optional profile.heroImage can provide a wide hero photo; the current solid background does not imply a missing or fabricated image. An approved profile.portrait replaces the headshot placeholder in the About panel; the geometry illustration now appears in the graduate research experience entry.

All standalone routes remain. Projects, Research, About, CV and case studies share the same typography, surfaces and controls. Project cards are single rows on desktop and stack on smaller screens. Images remain fully contained; data attributes, collection-driven links and filtering contracts are unchanged.

Header/menu behavior uses a consistent 900/901 px breakpoint in CSS, scoped navigation styles and the resize handler. Without JavaScript, the navigation remains visible. Narrow content switches to a single column at 700 px. Print styles keep the CV readable and omit controls.

## Accessibility

Native links, select and details controls, skip navigation, focus indicators, descriptive image alternatives, live filter counts, mathematical markup and reduced-motion support are retained. Learn More is a native #about link and works without JavaScript. Tests cover the requested five widths, both-theme axe rules, keyboard/mobile behavior, storage failure and technical details.

Automated checks do not replace manual assistive-technology or real-device review. No animations, tracking scripts, borrowed personal photos, invented credentials, or reference-owner content were added.
