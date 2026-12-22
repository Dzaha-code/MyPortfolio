import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: '127.0.0.1'
  },
  build: {
    // three.js is an async, opt-in chunk (only fetched when the optional hero GLB loads).
    chunkSizeWarningLimit: 900
  }
});
