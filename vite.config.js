import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [react(), VitePWA({
    registerType: 'autoUpdate',
    manifest: {
      name: 'Hallaym Studio 2.0 — Taqdimot muharriri',
      short_name: 'Hallaym Studio',
      lang: 'uz',
      description: 'O‘zbekcha virtual o‘qituvchi va interaktiv taqdimotlar platformasi',
      theme_color: '#07121d',
      background_color: '#07121d',
      display: 'standalone',
      start_url: '/',
      icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }],
    },
    workbox: {
      cleanupOutdatedCaches: true,
      skipWaiting: true,
      clientsClaim: true,
      globPatterns: ['**/*.{js,css,html,svg,woff2,ttf}', 'assets/badge-*.webp', 'assets/foreground-*.webp', 'assets/coins.webp', 'assets/button-plate.webp'],
      maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
      navigateFallback: '/index.html',
      navigateFallbackDenylist: [/^\/api\//],
      runtimeCaching: [{
        urlPattern: /\/assets\/.*\.(?:webp|mp3|json|riv|wasm)$/,
        handler: 'CacheFirst',
        options: {
          cacheName: 'hallaym-studio-media-v2',
          expiration: { maxEntries: 220, maxAgeSeconds: 30 * 24 * 60 * 60 },
        },
      }],
    },
  })],
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks: {
          motion: ['framer-motion', 'gsap'],
          charts: ['recharts'],
        },
      },
    },
  },
});
