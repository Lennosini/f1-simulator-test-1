import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages hosts this repository under /f1-simulator-test-1/.
export default defineConfig({
  base: '/f1-simulator-test-1/',
  plugins: [react()],
});
