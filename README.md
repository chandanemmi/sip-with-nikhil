# sipwithnikhil — Next.js

The full website (calculators, SBI/LIC/Bond plans, Research, Family Tool, Portfolio, webinar booking) running on Next.js 14.

## Run
    npm install
    npm run dev        # http://localhost:3000
    npm run build && npm start

## How it is organised
- `source/site.html` — the single-file site (source of truth for content and logic).
- `npm run port` (`tools/port_html.py`) — regenerates everything below from it:
  - `public/site.css` — all styles
  - `public/js/*.js` — behaviour scripts, loaded in order by `src/components/SiteScripts.tsx`
  - `public/images/inline-*` — images that were embedded in the HTML
  - `src/content/body.html` — page markup, rendered on the server (good for SEO)
- `public/vendor/` — jsPDF and html2canvas, served from your own site (the Family Tool PDF no longer depends on a CDN)
- `src/app/layout.tsx` — page title, description, Open Graph, canonical URL, fonts

To change the site: edit `source/site.html` (or ask Claude to), run `npm run port`, then `npm run build`.

## Webinar payments (₹49)
Edit `WEBINAR_CFG` inside `source/site.html` (search `WEBINAR_CFG`): `razorpayKey`, `sheetUrl` (Google Apps Script URL), `joinLink` (Meet). Then `npm run port`.

## Deploy
Vercel: import the repo, framework "Next.js", no settings needed.
