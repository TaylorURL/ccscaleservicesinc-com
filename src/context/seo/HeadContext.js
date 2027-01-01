import { createContext } from 'react';

/** The build passes a function here to receive a page's head; in the browser it stays null. */
export const HeadContext = createContext(null);
