/**
 * After a deploy, an open tab asks for chunk files the host no longer has.
 * One reload per tab picks up the new build; a later good load resets it.
 */

const RELOAD_MARK = 'ciss.build-refresh.v1';

/* Named in ErrorReportService.js, where the reporter listens for it. */
const REFRESH_EVENT = 'ciss:build-refresh';

/* An unreadable store counts as spent, so a truly missing chunk can't loop. */
function reloadSpent() {
  try {
    return sessionStorage.getItem(RELOAD_MARK) === '1';
  } catch {
    return true;
  }
}

/* False when the mark didn't stick: reloading without it would never stop. */
function spendReload() {
  try {
    sessionStorage.setItem(RELOAD_MARK, '1');
    return sessionStorage.getItem(RELOAD_MARK) === '1';
  } catch {
    return false;
  }
}

function releaseReload() {
  try {
    sessionStorage.removeItem(RELOAD_MARK);
  } catch {
    // Storage is blocked: nothing to release.
  }
}

/**
 * Wraps a dynamic-import loader so a chunk missing from the served build
 * refreshes the page instead of failing the render.
 *
 * @param {() => Promise<unknown>} loader Dynamic import of a route or component.
 * @returns {() => Promise<unknown>} The same loader, with the refresh attached.
 */
export function withBuildRefresh(loader) {
  return () =>
    loader().then(
      (module) => {
        releaseReload();
        return module;
      },
      (error) => {
        if (typeof window === 'undefined' || reloadSpent() || !spendReload()) throw error;
        window.dispatchEvent(new Event(REFRESH_EVENT));
        window.location.reload();
        /* Never settles: the page is already reloading. */
        return new Promise(() => {});
      }
    );
}
