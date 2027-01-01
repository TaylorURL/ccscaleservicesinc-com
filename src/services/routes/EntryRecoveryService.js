/* eslint no-unused-vars: ['error', { caughtErrors: 'none' }], no-empty: ['error', { allowEmptyCatch: true }] */

/**
 * Recovers when the entry bundle never arrives. vite.config.js writes the function below into
 * index.html as plain script, so it takes no imports and only old syntax.
 */
(function () {
  var MARK = 'ciss.entry-refresh.v1';
  var RETRY_LIMIT = 2;
  // The load event waits for the entry script; the grace covers the frame it takes to run.
  var GRACE_MS = 1500;

  var arrived = false;
  var attempts = 0;
  var answering = false;
  // The browser keeps a failed module for the life of the page, so a retried entry
  // imports the same failure; only a reload fetches the dependency again.
  var dependencyFailed = false;
  var unparsable = false;
  var told = false;

  function spent() {
    try {
      return sessionStorage.getItem(MARK) === '1';
    } catch (ignored) {
      return true;
    }
  }
  // False when the mark didn't stick: reloading without it would never stop.
  function spend() {
    try {
      sessionStorage.setItem(MARK, '1');
      return sessionStorage.getItem(MARK) === '1';
    } catch (ignored) {
      return false;
    }
  }
  function release() {
    try {
      sessionStorage.removeItem(MARK);
    } catch (ignored) {
      // Storage is blocked: nothing to release.
    }
  }

  // src/main.jsx calls this when the bundle runs. It separates "never arrived"
  // from "arrived and threw"; only the first is handled here.
  window.__cissEntryArrived = function () {
    arrived = true;
    release();
  };

  // The build writes one module script with no query on it; the retries
  // below all carry one, so this always finds the original.
  function entrySrc() {
    var tags = document.querySelectorAll('script[type="module"][src]');
    for (var i = 0; i < tags.length; i += 1) {
      var src = tags[i].getAttribute('src') || '';
      if (src && src.indexOf('?') === -1) return src;
    }
    return '';
  }

  function reload() {
    if (unparsable) return;
    if (spent() || !spend()) {
      // Spent by this tab's one reload, or the session store can't hold the mark.
      tellReaderStalled();
      return;
    }
    // Tells the reporter above to hold its report unless the reload fails too.
    window.dispatchEvent(new Event('ciss:entry-reload'));
    window.location.reload();
  }

  // The probe lives in the reporter above, so both scripts get the same answer.
  function engineRefusesSyntax() {
    var probe = window.__cissEngineBelowFloor;
    return typeof probe === 'function' ? probe() : false;
  }

  // A banner, not a cover: the links and phone number in the built page below still work.
  function tellReader(title, message, actionLabel) {
    if (told) return;
    told = true;
    var box = document.createElement('div');
    box.setAttribute('role', 'status');
    box.style.cssText =
      'box-sizing:border-box;padding:16px 20px;border-bottom:1px solid ' +
      'var(--line,#d4d4d8);background:var(--surface,#ffffff);' +
      'color:var(--ink,#18181b);font:400 15px/1.5 system-ui,sans-serif;';
    var heading = document.createElement('strong');
    heading.style.cssText = 'display:block;font-weight:600;';
    heading.appendChild(document.createTextNode(title));
    var body = document.createElement('span');
    body.style.cssText = 'display:block;color:var(--ink-muted,#52525b);';
    body.appendChild(document.createTextNode(message));
    box.appendChild(heading);
    box.appendChild(body);
    if (actionLabel) {
      // The automatic reload is spent by now, which stops a loop;
      // a visitor's own click is not that loop.
      var again = document.createElement('button');
      again.type = 'button';
      again.style.cssText =
        'margin-top:10px;padding:8px 14px;border:1px solid var(--line,#d4d4d8);' +
        'border-radius:6px;background:var(--surface,#ffffff);color:inherit;' +
        'font:inherit;font-weight:600;cursor:pointer;';
      again.appendChild(document.createTextNode(actionLabel));
      again.addEventListener('click', function () {
        release();
        window.location.reload();
      });
      box.appendChild(again);
    }
    function place() {
      if (document.body) document.body.insertBefore(box, document.body.firstChild);
    }
    if (document.body) place();
    else document.addEventListener('DOMContentLoaded', place);
  }

  // Retries and the reload are spent and the bundle never came. Without this the
  // page looks finished, responds to nothing, and never says anything failed.
  function tellReaderStalled() {
    tellReader(
      'This Page Did Not Finish Loading',
      'Part of the page did not arrive, so some of it will not respond. Everything below still reads, and the phone number and email on it still reach us.',
      'Try again'
    );
  }

  // A file that won't compile fires no error on its tag; it reaches the window
  // naming the entry. Retrying would not help, so recovery stops.
  function parseFailure(event) {
    var src = entrySrc();
    if (!src) return false;
    var where = String(event.filename || '').split('?')[0];
    if (where.length < src.length || where.slice(-src.length) !== src) return false;
    var error = event.error;
    if (error) return error instanceof SyntaxError || error.name === 'SyntaxError';
    return String(event.message || '').indexOf('SyntaxError') > -1;
  }

  function answer() {
    if (arrived || unparsable) return;
    var src = entrySrc();
    if (!src || attempts >= RETRY_LIMIT || dependencyFailed) {
      reload();
      return;
    }
    attempts += 1;
    var tag = document.createElement('script');
    tag.type = 'module';
    tag.crossOrigin = 'anonymous';
    tag.src = src + '?retry=' + attempts;
    // Tells the reporter above to count this retry into the first report.
    tag.setAttribute('data-ciss-retry', String(attempts));
    // No onerror: the window listener below already sees this fail, and
    // handling it twice would spend both retries at once.
    document.head.appendChild(tag);
  }

  // Capture phase, because a script that fails to load fires an error
  // event that does not bubble.
  window.addEventListener(
    'error',
    function (event) {
      var target = event.target;
      if (!target || target === window || !target.tagName) {
        if (parseFailure(event)) {
          unparsable = true;
          answering = true;
          if (engineRefusesSyntax())
            tellReader(
              'Your Browser Is Out of Date',
              'The site needs a newer browser to run. Everything on this page still reads, and the contact details on it still reach us.'
            );
        }
        return;
      }
      if (
        target.tagName.toLowerCase() === 'link' &&
        (target.rel || '').toLowerCase() === 'modulepreload'
      ) {
        dependencyFailed = true;
        return;
      }
      if (target.tagName.toLowerCase() !== 'script') return;
      if ((target.type || '') !== 'module') return;
      answering = true;
      answer();
    },
    true
  );

  // A bundle can fail with no error event (a proxy answering with HTML, a cut-off
  // response); the load event passing with nothing booted catches that.
  window.addEventListener('load', function () {
    window.setTimeout(function () {
      if (!arrived && !answering) answer();
    }, GRACE_MS);
  });
})();
