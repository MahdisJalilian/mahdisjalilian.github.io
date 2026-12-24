import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Relative base ensures assets and bundles resolve correctly
// on both localhost (/) and GitHub Pages subpaths (/repo-name/).
export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
  },
})
