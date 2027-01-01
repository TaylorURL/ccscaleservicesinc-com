// Extension spelled out so plain Node (the crawl-file script) can load it.
import { company, hasAddress } from '../../constants/companies/CompanyConstants.js';

/** A field with a blank source in `company` is left out: Google drops blocks with unverifiable fields. */

export function localBusinessSchema() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': `${company.url}/#business`,
    name: company.legalName,
    url: company.url,
    description: `${company.tagline} for industrial and commercial weighing equipment.`,
    logo: `${company.url}/brand/logo-297.webp`,
    image: `${company.url}/brand/og.png`,
    email: company.email.sales,
  };

  if (company.phone) schema.telephone = company.phone;
  if (company.foundedYear) schema.foundingDate = String(company.foundedYear);

  if (hasAddress) {
    schema.address = {
      '@type': 'PostalAddress',
      streetAddress: company.address.street,
      addressLocality: company.address.city,
      addressRegion: company.address.state,
      postalCode: company.address.zip,
      addressCountry: 'US',
    };
  }

  if (company.address.geo) {
    schema.geo = {
      '@type': 'GeoCoordinates',
      latitude: company.address.geo.latitude,
      longitude: company.address.geo.longitude,
    };
  }

  if (company.serviceArea.length) {
    schema.areaServed = company.serviceArea.map((area) => ({ '@type': 'Place', name: area }));
  }

  if (company.hours.length) {
    schema.openingHours = company.hours.map((entry) => `${entry.days} ${entry.hours}`);
  }

  const profiles = Object.values(company.social).filter(Boolean);
  if (profiles.length) schema.sameAs = profiles;

  return schema;
}

export function serviceSchema(service) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.name,
    description: service.summary,
    serviceType: service.name,
    provider: { '@id': `${company.url}/#business` },
    url: `${company.url}/services#${service.slug}`,
  };
}

/** Gives search engines the site's name. */
export function websiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${company.url}/#website`,
    name: company.name,
    alternateName: company.legalName,
    url: `${company.url}/`,
    publisher: { '@id': `${company.url}/#business` },
  };
}

/** A page about a part, not a Product: Google rejects a Product with no price, review or rating. */
export function partSchema(part) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemPage',
    name: part.name,
    description: part.summary,
    url: `${company.url}/parts/${part.slug}`,
    isPartOf: { '@id': `${company.url}/#website` },
    publisher: { '@id': `${company.url}/#business` },
  };
}

export function breadcrumbSchema(trail) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: `${company.url}${crumb.path}`,
    })),
  };
}

export function faqSchema(entries) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: entries.map((entry) => ({
      '@type': 'Question',
      name: entry.question,
      acceptedAnswer: { '@type': 'Answer', text: entry.answer },
    })),
  };
}
