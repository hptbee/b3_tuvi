// Phase 4 Workstream G — Whole-Chart Controlled Synthesis Intelligence & D4/M6 Optimization Suite.
// Covers:
// 1. Shared buildPhase4WholeChartIntelligence & buildReleasedSynthesis / buildReleasedChartSynthesis parity
//    integrating WS-E (60 Tinh Hệ Two-Regime + 0/60 lock), WS-C (all 86 formation 9-state lifecycles),
//    WS-F (L-10 Tứ Hóa, 12-node/48-edge topology Phi Tinh, school-isolated Lai Nhân, Tiểu Vận/Đẩu Quân holds),
//    and D4-TRACEABLE-SUMMARY enrichment (0 Han chars, 0 forbidden keys, 0 dated events, <= 256 KiB).
// 2. D4/M6 payload optimization: slimmed countervailing pair sides & compactPreviewSynthesis preview projection
//    (<= 224 KiB under synthetic/bounded payloads while failing closed on oversized verbatim content).
// 3. Private buildPhase4WholeChartControlledSynthesis + auditPhase4WholeChartControlledSynthesis + opt-in
//    evaluateWholeChartPipelineWithPhase4 / buildM6EvidenceBridgeWithPhase4 parity & verifyM6EnvelopeIsolation.
// 4. Fail-closed calendar uncertainty (2117-02-01, 1967-07-07), hour uncertainty (HOUR_UNKNOWN, 23:00 late-Tý,
//    canhGioBoundary, allowLateTySingleChartOverride), authority: null, hostile JS traps (0 fires),
//    and Four-Layer Architecture isolation + anti1-shared-synthesis-m6m7.patch ALREADY_APPLIED check.

import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { PALACE_FUNCTION_ORDER } from '../src/engine/palaceCatalog.js';
import {
    PHASE4_WHOLE_CHART_INTELLIGENCE_SCHEMA,
    buildPhase4WholeChartIntelligence,
    buildReleasedChartSynthesis,
    buildReleasedSynthesis,
} from '../src/interpretation/releasedSynthesis.js';
import {
    D4_TRACEABLE_SUMMARY_SCHEMA,
    buildD4TraceableSummary,
    buildSectionCountervailingPairs,
    buildTemporalBoundaryDisclosure,
    buildUnresolvedAndCountervailing,
} from '../src/interpretation/releasedSynthesisSections.js';
import { loadPublishedDomainAuthority } from '../src/knowledge/semantics/domainContracts/publishedAuthority.js';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import { DK } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { castLocalChart, chartDigest, LOCAL_PROFILE } from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import {
    RELEASED_SYNTHESIS_PREVIEW_LIMIT,
    RELEASED_SYNTHESIS_PREVIEW_VERSION,
    compactPreviewSynthesis,
    createReleasedSynthesisPreview,
} from '../src/knowledge/semantics/interpretationV3/preview/releasedSynthesis.js';
import { findDatedEventProblems } from '../src/knowledge/semantics/tuHoaPhiTinh/sharedTuHoaPhiTinhRuntime.js';
import { defaultSupportingStarRelease } from '../src/knowledge/stars/supportingStarRelease.js';
import { defaultV3Release } from '../src/knowledge/v3Release/v3Runtime.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import {
    PHASE4_WHOLE_CHART_CONTROLLED_SYNTHESIS_SCHEMA,
    auditPhase4WholeChartControlledSynthesis,
    buildM6EvidenceBridgeSync,
    buildM6EvidenceBridgeWithPhase4,
    buildPhase4WholeChartControlledSynthesis,
    evaluateWholeChartPipeline,
    evaluateWholeChartPipelineWithPhase4,
    verifyM6EnvelopeIsolation,
} from '../private/integrationHub/index.js';
import { buildHostileJsPayloads, snapshotDeepClone } from './helpers/anti3AdversarialPayloads.mjs';

const REPO_ROOT = path.resolve(fileURLToPath(new URL('../../', import.meta.url)));
const AUTHORITY = loadPublishedDomainAuthority();
const HAN_RX = /[㐀-鿿豈-﫿]/;
const FORBIDDEN_EVAL_RX = /"(?:score|scores|numericScore|totalScore|netScore|verdict|rank|ranking)"/;

const BIRTH_CANH = Object.freeze({ day: 15, month: 6, year: 1990, hour: 10, gender: 1 }); // Canh (disputed Tứ Hóa)
const BIRTH_GIAP = Object.freeze({ day: 18, month: 4, year: 1984, hour: 1, gender: 1 }); // Giáp (consensus Tứ Hóa)
const BIRTH_VCD = Object.freeze({ day: 3, month: 11, year: 1992, hour: 0, gender: -1 }); // VCD chart
const VIEW_2026 = Object.freeze({ day: 15, month: 6, year: 2026 });

function scanJsFiles(dir) {
    const out = [];
    for (const ent of readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, ent.name);
        if (ent.isDirectory()) {
            if (ent.name === 'node_modules') continue;
            out.push(...scanJsFiles(p));
        } else if (ent.isFile() && /\.(?:m?js)$/.test(ent.name)) {
            out.push(p);
        }
    }
    return out;
}

function reachableFrom(entry) {
    const seen = new Set();
    const stack = [entry];
    const specRx = /(?:\bimport|\bexport)\b[^'";]*?\bfrom\s*['"]([^'"]+)['"]|\bimport\s*['"]([^'"]+)['"]|\bimport\(\s*['"]([^'"]+)['"]\s*\)/g;
    while (stack.length) {
        const file = stack.pop();
        if (seen.has(file)) continue;
        seen.add(file);
        if (!/\.m?js$/.test(file)) continue;
        for (const m of readFileSync(file, 'utf8').matchAll(specRx)) {
            const s = m[1] ?? m[2] ?? m[3];
            if (!s.startsWith('.')) continue;
            const base = path.resolve(path.dirname(file), s);
            const hit = [base, `${base}.js`, `${base}.mjs`, path.join(base, 'index.js')].find((c) => {
                try { return statSync(c).isFile(); } catch { return false; }
            });
            if (hit) stack.push(hit);
        }
    }
    return seen;
}

test('1. Shared buildPhase4WholeChartIntelligence integrates WS-E/C/F/G and aligns sync/async buildReleasedSynthesis', async () => {
    for (const [label, birth] of [
        ['Canh-1990', BIRTH_CANH],
        ['Giap-1984', BIRTH_GIAP],
        ['VCD-1992', BIRTH_VCD],
    ]) {
        const chart = normalizedChartCastOf({ ...birth, name: '' }).chart;
        const chartSnap = snapshotDeepClone(chart);

        const synAsync = await buildReleasedSynthesis(birth, { authority: AUTHORITY });
        const synSync = buildReleasedChartSynthesis(chart, {
            v3Runtime: defaultV3Release,
            supportingRuntime: defaultSupportingStarRelease,
            authority: AUTHORITY,
        });

        assert.equal(synAsync.ok, true, `${label}: async ok`);
        assert.equal(synSync.ok, true, `${label}: sync ok`);
        assert.equal(synAsync.synthesisDigest, synSync.synthesisDigest, `${label}: digest parity`);
        assert.deepEqual(synAsync, synSync, `${label}: full sync/async parity`);
        assert.deepEqual(chart, chartSnap, `${label}: normalized chart unmutated`);

        const p4 = synSync.phase4WholeChartIntelligence;
        assert.ok(p4 && p4.ok === true, `${label}: phase4WholeChartIntelligence present`);
        assert.equal(p4.schema, PHASE4_WHOLE_CHART_INTELLIGENCE_SCHEMA);
        assert.deepEqual(synSync.wholeChart.phase4WholeChartIntelligence, p4);
        assert.equal(p4.publication, 'WITHHELD');
        assert.equal(p4.editorialRelease, 'WITHHELD');
        assert.equal(p4.interpretationAllowed, false);
        assert.equal(p4.publicExposure, false);
        assert.equal(p4.method, 'NONE');
        assert.equal(p4.scoring, 'NONE');
        assert.equal(p4.netting, false);
        assert.equal(p4.winner, null);
        assert.equal(p4.winnerProfileId, null);
        assert.equal(p4.eligibleForText, false);
        assert.equal(p4.definitePredictionsAllowed, false);
        assert.equal(p4.datedEventPredictionsAllowed, false);

        // WS-E 60 Tinh Hệ Two-Regime & 0/60 unvarianted secondary palace lock
        assert.equal(p4.starSystem60Deep.ok, true);
        assert.deepEqual(p4.starSystem60Deep.unvariantedLockedZeroPalaces, ['phu_mau', 'no_boc', 'huynh_de']);
        assert.equal(p4.starSystem60Deep.explicitTrungChauPrintVerified, false);
        assert.equal(p4.starSystem60Deep.sbZzQuarantined, true);
        assert.equal(p4.starSystem60Deep.blind60x12MultiplicationPrevented, true);
        for (const fn of PALACE_FUNCTION_ORDER) {
            const pe = p4.starSystem60Deep.byPalace[fn];
            assert.equal(pe.bothSidesKept, true);
            assert.equal(pe.regimeLedger.winner, null);
            assert.equal(pe.unvariantedZeroLocked, ['phu_mau', 'no_boc', 'huynh_de'].includes(fn));
        }

        // WS-C Complete 86-Formation 9-State Lifecycle evaluation
        assert.equal(p4.formationLifecycle86.ok, true);
        assert.equal(p4.formationLifecycle86.totalSpecsEvaluated, 86);
        assert.equal(p4.formationLifecycle86.d2StructuralKeysActive, true);
        assert.equal(p4.formationLifecycle86.d2HoldActive, false);
        assert.equal(p4.formationLifecycle86.d2ProseWithheld, true);
        assert.equal(p4.formationLifecycle86.temporalD7IsolatedCount, 9);
        assert.ok(p4.formationLifecycle86.temporalD7BlockedOnChartCount >= 9);
        const totalHistogram = Object.values(p4.formationLifecycle86.stateHistogram).reduce((a, b) => a + b, 0);
        assert.equal(totalHistogram, 86);
        for (const spec of p4.formationLifecycle86.notableSpecs) {
            assert.equal(spec.publication, 'WITHHELD');
            assert.equal(spec.interpretationAllowed, false);
        }

        // WS-F Tứ Hóa L-10, Topology-Only Phi Tinh & School-Isolated Lai Nhân Cung
        assert.equal(p4.tuHoaAndPhiTinhTopology.ok, true);
        assert.equal(p4.tuHoaAndPhiTinhTopology.topologyGraphSummary.nodeCount, 12);
        assert.equal(p4.tuHoaAndPhiTinhTopology.topologyGraphSummary.edgeCount, 48);
        assert.equal(p4.tuHoaAndPhiTinhTopology.topologyGraphSummary.topologyOnly, true);
        assert.equal(p4.tuHoaAndPhiTinhTopology.topologyGraphSummary.semanticProseAuthorized, false);
        assert.equal(p4.tuHoaAndPhiTinhTopology.laiNhanSummary.schoolsMerged, false);
        assert.equal(p4.tuHoaAndPhiTinhTopology.nonNatalStatus, 'WITHHELD');

        // WS-F Explicit Temporal Boundary & Hold Locks
        assert.equal(p4.temporalBoundaryLocks.tieuVanHold.status, 'WITHHELD_NOT_ADOPTED');
        assert.equal(p4.temporalBoundaryLocks.dauQuanHold.filteredOutBySharedTemporalDisplay, true);
        assert.equal(p4.temporalBoundaryLocks.nguyetHanHold.filteredOutBySharedTemporalDisplay, true);
        assert.equal(p4.temporalBoundaryLocks.datedEvents, 'FORBIDDEN');
        assert.equal(p4.temporalBoundaryLocks.temporalProseAllowed, false);

        // D4-TRACEABLE-SUMMARY invariants & byte budget
        const sum = synSync.d4TraceableSummary;
        assert.equal(sum.schema, D4_TRACEABLE_SUMMARY_SCHEMA);
        assert.equal(sum.traceStatus, 'COMPLETE');
        assert.equal(sum.byteBudgetWithinLimit, true);
        assert.ok(sum.schoolDifferences.some((d) => d.disputeId === 'DISP-TINHHE-REGIME-DA-VS-DB' && d.winner === null));
        assert.ok(sum.schoolDifferences.some((d) => d.disputeId === 'DISP-D3-TUHOA-FOUR-SCHOOLS' && d.winner === null));
        assert.ok(sum.unresolvedGaps.some((g) => g.kind === 'TEMPORAL_TIEU_VAN_DAU_QUAN_NGUYET_HAN_HOLD'));

        // Zero Han chars, zero forbidden keys, zero dated events, zero raw Trung Châu leaks
        const p4Json = JSON.stringify(p4);
        assert.equal(HAN_RX.test(p4Json), false, `${label}: zero Han chars in shared Phase 4 DTO`);
        assert.equal(FORBIDDEN_EVAL_RX.test(p4Json), false, `${label}: zero evaluative keys in shared Phase 4 DTO`);
        assert.equal(/ZZ=|[SW]B_ZZ|Vương Đình Chi|Lục Bân Triệu/i.test(p4Json), false);
        assert.deepEqual(findDatedEventProblems(p4), []);
    }

    // Fail-closed authority: null / simulated authority cleanly reports UNRESOLVED_AUTHORITY and D-2 hold active
    const simAuth = createSimulatedAdoption({ decisions: [DK.OD_TINHHE_DERIVED_01, DK.OD_D3_TUHOA_AB] });
    const chartGiap = normalizedChartCastOf({ ...BIRTH_GIAP, name: '' }).chart;
    for (const badAuth of [null, simAuth]) {
        const res = buildPhase4WholeChartIntelligence({ chart: chartGiap, birth: BIRTH_GIAP, authority: badAuth });
        assert.equal(res.ok, true);
        assert.equal(res.formationLifecycle86.d2StructuralKeysActive, false);
        assert.equal(res.formationLifecycle86.d2HoldActive, true);
        assert.equal(res.formationLifecycle86.d2ProseWithheld, true);
        assert.equal(res.starSystem60Deep.ok, false);
        assert.equal(res.starSystem60Deep.status, 'UNRESOLVED_AUTHORITY');
        assert.equal(res.tuHoaAndPhiTinhTopology.ok, false);
        assert.equal(res.tuHoaAndPhiTinhTopology.status, 'UNRESOLVED_AUTHORITY');
    }
});

test('2. M6/D4 payload optimization: slimmed countervailing pair sides & compactPreviewSynthesis enforce bounded preview contract', async () => {
    // 2a. buildSectionCountervailingPairs omits duplicated sourceAttribution inside pair elements while keeping full identities
    const unitA = { unitId: 'U:1', evidenceId: 'unit:U:1', starId: 'tu_vi', palace: 'menh', sourcePolarity: 'favourable', contentDigest: 'a'.repeat(64), sourceAttribution: 'Nguồn A rất dài' };
    const unitB = { unitId: 'U:2', evidenceId: 'unit:U:2', starId: 'that_sat', palace: 'quan_loc', sourcePolarity: 'unfavourable', contentDigest: 'b'.repeat(64), sourceAttribution: 'Nguồn B rất dài' };
    const sectionPairs = buildSectionCountervailingPairs('testSection', [unitA, unitB]);
    assert.equal(sectionPairs.countervailingPairs.length, 1);
    const pair = sectionPairs.countervailingPairs[0];
    assert.equal(pair.netted, false);
    assert.equal(pair.winner, null);
    assert.equal(pair.bothSidesPreserved, true);
    assert.equal(pair.favourable.unitId, 'U:1');
    assert.equal(pair.favourable.contentDigest, 'a'.repeat(64));
    assert.equal(Object.hasOwn(pair.favourable, 'sourceAttribution'), false);
    assert.equal(Object.hasOwn(pair.countervailing, 'sourceAttribution'), false);

    // 2b. compactPreviewSynthesis strips multi-MB synthesis DAG subtrees while preserving preview & temporalNatalOverlay contract
    const realSyn = await buildReleasedSynthesis(BIRTH_CANH, { authority: AUTHORITY });
    const compacted = compactPreviewSynthesis(realSyn);
    assert.equal(compacted.schema, realSyn.schema);
    assert.equal(compacted.ok, true);
    assert.equal(compacted.publication, 'WITHHELD');
    assert.equal(compacted.synthesisDigest, realSyn.synthesisDigest);
    assert.equal(compacted.palaces.length, 12);
    assert.equal(Object.hasOwn(compacted, 'wave5ControlledSynthesis'), false);
    assert.equal(Object.hasOwn(compacted, 'sections'), false);
    assert.equal(Object.hasOwn(compacted.wholeChart, 'unresolvedAndCountervailing'), false);
    assert.equal(Object.hasOwn(compacted.wholeChart, 'tamPhuongTuChinhLinkage'), false);

    // Build a realistic bounded synthesis DTO with massive wave5/sections DAG bloat -> createReleasedSynthesisPreview succeeds <= 224 KiB!
    const digest = chartDigest(castLocalChart(BIRTH_CANH).normalizedChart);
    const boundedPalaces = realSyn.palaces.map((p) => ({
        ...p,
        evidence: p.evidence.slice(0, 1).map((e) => ({
            ...e,
            content: { ...e.content, paragraphs: ['Luận giải ngắn gọn mẫu.'] },
        })),
    }));
    const bloatedButBoundedEvidenceSyn = {
        ...realSyn,
        palaces: boundedPalaces,
    };
    assert.ok(Buffer.byteLength(JSON.stringify(bloatedButBoundedEvidenceSyn)) > 1_000_000, 'raw synthesis with DAG aliases exceeds 1 MB');
    const previewDto = await createReleasedSynthesisPreview(
        { selection: { kind: 'released-synthesis', chartId: 'ws-g-preview' }, input: BIRTH_CANH, profile: LOCAL_PROFILE, chartDigest: digest },
        async () => bloatedButBoundedEvidenceSyn,
    );
    assert.equal(previewDto.schemaVersion, RELEASED_SYNTHESIS_PREVIEW_VERSION);
    assert.equal(previewDto.synthesis.synthesisDigest, realSyn.synthesisDigest);
    assert.ok(Buffer.byteLength(JSON.stringify(previewDto)) <= RELEASED_SYNTHESIS_PREVIEW_LIMIT);

    // Oversized verbatim evidence itself MUST still refuse cleanly with RELEASED_SYNTHESIS_RESPONSE_LIMIT (never truncated)
    await assert.rejects(
        createReleasedSynthesisPreview(
            { selection: { kind: 'released-synthesis', chartId: 'ws-g-too-big' }, input: BIRTH_CANH, profile: LOCAL_PROFILE, chartDigest: digest },
            async () => realSyn,
        ),
        /RELEASED_SYNTHESIS_RESPONSE_LIMIT/,
    );
});

test('3. Private buildPhase4WholeChartControlledSynthesis & opt-in pipeline/bridge wrappers enforce 4-layer isolation and self-audit', () => {
    const natalOnly = buildPhase4WholeChartControlledSynthesis(BIRTH_GIAP);
    assert.equal(natalOnly.ok, true);
    assert.equal(natalOnly.schema, PHASE4_WHOLE_CHART_CONTROLLED_SYNTHESIS_SCHEMA);
    assert.equal(natalOnly.status, 'EVALUATED_PHASE4_CONTROLLED_WITHHELD');
    assert.equal(natalOnly.publication, 'WITHHELD');
    assert.equal(natalOnly.editorialRelease, 'WITHHELD');
    assert.equal(natalOnly.interpretationAllowed, false);
    assert.equal(natalOnly.publicExposure, false);
    assert.equal(natalOnly.scoring, 'NONE');
    assert.equal(natalOnly.netting, false);
    assert.equal(natalOnly.winner, null);
    assert.equal(natalOnly.winnerProfileId, null);
    assert.equal(natalOnly.selfAudit.ok, true);
    assert.equal(natalOnly.layer2TinhHe60.ok, true);
    assert.equal(natalOnly.layer3FormationsAndTuHoa.formationSpecsEvaluated, 86);
    assert.equal(natalOnly.layer3FormationsAndTuHoa.tuHoaPhiTinhOk, true);
    assert.deepEqual(natalOnly.layer4ControlledSynthesisAndTemporal.ruleImplementationStatusSummary, {
        IMPLEMENTED: 5,
        PARTIAL: 8,
        BLOCKED_BY_GATE: 5,
    });
    assert.equal(natalOnly.layer4ControlledSynthesisAndTemporal.partialOrBlockedInEligibleCount, 0);
    assert.equal(natalOnly.layer4ControlledSynthesisAndTemporal.temporalEvaluation.status, 'NO_VIEW_DATE_SUPPLIED_NATAL_ONLY');

    const withTemporal = buildPhase4WholeChartControlledSynthesis(BIRTH_CANH, { viewDate: VIEW_2026 });
    assert.equal(withTemporal.ok, true);
    assert.equal(withTemporal.selfAudit.ok, true);
    assert.equal(withTemporal.layer4ControlledSynthesisAndTemporal.temporalEvaluation.ok, true);
    assert.equal(withTemporal.layer4ControlledSynthesisAndTemporal.temporalEvaluation.sharedTemporalEnvelope.ok, true);
    assert.equal(withTemporal.layer4ControlledSynthesisAndTemporal.temporalEvaluation.multiPlatePhiTinhOk, true);
    assert.equal(withTemporal.layer4ControlledSynthesisAndTemporal.temporalEvaluation.phase4OverlayOk, true);
    assert.equal(withTemporal.layer4ControlledSynthesisAndTemporal.temporalEvaluation.temporalProseAllowed, false);
    assert.equal(withTemporal.layer4ControlledSynthesisAndTemporal.temporalEvaluation.datedEvents, 'FORBIDDEN');
    assert.equal(auditPhase4WholeChartControlledSynthesis(withTemporal).ok, true);

    // Deterministic across repeated calls & pre-cast chart input parity
    const preCast = castLocalChart(BIRTH_CANH).normalizedChart;
    const fromPreCast = buildPhase4WholeChartControlledSynthesis(preCast, { viewDate: VIEW_2026 });
    assert.equal(fromPreCast.synthesisDigestSha256, withTemporal.synthesisDigestSha256);

    // Default-off vs opt-in parity on wholeChartPipeline and m6EvidenceBridge
    const pipeBase = evaluateWholeChartPipeline(BIRTH_GIAP);
    const pipeDefOff = evaluateWholeChartPipelineWithPhase4(BIRTH_GIAP, { includePhase4WholeChartIntelligence: false });
    const pipeOptIn = evaluateWholeChartPipelineWithPhase4(BIRTH_GIAP, { includePhase4WholeChartIntelligence: true, viewDate: VIEW_2026 });
    assert.deepEqual(pipeBase, pipeDefOff);
    assert.equal(pipeOptIn.ok, true);
    assert.equal(pipeOptIn.layers.layer4.phase4WholeChartIntelligence.ok, true);
    assert.equal(pipeOptIn.layers.layer4.phase4WholeChartIntelligence.selfAudit.ok, true);

    const bridgeBase = buildM6EvidenceBridgeSync(BIRTH_GIAP);
    const bridgeDefOff = buildM6EvidenceBridgeWithPhase4(BIRTH_GIAP, { includePhase4WholeChartIntelligence: false });
    const bridgeOptIn = buildM6EvidenceBridgeWithPhase4(BIRTH_GIAP, {
        includePhase4WholeChartIntelligence: true,
        multiPlateObservation: { viewDate: VIEW_2026 },
    });
    assert.deepEqual(bridgeBase, bridgeDefOff);
    assert.equal(bridgeOptIn.ok, true);
    assert.equal(bridgeOptIn.experimentalStructuralEnvelope.phase4WholeChartIntelligence.ok, true);
    assert.equal(bridgeOptIn.releasedEditorialEnvelope.releasedSynthesis.phase4WholeChartIntelligence.ok, true);
    assert.equal(verifyM6EnvelopeIsolation(bridgeOptIn).isolated, true);
});

test('4. Fail-closed calendar uncertainty, hour uncertainty, spoof flags, hostile JS payloads, and Four-Layer static isolation', () => {
    // 4a. Calendar boundary uncertainty (2117-02-01 & 1967-07-07)
    for (const [label, birth, expectedReason] of [
        ['2117-02-01', { day: 1, month: 2, year: 2117, hour: 10, gender: 1 }, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN'],
        ['1967-07-07', { day: 7, month: 7, year: 1967, hour: 10, gender: 1 }, 'CALENDAR_CERTAINTY_NOT_COMPUTED'],
    ]) {
        const res = buildPhase4WholeChartControlledSynthesis(birth);
        assert.equal(res.ok, false, `${label}: fail closed`);
        assert.equal(res.status, 'UNRESOLVED');
        assert.equal(res.reasonCode, expectedReason);
        assert.equal(res.publication, 'WITHHELD');
        assert.equal(res.winner, null);
    }

    // 4b. Birth hour uncertainty (HOUR_UNKNOWN, 23:00 late-Tý, odd canhGioBoundary, minute: 0, override refused)
    for (const [label, birth, expectedStatus, expectedReason] of [
        ['hourUnknown', { day: 15, month: 6, year: 1990, hour: null, hourUnknown: true, gender: 1 }, 'UNRESOLVED', 'HOUR_UNKNOWN'],
        ['late-Ty-23', { day: 15, month: 6, year: 1990, hour: 23, gender: 1 }, 'UNRESOLVED', 'DUAL_CANDIDATE_LATE_TY_BOUNDARY'],
        ['canh-gio-odd', { day: 15, month: 6, year: 1990, hour: 7, canhGioBoundary: true, gender: 1 }, 'UNRESOLVED', 'DUAL_CANDIDATE_CANH_GIO_BOUNDARY'],
        ['minute-zero-odd', { day: 15, month: 6, year: 1990, hour: 9, minute: 0, gender: 1 }, 'UNRESOLVED', 'DUAL_CANDIDATE_CANH_GIO_BOUNDARY'],
        ['override-refused', { day: 15, month: 6, year: 1990, hour: 23, allowLateTySingleChartOverride: true, gender: 1 }, 'BLOCKED', 'LATE_TY_OVERRIDE_FORBIDDEN'],
    ]) {
        const res = buildPhase4WholeChartControlledSynthesis(birth);
        assert.equal(res.ok, false, `${label}: fail closed`);
        assert.equal(res.status, expectedStatus);
        assert.equal(res.reasonCode, expectedReason);
        assert.equal(res.publication, 'WITHHELD');
    }

    // 4c. Authority spoofing & hostile JS payloads (0 Proxy/getter traps executed, prototype clean)
    for (const opt of [{ publication: 'RELEASED' }, { d4Adopted: true }, { winner: 'NAM_PHAI' }, { allowLateTySingleChartOverride: true }]) {
        const res = buildPhase4WholeChartControlledSynthesis(BIRTH_GIAP, opt);
        assert.equal(res.ok, false);
        assert.equal(res.publication, 'WITHHELD');
    }
    const hostile = buildHostileJsPayloads();
    for (const bad of hostile.payloads) {
        const res = buildPhase4WholeChartControlledSynthesis(bad);
        assert.equal(res.ok, false);
        assert.equal(res.publication, 'WITHHELD');
        assert.equal(res.interpretationAllowed, false);
    }
    assert.equal(hostile.getTrapCount(), 0);
    hostile.assertZeroPrototypePollution();

    // 4d. Four-Layer Architecture static isolation & anti1-shared-synthesis-m6m7.patch preservation
    const srcFiles = scanJsFiles(path.join(REPO_ROOT, 'backend/src'));
    for (const f of srcFiles) {
        const txt = readFileSync(f, 'utf8');
        assert.equal(/['"][^'"]*(?:backend\/private|\.\.\/private)[^'"]*['"]/.test(txt), false, `${f} must never import backend/private`);
    }
    const serverReach = reachableFrom(path.join(REPO_ROOT, 'backend/server.js'));
    const appReach = reachableFrom(path.join(REPO_ROOT, 'backend/src/app.js'));
    for (const rel of ['backend/src/interpretation/releasedSynthesis.js', 'backend/src/interpretation/releasedSynthesisSections.js']) {
        const abs = path.join(REPO_ROOT, rel);
        assert.equal(serverReach.has(abs), false, `${rel} unreachable from server.js`);
        assert.equal(appReach.has(abs), false, `${rel} unreachable from app.js`);
    }

    const tb = buildTemporalBoundaryDisclosure();
    assert.equal(tb.d7AuthorityKey, DK.D7_LN1);
    assert.equal(tb.d7AuthorityKey, 'MDC-D7/1#D7-LN1');
    assert.equal(tb.d7Adopted, false);
    assert.equal(tb.temporalProseAllowed, false);
    const uc = buildUnresolvedAndCountervailing([], null, null, null, null);
    assert.equal(Object.keys(uc.tamPhuongTuChinhByPalace).length, 12);
    assert.equal(uc.netting, false);
    assert.equal(uc.winner, null);
    assert.equal(uc.bothSidesKept, true);
});
