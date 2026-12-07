// Wave 26 Deterministic Builder & Verifier for Anti 3 Phase 2 PR 1:
// Trung Châu 60 Tinh Hệ Semantic Engine, Palace Applicability & Vô Chính Diệu / D-5 Decision Package
// (`b3.research-wave26.trung-chau-60-and-vcd-d5/1`).
//
// Usage:
//   node docs/engineering/research-wave26/trung-chau-60-and-vcd-d5/build-and-verify.mjs
//   node docs/engineering/research-wave26/trung-chau-60-and-vcd-d5/build-and-verify.mjs --check

import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { convertB3 } from '../../../../backend/src/calendar/b3Calendar.js';
import { hourBranchIndex } from '../../../../backend/src/engine/hourBranch.js';
import { calculateTuVi } from '../../../../backend/src/engine/tuviRules.mjs';
import { normalizeChart } from '../../../../backend/src/engine/normalizeChart.js';
import { PALACE_FUNCTION_ORDER } from '../../../../backend/src/engine/palaceCatalog.js';
import { d5S1Trigger } from '../../../../backend/src/knowledge/semantics/domainContracts/d5VoChinhDieu.js';
import {
    SIXTY_SYSTEMS_SEMANTIC_CATALOG,
    SIXTY_SYSTEMS_SEMANTICS_GOVERNANCE_LOCKS,
    evaluateSixtySystemSemanticsOnPalace,
    evaluateAll12PalacesSixtySemantics,
    reconcile60TinhHeVs63Formations,
} from '../../../../backend/private/trungChau60/sixtySystemsSemanticsEngine.js';
import {
    PRIORITIZED_PALACES,
    PALACE_APPLICABILITY_PROFILES,
    evaluatePalaceSpecificTinhHeApplicability,
    summarizeTinhHeCoverageMatrix,
} from '../../../../backend/private/trungChau60/palaceApplicability60.js';
import {
    D5_BIJECTION_PROOF_RLITERAL_ZERO_REACHABLE,
    D5_SHARED_PREDICATE_CONTRACT_SPEC,
    D5_SHARED_PREDICATE_GOVERNANCE_LOCKS,
    evaluateD5SharedPredicate,
    evaluateD5All12PalacesBijectionAudit,
    verifyD5NegativeControls,
} from '../../../../backend/private/trungChau60/d5SharedPredicateSpec.js';
import {
    collectForbiddenEvaluativeKeys,
    verifyPublicToPrivateIsolationBoolean,
} from '../../research-wave24/formations-gaps-and-parity/build-and-verify.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = resolve(__dirname, '../../../..');
export const WAVE26_ARTIFACT_PATH = resolve(__dirname, 'wave26-trung-chau-60-and-vcd-d5.v1.json');
export const WAVE26_SCHEMA = 'b3.research-wave26.trung-chau-60-and-vcd-d5/1';

const EXTRA_FORBIDDEN_KEY_RX = /^(?:datedevent.*|when)$/i;

const BANNED_PRIVATE_PATTERNS = Object.freeze([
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
]);

const LOCAL_PATH_LEAK_RX = /(?:[A-Za-z]:\\|[A-Za-z]:\/(?:Users|Project|Windows|Program)|\/Users\/|\/home\/)/;

function compareStrings(a, b) {
    return a < b ? -1 : a > b ? 1 : 0;
}

function canonicalSort(value) {
    if (value === null || typeof value !== 'object') return value;
    if (Array.isArray(value)) return value.map(canonicalSort);
    return Object.fromEntries(
        Object.keys(value)
            .sort(compareStrings)
            .map((k) => [k, canonicalSort(value[k])])
    );
}

export function sha256Canonical(value) {
    return createHash('sha256')
        .update(JSON.stringify(canonicalSort(value)), 'utf8')
        .digest('hex');
}

function collectAllForbiddenKeys(value, pathLabel = '$', out = []) {
    collectForbiddenEvaluativeKeys(value, pathLabel, out);
    const walkExtra = (v, p) => {
        if (v === null || typeof v !== 'object') return;
        if (Array.isArray(v)) {
            v.forEach((item, idx) => walkExtra(item, `${p}[${idx}]`));
            return;
        }
        for (const k of Object.keys(v)) {
            const folded = k.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
            if (EXTRA_FORBIDDEN_KEY_RX.test(folded) || EXTRA_FORBIDDEN_KEY_RX.test(k)) {
                out.push(`${p}.${k}`);
            }
            walkExtra(v[k], `${p}.${k}`);
        }
    };
    walkExtra(value, pathLabel);
    return [...new Set(out)].sort(compareStrings);
}

function castEngineChart(input) {
    const b3 = convertB3({ day: input.day, month: input.month, year: input.year });
    if (!b3.ok || b3.calendar?.certainty !== 'COMPUTED') {
        throw new Error(`ENGINE_CAST_FAILED:${JSON.stringify(input)}`);
    }
    const ld = b3.lunar;
    const tv = calculateTuVi(
        ld.canIndex,
        ld.chiIndex,
        ld.lunarDay,
        ld.lunarMonth,
        hourBranchIndex(input.hour),
        input.gender,
        ld.isLeapMonth,
    );
    const normalized = normalizeChart({ tuviInfo: tv, lunarInfo: ld, input: { name: '', ...input } });
    if (!normalized.ok) {
        throw new Error(`NORMALIZE_CHART_FAILED:${JSON.stringify(input)}`);
    }
    return normalized;
}

// 12 verified ENGINE_CAST solar birth inputs covering all 12 Tử Vi branches (1..12),
// guaranteeing bijective coverage of all 144 (12x12) cells -> 60/60 Tinh Hệ (120 poles) + 12/12 VCD axes (24 poles).
const TWELVE_ORBIT_WITNESS_INPUTS = Object.freeze([
    { witnessId: 'W26_TV01_TY', input: { year: 1990, month: 3, day: 1, hour: 19, gender: 1 }, expectedTuViBranchId: 1 },
    { witnessId: 'W26_TV02_SUU', input: { year: 1992, month: 11, day: 25, hour: 21, gender: 1 }, expectedTuViBranchId: 2 },
    { witnessId: 'W26_TV03_DAN', input: { year: 1987, month: 3, day: 1, hour: 17, gender: 1 }, expectedTuViBranchId: 3 },
    { witnessId: 'W26_TV04_MAO', input: { year: 1984, month: 1, day: 10, hour: 2, gender: 1 }, expectedTuViBranchId: 4 },
    { witnessId: 'W26_TV05_THIN', input: { year: 1984, month: 1, day: 5, hour: 18, gender: 1 }, expectedTuViBranchId: 5 },
    { witnessId: 'W26_TV06_TY6', input: { year: 1984, month: 1, day: 10, hour: 22, gender: 1 }, expectedTuViBranchId: 6 },
    { witnessId: 'W26_TV07_NGO', input: { year: 1984, month: 1, day: 4, hour: 11, gender: 1 }, expectedTuViBranchId: 7 },
    { witnessId: 'W26_TV08_MUI', input: { year: 1984, month: 2, day: 1, hour: 15, gender: 1 }, expectedTuViBranchId: 8 },
    { witnessId: 'W26_TV09_THAN', input: { year: 1991, month: 2, day: 28, hour: 11, gender: 1 }, expectedTuViBranchId: 9 },
    { witnessId: 'W26_TV10_DAU', input: { year: 1984, month: 1, day: 3, hour: 14, gender: 1 }, expectedTuViBranchId: 10 },
    { witnessId: 'W26_TV11_TUAT', input: { year: 1984, month: 1, day: 20, hour: 6, gender: 1 }, expectedTuViBranchId: 11 },
    { witnessId: 'W26_TV12_HOI', input: { year: 1984, month: 1, day: 2, hour: 8, gender: 1 }, expectedTuViBranchId: 12 },
]);

const D5_TRIGGER_ENGINE_FIXTURES = Object.freeze([
    {
        fixtureId: 'D5_FX_01_TUTUC_OCCUPIED_NO_MATCH',
        input: { year: 1990, month: 3, day: 1, hour: 19, gender: 1 },
        expectedTrigger: 'NO_MATCH',
        expectedReason: 'MAIN_STAR_PRESENT',
        expectedReadings: { R_MAIN: 'OCCUPIED', R_SECTION: 'OCCUPIED', R_LITERAL: 'OCCUPIED' },
    },
    {
        fixtureId: 'D5_FX_02_TUTUC_VCD_RSECTION_OCCUPIED_UNRESOLVED',
        input: { year: 1984, month: 2, day: 1, hour: 6, gender: 1 },
        expectedTrigger: 'UNRESOLVED',
        expectedReason: 'D5_TRIGGER_READING_DISAGREES',
        expectedReadings: { R_MAIN: 'EMPTY', R_SECTION: 'OCCUPIED', R_LITERAL: 'OCCUPIED' },
    },
    {
        fixtureId: 'D5_FX_03_TUTUC_VCD_RSECTION_EMPTY_NO_MARKER_UNRESOLVED',
        input: { year: 1986, month: 1, day: 3, hour: 0, gender: 1 },
        expectedTrigger: 'UNRESOLVED',
        expectedReason: 'D5_TRIGGER_READING_DISAGREES',
        expectedReadings: { R_MAIN: 'EMPTY', R_SECTION: 'EMPTY_UNDER_CANDIDATE_ROSTER', R_LITERAL: 'OCCUPIED' },
    },
    {
        fixtureId: 'D5_FX_04_TUTUC_VCD_RSECTION_EMPTY_WITH_MARKER_UNRESOLVED',
        input: { year: 1986, month: 4, day: 16, hour: 6, gender: 1 },
        expectedTrigger: 'UNRESOLVED',
        expectedReason: 'D5_TRIGGER_READING_DISAGREES',
        expectedReadings: { R_MAIN: 'EMPTY', R_SECTION: 'EMPTY_UNDER_CANDIDATE_ROSTER', R_LITERAL: 'OCCUPIED' },
    },
]);

function runSyntheticBoundaryTriggerProbes(baseRealChart) {
    // Strictly isolated synthetic probes on cloned chart copies to prove d5S1Trigger MATCH & MARKER_ONLY_OPEN branches
    // alongside the real 93-star engine 0/518,400 R_LITERAL impossibility proof.
    const emptyClone = JSON.parse(JSON.stringify(baseRealChart));
    const tuTucEmpty = emptyClone.palaces.find((p) => p.functionId === 'tu_tuc');
    // Only remove non-major stars from a VCD tu_tuc so mainStarInventory(14) stays complete!
    tuTucEmpty.stars = [];
    tuTucEmpty.isTuan = false;
    tuTucEmpty.isTriet = false;
    const matchRes = d5S1Trigger(emptyClone);

    const markerClone = JSON.parse(JSON.stringify(emptyClone));
    const tuTucMarker = markerClone.palaces.find((p) => p.functionId === 'tu_tuc');
    tuTucMarker.stars = [{ starId: 'tuan', category: 'marker' }];
    tuTucMarker.isTuan = true;
    const markerRes = d5S1Trigger(markerClone);

    return {
        syntheticMatchBranchVerified:
            matchRes.trigger === 'MATCH'
            && matchRes.reason === null
            && matchRes.readings.R_LITERAL === 'EMPTY',
        syntheticMarkerOpenBranchVerified:
            markerRes.trigger === 'UNRESOLVED'
            && markerRes.reason === 'D5_MARKER_READING_OPEN'
            && markerRes.readings.R_LITERAL === 'MARKER_ONLY_OPEN',
        matchResult: matchRes,
        markerOnlyResult: markerRes,
    };
}

function scanPrivateModulesHygiene() {
    const newPrivateFiles = [
        'backend/private/trungChau60/sixtySystemsSemanticsEngine.js',
        'backend/private/trungChau60/palaceApplicability60.js',
        'backend/private/trungChau60/d5SharedPredicateSpec.js',
    ];
    const results = newPrivateFiles.map((relPath) => {
        const abs = resolve(REPO_ROOT, relPath);
        const rawBuf = readFileSync(abs);
        const text = rawBuf.toString('utf8');
        const crBytes = rawBuf.filter((b) => b === 0x0d).length;
        const lineCount = text.split('\n').length;
        const bannedHits = BANNED_PRIVATE_PATTERNS
            .filter(([, rx]) => rx.test(text))
            .map(([label]) => label);
        const localPathLeak = LOCAL_PATH_LEAK_RX.test(text);
        return {
            file: relPath,
            lineCount,
            under4500Lines: lineCount < 4500,
            crBytes,
            lfOnly: crBytes === 0,
            bannedPatternHits: bannedHits,
            localPathLeak,
            ok: lineCount < 4500 && crBytes === 0 && bannedHits.length === 0 && !localPathLeak,
        };
    });
    return {
        ok: results.every((r) => r.ok),
        files: results,
    };
}

export function buildWave26Artifact() {
    // 1. Cast 12 real ENGINE_CAST charts covering all 12 Tử Vi branches (144 bijective cells)
    const orbitCharts = TWELVE_ORBIT_WITNESS_INPUTS.map((w) => ({
        ...w,
        chart: castEngineChart(w.input),
    }));

    const seenSystemIds = new Set();
    const seenSystemPoles = new Set();
    const seenVcdAxisIds = new Set();
    const seenVcdPoles = new Set();
    let totalPopulatedCells = 0;
    let totalVcdCells = 0;
    let sys55VacuumVerified = false;
    let orbit6SelfReflectedCount = 0;
    let allLiveEvaluationsCleanKeys = true;

    const chartRunSummaries = [];

    for (const entry of orbitCharts) {
        const all12 = evaluateAll12PalacesSixtySemantics(entry.chart);
        const bijection12 = evaluateD5All12PalacesBijectionAudit(entry.chart);
        const thanApp = evaluatePalaceSpecificTinhHeApplicability(entry.chart, 'than');
        const phuMauApp = evaluatePalaceSpecificTinhHeApplicability(entry.chart, 'phu_mau');

        if (!all12.ok || all12.tuViBranchId !== entry.expectedTuViBranchId) {
            throw new Error(`ORBIT_WITNESS_MISMATCH:${entry.witnessId}:got=${all12.tuViBranchId}`);
        }
        if (!bijection12.ok || !bijection12.rLiteralUnreachableConfirmedOnChart) {
            throw new Error(`BIJECTION_AUDIT_FAILED:${entry.witnessId}`);
        }
        if (!thanApp.ok || !thanApp.thanOverlay) {
            throw new Error(`THAN_OVERLAY_FAILED:${entry.witnessId}`);
        }
        if (collectAllForbiddenKeys(all12).length > 0 || collectAllForbiddenKeys(bijection12).length > 0) {
            allLiveEvaluationsCleanKeys = false;
        }

        for (const p of all12.palaces) {
            if (p.classificationKind === 'STAR_SYSTEM') {
                totalPopulatedCells += 1;
                seenSystemIds.add(p.systemId);
                seenSystemPoles.add(`${p.systemId}:${p.poleKey}`);
                if (p.isVacuum) sys55VacuumVerified = true;
                if (p.isOrbit6SelfReflected) orbit6SelfReflectedCount += 1;
            } else if (p.classificationKind === 'VCD_AXIS') {
                totalVcdCells += 1;
                seenVcdAxisIds.add(p.vcdSystemId);
                seenVcdPoles.add(`${p.vcdSystemId}:${p.poleKey}`);
            }
        }

        chartRunSummaries.push({
            witnessId: entry.witnessId,
            input: entry.input,
            tuViBranchId: all12.tuViBranchId,
            orbitId: all12.orbitId,
            populatedPalaceCount: all12.populatedPalaceCount,
            vcdPalaceCount: all12.vcdPalaceCount,
            thanResolvedCanonicalPalaceId: thanApp.resolvedFunctionPalaceId,
            phuMauPalaceVariantStatus: phuMauApp.palaceVariantStatus,
            minAuxAnyPalace: bijection12.auxiliaryBijectionAudit.minAuxAnyPalace,
            allPalacesRLiteralOccupied: bijection12.auxiliaryBijectionAudit.allPalacesRLiteralOccupied,
        });
    }

    // 2. Semantic Engine Adversarial Controls
    const sampleChart = orbitCharts[0].chart;
    const semSpoofPub = evaluateSixtySystemSemanticsOnPalace(sampleChart, 'menh', { publication: 'RELEASED' });
    const semSpoofD3 = evaluateSixtySystemSemanticsOnPalace(sampleChart, 'menh', { d3Adopted: true });
    const uncertainChart = JSON.parse(JSON.stringify(sampleChart));
    uncertainChart.lunarYearUncertain = true;
    const semUncertainCal = evaluateSixtySystemSemanticsOnPalace(uncertainChart, 'menh');
    const semanticsAdversarialControlsPassed =
        semSpoofPub.ok === false && semSpoofPub.authoritySpoofingRejected === true
        && semSpoofD3.ok === false && semSpoofD3.authoritySpoofingRejected === true
        && semUncertainCal.ok === false && semUncertainCal.errorCode === 'LUNAR_YEAR_BOUNDARY_UNCERTAIN';

    // 3. Palace Applicability Matrix & 60-vs-63 Reconciliation
    const coverageSummary = summarizeTinhHeCoverageMatrix();
    const reconciliation60vs63 = reconcile60TinhHeVs63Formations();

    // 4. D-5 Trigger Engine-Cast Fixtures + Synthetic Boundary Probes + Negative Controls
    const d5FixtureCharts = D5_TRIGGER_ENGINE_FIXTURES.map((fx) => {
        const ch = castEngineChart(fx.input);
        const ev = evaluateD5SharedPredicate(ch, 'tu_tuc', { includeBijectionAudit: true });
        const trig = ev.readingTriplet.d5S1TriggerResult;
        const matchedExpectation =
            ev.ok === true
            && trig.trigger === fx.expectedTrigger
            && trig.reason === fx.expectedReason
            && trig.readings.R_MAIN === fx.expectedReadings.R_MAIN
            && trig.readings.R_SECTION === fx.expectedReadings.R_SECTION
            && trig.readings.R_LITERAL === fx.expectedReadings.R_LITERAL
            && ev.bijectionAudit?.rLiteralUnreachableConfirmedOnChart === true;
        return {
            fixtureId: fx.fixtureId,
            input: fx.input,
            branchId: ev.branchId,
            isVcd: ev.isVcd,
            hasTuanOrTrietMarker: ev.readingTriplet.hasTuanOrTrietMarker,
            trigger: trig.trigger,
            reason: trig.reason,
            readings: trig.readings,
            b3ContractStatus: ev.readingTriplet.b3ContractStatus,
            rLiteralUnreachableConfirmedOnChart: ev.bijectionAudit?.rLiteralUnreachableConfirmedOnChart ?? false,
            matchedExpectation,
            chart: ch,
        };
    });

    // Use fixture 3 (VCD tu_tuc) as base for isolated synthetic R_LITERAL=EMPTY & MARKER_ONLY_OPEN boundary verification
    const syntheticBoundaryProbes = runSyntheticBoundaryTriggerProbes(d5FixtureCharts[2].chart);

    const allRealCharts = [
        ...orbitCharts.map((e) => e.chart),
        ...d5FixtureCharts.map((f) => f.chart),
    ];
    const d5NegativeControls = verifyD5NegativeControls(allRealCharts);

    // Regression probes for SEC-01 / F2 / F3 (chart-level spoofed authority, out-of-range branchId,
    // calendarCertainty mismatch, incomplete major-star inventory, and explicit Lục/Vương preservation)
    const chartLevelSpoof = JSON.parse(JSON.stringify(sampleChart));
    chartLevelSpoof.d5Adopted = true;
    const d5ChartSpoofRes = evaluateD5SharedPredicate(chartLevelSpoof, 'tu_tuc');

    const outOfRangeBranchChart = JSON.parse(JSON.stringify(sampleChart));
    const tuTucOor = outOfRangeBranchChart.palaces.find((p) => p.functionId === 'tu_tuc');
    tuTucOor.branchId = 13;
    const d5OutOfRangeBranchRes = evaluateD5SharedPredicate(outOfRangeBranchChart, 'tu_tuc');

    const badCalCertChart = JSON.parse(JSON.stringify(sampleChart));
    badCalCertChart.calendarCertainty = 'BOUNDARY_UNCERTAIN';
    const d5BadCalCertRes = evaluateD5SharedPredicate(badCalCertChart, 'tu_tuc');

    const incompleteInvChart = JSON.parse(JSON.stringify(sampleChart));
    for (const p of incompleteInvChart.palaces) {
        p.stars = p.stars.filter((s) => s.starId !== 'tu_vi');
    }
    const d5IncompleteInvRes = evaluateD5SharedPredicate(incompleteInvChart, 'tu_tuc');

    const validD5Sample = evaluateD5SharedPredicate(sampleChart, 'tu_tuc');
    const lucVuongPreserved = Boolean(
        validD5Sample.ok === true
        && validD5Sample.schoolComparison.schools.trung_chau.luc_ban_trieu !== null
        && validD5Sample.schoolComparison.schools.trung_chau.vuong_dinh_chi !== null
    );

    const d5SecurityRegressionProbes = {
        chartLevelSpoofBlocked:
            d5ChartSpoofRes.ok === false
            && d5ChartSpoofRes.evaluationStatus === 'BLOCKED'
            && d5ChartSpoofRes.authoritySpoofingRejected === true,
        outOfRangeBranchRejectedWithoutThrow:
            d5OutOfRangeBranchRes.ok === false
            && d5OutOfRangeBranchRes.evaluationStatus === 'NOT_EVALUABLE'
            && d5OutOfRangeBranchRes.errorCode === 'INVALID_PALACE_BRANCH_ID',
        calendarCertaintyMismatchFailClosed:
            d5BadCalCertRes.ok === false
            && d5BadCalCertRes.evaluationStatus === 'UNRESOLVED'
            && d5BadCalCertRes.errorCode === 'LUNAR_YEAR_BOUNDARY_UNCERTAIN',
        incompleteMainStarInventoryFailClosed:
            d5IncompleteInvRes.ok === false
            && d5IncompleteInvRes.evaluationStatus === 'NOT_EVALUABLE'
            && d5IncompleteInvRes.errorCode === 'INCOMPLETE_MAIN_STAR_INVENTORY',
        trungChauLucAndVuongBothPreserved: lucVuongPreserved,
    };
    const allD5SecurityRegressionProbesPassed = Object.values(d5SecurityRegressionProbes).every(Boolean);

    // 5. Hygiene, Isolation & Forbidden Key Scans
    const privateModulesHygiene = scanPrivateModulesHygiene();
    const publicToPrivateIsolationVerified = verifyPublicToPrivateIsolationBoolean(REPO_ROOT);

    const payloadWithoutHash = {
        schema: WAVE26_SCHEMA,
        packageId: 'anti3-phase2-pr1-trung-chau-60-and-vcd-d5',
        governanceLocks: {
            status: 'INERT',
            publication: 'WITHHELD',
            editorialRelease: 'WITHHELD',
            interpretationAllowed: false,
            publicExposure: false,
            httpRoutes: false,
            scoring: 'NONE',
            netting: false,
            winner: null,
            winnerProfileId: null,
            sourceAuthentication: 'UNRESOLVED',
            rights: 'UNRESOLVED',
            expertVerified: false,
            d5AuthorityState: 'D5_NOT_ADOPTED',
            borrowedStarsMutateOccupancy: false,
            decisionOutcome: 'AI_ADVISORY_NO_OWNER_ADOPTION',
        },
        phaseASixtySystemsSemanticsVerification: {
            catalogSystemCount: SIXTY_SYSTEMS_SEMANTIC_CATALOG.systemCount,
            catalogVcdAxisCount: SIXTY_SYSTEMS_SEMANTIC_CATALOG.vcdAxisCount,
            catalogTotal12x12Cells: SIXTY_SYSTEMS_SEMANTIC_CATALOG.total12x12Cells,
            realEngineCastDistinctSystemsCovered: seenSystemIds.size,
            realEngineCastDistinctSystemPolesCovered: seenSystemPoles.size,
            realEngineCastDistinctVcdAxesCovered: seenVcdAxisIds.size,
            realEngineCastDistinctVcdPolesCovered: seenVcdPoles.size,
            totalPopulatedCellsEvaluated: totalPopulatedCells,
            totalVcdCellsEvaluated: totalVcdCells,
            totalBijectiveCellsEvaluated: totalPopulatedCells + totalVcdCells,
            sys55VacuumVerified,
            orbit6SelfReflectedPoleCount: orbit6SelfReflectedCount,
            all60SystemsAntiConcatenationVerified: SIXTY_SYSTEMS_SEMANTIC_CATALOG.systems.every((s) => s.relationalAxis.antiConcatenationVerified),
            all60SystemsReleaseReadyFalse: SIXTY_SYSTEMS_SEMANTIC_CATALOG.systems.every((s) => s.releaseReadiness.releaseReady === false),
            semanticsAdversarialControlsPassed,
            allLiveEvaluationsCleanKeys,
            orbitWitnessRuns: chartRunSummaries,
        },
        phaseAPalaceApplicabilityAndCoverage: {
            prioritizedPalaces: [...PRIORITIZED_PALACES],
            profileCount: Object.keys(PALACE_APPLICABILITY_PROFILES).length,
            blind60x12MultiplicationPrevented: coverageSummary.blind60x12MultiplicationPrevented,
            fiveSeparateMetrics: coverageSummary.fiveSeparateMetrics,
            perCanonicalPalaceBreakdown: coverageSummary.perCanonicalPalaceBreakdown,
            thanOverlayProfile: coverageSummary.thanOverlayProfile,
        },
        phaseA60Vs63OrthogonalReconciliation: {
            ok: reconciliation60vs63.ok,
            orthogonalDenominatorsVerified: reconciliation60vs63.orthogonalDenominatorsVerified,
            conflationAllowed: reconciliation60vs63.conflationAllowed,
            sharedIdentifierOverlapCount: reconciliation60vs63.sharedIdentifierOverlapCount,
            axisATrungChau60Topology: reconciliation60vs63.axisATrungChau60Topology,
            axisBSixtyThreeClassicalFormations: reconciliation60vs63.axisBSixtyThreeClassicalFormations,
        },
        phaseCD5VoChinhDieuDecisionAndPredicate: {
            contractCandidateId: D5_SHARED_PREDICATE_CONTRACT_SPEC.contractCandidateId,
            baseContractRef: D5_SHARED_PREDICATE_CONTRACT_SPEC.baseContractRef,
            d5AuthorityState: D5_SHARED_PREDICATE_GOVERNANCE_LOCKS.d5AuthorityState,
            separatedPredicateFacets: D5_SHARED_PREDICATE_CONTRACT_SPEC.separatedPredicateFacets,
            stemNonBorrowingRule: D5_SHARED_PREDICATE_CONTRACT_SPEC.stemNonBorrowingRule,
            requiredEvidenceCrosswalk: D5_SHARED_PREDICATE_CONTRACT_SPEC.requiredEvidenceCrosswalk,
            bijectionProof: D5_BIJECTION_PROOF_RLITERAL_ZERO_REACHABLE,
            engineCastTriggerFixtures: d5FixtureCharts.map(({ chart: _omitted, ...rest }) => rest),
            allEngineCastTriggerFixturesMatched: d5FixtureCharts.every((f) => f.matchedExpectation),
            syntheticBoundaryProbes: {
                syntheticMatchBranchVerified: syntheticBoundaryProbes.syntheticMatchBranchVerified,
                syntheticMarkerOpenBranchVerified: syntheticBoundaryProbes.syntheticMarkerOpenBranchVerified,
                matchTrigger: syntheticBoundaryProbes.matchResult.trigger,
                markerOnlyTrigger: syntheticBoundaryProbes.markerOnlyResult.trigger,
                markerOnlyReason: syntheticBoundaryProbes.markerOnlyResult.reason,
            },
            negativeControlVerification: {
                ok: d5NegativeControls.ok,
                chartsCheckedCount: d5NegativeControls.chartsCheckedCount,
                checkedPalaceCount: d5NegativeControls.checkedPalaceCount,
                vcdPalaceCheckedCount: d5NegativeControls.vcdPalaceCheckedCount,
                brightnessShiftWitnessCount: d5NegativeControls.brightnessShiftWitnessCount,
                controls: d5NegativeControls.controls,
                spoofProbeCount: d5NegativeControls.spoofProbeCount,
                hostileGetterBlockedWithoutInvocation: d5NegativeControls.hostileGetterBlockedWithoutInvocation,
                violations: d5NegativeControls.violations,
            },
            securityRegressionProbes: {
                allPassed: allD5SecurityRegressionProbesPassed,
                probes: d5SecurityRegressionProbes,
            },
        },
        hygieneAndIsolationChecks: {
            privateModulesHygiene,
            publicToPrivateIsolationVerified,
            moduleGovernanceLocksAligned:
                SIXTY_SYSTEMS_SEMANTICS_GOVERNANCE_LOCKS.status === 'INERT'
                && SIXTY_SYSTEMS_SEMANTICS_GOVERNANCE_LOCKS.publication === 'WITHHELD'
                && D5_SHARED_PREDICATE_GOVERNANCE_LOCKS.status === 'INERT'
                && D5_SHARED_PREDICATE_GOVERNANCE_LOCKS.publication === 'WITHHELD',
        },
    };

    const forbiddenKeyHits = collectAllForbiddenKeys(payloadWithoutHash);
    if (forbiddenKeyHits.length > 0) {
        throw new Error(`FORBIDDEN_EVALUATIVE_KEYS_DETECTED:${forbiddenKeyHits.join(',')}`);
    }

    const artifactSha256 = sha256Canonical(payloadWithoutHash);
    return canonicalSort({
        ...payloadWithoutHash,
        forbiddenEvaluativeKeysCount: 0,
        artifactSha256,
    });
}

export function verifyWave26Artifact(artifact) {
    const failures = [];
    const pA = artifact.phaseASixtySystemsSemanticsVerification;
    const pPal = artifact.phaseAPalaceApplicabilityAndCoverage;
    const pRec = artifact.phaseA60Vs63OrthogonalReconciliation;
    const pC = artifact.phaseCD5VoChinhDieuDecisionAndPredicate;
    const hyg = artifact.hygieneAndIsolationChecks;

    if (artifact.governanceLocks.status !== 'INERT') failures.push('LOCK_STATUS_NOT_INERT');
    if (artifact.governanceLocks.publication !== 'WITHHELD') failures.push('LOCK_PUBLICATION_NOT_WITHHELD');
    if (artifact.governanceLocks.interpretationAllowed !== false) failures.push('LOCK_INTERPRETATION_ALLOWED');
    if (artifact.governanceLocks.publicExposure !== false) failures.push('LOCK_PUBLIC_EXPOSURE');
    if (artifact.governanceLocks.httpRoutes !== false) failures.push('LOCK_HTTP_ROUTES');
    if (artifact.governanceLocks.scoring !== 'NONE') failures.push('LOCK_SCORING');
    if (artifact.governanceLocks.netting !== false) failures.push('LOCK_NETTING');
    if (artifact.governanceLocks.winner !== null || artifact.governanceLocks.winnerProfileId !== null) failures.push('LOCK_WINNER');

    if (pA.realEngineCastDistinctSystemsCovered !== 60) failures.push(`SYSTEMS_COVERED_${pA.realEngineCastDistinctSystemsCovered}`);
    if (pA.realEngineCastDistinctSystemPolesCovered !== 120) failures.push(`SYSTEM_POLES_${pA.realEngineCastDistinctSystemPolesCovered}`);
    if (pA.realEngineCastDistinctVcdAxesCovered !== 12) failures.push(`VCD_AXES_${pA.realEngineCastDistinctVcdAxesCovered}`);
    if (pA.realEngineCastDistinctVcdPolesCovered !== 24) failures.push(`VCD_POLES_${pA.realEngineCastDistinctVcdPolesCovered}`);
    if (!pA.sys55VacuumVerified) failures.push('SYS55_VACUUM_NOT_VERIFIED');
    if (pA.orbit6SelfReflectedPoleCount !== 8) failures.push(`ORBIT6_SELF_REFLECTED_${pA.orbit6SelfReflectedPoleCount}`);
    if (!pA.all60SystemsAntiConcatenationVerified) failures.push('ANTI_CONCAT_FAILED');
    if (!pA.all60SystemsReleaseReadyFalse) failures.push('RELEASE_READY_NOT_FALSE');
    if (!pA.semanticsAdversarialControlsPassed) failures.push('SEMANTICS_ADVERSARIAL_FAILED');
    if (!pA.allLiveEvaluationsCleanKeys) failures.push('LIVE_EVAL_FORBIDDEN_KEYS');

    if (!pPal.blind60x12MultiplicationPrevented) failures.push('BLIND_60X12_NOT_PREVENTED');
    if (pPal.fiveSeparateMetrics.releaseReadyCoverage.covered !== 0) failures.push('RELEASE_READY_NONZERO');
    if (pPal.fiveSeparateMetrics.publiclyServedCoverage.covered !== 0) failures.push('PUBLICLY_SERVED_NONZERO');

    if (!pRec.ok || !pRec.orthogonalDenominatorsVerified || pRec.sharedIdentifierOverlapCount !== 0) {
        failures.push('RECONCILIATION_60_VS_63_FAILED');
    }

    if (!pC.allEngineCastTriggerFixturesMatched) failures.push('D5_TRIGGER_FIXTURES_MISMATCH');
    if (!pC.syntheticBoundaryProbes.syntheticMatchBranchVerified) failures.push('D5_SYNTHETIC_MATCH_FAILED');
    if (!pC.syntheticBoundaryProbes.syntheticMarkerOpenBranchVerified) failures.push('D5_SYNTHETIC_MARKER_FAILED');
    if (!pC.negativeControlVerification.ok) failures.push('D5_NEGATIVE_CONTROLS_FAILED');
    if (!pC.securityRegressionProbes?.allPassed) failures.push('D5_SECURITY_REGRESSION_PROBES_FAILED');

    if (!hyg.privateModulesHygiene.ok) failures.push('PRIVATE_MODULES_HYGIENE_FAILED');
    if (hyg.publicToPrivateIsolationVerified?.passed !== true) failures.push('PUBLIC_TO_PRIVATE_ISOLATION_FAILED');
    if (!hyg.moduleGovernanceLocksAligned) failures.push('MODULE_LOCKS_MISALIGNED');
    if (artifact.forbiddenEvaluativeKeysCount !== 0) failures.push('FORBIDDEN_EVALUATIVE_KEYS_NONZERO');

    return { ok: failures.length === 0, failures };
}

function main() {
    const isCheck = process.argv.includes('--check');
    const built = buildWave26Artifact();
    const checkRes = verifyWave26Artifact(built);
    if (!checkRes.ok) {
        console.error(JSON.stringify({ ok: false, failures: checkRes.failures }, null, 2));
        process.exit(1);
    }

    const serialized = `${JSON.stringify(built, null, 2)}\n`;
    if (LOCAL_PATH_LEAK_RX.test(serialized)) {
        console.error('LOCAL_PATH_LEAK_DETECTED_IN_ARTIFACT');
        process.exit(1);
    }

    if (isCheck) {
        if (!existsSync(WAVE26_ARTIFACT_PATH)) {
            console.error(`MISSING_ARTIFACT:${WAVE26_ARTIFACT_PATH}`);
            process.exit(1);
        }
        const rawBuf = readFileSync(WAVE26_ARTIFACT_PATH);
        if (rawBuf.includes(0x0d)) {
            console.error('CRLF_DETECTED_IN_ARTIFACT');
            process.exit(1);
        }
        const existingText = rawBuf.toString('utf8');
        if (existingText !== serialized) {
            console.error('ARTIFACT_DRIFT_DETECTED');
            process.exit(1);
        }
        console.log(JSON.stringify({
            ok: true,
            mode: 'check',
            schema: WAVE26_SCHEMA,
            artifactSha256: built.artifactSha256,
            systemsCovered: built.phaseASixtySystemsSemanticsVerification.realEngineCastDistinctSystemsCovered,
            systemPolesCovered: built.phaseASixtySystemsSemanticsVerification.realEngineCastDistinctSystemPolesCovered,
            vcdAxesCovered: built.phaseASixtySystemsSemanticsVerification.realEngineCastDistinctVcdAxesCovered,
            vcdPolesCovered: built.phaseASixtySystemsSemanticsVerification.realEngineCastDistinctVcdPolesCovered,
            palaceSpecificCanonicalVariants: built.phaseAPalaceApplicabilityAndCoverage.fiveSeparateMetrics.palaceSpecificVariantCoverage.totalCanonical12PalaceVariants,
            reconciliation60vs63Ok: built.phaseA60Vs63OrthogonalReconciliation.ok,
            d5NegativeControlsOk: built.phaseCD5VoChinhDieuDecisionAndPredicate.negativeControlVerification.ok,
            forbiddenEvaluativeKeysCount: built.forbiddenEvaluativeKeysCount,
            publicToPrivateIsolationVerified: built.hygieneAndIsolationChecks.publicToPrivateIsolationVerified,
        }, null, 2));
        return;
    }

    writeFileSync(WAVE26_ARTIFACT_PATH, serialized, 'utf8');
    console.log(JSON.stringify({
        ok: true,
        mode: 'write',
        artifactPath: 'docs/engineering/research-wave26/trung-chau-60-and-vcd-d5/wave26-trung-chau-60-and-vcd-d5.v1.json',
        artifactSha256: built.artifactSha256,
        lineCount: serialized.split('\n').length,
    }, null, 2));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    main();
}
