import { useContext } from 'react';
import { QuoteContext } from '../../context/quotes/QuoteContext';

export function useQuote() {
  const context = useContext(QuoteContext);
  if (!context) {
    throw new Error('useQuote must be used inside a QuoteProvider');
  }
  return context;
}
