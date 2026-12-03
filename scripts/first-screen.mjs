import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import Beasties from 'beasties';

/**
 * Runs after `vite build`. Inlines the whole stylesheet into index.html so the first
 * screen never waits on CSS or shifts when React takes over.
 */
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = resolve(root, 'dist');
const document = resolve(outDir, 'index.html');

const html = await readFile(document, 'utf8');
if (!html.includes('rel="stylesheet"')) {
  throw new Error('dist/index.html carries no stylesheet to inline from');
}

const inlined = await new Beasties({
  path: outDir,
  publicPath: '/',
  // Beasties normally inlines only the rules the markup uses; an infinite
  // threshold makes it inline the whole sheet and drop the link.
  inlineThreshold: Number.POSITIVE_INFINITY,
  logLevel: 'silent',
}).process(html);

const output = inlined.replace(' data-beasties-container', '');

// Fail the build if the sheet stayed external: the page would look fine but shift on load.
if (/<link[^>]+rel="stylesheet"/.test(output)) {
  throw new Error('dist/index.html still links a stylesheet; the sheet was not taken whole');
}

await writeFile(document, output, 'utf8');
