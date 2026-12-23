import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: process.env.VITE_BASE || '/',   // the GitHub version lives under /hims/
  plugins: [react()],
  server: { port: 5173, proxy: { '/api': 'http://localhost:5002' } },
});
