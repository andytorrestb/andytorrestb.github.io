# Orbiting favicon

**Goal:** Turn the favicon's blue square into a gold satellite orbiting the existing AT initials, in the style of the hero.

**Design:** Keep the vector monogram, use the site's night-sky/gold colors, and draw a tilted ring with its far half behind the initials and near half in front. Use a 12-second lap so motion remains visible at tab-icon size. The original square becomes the satellite.

**Approach:** Generate the still SVG during the static Astro build from shared drawing constants. A small browser controller draws 64-pixel PNG frames locally at eight frames per second. This avoids relying on animation within the SVG favicon itself. No dependencies or server are added. Native SVG/GIF animation alone was rejected because browser tab-icon animation varies.

**Constraints:** Keep the still icon for no JavaScript, reduced motion, saved pause, and unavailable canvas. Share the existing orbit pause control. Stop updates in hidden tabs and on page hide; resume without jumping. Preserve the one-page site and current hero behavior.

## Steps

- [x] Add browser checks for the real icon artwork, changing frames, pause/resume, motion preference, hidden-tab behavior, and fallbacks. Observe the animation check fail before implementation.
- [x] Implement shared vector/canvas artwork, the static SVG endpoint, and the browser controller. Connect the existing pause control.
- [x] Verify types, unit/content checks, static output, and the browser suite. Inspect the icon at tab sizes and update asset/design documentation.

**Verification limit:** Browser tests can verify generated frames and favicon link updates. The browser's own tab chrome ultimately decides whether to display changing icons; unsupported browsers retain the still gold icon.

**Results:** The animation test first failed against the old static SVG. The implementation passed all 18 unit tests, 3 content-build tests, 38-file Astro diagnostics, production build, output validation, and all 54 browser tests. Static/animated artwork was visually inspected at 16, 32, and 96 pixels. The site still emits only two HTML files (homepage and 404), and its sitemap contains only the homepage.
