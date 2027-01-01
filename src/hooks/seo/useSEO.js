import { useContext, useEffect } from 'react';
import { HeadContext } from '../../context/seo/HeadContext';
import { headFor } from '../../utils/seo/HeadTagUtility';

/**
 * Head tags are reused across routes, so every tag is written on every route, and one with
 * no value is removed, to clear what the last route or the built page left behind.
 * Titles get no brand suffix: search results cut at about 60 characters.
 */

const SEO_MARK = 'data-seo';

function setTag(tagName, key, value, attribute, content) {
  let element = document.head.querySelector(`${tagName}[${key}="${value}"]`);
  if (!content) {
    element?.remove();
    return;
  }
  if (!element) {
    element = document.createElement(tagName);
    element.setAttribute(key, value);
    document.head.appendChild(element);
  }
  element.setAttribute(attribute, content);
}

function clearJsonLd() {
  document.head.querySelectorAll(`script[${SEO_MARK}]`).forEach((node) => node.remove());
}

function addJsonLd(data) {
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.setAttribute(SEO_MARK, '');
  script.textContent = JSON.stringify(data);
  document.head.appendChild(script);
}

/**
 * @param {object} metadata The route's `metadata` export.
 * @param {string} metadata.title Page title, complete, 30 to 60 characters.
 * @param {string} metadata.description Meta and Open Graph description, one or two sentences.
 * @param {string} [metadata.canonical] Route path for the canonical URL. `null` removes the
 *   canonical tag, for routes like the 404 page that answer at no one address.
 * @param {string} [metadata.robots] Robots directive; unset, the route is indexable.
 * @param {object} [metadata.openGraph] Open Graph fields; `type` defaults to website.
 * @param {object|object[]} [jsonLd] Structured data for the page.
 */
export function useSEO(metadata, jsonLd) {
  const collect = useContext(HeadContext);
  const head = headFor(metadata, jsonLd);
  // Effects don't run in the build, so it takes the head during render.
  if (collect) collect(head);

  // Text, so the effect runs when the tags change and not on every render.
  const serialized = JSON.stringify(head);

  useEffect(() => {
    const { title, canonicalUrl, metas, blocks } = JSON.parse(serialized);
    document.title = title;
    setTag('link', 'rel', 'canonical', 'href', canonicalUrl);
    metas.forEach(([key, value, content]) => setTag('meta', key, value, 'content', content));
    clearJsonLd();
    blocks.forEach(addJsonLd);
    return clearJsonLd;
  }, [serialized]);
}
