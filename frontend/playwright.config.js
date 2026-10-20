import process from 'node:process';
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  timeout: 30000,
  use: {
    baseURL: 'http://127.0.0.1:5173',
    trace: 'retain-on-failure'
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    {
      command: 'npm start',
      cwd: '../backend',
      url: 'http://127.0.0.1:5000/api/health',
      // The browser suite drives every test from one loopback socket; the production default
      // (#120: 120 requests / 60 s per socket) would throttle it. Test harness only.
      env: { ...process.env, API_RATE_LIMIT: '100000' },
      reuseExistingServer: true,
      timeout: 30000
    },
    {
      command: 'npm run dev -- --host 127.0.0.1 --port 5173',
      url: 'http://127.0.0.1:5173',
      reuseExistingServer: true,
      timeout: 30000
    }
  ]
});
