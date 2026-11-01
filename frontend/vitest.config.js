import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  define: { __V3_LOCAL_PREVIEW__: 'true', __V3_REAL_TRANSPORT__: 'false' },
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.js',
    // Bound jsdom/HTTP host concurrency; retain all assertions and test deadlines.
    maxWorkers: 2,
    minWorkers: 1,
    passWithNoTests: true,
    exclude: ['**/node_modules/**', '**/dist/**', 'e2e/**'],
    coverage: {
      provider: 'v8',
      all: true,
      include: ['src/**/*.{js,jsx}'],
      exclude: ['src/**/*.test.{js,jsx}', 'src/test/**'],
      reporter: ['text', 'html', 'lcov', 'json-summary']
    }
  }
});
