/**
 * Picks the longest ending that keeps the description under 155
 * characters; the lead stands alone if none fit.
 *
 * @param {string} lead The sentence that has to be there.
 * @param {...string} tails Candidate endings, any of which may be dropped.
 */
export function fitDescription(lead, ...tails) {
  const base = lead.trim().replace(/\s+/g, ' ');
  const fitted = tails
    .map((tail) => `${base} ${tail.trim()}`)
    .filter((text) => text.length <= 155)
    .sort((a, b) => b.length - a.length);
  return fitted[0] || base;
}
