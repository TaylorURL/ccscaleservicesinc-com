import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export const QuoteContext = createContext(null);

export function useQuote() {
  const context = useContext(QuoteContext);
  if (!context) {
    throw new Error('useQuote must be used inside a QuoteProvider');
  }
  return context;
}

/**
 * Mirrors the list to localStorage. Storage calls are wrapped because they
 * throw when site data is blocked, and the site must still render.
 */

const STORAGE_KEY = 'ciss.quote.v1';

function readStoredItems() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    const parsed = stored ? JSON.parse(stored) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function QuoteProvider({ children }) {
  const [items, setItems] = useState(readStoredItems);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // A visitor with storage blocked keeps their list for the session only.
    }
  }, [items]);

  const addItem = useCallback((part, quantity = 1, details = '') => {
    setItems((current) => {
      const existing = current.find((item) => item.slug === part.slug);
      if (existing) {
        return current.map((item) =>
          item.slug === part.slug
            ? { ...item, quantity: item.quantity + quantity, details: details || item.details }
            : item
        );
      }
      return [...current, { slug: part.slug, name: part.name, quantity, details }];
    });
  }, []);

  const updateItem = useCallback((slug, changes) => {
    setItems((current) =>
      current.map((item) => (item.slug === slug ? { ...item, ...changes } : item))
    );
  }, []);

  const removeItem = useCallback((slug) => {
    setItems((current) => current.filter((item) => item.slug !== slug));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const restore = useCallback((previous) => setItems(previous), []);

  const value = useMemo(
    () => ({
      items,
      count: items.reduce((total, item) => total + item.quantity, 0),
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
