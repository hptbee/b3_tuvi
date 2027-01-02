// Wave 7.4 Anti 1 end-to-end runtime reliability verification on real server-cast charts:
// - Mệnh/Thân mapping (12 function palaces, Thân as overlay)
// - Tam Phương Tứ Chính (+4/+8 tamHop, +6 xungChieu) geometry consistency
// - Zero duplicate cells/items, full source attribution, zero private/internal/withheld leaks
// - Three-valued predicates & calendar certainty bounds (released / no_applicable / not_evaluable)
// - CSI-D-056 remediation intact on P2:thai_duong:quan_loc:1
// - Explicit verification that the 3 historically unresolved RELEASED units remain fail-closed at unit level, including independently released siblings
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createApp } from '../src/app.js';
import { convertB3 } from '../src/calendar/b3Calendar.js';
import { PALACE_FUNCTION_ORDER } from '../src/engine/palaceCatalog.js';
import { branchIndexRelations } from '../src/engine/palaceRelation.js';
import { wrapIndex } from '../src/engine/starNames.js';
import { PROVENANCE_NOTE_VI } from '../src/knowledge/stars/starContent.js';
import { releasedChartReadings } from '../src/knowledge/v3Release/v3ChartReadings.js';
import { tokenOf } from '../src/knowledge/v3Release/v3Content.js';
import { V3_COMMITTED_RELEASED_DIGESTS } from './fixtures/v3CommittedRelease.mjs';
import { createPublishedP2Executor } from '../src/knowledge/v3Release/v3Execution.js';
import { defaultV3Release, loadPublishedDomainAuthority } from '../src/knowledge/v3Release/v3Runtime.js';
import { readV3Inputs } from '../scripts/buildV3Release.mjs';
import { normalizedChartOf } from '../src/routes/contextualRoutes.js';
import { normalizeChartReadings } from '../../frontend/src/tuvi/chartReadings.js';
import { normalizeV3PublicInterpretations } from '../../frontend/src/tuvi/v3PublicInterpretations.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const artifact = JSON.parse(fs.readFileSync(new URL('../src/knowledge/v3Release/v3-release.v1.json', import.meta.url), 'utf8'));
const releasedCandidates = artifact.candidates.filter((c) => c.publication === 'released');
const packetRecords = JSON.parse(readV3Inputs().packet).records;

const SENTINEL = 'PRIVATE_BIRTH_SENTINEL';
const allDigests = artifact.candidates.map((c) => c.contentDigest).filter(Boolean);
const withheldNeedles = (() => {
    const withheldIds = new Set(
        artifact.candidates.filter((c) => c.publication !== 'released').map((c) => c.candidateId),
    );
    const releasedTextBlob = releasedCandidates.map((c) => JSON.stringify(c.publicContent)).join('\n');
    return packetRecords
        .filter((r) => withheldIds.has(r.starId))
        .flatMap((r) => [...(r.publicContent?.paragraphs || [])])
        .filter((s) => typeof s === 'string' && s.length > 40 && !releasedTextBlob.includes(s));
})();

const PRIVATE_LEAK_RE = new RegExp(
    `${SENTINEL}|unitId|contentDigest|sourceRevision|reviewedDigest|aiVerification|reviewer|P[1-7]:|P2M3:|\\bM3:|v3u-|CSI-(?:v\\d+|D)-|CLM-[A-Za-z0-9_.-]+|DE-P\\d+-\\d+|B3-[A-Z]+-v\\d+-\\d+|MDC-[A-Z0-9-]+\\/\\d+|docs\\/|backend\\/`,
    'u',
);

function assertNoPrivateLeaks(text, label) {
    assert.doesNotMatch(text, PRIVATE_LEAK_RE, `${label}: private/internal identifier leak`);
    for (const digest of allDigests) {
        assert.ok(!text.includes(digest), `${label}: contentDigest leak`);
    }
    for (const needle of withheldNeedles) {
        assert.ok(!text.includes(needle), `${label}: withheld unit prose leak`);
    }
}

async function startHost(t) {
    const server = createApp({ v3Release: defaultV3Release, publicRateLimit: { limit: 1000 } }).listen(0, '127.0.0.1');
    await new Promise((resolve) => server.once('listening', resolve));
    t.after(() => new Promise((resolve) => server.close(resolve)));
    const base = `http://127.0.0.1:${server.address().port}/api`;
    const postJson = async (route, payload) => {
        const res = await fetch(`${base}${route}`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(payload),
        });
        assert.equal(res.status, 200, `${route} HTTP status`);
        assert.equal(res.headers.get('cache-control'), 'no-store', `${route} cache-control`);
        const text = await res.text();
        return { text, body: JSON.parse(text) };
    };
    return { postJson };
}

const SAMPLE_CASTS = Object.freeze([
    { label: 'Thân separate from Mệnh (1985-04-15 h6 male)', input: { day: 15, month: 4, year: 1985, hour: 6, gender: 1 } },
    { label: 'Thái Âm Mệnh match (1986-05-15 h12 female)', input: { day: 15, month: 5, year: 1986, hour: 12, gender: -1 } },
    { label: 'Thân co-located with Mệnh at hour 0 (1979-04-10 h0 male)', input: { day: 10, month: 4, year: 1979, hour: 0, gender: 1 } },
    { label: 'CSI-D-056 Quan Lộc positive (1960-01-19 h8 male)', input: { day: 19, month: 1, year: 1960, hour: 8, gender: 1 } },
]);

const UNCERTAIN_INPUT = Object.freeze({ day: 20, month: 7, year: 1967, hour: 12, gender: 1 });

test('Mệnh/Thân mapping (12 function palaces, Thân overlay) and Tam Phương Tứ Chính (+4/+8, +6) geometry across real server-cast HTTP routes', async (t) => {
    const { postJson } = await startHost(t);
    for (const { label, input } of SAMPLE_CASTS) {
        const chartRes = await postJson('/charts/generate', { ...input, name: SENTINEL });
        const nc = chartRes.body.normalizedChart;
        assert.ok(nc && nc.ok, `${label}: normalizedChart ok`);
        assert.equal(nc.palaces.length, 12, `${label}: 12 palaces`);
        assert.deepEqual(
            nc.palaces.map((p) => p.branchId),
            [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
            `${label}: branches 1..12`,
        );
        const fnSet = new Set(nc.palaces.map((p) => p.functionId));
        assert.equal(fnSet.size, 12, `${label}: 12 distinct function palaces`);
        for (const fn of PALACE_FUNCTION_ORDER) {
            assert.ok(fnSet.has(fn), `${label}: has function palace ${fn}`);
        }
        assert.ok(!fnSet.has('than'), `${label}: than is not a 13th function palace`);
        const menhPalaces = nc.palaces.filter((p) => p.isMenh);
        const thanPalaces = nc.palaces.filter((p) => p.isThan);
        assert.equal(menhPalaces.length, 1, `${label}: exactly 1 Mệnh palace`);
        assert.equal(thanPalaces.length, 1, `${label}: exactly 1 Thân palace`);
        assert.equal(menhPalaces[0].functionId, 'menh', `${label}: Mệnh palace functionId`);
        assert.equal(menhPalaces[0].id, nc.menhPalaceId, `${label}: menhPalaceId match`);
        assert.equal(thanPalaces[0].id, nc.thanPalaceId, `${label}: thanPalaceId match`);

        const analyzeRes = await postJson('/interpretations/analyze', { ...input, name: SENTINEL });
        assertNoPrivateLeaks(analyzeRes.text, `analyze ${label}`);
        const analysis = analyzeRes.body;
        assert.equal(analysis.ok, true, label);
        assert.equal(analysis.palaceCount, 12, `${label}: palaceCount === 12`);
        assert.deepEqual(analysis.palaceFunctions, [...PALACE_FUNCTION_ORDER], `${label}: 12 palaceFunctions`);
        assert.equal(analysis.statements.length, 13, `${label}: 12 function palaces + 1 thanOverlay statement`);
        const baseStmts = analysis.statements.filter((s) => !s.thanOverlay);
        const thanStmts = analysis.statements.filter((s) => s.thanOverlay);
        assert.equal(baseStmts.length, 12, `${label}: 12 base palace statements`);
        assert.equal(thanStmts.length, 1, `${label}: 1 thanOverlay statement`);
        assert.deepEqual(
            baseStmts.map((s) => s.functionId),
            [...PALACE_FUNCTION_ORDER],
            `${label}: statement function order`,
        );
        const thanStmt = thanStmts[0];
        assert.equal(thanStmt.topic, 'than', `${label}: thanOverlay topic`);
        assert.equal(thanStmt.palaceId, nc.thanPalaceId, `${label}: thanOverlay branch palaceId`);
        assert.equal(thanStmt.functionId, thanPalaces[0].functionId, `${label}: thanOverlay underlying functionId`);
        assert.deepEqual(
            thanStmt.limitations,
            ['public_interpretation_withheld'],
            `${label}: publicAnalysis preserves withheld limitation`,
        );

        // Tam Phương Tứ Chính (+4/+8 tamHop, +6 xungChieu) geometry consistency on every statement
        for (const stmt of analysis.statements) {
            const b = Number(stmt.palaceId);
            assert.ok(Number.isInteger(b) && b >= 1 && b <= 12, `${label} ${stmt.statementId}: valid branchId`);
            const expectedTamHop = [wrapIndex(b + 4), wrapIndex(b - 4)];
            const expectedXung = wrapIndex(b + 6);
            assert.deepEqual(stmt.relations.tamHop, expectedTamHop, `${label} ${stmt.statementId}: tamHop +4/+8`);
            assert.equal(stmt.relations.xungChieu, expectedXung, `${label} ${stmt.statementId}: xungChieu +6`);
            assert.deepEqual(
                stmt.relations.tamPhuongTuChinh,
                [b, ...expectedTamHop, expectedXung],
                `${label} ${stmt.statementId}: tamPhuongTuChinh`,
            );
            assert.equal(new Set(stmt.relations.tamPhuongTuChinh).size, 4, `${label} ${stmt.statementId}: 4 distinct triad+opposite branches`);
            const refRel = branchIndexRelations(b);
            assert.deepEqual(stmt.relations.tamHop, refRel.tamHop);
            assert.equal(stmt.relations.xungChieu, refRel.xungChieu);
        }
        const underlyingPalaceStmt = baseStmts.find((s) => s.palaceId === thanStmt.palaceId);
        assert.deepEqual(thanStmt.relations, underlyingPalaceStmt.relations, `${label}: thanOverlay shares underlying palace geometry`);
    }
});

test('chart readings & single interpret have zero duplicate cells/items, full source attribution, zero leaks, and valid frontend DTOs', async (t) => {
    const { postJson } = await startHost(t);
    for (const { label, input } of SAMPLE_CASTS) {
        const directChart = releasedChartReadings({ ...input, name: SENTINEL }, defaultV3Release);
        const httpChart = await postJson('/released-interpretations/v3/chart', { input });
        assertNoPrivateLeaks(httpChart.text, `chart ${label}`);
        assert.deepEqual(httpChart.body, directChart, `${label}: HTTP chart matches releasedChartReadings`);
        assert.equal(normalizeChartReadings(JSON.parse(httpChart.text)).status, 'available', `${label}: frontend chart DTO`);
        assert.deepEqual(
            directChart.palaces.map((p) => p.palaceId),
            [...PALACE_FUNCTION_ORDER],
            `${label}: 12 palaces in PALACE_FUNCTION_ORDER`,
        );
        assert.deepEqual(directChart.formations, { availability: 'withheld', interpretation: null, method: 'NONE' });
        assert.deepEqual(directChart.synthesis, { availability: 'withheld', interpretation: null, method: 'NONE' });

        const seenCells = new Set();
        for (const palace of directChart.palaces) {
            for (const reading of palace.readings) {
                const cellKey = `${reading.selection.starId}|${reading.selection.palaceId}`;
                assert.ok(!seenCells.has(cellKey), `${label}: duplicate cell ${cellKey}`);
                seenCells.add(cellKey);
                assert.equal(reading.selection.palaceId, palace.palaceId, `${label}: cell palace matches parent`);

                const singleDirect = defaultV3Release.interpret({ ...input, name: '' }, reading.selection);
                const singleHttp = await postJson('/released-interpretations/v3', {
                    input: { ...input, name: SENTINEL },
                    selection: reading.selection,
                });
                assertNoPrivateLeaks(singleHttp.text, `single ${label} ${cellKey}`);
                assert.deepEqual(reading, singleDirect, `${label} ${cellKey}: chart reading parity with interpret`);
                assert.deepEqual(singleHttp.body, singleDirect, `${label} ${cellKey}: HTTP parity`);

                const norm = normalizeV3PublicInterpretations(JSON.parse(singleHttp.text), reading.selection);
                assert.equal(norm.status, 'available', `${label} ${cellKey}: frontend single DTO`);

                const seenItems = new Set();
                for (const item of reading.interpretations) {
                    const serializedItem = JSON.stringify(item);
                    assert.ok(!seenItems.has(serializedItem), `${label} ${cellKey}: duplicate interpretation item`);
                    seenItems.add(serializedItem);
                    assert.equal(item.applicability, 'APPLIES', `${label} ${cellKey}: applicability`);
                    assert.ok(typeof item.attributionVi === 'string' && item.attributionVi.trim().length > 0, `${label} ${cellKey}: attributionVi`);
                    assert.ok(typeof item.sourceDisclosureVi === 'string' && item.sourceDisclosureVi.trim().length > 0, `${label} ${cellKey}: sourceDisclosureVi`);
                    assert.deepEqual(
                        item.provenance,
                        { sourceAuthentication: 'unverified', noteVi: PROVENANCE_NOTE_VI },
                        `${label} ${cellKey}: provenance`,
                    );
                }
            }
        }
    }
});

test('three-valued predicates & calendar certainty bounds: COMPUTED match -> released, non-match -> no_applicable, BOUNDARY_UNCERTAIN -> not_evaluable', async (t) => {
    const { postJson } = await startHost(t);

    // 1) COMPUTED match -> released
    const matchInput = { day: 10, month: 4, year: 1979, hour: 0, gender: 1 };
    const matchSel = { starId: 'thai_duong', palaceId: 'phu_the' };
    assert.equal(convertB3(matchInput).calendar.certainty, 'COMPUTED');
    const matchDirect = defaultV3Release.interpret(matchInput, matchSel);
    const matchHttp = await postJson('/released-interpretations/v3', { input: { ...matchInput, name: SENTINEL }, selection: matchSel });
    assertNoPrivateLeaks(matchHttp.text, 'COMPUTED match');
    assert.equal(matchDirect.availability, 'released');
    assert.ok(matchDirect.interpretations.length >= 1);
    assert.deepEqual(matchHttp.body, matchDirect);

    // 2) COMPUTED non-match -> no_applicable
    const missInput = { day: 3, month: 1, year: 1980, hour: 0, gender: 1 };
    assert.equal(convertB3(missInput).calendar.certainty, 'COMPUTED');
    const missDirect = defaultV3Release.interpret(missInput, matchSel);
    const missHttp = await postJson('/released-interpretations/v3', { input: { ...missInput, name: SENTINEL }, selection: matchSel });
    assertNoPrivateLeaks(missHttp.text, 'COMPUTED non-match');
    assert.equal(missDirect.availability, 'no_applicable');
    assert.deepEqual(missDirect.interpretations, []);
    assert.deepEqual(missHttp.body, missDirect);

    // 3) BOUNDARY_UNCERTAIN -> not_evaluable on both single and chart batch
    assert.equal(convertB3(UNCERTAIN_INPUT).calendar.certainty, 'BOUNDARY_UNCERTAIN');
    const uncSingleDirect = defaultV3Release.interpret(UNCERTAIN_INPUT, matchSel);
    const uncSingleHttp = await postJson('/released-interpretations/v3', { input: { ...UNCERTAIN_INPUT, name: SENTINEL }, selection: matchSel });
    assertNoPrivateLeaks(uncSingleHttp.text, 'BOUNDARY_UNCERTAIN single');
    assert.equal(uncSingleDirect.availability, 'not_evaluable');
    assert.deepEqual(uncSingleDirect.interpretations, []);
    assert.deepEqual(uncSingleHttp.body, uncSingleDirect);

    const uncChartDirect = releasedChartReadings(UNCERTAIN_INPUT, defaultV3Release);
    const uncChartHttp = await postJson('/released-interpretations/v3/chart', { input: UNCERTAIN_INPUT });
    assertNoPrivateLeaks(uncChartHttp.text, 'BOUNDARY_UNCERTAIN chart');
    assert.equal(uncChartDirect.availability, 'not_evaluable');
    assert.ok(uncChartDirect.palaces.every((p) => p.readings.length === 0));
    assert.deepEqual(uncChartHttp.body, uncChartDirect);
});

test('CSI-D-056 remediation stays intact on P2:thai_duong:quan_loc:1 across artifact and live HTTP serving', async (t) => {
    const cand = artifact.candidates.find((c) => c.candidateId === tokenOf('P2:thai_duong:quan_loc:1'));
    assert.ok(cand, 'P2:thai_duong:quan_loc:1 candidate present');
    assert.equal(cand.publication, 'released');
    assertNoPrivateLeaks(JSON.stringify(cand.publicContent), 'P2:thai_duong:quan_loc:1 artifact publicContent');

    const { postJson } = await startHost(t);
    const selection = { starId: 'thai_duong', palaceId: 'quan_loc' };
    for (const posInput of [
        { year: 1960, month: 1, day: 19, hour: 8, gender: 1 },
        { year: 1961, month: 3, day: 13, hour: 22, gender: -1 },
    ]) {
        const direct = defaultV3Release.interpret(posInput, selection);
        assert.equal(direct.availability, 'released');
        assert.equal(direct.interpretations.length, 1);
        assert.deepEqual(direct.interpretations[0], {
            ...cand.publicContent,
            applicability: 'APPLIES',
            provenance: cand.provenance,
        });
        const http = await postJson('/released-interpretations/v3', { input: { ...posInput, name: SENTINEL }, selection });
        assertNoPrivateLeaks(http.text, 'P2:thai_duong:quan_loc:1 positive HTTP');
        assert.deepEqual(http.body, direct);
        assert.equal(normalizeV3PublicInterpretations(JSON.parse(http.text), selection).status, 'available');
    }

    // Excluded witness (Hỏa Tinh in Quan Lộc): stays legitimately not served
    const excluded = defaultV3Release.interpret({ year: 1960, month: 1, day: 10, hour: 8, gender: -1 }, selection);
    assert.notEqual(excluded.availability, 'released');
    assert.deepEqual(excluded.interpretations, []);
});

test('historically unresolved RELEASED units stay fail-closed on their witnesses even with approved siblings; unadopted contracts stay inert', async (t) => {
    // Adopted supporting contracts among MDC-SUP* (S1-S3, Tier-1, Scope-004, Scope-005 MDC-SUPCTX-S4/1); legacy deadlocked MDC-SUPCTX/1#SUP-XIANGSHENG and broad D5-VCD stay INERT
    const active = defaultV3Release.activeDecisionIds();
    assert.ok(Array.isArray(active) && active.length > 0);
    const activeSup = new Set([
        'MDC-SUPCTX/1#SUP-EX1',
        'MDC-SUPCTX/1#SUP-SOLO',
        'MDC-SUPCTX/1#SUP-ZONE',
        'MDC-SUPCTX-S4/1#SUP-XIANGSHENG',
        'MDC-SUPCTX-S4/1#PRE553-MENH',
        'MDC-SUPBR/1#SUP-BR',
        'MDC-SUPBR-EXT/1#OD-SUPBR-EXT-01',
        'MDC-SUPSET/1#SUP-JI',
        'MDC-SUPSET/1#SUP-SISHA',
        'MDC-SUPSET/1#SUP-SHA',
        'MDC-SUPGRP/1#SUP-GRP',
    ]);
    assert.equal(active.includes('MDC-SUPCTX/1#SUP-XIANGSHENG'), false, 'legacy MDC-SUPCTX/1#SUP-XIANGSHENG must stay inert');
    for (const id of active) {
        if (id.startsWith('MDC-SUP')) {
            assert.ok(activeSup.has(id), `unexpected active supporting decision: ${id}`);
        }
        if (id.startsWith('MDC-D5/')) {
            assert.equal(id, 'MDC-D5/1#D5-1A', 'only scoped D5-1A is active under MDC-D5/1');
        }
    }

    const authority = loadPublishedDomainAuthority(root);
    const executor = createPublishedP2Executor(root, { capability: authority });
    const { postJson } = await startHost(t);

    const cases = [
        {
            unitId: 'M3:menh:that_sat:02',
            selection: { starId: 'that_sat', palaceId: 'menh' },
            input: { year: 1973, month: 6, day: 23, hour: 16, gender: -1 },
            underDecision: true,
            expectedExecResult: 'CONTESTED',
            expectedReason: null,
            expectedBranchId: null,
            // Sibling M3:menh:that_sat:19 (female Thất Sát Mệnh) is legitimately released on this female chart,
            // while M3:menh:that_sat:02 itself remains CONTESTED and MUST NOT be served.
            expectedAvailability: 'released',
            expectUnitExcludedFromServed: true,
            expectedServedUnitIds: ['M3:menh:that_sat:19'],
            expectedUndeterminedUnitIds: ['M3:menh:that_sat:02'],
        },
        {
            unitId: 'M3:menh:thai_duong:02a',
            selection: { starId: 'thai_duong', palaceId: 'menh' },
            input: { day: 19, month: 11, year: 2007, hour: 16, gender: 1 },
            underDecision: true,
            expectedExecResult: 'UNRESOLVED',
            expectedReason: null,
            expectedBranchId: 4, // Mão
            // Phase 9E-04 (45ace637) released a different W1:152 Mệnh
            // formation: Thái Dương/Thái Âm cùng cung với Không Vong.
            // Thái Dương + Thiên Lương + Địa Không are present together.
            // Neither the solo :02a nor dual ambiguity :06a is served.
            expectedAvailability: 'released',
            expectUnitExcludedFromServed: true,
            expectedServedUnitIds: ['P3:formation:nhat_nguyet_tat_ach_menh:1'],
            expectedUndeterminedUnitIds: ['M3:menh:thai_duong:02a', 'M3:menh:thai_duong:06a'],
            expectedFormationId: 'nhat-nguyet-tat-ach-menh',
        },
        {
            unitId: 'P2:vu_khuc:tat_ach:1',
            selection: { starId: 'vu_khuc', palaceId: 'tat_ach' },
            input: { year: 1983, month: 4, day: 25, hour: 14, gender: -1 },
            underDecision: true,
            expectedExecResult: 'UNRESOLVED',
            expectedReason: 'OVERLAY_PENDING_QBR01A',
            expectedBranchId: 5, // Thìn with hoa_tinh (unmasked OVERLAY_PENDING_QBR01A)
            expectedAvailability: 'not_evaluable',
            expectedServedUnitIds: [],
            expectedUndeterminedUnitIds: ['P2:vu_khuc:tat_ach:1'],
        },
        {
            unitId: 'P2:vu_khuc:tat_ach:1',
            selection: { starId: 'vu_khuc', palaceId: 'tat_ach' },
            input: { year: 1980, month: 3, day: 25, hour: 0, gender: -1 },
            underDecision: true,
            expectedExecResult: 'UNRESOLVED',
            expectedReason: 'OVERLAY_PENDING_QBR01A',
            expectedBranchId: 11, // Tuất with linh_tinh (unmasked OVERLAY_PENDING_QBR01A)
            expectedAvailability: 'not_evaluable',
            expectedServedUnitIds: [],
            expectedUndeterminedUnitIds: ['P2:vu_khuc:tat_ach:1'],
        },
        {
            unitId: 'P2:vu_khuc:tat_ach:1',
            selection: { starId: 'vu_khuc', palaceId: 'tat_ach' },
            input: { day: 15, month: 12, year: 1989, hour: 6, gender: -1 },
            underDecision: true,
            expectedExecResult: 'APPLIES_UNDER_CONVENTION',
            expectedReason: null,
            expectedBranchId: 5, // Thìn without 四殺 (OD-QBR01A-01 masked exclusion lifted)
            expectedAvailability: 'released',
            expectedServedUnitIds: ['P2:vu_khuc:tat_ach:1'],
            expectedUndeterminedUnitIds: [],
        },
        {
            unitId: 'P2:vu_khuc:tat_ach:1',
            selection: { starId: 'vu_khuc', palaceId: 'tat_ach' },
            input: { day: 3, month: 12, year: 1984, hour: 18, gender: -1 },
            underDecision: true,
            expectedExecResult: 'APPLIES_UNDER_CONVENTION',
            expectedReason: null,
            expectedBranchId: 11, // Tuất without 四殺 (OD-QBR01A-01 masked exclusion lifted)
            expectedAvailability: 'released',
            expectedServedUnitIds: ['P2:vu_khuc:tat_ach:1'],
            expectedUndeterminedUnitIds: [],
        },
    ];

    const ledger = JSON.parse(fs.readFileSync(new URL('../../docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json', import.meta.url), 'utf8'));
    const approvedIdentity = unitId => {
        const candidateId = tokenOf(unitId);
        const candidate = artifact.candidates.find(c => c.candidateId === candidateId);
        assert.equal(candidate.publication, 'released', unitId);
        assert.equal(candidate.contentDigest, V3_COMMITTED_RELEASED_DIGESTS[candidateId], unitId);
        const entry = ledger.entries.find(e => e.starId === candidateId);
        assert.equal(entry.contentDigest, candidate.contentDigest, unitId);
        const review = entry.aiVerification.at(-1);
        assert.equal(review.decision, 'approved', unitId);
        assert.equal(review.reviewedDigest, candidate.contentDigest, unitId);
        return { unitId, candidateId, contentDigest: candidate.contentDigest };
    };
    const ids = rows => rows.map(({ unitId, candidateId, contentDigest }) => ({ unitId, candidateId, contentDigest }))
        .sort((a, b) => a.unitId.localeCompare(b.unitId));
    for (const spec of cases) {
        const cand = artifact.candidates.find((c) => c.candidateId === tokenOf(spec.unitId));
        assert.ok(cand, `${spec.unitId} present in artifact`);
        assert.equal(cand.publication, 'released', `${spec.unitId} is RELEASED in artifact`);

        const chart = normalizedChartOf({ ...spec.input, name: '' });
        const palace = chart.palaces.find((p) => p.functionId === spec.selection.palaceId);
        assert.ok(palace.stars.some((s) => s.starId === spec.selection.starId), `${spec.unitId}: star present in palace`);
        if (spec.expectedBranchId !== null) {
            assert.equal(palace.branchId, spec.expectedBranchId, `${spec.unitId}: expected branch ${spec.expectedBranchId}`);
        }

        const execRow = executor(chart, spec.unitId, 'COMPUTED', { underDecision: spec.underDecision });
        assert.equal(execRow.unitId, spec.unitId);
        assert.equal(execRow.result, spec.expectedExecResult, `${spec.unitId}: executor stays ${spec.expectedExecResult}`);
        if (spec.expectedReason) {
            assert.ok(
                execRow.domainContracts?.reasons?.includes(spec.expectedReason),
                `${spec.unitId}: domainContracts.reasons includes ${spec.expectedReason}`,
            );
        }

        const expectServedCount = spec.expectedServedUnitIds.length;
        const trace = defaultV3Release.interpretIdentified(spec.input, spec.selection);
        assert.equal(trace.traceStatus, 'COMPLETE', spec.unitId);
        assert.deepEqual(ids(trace.served), ids(spec.expectedServedUnitIds.map(approvedIdentity)), spec.unitId);
        assert.deepEqual(ids(trace.undetermined), ids(spec.expectedUndeterminedUnitIds.map(approvedIdentity)), spec.unitId);
        const direct = trace.response;
        assert.equal(direct.undetermined, spec.expectedAvailability === 'released' && spec.expectedUndeterminedUnitIds.length > 0, spec.unitId);
        if (spec.expectedFormationId) {
            assert.ok(['thai_duong', 'thien_luong', 'dia_khong'].every(s => palace.stars.some(st => st.starId === s)));
            const formation = direct.interpretations[0];
            assert.equal(formation.formationId, spec.expectedFormationId);
            assert.equal(formation.regime, 'formation_peer');
            assert.equal(formation.applicability, 'APPLIES');
            assert.deepEqual(formation.peerPolicy, { precedence: 'NONE', netting: false, suppression: false, polarityRead: false });
            for (const id of ['MDC-D2/1#D2-DIGEST', 'MDC-D2/1#D2-STRUCT', 'MDC-D2/1#D2-UNIT', 'MDC-SCOPE006-FORM/2#S6-D2P8-OPS', 'MDC-SCOPE006-FORM/2#S6-SP01-KONG']) {
                assert.ok(active.includes(id), id);
                assert.ok(trace.served[0].servedUnder.includes(id), id);
            }
            assert.equal(trace.served[0].servedUnder.length, 5);
        }
        assert.equal(direct.availability, spec.expectedAvailability, `${spec.unitId}: runtime availability ${spec.expectedAvailability}`);
        assert.equal(direct.interpretations.length, expectServedCount, `${spec.unitId}: served count ${expectServedCount}`);
        if (spec.expectUnitExcludedFromServed) {
            const excludedParagraphs = JSON.stringify(cand.publicContent.paragraphs);
            assert.equal(
                direct.interpretations.some((item) => JSON.stringify(item.paragraphs) === excludedParagraphs),
                false,
                `${spec.unitId}: unresolved or contested unit must never be served even when a sibling unit is released`,
            );
        }

        const chartRes = releasedChartReadings(spec.input, defaultV3Release);
        const batchReading = chartRes.palaces
            .find((p) => p.palaceId === spec.selection.palaceId)
            ?.readings.find((r) => r.selection.starId === spec.selection.starId);
        assert.ok(batchReading, `${spec.unitId}: cell present in chart readings`);
        assert.equal(batchReading.availability, spec.expectedAvailability);
        assert.equal(batchReading.interpretations.length, expectServedCount);
        assert.deepEqual(batchReading.interpretations, direct.interpretations, spec.unitId);

        const httpSingle = await postJson('/released-interpretations/v3', {
            input: { ...spec.input, name: SENTINEL },
            selection: spec.selection,
        });
        assertNoPrivateLeaks(httpSingle.text, `${spec.unitId} single HTTP`);
        assert.equal(httpSingle.body.availability, spec.expectedAvailability);
        assert.equal(httpSingle.body.interpretations.length, expectServedCount);
        assert.deepEqual(httpSingle.body, direct, spec.unitId);

        const httpChart = await postJson('/released-interpretations/v3/chart', { input: spec.input });
        assertNoPrivateLeaks(httpChart.text, `${spec.unitId} chart HTTP`);
        assert.deepEqual(httpChart.body, chartRes);
    }
});
