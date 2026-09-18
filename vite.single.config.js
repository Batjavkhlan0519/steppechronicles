import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { fileURLToPath } from 'node:url';

// Бүх код, загвар, өгөгдөл, хуурай газрын зургийг нэг index.html-д багтаана —
// сервергүйгээр, файлыг шууд нээхэд ажиллана (фонт л интернэтээс ирнэ).
//   npx vite build -c vite.single.config.js
export default defineConfig({
  plugins: [react(), viteSingleFile()],
  base: './',
  resolve: {
    alias: {
      'basemap-inline': fileURLToPath(new URL('./public/land-50m.json', import.meta.url)),
    },
  },
  build: {
    outDir: 'dist-single',
    copyPublicDir: false,
  },
});
