import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Dev proxy keeps the API on the page's origin, so the httpOnly auth cookie flows without CORS.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:5000',
    },
  },
});
