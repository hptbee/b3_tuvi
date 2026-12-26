import assert from 'assert';
import fs from 'fs';
import os from 'os';
import path from 'path';
import express from 'express';
import { convertB3 } from '../src/calendar/b3Calendar.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { findStarOnChart } from '../src/engine/starNames.js';
import { matchCombinations } from '../src/engine/combinationMatch.js';
import combinationRoutes from '../src/routes/combinationRoutes.js';
import catalog from '../src/data/combinations.json' with { type: 'json' };
import tuHoaMap from '../src/data/tuHoaMap.json' with { type: 'json' };
import { FORMULAS, formulaByName, resolveRuntime } from '../src/data/formulaV1.mjs';

const FORBIDDEN_D7_IDS = new Set([
    'linh_xuong_da_vu',
    'ban_khong_chiet_xi',
    'tai_an_giao_tri',
    'hoa_cai_cu_phu_the',
    'luong_trung_thien_ma'
]);

function serverChartFor(birth) {
    const conversion = convertB3({ day: birth.day, month: birth.month, year: birth.year });
    assert.strictEqual(conversion.ok, true);
    assert.strictEqual(conversion.calendar.certainty, 'COMPUTED');
    const ld = conversion.lunar;
    return calculateTuVi(ld.canIndex, ld.chiIndex, ld.lunarDay, ld.lunarMonth, hourBranchIndex(birth.hour), birth.gender, ld.isLeapMonth);
}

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
    assert.strictEqual(item.structuralMatchAllowed, true);
    assert.strictEqual(item.publicInterpretationAllowed, true);
    assert.strictEqual(item.interpretationReleased, false);
    assert.strictEqual(item.expertVerified, false);
    assert.ok(!['DISABLED', 'INTERNAL_ONLY'].includes(item.engineeringState));
    assert.ok(!FORBIDDEN_D7_IDS.has(item.catalogId), `D-7 forbidden matcher exposed: ${item.catalogId}`);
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
        const birth = { day: 15, month: 6, year: 1990, hour: 8, gender: 1 };
        const chart = serverChartFor(birth);
        const chartInput = {
            boxes: chart.boxes,
            menhIndex: chart.menh,
            menhChi: chart.boxes[chart.menh].chiName
        };
        const response = await fetch(`http://127.0.0.1:${port}/api/combinations/match`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(birth)
        });
        const payload = await response.json();
        const pure = matchCombinations(chartInput, catalog);
        assert.strictEqual(response.status, 200);
        assert.strictEqual(payload.count, payload.combinations.length);
        assert.deepStrictEqual(payload.combinations.map((item) => item.name), pure.map((item) => item.name));
        assert.ok(payload.combinations.every((item) => item.verification_status !== 'disabled'));
        assert.ok(payload.combinations.every((item) => item.summary === 'Interpretation withheld. This result describes a structural match only.'));
        payload.combinations.forEach(assertPublicCombination);

        const profileBody = { ...birth, sourceProfile: 'modern-108s' };
        const profileResponse = await fetch(`http://127.0.0.1:${port}/api/combinations/match`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(profileBody)
        });
        const profilePayload = await profileResponse.json();
        const profilePure = matchCombinations(chartInput, catalog, { profile: 'modern-108s' });
        assert.deepStrictEqual(profilePayload.combinations.map((item) => item.name), profilePure.map((item) => item.name));
        profilePayload.combinations.forEach(assertPublicCombination);

        // Reject client boxes, spoof keys, unknown keys, hour 23, uncertain dates, invalid dates, arrays.
        const rejectedPayloads = [
            {},
            [],
            chartInput,
            { ...birth, boxes: chart.boxes },
            { ...birth, menhIndex: chart.menh },
            { ...birth, menhChi: 'Tí' },
            { ...birth, name: 'Private Name' },
            { ...birth, claims: ['x'] },
            { ...birth, includeNonPublic: true },
            { ...birth, preview: true },
            { ...birth, useV2: false },
            { ...birth, sourceProfile: 'unknown-profile' },
            { ...birth, sourceProfile: 123 },
            { ...birth, hour: 23 },
            { day: 7, month: 7, year: 1967, hour: 8, gender: 1 },
            { day: 1, month: 2, year: 2117, hour: 8, gender: 1 },
            { day: 31, month: 2, year: 1990, hour: 8, gender: 1 },
            JSON.parse('{"day":15,"month":6,"year":1990,"hour":8,"gender":1,"__proto__":{"polluted":true}}')
        ];
        for (const bad of rejectedPayloads) {
            const empty = await fetch(`http://127.0.0.1:${port}/api/combinations/match`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(bad)
            });
            assert.strictEqual(empty.status, 200);
            assert.deepStrictEqual(await empty.json(), { count: 0, combinations: [] });
        }
        assert.strictEqual(({}).polluted, undefined);
        console.log('POST /match server-cast equals pure matcher and rejects forged inputs passed');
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
    const expectedPublic = catalog.filter((item) => resolveRuntime(formulaByName(item.name)).publicInterpretationAllowed === true);
    try {
        const response = await fetch(`http://127.0.0.1:${port}/api/combinations`);
        const payload = await response.json();
        assert.strictEqual(response.status, 200);
        assert.strictEqual(payload.length, expectedPublic.length);
        assert.strictEqual(payload.length, 48);
        assert.ok(payload.every((item) => item.name !== 'Cách Chỉ Có Trong SQLite'));
        assert.deepStrictEqual(payload.map((item) => item.name), expectedPublic.map((item) => item.name));
        for (const item of payload) {
            assertPublicCombination(item);
            assert.strictEqual(item.description, 'Formation identity; catalog interpretation is withheld.');
            assert.strictEqual(item.interpretationReleased, false);
            assert.ok(!Object.hasOwn(item, 'logic_conditions'));
            assert.ok(!Object.hasOwn(item, 'interpretations'));
        }
        for (const badId of FORBIDDEN_D7_IDS) {
            assert.ok(!payload.some((item) => item.catalogId === badId), `GET exposed ${badId}`);
        }
        console.log('GET /combinations follows JSON catalog and filters to public structural matches passed');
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
    const knownProfiles = [...new Set(FORMULAS.flatMap((entry) => entry.variants.map((variant) => variant.profile)))];
    const profiles = [undefined, ...knownProfiles];
    const births = [
        { day: 15, month: 6, year: 1990, hour: 8, gender: 1 },
        { day: 13, month: 5, year: 1984, hour: 12, gender: 1 },
        { day: 7, month: 2, year: 1970, hour: 20, gender: 1 },
        { day: 19, month: 10, year: 1971, hour: 2, gender: -1 }
    ];
    let returnedMatches = 0;
    try {
        for (const profile of profiles) {
            const response = await fetch(`${base}${profile == null ? '' : `?sourceProfile=${encodeURIComponent(profile)}`}`);
            assert.strictEqual(response.status, 200);
            const list = await response.json();
            const expectedList = catalog.filter((item) => resolveRuntime(formulaByName(item.name), profile).publicInterpretationAllowed === true);
            assert.strictEqual(list.length, expectedList.length);
            assert.deepStrictEqual(list.map((item) => item.name), expectedList.map((item) => item.name));
            assertNoCatalogProse(list);
            for (const item of list) {
                assertPublicCombination(item);
                const resolved = resolveRuntime(formulaByName(item.name), profile);
                assert.strictEqual(item.structuralMatchAllowed, true);
                assert.strictEqual(resolved.publicInterpretationAllowed, true);
            }
            for (const birth of births) {
                const chart = serverChartFor(birth);
                const input = { boxes: chart.boxes, menhIndex: chart.menh, menhChi: chart.boxes[chart.menh].chiName };
                const expected = matchCombinations(input, catalog, { profile });
                const bodyToSend = profile == null ? birth : { ...birth, sourceProfile: profile };
                const matched = await fetch(`${base}/match`, {
                    method: 'POST', headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(bodyToSend)
                });
                assert.strictEqual(matched.status, 200);
                const body = await matched.json();
                assert.strictEqual(body.count, body.combinations.length);
                assert.deepStrictEqual(body.combinations.map((item) => item.catalogId), expected.map((item) => item.catalogId));
                assert.deepStrictEqual(body.combinations.map((item) => item.placements), expected.map((item) => item.placements), 'public shaping preserves physical star placements');
                assertNoCatalogProse(body);
                returnedMatches += body.count;
                body.combinations.forEach(assertPublicCombination);

                const spoofed = await fetch(`${base}/match`, {
                    method: 'POST', headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ ...bodyToSend, includeNonPublic: true, useV2: false,
                        description: 'PRIVATE_PROSE_MARKER', evidence: { sourceRef: 'PRIVATE_PROSE_MARKER' } })
                });
                assert.strictEqual(spoofed.status, 200);
                assert.deepStrictEqual(await spoofed.json(), { count: 0, combinations: [] });
            }
        }
        // Unknown profile and unknown type return [].
        const unknownProfile = await fetch(`${base}?sourceProfile=PRIVATE_PROSE_MARKER`);
        assert.strictEqual(unknownProfile.status, 200);
        assert.deepStrictEqual(await unknownProfile.json(), []);
        const unknownType = await fetch(`${base}?type=PRIVATE_PROSE_MARKER`);
        assert.strictEqual(unknownType.status, 200);
        assert.deepStrictEqual(await unknownType.json(), []);
        for (const type of new Set(catalog.map((item) => item.type))) {
            const response = await fetch(`${base}?type=${encodeURIComponent(type)}`);
            const list = await response.json();
            const expectedTyped = catalog.filter((item) => item.type === type && resolveRuntime(formulaByName(item.name)).publicInterpretationAllowed === true);
            assert.deepStrictEqual(list.map((item) => item.name), expectedTyped.map((item) => item.name));
            list.forEach(assertPublicCombination);
            assertNoCatalogProse(list);
        }
        assert.ok(returnedMatches > 0, 'The response tests must exercise actual matches');
        console.log(`Public catalog: filtered strictly to structuralMatchAllowed across ${profiles.length} default/explicit profiles; ${returnedMatches} safe matches`);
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
            { day: { toString: null }, month: 6, year: 1990, hour: 8, gender: 1 },
            { day: 15, month: 6, year: 1990, hour: 23, gender: 1 },
            { day: 7, month: 7, year: 1967, hour: 8, gender: 1 },
            { day: 1, month: 2, year: 2117, hour: 8, gender: 1 },
            { day: 15.5, month: 6, year: 1990, hour: 8, gender: 1 },
            { day: 15, month: 6, year: 1990, hour: 8, gender: 0 },
            { day: 15, month: 6, year: 1959, hour: 8, gender: 1 },
            { day: 15, month: 6, year: 1990, hour: 8, gender: 1, sourceProfile: null },
            [15, 6, 1990, 8, 1]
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
