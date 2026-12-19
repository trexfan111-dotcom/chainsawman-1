import { defineConfig } from 'vite';

// base: './' makes the build work from any static host path (GitHub Pages subfolders, itch.io, etc.)
export default defineConfig({
  base: './',
  build: { outDir: 'dist', target: 'es2020' },
});
