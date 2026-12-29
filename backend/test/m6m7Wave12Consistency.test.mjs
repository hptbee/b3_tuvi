// Wave 12 Track H — Private M6/M7 Consistency & Public-Route Leak-Guard Test Suite.
// Verifies:
//   1. Strict PRIVATE & WITHHELD governance locks, immutability, determinism, and zero banned private surface.
//   2. Fail-closed adversarial input, prototype pollution, bare civil year, and authority-spoofing rejection.
//   3. Menh-Than-Cuc, 12-palace Tam Phuong Tu Chinh, Phuc-Tai-Quan triad, and live V3 runtime unit grounding.
//   4. Positive vs Countervailing evidence preservation (zero numeric netting/scoring, zero dropped adverse clauses).
//   5. Cross-school attribution, D-2/D-4/D-5 holds, unifiedEvidenceV2 parity, and live-authority sync drift detection.
//   6. Temporal uncertainty propagation under D-7 (Dai Van, Tieu Van, Luu Thai Tue, Luu Nien, zero dated events).
//   7. Committed Wave 12 JSON report digest parity.
//   8. Live HTTP & static frontend/backend public-route isolation leak-guards across /api/released-interpretations/v3,
//      /api/released-interpretations/v3/chart, /api/contextual-interpretations, /api/charts/generate, and /api/meanings/*.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { createApp } from '../src/app.js';
import { datedEventProblems } from '../src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import {
    M6M7_CONSISTENCY_AUDITOR_VERSION,
    M6M7_AUDITOR_GOVERNANCE_LOCKS,
    KNOWN_M6M7_GAP_CODES,
    DEFAULT_WAVE12_AUDIT_COHORT,
    FORBIDDEN_PUBLIC_LEAK_KEYS,
    auditM6M7ConsistencyOnChart,
    auditM6M7ConsistencyOnChartAsync,
    auditM6M7CohortConsistency,
    auditPublicPayloadForPrivateLeaks,
} from '../private/integrationHub/m6m7ConsistencyAuditor.js';
import {
    buildWave12ConsistencyReport,
    REPORT_PATH,
    REPORT_SCHEMA,
} from '../../docs/engineering/research-wave12/m6m7-private-consistency/build-and-verify.mjs';
import { verifyHistoricalJsonDigest } from '../../scripts/qa/liveReleaseInvariants.mjs';

const BACKEND_DIR = fileURLToPath(new URL('..', import.meta.url));
const REPO_ROOT = path.resolve(BACKEND_DIR, '..');

const deepFrozen = (value, seen = new WeakSet()) => {
    if (value === null || typeof value !== 'object' || seen.has(value)) return true;
    seen.add(value);
    return Object.isFrozen(value) && Object.values(value).every((child) => deepFrozen(child, seen));
};

const walkFiles = (dir) => {
    if (!fs.existsSync(dir)) return [];
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === 'build') return [];
        const full = path.join(dir, entry.name);
        return entry.isDirectory() ? walkFiles(full) : [full];
    });
};

async function startTestServer() {
    const app = createApp({ publicRateLimit: { max: 500, windowMs: 60_000 } });
    const server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    return {
        baseUrl: `http://127.0.0.1:${port}`,
        close: () => new Promise((resolve, reject) => server.close((err) => (err ? reject(err) : resolve()))),
    };
}

async function fetchJson(baseUrl, method, urlPath, body) {
    const res = await fetch(`${baseUrl}${urlPath}`, {
        method,
        headers: body !== undefined ? { 'Content-Type': 'application/json' } : {},
        body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    let json = null;
    try {
        json = JSON.parse(text);
    } catch {
        json = null;
    }
    return { status: res.status, text, json };
}

test('1: governance locks, immutability, and zero banned private surface on m6m7ConsistencyAuditor.js', () => {
    assert.equal(M6M7_CONSISTENCY_AUDITOR_VERSION, 'b3.private-m6m7-consistency-auditor/1');
    assert.equal(Object.isFrozen(M6M7_AUDITOR_GOVERNANCE_LOCKS), true);
    assert.equal(M6M7_AUDITOR_GOVERNANCE_LOCKS.publication, 'WITHHELD');
    assert.equal(M6M7_AUDITOR_GOVERNANCE_LOCKS.editorialRelease, 'WITHHELD');
    assert.equal(M6M7_AUDITOR_GOVERNANCE_LOCKS.interpretationAllowed, false);
    assert.equal(M6M7_AUDITOR_GOVERNANCE_LOCKS.publicExposure, false);
    assert.equal(M6M7_AUDITOR_GOVERNANCE_LOCKS.httpRoutes, false);
    assert.equal(M6M7_AUDITOR_GOVERNANCE_LOCKS.numericScoring, 'FORBIDDEN');
    assert.equal(M6M7_AUDITOR_GOVERNANCE_LOCKS.polarityNetting, 'FORBIDDEN');
    assert.equal(M6M7_AUDITOR_GOVERNANCE_LOCKS.datedEvents, 'FORBIDDEN');
    assert.equal(M6M7_AUDITOR_GOVERNANCE_LOCKS.d2HoldRelaxed, false);
    assert.equal(M6M7_AUDITOR_GOVERNANCE_LOCKS.d4HoldRelaxed, false);
    assert.equal(M6M7_AUDITOR_GOVERNANCE_LOCKS.d5HoldRelaxed, false);
    assert.equal(M6M7_AUDITOR_GOVERNANCE_LOCKS.d7HoldRelaxed, false);

    const src = fs.readFileSync(
        path.join(BACKEND_DIR, 'private', 'integrationHub', 'm6m7ConsistencyAuditor.js'),
        'utf8'
    );
    const bannedPatterns = [
        ['express', /\bexpress\b/],
        ['fetch(', /\bfetch\s*\(/],
        ['process.env', /process\.env/],
        ['console.', /console\./],
        ['localStorage', /\blocalStorage\b/],
        ['sessionStorage', /\bsessionStorage\b/],
        ['route-handler', /\b(?:app|router)\.(?:get|post|put|delete|patch|use|all)\s*\(/],
        ['network-or-proc-import', /(?:from|import)\s*['"](?:node:)?(?:http|https|net|child_process)(?:\/[^'"]*)?['"]/],
        ['require(', /\brequire\s*\(/],
        ['import(', /\bimport\s*\(/],
        ['createRequire', /\bcreateRequire\b/],
        ['eval(', /\beval\s*\(/],
        ['new Function(', /\bnew\s+Function\s*\(/],
        ['file-write', /\b(?:writeFile|writeFileSync|appendFile|appendFileSync|unlink|unlinkSync|mkdir|mkdirSync|rmSync|createWriteStream)\b/],
    ];
    for (const [label, rx] of bannedPatterns) {
        assert.equal(rx.test(src), false, `m6m7ConsistencyAuditor.js must not match banned pattern: ${label}`);
    }
});

test('2: fail-closed rejection of adversarial inputs, spoof flags, bare civil years, and hostile descriptors', () => {
    const validInput = DEFAULT_WAVE12_AUDIT_COHORT[0].input;

    // Proxy input
    const proxyInput = new Proxy({ ...validInput }, {});
    const proxyRes = auditM6M7ConsistencyOnChart(proxyInput);
    assert.equal(proxyRes.ok, false);
    assert.equal(proxyRes.reasonCode, 'INVALID_CHART_INPUT');
    assert.equal(deepFrozen(proxyRes), true);

    // Hostile getter descriptor
    const getterInput = { ...validInput };
    Object.defineProperty(getterInput, 'evil', { get: () => true, enumerable: true });
    const getterRes = auditM6M7ConsistencyOnChart(getterInput);
    assert.equal(getterRes.ok, false);
    assert.equal(getterRes.reasonCode, 'INVALID_CHART_INPUT');

    // Spoofed authority / governance bypass flags
    const spoofFlags = [
        { d4Adopted: true },
        { d7Adopted: true },
        { relaxD4Hold: true },
        { relaxD7Hold: true },
        { interpretationAllowed: true },
        { activateTemporal: true },
        { enableNumericalScoring: true },
        { enableDatedEventPrediction: true },
    ];
    for (const opt of spoofFlags) {
        const res = auditM6M7ConsistencyOnChart(validInput, opt);
        assert.equal(res.ok, false);
        assert.equal(res.reasonCode, 'AUTHORITY_SPOOFING_FORBIDDEN');
        assert.equal(res.publication, 'WITHHELD');
        assert.equal(res.interpretationAllowed, false);
        assert.ok(res.spoofedFlags.length > 0);
    }

    // Bare civil year forbidden for viewDate
    const bareNumberRes = auditM6M7ConsistencyOnChart(validInput, { viewDate: 2026 });
    assert.equal(bareNumberRes.ok, false);
    assert.equal(bareNumberRes.reasonCode, 'BARE_CIVIL_YEAR_FORBIDDEN');

    const bareYearObjRes = auditM6M7ConsistencyOnChart(validInput, { viewDate: { year: 2026 } });
    assert.equal(bareYearObjRes.ok, false);
    assert.equal(bareYearObjRes.reasonCode, 'BARE_CIVIL_YEAR_FORBIDDEN');

    // Invalid nominal age
    const badAgeRes = auditM6M7ConsistencyOnChart(validInput, { nominalAge: 0 });
    assert.equal(badAgeRes.ok, false);
    assert.equal(badAgeRes.reasonCode, 'INVALID_NOMINAL_AGE');
});

test('3: Menh-Than-Cuc, 12-palace Tam Phuong Tu Chinh, Phuc-Tai-Quan triad, and live V3 runtime unit grounding', async () => {
    // Test Mệnh-Thân co-located chart (W12-C03) and full Phúc-Tài-Quan triad chart (W12-C04)
    const coLocatedCase = DEFAULT_WAVE12_AUDIT_COHORT[2];
    const triadCase = DEFAULT_WAVE12_AUDIT_COHORT[3];

    const coRes = await auditM6M7ConsistencyOnChartAsync(coLocatedCase.input, { viewDate: coLocatedCase.viewDate });
    assert.equal(coRes.ok, true);
    assert.equal(deepFrozen(coRes), true);
    assert.equal(coRes.structuralLinkageAudit.ok, true);
    assert.equal(coRes.structuralLinkageAudit.menhThanCuc.coLocatedWithMenh, true);
    assert.equal(coRes.structuralLinkageAudit.menhThanCuc.governsNeverOccupiesOk, true);
    assert.equal(coRes.structuralLinkageAudit.tamPhuongTuChinh.palaceCount, 12);
    assert.equal(coRes.structuralLinkageAudit.tamPhuongTuChinh.all12PalacesVerified, true);
    assert.equal(coRes.structuralLinkageAudit.runtimeGrounding.allUnitsGroundedInChartAndRuntime, true);
    assert.equal(coRes.structuralLinkageAudit.runtimeGrounding.bridgeSynthesisParityOk, true);

    const triadRes = auditM6M7ConsistencyOnChart(triadCase.input, { viewDate: triadCase.viewDate });
    assert.equal(triadRes.ok, true);
    assert.equal(triadRes.structuralLinkageAudit.phucTaiQuan.triadCoveredCount, 3);
    assert.equal(triadRes.structuralLinkageAudit.phucTaiQuan.triadCoverageStatus, 'FULL_TRIAD_COVERED');
    assert.equal(triadRes.structuralLinkageAudit.phucTaiQuan.geometryOk, true);
    assert.equal(triadRes.structuralLinkageAudit.phucTaiQuan.unitAccountingOk, true);
    assert.ok(triadRes.structuralLinkageAudit.runtimeGrounding.servedUnitCount >= 5);

    // Deterministic digest across repeated invocations
    const triadRes2 = auditM6M7ConsistencyOnChart(triadCase.input, { viewDate: triadCase.viewDate });
    assert.equal(triadRes.auditDigest, triadRes2.auditDigest);
    assert.deepEqual(triadRes, triadRes2);
});

test('4: positive vs countervailing evidence preservation with zero numeric netting/scoring and zero dropped adverse clauses', () => {
    const samePalaceCase = DEFAULT_WAVE12_AUDIT_COHORT[0]; // W12-C01
    const crossPalaceCase = DEFAULT_WAVE12_AUDIT_COHORT[1]; // W12-C02

    const r1 = auditM6M7ConsistencyOnChart(samePalaceCase.input, { viewDate: samePalaceCase.viewDate });
    assert.equal(r1.ok, true);
    assert.equal(r1.countervailingAudit.ok, true);
    // Synced to the canonical 1,236-unit release counts (237 -> 1,236 transition; matches m6m7-consistency-report.v1.json).
    assert.equal(r1.countervailingAudit.countervailingCoverage.palaceLevelGroupCount, 7);
    assert.deepEqual(
        r1.countervailingAudit.countervailingCoverage.palaceLevelFunctionIds,
        ['menh', 'quan_loc', 'no_boc', 'thien_di', 'tai_bach', 'phu_the', 'huynh_de'],
    );
    assert.equal(r1.countervailingAudit.adversePreservation.allAdverseUnitsPreserved, true);
    assert.equal(r1.countervailingAudit.adversePreservation.droppedAdverseUnitIds.length, 0);
    assert.equal(r1.countervailingAudit.noNettingInvariant.nettingLocksOk, true);
    assert.equal(r1.countervailingAudit.noNettingInvariant.scoringFindingsCount, 0);

    const r2 = auditM6M7ConsistencyOnChart(crossPalaceCase.input, { viewDate: crossPalaceCase.viewDate });
    assert.equal(r2.ok, true);
    assert.equal(r2.countervailingAudit.polarityCounts.favourable, 29);
    assert.equal(r2.countervailingAudit.polarityCounts.unfavourable, 23);
    assert.equal(r2.countervailingAudit.polarityCounts.mixed, 27);
    assert.equal(r2.countervailingAudit.adversePreservation.totalAdverseUnits, 50);
    assert.equal(r2.countervailingAudit.adversePreservation.allAdverseUnitsPreserved, true);
    assert.equal(r2.countervailingAudit.countervailingCoverage.privateCountervailingRemediated, true);
    assert.equal(r2.countervailingAudit.countervailingCoverage.sharedRuntimeCountervailingSynced, true);
    assert.equal(r2.countervailingAudit.countervailingCoverage.palaceLevelGroupCount, 11);
    assert.equal(r2.countervailingAudit.countervailingCoverage.chartWideCountervailing.countervailingPairs.length, 1450);
    assert.ok(r2.countervailingAudit.countervailingCoverage.nonMenhTptcCountervailingPalaces.length > 0);
    assert.equal(r2.privateGapCodes.length, 0);
    assert.equal(r2.anti1SharedRuntimeGapCodes.length, 0);
    assert.equal(r2.detectedGapCodes.includes(KNOWN_M6M7_GAP_CODES.COUNTERVAILING_SCOPE_ASYMMETRY), false);
});

test('5: cross-school attribution, D-2/D-4/D-5 hold propagation, and Wave 14 live-authority sync verification', () => {
    const c2 = DEFAULT_WAVE12_AUDIT_COHORT[1];
    const res = auditM6M7ConsistencyOnChart(c2.input, { viewDate: c2.viewDate });
    assert.equal(res.ok, true);

    const cs = res.crossSchoolAndAuthorityAudit;
    assert.equal(cs.ok, true);
    assert.equal(cs.attribution.allUnitsAttributed, true);
    assert.equal(cs.attribution.crossSourceMergeForbidden, true);
    assert.equal(cs.holds.d2HoldPreserved, true);
    assert.equal(cs.holds.d4HoldPreserved, true);
    assert.equal(cs.holds.d5HoldPreserved, true);
    assert.equal(cs.holds.vcdOccupancyClean, true);
    assert.equal(cs.holds.allFormationConflictHoldsOpen, true);
    assert.equal(cs.crossSchoolAmbiguity.winnerProfileId, null);
    assert.equal(cs.crossSchoolAmbiguity.schoolSilentOverride, 'FORBIDDEN');
    assert.equal(cs.isolation.bridgeIsolationValid, true);
    assert.equal(cs.isolation.bridgeIsolated, true);
    assert.equal(cs.isolation.pipelineGovernanceOk, true);

    // Wave 14: live V3 authority syncs cleanly while CLOSED_DEFAULT experimental envelope and genuine holds stay closed
    assert.ok(cs.authorityParity.liveV3ActiveDecisionCount >= 20);
    assert.equal(cs.authorityParity.closedEnvelopePreserved, true);
    assert.equal(cs.authorityParity.unadoptedHoldsRemainBlocked, true);
    assert.equal(cs.authorityParity.liveAuthoritySynced, true);
    assert.equal(cs.authorityParity.driftedDomainCount, 0);
    assert.equal(res.detectedGapCodes.includes(KNOWN_M6M7_GAP_CODES.M6_BRIDGE_LIVE_AUTHORITY_SYNC_DRIFT), false);
    assert.equal(res.privateGapCodes.length, 0);
});

test('6: temporal uncertainty propagation under D-7 (Dai Van, Tieu Van, Luu Thai Tue, Luu Nien, Tet boundary, leap month)', () => {
    // 6a. 1990 leap month day 3 (DV-1 blocked window)
    const leapCase = DEFAULT_WAVE12_AUDIT_COHORT[5];
    const leapRes = auditM6M7ConsistencyOnChart(leapCase.input, { viewDate: leapCase.viewDate });
    assert.equal(leapRes.ok, true);
    assert.equal(leapRes.temporalBoundaryAudit.d7HoldAndPresentation.d7HoldEnforced, true);
    assert.equal(leapRes.temporalBoundaryAudit.d7HoldAndPresentation.zeroTemporalProse, true);
    assert.equal(leapRes.temporalBoundaryAudit.d7HoldAndPresentation.datedEventProblemsCount, 0);
    assert.equal(leapRes.temporalBoundaryAudit.crossEngineParity.pilotProjectionsComplete, true);
    assert.equal(leapRes.temporalBoundaryAudit.calendarUncertaintyDisclosures.natalInDays1To14LeapWindow, true);
    assert.equal(leapRes.temporalBoundaryAudit.calendarUncertaintyDisclosures.pilotDv1CanonicalStatus, 'UNSUPPORTED_CONVENTION');
    assert.equal(leapRes.temporalBoundaryAudit.calendarUncertaintyDisclosures.vocabularyBridgeVerified, true);
    assert.equal(leapRes.temporalBoundaryAudit.calendarUncertaintyDisclosures.privateBridgeD7MirrorOk, true);
    assert.equal(leapRes.temporalBoundaryAudit.verifiedPositions.daiVanClassicalDv1.branchId, null);
    assert.equal(leapRes.temporalBoundaryAudit.verifiedPositions.luuNienGeneric.resolution, 'UNRESOLVED');
    assert.equal(leapRes.temporalBoundaryAudit.verifiedPositions.luuNienGeneric.branchId, null);
    assert.equal(leapRes.privateGapCodes.length, 0);
    assert.equal(leapRes.anti1SharedRuntimeGapCodes.length, 0);
    assert.equal(leapRes.detectedGapCodes.includes(KNOWN_M6M7_GAP_CODES.D7_AUTHORITY_KEY_DRIFT), false);
    assert.equal(leapRes.detectedGapCodes.includes(KNOWN_M6M7_GAP_CODES.TEMPORAL_PILOT_PROJECTION_DROPS), false);
    assert.equal(leapRes.detectedGapCodes.includes(KNOWN_M6M7_GAP_CODES.TEMPORAL_LEAP_STATUS_VOCABULARY_DRIFT), false);

    // 6b. 1984 UTC+7/UTC+8 sensitive window disclosure
    const utcCase = DEFAULT_WAVE12_AUDIT_COHORT[4];
    const utcRes = auditM6M7ConsistencyOnChart(utcCase.input, { viewDate: utcCase.viewDate });
    assert.equal(utcRes.ok, true);
    assert.equal(utcRes.temporalBoundaryAudit.calendarUncertaintyDisclosures.natalYearIs1984UtcSensitive, true);
    assert.equal(utcRes.temporalBoundaryAudit.crossEngineParity.allCorePositionsAligned, true);

    // 6c. Pre-Tet (2026-02-16 -> lunar 2025 At Ty, branch 6) vs Tet day (2026-02-17 -> lunar 2026 Binh Ngo, branch 7)
    const tetCase = DEFAULT_WAVE12_AUDIT_COHORT[6];
    const preTet = auditM6M7ConsistencyOnChart(tetCase.input, { viewDate: { day: 16, month: 2, year: 2026 } });
    const onTet = auditM6M7ConsistencyOnChart(tetCase.input, { viewDate: { day: 17, month: 2, year: 2026 } });
    assert.equal(preTet.ok, true);
    assert.equal(onTet.ok, true);
    assert.equal(preTet.temporalBoundaryAudit.verifiedPositions.luuThaiTueLn1.viewingLunarYear, 2025);
    assert.equal(preTet.temporalBoundaryAudit.verifiedPositions.luuThaiTueLn1.branchId, 6);
    assert.equal(onTet.temporalBoundaryAudit.verifiedPositions.luuThaiTueLn1.viewingLunarYear, 2026);
    assert.equal(onTet.temporalBoundaryAudit.verifiedPositions.luuThaiTueLn1.branchId, 7);
    assert.equal(datedEventProblems(preTet).length, 0);
    assert.equal(datedEventProblems(onTet).length, 0);
});

test('7: 7-chart cohort audit invariants hold live and committed Wave 12 report passes historical self-digest integrity', () => {
    assert.equal(fs.existsSync(REPORT_PATH), true, 'm6m7-consistency-report.v1.json must exist');
    const rawCommitted = fs.readFileSync(REPORT_PATH);
    assert.equal(rawCommitted.includes(0x0d), false, 'm6m7-consistency-report.v1.json must be LF-only');
    const committed = JSON.parse(rawCommitted.toString('utf8'));
    const recomputed = buildWave12ConsistencyReport();

    // Historical snapshot integrity: self-digest and governance locks stay intact without pinning live file counts/digests.
    assert.equal(committed.schema, REPORT_SCHEMA);
    assert.equal(committed.governance.publication, 'WITHHELD');
    assert.equal(committed.governance.interpretationAllowed, false);
    assert.equal(committed.staticIsolation.staticIsolationPassed, true);
    assert.equal(committed.staticIsolation.privateImportOrAuditorRefHits.length, 0);
    assert.equal(committed.staticIsolation.auditorBannedPatternHits.length, 0);
    assert.equal(verifyHistoricalJsonDigest(committed, 'reportDigest', { mode: 'sortedJson' }).ok, true);
    assert.match(committed.cohortAuditDigest, /^[0-9a-f]{64}$/u);

    // Live Wave 12 report & cohort invariants remain 100% fail-closed.
    assert.equal(recomputed.schema, REPORT_SCHEMA);
    assert.equal(recomputed.governance.publication, 'WITHHELD');
    assert.equal(recomputed.governance.interpretationAllowed, false);
    assert.equal(recomputed.cohortSummary.cohortSize, DEFAULT_WAVE12_AUDIT_COHORT.length);
    assert.equal(recomputed.cohortSummary.allInvariantsPassed, true);
    assert.equal(recomputed.cohortSummary.totalInvariantViolations, 0);
    assert.equal(recomputed.cohortSummary.privateGapCount, 0);
    assert.equal(recomputed.cohortSummary.anti1SharedRuntimeGapCount, 0);
    assert.deepEqual(recomputed.cohortSummary.gapFrequency, {});
    assert.deepEqual(recomputed.cohortSummary.distinctPrivateGapCodesFound, []);
    assert.deepEqual(recomputed.cohortSummary.distinctAnti1SharedRuntimeGapCodesFound, []);
    assert.deepEqual(recomputed.cohortSummary.distinctGapCodesFound, []);
    for (const c of recomputed.cases) {
        assert.equal(c.ok, true);
        assert.equal(c.status, 'AUDITED_CLEAN');
        assert.deepEqual(c.detectedGapCodes, []);
    }
    assert.equal(recomputed.unifiedEvidenceV2CrossCheck.holds.D2, 'NOT_ADOPTED');
    assert.equal(recomputed.unifiedEvidenceV2CrossCheck.holds.D4, 'NOT_ADOPTED');
    assert.equal(recomputed.unifiedEvidenceV2CrossCheck.holds.D5, 'NOT_ADOPTED');
    assert.equal(recomputed.staticIsolation.staticIsolationPassed, true);
    assert.equal(recomputed.staticIsolation.privateImportOrAuditorRefHits.length, 0);
    assert.equal(recomputed.staticIsolation.auditorBannedPatternHits.length, 0);
    assert.equal(verifyHistoricalJsonDigest(recomputed, 'reportDigest', { mode: 'sortedJson' }).ok, true);

    // Direct cohort call parity against live recomputation
    const directCohort = auditM6M7CohortConsistency();
    assert.equal(directCohort.ok, true);
    assert.equal(verifyHistoricalJsonDigest(directCohort, 'cohortAuditDigest', { mode: 'sortedJson' }).ok, true);
    assert.equal(directCohort.cohortAuditDigest, recomputed.cohortAuditDigest);
});

test('8: strict live HTTP public-route isolation leak-guard across /api/released-interpretations/v3, /api/contextual-interpretations, /api/charts/generate, and /api/meanings/*', async () => {
    // 8a. Negative self-test: leak scanner must catch injected private M6/M7/temporal keys & schema strings
    const badLeakCheck = auditPublicPayloadForPrivateLeaks({
        ok: true,
        wave5ControlledSynthesis: { method: 'NONE' },
        daiVanPointer: { branchId: 7 },
        schema: 'b3.private-m6m7-consistency-auditor/1',
    }, '/synthetic-leak-test');
    assert.equal(badLeakCheck.ok, false);
    assert.ok(badLeakCheck.leakedKeyCount >= 2);
    assert.ok(badLeakCheck.leakedPatternCount >= 1);

    // 8b. Live Express HTTP route checks on real ENGINE_CAST charts
    const srv = await startTestServer();
    try {
        const chartA = DEFAULT_WAVE12_AUDIT_COHORT[0].input; // 1982-08-15 16:00 M (same-palace countervailing)
        const chartB = DEFAULT_WAVE12_AUDIT_COHORT[1].input; // 1992-11-03 00:00 F (8 served units, Menh VCD)

        // /api/charts/generate
        for (const input of [chartA, chartB]) {
            const gen = await fetchJson(srv.baseUrl, 'POST', '/api/charts/generate', { name: 'LeakGuard', ...input });
            assert.equal(gen.status, 200);
            assert.ok(gen.json?.normalizedChart?.ok);
            const scan = auditPublicPayloadForPrivateLeaks(gen.json, 'POST /api/charts/generate');
            assert.equal(scan.ok, true, `Leak detected on /api/charts/generate: ${JSON.stringify(scan)}`);
            assert.equal(datedEventProblems(gen.json).length, 0);
        }

        // /api/released-interpretations/v3 (served star+palace and unserved star+palace)
        const v3Served = await fetchJson(srv.baseUrl, 'POST', '/api/released-interpretations/v3', {
            input: chartB,
            selection: { starId: 'thien_tuong', palaceId: 'tai_bach' },
        });
        assert.equal(v3Served.status, 200);
        assert.equal(v3Served.json?.availability, 'released');
        const v3ServedScan = auditPublicPayloadForPrivateLeaks(v3Served.json, 'POST /api/released-interpretations/v3');
        assert.equal(v3ServedScan.ok, true, `Leak detected on /api/released-interpretations/v3: ${JSON.stringify(v3ServedScan)}`);

        const v3None = await fetchJson(srv.baseUrl, 'POST', '/api/released-interpretations/v3', {
            input: chartB,
            selection: { starId: 'tu_vi', palaceId: 'menh' },
        });
        assert.equal(v3None.status, 200);
        const v3NoneScan = auditPublicPayloadForPrivateLeaks(v3None.json, 'POST /api/released-interpretations/v3 (none)');
        assert.equal(v3NoneScan.ok, true);

        // /api/released-interpretations/v3/chart
        const v3Chart = await fetchJson(srv.baseUrl, 'POST', '/api/released-interpretations/v3/chart', {
            input: chartB,
        });
        assert.equal(v3Chart.status, 200);
        const v3ChartScan = auditPublicPayloadForPrivateLeaks(v3Chart.json, 'POST /api/released-interpretations/v3/chart');
        assert.equal(v3ChartScan.ok, true, `Leak detected on /api/released-interpretations/v3/chart: ${JSON.stringify(v3ChartScan)}`);

        // /api/contextual-interpretations
        const ctxRes = await fetchJson(srv.baseUrl, 'POST', '/api/contextual-interpretations', {
            name: 'LeakGuard',
            ...chartB,
        });
        assert.equal(ctxRes.status, 200);
        const ctxScan = auditPublicPayloadForPrivateLeaks(ctxRes.json, 'POST /api/contextual-interpretations');
        assert.equal(ctxScan.ok, true, `Leak detected on /api/contextual-interpretations: ${JSON.stringify(ctxScan)}`);

        // /api/meanings/* (strictly 403 INTERPRETATION_WITHHELD)
        const mGet = await fetchJson(srv.baseUrl, 'GET', '/api/meanings/tu_vi');
        assert.equal(mGet.status, 403);
        assert.equal(mGet.json?.code, 'INTERPRETATION_WITHHELD');
        assert.equal(auditPublicPayloadForPrivateLeaks(mGet.json, 'GET /api/meanings/tu_vi').ok, true);

        const mPost = await fetchJson(srv.baseUrl, 'POST', '/api/meanings/query', { starId: 'tu_vi', palaceId: 'menh' });
        assert.equal(mPost.status, 403);
        assert.equal(mPost.json?.code, 'INTERPRETATION_WITHHELD');
        assert.equal(auditPublicPayloadForPrivateLeaks(mPost.json, 'POST /api/meanings/query').ok, true);

        // Verify none of FORBIDDEN_PUBLIC_LEAK_KEYS appear as raw substrings in any public JSON body
        const publicTexts = [v3Served.text, v3None.text, v3Chart.text, ctxRes.text, mGet.text, mPost.text];
        for (const key of FORBIDDEN_PUBLIC_LEAK_KEYS) {
            for (const bodyText of publicTexts) {
                assert.equal(bodyText.includes(`"${key}"`), false, `Forbidden private key "${key}" found in public HTTP response`);
            }
        }
    } finally {
        await srv.close();
    }

    // 8c. Static backend/src, frontend/src, server.js, and Dockerfile isolation
    const staticTargets = [
        ...walkFiles(path.join(BACKEND_DIR, 'src')),
        ...walkFiles(path.join(REPO_ROOT, 'frontend', 'src')),
        path.join(BACKEND_DIR, 'server.js'),
        path.join(REPO_ROOT, 'deploy', 'backend.Dockerfile'),
    ];
    const synthRouteAbs = path.join(BACKEND_DIR, 'src', 'routes', 'structuralSynthesisRoutes.js');
    for (const filePath of staticTargets) {
        if (!fs.existsSync(filePath)) continue;
        const lines = fs.readFileSync(filePath, 'utf8').split('\n').filter((line) => /\bm6m7ConsistencyAuditor\b/.test(line));
        if (!lines.length) continue;
        // Exempt only the defensive leak-guard regex literal in structuralSynthesisRoutes.js FORBIDDEN_PUBLIC_LEAK_SCHEMA_PATTERNS.
        if (filePath === synthRouteAbs && lines.every((line) => /^\s*\/m6m7ConsistencyAuditor\/i,?\s*$/.test(line))) continue;
        assert.fail(`Public/frontend/server/Docker file must not reference m6m7ConsistencyAuditor: ${filePath}`);
    }
});
