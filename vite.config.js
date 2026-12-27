import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  base: '/shiya-birthday/',
  plugins: [react()],
  server: {
    port: 3000,
    host: true,
    cors: true,
  }
})
