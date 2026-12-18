import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

// GitHub Pages cannot send headers, so the policy ships as a <meta> tag.
// frame-ancestors is ignored in <meta>, so framing cannot be blocked this way.
const CONTENT_SECURITY_POLICY = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "font-src 'self'",
  // ghchart.rshah.org is requested only after the user opts in to the chart.
  "img-src 'self' data: https://*.githubusercontent.com https://ghchart.rshah.org",
  'connect-src https://api.github.com',
  "manifest-src 'self'",
  "base-uri 'none'",
  "form-action 'self'",
].join('; ');

/** Build only: the dev server needs inline scripts and a websocket for hot reload. */
const contentSecurityPolicy = (): Plugin => ({
  name: 'content-security-policy',
  apply: 'build',
  transformIndexHtml: () => [
    { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: CONTENT_SECURITY_POLICY }, injectTo: 'head-prepend' },
  ],
});

export default defineConfig({
  base: './', // The site is served from a sub-path on GitHub Pages.
  plugins: [react(), tailwindcss(), contentSecurityPolicy()],
  server: { port: 3000, open: true },
  test: {
    environment: 'node',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['src/test/setup.ts'],
    restoreMocks: true,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/**/*.test.{ts,tsx}', 'src/test/**', 'src/main.tsx', 'src/**/*.d.ts'],
      reporter: ['text', 'html'],
      thresholds: {
        statements: 80,
        branches: 80,
        functions: 80,
        lines: 80,
        'src/domain/**': { branches: 90 },
      },
    },
  },
});
