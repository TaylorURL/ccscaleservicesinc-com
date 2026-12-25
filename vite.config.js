import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Writes each script index.html names with `data-from` into the page, so it runs without a
 * request of its own. The notes above the function stay in the source file.
 */
const pageScripts = {
  name: 'page-scripts',
  transformIndexHtml: {
    order: 'pre',
    handler: (html) =>
      html.replace(/<script data-from="([^"]+)"><\/script>/g, (tag, path) => {
        const source = readFileSync(new URL(path, import.meta.url), 'utf8');
        const start = source.indexOf('(function () {');
        if (start === -1) throw new Error(`${path} has no function to write into index.html`);
        const script = source
          .slice(start)
          .trimEnd()
          .replace(/^(?=.)/gm, '      ');
        return `<script>\n${script}\n    </script>`;
      }),
  },
};

export default defineConfig({
  plugins: [pageScripts, react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
  },
  build: {
    // The oldest engines that run Vite's output at this level without helper code.
    // The syntax check in ErrorReportService.js tests this same floor; change both together.
    target: ['chrome107', 'edge107', 'firefox104', 'safari16'],
    rollupOptions: {
      output: {
        // React and the router change rarely, so their own chunk stays cached across copy edits.
        // Icons stay out: here, every icon would land in the chunk the first screen waits for.
        manualChunks: (id) => (id.includes('node_modules/react') ? 'framework' : undefined),
      },
    },
  },
});
