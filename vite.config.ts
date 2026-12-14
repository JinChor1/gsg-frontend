import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { visualizer } from 'rollup-plugin-visualizer'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const apiTarget = env.VITE_API_PROXY_TARGET || 'http://localhost:3000'

  return {
    plugins: [
      react(),
      tailwindcss(),
      // `npm run analyze` writes dist/stats.html to inspect bundle size.
      mode === 'analyze' && visualizer({ filename: 'dist/stats.html', gzipSize: true }),
    ],
    resolve: {
      alias: { '@': path.resolve(import.meta.dirname, './src') },
    },
    server: {
      port: 5173,
      // Same-origin /api in dev: no CORS, mirrors a reverse-proxied production setup.
      proxy: { '/api': { target: apiTarget, changeOrigin: true } },
    },
    preview: { port: 4173, proxy: { '/api': { target: apiTarget, changeOrigin: true } } },
    build: {
      target: 'es2022',
      sourcemap: mode !== 'production',
      // dist/.vite/manifest.json: chunk graph used by scripts/check-bundle-size.mjs.
      manifest: true,
      rolldownOptions: {
        output: {
          // Split rarely-changing vendor code into its own long-cacheable chunks.
          advancedChunks: {
            groups: [
              { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
              { name: 'router', test: /node_modules[\\/]react-router/ },
              { name: 'query', test: /node_modules[\\/]@tanstack/ },
              // Form stack, shared by the Add Teacher / Add Class pages: one long-cacheable chunk.
              // It is still counted in each route's budget (scripts/check-bundle-size.mjs).
              {
                name: 'forms',
                test: /node_modules[\\/](react-hook-form|@hookform|zod)[\\/]/,
              },
            ],
          },
        },
      },
    },
  }
})
