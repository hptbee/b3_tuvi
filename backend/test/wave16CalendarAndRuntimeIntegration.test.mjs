// Wave 16 Workstream E — PR #932 Calendar-Certainty Shared-Runtime Integration,
// Post-Merge M6/M7 Zero-Gap Consistency Refresh & Canonical Docs Reconciliation Test Suite.
import { HISTORICAL, LIVE, readHistoricalArtifact, readHistoricalLedger, assertHistoricalReleaseCheckpoint, assertWithheldOnlySuccessor } from '../scripts/testSupport/phase13ReleaseCheckpoint.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { b3LunarYearUncertainDates, convertB3 } from '../src/calendar/b3Calendar.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { castLocalChart, LOCAL_PROFILE } from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import { chartDigest } from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import {
    buildTemporalEvaluation,
    datedEventProblems,
    prepareTemporalEvaluationNatal,
} from '../src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import { createFortuneTimeContext } from '../src/time/timeContext.js';
import { luuThaiTuePosition } from '../src/time/temporalStructure.js';
import { prepareM5P3Chart } from '../src/knowledge/semantics/m5P3Adapter/index.js';
import { prepareM6Chart } from '../src/knowledge/semantics/m6Evidence/index.js';
import { prepareM6SuccessorChart } from '../src/knowledge/semantics/m6Successor/index.js';
import { DK } from '../src/knowledge/semantics/domainContracts/contracts.js';
import {
    V3_DOMAIN_AUTHORITY_BASE,
    V3_DOMAIN_AUTHORITY_V2_BASE,
    defaultV3Release,
    loadPublishedDomainAuthority,
} from '../src/knowledge/v3Release/v3Runtime.js';
import { createPublishedP2Executor } from '../src/knowledge/v3Release/v3Execution.js';
import { compileP2Placement, ISOLATED_THAT_SAT_09A_UNIT_DIGEST } from '../src/knowledge/semantics/interpretationV3/p2Encoding.js';
import { loadWave2Sources } from '../src/knowledge/semantics/interpretationV3/wave2Sources.js';
import { loadThatSat19IsolatedSuccessor } from '../src/knowledge/semantics/interpretationV3/wave2ThatSat19IsolatedSuccessor.js';
import { prepareUnifiedChartV2 } from '../private/unifiedEvidenceV2/index.js';
import { evaluateTemporalPilotOnChart } from '../private/integrationHub/temporalPilot.js';
import { evaluateFourLayerNormalizedChart } from '../private/integrationHub/wholeChartPipeline.js';
import { buildM6EvidenceBridgeSync } from '../private/integrationHub/m6EvidenceBridge.js';
import {
    DEFAULT_WAVE12_AUDIT_COHORT,
    auditM6M7ConsistencyOnChart,
} from '../private/integrationHub/m6m7ConsistencyAuditor.js';
import { committed, REF001 } from './helpers/m6Fixtures.mjs';
import { verifyAnti1CalendarPatch } from '../../docs/engineering/research-wave15/anti1-calendar-certainty-handoff/verify-anti1-calendar-patch.mjs';
import { verifyAnti1HandoffPatch } from '../../docs/engineering/research-wave14/anti1-m6m7-handoff/verify-anti1-patch.mjs';
import { REPORT_PATH as M6M7_REPORT_PATH } from '../../docs/engineering/research-wave12/m6m7-private-consistency/build-and-verify.mjs';
import { checkMarkdownFile } from '../../scripts/check-doc-links.mjs';

const BACKEND_DIR = fileURLToPath(new URL('..', import.meta.url));
const REPO_ROOT = path.resolve(BACKEND_DIR, '..');
const EXPECTED_NORMALIZE_CHART_SHA256 = '403af468b1f152f1b5689e4955852788b26895cd10fe15df1cbf5c9359cc669f';
const HISTORICAL_WAVE16_V3_RELEASE_LF_SHA256 = 'ffb83a08f4e4ca2b9db0a52c1266c396d0444137a5ce2ac8276f2763b3485421';
const HISTORICAL_PR968_MAIN_SHA = '08e1a05ee135646a977c67fa5675e7d0e131824f';
const EXPECTED_V3_RELEASE_LF_SHA256 = 'd5488e8815143350df1ba66727da3d55f0dc73bade3a3c66d16d1b8d23fd685e';
const HISTORICAL_PHASE13_DRAFT_V3_RELEASE_LF_SHA256 = '461c5a4207fab97748ae4f314fbd921f209b04c297b3dff005dab30df27dd16e';
const LIVE_V3_RELEASE_LF_SHA256 = '3dfc3b90b97f11b47cb485e2f9e73eb9670b35dd11f36bef8aa6295ee4ed0a85';
const LIVE_V3_LEDGER_LF_SHA256 = 'f3f91260d31b4161cc8a3f54bfb6817ffaf801712614e5b8f15ce99236e3a422';
const BASELINE_WAVE15_MAIN_SHA = '3455a3672e571b9e18ffac226bb292e1a1b15724';

const lf = (s) => String(s).replaceAll('\r\n', '\n');
const sha256Buf = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
const sha256Lf = (text) => crypto.createHash('sha256').update(lf(text), 'utf8').digest('hex');

test('1: verify-anti1-calendar-patch.mjs reports ALREADY_APPLIED cleanly while preserving normalizeChart.js pin (403af468...) and zero domain/release mutations', () => {
    const calPatch = verifyAnti1CalendarPatch();
    assert.equal(calPatch.ok, true, `Calendar patch verification failed: ${calPatch.errors.join(', ')}`);
    assert.equal(calPatch.gitApplyClean, true);
    assert.equal(calPatch.patchState, 'ALREADY_APPLIED');
    assert.equal(calPatch.zeroHoldActivationVerified, true);
    assert.equal(calPatch.lfOnlyVerified, true);
    assert.equal(calPatch.targets.length, 9);
    assert.equal(calPatch.targets.includes('backend/src/engine/normalizeChart.js'), false);

    // P5 runtime input pin: normalizeChart.js must stay byte-identical
    const normalizeBytes = fs.readFileSync(path.join(REPO_ROOT, 'backend/src/engine/normalizeChart.js'));
    assert.equal(sha256Buf(normalizeBytes), EXPECTED_NORMALIZE_CHART_SHA256);

    // Wave 14 M6/M7 shared synthesis handoff patch remains cleanly ALREADY_APPLIED
    const m6m7Patch = verifyAnti1HandoffPatch();
    assert.equal(m6m7Patch.ok, true);
    assert.equal(m6m7Patch.patchState, 'ALREADY_APPLIED');

    // Authority pins and Scope-005 contract boundaries
    assert.equal(V3_DOMAIN_AUTHORITY_BASE, '57eee2073cd44fc8c19cfb8aad15f92f2804af3f');
    assert.equal(V3_DOMAIN_AUTHORITY_V2_BASE, '74af4ae876120e995cf869c94bcddac5d2725d35');
    const active = new Set(defaultV3Release.activeDecisionIds());
    assert.equal(active.has(DK.D2_STRUCT), true);
    assert.equal(active.has(DK.D4_A), true);
    assert.equal(active.has(DK.D7_LN1), true);
    assert.equal(active.has('MDC-D5/1#D5-VCD'), false);
    assert.equal(active.has(DK.SUP_XIANGSHENG), true);

    // Historical v3-release.v1.json snapshots (Wave 16 baseline 3455a367 & PR #968 closure 08e1a05e) anchored via git show
    const v3RelPath = 'backend/src/knowledge/v3Release/v3-release.v1.json';
    const w16V3Raw = execFileSync('git', ['show', `${BASELINE_WAVE15_MAIN_SHA}:${v3RelPath}`], {
        cwd: REPO_ROOT,
        encoding: 'utf8',
        maxBuffer: 64 * 1024 * 1024,
    });
    assert.equal(sha256Lf(w16V3Raw), HISTORICAL_WAVE16_V3_RELEASE_LF_SHA256);

    const pr968V3Raw = execFileSync('git', ['show', `${HISTORICAL_PR968_MAIN_SHA}:${v3RelPath}`], {
        cwd: REPO_ROOT,
        encoding: 'utf8',
        maxBuffer: 64 * 1024 * 1024,
    });
    assert.equal(sha256Lf(pr968V3Raw), EXPECTED_V3_RELEASE_LF_SHA256);

    // Preserve the prior Phase13 draft artifact/ledger and exact row inventory.
    // The later draft only adds 224 blank WITHHELD registrations; this is not
    // publication or a claim that the earlier 60 draft revisions are accepted main.
    assert.equal(HISTORICAL.base, 'bc00046fcd3ffe5e7d07348f2c9566fc94506798');
    assert.equal(HISTORICAL.artifactPath, v3RelPath);
    assert.equal(HISTORICAL.artifactSha256, HISTORICAL_PHASE13_DRAFT_V3_RELEASE_LF_SHA256);
    assertHistoricalReleaseCheckpoint(readHistoricalArtifact(), readHistoricalLedger());

    // Live exact Phase13 release successor: 1,847 registered = 1,655 RELEASED + 192 WITHHELD.
    const v3Raw = fs.readFileSync(path.join(REPO_ROOT, v3RelPath), 'utf8');
    assert.equal(v3Raw.includes('\r'), false, 'Live v3-release.v1.json must remain LF-only');
    assert.equal(sha256Lf(v3Raw), LIVE_V3_RELEASE_LF_SHA256);
    const liveV3 = JSON.parse(v3Raw);
    const ledgerRaw = fs.readFileSync(path.join(REPO_ROOT, HISTORICAL.ledgerPath), 'utf8');
    assert.equal(ledgerRaw.includes('\r'), false, 'Live ledger must remain LF-only');
    assert.equal(sha256Lf(ledgerRaw), LIVE_V3_LEDGER_LF_SHA256);
    assert.equal(liveV3.derivedFrom.aiLedgerSha256, LIVE_V3_LEDGER_LF_SHA256);
    assertWithheldOnlySuccessor(liveV3, JSON.parse(ledgerRaw));
    assert.equal(liveV3.candidates.length, LIVE.registered);
    assert.equal(liveV3.candidates.filter((c) => c.publication === 'released').length, LIVE.released);
    assert.equal(liveV3.candidates.filter((c) => c.publication !== 'released').length, LIVE.withheld);
    assert.equal(defaultV3Release.releasedCount(), LIVE.released);
});

test('2: castLocalChart propagates normalizedChart.calendar certainty across 2117-02-01, 1967-07-07, 1990 leap months, late-Ti, and COMPUTED charts while keeping chartDigest bit-identical', () => {
    // 2a. Year-level BOUNDARY_UNCERTAIN dates (2117-02-01 & all b3LunarYearUncertainDates)
    const yearUncIsos = b3LunarYearUncertainDates();
    assert.ok(yearUncIsos.includes('2117-02-01'));
    for (const iso of yearUncIsos) {
        const [year, month, day] = iso.split('-').map(Number);
        const input = { day, month, year, hour: 12, gender: 1 };
        const cast = castLocalChart(input);
        assert.deepEqual(cast.normalizedChart.calendar, {
            ...convertB3({ day, month, year }).calendar,
            lunarYearUncertain: true,
        });
        assert.equal(cast.normalizedChart.calendar.certainty, 'BOUNDARY_UNCERTAIN');
        assert.equal(cast.normalizedChart.calendar.lunarYearUncertain, true);

        const routeChart = normalizedChartCastOf({ ...input, name: '' }).chart;
        assert.equal(routeChart.calendar, undefined, 'normalizeChart.js / route shape must remain unchanged');
        assert.equal(
            chartDigest(cast.normalizedChart),
            chartDigest(routeChart),
            `${iso}: chartDigest must stay bit-identical when calendar metadata is propagated`,
        );
    }

    // 2b. Month-level BOUNDARY_UNCERTAIN date (1967-07-07)
    const monthUncInput = { day: 7, month: 7, year: 1967, hour: 12, gender: 1 };
    const monthUncCast = castLocalChart(monthUncInput);
    assert.deepEqual(monthUncCast.normalizedChart.calendar, {
        convention: 'b3-vietnamese-utc7/v1',
        certainty: 'BOUNDARY_UNCERTAIN',
        reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT',
        lunarYearUncertain: false,
    });
    assert.equal(
        chartDigest(monthUncCast.normalizedChart),
        chartDigest(normalizedChartCastOf({ ...monthUncInput, name: '' }).chart),
    );

    // 2c. 1990 leap-month days 1..14 vs 15..30, late-Ti (hour 23 vs 0), pre-Tet/Tet, and standard COMPUTED charts
    const computedCases = [
        { label: 'REF001', input: REF001, expectedLeap: false },
        { label: '1990-06-25 leap day 3', input: { day: 25, month: 6, year: 1990, hour: 12, gender: -1 }, expectedLeap: true, expectedAnSaoMonth: 5 },
        { label: '1990-07-06 leap day 14', input: { day: 6, month: 7, year: 1990, hour: 12, gender: -1 }, expectedLeap: true, expectedAnSaoMonth: 5 },
        { label: '1990-07-07 leap day 15', input: { day: 7, month: 7, year: 1990, hour: 12, gender: -1 }, expectedLeap: true, expectedAnSaoMonth: 6 },
        { label: '1990-07-10 leap day 18', input: { day: 10, month: 7, year: 1990, hour: 12, gender: -1 }, expectedLeap: true, expectedAnSaoMonth: 6 },
        { label: 'late-Ti 23:00', input: { day: 15, month: 6, year: 1990, hour: 23, gender: 1 }, expectedLeap: false },
        { label: 'early-Ti 00:00', input: { day: 15, month: 6, year: 1990, hour: 0, gender: 1 }, expectedLeap: false },
        { label: 'pre-Tet 2026-02-16', input: { day: 16, month: 2, year: 2026, hour: 8, gender: 1 }, expectedLeap: false },
        { label: 'Tet 2026-02-17', input: { day: 17, month: 2, year: 2026, hour: 8, gender: 1 }, expectedLeap: false },
        { label: '1984 UTC sensitive', input: { day: 15, month: 6, year: 1984, hour: 6, gender: 1 }, expectedLeap: false },
    ];

    for (const tc of computedCases) {
        const cast = castLocalChart(tc.input);
        assert.deepEqual(cast.normalizedChart.calendar, {
            convention: 'b3-vietnamese-utc7/v1',
            certainty: 'COMPUTED',
            reason: null,
            lunarYearUncertain: false,
        }, `${tc.label}: calendar certainty`);
        assert.equal(cast.lunarInfo.isLeapMonth, tc.expectedLeap, `${tc.label}: isLeapMonth`);
        if (tc.expectedAnSaoMonth !== undefined) {
            assert.equal(cast.normalizedChart.anSaoMonth, tc.expectedAnSaoMonth, `${tc.label}: anSaoMonth`);
        }

        const routeChart = normalizedChartCastOf({ ...tc.input, name: '' }).chart;
        const dCast = chartDigest(cast.normalizedChart);
        const dRoute = chartDigest(routeChart);
        const fx = committed(tc.input);
        assert.equal(dCast, dRoute, `${tc.label}: chartDigest parity with normalizeChart`);
        assert.equal(fx.request.chartDigest, dCast, `${tc.label}: m6Fixtures committed chartDigest parity`);

        // All patched downstream M5/M6/M6Successor/UnifiedEvidenceV2 committed-chart checks accept the identical digest
        assert.equal(prepareM5P3Chart(fx.request).valid, true, `${tc.label}: prepareM5P3Chart valid`);
        assert.equal(prepareM6Chart(fx.request).valid, true, `${tc.label}: prepareM6Chart valid`);
        assert.equal(prepareM6SuccessorChart(fx.request).valid, true, `${tc.label}: prepareM6SuccessorChart valid`);
        assert.equal(prepareUnifiedChartV2(fx.request).valid, true, `${tc.label}: prepareUnifiedChartV2 valid`);
    }

    // Late-Ti keepSolarDate parity
    assert.equal(hourBranchIndex(23), 1);
    assert.deepEqual(
        castLocalChart({ day: 15, month: 6, year: 1990, hour: 23, gender: 1 }).lunarInfo,
        castLocalChart({ day: 15, month: 6, year: 1990, hour: 0, gender: 1 }).lunarInfo,
    );
});

test('3: propagated normalizedChart.calendar drives fail-closed gating even on inputless cloned charts across private pipelines', () => {
    for (const [label, birth, expectedReason] of [
        ['1967-07-07', { day: 7, month: 7, year: 1967, hour: 12, gender: 1 }, 'NOT_EVALUABLE_CALENDAR'],
        ['2117-02-01', { day: 1, month: 2, year: 2117, hour: 12, gender: 1 }, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN'],
    ]) {
        const cast = castLocalChart(birth);
        const strippedInputChart = structuredClone(cast.normalizedChart);
        strippedInputChart.input = { name: '', day: null, month: null, year: null, hour: null, gender: null };

        // Because natalCast now attaches normalizedChart.calendar directly, even an inputless clone fails closed
        const inputlessRes = evaluateFourLayerNormalizedChart(strippedInputChart);
        assert.equal(inputlessRes.ok, false, `${label}: inputless clone must fail closed via propagated calendar`);
        assert.equal(inputlessRes.status, 'UNRESOLVED', `${label}: inputless clone status`);
        assert.equal(inputlessRes.reasonCode, expectedReason, `${label}: inputless clone reasonCode`);
        assert.equal(inputlessRes.publication, 'WITHHELD');
        assert.equal(inputlessRes.interpretationAllowed, false);
        assert.deepEqual(datedEventProblems(inputlessRes), []);

        const bridgeRes = buildM6EvidenceBridgeSync(birth);
        assert.equal(bridgeRes.ok, false);
        assert.equal(bridgeRes.code, 'NOT_EVALUABLE_CALENDAR');
        assert.equal(bridgeRes.reasonCode, expectedReason);
        assert.equal(bridgeRes.publication, 'WITHHELD');

        const pilotRes = evaluateTemporalPilotOnChart(birth, {
            viewDate: { day: 15, month: 6, year: Math.min(2199, birth.year + 33) },
        });
        assert.equal(pilotRes.ok, false);
        assert.equal(pilotRes.status, 'UNRESOLVED');
        assert.equal(pilotRes.reasonCode, expectedReason);
        assert.deepEqual(datedEventProblems(pilotRes), []);
    }
});

test('4: refreshed post-merge m6m7-consistency-report.v1.json confirms 0/5 M6/M7 gaps, 7/7 AUDITED_CLEAN, and bridgeSynthesisParityOk', () => {
    const rawBuf = fs.readFileSync(M6M7_REPORT_PATH);
    assert.equal(rawBuf.includes(0x0d), false, 'm6m7-consistency-report.v1.json must be LF-only');
    const report = JSON.parse(rawBuf.toString('utf8'));

    assert.equal(report.governance.publication, 'WITHHELD');
    assert.equal(report.governance.interpretationAllowed, false);
    assert.equal(report.cohortSummary.cohortSize, 7);
    assert.equal(report.cohortSummary.allInvariantsPassed, true);
    assert.equal(report.cohortSummary.totalInvariantViolations, 0);
    assert.equal(report.cohortSummary.privateGapCount, 0);
    assert.equal(report.cohortSummary.anti1SharedRuntimeGapCount, 0);
    assert.deepEqual(report.cohortSummary.distinctGapCodesFound, []);
    assert.deepEqual(report.cohortSummary.gapFrequency, {});
    assert.equal(report.cases.length, 7);
    for (const c of report.cases) {
        assert.equal(c.ok, true);
        assert.equal(c.status, 'AUDITED_CLEAN');
        assert.deepEqual(c.detectedGapCodes, []);
    }

    // Live spot-check on cross-palace countervailing chart verifies bridgeSynthesisParityOk + bit-identical chartDigest
    const sampleCase = DEFAULT_WAVE12_AUDIT_COHORT[1];
    const liveAudit = auditM6M7ConsistencyOnChart(sampleCase.input, { viewDate: sampleCase.viewDate });
    assert.equal(liveAudit.ok, true);
    assert.equal(liveAudit.status, 'AUDITED_CLEAN');
    assert.equal(liveAudit.structuralLinkageAudit.runtimeGrounding.bridgeSynthesisParityOk, true);
    assert.equal(liveAudit.chartIdentity.chartDigest, report.cases[1].chartDigest);
    // synthesisDigest reflects active Scope-006 synthesis fields (like bridgeDigest below); assert format and live determinism.
    assert.match(report.cases[1].synthesisDigest, /^[0-9a-f]{64}$/u);
    assert.match(liveAudit.chartIdentity.synthesisDigest, /^[0-9a-f]{64}$/u);
    // bridgeDigest embeds fingerprintM6Software() over backend/src/**; assert format and live determinism instead of frozen snapshot equality.
    assert.match(report.cases[1].bridgeDigest, /^[0-9a-f]{64}$/u);
    assert.match(liveAudit.chartIdentity.bridgeDigest, /^[0-9a-f]{64}$/u);
    const liveAuditRepeat = auditM6M7ConsistencyOnChart(sampleCase.input, { viewDate: sampleCase.viewDate });
    assert.equal(liveAudit.chartIdentity.synthesisDigest, liveAuditRepeat.chartIdentity.synthesisDigest);
    assert.equal(liveAudit.chartIdentity.bridgeDigest, liveAuditRepeat.chartIdentity.bridgeDigest);
});

test('5: CURRENT_STATUS.md and MASTER_ROADMAP.md reconcile to 3455a367 with verbatim historical preservation, valid links, and LF-only endings', () => {
    const statusPath = path.join(REPO_ROOT, 'docs/planning/CURRENT_STATUS.md');
    const roadmapPath = path.join(REPO_ROOT, 'docs/planning/MASTER_ROADMAP.md');

    const statusRawBuf = fs.readFileSync(statusPath);
    const roadmapRawBuf = fs.readFileSync(roadmapPath);
    assert.equal(statusRawBuf.includes(0x0d), false, 'CURRENT_STATUS.md must be LF-only');
    assert.equal(roadmapRawBuf.includes(0x0d), false, 'MASTER_ROADMAP.md must be LF-only');

    const currentStatus = statusRawBuf.toString('utf8');
    const masterRoadmap = roadmapRawBuf.toString('utf8');

    for (const token of [
        '3455a367',
        '#925',
        '#926',
        '#927',
        '#928',
        '#929',
        '#930',
        '#931',
        '#932',
        '#933',
        '#934',
        '9c8bb9b1',
        '14/14',
        '79/79',
        '237/248',
        '155/168',
        '33/948',
        '241/948',
        'OD-SUP-TIER1-01',
        'AWAITING_OWNER_DECISION',
        'NOT_RUN — Docker DEFERRED',
    ]) {
        assert.equal(currentStatus.includes(token), true, `CURRENT_STATUS.md missing ${token}`);
        assert.equal(masterRoadmap.includes(token), true, `MASTER_ROADMAP.md missing ${token}`);
    }

    assert.deepEqual(checkMarkdownFile(statusPath, REPO_ROOT), [], 'Broken link in CURRENT_STATUS.md');
    assert.deepEqual(checkMarkdownFile(roadmapPath, REPO_ROOT), [], 'Broken link in MASTER_ROADMAP.md');

    // Historical sections remain byte-for-byte identical to baseline 3455a367
    const baseStatus = lf(
        execFileSync('git', ['show', `${BASELINE_WAVE15_MAIN_SHA}:docs/planning/CURRENT_STATUS.md`], {
            cwd: REPO_ROOT,
            encoding: 'utf8',
        }),
    );
    const statusMarker = '<!-- END VERIFIED STATUS 2026-11-16 -->';
    assert.equal(
        currentStatus.slice(currentStatus.indexOf(statusMarker)),
        baseStatus.slice(baseStatus.indexOf(statusMarker)),
        'Historical blocks below END VERIFIED STATUS 2026-11-16 in CURRENT_STATUS.md must stay byte-for-byte identical',
    );

    const baseRoadmap = lf(
        execFileSync('git', ['show', `${BASELINE_WAVE15_MAIN_SHA}:docs/planning/MASTER_ROADMAP.md`], {
            cwd: REPO_ROOT,
            encoding: 'utf8',
        }),
    );
    const roadmapMarker = '## Historical execution roadmap — Knowledge Activation, Wave 5';
    assert.equal(
        masterRoadmap.slice(masterRoadmap.indexOf(roadmapMarker)),
        baseRoadmap.slice(baseRoadmap.indexOf(roadmapMarker)),
        'Historical blocks from Wave 5 onward in MASTER_ROADMAP.md must stay byte-for-byte identical',
    );
});

test('6: isolated M3:menh:that_sat:09a stamps ISOLATED_THAT_SAT_09A_UNIT_DIGEST and activates m3UnitViewFromRaw across all 12 PR #931 matrix charts', () => {
    const bundle = loadThatSat19IsolatedSuccessor(REPO_ROOT);

    // F2: isolated 09a provenance.unitDigest equals ISOLATED_THAT_SAT_09A_UNIT_DIGEST; frozen default stays frozenUnit09aDigest
    const isoSources = loadWave2Sources(REPO_ROOT, { isolatedThatSat19: true });
    const isoCtx = isoSources.contexts.find((c) => c.family === 'wave2b');
    const isoRaw09a = isoCtx.packet.units.find((u) => u.unitId === 'M3:menh:that_sat:09a');
    const isoCompiled09a = compileP2Placement({ ...isoCtx.context, raw: isoRaw09a });
    assert.equal(isoCompiled09a.valid, true);
    assert.equal(isoCompiled09a.unit.provenance.unitDigest, ISOLATED_THAT_SAT_09A_UNIT_DIGEST);

    const frozenSources = loadWave2Sources(REPO_ROOT);
    const frozenCtx = frozenSources.contexts.find((c) => c.family === 'wave2b');
    const frozenRaw09a = frozenCtx.packet.units.find((u) => u.unitId === 'M3:menh:that_sat:09a');
    const frozenCompiled09a = compileP2Placement({ ...frozenCtx.context, raw: frozenRaw09a });
    assert.equal(frozenCompiled09a.valid, true);
    assert.equal(frozenCompiled09a.unit.provenance.unitDigest, bundle.digests.frozenUnit09aDigest);
    assert.notEqual(frozenCompiled09a.unit.provenance.unitDigest, ISOLATED_THAT_SAT_09A_UNIT_DIGEST);

    // F1: domainContractBatch evaluates isolated 09a via m3UnitViewFromRaw (8 SCH.TU_HOA nodes), matching all 12 PR #931 matrix rows with 0 Case A/B false positives
    const capability = loadPublishedDomainAuthority(REPO_ROOT);
    assert.ok(capability);
    const execute = createPublishedP2Executor(REPO_ROOT, { capability });
    const pr931Matrix = bundle.disposition.empiricalEngineCastSimulationProof.matrix;
    assert.equal(pr931Matrix.length, 12);

    for (const row of pr931Matrix) {
        const cast = normalizedChartCastOf({ ...row.cast, name: '' });
        assert.equal(cast.chart.ok, true, row.id);
        const actual = execute(cast.chart, 'M3:menh:that_sat:19', 'COMPUTED', {
            underDecision: true,
            calculationIdentity: cast.calculationIdentity,
        });
        const expected19 = row.simulatedPathAConjunctiveZone.thatSat19;
        assert.equal(actual.result, expected19, `${row.id} (${row.bucket}) executor parity`);

        const identified = defaultV3Release.interpretIdentified(row.cast, { starId: 'that_sat', palaceId: 'menh' });
        const served19 = identified.served.some((s) => s.unitId === 'M3:menh:that_sat:19');
        assert.equal(served19, expected19 === 'APPLIES_UNDER_CONVENTION', `${row.id} (${row.bucket}) runtime serving parity`);
        if (row.bucket.startsWith('CASE_A') || row.bucket.startsWith('CASE_B')) {
            assert.equal(served19, false, `${row.id}: Case A/B must never false-positive serve M3:menh:that_sat:19`);
        }
    }
});

test('7: P6B Bug 4 — BOUNDARY_UNCERTAIN natal charts (1967-07-07, 2117-02-01 & inputless clones) fail-close thien_duc/nguyet_duc/luu_thai_tue functionId and record LUU_THAI_TUE in CALENDAR_UNCERTAINTY.affectedLayers', () => {
    for (const [label, birth, viewDate] of [
        ['1967-07-07', { day: 7, month: 7, year: 1967, hour: 12, gender: 1 }, { day: 15, month: 6, year: 2026 }],
        ['2117-02-01', { day: 1, month: 2, year: 2117, hour: 12, gender: 1 }, { day: 15, month: 6, year: 2150 }],
    ]) {
        const cast = castLocalChart(birth);
        const fullChart = cast.normalizedChart;
        const strippedInputChart = structuredClone(fullChart);
        strippedInputChart.input = { name: '', day: null, month: null, year: null, hour: null, gender: null };

        for (const [variant, chart] of [['full', fullChart], ['inputless-clone', strippedInputChart]]) {
            const directLtt = luuThaiTuePosition(chart, {
                view: { date: viewDate, timezone: 'Asia/Ho_Chi_Minh' },
                conventions: { yearBoundary: 'lunar_new_year' },
            });
            assert.equal(directLtt.status, 'SUPPORTED', `${label}/${variant}: viewing-year branch stays supported`);
            assert.ok(directLtt.branch && directLtt.palaceId, `${label}/${variant}: viewing-year branch preserved`);
            assert.equal(directLtt.functionId, null, `${label}/${variant}: uncertain natal functionId fail-closed`);
            assert.ok(
                directLtt.conventionReasons.includes('NATAL_CALENDAR_BOUNDARY_UNCERTAIN'),
                `${label}/${variant}: NATAL_CALENDAR_BOUNDARY_UNCERTAIN recorded`,
            );

            const ctx = createFortuneTimeContext(chart, {
                view: { date: viewDate, timezone: 'Asia/Ho_Chi_Minh' },
                conventions: {
                    ageConvention: 'lunar_year_difference_plus_one',
                    yearBoundary: 'lunar_new_year',
                    leapMonth: 'not_applied',
                },
                gender: 1,
                majorPeriod: { profile: 'iztro-pinned-menh-cuc-decadal' },
            });
            assert.equal(ctx.capabilities.dai_han_modern.status, 'UNRESOLVED', `${label}/${variant}: dai_han_modern UNRESOLVED`);
            assert.equal(ctx.capabilities.dai_han_modern.reason, 'NATAL_CALENDAR_BOUNDARY_UNCERTAIN');
            for (const id of ['thien_duc', 'nguyet_duc']) {
                assert.equal(ctx.capabilities[id].status, 'SUPPORTED', `${label}/${variant}: ${id} branch remains supported`);
                assert.ok(ctx.capabilities[id].branch, `${label}/${variant}: ${id} branch preserved`);
                assert.equal(ctx.capabilities[id].functionId, null, `${label}/${variant}: ${id} functionId fail-closed`);
                assert.equal(ctx.capabilities[id].reason, 'NATAL_CALENDAR_BOUNDARY_UNCERTAIN');
            }
            assert.equal(ctx.capabilities.luu_thai_tue.status, 'SUPPORTED');
            assert.ok(ctx.capabilities.luu_thai_tue.branch);
            assert.equal(ctx.capabilities.luu_thai_tue.functionId, null);
            assert.ok(ctx.capabilities.luu_thai_tue.conventionReasons.includes('NATAL_CALENDAR_BOUNDARY_UNCERTAIN'));
        }

        // buildTemporalEvaluation records LUU_THAI_TUE in CALENDAR_UNCERTAINTY.affectedLayers and nulls uncertain natalFunctionId
        const evalNatal = prepareTemporalEvaluationNatal({
            input: birth,
            chartDigest: chartDigest(fullChart),
            profile: LOCAL_PROFILE,
        });
        assert.equal(evalNatal.valid, true, `${label}: prepareTemporalEvaluationNatal`);
        const evaluation = buildTemporalEvaluation(evalNatal.handle, {
            schemaVersion: 'b3.temporal-evaluation-request/1',
            view: { date: viewDate, timezone: 'Asia/Ho_Chi_Minh' },
            conventions: { yearBoundary: 'lunar_new_year', ageConvention: 'lunar_year_difference_plus_one' },
        });
        const lttLayer = evaluation.layers.find((l) => l.layerId === 'LUU_THAI_TUE');
        assert.equal(lttLayer.candidates[0].natalFunctionMapping.functionId, null, `${label}: LTT natalFunctionMapping.functionId null`);
        for (const id of ['thien_duc', 'nguyet_duc']) {
            const star = evaluation.annualStars.find((s) => s.annualStarId === id);
            assert.equal(star.natalFunctionId, null, `${label}: ${id} natalFunctionId null`);
            assert.ok(star.reasonCodes.includes('NATAL_CALENDAR_BOUNDARY_UNCERTAIN'));
        }
        const calUnc = evaluation.signals.find((s) => s.kind === 'CALENDAR_UNCERTAINTY');
        assert.ok(calUnc, `${label}: CALENDAR_UNCERTAINTY signal present`);
        assert.ok(
            calUnc.affectedLayers.includes('LUU_THAI_TUE'),
            `${label}: LUU_THAI_TUE recorded in CALENDAR_UNCERTAINTY.affectedLayers`,
        );
        assert.deepEqual(datedEventProblems(evaluation), []);
    }
});
