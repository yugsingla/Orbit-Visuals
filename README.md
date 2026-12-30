# Orbit Visuals portfolio

The site at [orbitvisuals.in](https://orbitvisuals.in). GitHub Pages serves these files exactly as they are, so there is nothing to install or build.

| Path | What it holds |
| --- | --- |
| `js/content.js` | All text, links and videos. **Start here to update the site.** |
| `images/` | Portrait, color grading frames, mouse cursor, icons and `share.jpg` (the picture shown when the link is shared) |
| `index.html` | Page title, search description, facts for Google, and a plain copy of the text for search engines. Update it when `js/content.js` changes. |
| `robots.txt`, `sitemap.xml` | Tell search engines what to read |
| `css/style.css` | Colours, fonts and layout |
| `js/components/` | One file per section of the page |
| `js/effects.js`, `js/loader.js`, `js/youtube.js` | Scroll motion, intro screen, YouTube helpers |
| `js/lib/react.js` | React, bundled into one file. No need to touch it. |
| `CNAME` | Connects the custom domain. Do not delete. |

To view it on your computer, run `npx serve` in this folder and open the address it prints. Opening `index.html` by double-clicking does not work, because browsers block JavaScript modules in local files.

Changes merged into `main` go live on their own, usually within a couple of minutes.
