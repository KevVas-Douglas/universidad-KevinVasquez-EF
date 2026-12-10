import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react()],
    define: {
      'process.env.VITE_API_URL': JSON.stringify(env.VITE_API_URL || '/api/v1'),
    },
    server: {
      port: 3000,
      host: true,
      proxy: {
        '/api': {
          target: env.VITE_BACKEND_PROXY || 'http://localhost:5000',
          changeOrigin: true,
        },
        '/health': {
          target: env.VITE_BACKEND_PROXY || 'http://localhost:5000',
          changeOrigin: true,
        },
      },
    },
  };
});
