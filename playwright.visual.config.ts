import { defineConfig, devices } from '@playwright/test';

const PORT = 4182;

// Started by scripts/compare-visuals.mjs, which takes the expected images from another version first.
export default defineConfig({
  testDir: 'e2e-visual',
  outputDir: 'test-results/visual',
  snapshotPathTemplate: 'node_modules/.cache/visual/{arg}-{projectName}{ext}',
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
  reporter: [['list'], ['html', { outputFolder: 'playwright-report/visual', open: 'never' }]],
  use: { ...devices['Desktop Chrome'], baseURL: `http://localhost:${PORT}`, contextOptions: { reducedMotion: 'reduce' } },
  expect: { toHaveScreenshot: { maxDiffPixels: 20, animations: 'disabled' } },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'phone', use: { viewport: { width: 390, height: 844 } } },
  ],
  webServer: { command: `npx vite preview --outDir "${process.env.VISUAL_DIST ?? 'dist'}" --port ${PORT} --strictPort`, port: PORT, reuseExistingServer: false },
});
