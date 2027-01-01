import { company } from '../../constants/companies/CompanyConstants';

/**
 * Everything a page puts in the head, as plain data. The browser and the build both write
 * from this, so the two can't disagree.
 *
 * @param {object} metadata The route's `metadata` export; `useSEO` documents its fields.
 * @param {object|object[]} [jsonLd] Structured data for the page.
 */
export function headFor(metadata, jsonLd) {
  const { description, canonical, robots, openGraph } = metadata;
  const title = metadata.title || company.legalName;
  const canonicalUrl = canonical == null ? null : `${company.url}${canonical}`;
  const image = `${company.url}/brand/og.png`;

  return {
    title,
    canonicalUrl,
    metas: [
      ['name', 'description', description],
      ['name', 'robots', robots || 'index, follow'],
      ['property', 'og:title', title],
      ['property', 'og:description', description],
      ['property', 'og:url', canonicalUrl],
      ['property', 'og:type', (openGraph && openGraph.type) || 'website'],
      ['property', 'og:site_name', company.legalName],
      ['property', 'og:image', image],
      ['property', 'og:image:width', '1200'],
      ['property', 'og:image:height', '630'],
      ['property', 'og:image:alt', `${company.legalName}: scale calibration, repair, and parts`],
      ['name', 'twitter:card', 'summary_large_image'],
      ['name', 'twitter:title', title],
      ['name', 'twitter:description', description],
      ['name', 'twitter:image', image],
    ],
    blocks: [jsonLd].flat().filter(Boolean),
  };
}
