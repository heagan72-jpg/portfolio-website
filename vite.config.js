import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Names in here change with every build. firebase.json lets browsers keep them for a year.
  build: { assetsDir: 'build' },
})

