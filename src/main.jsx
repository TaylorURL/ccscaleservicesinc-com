import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { preloadRoute } from './services/routes/RouteViewService';
import './styles/index.css';

/* Runs first: the entry guard in EntryRecoveryService.js waits for this to decide whether to reload. */
if (typeof window !== 'undefined' && typeof window.__cissEntryArrived === 'function') {
  window.__cissEntryArrived();
}

/**
 * The built page is already on screen, so React draws over it only once this route's code is
 * here: a placeholder would hide text the visitor is reading. A failed load mounts anyway.
 */
const routeReady = preloadRoute(window.location.pathname).catch(() => {});

/**
 * Mount two frames late so the browser paints and times the built page first; the timer
 * covers background tabs, which never get frames.
 */
let started = false;

async function start() {
  if (started) return;
  started = true;
  await routeReady;
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </StrictMode>
  );
}

requestAnimationFrame(() => requestAnimationFrame(start));
setTimeout(start, 1000);
