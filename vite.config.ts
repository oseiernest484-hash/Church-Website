import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/**
 * GitHub Pages serves project sites from https://<user>.github.io/<repo>/, so
 * every asset URL needs the repository name in front. The deploy workflow sets
 * VITE_BASE_PATH for you. Locally the site runs from "/".
 */
const raw = process.env.VITE_BASE_PATH ?? '/'
const base = `/${raw.replace(/^\/+|\/+$/g, '')}/`.replace('//', '/')

export default defineConfig({
  base,
  plugins: [react(), tailwindcss()],
  build: { target: 'es2020', chunkSizeWarningLimit: 600 },
})
