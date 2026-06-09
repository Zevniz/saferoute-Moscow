import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    // Target modern browsers — skip unnecessary transpilation
    target: 'es2022',
    chunkSizeWarningLimit: 1000,
    cssCodeSplit: true,
    minify: 'esbuild',
    rollupOptions: {
      output: {
        manualChunks(id) {
          // Map engine (largest vendor chunk)
          if (id.includes('node_modules/maplibre-gl')) return 'maplibre'
          if (id.includes('node_modules/react-map-gl')) return 'react-map'
          // Animation (112KB)
          if (id.includes('node_modules/framer-motion')) return 'motion'
          // Icons (15KB)
          if (id.includes('node_modules/lucide-react')) return 'icons'
          // Route detail panels (lazy-loaded, 39KB)
          if (id.includes('/src/components/RouteInsight') || id.includes('/src/components/SafetyScore')) return 'route-insights'
          return undefined
        },
      },
    },
  },
  server: {
    proxy: {
      '/api': { target: 'http://localhost:8000', changeOrigin: true },
      '/route': { target: 'http://localhost:8000', changeOrigin: true },
    },
  },
})
