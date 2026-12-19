import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: true,

    lib: {
      entry: 'src/main.ts',
      name: 'SpiegelUI',
      formats: ['iife'],
      fileName: () => 'spiegel.js',
      cssFileName: 'spiegel',
    },
  },
});