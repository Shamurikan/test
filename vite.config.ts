import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));

// App source lives in src/ with its HTML entry in web/. `npm run build` writes dist/;
// `npm run publish:site` copies dist/ to the repo root so GitHub Pages ("deploy from main") can serve it.
export default defineConfig({
  root: 'web',
  publicDir: '../public',
  base: './',
  plugins: [react()],
  build: { outDir: '../dist', emptyOutDir: true, sourcemap: false },
  test: {
    root: here,
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
});
