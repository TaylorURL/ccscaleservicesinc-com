import { useEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

/**
 * On back (POP) the saved position is restored, since the router turns off the browser's own.
 * Focus moves with the scroll for screen readers. The first page is left alone: the visitor
 * may have scrolled it before React started.
 */
export default function ScrollToTop() {
  const { pathname, hash, key } = useLocation();
  const navigationType = useNavigationType();
  const positions = useRef(new Map());
  const previous = useRef(key);
  const first = useRef(key);

  useEffect(() => {
    const store = positions.current;
    const leaving = previous.current;
    previous.current = key;
    return () => store.set(leaving, window.scrollY);
  }, [key]);

  useEffect(() => {
    if (hash) return;
    if (key === first.current && !positions.current.has(key)) return;
    if (navigationType === 'POP') {
      window.scrollTo(0, positions.current.get(key) ?? 0);
      return;
    }
    window.scrollTo(0, 0);
    const main = document.getElementById('main');
    if (main) main.focus({ preventScroll: true });
  }, [pathname, hash, key, navigationType]);

  return null;
}
