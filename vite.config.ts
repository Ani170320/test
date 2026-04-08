   import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    host: true, // Listen on 0.0.0.0
  },
  preview: {
    port: 3000,
    host: true, // Also ensure preview listens on 0.0.0.0
  },
})
