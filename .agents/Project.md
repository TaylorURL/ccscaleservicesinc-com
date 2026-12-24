# Compound Industrial Scale Services site

- No backend. Customers build a parts list like a cart, and the browser writes the email when they send it. Nothing about the customer is stored.
- The list lives in `QuoteProvider` (src/context/quotes/QuoteContext.jsx) and is mirrored to `localStorage`. Keep the storage calls wrapped: they throw when site data is blocked.
- `src/utils/quotes/RequestEmailUtility.js` turns the list into plain text and a `mailto:` link. The text also shows on screen, because `mailto:` does nothing without a mail client.
- Company details, services, parts and the FAQ live in `src/constants/`. The views read them, and so does `scripts/generate-crawl-files.mjs`, which writes the sitemap, `robots.txt`, `llms.txt`, the LocalBusiness JSON-LD and the shell nav before every build. Never edit those outputs by hand; change the constants.
- `index.html` holds the home page's first screen, and every path rewrites to it; React mounts over that markup. After the build, `scripts/first-screen.mjs` inlines the whole stylesheet with Beasties, so there is no blocking stylesheet and no layout shift.
- A tab left open across a deploy asks for chunks that are gone. `src/services/routes/ChunkRecoveryService.js` reloads once per tab; an inline script in `index.html` covers the entry bundle not arriving.
- Run: `npm install`, `npm run dev` (http://localhost:5173), `npm run build` (crawl files, vite build, stylesheet inline). Node 22.
- Set `VITE_SITE_URL` in `.env` when serving from somewhere other than production. Canonicals, Open Graph and the sitemap read it.
