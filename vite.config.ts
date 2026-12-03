/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // `vite build --mode portable`: one self-contained dist-portable/index.html (JS, CSS and data inlined)
  // that works when opened by double-click from the .zip (proposal 9 "Zero-setup").
  const portable = mode === 'portable'
  return {
    // Relative base so the build works on GitHub Pages (any repository name) and from a file.
    base: './',
    plugins: [react(), tailwindcss(), ...(portable ? [viteSingleFile()] : [])],
    build: portable ? { outDir: 'dist-portable', copyPublicDir: false } : {},
    test: {
      environment: 'jsdom',
      setupFiles: ['./tests/setup.ts'],
      include: ['tests/**/*.test.{ts,tsx}'],
    },
  }
})
