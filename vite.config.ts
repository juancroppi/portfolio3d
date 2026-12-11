/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// base relativo: el build funciona al alojarlo en la raíz o en una subcarpeta.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    // three (core + GLTFLoader) se aísla en su propio chunk cacheable (~790 kB minificado / ~200 kB gzip).
    chunkSizeWarningLimit: 850,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'react-vendor',
              test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/,
              priority: 30,
            },
            {
              name: 'three-vendor',
              test: /[\\/]node_modules[\\/]three[\\/]/,
              priority: 20,
            },
            {
              name: 'r3f-drei',
              test: /[\\/]node_modules[\\/](@react-three|three-stdlib|troika-|maath|camera-controls|zustand)[\\/]/,
              priority: 15,
            },
          ],
        },
      },
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
