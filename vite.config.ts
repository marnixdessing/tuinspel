import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: './',
  server: { host: true, port: 5173, strictPort: true },
  preview: { host: true, port: 4173 },
  build: { assetsInlineLimit: 0, chunkSizeWarningLimit: 1600 },
  test: { environment: 'node' },
});
