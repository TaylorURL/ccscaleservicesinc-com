# Compound Industrial Scale Services site

- No database and no form backend. Customers build a parts list like a cart, and the browser writes the email when they send it. Store nothing about the customer.
- The list lives in `QuoteProvider` (src/context/quotes/QuoteContext.jsx) and is kept in `localStorage`, which every open tab shares. Make every change through `changeItems`, which starts from the stored list; writing one tab's copy back drops parts added in another. Keep the storage calls wrapped: they throw when site data is blocked.
- `src/utils/quotes/RequestEmailUtility.js` turns the list into plain text and a `mailto:` link. The text also shows on screen, because `mailto:` does nothing without a mail client.
- Company details, services, parts and the FAQ live in `src/constants/`. The views read them, and so does `scripts/CrawlFileService.mjs`, which writes the sitemap, `robots.txt`, `llms.txt`, the LocalBusiness JSON-LD and the shell nav before every build. Never edit those outputs by hand; change the constants.
- `index.html` holds the home page's first screen, and every path rewrites to it; React mounts over that markup. After the build, `scripts/FirstScreenService.mjs` inlines the whole stylesheet with Beasties, so there is no blocking stylesheet and no layout shift.
- A tab left open across a deploy asks for chunks that are gone. `src/services/routes/ChunkRecoveryService.js` reloads once per tab. `src/services/routes/EntryRecoveryService.js` covers the entry bundle not arriving.
- `vite.config.js` writes `EntryRecoveryService.js` and `src/services/errors/ErrorReportService.js` into `index.html` as plain script. Use no imports and only old syntax in both, or browsers too old for the build get no error report and no notice.
- `middleware.js` holds the site offline while TaylorURL's status endpoint says it is paused; on any error the site stays up. Leave it and `api/` at the repo top, where Vercel looks for them.
- Run: `npm install`, `npm run dev` (http://localhost:5173), `npm run build` (crawl files, vite build, stylesheet inline). Check: `npm run lint`, `npm run format:check`, `npm test`. Node 22.
- Set `VITE_SITE_URL` in `.env` when serving from somewhere other than production. Canonicals, Open Graph and the sitemap read it.
