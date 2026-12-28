# Creative Agency website: working rules

Static site: plain HTML, CSS and JS. No build step. Read this before changing anything.

## Where things are
- `index.html`: homepage
- `work/<case>/index.html`: six case study pages, all with the same layout
- `css/styles.css`: design tokens, text styles, buttons, cards, header, footer
- `css/responsive.css`: shared responsive layer (margins, type scale, section spacing, header, mobile menu, footer). Works on pages with `<body class="fluid">`
- `about/index.html`: About page, with `css/about.css` and `js/about.js` for what is new on it
- `css/home.css`: homepage layout. Also loaded by pages that reuse its blocks, such as About
- `css/case.css`: case study pages only
- `js/site-layout.js` supplies the Andersen strip, header, Back to top, footer, office details and navigation links on every page
- `js/site-menu.js` handles the menu, `js/site-chrome.js` manages header and Back to top behaviour, and `js/site-motion.js` provides shared scrolling and reveals
- `js/main.js` handles the homepage and About stack. `js/case-motion.js` handles case chapters and films
- `assets/`: fonts, logos, photos, video

## Git
- Never push to `main`. Start from the latest `main`, one branch per task: `<name>/<task>`, e.g. `alex/audit-page`
- Open a pull request and wait for a review
- Never write `[deploy]` in a commit message or pull request title. On `main` it publishes the live site and costs Netlify credits
- Change only the files the task needs

## Design
- Use the colour, radius and spacing variables in `:root` of `css/styles.css`. Don't add new values
- Use the `t-*` text styles. Font is Roboto; headings are light (300)
- Accent words: `t-accent`, solid red, never a gradient
- Reuse existing buttons, section anchors and cards before making new ones
- Drawn at 1440px: 64px side margins, 24px gaps, sections with 40px rounded top corners
- Backgrounds fill the full window width. Content stays centred, at most 1312px wide
- No fixed page widths and no scaling the page with a script. Put layout in CSS, not in inline styles
- Breakpoints: up to 767px mobile, 768 to 1023px tablet, 1024px and up desktop
- Links inside text use `u-link`: always underlined, orange on hover on dark, red on light. Menu links have no underline
- A cookie banner, when it is added, is a small card at the bottom right (up to 400px wide), never a full-width bar. It must not cover the hero buttons, and Back to top moves above it while it is open
- Nothing may depend on hover only. Touch targets on mobile are about 44px
- Set `data-theme="dark"` or `"light"` on each section, because Back to top changes colour from it. The header is always a dark bar with white text

## New pages
- Load `css/fonts.css`, `css/styles.css` and `css/responsive.css`, and set `<body class="fluid">`. Don't write a separate style set inside the page
- Give the single main element `id="top"`. Use `class="page"` for the homepage-style section stack or `class="fluid case-page"` on the body and a plain main for a case
- Load the same deferred scripts in the same order as the closest existing page, using relative paths. Load `js/site-layout.js` first, before the motion and menu scripts
- Edit shared markup and contact details once in `js/site-layout.js`. Keep page-specific content in the HTML. Check Back to top, mobile menu, What we do, Work and About on all page types

## Before pushing
- Open the changed pages in a browser at 1920, 1440, 1024, 768 and 390px wide
- Check links, keyboard focus, text contrast, alt text and reduced motion
- Check that the homepage and one case page still look the same
