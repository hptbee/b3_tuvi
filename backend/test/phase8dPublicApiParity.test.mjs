// Wave 8D (P8D-04 & P8D-05) Multi-Route Public HTTP Parity & VCD Menh Consistency Suite:
// Verifies real HTTP parity across:
//   - POST /api/released-interpretations/v3 (b3.v3-public-interpretations/2)
//   - POST /api/released-interpretations/v3/chart (b3.v3-public-chart-readings/2)
//   - POST /api/v3/structural-synthesis (b3.public.structural-synthesis/1)
// across normal, VCD Menh flanking, multi-formation, calendar-uncertain, and negative leak-control charts.
// Engineering regression & parity fixture; not an expert-verified golden or release authorization.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createApp } from '../src/app.js';
import {
    FORBIDDEN_PUBLIC_LEAK_KEYS,
    FORBIDDEN_PUBLIC_LEAK_SCHEMA_PATTERNS,
    MAX_RESPONSE_BYTES,
    MAX_TEMPORAL_SURFACE_BYTES,
    PUBLIC_STRUCTURAL_SYNTHESIS_SCHEMA,
    validatePublicStructuralResponse,
} from '../src/routes/structuralSynthesisRoutes.js';
import { buildReleasedChartSynthesis } from '../src/interpretation/releasedSynthesis.js';
import { unitIdOf } from '../src/knowledge/v3Release/v3Content.js';

const ARTIFACT = JSON.parse(
    fs.readFileSync(new URL('../src/knowledge/v3Release/v3-release.v1.json', import.meta.url), 'utf8'),
);
const WITHHELD_CANDIDATES = ARTIFACT.candidates.filter((c) => c.publication !== 'released');
const WITHHELD_UNIT_IDS = WITHHELD_CANDIDATES.map((c) => {
    try { return unitIdOf(c.candidateId); } catch { return null; }
}).filter(Boolean);
assert.ok(WITHHELD_CANDIDATES.length > 0, 'expected withheld candidates in v3-release.v1.json for negative control');

const HAN_RX = /\p{Script=Han}/u;
const FORBIDDEN_V3_KEYS = new Set([
    'candidateId',
    'contentDigest',
    'unitId',
    'servedUnder',
    'aiVerification',
    'reviewer',
    'sourceLocator',
    'bindingId',
    'recordId',
    'internalProse',
    'generalTuHoaLibrary',
    ...FORBIDDEN_PUBLIC_LEAK_KEYS,
]);

const CHARTS = Object.freeze({
    normal: { day: 15, month: 6, year: 1990, hour: 8, gender: 1 },
    vcdMenhFlanking: { day: 5, month: 3, year: 1970, hour: 0, gender: 1 },
    multiFormation: { day: 12, month: 5, year: 1970, hour: 16, gender: 1 },
    uncertainMonthBoundary: { day: 7, month: 7, year: 1967, hour: 8, gender: 1 },
    uncertainYearBoundary: { day: 1, month: 2, year: 2117, hour: 8, gender: 1 },
});
const VIEW_2026 = Object.freeze({ year: 2026, month: 6, day: 15 });

const realLog = console.log;
const realError = console.error;
console.log = () => {};
console.error = () => {};

const listen = (app) => new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
});
const closeServer = (srv) => new Promise((resolve) => srv.close(resolve));
const server = await listen(createApp({ publicRateLimit: { limit: 100000, windowMs: 60000 } }));
const base = `http://127.0.0.1:${server.address().port}`;
test.after(async () => {
    await closeServer(server);
    console.log = realLog;
    console.error = realError;
});

async function post(route, body) {
    const res = await fetch(base + route, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    });
    const text = await res.text();
    let json = null;
    try { json = JSON.parse(text); } catch { /* asserted by caller */ }
    return { status: res.status, headers: res.headers, text, json };
}

function walkObject(value, visit, currentPath = '$') {
    if (Array.isArray(value)) {
        value.forEach((item, idx) => walkObject(item, visit, `${currentPath}[${idx}]`));
        return;
    }
    if (value && typeof value === 'object') {
        for (const [k, v] of Object.entries(value)) {
            visit(k, v, `${currentPath}.${k}`);
            walkObject(v, visit, `${currentPath}.${k}`);
        }
    }
}

function assertCleanV3Payload(payload, rawText, label) {
    assert.ok(!HAN_RX.test(rawText), `${label}: unexpected Han characters`);
    for (const rx of FORBIDDEN_PUBLIC_LEAK_SCHEMA_PATTERNS) {
        assert.ok(!rx.test(rawText), `${label}: forbidden schema pattern ${rx}`);
    }
    walkObject(payload, (key, val, p) => {
        assert.ok(!FORBIDDEN_V3_KEYS.has(key), `${label}: forbidden key ${p}`);
        if (typeof val === 'string') {
            assert.ok(!/(^|[\s"'(])(docs|backend|frontend)\//i.test(val), `${label}: repo path leak at ${p}`);
        }
    });
    for (const c of WITHHELD_CANDIDATES) {
        assert.ok(!rawText.includes(c.candidateId), `${label}: withheld candidateId ${c.candidateId} leaked`);
    }
    for (const uid of WITHHELD_UNIT_IDS) {
        assert.ok(!rawText.includes(uid), `${label}: withheld unitId ${uid} leaked`);
    }
}

function assertNoWithheldInStructural(rawText, label) {
    for (const c of WITHHELD_CANDIDATES) {
        assert.ok(!rawText.includes(c.candidateId), `${label}: withheld candidateId ${c.candidateId} leaked`);
    }
    for (const uid of WITHHELD_UNIT_IDS) {
        assert.ok(!rawText.includes(uid), `${label}: withheld unitId ${uid} leaked`);
    }
    assert.ok(!rawText.includes('tai_loc_giap_ma'), `${label}: withheld tai_loc_giap_ma leaked`);
}

test('P8D-05: normal chart achieves HTTP parity across selection /2, chart /2, and structural-synthesis /1', async () => {
    const birth = CHARTS.normal;
    const chartRes = await post('/api/released-interpretations/v3/chart', { input: birth });
    assert.equal(chartRes.status, 200);
    assert.equal(chartRes.headers.get('cache-control'), 'no-store');
    assert.equal(chartRes.json.schema, 'b3.v3-public-chart-readings/2');
    assert.equal(chartRes.json.availability, 'released');
    assert.deepEqual(chartRes.json.formations, { availability: 'withheld', interpretation: null, method: 'NONE' });
    assert.deepEqual(chartRes.json.synthesis, { availability: 'withheld', interpretation: null, method: 'NONE' });
    assertCleanV3Payload(chartRes.json, chartRes.text, 'normal chart /2');

    const chartReadings = chartRes.json.palaces.flatMap((p) => p.readings);
    assert.ok(chartReadings.length > 0, 'normal chart must serve at least one reading');
    for (const entry of chartReadings) {
        const selRes = await post('/api/released-interpretations/v3', {
            input: birth,
            selection: entry.selection,
        });
        assert.equal(selRes.status, 200);
        assertCleanV3Payload(selRes.json, selRes.text, `normal selection ${entry.selection.starId}@${entry.selection.palaceId}`);
        assert.deepEqual(selRes.json, entry, `chart /2 vs selection /2 parity for ${entry.selection.starId}@${entry.selection.palaceId}`);
    }

    const synRes = await post('/api/v3/structural-synthesis', { birth, view: { ...VIEW_2026, nominalAge: 37 } });
    assert.equal(synRes.status, 200);
    assert.equal(synRes.headers.get('cache-control'), 'no-store');
    assert.equal(synRes.json.schema, PUBLIC_STRUCTURAL_SYNTHESIS_SCHEMA);
    assert.equal(synRes.json.ok, true);
    assert.equal(synRes.json.held, false);
    assert.equal(synRes.json.availability, 'evaluated');
    assert.equal(synRes.json.publication, 'WITHHELD');
    assert.equal(synRes.json.scoring, 'NONE');
    assert.equal(synRes.json.netting, false);
    assert.equal(synRes.json.winner, null);
    assert.equal(synRes.json.d4Summary.availability, 'released');
    assert.equal(synRes.json.d4Summary.templateReviewPassed, true);
    assert.equal(synRes.json.d5Menh.borrowedStarsMutateOccupancy, false);
    assert.equal(synRes.json.d7Temporal.dv5Parallel.dv1Candidate.decadeStem, null);
    assert.equal(synRes.json.d7Temporal.dv5Parallel.dv4Candidate.decadeStem, null);
    assert.ok(Buffer.byteLength(synRes.text, 'utf8') <= MAX_RESPONSE_BYTES);
    assert.ok(Buffer.byteLength(JSON.stringify(synRes.json.d7Temporal), 'utf8') <= MAX_TEMPORAL_SURFACE_BYTES);
    assert.equal(validatePublicStructuralResponse(synRes.json).ok, true);
    assertNoWithheldInStructural(synRes.text, 'normal structural-synthesis /1');
});

test('P8D-04 & P8D-05: VCD Menh flanking formation parity across selection /2, chart /2, and structural-synthesis /1 without occupancy mutation', async () => {
    const birth = CHARTS.vcdMenhFlanking;
    const genRes = await post('/api/charts/generate', birth);
    assert.equal(genRes.status, 200);
    const menhPalace = genRes.json.normalizedChart.palaces.find((p) => p.functionId === 'menh');
    assert.ok(menhPalace, 'menh palace exists');
    assert.equal(menhPalace.stars.some((s) => s.category === 'chinh_tinh'), false, 'witness must have VCD menh');
    assert.equal(menhPalace.stars.some((s) => s.starId === 'hoa_tinh'), false, 'hoa_tinh must flank menh, not occupy it');

    // 1. selection /2 serves hoa-linh-giap-menh on VCD menh anchor hoa_tinh
    const selRes = await post('/api/released-interpretations/v3', {
        input: birth,
        selection: { starId: 'hoa_tinh', palaceId: 'menh' },
    });
    assert.equal(selRes.status, 200);
    assert.equal(selRes.json.availability, 'released');
    assert.ok(
        selRes.json.interpretations.some((it) => it.regime === 'formation_peer' && it.formationId === 'hoa-linh-giap-menh'),
        'selection /2 must serve hoa-linh-giap-menh',
    );
    assert.ok(
        selRes.json.interpretations.every((it) => it.regime === 'formation_peer'),
        'absent anchor star on VCD menh must serve formation_peer only',
    );
    assertCleanV3Payload(selRes.json, selRes.text, 'vcd selection /2');

    // Negative controls: non-flanking absent stars on VCD menh must return no_applicable
    for (const absentStarId of ['tu_vi', 'loc_ton']) {
        const negRes = await post('/api/released-interpretations/v3', {
            input: birth,
            selection: { starId: absentStarId, palaceId: 'menh' },
        });
        assert.equal(negRes.status, 200);
        assert.equal(negRes.json.availability, 'no_applicable', `absent non-flanking star ${absentStarId} must fail closed`);
        assert.deepEqual(negRes.json.interpretations, []);
    }

    // 2. chart /2 returns the exact same VCD menh flanking reading
    const chartRes = await post('/api/released-interpretations/v3/chart', { input: birth });
    assert.equal(chartRes.status, 200);
    assert.equal(chartRes.json.availability, 'released');
    const menhChartEntry = chartRes.json.palaces.find((p) => p.palaceId === 'menh');
    const hoaChartReading = menhChartEntry.readings.find((r) => r.selection.starId === 'hoa_tinh');
    assert.ok(hoaChartReading, 'chart /2 must include hoa_tinh flanking reading on VCD menh');
    assert.deepEqual(hoaChartReading, selRes.json, 'chart /2 vs selection /2 VCD menh flanking parity');
    assertCleanV3Payload(chartRes.json, chartRes.text, 'vcd chart /2');

    // 3. structural-synthesis /1 includes P3:formation:hoa_linh_giap_menh:1 in D4 traceable summary while keeping D5 geometry-only
    const synRes = await post('/api/v3/structural-synthesis', { birth, view: VIEW_2026 });
    assert.equal(synRes.status, 200);
    assert.equal(synRes.json.ok, true);
    assert.equal(synRes.json.held, false);
    assert.equal(synRes.json.availability, 'evaluated');
    assert.equal(synRes.json.d4Summary.availability, 'released');
    assert.ok(
        synRes.json.d4Summary.summary.referencedUnitIds.includes('P3:formation:hoa_linh_giap_menh:1'),
        'structural-synthesis /1 must include VCD menh flanking unit P3:formation:hoa_linh_giap_menh:1',
    );
    assert.equal(synRes.json.d5Menh.isVcd, true);
    assert.equal(synRes.json.d5Menh.occupies.some((s) => s.category === 'chinh_tinh'), false);
    assert.equal(synRes.json.d5Menh.occupies.some((s) => s.starId === 'hoa_tinh'), false);
    assert.equal(synRes.json.d5Menh.occupies.every((s) => s.borrowed === false), true);
    assert.deepEqual(synRes.json.d5Menh.borrowedStarIds, []);
    assert.deepEqual(synRes.json.d5Menh.borrowedUnitIds, []);
    assert.equal(synRes.json.d5Menh.borrowedStarsMutateOccupancy, false);
    assert.equal(synRes.json.d5Menh.brightnessAtEmptyBranch, 'NOT_EVALUATED');
    assert.equal(validatePublicStructuralResponse(synRes.json).ok, true);
    assertNoWithheldInStructural(synRes.text, 'vcd structural-synthesis /1');
});

test('P8D-04 defense-in-depth: evaluatePalace ignores non-formation, wrong-palace, and unformed-anchor items for absent VCD menh flanking stars', () => {
    const birth = CHARTS.vcdMenhFlanking;
    const syntheticRuntime = {
        activeDecisionIds: () => [],
        authorizedSelections: () => [{ starId: 'hoa_tinh', palaceId: 'menh' }, { starId: 'ta_phu', palaceId: 'menh' }],
        authorizedFormationSelections: () => [{ starId: 'hoa_tinh', palaceId: 'menh' }],
        authorizedVcdFlankingMenhStars: () => ['hoa_tinh', 'ta_phu'],
        interpretIdentified: (_input, selection) => ({
            response: {
                schema: 'b3.v3-public-interpretations/2',
                availability: 'released',
                selection,
                interpretations: [
                    {
                        starId: selection.starId,
                        palace: 'menh',
                        cohostStarIds: [],
                        polarity: 'unfavourable',
                        paragraphs: ['SYN_NON_FORMATION_MUST_BE_DROPPED'],
                        conditionVi: 'SYN test',
                        applicability: 'APPLIES',
                        regime: 'explicit_rule',
                    },
                    {
                        starId: selection.starId,
                        palace: 'thien_di',
                        cohostStarIds: ['linh_tinh'],
                        polarity: 'unfavourable',
                        paragraphs: ['SYN_WRONG_PALACE_MUST_BE_DROPPED'],
                        conditionVi: 'SYN test',
                        applicability: 'APPLIES',
                        regime: 'formation_peer',
                        formationId: 'hoa-linh-giap-menh',
                    },
                    {
                        starId: selection.starId,
                        palace: 'menh',
                        cohostStarIds: ['linh_tinh'],
                        polarity: 'unfavourable',
                        paragraphs: ['SYN_FORMATION_PEER_ALLOWED'],
                        conditionVi: 'SYN test',
                        applicability: 'APPLIES',
                        regime: 'formation_peer',
                        formationId: 'hoa-linh-giap-menh',
                    },
                ],
                undetermined: false,
            },
            served: [
                { unitId: 'P2:hoa_tinh:menh:forged', candidateId: 'forged-1', contentDigest: 'a'.repeat(64), servedUnder: null },
                { unitId: 'P3:formation:wrong_palace:1', candidateId: 'forged-2', contentDigest: 'c'.repeat(64), servedUnder: null },
                { unitId: `P3:formation:${selection.starId}_peer:1`, candidateId: `peer-${selection.starId}`, contentDigest: 'b'.repeat(64), servedUnder: null },
            ],
            undetermined: [],
            traceStatus: 'COMPLETE',
        }),
    };
    const syn = buildReleasedChartSynthesis(birth, { v3Runtime: syntheticRuntime });
    assert.equal(syn.ok, true);
    const menh = syn.palaces.find((p) => p.functionId === 'menh');
    const unitIds = menh.evidence.map((e) => e.unitId);
    assert.deepEqual(unitIds, ['P3:formation:hoa_tinh_peer:1']);
    assert.equal(menh.structure.stars.some((s) => s.starId === 'hoa_tinh'), false, 'must never mutate palace.structure.stars');
});

test('P8D-05: multi-formation chart maintains non-netting parity across all 3 public routes', async () => {
    const birth = CHARTS.multiFormation;
    const chartRes = await post('/api/released-interpretations/v3/chart', { input: birth });
    assert.equal(chartRes.status, 200);
    assert.equal(chartRes.json.availability, 'released');
    assert.deepEqual(chartRes.json.formations, { availability: 'withheld', interpretation: null, method: 'NONE' });
    assert.deepEqual(chartRes.json.synthesis, { availability: 'withheld', interpretation: null, method: 'NONE' });
    assertCleanV3Payload(chartRes.json, chartRes.text, 'multi-formation chart /2');

    const formationIds = new Set();
    for (const palace of chartRes.json.palaces) {
        for (const reading of palace.readings) {
            const hasFormation = (reading.interpretations ?? []).some((it) => it.regime === 'formation_peer');
            if (!hasFormation) continue;
            for (const it of reading.interpretations) {
                if (it.regime === 'formation_peer') {
                    formationIds.add(it.formationId);
                    assert.deepEqual(it.peerPolicy, {
                        precedence: 'NONE',
                        netting: false,
                        suppression: false,
                        polarityRead: false,
                    });
                }
            }
            const selRes = await post('/api/released-interpretations/v3', {
                input: birth,
                selection: reading.selection,
            });
            assert.equal(selRes.status, 200);
            assertCleanV3Payload(selRes.json, selRes.text, `multi-formation selection ${reading.selection.starId}@${reading.selection.palaceId}`);
            assert.deepEqual(selRes.json, reading, `multi-formation parity for ${reading.selection.starId}@${reading.selection.palaceId}`);
        }
    }
    assert.ok(formationIds.size >= 2, `expected >= 2 simultaneous formations, got ${[...formationIds].join(', ')}`);

    const synRes = await post('/api/v3/structural-synthesis', { birth, view: VIEW_2026 });
    assert.equal(synRes.status, 200);
    assert.equal(synRes.json.held, false);
    assert.equal(synRes.json.availability, 'evaluated');
    assert.equal(synRes.json.d4Summary.availability, 'released');
    assert.equal(synRes.json.scoring, 'NONE');
    assert.equal(synRes.json.netting, false);
    assert.equal(synRes.json.winner, null);
    assert.equal(validatePublicStructuralResponse(synRes.json).ok, true);
    assertNoWithheldInStructural(synRes.text, 'multi-formation structural-synthesis /1');
});

test('P8D-05: calendar-uncertain charts fail closed across selection /2, chart /2, and structural-synthesis /1', async () => {
    for (const [label, birth, view] of [
        ['1967-07-07 month boundary', CHARTS.uncertainMonthBoundary, VIEW_2026],
        ['2117-02-01 lunar-year boundary', CHARTS.uncertainYearBoundary, { year: 2120, month: 6, day: 15 }],
    ]) {
        const selRes = await post('/api/released-interpretations/v3', {
            input: birth,
            selection: { starId: 'tu_vi', palaceId: 'menh' },
        });
        assert.equal(selRes.status, 200, `${label}: selection /2 HTTP 200`);
        assert.equal(selRes.json.availability, 'not_evaluable', `${label}: selection /2 must fail closed`);
        assert.deepEqual(selRes.json.interpretations, [], `${label}: selection /2 empty interpretations`);
        assertCleanV3Payload(selRes.json, selRes.text, `${label} selection /2`);

        const chartRes = await post('/api/released-interpretations/v3/chart', { input: birth });
        assert.equal(chartRes.status, 200, `${label}: chart /2 HTTP 200`);
        assert.equal(chartRes.json.availability, 'not_evaluable', `${label}: chart /2 must fail closed`);
        assert.equal(chartRes.json.palaces.every((p) => p.readings.length === 0 && p.supportingSummary.releasedCount === 0), true, `${label}: chart /2 empty palaces`);
        assertCleanV3Payload(chartRes.json, chartRes.text, `${label} chart /2`);

        const synRes = await post('/api/v3/structural-synthesis', { birth, view });
        assert.equal(synRes.status, 200, `${label}: structural-synthesis /1 HTTP 200`);
        assert.equal(synRes.json.held, true, `${label}: structural-synthesis /1 held`);
        assert.equal(synRes.json.availability, 'not_evaluable', `${label}: structural-synthesis /1 not_evaluable`);
        assert.ok(synRes.json.holdReasons.length > 0, `${label}: holdReasons populated`);
        assert.equal(synRes.json.d4Summary.availability, 'withheld', `${label}: d4Summary withheld`);
        assert.equal(synRes.json.d5Menh.held, true, `${label}: d5Menh held`);
        assert.equal(synRes.json.d7Temporal.held, true, `${label}: d7Temporal held`);
        assert.equal(validatePublicStructuralResponse(synRes.json).ok, true, `${label}: guard ok`);
        assertNoWithheldInStructural(synRes.text, `${label} structural-synthesis /1`);
    }
});
