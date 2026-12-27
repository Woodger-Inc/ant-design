import { defineConfig, devices } from '@playwright/test';

// Keep Chromium reference measurements separate from the checks shared by all engines.
const desktop = [
  '**/accessibility/*.spec.ts',
  '**/button/button-hydration.spec.ts',
  '**/form/form-submit-finish.spec.ts',
  '**/grid/grid-breakpoints-ssr.spec.ts',
  '**/input/input-otp.spec.ts',
  '**/upload/upload.spec.ts',
  '**/compatibility/*.spec.ts'
];
const mobile = '**/compatibility/controls.spec.ts';

export default defineConfig({
  testDir: './tests/browser',
  testMatch: '**/*.spec.ts',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  workers: 2,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://127.0.0.1:4175',
    locale: 'ru-RU',
    timezoneId: 'UTC',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure'
  },
  projects: [
    { name: 'chromium', use: devices['Desktop Chrome'] },
    { name: 'chromium-mobile', testMatch: mobile, use: devices['Pixel 5'] },
    { name: 'firefox', default: false, testMatch: desktop, use: devices['Desktop Firefox'] },
    { name: 'webkit', default: false, testMatch: desktop, use: devices['Desktop Safari'] },
    { name: 'webkit-mobile', default: false, testMatch: mobile, use: devices['iPhone 13'] }
  ],
  webServer: {
    command: 'npm run build && npm exec -- vite --config tests/browser/vite.config.ts',
    url: 'http://127.0.0.1:4175',
    reuseExistingServer: false
  }
});
