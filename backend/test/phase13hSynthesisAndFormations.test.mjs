// Phase 13H & 13K — Deep Cross-Palace Synthesis, All 29 Released P3 Formations,
// Supporting Explicit Metadata, and Backend/Frontend Structural Parity Test Suite.
import { LIVE } from '../scripts/testSupport/phase13ReleaseCheckpoint.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import { fileURLToPath } from 'node:url';

import { createApp } from '../src/app.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { DK } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { getCachedPublishedDomainAuthority, grantedAuthorityKeys } from '../src/knowledge/semantics/domainContracts/publishedAuthority.js';
import { P3_FORMATION_UNIT_IDS, tokenOf } from '../src/knowledge/v3Release/v3Content.js';
import { P3_FORMATION_BINDINGS } from '../src/knowledge/v3Release/v3Execution.js';
import { defaultV3Release } from '../src/knowledge/v3Release/v3Runtime.js';
import {
    buildReleasedChartSynthesis,
    hasConsistentM6SynthesisGovernance,
} from '../src/interpretation/releasedSynthesis.js';
import {
    TRUSTED_FORMATION_DEFINITIONS_BY_ID,
    buildControlledFormationLinkage,
    buildFormationLinkage,
    evaluateTrustedReleasedFormationsOnChart,
    getCachedFormationEvaluator,
    getReleasedP3FormationCatalog,
    getReleasedP3FormationUnitsCatalog,
    matchTrustedReleasedFormation,
} from '../src/interpretation/releasedSynthesisSections.js';
import { validatePublicStructuralResponse } from '../src/routes/structuralSynthesisRoutes.js';
import { normalizeChartReadings } from '../../frontend/src/tuvi/chartReadings.js';
import {
    KHI_SO_VI_1_9,
    NHAT_LUC_1_6,
    buildControlledSummaryModel,
    getPalaceGeometry,
} from '../../frontend/src/tuvi/readingLayers.js';
import { mapChart } from '../../frontend/src/tuvi/chartModel.js';

const V3_ARTIFACT_PATH = fileURLToPath(new URL('../src/knowledge/v3Release/v3-release.v1.json', import.meta.url));
const V3_ARTIFACT = JSON.parse(fs.readFileSync(V3_ARTIFACT_PATH, 'utf8'));

async function startServer(t) {
    const app = createApp({ v3Release: defaultV3Release, publicRateLimit: { max: 500, maxRequests: 500, windowMs: 60_000 } });
    const server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    t.after(() => new Promise((resolve, reject) => server.close((err) => (err ? reject(err) : resolve()))));
    const { port } = server.address();
    return `http://127.0.0.1:${port}`;
}

test('P13H-01: all 37/37 released P3:formation:* units are bound in releasedSynthesisSections.js and 5 held Cat-C definitions stay strictly excluded', () => {
    const byCandidateId = new Map(V3_ARTIFACT.candidates.map((c) => [c.candidateId, c]));
    const releasedP3UnitIds = P3_FORMATION_UNIT_IDS.filter((uid) => byCandidateId.get(tokenOf(uid))?.publication === 'released');
    const withheldP3UnitIds = P3_FORMATION_UNIT_IDS.filter((uid) => byCandidateId.get(tokenOf(uid))?.publication !== 'released');

    assert.equal(P3_FORMATION_UNIT_IDS.length, 37);
    assert.equal(releasedP3UnitIds.length, 37);
    assert.deepEqual(withheldP3UnitIds, []);
    assert.equal(Object.keys(P3_FORMATION_BINDINGS).length, 37);

    const byDef = getReleasedP3FormationCatalog();
    const byUnit = getReleasedP3FormationUnitsCatalog();
    assert.equal(Object.isFrozen(byDef), true);
    assert.equal(Object.getPrototypeOf(byDef), null);
    assert.equal(Object.isFrozen(byUnit), true);
    assert.equal(Object.getPrototypeOf(byUnit), null);

    // All 37 released units across 34 distinct definitionIds (3 dual-anchor pairs: FD-P3-06, FD-04, W3-GATED-03-COMBO_45)
    assert.equal(Object.keys(byUnit).length, 37);
    assert.equal(Object.keys(byDef).length, 34);
    assert.equal(Object.values(byDef).flatMap((entry) => entry.units).length, 37);

    // Spot-check key previously-invisible Scope-006 / Scope-007 / Phase 10F / Phase 12C formations
    for (const requiredUnitId of [
        'P3:formation:kinh_da_giap_menh:1',
        'P3:formation:loc_ma_boi_an:1',
        'P3:formation:minh_chau_xuat_hai:1',
        'P3:formation:minh_chau_xuat_hai_quan_loc:1',
        'P3:formation:ta_huu_dong_cung:1',
        'P3:formation:am_loc:1',
        'P3:formation:nguyet_lang_thien_mon:1',
        'P3:formation:nguyet_lang_thien_mon_quan_loc:1',
        'P3:formation:nhat_nguyet_tat_ach:1',
        'P3:formation:nhat_nguyet_tat_ach_menh:1',
        'P3:formation:luong_trung_hoa_cai:1',
        'P3:formation:de_ngo_hung_do:1',
        'P3:formation:khoi_viet_giap_menh:1',
        'P3:formation:hoa_linh_giap_menh:1',
        'P3:formation:quyen_loc_sinh_phung:1',
        'P3:formation:sinh_bat_phung_thoi:1',
        'P3:formation:tai_du_tu_cuu:1',
        'P3:formation:nhat_sinh_co_ban:1',
        'P3:formation:khong_kiep_giap_menh:1',
    ]) {
        assert.ok(Object.hasOwn(byUnit, requiredUnitId), `${requiredUnitId} must be bound in unit catalog`);
    }

    // Every single one of the 29 released units matches matchTrustedReleasedFormation() with exact digest & attribution
    for (const unitId of releasedP3UnitIds) {
        const entry = byUnit[unitId];
        assert.ok(entry, `Missing released P3 unit in catalog: ${unitId}`);
        assert.ok(Object.hasOwn(TRUSTED_FORMATION_DEFINITIONS_BY_ID, entry.definitionId), `Missing trusted definition ${entry.definitionId}`);
        const matched = matchTrustedReleasedFormation({
            formationId: entry.formationId,
            definitionId: entry.definitionId,
            contentDigest: entry.contentDigest,
            sourceAttribution: entry.sourceAttribution,
            unitId,
        });
        assert.ok(matched, `matchTrustedReleasedFormation must accept ${unitId}`);
        assert.equal(matched.unitId, unitId);
        // Tampered digest fails closed
        assert.equal(matchTrustedReleasedFormation({
            formationId: entry.formationId,
            definitionId: entry.definitionId,
            contentDigest: '0'.repeat(64),
            sourceAttribution: entry.sourceAttribution,
            unitId,
        }), null);
    }

    // Scope-009 held Cat-C definitions (5/13) must NEVER appear in either catalog or matchTrustedReleasedFormation
    for (const heldDefId of ['FD-01', 'FD-P3-27', 'W3-GATED-04-DINGGUI-01', 'FD-P3-25', 'W3-DISP-24-DINGFU_02']) {
        assert.equal(Object.hasOwn(byDef, heldDefId), false, `${heldDefId} must stay excluded`);
        assert.equal(matchTrustedReleasedFormation({
            formationId: heldDefId.toLowerCase(),
            definitionId: heldDefId,
            contentDigest: 'a'.repeat(64),
            sourceAttribution: 'Tử Vi Đẩu Số Toàn Thư',
        }), null);
    }
});

test('P13H-01: evaluateTrustedReleasedFormationsOnChart, getCachedFormationEvaluator, buildFormationLinkage & buildControlledFormationLinkage cover all 34 released definitions and fail closed on withheld/unmatched', () => {
    const byDef = getReleasedP3FormationCatalog();
    const byUnit = getReleasedP3FormationUnitsCatalog();
    const all34DefIds = Object.keys(byDef);
    const liveAuthority = getCachedPublishedDomainAuthority();
    assert.ok(liveAuthority);
    assert.equal(grantedAuthorityKeys(liveAuthority).size, 86, 'Live published authority base 74af4ae8 (86 active keys)');

    const sampleBirth = { day: 15, month: 8, year: 1982, hour: 16, gender: 1 };
    const sampleChart = normalizedChartCastOf({ ...sampleBirth, name: '' }).chart;

    const directAll = evaluateTrustedReleasedFormationsOnChart(sampleChart, all34DefIds);
    assert.equal(directAll.status, 'EVALUATED');
    assert.equal(directAll.results.length, 34);
    assert.ok(directAll.results.every((r) => r.status !== 'NOT_EVALUABLE'));

    const cachedEval = getCachedFormationEvaluator()(sampleChart);
    assert.equal(cachedEval.status, 'EVALUATED');
    for (const defId of all34DefIds) {
        assert.ok(
            cachedEval.results.some((r) => r.definitionId === defId),
            `getCachedFormationEvaluator must evaluate ${defId}`,
        );
    }
    assert.equal(
        cachedEval.results.some((r) => r.definitionId === 'W3-GATED-04-DINGGUI-01'),
        false,
        'Held Cat-C W3-GATED-04-DINGGUI-01 must never be evaluated as released',
    );

    // Real ENGINE_CAST witness where newly-bound W3-DISP-22-DINGGUI_08_V2 (Lộc Mã Bội Ấn) genuinely APPLIES
    // and verify evaluateTrustedReleasedFormationsOnChart + buildControlledFormationLinkage + hasConsistentM6SynthesisGovernance link it cleanly.
    const lmbBirth = { day: 5, month: 6, year: 1993, hour: 12, gender: 1 };
    const lmbChart = normalizedChartCastOf({ ...lmbBirth, name: '' }).chart;
    const lmbEval = evaluateTrustedReleasedFormationsOnChart(lmbChart, ['W3-DISP-22-DINGGUI_08_V2']);
    assert.equal(lmbEval.status, 'EVALUATED');
    assert.equal(lmbEval.results[0].definitionId, 'W3-DISP-22-DINGGUI_08_V2');
    assert.equal(lmbEval.results[0].status, 'APPLIES');

    // Also verify W3-GATED-07-DINGPIN-05 (Tài Dữ Tù Cừu) evaluates deterministically without NOT_EVALUABLE
    // (pure structural evaluator keeps gated EXT-01/Scope-006 operands fail-closed UNRESOLVED without authority grant)
    const tdtcChart = normalizedChartCastOf({ day: 5, month: 3, year: 1970, hour: 4, gender: 1, name: '' }).chart;
    const tdtcEval = evaluateTrustedReleasedFormationsOnChart(tdtcChart, ['W3-GATED-07-DINGPIN-05']);
    assert.equal(tdtcEval.status, 'EVALUATED');
    assert.ok(['APPLIES', 'UNRESOLVED'].includes(tdtcEval.results[0].status));

    const trustedRecord = byDef['W3-DISP-22-DINGGUI_08_V2'];
    assert.ok(trustedRecord);

    const syn = buildReleasedChartSynthesis(lmbBirth, {
        v3Runtime: defaultV3Release,
        formationEvaluator: getCachedFormationEvaluator(),
        authority: liveAuthority,
    });
    assert.equal(syn.ok, true);
    assert.equal(syn.publication, 'WITHHELD');
    const servedUnitId = syn.wholeChart.evidenceIndex[0]?.unitId;
    assert.ok(servedUnitId);

    const linkage = buildFormationLinkage(
        lmbChart,
        (ch) => evaluateTrustedReleasedFormationsOnChart(ch, [trustedRecord.definitionId]),
        [DK.D2_STRUCT, DK.D2_DIGEST, DK.D2_UNIT],
    );
    assert.equal(linkage.status, 'EVALUATED');
    const controlled = buildControlledFormationLinkage(
        linkage,
        [DK.D2_STRUCT, DK.D2_DIGEST, DK.D2_UNIT],
        [{ unitId: servedUnitId }],
        [{
            formationId: trustedRecord.formationId,
            definitionId: trustedRecord.definitionId,
            contentDigest: trustedRecord.contentDigest,
            sourceAttribution: trustedRecord.sourceAttribution,
            citedUnitIds: [servedUnitId],
            publication: 'released',
        }],
    );
    assert.equal(controlled.status, 'ACTIVE_LINKED');
    assert.deepEqual(controlled.releasedFormationIds, [trustedRecord.formationId]);
    assert.equal(controlled.interpretationAllowed, false);
    assert.equal(controlled.interpretation, null);

    // Full synthesis with linked newly-bound formation passes M6 governance
    const linkedSyn = buildReleasedChartSynthesis(lmbBirth, {
        v3Runtime: defaultV3Release,
        formationEvaluator: (ch) => evaluateTrustedReleasedFormationsOnChart(ch, [trustedRecord.definitionId]),
        releasedFormations: [{
            formationId: trustedRecord.formationId,
            definitionId: trustedRecord.definitionId,
            contentDigest: trustedRecord.contentDigest,
            sourceAttribution: trustedRecord.sourceAttribution,
            citedUnitIds: [servedUnitId],
            publication: 'released',
        }],
        authority: liveAuthority,
    });
    assert.equal(linkedSyn.ok, true);
    assert.equal(linkedSyn.wave5ControlledSynthesis.sections.formationLinkage.status, 'ACTIVE_LINKED');
    assert.equal(hasConsistentM6SynthesisGovernance(linkedSyn, liveAuthority), true);

    // Dual-anchor sibling check: both minh_chau_xuat_hai:1 and minh_chau_xuat_hai_quan_loc:1 exist and match under FD-P3-06
    const mcMenh = byUnit['P3:formation:minh_chau_xuat_hai:1'];
    const mcQuan = byUnit['P3:formation:minh_chau_xuat_hai_quan_loc:1'];
    assert.ok(mcMenh && mcQuan);
    assert.equal(mcMenh.definitionId, 'FD-P3-06');
    assert.equal(mcQuan.definitionId, 'FD-P3-06');
    assert.notEqual(mcMenh.contentDigest, mcQuan.contentDigest);
    assert.equal(matchTrustedReleasedFormation(mcMenh)?.unitId, 'P3:formation:minh_chau_xuat_hai:1');
    assert.equal(matchTrustedReleasedFormation(mcQuan)?.unitId, 'P3:formation:minh_chau_xuat_hai_quan_loc:1');
});

test('P13K-01 & zero-leak: /api/released-interpretations/v3/chart stays well below 256 KiB, surfaces supportingSummary.explicitStars, and never leaks any of the 247 withheld units', async (t) => {
    const baseUrl = await startServer(t);
    const withheldCandidates = V3_ARTIFACT.candidates.filter((c) => c.publication !== 'released');
    assert.equal(withheldCandidates.length, LIVE.withheld, 'Canonical artifact has 247 withheld units');
    const withheldDigests = new Set(withheldCandidates.map((c) => c.contentDigest).filter(Boolean));
    const withheldCandidateIds = new Set(withheldCandidates.map((c) => c.candidateId).filter(Boolean));

    const stratifiedBirths = [
        { day: 10, month: 3, year: 1993, hour: 12, gender: 1 },
        { day: 22, month: 9, year: 1980, hour: 12, gender: 1 },
        { day: 15, month: 8, year: 1982, hour: 16, gender: 1 },
        { day: 3, month: 11, year: 1992, hour: 0, gender: -1 },
        { day: 15, month: 6, year: 1990, hour: 8, gender: 1 },
        { day: 15, month: 11, year: 1984, hour: 8, gender: 1 },
    ];

    let totalExplicitStarsObserved = 0;
    for (const input of stratifiedBirths) {
        const res = await fetch(`${baseUrl}/api/released-interpretations/v3/chart`, {
            method: 'POST',
            headers: { 'content-type': 'application/json', connection: 'close' },
            body: JSON.stringify({ input }),
        });
        assert.equal(res.status, 200);
        const text = await res.text();
        const byteSize = Buffer.byteLength(text, 'utf8');
        assert.ok(byteSize <= 256 * 1024, `payload must stay <= 256 KiB (got ${byteSize})`);
        assert.ok(byteSize <= 64 * 1024, `payload should stay compact <= 64 KiB (got ${byteSize})`);

        // Zero withheld candidateId / digest / private token leaks
        for (const cid of withheldCandidateIds) assert.equal(text.includes(cid), false, `withheld candidateId leaked: ${cid}`);
        for (const dig of withheldDigests) assert.equal(text.includes(dig), false, `withheld digest leaked: ${dig}`);
        assert.doesNotMatch(text, /W3-PURE-06-DINGFU-03|FD-01|P2:|CSI-v|docs\/|reviewer|sourceRevision|interpretationAllowed|semanticSupport/);

        const body = JSON.parse(text);
        const normalized = normalizeChartReadings(body);
        assert.equal(normalized.status, 'available');
        assert.equal(body.formations.availability, 'withheld');
        assert.equal(body.synthesis.availability, 'withheld');

        for (const p of body.palaces) {
            const s = p.supportingSummary;
            assert.ok(Array.isArray(s.explicitStars), `${p.palaceId} supportingSummary.explicitStars must be an array`);
            assert.equal(
                s.explicitStars.reduce((sum, st) => sum + st.releasedCount, 0),
                s.explicitCount,
                `${p.palaceId} explicitStars sum must equal explicitCount`,
            );
            for (const st of s.explicitStars) {
                assert.deepEqual(Object.keys(st).sort(), ['polarities', 'releasedCount', 'starId']);
                assert.ok(st.polarities.length >= 1 && st.polarities.length <= 4);
                totalExplicitStarsObserved += 1;
            }
            // Existing stars[] contract remains compact and untouched
            for (const st of s.stars) {
                assert.deepEqual(Object.keys(st).sort(), ['regimes', 'releasedCount', 'starId']);
            }
        }
    }
    assert.ok(totalExplicitStarsObserved > 0, 'Stratified charts must surface explicit supporting-star metadata');
});

test('P13H/P13K parity: /api/v3/structural-synthesis and frontend readingLayers.js align on 6+1 axes, Nhất Lục 1–6, Khí số vị 1–9, 6 journeys, 7 themes & zero scoring/netting/leaks', async (t) => {
    const baseUrl = await startServer(t);
    const birth = { day: 15, month: 8, year: 1982, hour: 16, gender: 1 };

    // Live HTTP /api/v3/structural-synthesis + /api/released-interpretations/v3/chart + /api/charts/generate
    const [structRes, chartReadRes, genChartRes] = await Promise.all([
        fetch(`${baseUrl}/api/v3/structural-synthesis`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ birth, view: { year: 2026, month: 6, day: 15 } }),
        }),
        fetch(`${baseUrl}/api/released-interpretations/v3/chart`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ input: birth }),
        }),
        fetch(`${baseUrl}/api/charts/generate`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ ...birth, name: '' }),
        }),
    ]);
    assert.equal(structRes.status, 200);
    assert.equal(chartReadRes.status, 200);
    assert.equal(genChartRes.status, 200);
    const structBody = await structRes.json();
    const chartReadBody = await chartReadRes.json();
    const rawChart = await genChartRes.json();

    assert.equal(structBody.ok, true);
    assert.equal(structBody.scoring, 'NONE');
    assert.equal(structBody.netting, false);
    assert.equal(structBody.winner, null);
    assert.equal(validatePublicStructuralResponse(structBody).ok, true);
    assert.equal(JSON.stringify(structBody).includes('FD-01'), false);

    // Frontend readingLayers.js model on the exact same birth chart
    const chart = mapChart(rawChart);
    const normalizedReadings = normalizeChartReadings(chartReadBody);
    assert.equal(normalizedReadings.status, 'available');

    // Verify NHAT_LUC_1_6 and KHI_SO_VI_1_9 canonical mappings & Layer 5 geometry
    assert.equal(NHAT_LUC_1_6.tai_bach, 'dien_trach');
    assert.equal(NHAT_LUC_1_6.phuc_duc, 'tu_tuc');
    assert.equal(NHAT_LUC_1_6.menh, 'tat_ach');
    assert.equal(KHI_SO_VI_1_9.phu_the, 'phuc_duc');
    assert.equal(KHI_SO_VI_1_9.menh, 'quan_loc');

    const menhGeo = getPalaceGeometry(chart, chart.menhId, null);
    assert.equal(menhGeo.nhatLuc16?.functionId, 'tat_ach');
    assert.equal(menhGeo.khiSoVi19?.functionId, 'quan_loc');

    const summary = buildControlledSummaryModel(
        chart,
        normalizedReadings,
        'nam_phai',
        [],
        rawChart.calendar,
        rawChart.lunarInfo,
        birth,
    );
    assert.equal(summary.axes6Plus1.length, 7);
    assert.equal(summary.thematicBuckets.length, 7);
    assert.equal(summary.journeys.crossPalaceList.length, 6);
    assert.equal(summary.traceableSummary.polarityNetting, false);
    assert.equal(summary.traceableSummary.numericScore, null);
    assert.equal(summary.crossPalaceStructuralLinks.scoring, 'NONE');
    assert.equal(summary.crossPalaceStructuralLinks.netting, false);
    assert.equal(summary.crossPalaceStructuralLinks.winner, null);

    // Backend 7 themes & frontend 7 themes share exact canonical backendThemeId set
    const backendThemeIds = (structBody.d4Summary?.sevenThemes?.themes ?? []).map((th) => th.themeId).sort();
    const frontendThemeIds = summary.thematicBuckets.map((b) => b.backendThemeId).sort();
    assert.deepEqual(frontendThemeIds, backendThemeIds);

    // Single-occurrence tu_tuc across every journey
    for (const j of summary.journeys.crossPalaceList) {
        assert.equal(j.scoring, 'NONE');
        assert.equal(j.netting, false);
        assert.equal(j.winner, null);
        assert.ok(j.palaces.filter((p) => p.functionId === 'tu_tuc').length <= 1);
    }
    assert.equal(summary.journeys.tuTucPhucDuc.palaces.filter((p) => p.functionId === 'tu_tuc').length, 1);
});
