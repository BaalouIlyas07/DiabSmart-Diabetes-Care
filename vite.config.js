import { defineConfig } from 'vite'

export default defineConfig({
  server: {
    proxy: {
      // Toutes les requêtes /api/n8n/* seront redirigées vers n8n local
      '/api/n8n': {
        target: 'http://127.0.0.1:5678',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/n8n/, ''),
      },
    },
  },
})
