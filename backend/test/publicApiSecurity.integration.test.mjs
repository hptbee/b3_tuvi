import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';
import { validAnalysisBody } from '../../frontend/src/components/structuredAnalysisContract.js';
import { analyzeChartRequest } from '../src/interpretation/analyze.js';
import { readFileSync } from 'node:fs';
const catalog = JSON.parse(readFileSync(new URL('../../docs/knowledge/interpretation-claims.json', import.meta.url)));
assert(catalog.claims.every(claim => claim.releasePermission === 'withheld'), 'no public claim grants exist at this baseline');
const birth = { day: 15, month: 6, year: 1990, hour: 8, gender: 1 };
const start = app => new Promise(resolve => { const s = app.listen(0, '127.0.0.1', () => resolve(s)); });
const close = server => new Promise(resolve => server.close(resolve));
const server = await start(createApp());
const base = `http://127.0.0.1:${server.address().port}`;
const logs = [], previousLog = console.log, previousError = console.error;
console.log = (...items) => logs.push(items.join(' '));
console.error = (...items) => logs.push(items.join(' '));
try {
    const internal = analyzeChartRequest(birth).body;
    assert(internal.statements.some(s => s.claimIds.length), 'reproduce actual internal claim associations');
    const post = (route, extra = {}) => fetch(base + route, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...birth, ...extra }) });
    for (const extra of [{}, { includeInternal: true, preview: true, claims: ['forged'], role: 'admin' }]) {
        const response = await post('/api/interpretations/analyze', extra);
        assert.equal(response.status, 200);
        const body = await response.json();
        assert.equal(body.statements.length, 13);
        assert.equal(validAnalysisBody(body), true, 'real public projection is accepted by the reading client');
        for (const field of ['claimIds', 'claimApplicability', 'ruleEvidence', 'sourceReferences', 'supportingEvidence', 'contradictoryEvidence']) {
            const forged = structuredClone(body);
            forged.statements[0][field] = [{ claimId: 'PRIVATE-CLAIM', ruleId: 'PRIVATE-CLAIM' }];
            assert.equal(validAnalysisBody(forged), false, field);
        }
        assert(body.statements.every(s => s.claimIds.length === 0 && s.claimApplicability.length === 0 && s.sourceReferences.length === 0 && s.ruleEvidence.length === 0 && s.prose === null));
        assert(body.wholeChart.topics.every(t => t.availabilityStatus === 'insufficient_evidence'));
        for (const claim of catalog.claims) assert(!JSON.stringify(body).includes(claim.claimId));
        assert(!JSON.stringify(body).includes('internalProse'));
    }
    for (const questionId of ['why_menh', 'why_topic', 'which_stars', 'breaking_checked', 'why_contradiction', 'where_is_source', 'why_no_conclusion']) {
        const response = await post('/api/interpretations/ask', { questionId, topic: 'menh' });
        assert.equal(response.status, 200);
        const body = await response.json();
        for (const claim of catalog.claims) assert(!JSON.stringify(body).includes(claim.claimId));
        assert.equal(body.prose, null);
        if (questionId === 'where_is_source') assert.deepEqual(body.sourceReferences, []);
    }
    for (const route of ['/api/meanings/star/Tử%20Vi', '/api/meanings/v2/star/Tử%20Vi', '/api/meanings/palace/Mệnh', '/api/meanings/v2/palace/Mệnh', '/API/MEANINGS/v2/star/foo?preview=1']) {
        const response = await fetch(base + route, { headers: { Authorization: 'Bearer forged', 'x-role': 'admin' } });
        assert.equal(response.status, 403);
        assert.equal((await response.json()).code, 'INTERPRETATION_WITHHELD');
    }
    for (const method of ['GET', 'POST', 'HEAD']) assert.equal((await fetch(base + '/api/test-direct?NODE_ENV=development', { method })).status, 404);
    assert.equal((await post('/api/charts/generate')).status, 200);
    // W11-1 structural-synthesis security checks: strict exact-key input, no spoofed authority/chart/PII, no private metadata.
    const synthOk = await fetch(base + '/api/v3/structural-synthesis', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ birth: { day: 15, month: 6, year: 1990, hour: 8, gender: 1 }, view: { year: 2026 } }),
    });
    assert.equal(synthOk.status, 200);
    const synthBody = await synthOk.json();
    assert.equal(synthBody.d4Summary.availability, 'released');
    assert.equal(synthBody.d4Summary.templateReviewPassed, true);
    assert.equal(synthBody.d5Menh.borrowedStarsMutateOccupancy, false);
    assert.equal(synthBody.scoring, 'NONE');
    assert.equal(synthBody.netting, false);
    assert.equal(synthBody.winner, null);
    for (const spoof of [
        { birth: { ...birth, name: 'forged' } },
        { birth, authority: { adopted: true } },
        { birth, chart: { ok: true } },
        { birth, view: { year: 2026, allowLateTySingleChartOverride: true } },
    ]) {
        const res = await fetch(base + '/api/v3/structural-synthesis', {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(spoof),
        });
        assert.equal(res.status, 400);
    }
    for (const claim of catalog.claims) assert(!logs.join(' ').includes(claim.claimId));
    assert(!logs.join(' ').includes('forged'));
} finally { console.log = previousLog; console.error = previousError; await close(server); }
let time = 1000;
const limited = await start(createApp({ publicRateLimit: { limit: 3, windowMs: 1000, now: () => time, trustProxy: true, proxyToken: 'forged' } }));
const url = `http://127.0.0.1:${limited.address().port}`;
try {
    // Shared budget across routes; forwarded headers cannot mint client identities.
    const responses = await Promise.all(['/api/health', '/api/combinations', '/api/health', '/api/charts/generate', '/api/interpretations/analyze'].map((route, i) => fetch(url + route, { headers: { 'x-forwarded-for': `1.2.3.${i}`, 'x-numerology-proxy-token': 'forged' } })));
    assert.equal(responses.filter(r => r.status === 429).length, 2);
    for (const response of responses.filter(r => r.status === 429)) {
        assert.equal(response.headers.get('retry-after'), '1');
        assert.equal(response.headers.get('cache-control'), 'no-store');
        assert.equal((await response.json()).error.code, 'RATE_LIMITED');
    }
    const malformed = await fetch(url + '/api/charts/generate', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '8.8.8.8' }, body: '{' });
    assert.equal(malformed.status, 429, 'budget enforced before JSON parsing and expensive POST handlers');
    time += 1000;
    assert.equal((await fetch(url + '/api/health')).status, 200);
} finally { await close(limited); }
// Development and production are equally closed; client-controlled hints never matter.
const previousEnv = process.env.NODE_ENV;
try {
    for (const mode of ['production', 'development']) {
        process.env.NODE_ENV = mode;
        const instance = await start(createApp());
        try {
            const root = `http://127.0.0.1:${instance.address().port}`;
            assert.equal((await fetch(root + '/api/test-direct', { headers: { 'x-node-env': 'development' } })).status, 404);
            assert.equal((await fetch(root + '/api/meanings/v2/star/Tử%20Vi?public=true')).status, 403);
        } finally { await close(instance); }
    }
} finally { if (previousEnv === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = previousEnv; }
console.log('Public API security regressions passed');

const priorLimit = process.env.API_RATE_LIMIT;
try {
    process.env.API_RATE_LIMIT = 'secret-invalid-value';
    assert.throws(() => createApp(), error => error.message.includes('API_RATE_LIMIT') && !error.message.includes('secret-invalid-value'));
} finally { if (priorLimit === undefined) delete process.env.API_RATE_LIMIT; else process.env.API_RATE_LIMIT = priorLimit; }
