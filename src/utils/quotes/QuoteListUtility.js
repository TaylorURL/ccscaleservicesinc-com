/** An emptied quantity field is stored as '', which would join as text instead of adding. */
export const quantityOf = (item) => Number(item.quantity) || 0;

/** Adding a part already on the list raises its quantity instead of repeating the row. */
export function withItem(items, added) {
  if (!items.some((item) => item.slug === added.slug)) return [...items, added];
  return items.map((item) =>
    item.slug === added.slug
      ? {
          ...item,
          quantity: quantityOf(item) + quantityOf(added),
          details: added.details || item.details,
        }
      : item
  );
}

const sameItem = (a, b) => a.quantity === b.quantity && a.details === b.details;

/**
 * Joins a tab's unsaved list with the list another tab stored. Where both changed the same row,
 * the unsaved row wins.
 *
 * @param {object[]} base The stored list the unsaved one started from.
 * @param {object[]} unsaved
 * @param {object[]} stored
 */
export function mergeUnsaved(base, unsaved, stored) {
  const find = (items, slug) => items.find((item) => item.slug === slug);
  const kept = unsaved.flatMap((item) => {
    const before = find(base, item.slug);
    const other = find(stored, item.slug);
    if (!before) return other ? withItem([other], item) : [item];
    if (!sameItem(before, item)) return [item];
    return other ? [other] : [];
  });
  const added = stored.filter((item) => !find(base, item.slug) && !find(unsaved, item.slug));
  return [...kept, ...added];
}
