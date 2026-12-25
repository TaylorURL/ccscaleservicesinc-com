// The reporter runs inline in index.html and exports nothing, so these tests read its source file.
// Injected user-script errors must be dropped and real site errors still reported.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(
  new URL('../services/errors/ErrorReportService.js', import.meta.url),
  'utf8'
);

function loadBrowserOnly() {
  const start = source.indexOf('function browserOnly(');
  if (start === -1) throw new Error('browserOnly is no longer in ErrorReportService.js');
  let depth = 0;
  let end = -1;
  for (let i = source.indexOf('{', start); i < source.length; i += 1) {
    if (source[i] === '{') depth += 1;
    else if (source[i] === '}') {
      depth -= 1;
      if (depth === 0) {
        end = i + 1;
        break;
      }
    }
  }
  if (end === -1) throw new Error('browserOnly is not a closed function in ErrorReportService.js');
  return new Function(`${source.slice(start, end)}; return browserOnly`)();
}

const browserOnly = loadBrowserOnly();

// Console reports carry no stack, so the call site must pass the message too.
test('the reporter reads both the stack and the message', () => {
  assert.ok(
    source.includes('if (browserOnly(stack) || browserOnly(message)) return;'),
    'report() must run the filter over the message as well as the stack'
  );
});

test("holds back this report's verbatim message", () => {
  assert.equal(browserOnly('Failed to get initial setup @user-script:105:2281:23'), true);
});

test('holds back the earlier forms of the same failure', () => {
  assert.equal(browserOnly('Failed to get initial setup request@user-script:18:2247:23'), true);
  assert.equal(browserOnly('Failed to get initial setup request@user-script:29:2250:23'), true);
  assert.equal(browserOnly('Failed to get initial setup request@user-script:34:2242:23'), true);
  assert.equal(
    browserOnly(
      [
        'Failed to get initial setup request@user-script:37:2329:23',
        'async init@user-script:37:7827:51',
        'async callInit@user-script:37:4908:24',
        '@user-script:37:14076:42',
        'async init@user-script:37:14069:29',
      ].join('\n')
    ),
    true
  );
});

test('holds back extension frames, which carry an authority after the scheme', () => {
  assert.equal(
    browserOnly(
      'at a (chrome-extension://abc/content.js:1:1)\nat b (chrome-extension://abc/c.js:2:2)'
    ),
    true
  );
  assert.equal(browserOnly('handler@safari-web-extension://1234/x.js:5:6'), true);
  assert.equal(browserOnly('at moz-extension://9/inject.js:3:4'), true);
});

test('reports anything carrying a frame of the site', () => {
  assert.equal(
    browserOnly(
      'TypeError: x is not a function\n    at https://ccscaleservices.com/assets/i.js:10:20'
    ),
    false
  );
  assert.equal(
    browserOnly(
      'at chrome-extension://a/c.js:1:1\n at https://ccscaleservices.com/assets/i.js:2:2'
    ),
    false
  );
  assert.equal(
    browserOnly('at user-script:105:2281:23\n at https://ccscaleservices.com/assets/i.js:2:2'),
    false
  );
  assert.equal(browserOnly('at blob:https://ccscaleservices.com/uuid:1:1'), false);
});

test('reports a plain message, which names no frame at all', () => {
  assert.equal(browserOnly('Error: the quote could not be built'), false);
  assert.equal(browserOnly('Failed to load parts catalog'), false);
  assert.equal(browserOnly('Minified React error #418; visit react.dev/errors/418'), false);
  assert.equal(
    browserOnly('Failed to load resource: the server responded with a status of 404 ()'),
    false
  );
  assert.equal(
    browserOnly('HTTP 404 from https://ccscaleservices.com/assets/index-abc123.js'),
    false
  );
  assert.equal(browserOnly(''), false);
  assert.equal(browserOnly(undefined), false);
});

// A stricter check than it looks: a loose one would treat 'content.js' as a
// browser scheme and stop reporting the site's own errors.
test('does not read a dotted filename as a scheme', () => {
  assert.equal(browserOnly('at handler (content.js:12:3)'), false);
  assert.equal(browserOnly('index-D2GEGQKq.js:1:4216'), false);
});
