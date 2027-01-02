import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/browser',
  testMatch: '**/*.browser.mjs',
  testIgnore: '**/legacy/**',
  workers: 1,
  timeout: 240_000,
  forbidOnly: Boolean(process.env.CI),
  outputDir: 'tests/artifacts/playwright-results',
  reporter: [
    ['list', { printSteps: true }],
    ['html', { outputFolder: 'tests/artifacts/playwright-report', open: 'never', host: '127.0.0.1' }],
  ],
  use: {
    browserName: 'chromium',
    channel: process.platform === 'win32' ? 'msedge' : undefined,
  },
});
