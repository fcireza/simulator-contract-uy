import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig(({ isPreview }) => ({
  // Preview must answer 404 for unknown paths, as Vercel does, instead of falling back to index.html.
  appType: isPreview ? 'mpa' : 'spa',
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  },
  test: {
    environment: 'jsdom',
    globals: true,
  },
  server: {
  host: '0.0.0.0',
  allowedHosts: [
    '.trycloudflare.com'
  ]
  }
}))
