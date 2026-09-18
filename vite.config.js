import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      'basemap-inline': fileURLToPath(new URL('./src/lib/basemapInline.js', import.meta.url)),
    },
  },
  // Харьцангуй зам — GitHub Pages-ийн дэд хавтас дээр ч, үндсэн домэйн дээр ч ажиллана.
  base: './',
  server: {
    port: Number(process.env.PORT) || 5173,
  },
});
