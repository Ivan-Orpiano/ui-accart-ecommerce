import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Use ACCART_CHECKOUT_TARGET=http://127.0.0.1:8082 when the app runs in Compose.
  const env = loadEnv(mode, '.', 'ACCART_')
  return {
    devtools: { apply: 'serve' },
    plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
    server: {
      port: 5173,
      strictPort: true,
      proxy: {
        '/api/v1/auth': {
          target: env.ACCART_AUTH_TARGET || 'http://127.0.0.1:8081',
          changeOrigin: true,
        },
        '/api/checkouts': {
          target: env.ACCART_CHECKOUT_TARGET || 'http://127.0.0.1:18082',
          changeOrigin: true,
        },
      },
    },
  }
})
