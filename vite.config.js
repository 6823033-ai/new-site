import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        dota: resolve(import.meta.dirname, 'dota.html'),
        news: resolve(import.meta.dirname, 'news.html'),
      },
    },
  },
});
