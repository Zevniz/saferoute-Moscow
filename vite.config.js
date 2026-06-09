import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/maplibre-gl')) {
            return 'maplibre'
          }
          if (id.includes('node_modules/react-map-gl')) {
            return 'react-map'
          }
          if (id.includes('node_modules/framer-motion')) {
            return 'motion'
          }
          if (id.includes('node_modules/lucide-react')) {
            return 'icons'
          }
          if (id.includes('/src/components/RouteInsight.jsx') || id.includes('/src/components/SafetyScore.jsx')) {
            return 'route-insights'
          }
          return undefined
        },
      },
    },
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
      '/route': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
})
