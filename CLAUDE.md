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
- `js/site-menu.js`: mobile and tablet menu for `fluid` pages
- `css/rays.css`, `js/rays.js`: Rayform, the looping light on homepage backgrounds. The logo is a sun, light runs along its rays
- `js/main.js`: homepage and About. `site-chrome.js`: inner pages only. `site-motion.js`: all pages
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
- Looping motion stays soft and slow, moves only transform and opacity (or a small canvas), stops off screen and with reduced motion
- Nothing may depend on hover only. Touch targets on mobile are about 44px
- Set `data-theme="dark"` or `"light"` on each section, because the header changes colour from it

## New pages
- Load `css/fonts.css`, `css/styles.css` and `css/responsive.css`, and set `<body class="fluid">`. Don't write a separate style set inside the page
- Copy the header and footer from the homepage, and add `js/site-menu.js`. Fix the relative paths
- `js/site-chrome.js` still scales the header and footer on case pages. Don't use it on `fluid` pages until that is removed
- The header and footer are copied into every page, so a change to them must be made in all pages

## Before pushing
- Open the changed pages in a browser at 1920, 1440, 1024, 768 and 390px wide
- Check links, keyboard focus, text contrast, alt text and reduced motion
- Check that the homepage and one case page still look the same
