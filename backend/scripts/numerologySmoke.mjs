// Explicit, low-volume smoke check for an operator-selected Numerology API.
// Uses synthetic data; does not deploy, test proxy quotas, or rehearse rollback.
import { pathToFileURL } from 'node:url';

export async function numerologySmoke(base, request = fetch) {
    const url = new URL(base);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
        throw new TypeError('Expected an HTTP(S) origin without credentials, path, query, or fragment');
    }
    const checks = [
        ['profiles', '/api/numerology/profiles', {}, body => body.ok === true && body.profiles?.some(p => p.id === 'pythagorean-vn-v1' && p.version === '1.2.0')],
        ['calculation', '/api/numerology/calculate', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ birthDate: { year: 1990, month: 6, day: 15 }, targetDate: '2026-10-13' }) }, body => body.ok === true && body.metrics?.lifePath?.value === 4 && body.cycles?.targetDate === '2026-10-13' && body.pinnacles?.periods?.[0]?.challenge?.value === 0],
        ['validation', '/api/numerology/calculate', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ birthDate: { year: 1990, month: 2, day: 31 } }) }, body => body.ok === false && body.error?.code === 'INVALID_BIRTH_DATE']
    ];
    const results = [];
    for (const [name, path, init, matches] of checks) {
        try {
            const response = await request(new URL(path, url), { ...init, redirect: 'error', signal: AbortSignal.timeout(10000) });
            const body = await response.json();
            const expectedStatus = name === 'validation' ? 400 : 200;
            const noStore = (response.headers.get('cache-control') || '').split(',').some(part => part.trim().toLowerCase() === 'no-store');
            results.push({ name, passed: response.status === expectedStatus && noStore && matches(body) });
        } catch {
            results.push({ name, passed: false });
        }
    }
    return results;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    try {
        const results = await numerologySmoke(process.argv[2]);
        for (const { name, passed } of results) console.log(`${passed ? 'PASS' : 'FAIL'} ${name}`);
        if (results.some(result => !result.passed)) process.exitCode = 1;
    } catch {
        console.error('Usage: node scripts/numerologySmoke.mjs <http(s)-origin>');
        process.exitCode = 1;
    }
}
