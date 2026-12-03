import { createContext, useContext } from 'react';

/** Its own module so the provider and the pages can import it without importing each other. */

export const QuoteContext = createContext(null);

export function useQuote() {
  const context = useContext(QuoteContext);
  if (!context) {
    throw new Error('useQuote must be used inside a QuoteProvider');
  }
  return context;
}
