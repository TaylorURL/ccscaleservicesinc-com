import { parts } from '../../constants/parts/PartConstants';

/** Matches the name, summary and the phrases customers search for. */
export function searchParts(query) {
  const term = query.trim().toLowerCase();
  if (!term) return parts;
  return parts.filter((part) =>
    [part.name, part.summary, part.description, ...part.keywords]
      .join(' ')
      .toLowerCase()
      .includes(term)
  );
}
