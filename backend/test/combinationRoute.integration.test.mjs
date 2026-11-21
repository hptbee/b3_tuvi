import assert from 'assert';
import fs from 'fs';
import os from 'os';
import path from 'path';
import express from 'express';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { findStarOnChart } from '../src/engine/starNames.js';
import { matchCombinations } from '../src/engine/combinationMatch.js';
import combinationRoutes from '../src/routes/combinationRoutes.js';
import catalog from '../src/data/combinations.json' with { type: 'json' };
import tuHoaMap from '../src/data/tuHoaMap.json' with { type: 'json' };
import { FORMULAS, formulaByName, resolveRuntime } from '../src/data/formulaV1.mjs';

// Engineering regression: catalog prose has no public release permission.
const withheldText = catalog.flatMap((item) => [
    item.description, item.logic_conditions?.formula_text, item.disclaimer,
    ...(item.interpretations || []).flatMap((entry) => [entry.content, entry.context])
]).filter((text) => typeof text === 'string' && text.length > 16);

function assertNoCatalogProse(value) {
    const serialized = JSON.stringify(value);
    for (const text of withheldText) assert.ok(!serialized.includes(text), `Public response leaked: ${text}`);
    assert.ok(!serialized.includes('PRIVATE_PROSE_MARKER'));
}

const publicKeys = new Set([
    '_id', 'name', 'type', 'catalogId', 'sourceProfile', 'formulaVersion', 'engineeringState', 'identityStatus',
    'structuralMatchAllowed', 'publicInterpretationAllowed', 'interpretationReleased', 'expertVerified',
    'verification_status', 'description', 'formula_text', 'summary', 'disclaimer', 'tags',
    'formationStatus', 'gradeStatus', 'certainty', 'placements', 'evidence'
]);

function assertPublicCombination(item) {
    assert.ok(Object.keys(item).every((key) => publicKeys.has(key)));
    assert.strictEqual(item.interpretationReleased, false);
    assert.strictEqual(item.expertVerified, false);
    assert.deepStrictEqual(item.tags, []);
    for (const key of ['description', 'formula_text', 'summary', 'verification_status']) assert.strictEqual(typeof item[key], 'string');
    if (item.evidence) {
        assert.deepStrictEqual(Object.keys(item.evidence).sort(), ['palaceId', 'ruleId', 'stars']);
        for (const row of item.evidence.stars) assert.deepStrictEqual(Object.keys(row).sort(), ['palaces', 'starId']);
    }
}

const tempDb = path.join(os.tmpdir(), `tuvi-api-${process.pid}.sqlite`);
process.env.SQLITE_PATH = tempDb;

function listen(app) {
    return new Promise((resolve) => {
        const server = app.listen(0, '127.0.0.1', () => resolve(server));
    });
}

async function testRouteMatchesPureMatcher() {
    const app = express();
    app.use(express.json());
    app.use('/api/combinations', combinationRoutes);
    const server = await listen(app);
    const port = server.address().port;
    try {
        const chart = calculateTuVi(2, 3, 12, 6, 4, 1);
        const body = {
            boxes: chart.boxes,
            menhIndex: chart.menh,
            menhChi: chart.boxes[chart.menh].chiName
        };
        const response = await fetch(`http://127.0.0.1:${port}/api/combinations/match`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });
        const payload = await response.json();
        const pure = matchCombinations(body, catalog);
        assert.strictEqual(response.status, 200);
        assert.deepStrictEqual(payload.combinations.map((item) => item.name), pure.map((item) => item.name));
        assert.ok(payload.combinations.every((item) => item.verification_status !== 'disabled'));
        assert.ok(payload.combinations.every((item) => item.summary === 'Interpretation withheld. This result describes a structural match only.'));

        const empty = await fetch(`http://127.0.0.1:${port}/api/combinations/match`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({})
        });
        const emptyPayload = await empty.json();
        assert.deepStrictEqual(emptyPayload, { count: 0, combinations: [] });
        const profileBody = { ...body, sourceProfile: 'modern-108s' };
        const profileResponse = await fetch(`http://127.0.0.1:${port}/api/combinations/match`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(profileBody)
        });
        const profilePayload = await profileResponse.json();
        const profilePure = matchCombinations(body, catalog, { profile: 'modern-108s' });
        assert.deepStrictEqual(profilePayload.combinations.map((item) => item.name), profilePure.map((item) => item.name));
        assert.deepStrictEqual(chart.boxes, calculateTuVi(2, 3, 12, 6, 4, 1).boxes);
        console.log('POST /match equals pure matcher passed');
    } finally {
        await new Promise((resolve, reject) => server.close((err) => (err ? reject(err) : resolve())));
    }
}

function testTuHoaThroughChart() {
    const hoa = ['Hóa Lộc', 'Hóa Quyền', 'Hóa Khoa', 'Hóa Kỵ'];
    const chart = calculateTuVi(2, 3, 1, 1, 1, 1);
    const targets = tuHoaMap['2'];
    targets.forEach((star, idx) => {
        const starPalaces = findStarOnChart(chart.boxes, star).map((hit) => hit.index);
        const hoaPalaces = findStarOnChart(chart.boxes, hoa[idx]).map((hit) => hit.index);
        assert.ok(hoaPalaces.some((palace) => starPalaces.includes(palace)), `${hoa[idx]} phải đồng cung ${star}`);
    });
    console.log('Tứ Hóa Bính on chart passed');
}

async function testGetUsesJsonNotSqlite() {
    const { initDatabase, closeDatabase } = await import('../src/db/sqlite.js');
    const { upsertCombination } = await import('../src/db/repositories.js');
    initDatabase();
    upsertCombination({
        name: 'Cách Chỉ Có Trong SQLite',
        type: 'cat_cach',
        description: 'Không được lộ qua API.'
    });
    const app = express();
    app.use('/api/combinations', combinationRoutes);
    const server = await listen(app);
    const port = server.address().port;
    try {
        const response = await fetch(`http://127.0.0.1:${port}/api/combinations`);
        const payload = await response.json();
        assert.strictEqual(response.status, 200);
        assert.strictEqual(payload.length, catalog.length);
        assert.ok(payload.every((item) => item.name !== 'Cách Chỉ Có Trong SQLite'));
        assert.deepStrictEqual(payload.map((item) => item.name), catalog.map((item) => item.name));
        for (const item of payload) {
            assert.strictEqual(item.description, 'Formation identity; catalog interpretation is withheld.');
            assert.strictEqual(item.interpretationReleased, false);
            assert.ok(!Object.hasOwn(item, 'logic_conditions'));
            assert.ok(!Object.hasOwn(item, 'interpretations'));
        }
        console.log('GET /combinations follows JSON catalog passed');
    } finally {
        await new Promise((resolve, reject) => server.close((err) => (err ? reject(err) : resolve())));
        closeDatabase();
        for (const suffix of ['', '-wal', '-shm']) {
            fs.rmSync(`${tempDb}${suffix}`, { force: true });
        }
    }
}

async function testPublicProfiles() {
    const app = express();
    app.use(express.json());
    app.use('/api/combinations', combinationRoutes);
    const server = await listen(app);
    const base = `http://127.0.0.1:${server.address().port}/api/combinations`;
    const profiles = [undefined, ...new Set(FORMULAS.flatMap((entry) => entry.variants.map((variant) => variant.profile))), 'PRIVATE_PROSE_MARKER'];
    const charts = [
        calculateTuVi(0, 0, 1, 1, 1, 1),
        calculateTuVi(0, 0, 6, 1, 1, 1),
        calculateTuVi(8, 0, 7, 2, 4, 1),
        calculateTuVi(2, 3, 12, 6, 4, 1)
    ];
    let returnedMatches = 0;
    try {
        for (const profile of profiles) {
            const response = await fetch(`${base}${profile == null ? '' : `?sourceProfile=${encodeURIComponent(profile)}`}`);
            assert.strictEqual(response.status, 200);
            const list = await response.json();
            assert.strictEqual(list.length, 63);
            assert.deepStrictEqual(list.map((item) => item.name), catalog.map((item) => item.name));
            assert.strictEqual(new Set(list.map((item) => item.catalogId)).size, 63);
            assertNoCatalogProse(list);
            for (const item of list) {
                assertPublicCombination(item);
                const resolved = resolveRuntime(formulaByName(item.name), profile);
                assert.strictEqual(item.structuralMatchAllowed, resolved.publicInterpretationAllowed);
                assert.strictEqual(item.publicInterpretationAllowed, resolved.publicInterpretationAllowed);
            }
            for (const chart of charts) {
                const input = { boxes: chart.boxes, menhIndex: chart.menh, menhChi: chart.boxes[chart.menh].chiName };
                const expected = matchCombinations(input, catalog, { profile });
                const matched = await fetch(`${base}/match`, {
                    method: 'POST', headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ ...input, sourceProfile: profile, includeNonPublic: true, useV2: false,
                        description: 'PRIVATE_PROSE_MARKER', evidence: { sourceRef: 'PRIVATE_PROSE_MARKER' } })
                });
                assert.strictEqual(matched.status, 200);
                const body = await matched.json();
                assert.strictEqual(body.count, body.combinations.length);
                assert.deepStrictEqual(body.combinations.map((item) => item.catalogId), expected.map((item) => item.catalogId));
                assert.deepStrictEqual(body.combinations.map(item => item.placements), expected.map(item => item.placements), 'public shaping preserves physical star placements');
                assertNoCatalogProse(body);
                returnedMatches += body.count;
                for (const item of body.combinations) {
                    assertPublicCombination(item);
                    assert.strictEqual(item.structuralMatchAllowed, true);
                    assert.strictEqual(resolveRuntime(formulaByName(item.name), profile).publicInterpretationAllowed, true);
                    assert.ok(!['DISABLED', 'INTERNAL_ONLY'].includes(item.engineeringState));
                }
            }
        }
        for (const type of new Set(catalog.map((item) => item.type))) {
            const response = await fetch(`${base}?type=${encodeURIComponent(type)}`);
            const list = await response.json();
            assert.deepStrictEqual(list.map((item) => item.name), catalog.filter((item) => item.type === type).map((item) => item.name));
            assertNoCatalogProse(list);
        }
        assert.ok(returnedMatches > 0, 'The response tests must exercise actual matches');
        // Synthetic structural witness: the internal Cự/Hỏa/Kình/Đà match exists,
        // but no client option may publish it through the real HTTP route.
        const chart = structuredClone(charts[0]);
        for (const box of Object.values(chart.boxes)) {
            box.majorStars = []; box.goodStars = []; box.badStars = [];
        }
        chart.boxes[chart.menh].majorStars = ['Cự Môn (V)'];
        chart.boxes[chart.menh].badStars = ['Hỏa Tinh', 'Kình Dương'];
        chart.boxes[((chart.menh + 5) % 12) + 1].badStars = ['Đà La'];
        const input = { boxes: chart.boxes, menhIndex: chart.menh };
        assert.ok(matchCombinations(input, catalog, { includeNonPublic: true }).some((item) => item.name === 'Cự Hỏa Kình Dương'));
        const denied = await fetch(`${base}/match`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...input, includeNonPublic: true, useV2: false, publicInterpretationAllowed: true }) });
        const deniedBody = await denied.json();
        assert.strictEqual(denied.status, 200);
        assert.ok(!deniedBody.combinations.some((item) => item.name === 'Cự Hỏa Kình Dương'));
        assertNoCatalogProse(deniedBody);
        console.log(`Public catalog: all 63 identities across ${profiles.length} default/explicit/unknown profiles; ${returnedMatches} safe matches`);
    } finally {
        await new Promise((resolve, reject) => server.close((err) => err ? reject(err) : resolve()));
    }
}

async function testOtherPublicConsumers() {
    const { createApp } = await import('../src/app.js');
    const server = await listen(createApp());
    try {
        for (const day of [2, 7]) {
            const birth = { day, month: 2, year: 1984, hour: 0, gender: 1 };
            for (const endpoint of ['charts/generate', 'interpretations/analyze', 'interpretations/ask']) {
                const response = await fetch(`http://127.0.0.1:${server.address().port}/api/${endpoint}`, {
                    method: 'POST', headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ ...birth, questionId: 'why_menh', topic: 'menh' })
                });
                assert.strictEqual(response.status, 200);
                const body = await response.json();
                assertNoCatalogProse(body);
                assert.ok(!JSON.stringify(body).includes('internalProse'));
                if (endpoint === 'interpretations/analyze') assert.ok(body.statements.every((statement) => statement.prose === null));
                if (endpoint === 'interpretations/ask') assert.strictEqual(body.prose, null);
            }
        }
        console.log('Actual chart/analyze/ask consumers withhold catalog and internal prose');
    } finally {
        await new Promise((resolve, reject) => server.close((err) => err ? reject(err) : resolve()));
    }
}

async function testMalformedMatchPayloadsReturnSafeEmpty200() {
    const app = express();
    app.use(express.json());
    app.use('/api/combinations', combinationRoutes);
    const server = await listen(app);
    try {
        const boxes = {};
        for (let i = 1; i <= 12; i++) boxes[i] = { majorStars: [], cungName: i === 1 ? 'MỆNH' : 'PHỤ MẪU', chiName: 'Tí' };
        const base = `http://127.0.0.1:${server.address().port}/api/combinations/match`;
        const payloads = [
            { menhIndex: 1, menhChi: { toString: null }, boxes },
            { menhIndex: 1, boxes: { ...boxes, 1: { ...boxes[1], cungName: { toString: null } } } },
            { menhIndex: 1, boxes: { ...boxes, 1: { ...boxes[1], chiName: { toString: null } } } },
            { menhIndex: 1, boxes: { ...boxes, 1: { ...boxes[1], majorStars: [{ name: 123 }] } } }
        ];
        for (const payload of payloads) {
            const res = await fetch(base, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            assert.strictEqual(res.status, 200);
            assert.deepStrictEqual(await res.json(), { count: 0, combinations: [] });
        }
        console.log('Malformed combination match payloads return 200 empty safely');
    } finally {
        await new Promise((resolve, reject) => server.close((err) => (err ? reject(err) : resolve())));
    }
}

await testRouteMatchesPureMatcher();
await testGetUsesJsonNotSqlite();
await testPublicProfiles();
await testOtherPublicConsumers();
await testMalformedMatchPayloadsReturnSafeEmpty200();
testTuHoaThroughChart();
console.log('API integration tests passed');
