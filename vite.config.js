import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [
    vue(),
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
    strictPort: false
  }
})
