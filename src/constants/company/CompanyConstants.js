/**
 * Leave a value blank until it's confirmed: blanks hide their UI, and any value
 * here is published as fact.
 */

/**
 * Must match the served domain, or canonicals send search engines elsewhere.
 * Set VITE_SITE_URL to change it. The guard lets plain Node (the sitemap script) read it.
 */
const buildEnv = (typeof import.meta === 'object' && import.meta.env) || {};
const siteUrl = buildEnv.VITE_SITE_URL || 'https://ccscaleservices.com';

export const company = {
  legalName: 'Compound Industrial Scale Services Inc',
  name: 'Compound Industrial Scale Services',
  url: siteUrl,
  tagline: 'Scale calibration, repair, and parts',

  phone: '346-885-5159',

  email: {
    sales: 'sales@ccscaleservicesinc.com',
    office: 'casey@ccscaleservicesinc.com',
  },

  /**
   * Must match the Google Business Profile character for character, or the
   * listing splits. A blank street or city hides the address and map link.
   */
  address: {
    street: '2070 Holder Rambo Rd',
    city: 'Huffman',
    state: 'TX',
    zip: '77336',
    /** Rederive if the address moves. */
    geo: { latitude: 30.0958, longitude: -95.1267 },
  },

  /** Ordered by how much work comes from each. */
  serviceArea: [],

  /** `{ days, hours }` pairs, e.g. `{ days: 'Monday - Friday', hours: '8:00 AM - 5:00 PM' }`. */
  hours: [],

  /** List only certificates currently held: publishing one is a legal claim. */
  credentials: [],

  foundedYear: null,

  /** Absent keys render no icon. */
  social: {
    facebook: '',
    linkedin: '',
    google: '',
  },
};

export const hasAddress = Boolean(company.address.street && company.address.city);

export const addressLine = hasAddress
  ? `${company.address.street}, ${company.address.city}, ${company.address.state} ${company.address.zip}`.trim()
  : '';

/** Digits and + only, for tel: links. Empty when there is no number. */
export const phoneHref = company.phone ? `tel:${company.phone.replace(/[^\d+]/g, '')}` : '';
