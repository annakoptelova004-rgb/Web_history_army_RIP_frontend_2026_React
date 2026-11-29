import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  const base = mode === 'pages'
    ? '/Web_history_army_RIP_frontend_2026_React/'
    : '/'

  return {
    base,

    plugins: [
      react(),

      VitePWA({
        registerType: 'autoUpdate',

        manifest: {
          id: base,
          name: 'Army March',
          short_name: 'Army March',

          description: 'Оценка расстояния дневного перехода армии',

          theme_color: '#000000',
          background_color: '#000000',

          display: 'standalone',
          orientation: 'any',

          start_url: base,
          scope: base,

          icons: [
            {
              src: 'pwa/icon-192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: 'pwa/icon-512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
          ],
        },

        workbox: {
          globPatterns: [
            '**/*.{js,css,html,ico,png,svg,otf,mp4}',
          ],

          maximumFileSizeToCacheInBytes: 10 * 1024 * 1024,

          cleanupOutdatedCaches: true,
        },
      }),
    ],

    server: {
      host: true,
      port: 3000,
      strictPort: true,

      watch: {
        usePolling: true,
      },

      proxy: {
  '/api': {
    target: env.VITE_API_TARGET || 'http://localhost:8081',
    changeOrigin: true,
  },
  '/media': {
    target: 'http://127.0.0.1:9000',
    changeOrigin: true,
  },
},
    },
  }
})