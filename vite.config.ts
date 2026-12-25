import react from '@vitejs/plugin-react';
import { execSync } from 'child_process';
import { defineConfig } from 'vitest/config';
import { VitePWA } from 'vite-plugin-pwa';
import svgr from 'vite-plugin-svgr';

const gitSha = (() => {
  try {
    return execSync('git describe --tags').toString().trim();
  } catch {
    return 'unknown';
  }
})();

export default defineConfig({
  // Relative base: works on GitHub Pages (/mandelbrot-maps/) and Vercel (/)
  base: './',
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/setupTests.js'],
  },
  define: {
    __GIT_SHA__: JSON.stringify(gitSha),
    __BUILD_DATE__: JSON.stringify(new Date().toISOString()),
  },
  plugins: [
    react(),
    svgr(), 
    VitePWA({
      registerType: 'prompt',
      manifest: {
        short_name: 'Mandelbrot Maps',
        name: 'Mandelbrot Maps - Fractal Explorer in WebGL',
        description:
          'Mandelbrot Maps is an interactive fractal explorer built using React and WebGL.',
        icons: [
          { src: 'logo-192.png', type: 'image/png', sizes: '192x192', purpose: 'any' },
          { src: 'logo-256.png', type: 'image/png', sizes: '256x256', purpose: 'any' },
          { src: 'logo-512.png', type: 'image/png', sizes: '512x512', purpose: 'any' },
          {
            src: 'logo-maskable-512.png',
            type: 'image/png',
            sizes: '512x512',
            purpose: 'maskable',
          },
        ],
        start_url: '.',
        display: 'standalone',
        theme_color: '#0e4273',
        background_color: '#0e4273',
      },
    }),
  ],
});
