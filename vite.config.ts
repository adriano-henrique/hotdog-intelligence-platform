import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'Frankfurter Vision Enterprise — Hot Dog Intelligence Platform',
        short_name: 'HotDog Intel',
        description:
          'Enterprise-grade hot dog classification running 100% on-device via TensorFlow.js. Installable, works fully offline.',
        theme_color: '#9a381f',
        background_color: '#0a0a0a',
        display: 'standalone',
        start_url: '/',
        scope: '/',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
          { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Precache the app shell, fonts, sample images, AND the self-hosted
        // model weights (.json manifest + .bin shards) so classification
        // works fully offline once the app has been visited once.
        globPatterns: ['**/*.{js,css,html,ico,svg,woff2,jpg,jpeg,png,json,bin}'],
        maximumFileSizeToCacheInBytes: 10 * 1024 * 1024,
      },
    }),
  ],
})
