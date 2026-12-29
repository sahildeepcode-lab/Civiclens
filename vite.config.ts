import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

// https://vitejs.dev/config/
export default defineConfig(() => ({
  // Hosts serve the site from different paths: GitHub Pages uses a /<repo>/
  // subpath, while Vercel and local development use the root. The Pages
  // workflow sets VITE_BASE_PATH=/Civiclens/; everywhere else defaults to the root.
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
}));
