import assert from 'node:assert/strict';
import { numerologySmoke } from '../scripts/numerologySmoke.mjs';
import { createApp } from '../src/app.js';

const server = await new Promise(resolve => {
    const instance = createApp().listen(0, '127.0.0.1', () => resolve(instance));
});
try {
    const origin = `http://127.0.0.1:${server.address().port}`;
    assert.deepEqual(await numerologySmoke(origin), [
        { name: 'profiles', passed: true }, { name: 'calculation', passed: true }, { name: 'validation', passed: true }
    ]);
    const missingCache = async (...args) => {
        const response = await fetch(...args);
        const headers = new Headers(response.headers);
        headers.delete('cache-control');
        return new Response(response.body, { status: response.status, headers });
    };
    assert.ok((await numerologySmoke(origin, missingCache)).every(result => !result.passed));
    const wrongError = async () => new Response(JSON.stringify({ ok: false, error: { code: 'UNRELATED' } }), { status: 400, headers: { 'cache-control': 'no-store' } });
    assert.equal((await numerologySmoke(origin, wrongError)).find(result => result.name === 'validation').passed, false);
    await assert.rejects(numerologySmoke(`${origin}/api`), TypeError);
    await assert.rejects(numerologySmoke('https://user:password@example.com'), TypeError);
} finally {
    await new Promise(resolve => server.close(resolve));
}
