import config from './vitest.config.js';

// Explicit real-HTTP suite: install backend dependencies first. The frontend-only
// CI job installs only frontend packages and cannot load the Express app.
export default {
  ...config,
  test: { ...config.test, include: ['test-integration/starKnowledge.http.integration.js'],
    coverage: { ...config.test.coverage, enabled: false } }
};
