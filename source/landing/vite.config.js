import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Both editions use the same hydration, tracking, locale and pre-render pipeline.
const executive = process.env.MOPS_LANDING_EDITION === 'executiva';
const entry = executive ? './src/executivo/Page.jsx' : './src/App.jsx';
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '#landing-page': fileURLToPath(new URL(entry, import.meta.url)) },
  },
  server: { allowedHosts: ['terminal.local'] },
  preview: { allowedHosts: ['terminal.local'] },
  build: { outDir: 'dist', assetsDir: 'assets/app' },
});
