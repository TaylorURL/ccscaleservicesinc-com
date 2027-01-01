// Extension spelled out so plain Node (the crawl-file script) can load it.
import { parts } from '../parts/PartConstants.js';

/**
 * Every public address. The build writes one HTML file and one sitemap entry for each; any
 * other address answers 404, so a route added to the app has to be added here too.
 */
export const pages = [
  { path: '/', priority: '1.0', changefreq: 'monthly' },
  { path: '/services', priority: '0.9', changefreq: 'monthly' },
  { path: '/parts', priority: '0.9', changefreq: 'weekly' },
  { path: '/quote', priority: '0.6', changefreq: 'yearly' },
  { path: '/about', priority: '0.6', changefreq: 'yearly' },
  { path: '/contact', priority: '0.8', changefreq: 'yearly' },
  { path: '/privacy', priority: '0.2', changefreq: 'yearly' },
  { path: '/terms', priority: '0.2', changefreq: 'yearly' },
  ...parts.map((part) => ({
    path: `/parts/${part.slug}`,
    priority: '0.7',
    changefreq: 'monthly',
  })),
];
