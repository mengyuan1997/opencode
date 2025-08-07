import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  base: './',
  server: {
    port: 8888
  },
  build: {
    lib: {
      entry: 'src/main.js',
      name: 'UtoolsOpenCode',
      fileName: () => 'assets/index.js',
      formats: ['iife'],
      cssFileName: 'assets/style'
    },
    rollupOptions: {
      external: [],
      output: {
        inlineDynamicImports: true,
        manualChunks: undefined,
        assetFileNames: 'assets/[name].[ext]'
      }
    },
    cssCodeSplit: false,
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: false,
        drop_debugger: false
      }
    },
    sourcemap: false,
    target: 'es2015'
  }
})
