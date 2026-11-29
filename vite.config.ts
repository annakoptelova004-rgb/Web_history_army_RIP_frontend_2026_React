import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    base: mode === 'pages'
      ? '/Web_history_army_RIP_frontend_2026_React/'
      : '/',

    plugins: [react()],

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
      },
    },
  }
})