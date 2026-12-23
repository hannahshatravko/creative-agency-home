# Creative Agency website: working rules

Static site: plain HTML, CSS and JS. No build step. Read this before changing anything.

## Where things are
- `index.html`: homepage
- `work/<case>/index.html`: six case study pages, all with the same layout
- `css/styles.css`: design tokens, text styles, buttons, cards, header, footer
- `css/case.css`: case study pages only
- `js/main.js`: homepage only. `site-chrome.js`: inner pages only. `site-motion.js`: all pages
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
- Layout: 1440px wide, 64px side margins, 24px gaps, sections with 40px rounded top corners
- Set `data-theme="dark"` or `"light"` on each section, because the header changes colour from it

## New pages
- Load `css/fonts.css` and `css/styles.css`. Don't write a separate style set inside the page
- Copy the header, footer and script list from an existing case page. Fix the relative paths
- The header and footer are copied into every page, so a change to them must be made in all pages

## Before pushing
- Open the changed pages in a browser at 1440px and 390px wide
- Check links, keyboard focus, text contrast, alt text and reduced motion
- Check that the homepage and one case page still look the same
