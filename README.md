# optimizediv.com — redesigned site

A 30-page static site (plain HTML/CSS/JS, no framework). Same logo, colors
(navy #0C2340, ocean #1E6FD9, aqua #2BC4E0, red accent #E2493B) and fonts
(Bricolage Grotesque + Figtree) as the original.

## Deploy (Vercel)
1. In Vercel: Add New > Project > import this GitHub repo.
2. Framework Preset: **Other**. Leave Build Command and Install Command empty;
   Root directory is the repo root. No build step is needed.
3. Deploy. Then in Project > Settings > Domains add `optimizediv.com` and
   `www.optimizediv.com` (redirect www to the apex), and update DNS as Vercel shows.
4. Submit https://optimizediv.com/sitemap.xml in Google Search Console and Bing Webmaster Tools.

`vercel.json` serves the folder-based pages at clean URLs with trailing slashes
(matching the canonical URLs), sets caching/security headers, and Vercel serves
`404.html` automatically. `.vercelignore` keeps `_build/` and this README off the live site.

## Edit content
All copy lives in `_build/build.py` (drips, prices, ingredients, towns, FAQ,
guides). Change it, then run:

    python3 _build/build.py
    node _build/og.js        # re-render social share images (needs Playwright)

`og.js` renders a branded 1200x630 share image for every page into
`assets/og/` (and copies the home one to `/og-image.jpg`). Re-run it when you
change a page title, price or town. After a deploy, check how links look with
https://www.opengraph.xyz or Facebook's Sharing Debugger (use "Scrape Again"
to refresh an old preview).

## Page map
- /                        Home
- /iv-menu/                Menu + price comparison
- /iv-menu/<drip>/         7 drip pages (Service + Offer + FAQ schema)
- /ingredients/            Ingredient glossary (DefinedTerm schema)
- /how-it-works/           HowTo schema
- /group-iv-therapy/       Bridal parties, households, teams
- /service-areas/ + 8 town pages
- /about/  /safety/  /faq/  /contact/
- /guides/ + 4 articles (Article schema)
- /404.html               Custom not-found page (Vercel serves it automatically, noindex)
- sitemap.xml, robots.txt (allows AI crawlers), llms.txt (AI summary)
- assets/og/               Per-page social share images (Open Graph + X/Twitter cards)
