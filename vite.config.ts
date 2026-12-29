import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', 'VITE_');
  const rawBase = env.VITE_BASE_PATH || '/';
  const base = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;

  return {
    base,
    plugins: [react()],
    build: {
      target: 'es2020',
      chunkSizeWarningLimit: 700,
      rollupOptions: {
        output: {
          manualChunks: {
            'three-core': ['three'],
            'r3f-drei': ['@react-three/fiber', '@react-three/drei'],
            postfx: ['@react-three/postprocessing', 'postprocessing'],
            motion: ['framer-motion'],
          },
        },
      },
    },
  };
});
