import { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { mergeUnsaved, quantityOf, withItem } from '../../utils/quotes/QuoteListUtility';

export const QuoteContext = createContext(null);

/**
 * The list lives in localStorage, which every open tab shares. Storage calls are wrapped
 * because they throw when site data is blocked, and the site must still render.
 */

const STORAGE_KEY = 'ciss.quote.v1';

/** The stored list, or null when the store can't be read. */
function readStoredItems() {
  let stored;
  try {
    stored = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
  try {
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/** @returns {boolean} False when the store refused the list. */
function writeStoredItems(items) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    return true;
  } catch {
    return false;
  }
}

export function QuoteProvider({ children }) {
  const [items, setItems] = useState(() => readStoredItems() ?? []);
  const latest = useRef(items);
  const lastStored = useRef(items);
  // True after a refused write, while this tab holds changes the store doesn't.
  const unsaved = useRef(false);

  // Starts from the stored list, not this tab's copy: another tab may have added
  // a part since, and writing the copy back would drop it.
  const pull = useCallback(() => {
    const stored = readStoredItems();
    if (!stored) return latest.current;
    latest.current = unsaved.current
      ? mergeUnsaved(lastStored.current, latest.current, stored)
      : stored;
    lastStored.current = stored;
    return latest.current;
  }, []);

  const save = useCallback((next) => {
    latest.current = next;
    unsaved.current = !writeStoredItems(next);
    if (!unsaved.current) lastStored.current = next;
    setItems(next);
  }, []);

  const changeItems = useCallback((change) => save(change(pull())), [pull, save]);

  // `storage` fires only for writes from other tabs, and a page restored by the back
  // button missed them. A write that failed before is tried again here.
  useEffect(() => {
    const refresh = () => {
      const next = pull();
      if (unsaved.current) save(next);
      else setItems(next);
    };
    const onStorage = (event) => {
      // The key is null when the whole store is cleared.
      if (event.key === STORAGE_KEY || event.key === null) refresh();
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener('pageshow', refresh);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('pageshow', refresh);
    };
  }, [pull, save]);

  const addItem = useCallback(
    (part, quantity = 1, details = '') => {
      const added = { slug: part.slug, name: part.name, quantity, details };
      changeItems((current) => withItem(current, added));
    },
    [changeItems]
  );

  const updateItem = useCallback(
    (slug, changes) => {
      changeItems((current) =>
        current.map((item) => (item.slug === slug ? { ...item, ...changes } : item))
      );
    },
    [changeItems]
  );

  const removeItem = useCallback(
    (slug) => {
      changeItems((current) => current.filter((item) => item.slug !== slug));
    },
    [changeItems]
  );

  const clear = useCallback(() => changeItems(() => []), [changeItems]);

  /** Puts a cleared list back, keeping anything added since. */
  const restore = useCallback(
    (previous) => changeItems((current) => current.reduce(withItem, previous)),
    [changeItems]
  );

  const value = useMemo(
    () => ({
      items,
      count: items.reduce((total, item) => total + quantityOf(item), 0),
      addItem,
      updateItem,
      removeItem,
      clear,
      restore,
      has: (slug) => items.some((item) => item.slug === slug),
    }),
    [items, addItem, updateItem, removeItem, clear, restore]
  );

  return <QuoteContext.Provider value={value}>{children}</QuoteContext.Provider>;
}
