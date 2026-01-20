import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [
    vue(),
    react(),
    {
      name: 'no-host-check',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          // Allow all hosts
          delete req.headers.host
          req.headers.host = 'localhost'
          next()
        })
      }
    }
  ],
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: false,
    hmr: {
      clientPort: 443,
      protocol: 'wss'
    }
  }
})
