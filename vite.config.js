import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [react(), VitePWA({
    registerType: 'autoUpdate',
    includeAssets: ['assets/*'],
    manifest: {
      name: 'FISCAL STRATEGY — Interaktiv taqdimot',
      short_name: 'Fiscal Strategy',
      lang: 'uz',
      description: 'Davlat budjeti, soliqlar va davlat qarzi',
      theme_color: '#07121d', background_color: '#07121d',
      display: 'standalone', start_url: '/',
      icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }]
    },
    workbox: { globPatterns: ['**/*.{js,css,html,webp,svg,png,woff2,mp3}'], maximumFileSizeToCacheInBytes: 8 * 1024 * 1024, navigateFallback: '/index.html' }
  })],
  build: { target: 'es2022', chunkSizeWarningLimit: 900 },
});
