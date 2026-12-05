import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { normalizeApiBaseUrl } from './src/config/api-url.ts'

export default defineConfig(({ command, mode }) => {
  if (command === 'build') {
    const env = loadEnv(mode, process.cwd(), 'VITE_')
    const apiUrl = process.env.VITE_API_URL ?? env.VITE_API_URL
    normalizeApiBaseUrl(apiUrl, true)
  }

  return {
    plugins: [
      react(),
      tailwindcss(),
    ],
  }
})
