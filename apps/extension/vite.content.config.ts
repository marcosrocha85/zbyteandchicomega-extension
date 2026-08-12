import { resolve } from 'node:path'
import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    sourcemap: true,
    lib: {
      entry: resolve(import.meta.dirname, 'src/content.ts'),
      name: 'ZbmMetricsContent',
      formats: ['iife'],
      fileName: () => 'content.js',
    },
  },
})
