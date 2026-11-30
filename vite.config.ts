import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// This repository is published as a GitHub Pages project site.
export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? '/f1-simulator-test-1/' : '/',
  plugins: [react()],
});
