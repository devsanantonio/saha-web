/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { loadFeeds } from './worker/events.ts';

export default defineConfig({
  plugins: [
    react(),
    {
      // Serve /api/events during `npm run dev` with the same logic as the Worker.
      name: 'saha-dev-api',
      configureServer(server) {
        server.middlewares.use('/api/events', async (_req, res) => {
          const payload = await loadFeeds((url) => fetch(url));
          res.setHeader('content-type', 'application/json');
          res.end(JSON.stringify(payload));
        });
      },
    },
  ],
  build: { outDir: 'dist', assetsInlineLimit: 0 },
  test: { environment: 'jsdom' },
});
