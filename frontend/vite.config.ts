import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],

  // In production the SPA is served by Spring Boot from the context root.
  // base '/' means all asset paths are absolute — works both from Spring Boot
  // and from a plain nginx / Netlify deployment.
  base: '/',

  server: {
    port: 5173,
    // During local development, forward all /api/** requests to the Spring Boot
    // backend so CORS is not needed and the frontend can be started standalone.
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
});
