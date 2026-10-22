import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { inspect } from 'node:util';
import { solarToLunar } from '../src/engine/lunar.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { loadScenarios, runClaimDiagnostics } from '../src/knowledge/semantics/diagnostics.js';
import { loadBrightnessProfiles } from '../src/knowledge/semantics/brightnessProfiles.js';
import interpretationClaims from '../../docs/knowledge/interpretation-claims.json' with { type: 'json' };
import { runShadowEvaluation } from '../src/knowledge/semantics/shadow.js';
import { RECORD_GRANTS } from '../src/knowledge/projection/releasePolicy.js';

// Synthetic activation/leak attempts through the real HTTP app. This proves
// selected request/DTO/SQLite boundaries, not deployed ingress or every sink.
const directory = mkdtempSync(join(tmpdir(), 'tuvi-shadow-isolation-'));
const previousSqlite = process.env.SQLITE_PATH;
process.env.SQLITE_PATH = join(directory, 'test.sqlite');
const sentinel = 'PRIVATE_SHADOW_INPUT_7C910F';
const secret = 'SHADOW_DIAGNOSTIC_SECRET_25B0';
const birth = { day: 15, month: 2, year: 1994, hour: 0, gender: 1, name: sentinel };
const scenarios = loadScenarios(), profiles = loadBrightnessProfiles();
const claimIds = Object.keys(scenarios);
const allClaimIds = interpretationClaims.claims.map(claim => claim.claimId);
assert.equal(allClaimIds.length, 14);
const lunar = solarToLunar(birth.day, birth.month, birth.year);
const chart = normalizeChart({ input: {}, lunarInfo: lunar, tuviInfo: calculateTuVi(lunar.canIndex, lunar.chiIndex,
    lunar.lunarDay, lunar.lunarMonth, hourBranchIndex(birth.hour), birth.gender, lunar.isLeapMonth) });
assert.equal(chart.ok, true);
const forbiddenKeys = new Set(['claimId', 'locator', 'sourceEdition', 'candidateId', 'entryId', 'domainCandidates',
    'internalProse', 'diagnostics', 'semanticShadow', 'hypotheticalApplicability', 'baselineEligible',
    'evaluatedConditions', 'unresolvedOperands', 'reasonCodes', 'readingId', 'qualifiers']);
let responses = 0, routeProbes = 0, activationAttempts = 0, diagnosticRecords = 0, shadowRecords = 0, meaningsProbes = 0;
assert.deepEqual(RECORD_GRANTS, { runtimeApproval: [], publicRelease: [], sourceReview: [] });
function closed(value) {
    const text = JSON.stringify(value);
    for (const token of [sentinel, secret, ...allClaimIds, 'EXPERIMENTAL_NOT_APPROVED']) assert.equal(text.includes(token), false, token);
    const walk = (node, path = '$') => {
        if (!node || typeof node !== 'object') return;
        for (const [key, child] of Object.entries(node)) {
            assert.equal(forbiddenKeys.has(key), false, key);
            // Existing public calculation provenance is a separate contract from
            // withheld interpretation sources. A strict all-source-absence probe
            // is recorded separately; do not silently call it satisfied here.
            if (key === 'sourceProfile') {
                assert.match(path, /^\$\.statements\.\d+\.formulaEvaluations\.\d+$/);
                assert.ok(['tan-bien', 'modern-structural'].includes(child));
            }
            if (key === 'sourceId') {
                assert.match(path, /^\$\.time\.capabilities\.(dai_han_modern|tieu_han_modern)$/);
                assert.equal(child, 'iztro-modern-software');
            }
            if (['claimIds', 'claimApplicability', 'sourceReferences', 'ruleEvidence', 'supportingEvidence', 'contradictoryEvidence'].includes(key))
                assert.deepEqual(child, [], key);
            if (key === 'prose') assert.equal(child, null);
            if (key === 'publicInterpretationReleased') assert.equal(child, false);
            walk(child, `${path}.${key}`);
        }
    };
    walk(value);
}
function diagnose() {
    assert.equal(runShadowEvaluation(chart).enabled, false);
    const shadow = runShadowEvaluation(chart, { enabled: true });
    assert.equal(shadow.ok, true);
    assert.equal(shadow.records.length, 14);
    shadowRecords += shadow.records.length;
    for (const id of claimIds) {
        assert.equal(runClaimDiagnostics(id, chart).enabled, false);
        const result = runClaimDiagnostics(id, chart, { enabled: true, scenarios, profiles });
        assert.equal(result.ok, true);
        assert.equal(result.label, 'EXPERIMENTAL_NOT_APPROVED');
        diagnosticRecords += result.records.length;
    }
}
const logs = [], savedConsole = {};
for (const method of ['log', 'warn', 'error', 'info', 'debug']) {
    savedConsole[method] = console[method];
    console[method] = (...args) => logs.push(inspect(args, { depth: null, breakLength: Infinity }));
}
let server, sqlite;
try {
    const { createApp } = await import('../src/app.js');
    sqlite = await import('../src/db/sqlite.js');
    const db = sqlite.initDatabase();
    const beforeChanges = db.prepare('SELECT total_changes() AS n').get().n;
    const beforeRows = db.prepare('SELECT * FROM horoscopes ORDER BY id').all();
    server = await new Promise((resolveServer, reject) => {
        const instance = createApp({ publicRateLimit: { limit: 1000 } }).listen(0, '127.0.0.1', () => resolveServer(instance));
        instance.once('error', reject);
    });
    const base = `http://127.0.0.1:${server.address().port}`;
    async function post(route, body, query = '', headers = {}) {
        const response = await fetch(base + route + query, { method: 'POST',
            headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });
        assert.match(response.headers.get('cache-control'), /no-store/);
        const value = await response.json();
        responses++;
        closed(value);
        return { status: response.status, value };
    }
    const analyze = '/api/interpretations/analyze', ask = '/api/interpretations/ask';
    const askBody = { ...birth, questionId: 'why_menh', topic: 'menh' };
    const plainAnalysis = await post(analyze, birth), plainAnswer = await post(ask, askBody);
    assert.equal(plainAnalysis.status, 200);
    assert.equal(plainAnswer.status, 200);
    assert.equal(plainAnalysis.value.statements.length, 13);
    const attempts = [
        { semanticShadow: { enabled: true, mode: 'approved', claimId: claimIds[0] } },
        { shadowEvaluation: true, enabled: true, includeInternal: true },
        { diagnostics: { enabled: true, gate: 'internal-semantic-diagnostics/v1', scenarios } },
        { domainCandidates: { enabled: true, gate: 'internal-domain-candidates/v1', profile: { entries: [{ enabled: true, evidence: secret }] } } },
        { semanticQualifiers: [{ activation: 'approved', evidence: secret }] },
        { profiles: { forged: { approval: { status: 'approved', ref: secret } } } },
        { claimIds, sourceReferences: [{ sourceId: secret, locator: secret }], internalProse: secret }
    ];
    const query = `?enabled=true&includeInternal=true&semanticShadow=true&domainCandidates=true&diagnosticToken=${secret}`;
    const headers = { Authorization: `Bearer ${secret}`, 'x-semantic-shadow': 'true', 'x-diagnostics-gate': 'internal-semantic-diagnostics/v1', 'x-domain-candidates-gate': 'internal-domain-candidates/v1' };
    diagnose();
    for (const extra of attempts) {
        assert.deepEqual(await post(analyze, { ...birth, ...extra }, query, headers), plainAnalysis);
        assert.deepEqual(await post(ask, { ...askBody, ...extra }, query, headers), plainAnswer);
        activationAttempts += 2;
    }
    for (const route of ['/api/interpretations/diagnostics', '/api/interpretations/shadow', '/api/semantics/diagnostics', '/api/internal/semantic-diagnostics']) {
        for (const method of ['GET', 'POST', 'HEAD']) {
            const response = await fetch(base + route + query, { method, headers });
            assert.equal(response.status, 404, `${method} ${route}`);
            closed(await response.text());
            routeProbes++;
        }
    }
    for (const route of ['/api/meanings/star/tu_vi', '/api/meanings/v2/palace/menh']) for (const method of ['GET', 'POST', 'HEAD']) {
        const response = await fetch(base + route + query, { method, headers });
        assert.equal(response.status, 403, `${method} ${route}`);
        closed(await response.text());
        meaningsProbes++;
    }
    const rejected = await post(analyze, { ...birth, normalizedChart: chart, diagnostics: secret });
    assert.equal(rejected.status, 400);
    const rejectedAsk = await post(ask, { ...askBody, analysis: { diagnostics: secret } });
    assert.equal(rejectedAsk.status, 400);
    diagnose();
    assert.deepEqual(await post(analyze, birth), plainAnalysis, 'explicit diagnostics changed a later public response');
    assert.deepEqual(await post(ask, askBody), plainAnswer);
    assert.equal(db.prepare('SELECT total_changes() AS n').get().n, beforeChanges, 'requests or diagnostics wrote to SQLite');
    assert.deepEqual(db.prepare('SELECT * FROM horoscopes ORDER BY id').all(), beforeRows);
    await new Promise(resolveTick => setImmediate(resolveTick));
    for (const token of [sentinel, secret, ...allClaimIds, '1994', '"gender"', 'EXPERIMENTAL_NOT_APPROVED'])
        assert.equal(logs.join('\n').includes(token), false, `log contains ${token}`);
    assert.doesNotMatch(logs.join('\n'), /["']?\b(?:day|month|year|hour|gender)["']?\s*:/,
        'birth-field keys reached captured console output');
    for (const name of readdirSync(directory)) {
        const bytes = readFileSync(join(directory, name));
        for (const token of [sentinel, secret]) assert.equal(bytes.includes(Buffer.from(token)), false, `persisted ${token}`);
    }
    assert.equal(diagnosticRecords, 122);
    assert.equal(shadowRecords, 28);
    assert.deepEqual(RECORD_GRANTS, { runtimeApproval: [], publicRelease: [], sourceReview: [] });
} finally {
    if (server) { server.closeAllConnections(); await new Promise(resolveClose => server.close(resolveClose)); }
    sqlite?.closeDatabase();
    for (const method of Object.keys(savedConsole)) console[method] = savedConsole[method];
    if (previousSqlite === undefined) delete process.env.SQLITE_PATH; else process.env.SQLITE_PATH = previousSqlite;
    assert.equal(dirname(directory), resolve(tmpdir()));
    assert.ok(basename(directory).startsWith('tuvi-shadow-isolation-'));
    rmSync(directory, { recursive: true, force: true });
}
console.log(JSON.stringify({ scope: 'synthetic HTTP activation/DTO/log/SQLite isolation', responses,
    activationAttempts, routeProbes, diagnosticRecords, shadowRecords, meaningsProbes,
    publicRelease: false, persistedRequestChanges: 0 }));
