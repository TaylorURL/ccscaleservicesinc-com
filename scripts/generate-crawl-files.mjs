import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

/**
 * Runs as `prebuild`. Writes the sitemap, robots.txt, llms.txt, and the
 * LocalBusiness JSON-LD and nav lists in index.html from the same constants the
 * pages use, so none of them go stale. robots.txt is generated so its Sitemap
 * line uses the same domain as the sitemap.
 */

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const { company, addressLine } = await import(
  pathToFileURL(resolve(root, 'src/constants/company/CompanyConstants.js'))
);
const { partCategories } = await import(
  pathToFileURL(resolve(root, 'src/constants/parts/PartCategoryConstants.js'))
);
const { parts } = await import(pathToFileURL(resolve(root, 'src/constants/parts/PartConstants.js')));
const { services } = await import(pathToFileURL(resolve(root, 'src/constants/services/ServiceConstants.js')));
const { localBusinessSchema } = await import(
  pathToFileURL(resolve(root, 'src/utils/seo/StructuredDataUtility.js'))
);

/** Plain Node has no import.meta.env, so read the variable from process.env. */
const siteUrl = (process.env.VITE_SITE_URL || company.url).replace(/\/$/, '');

const staticRoutes = [
  { path: '/', priority: '1.0', changefreq: 'monthly' },
  { path: '/services', priority: '0.9', changefreq: 'monthly' },
  { path: '/parts', priority: '0.9', changefreq: 'weekly' },
  { path: '/about', priority: '0.6', changefreq: 'yearly' },
  { path: '/contact', priority: '0.8', changefreq: 'yearly' },
  { path: '/privacy', priority: '0.2', changefreq: 'yearly' },
  { path: '/terms', priority: '0.2', changefreq: 'yearly' },
];

const partRoutes = parts.map((part) => ({
  path: `/parts/${part.slug}`,
  priority: '0.7',
  changefreq: 'monthly',
}));

const lastmod = new Date().toISOString().slice(0, 10);

const body = [...staticRoutes, ...partRoutes]
  .map(
    (route) =>
      `  <url>\n    <loc>${siteUrl}${route.path}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${route.changefreq}</changefreq>\n    <priority>${route.priority}</priority>\n  </url>`
  )
  .join('\n');

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;

/**
 * Crawlers that only gather training data are blocked: they send no visitors.
 * Blocking Google-Extended doesn't affect Search, and blocking GPTBot doesn't stop ChatGPT citing the site.
 */
const trainingCrawlers = [
  'GPTBot',
  'ClaudeBot',
  'Google-Extended',
  'Bytespider',
  'CCBot',
  'Applebot-Extended',
  'meta-externalagent',
];

/** Fetchers that answer questions with a link back are allowed by name. */
const citationCrawlers = ['OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'Perplexity-User'];

const robots = [
  'User-agent: *',
  'Allow: /',
  '',
  ...citationCrawlers.flatMap((agent) => [`User-agent: ${agent}`, 'Allow: /', '']),
  ...trainingCrawlers.flatMap((agent) => [`User-agent: ${agent}`, 'Disallow: /', '']),
  `Sitemap: ${siteUrl}/sitemap.xml`,
  '',
].join('\n');

const llms = [
  `# ${company.name}`,
  '',
  `> ${company.legalName} calibrates, repairs, and maintains industrial and commercial scales from ${addressLine || 'Huffman, Texas'}, and supplies the load cells, indicators, and hardware that go into them. Parts are quoted against the scale make and model rather than priced flat. Phone: ${company.phone}. Email: ${company.email.sales}.`,
  '',
  '## Pages',
  '',
  `- [Services](${siteUrl}/services): ${services.map((service) => service.name).join(', ')}`,
  `- [Parts catalog](${siteUrl}/parts): ${partCategories.map((category) => category.name).join(', ')}`,
  `- [Quote request](${siteUrl}/quote): collect parts into one list and send it with the scale details`,
  `- [About](${siteUrl}/about): who does the work and how it is done`,
  `- [Contact](${siteUrl}/contact): request service, or call ${company.phone}`,
  `- [Privacy](${siteUrl}/privacy): what the site stores and what it sends`,
  `- [Terms of use](${siteUrl}/terms): what a request is, and how the pages may be used`,
  '',
  '## Parts',
  '',
  ...parts.map((part) => `- [${part.name}](${siteUrl}/parts/${part.slug}): ${part.summary}`),
  '',
].join('\n');

/** Rewrites everything inside the script tag with this id in index.html. */
const indexPath = resolve(root, 'index.html');
const indexHtml = await readFile(indexPath, 'utf8');
const block = JSON.stringify(localBusinessSchema(), null, 2).replace(/^/gm, '      ');
let synced = indexHtml.replace(
  /(<script type="application\/ld\+json" id="local-business">)[\s\S]*?(<\/script>)/,
  `$1\n${block}\n    $2`
);
if (synced === indexHtml && !indexHtml.includes('id="local-business"')) {
  throw new Error('index.html has no <script id="local-business"> block to sync');
}

const escape = (value) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** The indentation is fixed so Prettier leaves index.html unchanged on every build. */
const shellRows = (items) =>
  items
    .map(
      (item) =>
        '                    <li>\n' +
        `                      <a class="block rounded-md px-3 py-2" href="${item.href}">\n` +
        '                        <span class="font-display text-sm font-bold text-ink-inverse"\n' +
        `                          >${escape(item.name)}</span\n` +
        '                        >\n' +
        '                        <span class="block text-xs leading-snug text-ink-inverse-muted"\n' +
        `                          >${escape(item.blurb)}</span\n` +
        '                        >\n' +
        '                      </a>\n' +
        '                    </li>'
    )
    .join('\n');

/**
 * Keyed by the id of the `<ul>` each list replaces. The services list drops the
 * Parts entry, as the app does, because Parts has its own button.
 */
const shellPanels = {
  'shell-services': services
    .filter((service) => service.slug !== 'parts')
    .map((service) => ({
      href: `/services#${service.slug}`,
      name: service.name,
      blurb: service.summary,
    })),
  'shell-parts': partCategories.map((category) => ({
    href: `/parts#${category.slug}`,
    name: category.name,
    blurb: category.blurb,
  })),
};

for (const [id, items] of Object.entries(shellPanels)) {
  const anchor = new RegExp(`(<ul class="flex flex-col" id="${id}">)[\\s\\S]*?(</ul>)`);
  if (!anchor.test(synced)) {
    throw new Error(`index.html has no <ul id="${id}"> to sync`);
  }
  synced = synced.replace(anchor, `$1\n${shellRows(items)}\n                  $2`);
}

await mkdir(resolve(root, 'public'), { recursive: true });
await writeFile(resolve(root, 'public/sitemap.xml'), sitemap, 'utf8');
await writeFile(resolve(root, 'public/robots.txt'), robots, 'utf8');
await writeFile(resolve(root, 'public/llms.txt'), llms, 'utf8');
await writeFile(indexPath, synced, 'utf8');

process.stdout.write(
  `${staticRoutes.length + partRoutes.length} urls written for ${siteUrl}; robots, llms.txt, ` +
    `the business block, and the shell's ${Object.values(shellPanels).flat().length} nav ` +
    'destinations are in step\n'
);
