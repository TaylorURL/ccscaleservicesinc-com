/**
 * Kept apart from the parts list because the header and home page load it on
 * every visit, while the parts load only on the parts routes.
 * `slug` is a permanent URL.
 */

export const partCategories = [
  {
    slug: 'load-cells',
    name: 'Load Cells',
    blurb: 'The sensor under the scale. Most accuracy problems trace back to one of these.',
  },
  {
    slug: 'indicators',
    name: 'Indicators and Displays',
    blurb:
      'The head that reads the cells and drives the printer, the remote display, and the host system.',
  },
  {
    slug: 'junction-boxes-and-cable',
    name: 'Junction Boxes and Cable',
    blurb:
      'Where the signals from several cells are combined, and the wiring that carries them to the indicator.',
  },
  {
    slug: 'printers-and-supplies',
    name: 'Printers and Supplies',
    blurb: 'Ticket printers and the consumables that keep them running.',
  },
  {
    slug: 'test-weights',
    name: 'Test Weights',
    blurb: 'Certified weights for calibration, and for your own accuracy checks between visits.',
  },
  {
    slug: 'mounting-and-hardware',
    name: 'Mounting and Hardware',
    blurb: 'Mounting kits, check rods, and the hardware that holds a weighbridge square.',
  },
];

export const categoryBySlug = Object.fromEntries(
  partCategories.map((category) => [category.slug, category])
);
