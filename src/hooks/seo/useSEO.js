import { useEffect } from 'react';
import { company } from '../../constants/company/CompanyConstants';

/**
 * Writes each route's head tags on mount, since the site renders on the client.
 * Tags are reused, so `robots` is always written to clear the last route's value.
 * JSON-LD is appended and removed by `data-seo`. Titles get no brand suffix:
 * results cut at about 60 characters.
 */

const SEO_MARK = 'data-seo';

function upsertTag(tagName, key, value) {
  let element = document.head.querySelector(`${tagName}[${key}="${value}"]`);
  if (!element) {
    element = document.createElement(tagName);
    element.setAttribute(key, value);
    element.setAttribute(SEO_MARK, '');
    document.head.appendChild(element);
  }
  return element;
}

function setMeta(key, value, content) {
  if (!content) return;
  upsertTag('meta', key, value).setAttribute('content', content);
}

function setLink(rel, href) {
  if (!href) return;
  upsertTag('link', 'rel', rel).setAttribute('href', href);
}

function setJsonLd(data) {
  if (!data) return;
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.setAttribute(SEO_MARK, '');
  script.textContent = JSON.stringify(data);
  document.head.appendChild(script);
}

/**
 * Picks the longest ending that keeps the description under about 160
 * characters; the lead stands alone if none fit.
 *
 * @param {string} lead The sentence that has to be there.
 * @param {...string} tails Candidate endings, any of which may be dropped.
 */
export function fitDescription(lead, ...tails) {
  const base = lead.trim().replace(/\s+/g, ' ');
  const fitted = tails
    .map((tail) => `${base} ${tail.trim()}`)
    .filter((text) => text.length <= 160)
    .sort((a, b) => b.length - a.length);
  return fitted[0] || base;
}

/**
 * @param {object} metadata The route's `metadata` export.
 * @param {string} metadata.title Page title, complete, 30 to 60 characters.
 * @param {string} metadata.description Meta and Open Graph description, one or two sentences.
 * @param {string} [metadata.canonical] Route path for the canonical URL. `null` leaves the
 *   canonical tag alone, for routes like the 404 page that answer at no one address.
 * @param {string} [metadata.robots] Robots directive; unset, the route is indexable.
 * @param {object} [metadata.openGraph] Open Graph fields; `type` defaults to website.
 * @param {object|object[]} [jsonLd] Structured data for the page.
 */
export function useSEO(metadata, jsonLd) {
  const { title, description, canonical, robots, openGraph } = metadata;
  const ogType = (openGraph && openGraph.type) || 'website';

  useEffect(() => {
    const fullTitle = title || company.legalName;
    const canonicalUrl = canonical == null ? null : `${company.url}${canonical}`;

    document.title = fullTitle;
    setMeta('name', 'description', description);
    // Written on every route, so one that follows the noindex 404 gets its
    // indexable state back instead of inheriting the block.
    setMeta('name', 'robots', robots || 'index, follow');
    setLink('canonical', canonicalUrl);

    setMeta('property', 'og:title', fullTitle);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:url', canonicalUrl);
    setMeta('property', 'og:type', ogType);
    setMeta('property', 'og:site_name', company.legalName);
    setMeta('property', 'og:image', `${company.url}/brand/og.png`);
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', fullTitle);
    setMeta('name', 'twitter:description', description);

    const blocks = [jsonLd].flat().filter(Boolean);
    blocks.forEach(setJsonLd);

    return () => {
      document.head.querySelectorAll(`script[${SEO_MARK}]`).forEach((node) => node.remove());
    };
  }, [title, description, canonical, robots, ogType, jsonLd]);
}
