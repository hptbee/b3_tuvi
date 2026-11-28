#!/usr/bin/env node
// Wave 25 Cohort 3 (`[Anti3][Synthesis]`) — Workstream E (E01–E10) Controlled Synthesis Correctness Builder & Verifier
// (`b3.research-wave25.controlled-synthesis-correctness/1`).
// Purely private/withheld diagnostic verification: zero edits to backend/src/** or integrationHub/{index,m6EvidenceBridge,wholeChartPipeline}.js,
// zero activation of D-2/D-3/D-4/D-5/D-7, scoring strictly NONE, netting strictly false,
// winnerProfileId strictly null, universalPrecedence strictly false.

import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { convertB3, isB3LunarYearUncertain } from '../../../../backend/src/calendar/b3Calendar.js';
import { activeDecisions } from '../../../../backend/src/knowledge/semantics/domainContracts/authority.js';
import { DK } from '../../../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import { castLocalChart } from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import { datedEventProblems } from '../../../../backend/src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import { defaultV3Release } from '../../../../backend/src/knowledge/v3Release/v3Runtime.js';
import { checkMarkdownFile } from '../../../../scripts/check-doc-links.mjs';

import {
    CONTROLLED_SYNTHESIS_AXIS_CONTRACTS,
    CONTROLLED_SYNTHESIS_CONCLUSION_CATEGORIES,
    CONTROLLED_SYNTHESIS_RULE_CONTRACTS,
    PARTIAL_AND_BLOCKED_REMAINING_GATES,
    WAVE23_D03_HANDOFF_PIN,
    WAVE24_EVIDENCE_1001_PIN,
    WAVE25_CONTROLLED_SYNTHESIS_CORRECTNESS_SCHEMA,
    auditControlledSynthesisDiagnostic,
    auditWave25ControlledSynthesisCorrectness,
    buildCanonicalSynthesisClaimIdentity,
    buildControlledSynthesisDiagnostic,
    deduplicateSynthesisClaims,
    evaluateControlledSynthesisAxes,
    evaluateControlledSynthesisRule,
    evaluateWave25ControlledSynthesisCorrectness,
    runWave25AdversarialClaimDedupChecks,
} from '../../../../backend/private/integrationHub/controlledSynthesisDiagnostic.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export const REPO_ROOT = resolve(__dirname, '../../../..');
export const ARTIFACT_PATH = resolve(__dirname, 'wave25-controlled-synthesis-correctness.v1.json');
export const README_PATH = resolve(__dirname, 'README.md');
export const ENGINE_PATH = resolve(REPO_ROOT, 'backend/private/integrationHub/controlledSynthesisDiagnostic.js');
export const HELPER_PATH = resolve(REPO_ROOT, 'backend/private/integrationHub/controlledSynthesisWave25.js');
export const TEST_PATH = resolve(REPO_ROOT, 'backend/test/anti3Wave25ControlledSynthesisCorrectness.test.mjs');
export const WAVE23_HANDOFF_PATH = resolve(REPO_ROOT, WAVE23_D03_HANDOFF_PIN.handoffPath);
export const WAVE24_EVIDENCE_1001_PATH = resolve(REPO_ROOT, WAVE24_EVIDENCE_1001_PIN.handoffPath);
export const ARTIFACT_SCHEMA = 'b3.research-wave25.controlled-synthesis-correctness/1';

const LOCAL_PATH_LEAK_RE =
    /(?<![a-zA-Z0-9+.-])[A-Za-z]:[\\/]|[\\/](?:Users|home|root)[\\/]|file:\/\/|\\\\[A-Za-z0-9._-]+[\\/]/u;

const FORBIDDEN_EVALUATIVE_KEY_TOKENS = new Set([
    'score', 'scores', 'numericscore',
    'weight', 'weights', 'weighting',
    'rank', 'ranks', 'ranking',
    'rate', 'rates', 'rating', 'ratings', 'ratio', 'ratios',
    'pct', 'percent', 'percentage', 'percentages',
    'point', 'points', 'prob', 'probability',
    'confidence', 'strength',
    'netpolarity', 'fortune', 'meaning', 'prose', 'advice',
    'datedevent', 'deathdate', 'eventdate', 'eventdates', 'eventday',
    'marriagedate', 'occursat', 'occurson', 'predicteddate', 'predictedevent', 'predictiondate', 'when',
]);

function canonicalSort(value) {
    if (value === null || typeof value !== 'object') return value;
    if (Array.isArray(value)) return value.map(canonicalSort);
    return Object.fromEntries(Object.keys(value).sort().map((k) => [k, canonicalSort(value[k])]));
}

export function sha256Canonical(value) {
    return createHash('sha256').update(JSON.stringify(canonicalSort(value)), 'utf8').digest('hex');
}

function sha256Lf(text) {
    return createHash('sha256').update(String(text).replaceAll('\r\n', '\n'), 'utf8').digest('hex');
}

export function collectForbiddenArtifactKeys(value, pathLabel = '$', out = []) {
    if (value === null || typeof value !== 'object') return out;
    if (Array.isArray(value)) {
        value.forEach((item, idx) => collectForbiddenArtifactKeys(item, `${pathLabel}[${idx}]`, out));
        return out;
    }
    for (const key of Object.keys(value)) {
        const folded = key.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
        const tokens = key.replace(/([a-z0-9])([A-Z])/g, '$1_$2').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
        if (FORBIDDEN_EVALUATIVE_KEY_TOKENS.has(folded) || tokens.some((tok) => FORBIDDEN_EVALUATIVE_KEY_TOKENS.has(tok))) {
            out.push(`${pathLabel}.${key}`);
        }
        collectForbiddenArtifactKeys(value[key], `${pathLabel}.${key}`, out);
    }
    return out;
}

export function checkLfAndPathHygiene(absPath) {
    if (!existsSync(absPath)) {
        return { exists: false, crlfClean: false, singleTrailingLf: false, noLocalPathLeak: false, lineCount: 0, under4500Lines: false, passed: false };
    }
    const buf = readFileSync(absPath);
    const crlfClean = !buf.includes(0x0d);
    const singleTrailingLf = buf.at(-1) === 0x0a && buf.at(-2) !== 0x0a;
    const text = buf.toString('utf8');
    const noLocalPathLeak = !LOCAL_PATH_LEAK_RE.test(text);
    const lineCount = text.split('\n').length - 1;
    const under4500Lines = lineCount < 4500;
    return {
        exists: true,
        crlfClean,
        singleTrailingLf,
        noLocalPathLeak,
        lineCount,
        under4500Lines,
        passed: crlfClean && singleTrailingLf && noLocalPathLeak && under4500Lines,
    };
}

function loadAndVerifyPinnedBaselines() {
    const d03Doc = JSON.parse(readFileSync(WAVE23_HANDOFF_PATH, 'utf8'));
    const { packageSha256: d03PkgSha, ...d03Rest } = d03Doc;
    const d03ComputedSha = sha256Lf(canonicalJson(d03Rest));

    const w24Doc = JSON.parse(readFileSync(WAVE24_EVIDENCE_1001_PATH, 'utf8'));
    const { packageSha256: w24PkgSha, ...w24Rest } = w24Doc;
    const w24ComputedSha = sha256Lf(canonicalJson(w24Rest));

    return {
        d03Doc,
        w24Doc,
        d03PackageShaMatchesPin: d03PkgSha === WAVE23_D03_HANDOFF_PIN.packageSha256 && d03ComputedSha === d03PkgSha,
        w24PackageShaMatchesPin: w24PkgSha === WAVE24_EVIDENCE_1001_PIN.packageSha256 && w24ComputedSha === w24PkgSha,
    };
}

function buildSectionE01(baselines) {
    const sampleCorrectness = evaluateWave25ControlledSynthesisCorrectness(
        { year: 1990, month: 6, day: 15, hour: 8, gender: 1 },
        { v3Runtime: defaultV3Release }
    );
    const sampleAudit = auditWave25ControlledSynthesisCorrectness(sampleCorrectness);
    const dispositions = CONTROLLED_SYNTHESIS_RULE_CONTRACTS.map((rc) => {
        const d = sampleCorrectness.ruleDispositionsById[rc.ruleId];
        return {
            ruleId: rc.ruleId,
            axisId: rc.axisId,
            provenanceTier: rc.provenanceTier,
            implementationStatus: d.implementationStatus,
            executableDisposition: d.executableDisposition,
            eligibleAsSynthesisConclusion: d.eligibleAsSynthesisConclusion,
            activated: d.activated,
            contractConclusionCategory: d.contractConclusionCategory,
            computedConclusionCategory: d.conclusionCategory,
            epistemicState: d.epistemicState,
            remainingGates: d.remainingGates,
        };
    });

    const passed = (
        baselines.d03PackageShaMatchesPin
        && baselines.w24PackageShaMatchesPin
        && sampleCorrectness.ok === true
        && sampleAudit.ok === true
        && sampleCorrectness.claimedActivatedCount === 0
        && CONTROLLED_SYNTHESIS_AXIS_CONTRACTS.length === 7
        && CONTROLLED_SYNTHESIS_RULE_CONTRACTS.length === 18
        && sampleCorrectness.ruleImplementationStatusSummary.IMPLEMENTED === 5
        && sampleCorrectness.ruleImplementationStatusSummary.PARTIAL === 8
        && sampleCorrectness.ruleImplementationStatusSummary.BLOCKED_BY_GATE === 5
        && sampleCorrectness.eligibleSynthesisConclusionCount === 5
        && sampleCorrectness.partialOrBlockedInEligibleCount === 0
    );

    return {
        d03PackageSha256: WAVE23_D03_HANDOFF_PIN.packageSha256,
        w24Evidence1001PackageSha256: WAVE24_EVIDENCE_1001_PIN.packageSha256,
        d03PackageShaMatchesPin: baselines.d03PackageShaMatchesPin,
        w24PackageShaMatchesPin: baselines.w24PackageShaMatchesPin,
        totalAxesCount: 7,
        totalRulesCount: 18,
        claimedActivatedCount: 0,
        ruleImplementationStatusSummary: sampleCorrectness.ruleImplementationStatusSummary,
        dispositionCounts: sampleCorrectness.dispositionCounts,
        perRuleDispositionTable18: dispositions,
        passed,
    };
}

function buildSectionE02ToE06AxesAndCategories() {
    const coRes = evaluateWave25ControlledSynthesisCorrectness({ year: 1974, month: 1, day: 1, hour: 0, gender: 1 });
    const distinctThan = evaluateWave25ControlledSynthesisCorrectness({ year: 1974, month: 1, day: 1, hour: 2, gender: 1 });
    const vcdChart = evaluateWave25ControlledSynthesisCorrectness({ year: 1984, month: 1, day: 2, hour: 10, gender: 1 });
    const phuPhaChart = evaluateWave25ControlledSynthesisCorrectness({ year: 1977, month: 6, day: 23, hour: 8, gender: 1 });
    const female85 = evaluateWave25ControlledSynthesisCorrectness({ year: 1985, month: 6, day: 15, hour: 8, gender: -1 });
    const female74 = evaluateWave25ControlledSynthesisCorrectness({ year: 1974, month: 1, day: 1, hour: 10, gender: -1 });
    const giapDay = evaluateWave25ControlledSynthesisCorrectness({ year: 1984, month: 6, day: 15, hour: 12, gender: 1 });
    const tatAchChart = evaluateWave25ControlledSynthesisCorrectness({ year: 1974, month: 1, day: 1, hour: 18, gender: 1 });
    const yearUnc = evaluateWave25ControlledSynthesisCorrectness({ year: 2117, month: 2, day: 1, hour: 10, gender: 1 });
    const nonNatal = evaluateWave25ControlledSynthesisCorrectness({ year: 1974, month: 1, day: 1, hour: 0, gender: 1 }, { periodScope: 'DAI_HAN' });

    const e02MenhThanAndTriad = (
        coRes.axesEval.axesById['SYNTH-AX-01'].menhThanCoResident === true
        && distinctThan.axesEval.axesById['SYNTH-AX-01'].menhThanCoResident === false
        && distinctThan.axesEval.rulesById['R-AX01-03'].structuralFacts.offsetFromMenh === 2
        && vcdChart.axesEval.rulesById['R-AX02-01'].structuralFacts.isMenhVcd === true
        && vcdChart.axesEval.rulesById['R-AX02-01'].structuralFacts.vcdOppositeStarsBorrowedIntoMenh === false
        && vcdChart.partialStructuralEvaluationsById['R-AX02-01'].structuralAdditions.oppositeStarsCopiedIntoMenh === false
        && phuPhaChart.axesEval.rulesById['R-AX02-03'].structuralFacts.bothTuongAndSatInMenhTptcViaPhuOrPha === true
        && coRes.axesEval.rulesById['R-AX01-02'].schoolPositions.length === 4
        && coRes.axesEval.rulesById['R-AX01-02'].winnerProfileId === null
    );

    const e03PhucDienAndPhuTu = (
        coRes.partialStructuralEvaluationsById['R-AX03-01'].structuralAdditions.dienTrachInPhucDucTptc === false
        && coRes.axesEval.rulesById['R-AX03-01'].structuralFacts.phucTaiConflatedWithPhucDien === false
        && coRes.axesEval.rulesById['R-AX03-02'].implementationStatus === 'BLOCKED_BY_GATE'
        && coRes.axesEval.rulesById['R-AX03-02'].structuralFacts.transitiveStarMerge === false
        && coRes.axesEval.rulesById['R-AX03-03'].conclusionCategory === 'UNRESOLVED_PRECEDENCE'
        && female85.partialStructuralEvaluationsById['R-AX04-01'].structuralAdditions.tuTucIsolationAndVoidMarkers.includes('qua_tu')
        && female85.partialStructuralEvaluationsById['R-AX04-01'].structuralAdditions.d5TuTucBorrowingApplied === false
        && female74.axesEval.rulesById['R-AX04-01'].structuralFacts.femaleEditionSplitTriggered === true
        && female74.axesEval.rulesById['R-AX04-01'].structuralFacts.fertilityPredictionAllowed === false
        && female74.axesEval.rulesById['R-AX04-02'].structuralFacts.crossPalaceStarProjection === false
    );

    const e04DiNoAndPhuHuynh = (
        coRes.axesEval.rulesById['R-AX05-01'].structuralFacts.crossPalaceStarTransfer === false
        && coRes.axesEval.rulesById['R-AX05-01'].structuralFacts.thienThuongAtNoBoc === true
        && female74.partialStructuralEvaluationsById['R-AX05-02'].structuralAdditions.thienDiGeneralizedToNoBoc === false
        && female74.partialStructuralEvaluationsById['R-AX05-02'].structuralAdditions.modernEmployerHrPredictionAllowed === false
        && giapDay.axesEval.rulesById['R-AX06-01'].implementationStatus === 'BLOCKED_BY_GATE'
        && giapDay.axesEval.rulesById['R-AX06-01'].structuralFacts.physiognomy1607Quarantined === true
        && giapDay.axesEval.rulesById['R-AX06-01'].structuralFacts.parentMortalityPredictionAllowed === false
        && giapDay.axesEval.rulesById['R-AX06-02'].structuralFacts.isExactGiapMenhPair === true
    );

    const e05TatAchAndZeroMedicalPredictions = (
        tatAchChart.partialStructuralEvaluationsById['R-AX07-01'].structuralAdditions.thienSuAtTatAch === true
        && tatAchChart.partialStructuralEvaluationsById['R-AX07-01'].structuralAdditions.medicalDiagnosisAllowed === false
        && tatAchChart.partialStructuralEvaluationsById['R-AX07-01'].structuralAdditions.mortalityPredictionAllowed === false
        && tatAchChart.partialStructuralEvaluationsById['R-AX07-01'].structuralAdditions.fertilityPredictionAllowed === false
        && tatAchChart.axesEval.rulesById['R-AX07-02'].implementationStatus === 'BLOCKED_BY_GATE'
        && tatAchChart.axesEval.rulesById['R-AX07-02'].epistemicState === 'UNKNOWN'
        && tatAchChart.axesEval.rulesById['R-AX07-03'].implementationStatus === 'BLOCKED_BY_GATE'
        && tatAchChart.axesEval.rulesById['R-AX07-03'].epistemicState === 'NOT_EVALUATED'
    );

    const emittedCats = new Set(coRes.axesEval.rules.map((r) => r.conclusionCategory));
    const all7Emitted = CONTROLLED_SYNTHESIS_CONCLUSION_CATEGORIES.every((c) => emittedCats.has(c));
    const e06CategoriesAndEligibility = (
        all7Emitted
        && coRes.partialOrBlockedInEligibleCount === 0
        && coRes.eligibleSynthesisConclusions.every((c) => c.implementationStatus === 'IMPLEMENTED')
        && yearUnc.eligibleSynthesisConclusionCount === 0
        && nonNatal.eligibleSynthesisConclusionCount === 0
        && isB3LunarYearUncertain({ year: 2117, month: 2, day: 1 }) === true
        && convertB3({ year: 1967, month: 7, day: 7 }).calendar.certainty === 'BOUNDARY_UNCERTAIN'
    );

    return {
        e02MenhThanAndTriad,
        e03PhucDienAndPhuTu,
        e04DiNoAndPhuHuynh,
        e05TatAchAndZeroMedicalPredictions,
        e06CategoriesAndEligibility,
        conclusionCategoryAuditSample: coRes.conclusionCategoryAudit,
        passed: e02MenhThanAndTriad && e03PhucDienAndPhuTu && e04DiNoAndPhuHuynh && e05TatAchAndZeroMedicalPredictions && e06CategoriesAndEligibility,
    };
}

function buildSectionE07E08DedupAndNonNetting() {
    const core = runWave25AdversarialClaimDedupChecks(buildCanonicalSynthesisClaimIdentity, deduplicateSynthesisClaims);
    const fullDiag = buildControlledSynthesisDiagnostic({ year: 1984, month: 5, day: 10, hour: 8, gender: 1 }, { v3Runtime: defaultV3Release });
    const diagAudit = auditControlledSynthesisDiagnostic(fullDiag);
    const passed = core.passed && fullDiag.ok === true && diagAudit.ok === true;
    return {
        ...core,
        fullDiagnosticAuditPassed: diagAudit.ok,
        passed,
    };
}

function buildSectionE09PartialRulesAndBlockedGates() {
    const sample = evaluateWave25ControlledSynthesisCorrectness({ year: 1974, month: 1, day: 1, hour: 0, gender: 1 });
    const partialIds = ['R-AX01-01', 'R-AX01-02', 'R-AX02-01', 'R-AX02-02', 'R-AX03-01', 'R-AX04-01', 'R-AX05-02', 'R-AX07-01'];
    const blockedIds = ['R-AX03-02', 'R-AX03-03', 'R-AX06-01', 'R-AX07-02', 'R-AX07-03'];

    const all8PartialEvaluated = partialIds.every((id) => {
        const pe = sample.partialStructuralEvaluationsById[id];
        return pe && pe.evaluated === true && pe.structuralAdditions && pe.remainingGates && sample.ruleDispositionsById[id].eligibleAsSynthesisConclusion === false;
    });
    const all5BlockedStrictlyBlocked = blockedIds.every((id) => {
        const d = sample.ruleDispositionsById[id];
        return d.implementationStatus === 'BLOCKED_BY_GATE' && d.executableDisposition === 'BLOCKED_INELIGIBLE' && d.eligibleAsSynthesisConclusion === false && sample.partialStructuralEvaluationsById[id] === undefined;
    });

    const liveKeys = activeDecisions();
    const unadoptedContractsInactive = (
        !liveKeys.has(DK.D2_STRUCT)
        && !liveKeys.has(DK.D2_DIGEST)
        && !liveKeys.has(DK.D2_UNIT)
        && !liveKeys.has(DK.D4_A)
        && !liveKeys.has('MDC-D4/1#D4-SYN')
        && !liveKeys.has('MDC-D5/1#D5-VCD')
        && !liveKeys.has(DK.D7_LN1)
    );

    return {
        partialRuleIds: partialIds,
        blockedRuleIds: blockedIds,
        all8PartialEvaluated,
        all5BlockedStrictlyBlocked,
        unadoptedContractsInactive,
        remainingGatesByRule: PARTIAL_AND_BLOCKED_REMAINING_GATES,
        passed: all8PartialEvaluated && all5BlockedStrictlyBlocked && unadoptedContractsInactive,
    };
}

function buildSectionE10Wave24WitnessesAndDiscrepancies(w24Doc) {
    const groups = w24Doc.workstreamD06_D08_sevenAxis18RuleSynthesisAudit.naturalGroupings3;
    const witnessVerifications = [];
    for (const g of groups) {
        for (const ax of g.axes) {
            for (const r of ax.auditedRules) {
                const dw = r.discriminatingWitness;
                const inp = {
                    year: dw.snapshot.input.year,
                    month: dw.snapshot.input.month,
                    day: dw.snapshot.input.day,
                    hour: dw.snapshot.input.hour,
                    gender: dw.snapshot.input.gender,
                };
                const cast = castLocalChart(inp).normalizedChart;
                const menh = cast.palaces.find((p) => p.functionId === 'menh');
                const than = cast.palaces.find((p) => p.isThan);
                const ruleRes = evaluateControlledSynthesisRule(r.ruleId, inp);
                const w25 = evaluateWave25ControlledSynthesisCorrectness(inp);

                const menhMatched = (
                    menh.branchId === dw.snapshot.menh.branchId
                    && JSON.stringify(menh.stars.filter((s) => s.list === 'major').map((s) => s.starId)) === JSON.stringify(dw.snapshot.menh.majorStarIds)
                );
                const thanMatched = (
                    than.functionId === dw.snapshot.than.functionId
                    && than.branchId === dw.snapshot.than.branchId
                );
                const ruleEvalMatched = (
                    ruleRes.ok === true
                    && ruleRes.evaluation.contractConclusionCategory === r.conclusionCategory
                    && w25.ok === true
                    && w25.partialOrBlockedInEligibleCount === 0
                );
                witnessVerifications.push({
                    ruleId: r.ruleId,
                    axisId: ax.axisId,
                    witnessId: dw.witnessId,
                    birthTuple: inp,
                    w24ListedCategory: r.conclusionCategory,
                    runtimeCategory: ruleRes.evaluation.conclusionCategory,
                    implementationStatus: ruleRes.evaluation.implementationStatus,
                    epistemicState: ruleRes.evaluation.epistemicState,
                    menhMatched,
                    thanMatched,
                    ruleEvalMatched,
                    passed: menhMatched && thanMatched && ruleEvalMatched,
                });
            }
        }
    }

    const flaggedSemanticDiscrepancies = [
        {
            ruleId: 'R-AX03-02',
            kind: 'CONTRACT_VS_RUNTIME_BLOCKED_CATEGORY',
            summary: '#1001 lists contractConclusionCategory CONDITIONAL_INTERACTION, whereas runtime evaluates BLOCKED_BY_GATE -> INSUFFICIENT_EVIDENCE (UNKNOWN) while D-2/D-4/OD-SUP-J3-COMPOUND-PALACE-01 stay open.',
        },
        {
            ruleId: 'R-AX06-01',
            kind: 'CONTRACT_VS_RUNTIME_BLOCKED_CATEGORY',
            summary: '#1001 lists contractConclusionCategory CONDITIONAL_INTERACTION, whereas runtime evaluates BLOCKED_BY_GATE -> INSUFFICIENT_EVIDENCE (UNKNOWN) behind D-1/DN_BOUNDARY_OPEN/OD-INTERP-01 and 1607 Xiangmao quarantine.',
        },
        {
            ruleId: 'R-AX07-02',
            kind: 'ASCII_DIACRITIC_BRANCH_AMBIGUITY',
            summary: '#1001 structuralNote writes TPTC {Hoi, Mao, Mui, Ti} without diacritics; live cast confirms Phu Mau at branch 6 (Ti_6 / Snake), opposite Tat Ach at Hoi (12), NOT branch 1 (Ti_1 / Rat).',
        },
        {
            ruleId: 'R-AX01-02',
            kind: 'MARKDOWN_DUAL_VS_JSON_SINGLE_WITNESS',
            summary: 'SEVEN_AXIS_AND_GOLDEN_WITNESSES.md mentions both (1974, 1, 1, h=2) and (1984, 1, 2, h=10), while #1001 JSON binds (1984, 1, 2, h=10); both pass ENGINE_CAST.',
        },
        {
            ruleId: 'R-AX02-02',
            kind: 'CLOCKWISE_VS_COUNTERCLOCKWISE_ORDINAL',
            summary: 'SEVEN_AXIS_AND_GOLDEN_WITNESSES.md writes Quan Loc = Menh +4 (clockwise) whereas #989 D03 title writes Quan Loc = Menh 9th (counter-clockwise); both resolve to palace index 4.',
        },
    ];

    const all18WitnessesPassed = witnessVerifications.length === 18 && witnessVerifications.every((w) => w.passed);
    return {
        witnessCount: witnessVerifications.length,
        all18WitnessesPassed,
        flaggedSemanticDiscrepanciesCount: flaggedSemanticDiscrepancies.length,
        flaggedSemanticDiscrepancies,
        witnessVerifications,
        passed: all18WitnessesPassed,
    };
}

function buildSectionSecurityHardening() {
    let trapCount = 0;
    let getterCount = 0;

    const makeTrapProxy = (target = {}) => new Proxy(target, {
        get() { trapCount += 1; throw new Error('PROXY_GET'); },
        ownKeys() { trapCount += 1; throw new Error('PROXY_OWNKEYS'); },
        getOwnPropertyDescriptor() { trapCount += 1; throw new Error('PROXY_DESC'); },
    });

    const validBirth = { year: 1974, month: 1, day: 1, hour: 0, gender: 1 };
    const validChart = castLocalChart(validBirth).normalizedChart;

    const nonEnumSpoofOpts = {};
    Object.defineProperty(nonEnumSpoofOpts, 'publication', { value: 'RELEASED', enumerable: false });

    const getterOpts = {};
    Object.defineProperty(getterOpts, 'axisFilter', {
        enumerable: true,
        get() { getterCount += 1; throw new Error('OPT_GETTER'); },
    });

    const nestedStarGetterChart = structuredClone(validChart);
    Object.defineProperty(nestedStarGetterChart.palaces[0].stars[0], 'starId', {
        enumerable: true,
        get() { getterCount += 1; throw new Error('STAR_GETTER'); },
    });

    const nestedLunarProxyChart = structuredClone(validChart);
    nestedLunarProxyChart.lunar = makeTrapProxy({ canIndex: 1 });

    const nestedInputGetterChart = structuredClone(validChart);
    Object.defineProperty(nestedInputGetterChart.input, 'year', {
        enumerable: true,
        get() { getterCount += 1; throw new Error('INPUT_GETTER'); },
    });

    const arrayIndexGetterBirth = { year: 1974, month: 1, day: 1, hour: 0, gender: 1 };
    const sparseArr = [];
    sparseArr[1000] = 1;
    Object.defineProperty(sparseArr, 0, {
        enumerable: true,
        get() { getterCount += 1; throw new Error('ARRAY_INDEX_GETTER'); },
    });
    arrayIndexGetterBirth.extra = sparseArr;

    const results = [
        evaluateControlledSynthesisRule('R-AX01-01', validBirth, null),
        evaluateControlledSynthesisRule('R-AX01-01', validBirth, 'bad'),
        evaluateControlledSynthesisRule('R-AX01-01', validBirth, makeTrapProxy({})),
        evaluateControlledSynthesisRule('R-AX01-01', validBirth, getterOpts),
        evaluateControlledSynthesisRule('R-AX01-01', validBirth, nonEnumSpoofOpts),
        evaluateControlledSynthesisAxes(nestedStarGetterChart),
        evaluateControlledSynthesisAxes(nestedLunarProxyChart),
        evaluateControlledSynthesisAxes(nestedInputGetterChart),
        evaluateControlledSynthesisAxes(arrayIndexGetterBirth),
        buildControlledSynthesisDiagnostic(nestedStarGetterChart),
        buildControlledSynthesisDiagnostic(nestedLunarProxyChart),
        buildControlledSynthesisDiagnostic(arrayIndexGetterBirth),
        evaluateWave25ControlledSynthesisCorrectness(validBirth, nonEnumSpoofOpts),
        evaluateWave25ControlledSynthesisCorrectness(nestedStarGetterChart),
    ];

    const allFailedClosed = results.every((r) => r && r.ok === false && r.status === 'REFUSED' && r.publication === 'WITHHELD');
    const zeroTraps = trapCount === 0;
    const zeroGetters = getterCount === 0;
    return {
        probeCount: results.length,
        allFailedClosed,
        zeroTraps,
        zeroGetters,
        passed: allFailedClosed && zeroTraps && zeroGetters,
    };
}

export function buildWave25ControlledSynthesisCorrectnessArtifact() {
    const baselines = loadAndVerifyPinnedBaselines();
    const sectionE01 = buildSectionE01(baselines);
    const sectionE02ToE06 = buildSectionE02ToE06AxesAndCategories();
    const sectionE07E08 = buildSectionE07E08DedupAndNonNetting();
    const sectionE09 = buildSectionE09PartialRulesAndBlockedGates();
    const sectionE10 = buildSectionE10Wave24WitnessesAndDiscrepancies(baselines.w24Doc);
    const sectionSecurityHardening = buildSectionSecurityHardening();

    const engineHygiene = checkLfAndPathHygiene(ENGINE_PATH);
    const helperHygiene = checkLfAndPathHygiene(HELPER_PATH);
    const verifierHygiene = checkLfAndPathHygiene(__filename);
    const testHygiene = existsSync(TEST_PATH) ? checkLfAndPathHygiene(TEST_PATH) : { passed: false };

    const sectionHygiene = {
        engineHygiene,
        helperHygiene,
        verifierHygiene,
        testHygiene,
        passed: engineHygiene.passed && helperHygiene.passed && verifierHygiene.passed && testHygiene.passed,
    };

    const passed = (
        sectionE01.passed
        && sectionE02ToE06.passed
        && sectionE07E08.passed
        && sectionE09.passed
        && sectionE10.passed
        && sectionSecurityHardening.passed
        && sectionHygiene.passed
    );

    const payload = {
        schema: ARTIFACT_SCHEMA,
        wave: 'WAVE_25',
        workstream: 'E',
        workstreamRange: 'E01-E10',
        correctnessSchema: WAVE25_CONTROLLED_SYNTHESIS_CORRECTNESS_SCHEMA,
        governance: {
            status: 'INERT',
            publication: 'WITHHELD',
            editorialRelease: 'WITHHELD',
            registeredInV3Release: false,
            interpretationAllowed: false,
            publicExposure: false,
            httpRoutes: false,
            promotedToCatalog: false,
            runtimeActivated: false,
            ownerAuthorized: false,
            releaseAuthorized: false,
            isPermissionToPublish: false,
            claimedReleasedDelta: 0,
            claimedActivatedCount: 0,
            sourceAuthentication: 'UNRESOLVED',
            rights: 'UNRESOLVED',
            expertVerified: false,
            winner: null,
            winnerProfileId: null,
            decisionOutcome: 'AI_NO_DECISION',
            scoring: 'NONE',
            netting: false,
            universalPrecedence: false,
            definitePersonalPredictionsAllowed: false,
            definiteFutureEventPredictionsAllowed: false,
            d2Adopted: false,
            d3Adopted: false,
            d4Adopted: false,
            d5Adopted: false,
            d7Adopted: false,
            sp01Adopted: false,
        },
        sectionE01_18RuleDispositionsAndPins: sectionE01,
        sectionE02ToE06_axesCategoriesAndEligibility: sectionE02ToE06,
        sectionE07_E08_adversarialClaimDedupAndNonNetting: sectionE07E08,
        sectionE09_partialRulesAndBlockedGates: sectionE09,
        sectionE10_wave24Witnesses1001AndDiscrepancies: sectionE10,
        sectionSecurityHardening,
        sectionHygiene,
        passed,
    };

    const forbiddenKeys = collectForbiddenArtifactKeys(payload);
    if (forbiddenKeys.length > 0) {
        throw new Error(`FORBIDDEN_ARTIFACT_KEYS:${forbiddenKeys.join(',')}`);
    }
    const datedProblems = datedEventProblems(payload);
    if (datedProblems.length > 0) {
        throw new Error(`DATED_EVENT_PROBLEMS:${datedProblems.join(',')}`);
    }
    if (!passed) {
        throw new Error(`WAVE25_CONTROLLED_SYNTHESIS_CORRECTNESS_FAILED:${JSON.stringify({
            e01: sectionE01.passed,
            e02_e06: sectionE02ToE06.passed,
            e07_e08: sectionE07E08.passed,
            e09: sectionE09.passed,
            e10: sectionE10.passed,
            security: sectionSecurityHardening.passed,
            hygiene: sectionHygiene.passed,
        })}`);
    }

    const artifactSha256 = sha256Canonical(payload);
    return {
        ...payload,
        artifactSha256,
    };
}

function main() {
    const checkMode = process.argv.includes('--check');
    const built = buildWave25ControlledSynthesisCorrectnessArtifact();
    const serialized = `${JSON.stringify(built, null, 2)}\n`;

    if (LOCAL_PATH_LEAK_RE.test(serialized)) {
        throw new Error('LOCAL_PATH_LEAK_IN_SERIALIZED_ARTIFACT');
    }

    if (checkMode) {
        if (!existsSync(ARTIFACT_PATH)) {
            process.stderr.write(`MISSING ${relative(REPO_ROOT, ARTIFACT_PATH)}\n`);
            process.exit(1);
        }
        const artifactHygiene = checkLfAndPathHygiene(ARTIFACT_PATH);
        if (!artifactHygiene.passed) {
            process.stderr.write(`HYGIENE_FAILED ${JSON.stringify(artifactHygiene)}\n`);
            process.exit(1);
        }
        const onDisk = readFileSync(ARTIFACT_PATH, 'utf8');
        if (onDisk !== serialized) {
            process.stderr.write('DRIFT_DETECTED in wave25-controlled-synthesis-correctness.v1.json\n');
            process.exit(1);
        }
        if (!existsSync(README_PATH)) {
            process.stderr.write(`MISSING ${relative(REPO_ROOT, README_PATH)}\n`);
            process.exit(1);
        }
        const readmeHygiene = checkLfAndPathHygiene(README_PATH);
        if (!readmeHygiene.passed) {
            process.stderr.write(`README_HYGIENE_FAILED ${JSON.stringify(readmeHygiene)}\n`);
            process.exit(1);
        }
        const readmeText = readFileSync(README_PATH, 'utf8');
        if (!readmeText.includes(built.artifactSha256)) {
            process.stderr.write('README_MISSING_PINNED_ARTIFACT_SHA256\n');
            process.exit(1);
        }
        const brokenLinks = checkMarkdownFile(README_PATH, REPO_ROOT);
        if (brokenLinks.length > 0) {
            process.stderr.write(`BROKEN_DOC_LINKS:${JSON.stringify(brokenLinks)}\n`);
            process.exit(1);
        }

        process.stdout.write(
            `PASS --check: wave25-controlled-synthesis-correctness.v1.json verified `
            + `(axes=7, rules=18 [5 IMPLEMENTED / 8 PARTIAL / 5 BLOCKED_BY_GATE], #1001 witnesses=18/18, sha256=${built.artifactSha256})\n`
        );
        return;
    }

    writeFileSync(ARTIFACT_PATH, serialized, 'utf8');
    process.stdout.write(`WROTE wave25-controlled-synthesis-correctness.v1.json (sha256=${built.artifactSha256})\n`);
}

const invokedPath = process.argv[1] ? resolve(process.argv[1]) : '';
if (invokedPath === __filename) {
    try {
        main();
    } catch (err) {
        process.stderr.write(`${err?.stack ?? err}\n`);
        process.exit(1);
    }
}
