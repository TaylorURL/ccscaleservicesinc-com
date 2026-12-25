import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './styles/index.css';

/* Runs first: the entry guard in EntryRecoveryService.js waits for this to decide whether to reload. */
if (typeof window !== 'undefined' && typeof window.__cissEntryArrived === 'function') {
  window.__cissEntryArrived();
}

/**
 * Mount two frames late so the browser paints and times the shell from
 * index.html first; the timer covers background tabs, which never get frames.
 */
let started = false;

function start() {
  if (started) return;
  started = true;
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
