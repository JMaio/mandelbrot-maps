import react from '@vitejs/plugin-react';
import { execSync } from 'child_process';
import { defineConfig } from 'vitest/config';
import { VitePWA } from 'vite-plugin-pwa';
import svgr from 'vite-plugin-svgr';
import { checkShaders } from './scripts/check-shaders.mjs';

// Compile-check GLSL shaders on build and dev-server start,
// and whenever a .glsl file changes in dev.
const checkShadersPlugin = () => ({
  name: 'check-shaders',
  buildStart() {
    if (checkShaders()) throw new Error('GLSL shader check failed');
  },
  handleHotUpdate({ file }: { file: string }) {
    if (file.endsWith('.glsl') && checkShaders()) {
      throw new Error('GLSL shader check failed');
    }
  },
});

// Version shown in the info dialog, e.g. v1.3.1-11-gf8192f9.
// Fallbacks for CI/Vercel checkouts without tags or history:
// short SHA from git, then the commit SHA Vercel injects.
const gitSha = (() => {
  for (const cmd of ['git describe --tags', 'git rev-parse --short HEAD']) {
    try {
      const out = execSync(cmd, { stdio: ['ignore', 'pipe', 'ignore'] })
        .toString()
        .trim();
      if (out) return out;
    } catch {
      // try next fallback
    }
  }
  const vercelSha = process.env.VERCEL_GIT_COMMIT_SHA;
  return vercelSha ? vercelSha.slice(0, 7) : 'unknown';
})();

export default defineConfig({
  // Relative base: works on GitHub Pages (/mandelbrot-maps/) and Vercel (/)
  base: './',
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'mui', test: /node_modules\/@mui\// },
            { name: 'react', test: /node_modules\/(react|react-dom|scheduler)\// },
            {
              name: 'spring',
              test: /node_modules\/(@react-spring|@use-gesture)\//,
            },
            { name: 'vendor', test: /node_modules\// },
          ],
        },
      },
    },
  },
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
    checkShadersPlugin(),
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
