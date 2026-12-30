import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig(({ isPreview }) => ({
  // Preview must answer 404 for unknown paths, as Vercel does, instead of falling back to index.html.
  appType: isPreview ? 'mpa' : 'spa',
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src')
    }
  },
  // Lets a Cloudflare tunnel reach the dev server, which listens only on this machine. Use `npm run dev -- --host` for the LAN.
  server: { allowedHosts: ['.trycloudflare.com'] },
  test: {
    environment: 'jsdom',
    globals: true,
    // Node 25+ ships its own localStorage, which hides the jsdom one
    execArgv: Number(process.versions.node.split('.')[0]) >= 25 ? ['--no-experimental-webstorage'] : [],
  },
}))
