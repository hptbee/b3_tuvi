// Native async ESM import for HTTP tests; app dependencies may use top-level await.
// Keep a fixed module target and avoid transforming the backend through the UI runner.
module.exports = () => import('../../src/app.js');
