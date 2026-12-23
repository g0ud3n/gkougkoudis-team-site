# gkougkoudis team · site

Static site for **gkougkoudisteam.gr** (RE/MAX delta ktima, Λάρισα & Κατερίνη).

- `index.html`, `assets/` — the page (HTML/CSS/JS). three.js r128 + GSAP 3.12.5 are local copies in `assets/vendor/` (from npm), the video is in `assets/video/`.
- `data/listings.json` — the team's live listings, refreshed every day by
  `.github/workflows/update-listings.yml`, which runs `scripts/fetch_listings.py`
  against the public WordPress API of remax-deltaktima.gr (author 62 = team page).
- `scripts/prerender_listings.py` then writes the same listings as static HTML into `index.html` (between the `listings:start` / `listings:end` comments), so search engines see them without JavaScript. Don't edit that block by hand.
- Hosted on GitHub Pages from `main` (root).
