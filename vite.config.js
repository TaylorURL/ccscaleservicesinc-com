import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
  },
  build: {
    // The oldest engines that run Vite's output at this level without helper code.
    // The syntax check in index.html tests this same floor; change both together.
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
