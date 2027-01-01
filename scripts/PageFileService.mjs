import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

/**
 * Runs last in the build. Writes one HTML file per public address, with that page's own text
 * and head tags, so a reader that runs no scripts gets the right page. 404.html is what the
 * host sends, with a 404 status, for every other address.
 */
process.env.NODE_ENV = 'production';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = resolve(root, 'dist');
const template = await readFile(resolve(outDir, 'index.html'), 'utf8');

const HEAD_SLOT = /<!-- page-head:.*?-->/;
const BODY_SLOT = '<div id="root"></div>';
if (!HEAD_SLOT.test(template) || !template.includes(BODY_SLOT)) {
  throw new Error('dist/index.html has lost the place its page is written into');
}

const escape = (value) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function headHtml({ title, canonicalUrl, metas, blocks }) {
  return [
    `<title>${escape(title)}</title>`,
    ...(canonicalUrl ? [`<link rel="canonical" href="${escape(canonicalUrl)}">`] : []),
    ...metas
      .filter(([, , content]) => content)
      .map(([key, value, content]) => `<meta ${key}="${value}" content="${escape(content)}">`),
    // The mark lets useSEO replace these when the app starts.
    ...blocks.map(
      (block) =>
        `<script type="application/ld+json" data-seo>${JSON.stringify(block).replace(/</g, '\\u003c')}</script>`
    ),
  ].join('\n    ');
}

const vite = await createServer({
  root,
  mode: 'production',
  appType: 'custom',
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
});

try {
  const { renderPage } = await vite.ssrLoadModule('/src/services/routes/PageRenderService.jsx');
  const { pages } = await vite.ssrLoadModule('/src/constants/routes/PageConstants.js');
  const { company } = await vite.ssrLoadModule('/src/constants/companies/CompanyConstants.js');

  const write = async (path, file) => {
    const { body, head } = await renderPage(path);
    // React puts image preloads ahead of the page. They belong in the head, and only the
    // high-priority one is worth a place ahead of the fonts.
    const [lead] = body.match(/^(?:<link [^>]*>)*/);
    const preloads = (lead.match(/<link [^>]*>/g) || [])
      .filter((link) => /fetchpriority="high"/i.test(link))
      .map((link) => `\n    ${link}`)
      .join('');
    const html = template
      .replace(HEAD_SLOT, () => `${headHtml(head)}${preloads}`)
      .replace(BODY_SLOT, () => `<div id="root">${body.slice(lead.length)}</div>`);
    const target = resolve(outDir, file);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, html, 'utf8');
    return { head, html };
  };

  const titles = new Set();
  for (const { path } of pages) {
    const { head, html } = await write(path, path === '/' ? 'index.html' : `${path.slice(1)}.html`);
    const robots = head.metas.find(([, name]) => name === 'robots')[2];
    // The sitemap lists this address, so the page has to be one search engines may keep.
    if (head.canonicalUrl !== `${company.url}${path}` || robots.includes('noindex')) {
      throw new Error(`${path} is in the sitemap but is not its own indexable page`);
    }
    if ((html.match(/<h1[ >]/g) || []).length !== 1) throw new Error(`${path} needs one h1`);
    if (titles.has(head.title)) throw new Error(`${path} repeats the title "${head.title}"`);
    titles.add(head.title);
  }
  await write('/404', '404.html');

  process.stdout.write(`${pages.length} pages and 404.html written\n`);
} finally {
  await vite.close();
}
