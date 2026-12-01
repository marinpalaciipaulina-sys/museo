import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return
          if (id.includes('/three-stdlib/')) return 'three-loaders'
          if (id.includes('/three/examples/')) return 'three-addons'
          if (id.includes('/three/')) return 'three-engine'
          if (id.includes('/@react-three/')) return 'three-react'
          if (id.includes('/react-dom/') || id.includes('/react/')) return 'react-vendor'
        },
      },
    },
  },
})
