import config from './playwright.config.js';

const apiBaseURL = 'http://127.0.0.1:5093';

// Dedicated ports ensure this regression runs the current checkout rather than
// reusing a developer's older backend, which may not mount the public star API.
export default {
  ...config,
  metadata: { ...config.metadata, apiBaseURL },
  testMatch: 'meaning-dialog.spec.js',
  use: { ...config.use, baseURL: 'http://127.0.0.1:5193' },
  webServer: [
    { ...config.webServer[0], url: `${apiBaseURL}/api/health`, reuseExistingServer: false,
      env: { ...config.webServer[0].env, PORT: '5093' } },
    { ...config.webServer[1], command: 'npm run dev -- --host 127.0.0.1 --port 5193 --strictPort',
      url: 'http://127.0.0.1:5193', reuseExistingServer: false,
      env: { VITE_API_BASE_URL: apiBaseURL } }
  ]
};
