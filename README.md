# Abdul Hadi website (GitHub Pages, no backend)

A futuristic portfolio: 3D hero (Three.js), GSAP animation, ecosystem map, journey timeline, contact, footer.
Everything lives in this repo. `build.py` turns `content/` + `static/` into the finished site and a GitHub Action publishes it.
The Action also downloads GSAP, Three.js and the fonts (pinned versions) and serves them from your own site.

## Go live
1. Upload everything in this package to the root of the repo (`mrabdulhadidev/mrabdulhadidev.github.io`, branch `main`). Keep the hidden `.github` folder.
2. Settings > Pages > Build and deployment > Source = **GitHub Actions**.
3. Actions tab: wait for "Build and deploy" to turn green. Then open the site.
4. If it turns red: set Pages Source back to "Deploy from a branch" (your old site returns), open the red run and send the error text to Claude.
5. After it is green, delete the old root files: index.html, sitemap.xml, robots.txt, privacy.html, cookies.html, cookie-consent.js, google474f14c0a4411099.html (the new ones live in `static/`).

## Edit your content (no code)
- Admin: https://mrabdulhadidev.github.io/admin/ (sign in with GitHub). Edit text, layers, scenarios, journey, FAQ, prices. "Selected work" only appears when you publish at least one item.
- Or edit the JSON files in `content/` directly on github.com (pencil icon).
- Policy text: `content/pages/privacy.html` and `cookies.html`.

## Analytics (optional, cookie-free)
Create a Cloudflare Web Analytics site, copy the token, paste it into `CF_ANALYTICS_TOKEN` at the top of `static/cookie-consent.js`. It loads only after a visitor presses "Accept cookies".

## Confirm before announcing
- FAQ answers (ownership, support, payment, clients abroad) in `content/ecosystem.json`.
- Privacy: 24-month retention and Cloudflare analytics wording in `content/pages/`.
- Book page: add where to get the book (`build.py`, function book()).
- Numbers shown (47 screens, 19 tables, 4 roles, 10,000+ load-tested): keep proof you can show.

## Search engines
Search Console: add `https://mrabdulhadidev.github.io/`, submit `sitemap.xml`, request indexing for `/`, `/ecosystem/`, `/book/`. Same in Bing Webmaster Tools.

## Test locally
`python build.py` then `python -m http.server -d _site 8000`. (3D and animations need the vendor files that the GitHub Action downloads; without them the site shows the plain, fully readable version.)
