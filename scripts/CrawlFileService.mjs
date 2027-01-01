import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

/**
 * Runs as `prebuild`. Writes the sitemap, robots.txt and llms.txt from the constants the
 * pages use, so none of them go stale.
 */

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const { company, addressLine } = await import(
  pathToFileURL(resolve(root, 'src/constants/companies/CompanyConstants.js'))
);
const { partCategories } = await import(
  pathToFileURL(resolve(root, 'src/constants/parts/PartCategoryConstants.js'))
);
const { parts } = await import(pathToFileURL(resolve(root, 'src/constants/parts/PartConstants.js')));
const { services } = await import(pathToFileURL(resolve(root, 'src/constants/services/ServiceConstants.js')));
const { pages } = await import(pathToFileURL(resolve(root, 'src/constants/routes/PageConstants.js')));

/** Plain Node has no import.meta.env, so read the variable from process.env. */
const siteUrl = (process.env.VITE_SITE_URL || company.url).replace(/\/$/, '');

const body = pages
  .map(
    (route) =>
      `  <url>\n    <loc>${siteUrl}${route.path}</loc>\n    <changefreq>${route.changefreq}</changefreq>\n    <priority>${route.priority}</priority>\n  </url>`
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

await mkdir(resolve(root, 'public'), { recursive: true });
await writeFile(resolve(root, 'public/sitemap.xml'), sitemap, 'utf8');
await writeFile(resolve(root, 'public/robots.txt'), robots, 'utf8');
await writeFile(resolve(root, 'public/llms.txt'), llms, 'utf8');

process.stdout.write(
  `${pages.length} urls written for ${siteUrl}; robots and llms.txt are in step\n`
);
