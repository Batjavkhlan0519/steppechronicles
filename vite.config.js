import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Харьцангуй зам — GitHub Pages-ийн дэд хавтас дээр ч, үндсэн домэйн дээр ч ажиллана.
  base: './',
  server: {
    port: Number(process.env.PORT) || 5173,
  },
});
