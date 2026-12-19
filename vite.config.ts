import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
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

const FONT_LICENSES = ['Archivo', 'Geist-Mono'];

/** Ships the license texts of everything that is part of the build, because the licenses ask for it. */
const thirdPartyLicenses = (): Plugin => ({
  name: 'third-party-licenses',
  apply: 'build',
  generateBundle(_, bundle) {
    const folders = new Set<string>();
    for (const file of Object.values(bundle)) {
      if (file.type !== 'chunk') continue;
      for (const id of file.moduleIds) {
        const folder = /^\0?(.*\/node_modules\/(?:@[^/]+\/)?[^/]+)\//.exec(id)?.[1];
        if (folder && existsSync(join(folder, 'package.json'))) folders.add(folder);
      }
    }
    const texts = [...folders].sort().map((folder) => {
      const { name, version, license } = JSON.parse(readFileSync(join(folder, 'package.json'), 'utf8')) as Record<string, string>;
      const file = readdirSync(folder).find((entry) => /^licen[sc]e/i.test(entry));
      if (!file) throw new Error(`No license text found for ${name}.`);
      return `${name} ${version} (${license})\n\n${readFileSync(join(folder, file), 'utf8').trim()}`;
    });
    for (const font of FONT_LICENSES) texts.push(`${font.replace('-', ' ')}, font\n\n${readFileSync(`src/assets/fonts/OFL-${font}.txt`, 'utf8').trim()}`);
    this.emitFile({ type: 'asset', fileName: 'licenses.txt', source: `${texts.join(`\n\n${'-'.repeat(72)}\n\n`)}\n` });
  },
});

export default defineConfig({
  base: './', // The site is served from a sub-path on GitHub Pages.
  plugins: [react(), tailwindcss(), contentSecurityPolicy(), thirdPartyLicenses()],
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
