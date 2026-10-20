import assert from 'node:assert/strict';
import { publicRateConfig } from '../src/http/publicRateConfig.js';
assert.deepEqual(publicRateConfig({}), { limit: 120, windowMs: 60000 });
assert.deepEqual(publicRateConfig({ API_RATE_LIMIT: '2', API_RATE_WINDOW_MS: '1000' }), { limit: 2, windowMs: 1000 });
for (const key of ['API_RATE_LIMIT', 'API_RATE_WINDOW_MS']) {
    for (const value of ['', '0', '-1', '1.5', '1e3', ' 120', 'Infinity', '9007199254740992', 'secret-invalid-input']) {
        assert.throws(() => publicRateConfig({ [key]: value }), error => error instanceof TypeError && error.message.includes(key) && !error.message.includes('secret-invalid-input'));
    }
}
assert.throws(() => publicRateConfig({ API_RATE_LIMIT: '1000001' }));
assert.throws(() => publicRateConfig({ API_RATE_WINDOW_MS: '86400001' }));
assert.deepEqual(publicRateConfig({ API_RATE_LIMIT: '1000000', API_RATE_WINDOW_MS: '86400000' }), { limit: 1000000, windowMs: 86400000 });
console.log('Public quota settings: defaults, valid overrides and fail-fast invalid configuration passed');
