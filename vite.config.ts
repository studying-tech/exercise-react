// vite.config.ts
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,   // ← 5173でもOK。今のままで大丈夫
    open: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
})
