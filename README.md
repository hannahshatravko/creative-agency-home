# Andersen Creative Agency

[Download the complete site from main](https://github.com/hannahshatravko/creative-agency-home/archive/refs/heads/main.zip) and extract the entire ZIP, or clone this repository. Open `index.html` in a browser. Keep `assets/`, `css/`, `js/` and `work/` next to `index.html`.

The **Work** section links to Lexus, Yokohama, Mizuno, Wataniya, Royal Opera and Roemer Capital. The repository includes the homepage showreel, all six case films, images and fonts.

For an HTTP preview, run `python3 -m http.server 8000 --bind 127.0.0.1` from the project root and open [localhost](http://127.0.0.1:8000/). No build step or package installation is required.

## Shared components

Edit [js/site-layout.js](js/site-layout.js) to change the header, navigation links, Back to top, footer or office contacts across all pages. The browser renders these components with JavaScript. Keep the script paths relative so navigation also works from an extracted ZIP.

Shared styles live in [css/styles.css](css/styles.css) and [css/responsive.css](css/responsive.css). [js/site-menu.js](js/site-menu.js) handles menu interactions, [js/site-chrome.js](js/site-chrome.js) handles the fixed controls and [js/site-motion.js](js/site-motion.js) provides scrolling and reveal effects.
