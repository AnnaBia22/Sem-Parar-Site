import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import seoPlugin from './seo-plugin.js'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), seoPlugin()],
  server: {
    allowedHosts: true,
  },
})
