/* eslint no-unused-vars: ['error', { caughtErrors: 'none' }], no-empty: ['error', { allowEmptyCatch: true }] */

/**
 * Reports the page's errors. vite.config.js writes the function below into index.html as
 * plain script that runs before any module, so it takes no imports and only old syntax.
 */
(function () {
  var endpoint = 'https://sunday.tail1f78d7.ts.net/report';
  var site = 'CC Scale Services';
  var sent = 0;
  // Each error is reported first and swallowed second, so the report goes
  // out even if hiding it from the console fails.
  var loud = false;
  var held = [];
  try {
    if (location.search.indexOf('console=on') > -1)
      localStorage.setItem('reporter-console', '1');
    if (location.search.indexOf('console=off') > -1)
      localStorage.removeItem('reporter-console');
    loud = localStorage.getItem('reporter-console') === '1';
  } catch (ignored) {}
  // True when every frame is browser-owned: '*extension://' or WebKit's 'user-script:105:2'
  // (no '//'). A scheme must start a token, or 'content.js:12:3' would read as one.
  function browserOnly(text) {
    var frames = String(text || '').match(/(?:^|[\s@(])[a-z][a-z0-9+.-]*:(?:\/\/|\d)/gi);
    if (!frames) return false;
    for (var i = 0; i < frames.length; i += 1) {
      var scheme = frames[i]
        .toLowerCase()
        .replace(/^[\s@(]/, '')
        .split(':')[0];
      if (scheme.slice(-9) === 'extension') continue;
      if (scheme === 'user-script') continue;
      return false;
    }
    return true;
  }
  // A failed request from the page logs to the console; one from a worker
  // doesn't, so reports go through a worker while the page is alive.
  var unloading = false;
  var worker = null;
  var workerFailed = false;
  function transport() {
    if (worker || workerFailed) return worker;
    try {
      var source =
        "self.onmessage=function(e){fetch(e.data.endpoint,{method:'POST',body:e.data.body}).then(function(){},function(){})}";
      worker = new Worker(
        URL.createObjectURL(new Blob([source], { type: 'text/javascript' }))
      );
    } catch (ignored) {
      workerFailed = true;
    }
    return worker;
  }
  function send(body) {
    // On the way out the worker dies with the page, and the console goes
    // with it, so the beacon's survival is worth more than its silence.
    if (!unloading) {
      var channel = transport();
      if (channel) {
        channel.postMessage({ endpoint: endpoint, body: body });
        return;
      }
    }
    if (navigator.sendBeacon) {
      navigator.sendBeacon(endpoint, body);
    } else {
      fetch(endpoint, { method: 'POST', body: body, keepalive: true }).catch(function () {});
    }
  }
  // Registered before the asset flush below, so its reports on the way out use the beacon.
  addEventListener('pagehide', function () {
    unloading = true;
  });
  // Everything swallowed stays readable on the page itself, so a live
  // console with the flag off still answers what happened.
  function hold(kind, message, stack) {
    if (held.length < 50)
      held.push({ kind: kind, message: String(message), stack: String(stack || '') });
  }
  window.__reporter = {
    held: held,
    replay: function () {
      return held.slice();
    },
  };
  // Compiles a sample of the build's syntax floor (vite.config.js) once. If it fails, the
  // browser is too old, not the build broken. The entry guard below reads this same answer.
  var floorRefused = null;
  function engineBelowFloor() {
    if (floorRefused !== null) return floorRefused;
    try {
      new Function(
        'class P { #v = 1; static {} get v() { return this.#v } }' +
          'return function (a) { var b = a?.b ?? 0; b ??= 1; return b + new P().v; }'
      );
      floorRefused = false;
    } catch (error) {
      // A policy that blocks Function throws something other than a SyntaxError;
      // that is a locked-down page, not an old engine.
      floorRefused = error instanceof SyntaxError;
    }
    return floorRefused;
  }
  window.__cissEngineBelowFloor = engineBelowFloor;
  // A script that fails to compile reports no frames, so the error type is all there is.
  function parseFailure(event) {
    var error = event.error;
    if (error) return error instanceof SyntaxError || error.name === 'SyntaxError';
    return String(event.message || '').indexOf('SyntaxError') > -1;
  }
  function report(kind, message, stack) {
    hold(kind, message, stack);
    if (sent >= 10) return; // a page stuck in an error loop stops at ten
    if (browserOnly(stack) || browserOnly(message)) return;
    sent += 1;
    try {
      send(
        JSON.stringify({
          site: site,
          kind: kind,
          message: String(message || 'Unknown error').slice(0, 1500),
          stack: String(stack || '').slice(0, 4000),
          url: location.href,
          userAgent: navigator.userAgent,
        })
      );
    } catch (ignored) {}
  }
  function flatten(args, from) {
    var parts = [];
    for (var i = from; i < args.length; i += 1) {
      var piece = args[i];
      if (piece && piece.stack) {
        parts.push(piece.stack);
      } else if (typeof piece === 'object') {
        try {
          parts.push(JSON.stringify(piece));
        } catch (ignored) {
          parts.push(String(piece));
        }
      } else {
        parts.push(String(piece));
      }
    }
    return parts.join(' ');
  }
  // After a deploy, an old chunk's failed preload lands here before ChunkRecoveryService
  // reloads. Asset failures wait: its refresh event drops them, the rest report after.
  var HOLD_MS = 1500;
  var heldAssets = [];
  // Read when held reports go out. The guard's retries finish within a few hundred ms
  // and the hold is 1500 ms, so one report covers the whole incident.
  var failedDependencies = [];
  var retriesSeen = 0;
  function noteFailedDependency(href) {
    var name = String(href || '').split('?')[0];
    if (!name) return;
    if (failedDependencies.indexOf(name) === -1 && failedDependencies.length < 5)
      failedDependencies.push(name);
  }
  // The entry is the one module script with no query (retries carry one). Only its
  // failures get the notes below; a third-party tag failing is an unrelated fault.
  function isEntryScript(url) {
    try {
      var tags = document.querySelectorAll('script[type="module"][src]');
      for (var i = 0; i < tags.length; i += 1) {
        var src = tags[i].getAttribute('src') || '';
        if (src && src.indexOf('?') === -1)
          return String(url).split('?')[0] === new URL(src, location.href).href;
      }
    } catch (ignored) {}
    return false;
  }
  function describeAsset(item) {
    var line = 'Failed to load ' + item.tag + ': ' + item.url;
    if (item.tag !== 'script' || !isEntryScript(item.url)) return line;
    // The entry's error event fires for its own fetch and for any failed static
    // import, without saying which, so the report names the failed dependency.
    if (failedDependencies.length)
      line += ' (dependency that failed: ' + failedDependencies.join(', ') + ')';
    if (retriesSeen)
      line +=
        ' (retried ' +
        retriesSeen +
        ' more time' +
        (retriesSeen === 1 ? '' : 's') +
        ', same result)';
    if (afterReload) line += ' (failed again after a reload)';
    return line;
  }
  function flushHeldAssets() {
    var pending = heldAssets.splice(0, heldAssets.length);
    for (var i = 0; i < pending.length; i += 1) report('resource', describeAsset(pending[i]));
  }
  window.addEventListener('ciss:build-refresh', function () {
    heldAssets.length = 0;
  });
  // The entry guard below reloads once when the entry never boots. A reload that
  // boots the page has recovered, so its failure is only reported if it repeats.
  var CARRY = 'ciss.entry-report.v1';
  var afterReload = false;
  try {
    afterReload = sessionStorage.getItem(CARRY) === '1';
    sessionStorage.removeItem(CARRY);
  } catch (ignored) {}
  window.addEventListener('ciss:entry-reload', function () {
    try {
      sessionStorage.setItem(CARRY, '1');
      heldAssets.length = 0;
    } catch (ignored) {
      flushHeldAssets();
    }
  });
  // Leaving for any other reason ends the wait, so a page closed on a
  // real failure still reports it.
  window.addEventListener('pagehide', flushHeldAssets);
  // Capture phase, because element load failures fire error events that do not bubble.
  window.addEventListener(
    'error',
    function (event) {
      try {
        if (event.target && event.target !== window && event.target.tagName) {
          // Preloads are hints the browser may drop (Googlebot, iOS Safari with imagesrcset).
          // The real fetch reports its own failure, so a dropped hint is not reported.
          var rel = (event.target.rel || '').toLowerCase();
          if (
            event.target.tagName.toLowerCase() === 'link' &&
            (rel === 'preload' || rel === 'modulepreload' || rel === 'prefetch')
          ) {
            // A failed modulepreload is the only place a failed dependency's name shows;
            // the import error that follows fires on the entry's tag.
            if (rel === 'modulepreload') noteFailedDependency(event.target.href || '');
            return;
          }
          // A tag the entry guard inserted retries a failure already reported,
          // so it is counted into that report, not filed again.
          if (
            event.target.tagName.toLowerCase() === 'script' &&
            event.target.hasAttribute('data-ciss-retry')
          ) {
            retriesSeen += 1;
            return;
          }
          heldAssets.push({
            tag: event.target.tagName.toLowerCase(),
            url: event.target.src || event.target.href || '',
          });
          setTimeout(flushHeldAssets, HOLD_MS);
        } else if (parseFailure(event) && engineBelowFloor()) {
          // The browser is below the build's syntax floor: held, not sent. A build that
          // truly won't parse still fails, and reports, on the modern engines.
          hold('uncaught', event.message, event.error && event.error.stack);
        } else {
          report('uncaught', event.message, event.error && event.error.stack);
        }
      } finally {
        if (!loud) event.preventDefault();
      }
    },
    true
  );
  window.addEventListener('unhandledrejection', function (event) {
    try {
      var reason = event.reason;
      report(
        'rejection',
        reason && reason.message ? reason.message : reason,
        reason && reason.stack
      );
    } finally {
      if (!loud) event.preventDefault();
    }
  });
  // Console output is for whoever maintains the site, so it is reported, not shown.
  ['error', 'warn', 'trace'].forEach(function (level) {
    var original = console[level];
    console[level] = function () {
      report('console', flatten(arguments, 0));
      if (loud) original.apply(console, arguments);
    };
  });
  var originalAssert = console.assert;
  console.assert = function (condition) {
    if (condition) return;
    report('console', 'Assertion failed: ' + flatten(arguments, 1));
    if (loud) originalAssert.apply(console, arguments);
  };
  if (window.fetch) {
    var originalFetch = window.fetch;
    window.fetch = function (input) {
      var target = typeof input === 'string' ? input : (input && input.url) || '';
      // Reports about the reporter's own request would loop, so the endpoint passes through unwrapped.
      if (target.indexOf(endpoint) === 0) return originalFetch.apply(window, arguments);
      return originalFetch.apply(window, arguments).then(
        function (response) {
          if (response.status >= 500)
            report('http', 'HTTP ' + response.status + ' from ' + target.split('?')[0]);
          return response;
        },
        function (error) {
          report(
            'network',
            (error && error.message ? error.message : String(error)) +
              ' fetching ' +
              target.split('?')[0]
          );
          throw error;
        }
      );
    };
  }
})();
