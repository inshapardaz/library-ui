import { defineConfig } from 'vite'
import { fileURLToPath, URL } from "url";
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      { find: '@', replacement: fileURLToPath(new URL('./src', import.meta.url)) },
    ],
  },
  server: {
    // Must match the "ui" resource's port in environment/development/apphost/AppHost.cs and
    // the `ui` service in environment/development/docker-compose.yml — Vite's own dev server
    // binds whatever this says, regardless of what either of those declares, so hot reload
    // silently stops working (you end up looking at a different, stale process) if they ever
    // drift apart.
    port: 4200,
  },
  test: {
    environment: 'node',
    setupFiles: ['./src/test/setup.js'],
    exclude: ['**/node_modules/**', 'tests/**'],
  },
})
