# Kai Zeng · Academic Homepage

A static academic homepage adapted from [w-r-s/academic-homepage-template](https://github.com/w-r-s/academic-homepage-template). The portrait is from Kai Zeng’s Google Scholar profile. The Loupe thumbnail uses the supplied comparison and benchmark figure. Other publication thumbnails use the method overview figures from the linked arXiv papers.

`index.html` contains the biography, publications, education, awards, and visitor map. The map and its caption link to `visitors.html`, which shows the same total and a country breakdown using the read-only `GET /api/visitors` endpoint. `homepage-visitors.css` contains the template styles and responsive adjustments. `site-actions.js` powers filtering, author-list expansion, copy buttons, and the back-to-top control.

Published at [zengkaiya.github.io](https://zengkaiya.github.io/). GitHub Pages serves the static homepage and interactive map. Live statistics rely on the Cloudflare Worker and D1 database included in the full source export.
