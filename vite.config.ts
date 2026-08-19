import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// When deploying to GitHub Pages under a repo, set BASE_PATH=/<repo-name>/
// Locally and for a user/org page, "/" is correct.
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  base,
  build: {
    target: 'es2022',
    rollupOptions: {
      output: {
        manualChunks: {
          // Mermaid is ~2MB. Keep it out of the main bundle so the app boots fast
          // and only pays for it on a system-design screen.
          mermaid: ['mermaid'],
        },
      },
    },
  },
  worker: {
    format: 'es',
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/*.png', 'favicon.svg'],
      manifest: {
        name: 'Interview Copilot',
        short_name: 'Copilot',
        description: 'DSA notes, a real Python interpreter, and your project system-design revision notes.',
        theme_color: '#0b0d14',
        background_color: '#0b0d14',
        display: 'standalone',
        orientation: 'portrait',
        start_url: base,
        scope: base,
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        // Lets Gmail (and anything else) share text straight into the app.
        // Params arrive on the query string; App.tsx picks them up on boot.
        share_target: {
          action: base,
          method: 'GET',
          params: {
            title: 'share_title',
            text: 'share_text',
            url: 'share_url',
          },
        },
      },
      workbox: {
        // Pyodide's wasm payload is large; let it into the precache budget check
        // by way of runtime caching instead.
        maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        navigateFallback: base + 'index.html',
        runtimeCaching: [
          {
            // CPython-in-WASM. Cached on first successful run, then fully offline.
            urlPattern: /^https:\/\/cdn\.jsdelivr\.net\/pyodide\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'pyodide-runtime',
              expiration: { maxEntries: 80, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts',
              expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            // GitHub README / system_design.md. Network-first so edits show up,
            // but the last copy stays readable on the train.
            urlPattern: /^https:\/\/(raw\.githubusercontent\.com|api\.github\.com)\/.*/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'github-content',
              networkTimeoutSeconds: 6,
              expiration: { maxEntries: 200, maxAgeSeconds: 60 * 60 * 24 * 30 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
      devOptions: { enabled: false },
    }),
  ],
});
