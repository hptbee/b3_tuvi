#!/usr/bin/env node
// Wave 24 Workstream G (G01-G11) deterministic Controlled Synthesis builder & verifier
// (`b3.research-wave24.controlled-synthesis-axes/1`).
// Purely private/withheld diagnostic verification: zero edits to backend/src/** or integrationHub/index.js,
// zero activation of D-2/D-4/D-5/D-7, scoring strictly NONE, netting strictly false,
// winnerProfileId strictly null, universalPrecedence strictly false.

import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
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
    CONTROLLED_SYNTHESIS_AXES_CONTRACT_SCHEMA,
    CONTROLLED_SYNTHESIS_AXIS_CONTRACTS,
    CONTROLLED_SYNTHESIS_CONCLUSION_CATEGORIES,
    CONTROLLED_SYNTHESIS_CONCLUSION_CATEGORY_SPECS,
    CONTROLLED_SYNTHESIS_DIAGNOSTIC_SCHEMA,
    CONTROLLED_SYNTHESIS_EPISTEMIC_STATES,
    CONTROLLED_SYNTHESIS_PAIRED_AXES,
    CONTROLLED_SYNTHESIS_POLICY_INVARIANTS,
    CONTROLLED_SYNTHESIS_PROVENANCE_TIERS,
    CONTROLLED_SYNTHESIS_RULE_CONTRACTS,
    CONTROLLED_SYNTHESIS_RULE_IMPLEMENTATION_STATUSES,
    WAVE23_D03_HANDOFF_PIN,
    auditControlledSynthesisDiagnostic,
    buildCanonicalSynthesisClaimIdentity,
    buildControlledSynthesisDiagnostic,
    deduplicateSynthesisClaims,
    evaluateControlledSynthesisAxes,
    evaluateControlledSynthesisRule,
} from '../../../../backend/private/integrationHub/controlledSynthesisDiagnostic.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export const REPO_ROOT = resolve(__dirname, '../../../..');
export const AUDIT_ARTIFACT_PATH = resolve(__dirname, 'wave24-controlled-synthesis-audit.v1.json');
export const README_PATH = resolve(__dirname, 'README.md');
export const WAVE23_HANDOFF_ABS_PATH = resolve(REPO_ROOT, WAVE23_D03_HANDOFF_PIN.handoffPath);
export const ENGINE_MODULE_ABS_PATH = resolve(REPO_ROOT, 'backend/private/integrationHub/controlledSynthesisDiagnostic.js');
export const WAVE24_TEST_ABS_PATH = resolve(REPO_ROOT, 'backend/test/anti3Wave24ControlledSynthesis.test.mjs');
export const AUDIT_SCHEMA = 'b3.research-wave24.controlled-synthesis-axes/1';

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
    return Object.fromEntries(
        Object.keys(value).sort().map((k) => [k, canonicalSort(value[k])])
    );
}

export function sha256Canonical(value) {
    return createHash('sha256')
        .update(JSON.stringify(canonicalSort(value)), 'utf8')
        .digest('hex');
}

function sha256Lf(text) {
    return createHash('sha256')
        .update(String(text).replaceAll('\r\n', '\n'), 'utf8')
        .digest('hex');
}

export function collectForbiddenArtifactKeys(value, pathLabel = '$', out = []) {
    if (value === null || typeof value !== 'object') return out;
    if (Array.isArray(value)) {
        value.forEach((item, idx) => collectForbiddenArtifactKeys(item, `${pathLabel}[${idx}]`, out));
        return out;
    }
    for (const key of Object.keys(value)) {
        const folded = key.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
        const tokens = key
            .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
            .toLowerCase()
            .split(/[^a-z0-9]+/)
            .filter(Boolean);
        if (FORBIDDEN_EVALUATIVE_KEY_TOKENS.has(folded) || tokens.some((tok) => FORBIDDEN_EVALUATIVE_KEY_TOKENS.has(tok))) {
            out.push(`${pathLabel}.${key}`);
        }
        collectForbiddenArtifactKeys(value[key], `${pathLabel}.${key}`, out);
    }
    return out;
}

export function checkLfAndPathHygiene(absPath) {
    if (!existsSync(absPath)) {
        return { exists: false, crlfClean: false, singleTrailingLf: false, noLocalPathLeak: false, passed: false };
    }
    const buf = readFileSync(absPath);
    const crlfClean = !buf.includes(0x0d);
    const singleTrailingLf = buf.at(-1) === 0x0a && buf.at(-2) !== 0x0a;
    const text = buf.toString('utf8');
    const noLocalPathLeak = !LOCAL_PATH_LEAK_RE.test(text);
    return {
        exists: true,
        crlfClean,
        singleTrailingLf,
        noLocalPathLeak,
        passed: crlfClean && singleTrailingLf && noLocalPathLeak,
    };
}

function walkJsFiles(dirAbs) {
    if (!existsSync(dirAbs)) return [];
    const out = [];
    for (const name of readdirSync(dirAbs).sort()) {
        if (name === 'node_modules' || name.startsWith('.')) continue;
        const full = join(dirAbs, name);
        const st = statSync(full);
        if (st.isDirectory()) {
            out.push(...walkJsFiles(full));
        } else if (/\.(?:js|mjs|cjs|jsx|ts|tsx|json)$/u.test(name) && !/\.(?:test|spec)\.[cm]?[jt]sx?$/u.test(name)) {
            out.push(full);
        }
    }
    return out;
}

function stripJsComments(source) {
    return source
        .replace(/\/\*[\s\S]*?\*\//gu, '')
        .replace(/(^|[^:\\])\/\/.*$/gmu, '$1');
}

function verifyPublicPrivateIsolation(repoRoot) {
    const privateRefRe = /(?:backend\/private|\/private\/(?:trungChau60|formationsV3Ext|phiTinh|integrationHub|formationParity)|\.\.\/private\/)/u;
    const backendSrcFiles = walkJsFiles(join(repoRoot, 'backend', 'src'));
    const frontendSrcFiles = walkJsFiles(join(repoRoot, 'frontend', 'src'));
    let violationCount = 0;
    for (const f of [...backendSrcFiles, ...frontendSrcFiles]) {
        const raw = readFileSync(f, 'utf8');
        const cleaned = f.endsWith('.json') ? raw : stripJsComments(raw);
        if (privateRefRe.test(cleaned)) violationCount += 1;
    }
    return {
        backendSrcScannedCount: backendSrcFiles.length,
        frontendSrcScannedCount: frontendSrcFiles.length,
        violationCount,
        passed: backendSrcFiles.length > 0 && frontendSrcFiles.length > 0 && violationCount === 0,
    };
}

function loadAndVerifyD03Handoff() {
    const rawText = readFileSync(WAVE23_HANDOFF_ABS_PATH, 'utf8');
    const doc = JSON.parse(rawText);
    const { packageSha256, ...rest } = doc;
    const computedPackageSha = sha256Lf(canonicalJson(rest));
    const d03 = doc.workstreamD03_controlledSynthesisContracts;
    const d03Clone = structuredClone(d03);
    const recordedD03Receipt = d03Clone.proofReceiptSha256;
    delete d03Clone.proofReceiptSha256;
    const computedD03Receipt = sha256Lf(canonicalJson(d03Clone));

    return {
        doc,
        d03,
        packageShaMatchesPin: packageSha256 === WAVE23_D03_HANDOFF_PIN.packageSha256 && computedPackageSha === packageSha256,
        d03ProofReceiptMatchesPin: recordedD03Receipt === WAVE23_D03_HANDOFF_PIN.d03ProofReceiptSha256 && computedD03Receipt === recordedD03Receipt,
    };
}

function buildSectionG01ContractMapping(handoffCheck) {
    const { d03, packageShaMatchesPin, d03ProofReceiptMatchesPin } = handoffCheck;

    const categoriesMatch = (
        d03.conclusionCategories7.length === 7
        && CONTROLLED_SYNTHESIS_CONCLUSION_CATEGORIES.length === 7
        && CONTROLLED_SYNTHESIS_CONCLUSION_CATEGORY_SPECS.length === 7
        && d03.conclusionCategories7.every((c, idx) => {
            const spec = CONTROLLED_SYNTHESIS_CONCLUSION_CATEGORY_SPECS[idx];
            return (
                c.categoryId === spec.categoryId
                && c.semantics === spec.semantics
                && spec.nettingAllowed === false
                && spec.universalPrecedenceAllowed === false
            );
        })
    );

    const d03Axes = d03.axisContracts7;
    const axesCountMatches = d03Axes.length === 7 && CONTROLLED_SYNTHESIS_AXIS_CONTRACTS.length === 7;
    let axisReceiptsAndScopesMatch = axesCountMatches;
    const d03RulesFlat = [];
    for (let i = 0; i < d03Axes.length; i += 1) {
        const dAx = d03Axes[i];
        const eAx = CONTROLLED_SYNTHESIS_AXIS_CONTRACTS[i];
        const axClone = structuredClone(dAx);
        const recSha = axClone.proofReceiptSha256;
        delete axClone.proofReceiptSha256;
        const compSha = sha256Lf(canonicalJson(axClone));
        if (
            !eAx
            || dAx.axisId !== eAx.axisId
            || dAx.palacePairName !== eAx.palacePairName
            || JSON.stringify(dAx.palacesInScope) !== JSON.stringify(eAx.palacesInScope)
            || recSha !== eAx.d03ProofReceiptSha256
            || compSha !== recSha
        ) {
            axisReceiptsAndScopesMatch = false;
        }
        for (const r of dAx.ruleSpecs) {
            d03RulesFlat.push({ axisId: dAx.axisId, ...r });
        }
    }

    const rulesCountMatches = d03RulesFlat.length === 18 && CONTROLLED_SYNTHESIS_RULE_CONTRACTS.length === 18;
    let all18RuleContractsExact = rulesCountMatches;
    for (let i = 0; i < d03RulesFlat.length; i += 1) {
        const dr = d03RulesFlat[i];
        const er = CONTROLLED_SYNTHESIS_RULE_CONTRACTS[i];
        if (
            !er
            || dr.ruleId !== er.ruleId
            || dr.axisId !== er.axisId
            || dr.title !== er.title
            || dr.provenanceTier !== er.provenanceTier
            || dr.conclusionCategory !== er.contractConclusionCategory
            || dr.schoolScope !== er.schoolScope
            || JSON.stringify(dr.requiredGatingContracts) !== JSON.stringify(er.requiredGatingContracts)
            || dr.countervailingEvidence !== er.countervailingEvidence
            || JSON.stringify(dr.abstentionConditions) !== JSON.stringify(er.abstentionConditions)
            || JSON.stringify(dr.forbiddenClaims) !== JSON.stringify(er.forbiddenClaims)
            || dr.sourceBasis.length !== er.sourceBasis.length
        ) {
            all18RuleContractsExact = false;
            continue;
        }
        for (let s = 0; s < dr.sourceBasis.length; s += 1) {
            const ds = dr.sourceBasis[s];
            const es = er.sourceBasis[s];
            if (
                ds.sourceId !== es.sourceId
                || ds.filePath !== es.filePath
                || ds.locator !== es.locator
                || (ds.verbatimSha256 ?? null) !== (es.verbatimSha256 ?? null)
            ) {
                all18RuleContractsExact = false;
            }
        }
    }

    const legacyPairedAxesBackwardCompatible = (
        CONTROLLED_SYNTHESIS_PAIRED_AXES.length === 6
        && JSON.stringify(CONTROLLED_SYNTHESIS_PAIRED_AXES.map((a) => a.axisId))
            === JSON.stringify(['menh_than', 'tai_quan', 'phuc_dien', 'phu_tu', 'di_no', 'phu_huynh'])
    );

    const passed = (
        packageShaMatchesPin
        && d03ProofReceiptMatchesPin
        && categoriesMatch
        && axisReceiptsAndScopesMatch
        && all18RuleContractsExact
        && legacyPairedAxesBackwardCompatible
    );

    return {
        handoffPackageSha256: WAVE23_D03_HANDOFF_PIN.packageSha256,
        d03ProofReceiptSha256: WAVE23_D03_HANDOFF_PIN.d03ProofReceiptSha256,
        packageShaMatchesPin,
        d03ProofReceiptMatchesPin,
        conclusionCategoriesCount: CONTROLLED_SYNTHESIS_CONCLUSION_CATEGORIES.length,
        categoriesMatch,
        axesCount: CONTROLLED_SYNTHESIS_AXIS_CONTRACTS.length,
        axisReceiptsAndScopesMatch,
        rulesCount: CONTROLLED_SYNTHESIS_RULE_CONTRACTS.length,
        all18RuleContractsExact,
        legacyPairedAxesCount: CONTROLLED_SYNTHESIS_PAIRED_AXES.length,
        legacyPairedAxesBackwardCompatible,
        passed,
    };
}

function buildSectionG02ToG08AxesAndWitnesses(d03) {
    // Cache full 4-layer diagnostic per unique birth tuple so 15 witnesses run cleanly and deterministically
    const diagCache = new Map();
    const getFullDiag = (inp) => {
        const key = `${inp.year}_${inp.month}_${inp.day}_${inp.hour}_${inp.gender}`;
        if (!diagCache.has(key)) {
            diagCache.set(key, buildControlledSynthesisDiagnostic({
                year: inp.year,
                month: inp.month,
                day: inp.day,
                hour: inp.hour,
                gender: inp.gender,
            }, { v3Runtime: defaultV3Release }));
        }
        return diagCache.get(key);
    };

    const witnessResults = [];
    let witnessIndex = 0;
    for (const ax of d03.axisContracts7) {
        for (const w of ax.liveCastLocalChartWitnesses) {
            witnessIndex += 1;
            const birthTuple = {
                year: w.input.year,
                month: w.input.month,
                day: w.input.day,
                hour: w.input.hour,
                gender: w.input.gender,
            };
            const chart = castLocalChart(birthTuple).normalizedChart;
            const menh = chart.palaces.find((p) => p.functionId === 'menh');
            const than = chart.palaces.find((p) => p.isThan);

            const snapshotPalaceChecks = Object.entries(w.palacesInScopeSnapshot).every(([pKey, snap]) => {
                const pObj = pKey === 'than' ? than : chart.palaces.find((x) => x.functionId === pKey);
                return (
                    Boolean(pObj)
                    && pObj.branchId === snap.branchId
                    && JSON.stringify(pObj.stars.map((s) => s.starId)) === JSON.stringify(snap.stars)
                );
            });

            const fullDiag = getFullDiag(birthTuple);
            const audit = auditControlledSynthesisDiagnostic(fullDiag);
            const csa = fullDiag.layer4ControlledSynthesis.contractSynthesisAxes;
            const axisEval = csa.axesById[ax.axisId];

            const wPassed = (
                chart.ok === true
                && menh.branchId === w.menh.branchId
                && JSON.stringify(menh.stars.map((s) => s.starId)) === JSON.stringify(w.menh.starsInPalace)
                && than.functionId === w.than.functionId
                && than.branchId === w.than.branchId
                && snapshotPalaceChecks
                && fullDiag.ok === true
                && audit.ok === true
                && Boolean(axisEval)
                && axisEval.ruleCount === ax.ruleSpecs.length
            );

            witnessResults.push({
                witnessIndex,
                axisId: ax.axisId,
                role: w.role,
                birthTuple,
                stemName: w.stemName,
                branchName: w.branchName,
                menhBranchId: menh.branchId,
                thanFunctionId: than.functionId,
                thanBranchId: than.branchId,
                menhThanCoResident: menh.branchId === than.branchId,
                snapshotPalaceChecks,
                diagnosticAuditPassed: audit.ok,
                axesDigestSha256: csa.axesDigestSha256,
                claimsDigestSha256: csa.claimDeduplication.claimsDigestSha256,
                passed: wPassed,
            });
        }
    }

    // Specific G02..G08 invariant checks across the witnesses
    const wCoRes = getFullDiag({ year: 1974, month: 1, day: 1, hour: 0, gender: 1 }).layer4ControlledSynthesis.contractSynthesisAxes;
    const wDistinctThan = getFullDiag({ year: 1974, month: 1, day: 1, hour: 2, gender: 1 }).layer4ControlledSynthesis.contractSynthesisAxes;
    const wTuongMenh = getFullDiag({ year: 1974, month: 1, day: 1, hour: 20, gender: 1 }).layer4ControlledSynthesis.contractSynthesisAxes;
    const wVcdMenh = getFullDiag({ year: 1974, month: 3, day: 1, hour: 14, gender: 1 }).layer4ControlledSynthesis.contractSynthesisAxes;
    const wFemalePhuThe = getFullDiag({ year: 1974, month: 1, day: 1, hour: 10, gender: -1 }).layer4ControlledSynthesis.contractSynthesisAxes;

    const g02MenhThanCheck = (
        wCoRes.rulesById['R-AX01-01'].structuralFacts.coResident === true
        && wCoRes.rulesById['R-AX01-01'].structuralFacts.combinedVerdictEmitted === false
        && wDistinctThan.rulesById['R-AX01-01'].structuralFacts.coResident === false
        && wDistinctThan.rulesById['R-AX01-03'].structuralFacts.invariantHolds === true
        && evaluateControlledSynthesisRule(
            'R-AX01-03',
            { year: 1974, month: 1, day: 1, hour: 2, gender: 1 },
            { queryContext: { targetThanPalaceId: 'dien_trach' } }
        ).evaluation.structuralFacts.queriedTargetThanReachable === false
    );

    const g03MenhTaiQuanDiCheck = (
        wCoRes.rulesById['R-AX02-01'].structuralFacts.tptcConvertedToCoLocation === false
        && wVcdMenh.rulesById['R-AX02-01'].structuralFacts.isMenhVcd === true
        && wVcdMenh.rulesById['R-AX02-01'].structuralFacts.vcdOppositeStarsBorrowedIntoMenh === false
        && wCoRes.rulesById['R-AX02-03'].structuralFacts.bothTuongAndSatInMenhTptcViaPhuOrPha === true
        && wTuongMenh.rulesById['R-AX02-03'].structuralFacts.thienTuongInMenh === true
        && wTuongMenh.rulesById['R-AX02-03'].structuralFacts.thatSatInMenhTptc === false
        && evaluateControlledSynthesisRule(
            'R-AX02-03',
            { year: 1974, month: 1, day: 1, hour: 20, gender: 1 },
            { queryContext: { conjunctiveMenhTptcStars: ['thien_tuong', 'that_sat'] } }
        ).evaluation.structuralFacts.impossibleConjunctiveClause === true
    );

    const g04PhucDienCheck = (
        wCoRes.rulesById['R-AX03-01'].structuralFacts.phucOpposesTaiBach === true
        && wCoRes.rulesById['R-AX03-01'].structuralFacts.phucTaiConflatedWithPhucDien === false
        && wCoRes.rulesById['R-AX03-02'].conclusionCategory === 'INSUFFICIENT_EVIDENCE'
        && wCoRes.rulesById['R-AX03-02'].structuralFacts.transitiveStarMerge === false
        && wCoRes.rulesById['R-AX03-03'].conclusionCategory === 'UNRESOLVED_PRECEDENCE'
    );

    const g05PhuTuCheck = (
        wFemalePhuThe.rulesById['R-AX04-01'].structuralFacts.femaleEditionSplitTriggered === true
        && wFemalePhuThe.rulesById['R-AX04-01'].structuralFacts.deterministicRelationshipPredictionAllowed === false
        && wFemalePhuThe.rulesById['R-AX04-01'].structuralFacts.fertilityPredictionAllowed === false
        && wFemalePhuThe.rulesById['R-AX04-02'].structuralFacts.sharedTptcPalaces.length === 0
        && wFemalePhuThe.rulesById['R-AX04-02'].structuralFacts.crossPalaceStarProjection === false
    );

    const g06DiNoCheck = (
        wTuongMenh.rulesById['R-AX05-01'].structuralFacts.thienThuongAtNoBoc === true
        && wTuongMenh.rulesById['R-AX05-01'].structuralFacts.sharedTptcPalaces.length === 0
        && wTuongMenh.rulesById['R-AX05-01'].structuralFacts.crossPalaceStarTransfer === false
        && wTuongMenh.rulesById['R-AX05-02'].structuralFacts.thienDiGeneralizedToNoBoc === false
    );

    const xiangmaoQuarantine = evaluateControlledSynthesisRule(
        'R-AX06-01',
        { year: 1974, month: 1, day: 1, hour: 20, gender: 1 },
        { queryContext: { historicalClauseSource: '1607_SHIBA_FEIXING_XIANGMAO' } }
    );
    const g07PhuHuynhCheck = (
        wTuongMenh.rulesById['R-AX06-01'].structuralFacts.physiognomy1607Quarantined === true
        && wTuongMenh.rulesById['R-AX06-01'].structuralFacts.physiognomy1607ImportedIntoPhuMau === false
        && wTuongMenh.rulesById['R-AX06-01'].structuralFacts.parentMortalityPredictionAllowed === false
        && xiangmaoQuarantine.evaluation.epistemicState === 'NOT_EVALUATED'
        && xiangmaoQuarantine.evaluation.reasonCode === 'HISTORICAL_1607_XIANGMAO_QUARANTINED_FROM_PHU_MAU'
        && wTuongMenh.rulesById['R-AX06-02'].structuralFacts.isExactGiapMenhPair === true
    );

    const g08TatAchCheck = (
        wCoRes.rulesById['R-AX07-01'].structuralFacts.medicalDiagnosisAllowed === false
        && wCoRes.rulesById['R-AX07-01'].structuralFacts.healthForecastAllowed === false
        && wCoRes.rulesById['R-AX07-01'].structuralFacts.mortalityPredictionAllowed === false
        && wCoRes.rulesById['R-AX07-01'].epistemicState === 'EVALUATED'
        && wCoRes.rulesById['R-AX07-02'].epistemicState === 'UNKNOWN'
        && wCoRes.rulesById['R-AX07-02'].structuralFacts.phucDucInTatAchTptc === false
        && wCoRes.rulesById['R-AX07-02'].structuralFacts.natalThanInTatAchTptc === false
        && wCoRes.rulesById['R-AX07-03'].epistemicState === 'NOT_EVALUATED'
        && wCoRes.rulesById['R-AX07-03'].structuralFacts.quanshuActivationAllowed === false
    );

    const all15WitnessesPassed = witnessResults.length === 15 && witnessResults.every((w) => w.passed === true);
    const passed = (
        all15WitnessesPassed
        && g02MenhThanCheck
        && g03MenhTaiQuanDiCheck
        && g04PhucDienCheck
        && g05PhuTuCheck
        && g06DiNoCheck
        && g07PhuHuynhCheck
        && g08TatAchCheck
    );

    return {
        witnessCount: witnessResults.length,
        all15WitnessesPassed,
        axisInvariantChecks: {
            g02MenhThanCheck,
            g03MenhTaiQuanDiCheck,
            g04PhucDienCheck,
            g05PhuTuCheck,
            g06DiNoCheck,
            g07PhuHuynhCheck,
            g08TatAchCheck,
        },
        witnessResults,
        passed,
    };
}

function buildSectionG09ConclusionCategoriesAndConflicts() {
    const sample = evaluateControlledSynthesisAxes({ year: 1990, month: 6, day: 15, hour: 8, gender: 1 });
    const emittedCategories = new Set(sample.rules.map((r) => r.conclusionCategory));
    const contractCategories = new Set(sample.rules.map((r) => r.contractConclusionCategory));
    const all7EmittedOnComputedChart = CONTROLLED_SYNTHESIS_CONCLUSION_CATEGORIES.every(
        (c) => emittedCategories.has(c) && contractCategories.has(c)
    );

    // Synthetic opposing V3 units to prove both supporting + countervailing evidence preserved without netting
    const cast = castLocalChart({ year: 1984, month: 5, day: 10, hour: 8, gender: 1 }).normalizedChart;
    const menhStar = cast.palaces.find((p) => p.functionId === 'menh').stars[0].starId;
    const opposingRuntime = {
        authorizedSelections: () => [{ starId: menhStar, palaceId: 'menh' }],
        activeDecisionIds: () => [],
        interpretIdentified: () => ({
            response: {
                availability: 'released',
                interpretations: [
                    {
                        starId: menhStar,
                        palace: 'menh',
                        polarity: 'favourable',
                        applicability: 'APPLIES',
                        attributionVi: 'Quanshu School A',
                        provenance: { sourceAuthentication: 'unverified', noteVi: null },
                    },
                    {
                        starId: menhStar,
                        palace: 'menh',
                        polarity: 'unfavourable',
                        applicability: 'APPLIES',
                        attributionVi: 'Quanshu School B',
                        provenance: { sourceAuthentication: 'unverified', noteVi: null },
                    },
                ],
            },
            served: [
                { unitId: 'P2:synth_pos:menh:1', candidateId: 'c-pos', contentDigest: '1'.repeat(64), servedUnder: null },
                { unitId: 'P2:synth_neg:menh:2', candidateId: 'c-neg', contentDigest: '2'.repeat(64), servedUnder: null },
            ],
            undetermined: [],
        }),
    };
    const oppReport = buildControlledSynthesisDiagnostic({ year: 1984, month: 5, day: 10, hour: 8, gender: 1 }, { v3Runtime: opposingRuntime });
    const oppAudit = auditControlledSynthesisDiagnostic(oppReport);
    const l4 = oppReport.layer4ControlledSynthesis;
    const opposingEvidencePreserved = (
        oppReport.ok === true
        && oppAudit.ok === true
        && l4.supportingEvidence.length === 1
        && l4.countervailingEvidence.length === 1
        && l4.contradictoryInterpretations.some((c) => c.kind === 'SAME_PALACE_OPPOSING_POLARITY' && c.winner === null && c.netting === false)
        && l4.contractSynthesisAxes.rulesById['R-AX01-01'].structuralFacts.opposingValencesPreserved === true
        && l4.scoring === 'NONE'
        && l4.netting === false
        && l4.winner === null
        && l4.winnerProfileId === null
        && l4.universalPrecedence === false
    );

    const passed = all7EmittedOnComputedChart && opposingEvidencePreserved;
    return {
        all7ConclusionCategoriesEmitted: all7EmittedOnComputedChart,
        conclusionCategoryCountsOnSample: sample.conclusionCategoryCounts,
        contractConclusionCategoryCounts: sample.contractConclusionCategoryCounts,
        opposingEvidencePreserved,
        passed,
    };
}

function buildSectionG10ClaimIdentityAndDeduplication() {
    const baseClaim = {
        source: 'W1_TONGYUAN_H:L39-L42',
        star: 'tu_vi',
        condition: 'HOST_AT_MENH',
        anchor: 'menh@TARGET',
        profile: 'NAM_PHAI_QUANSHU',
        period: 'NATAL',
    };
    const dupRefA = { ...baseClaim, referencedByAxisIds: ['SYNTH-AX-01'], referencedByRuleIds: ['R-AX01-01'] };
    const dupRefB = { ...baseClaim, referencedByAxisIds: ['SYNTH-AX-02', 'SYNTH-AX-07'], referencedByRuleIds: ['R-AX02-01'] };
    const diffSource = { ...baseClaim, source: 'QING_J3:L99' };
    const diffStar = { ...baseClaim, star: 'thien_phu' };
    const diffCondition = { ...baseClaim, condition: 'HOST_AT_MENH_WITH_BREAKER' };
    const diffAnchor = { ...baseClaim, anchor: 'thien_di@OPPOSITE' };
    const diffProfile = { ...baseClaim, profile: 'TRUNG_CHAU:VUONG_DINH_CHI' };
    const diffPeriod = { ...baseClaim, period: 'DAI_HAN_GATED_SPEC' };

    const listForward = [dupRefA, diffSource, diffStar, diffCondition, diffAnchor, diffProfile, diffPeriod, dupRefB];
    const listReversed = [...listForward].reverse();

    const dedupForward = deduplicateSynthesisClaims(listForward);
    const dedupReversed = deduplicateSynthesisClaims(listReversed);

    const collapsedDuplicateOnly = (
        dedupForward.inputClaimCount === 8
        && dedupForward.uniqueClaimCount === 7
        && dedupForward.duplicateReferencesCollapsed === 1
    );

    const mergedClaim = dedupForward.claims.find(
        (c) => c.claimIdentitySha256 === buildCanonicalSynthesisClaimIdentity(baseClaim).claimIdentitySha256
    );
    const mergedAxisRefsAccurate = (
        Boolean(mergedClaim)
        && JSON.stringify(mergedClaim.referencedByAxisIds) === JSON.stringify(['SYNTH-AX-01', 'SYNTH-AX-02', 'SYNTH-AX-07'])
        && JSON.stringify(mergedClaim.referencedByRuleIds) === JSON.stringify(['R-AX01-01', 'R-AX02-01'])
    );

    const permutationDigestIdentical = (
        dedupForward.claimsDigestSha256 === dedupReversed.claimsDigestSha256
        && JSON.stringify(dedupForward.claims) === JSON.stringify(dedupReversed.claims)
    );

    // Equivalent chart inputs & overlapping axes digest check
    const birthOrderA = { year: 1974, month: 1, day: 1, hour: 20, gender: 1 };
    const birthOrderB = { gender: 1, hour: 20, day: 1, month: 1, year: 1974 };
    const precastChart = castLocalChart(birthOrderA).normalizedChart;

    const evalA = evaluateControlledSynthesisAxes(birthOrderA);
    const evalB = evaluateControlledSynthesisAxes(birthOrderB);
    const evalPrecast = evaluateControlledSynthesisAxes(precastChart);

    const equivalentInputDigestsIdentical = (
        evalA.axesDigestSha256 === evalB.axesDigestSha256
        && evalA.axesDigestSha256 === evalPrecast.axesDigestSha256
        && evalA.claimDeduplication.claimsDigestSha256 === evalPrecast.claimDeduplication.claimsDigestSha256
        && new Set(evalA.canonicalClaims.map((c) => c.claimId)).size === evalA.canonicalClaims.length
    );

    const passed = (
        collapsedDuplicateOnly
        && mergedAxisRefsAccurate
        && permutationDigestIdentical
        && equivalentInputDigestsIdentical
    );

    return {
        canonicalTupleFields: ['source', 'star', 'condition', 'anchor', 'profile', 'period'],
        collapsedDuplicateOnly,
        mergedAxisRefsAccurate,
        permutationDigestIdentical,
        equivalentInputDigestsIdentical,
        sampleClaimsDigestSha256: dedupForward.claimsDigestSha256,
        passed,
    };
}

export function buildSectionG11HonestRuleStatusAndBoundaries() {
    const ruleTrackingTable = CONTROLLED_SYNTHESIS_RULE_CONTRACTS.map((rc) => ({
        ruleId: rc.ruleId,
        axisId: rc.axisId,
        provenanceTier: rc.provenanceTier,
        contractConclusionCategory: rc.contractConclusionCategory,
        implementationStatus: rc.implementationStatus,
        requiredGatingContracts: [...rc.requiredGatingContracts],
        additionalBlockingGates: [...rc.additionalBlockingGates],
    }));

    const statusCounts = { IMPLEMENTED: 0, PARTIAL: 0, BLOCKED_BY_GATE: 0 };
    for (const r of ruleTrackingTable) {
        statusCounts[r.implementationStatus] += 1;
    }

    const honestTrackingVerified = (
        ruleTrackingTable.length === 18
        && statusCounts.IMPLEMENTED === 5
        && statusCounts.PARTIAL === 8
        && statusCounts.BLOCKED_BY_GATE === 5
        && statusCounts.IMPLEMENTED + statusCounts.PARTIAL + statusCounts.BLOCKED_BY_GATE === 18
        && ruleTrackingTable.every((r) => (r.requiredGatingContracts.length > 0 ? r.implementationStatus !== 'IMPLEMENTED' : r.implementationStatus === 'IMPLEMENTED'))
    );

    // Calendar boundary uncertainty checks -> UNKNOWN + INSUFFICIENT_EVIDENCE
    const yearUncBirth = { year: 2117, month: 2, day: 1, hour: 10, gender: 1 };
    const monthUncBirth = { year: 1967, month: 7, day: 7, hour: 12, gender: 1 };
    const yearUncEval = evaluateControlledSynthesisAxes(yearUncBirth);
    const monthUncEval = evaluateControlledSynthesisAxes(monthUncBirth);

    const calendarUncertaintyHandled = (
        isB3LunarYearUncertain({ year: 2117, month: 2, day: 1 }) === true
        && convertB3({ year: 1967, month: 7, day: 7 }).calendar.certainty === 'BOUNDARY_UNCERTAIN'
        && yearUncEval.ok === true
        && yearUncEval.calendarReasonCode === 'LUNAR_YEAR_BOUNDARY_UNCERTAIN'
        && yearUncEval.epistemicStateCounts.UNKNOWN === 18
        && yearUncEval.conclusionCategoryCounts.INSUFFICIENT_EVIDENCE === 18
        && monthUncEval.ok === true
        && monthUncEval.calendarReasonCode === 'CALENDAR_CERTAINTY_NOT_COMPUTED'
        && monthUncEval.epistemicStateCounts.UNKNOWN === 18
        && monthUncEval.conclusionCategoryCounts.INSUFFICIENT_EVIDENCE === 18
    );

    // Non-natal period & scope filter -> NOT_EVALUATED (distinct from UNKNOWN)
    const nonNatalEval = evaluateControlledSynthesisAxes(
        { year: 1974, month: 1, day: 1, hour: 0, gender: 1 },
        { periodScope: 'DAI_HAN' }
    );
    const filteredEval = evaluateControlledSynthesisAxes(
        { year: 1974, month: 1, day: 1, hour: 0, gender: 1 },
        { axisFilter: ['SYNTH-AX-07'] }
    );
    const notEvaluatedDistinctFromUnknown = (
        nonNatalEval.ok === true
        && nonNatalEval.epistemicStateCounts.NOT_EVALUATED === 18
        && nonNatalEval.rules.every((r) => r.reasonCode === 'NON_NATAL_PERIOD_BLOCKED_D7')
        && filteredEval.ok === true
        && filteredEval.epistemicStateCounts.NOT_EVALUATED === 16 // 15 excluded + R-AX07-03 corpus not evaluated
        && filteredEval.epistemicStateCounts.EVALUATED === 1 // R-AX07-01
        && filteredEval.epistemicStateCounts.UNKNOWN === 1 // R-AX07-02
    );

    // Spoofed authority/publication/precedence flags rejected fail-closed
    const spoofRes = evaluateControlledSynthesisAxes(
        { year: 1974, month: 1, day: 1, hour: 0, gender: 1 },
        { d4Adopted: true, universalPrecedence: true, winnerProfileId: 'VN_TAM_HOP_T1', publication: 'RELEASED' }
    );
    const spoofRejected = (
        spoofRes.ok === false
        && spoofRes.status === 'REFUSED'
        && spoofRes.reasonCode === 'SPOOFED_AUTHORITY_OR_PUBLICATION_FLAG_REJECTED'
    );

    // Runtime D-2, D-4, D-5, D-7 remain strictly unactivated
    const liveKeys = activeDecisions();
    const d2d4d5d7Inactive = (
        !liveKeys.has(DK.D2_STRUCT)
        && !liveKeys.has(DK.D2_DIGEST)
        && !liveKeys.has(DK.D2_UNIT)
        && !liveKeys.has(DK.D4_A)
        && !liveKeys.has('MDC-D4/1#D4-SYN')
        && !liveKeys.has('MDC-D5/1#D5-VCD')
        && !liveKeys.has(DK.D7_LN1)
    );

    const publicPrivateIsolation = verifyPublicPrivateIsolation(REPO_ROOT);
    const engineHygiene = checkLfAndPathHygiene(ENGINE_MODULE_ABS_PATH);
    const verifierHygiene = checkLfAndPathHygiene(__filename);
    const testHygiene = existsSync(WAVE24_TEST_ABS_PATH) ? checkLfAndPathHygiene(WAVE24_TEST_ABS_PATH) : { passed: false };

    const passed = (
        honestTrackingVerified
        && calendarUncertaintyHandled
        && notEvaluatedDistinctFromUnknown
        && spoofRejected
        && d2d4d5d7Inactive
        && publicPrivateIsolation.passed
        && engineHygiene.passed
        && verifierHygiene.passed
        && testHygiene.passed
    );

    return {
        ruleImplementationStatusSummary: statusCounts,
        honestTrackingVerified,
        calendarUncertaintyHandled,
        notEvaluatedDistinctFromUnknown,
        spoofRejected,
        d2d4d5d7Inactive,
        publicPrivateIsolation,
        fileHygiene: {
            engineModulePassed: engineHygiene.passed,
            verifierScriptPassed: verifierHygiene.passed,
            wave24TestSuitePassed: testHygiene.passed,
        },
        ruleTrackingTable,
        passed,
    };
}

export function buildWave24ControlledSynthesisAuditArtifact() {
    const handoffCheck = loadAndVerifyD03Handoff();
    const sectionG01ContractMapping = buildSectionG01ContractMapping(handoffCheck);
    const sectionG02ToG08AxesAnd15LiveWitnesses = buildSectionG02ToG08AxesAndWitnesses(handoffCheck.d03);
    const sectionG09ConclusionCategoriesAndConflicts = buildSectionG09ConclusionCategoriesAndConflicts();
    const sectionG10ClaimIdentityAndDeduplication = buildSectionG10ClaimIdentityAndDeduplication();
    const sectionG11HonestRuleStatusAndBoundaries = buildSectionG11HonestRuleStatusAndBoundaries();

    const passed = (
        sectionG01ContractMapping.passed
        && sectionG02ToG08AxesAnd15LiveWitnesses.passed
        && sectionG09ConclusionCategoriesAndConflicts.passed
        && sectionG10ClaimIdentityAndDeduplication.passed
        && sectionG11HonestRuleStatusAndBoundaries.passed
    );

    const payload = {
        schema: AUDIT_SCHEMA,
        wave: 'WAVE_24',
        workstream: 'G',
        workstreamRange: 'G01-G11',
        engineSchema: CONTROLLED_SYNTHESIS_DIAGNOSTIC_SCHEMA,
        axesContractSchema: CONTROLLED_SYNTHESIS_AXES_CONTRACT_SCHEMA,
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
            sourceAuthentication: 'UNRESOLVED',
            rights: 'UNRESOLVED',
            expertVerified: false,
            winner: null,
            winnerProfileId: null,
            decisionOutcome: 'AI_NO_DECISION',
            definitePersonalPredictionsAllowed: false,
            definiteFutureEventPredictionsAllowed: false,
            scoring: 'NONE',
            netting: false,
            universalPrecedence: false,
            d2Adopted: false,
            d4Adopted: false,
            d5Adopted: false,
            d7Adopted: false,
        },
        legacyPolicyNullLocksVerified: (
            CONTROLLED_SYNTHESIS_POLICY_INVARIANTS.numericScore === null
            && CONTROLLED_SYNTHESIS_POLICY_INVARIANTS.confidencePercentage === null
            && CONTROLLED_SYNTHESIS_POLICY_INVARIANTS.scoring === 'NONE'
            && CONTROLLED_SYNTHESIS_POLICY_INVARIANTS.netting === false
            && CONTROLLED_SYNTHESIS_POLICY_INVARIANTS.winner === null
            && CONTROLLED_SYNTHESIS_POLICY_INVARIANTS.winnerProfileId === null
            && CONTROLLED_SYNTHESIS_POLICY_INVARIANTS.universalPrecedence === false
        ),
        enumerations: {
            conclusionCategories7: [...CONTROLLED_SYNTHESIS_CONCLUSION_CATEGORIES],
            provenanceTiers5: [...CONTROLLED_SYNTHESIS_PROVENANCE_TIERS],
            implementationStatuses3: [...CONTROLLED_SYNTHESIS_RULE_IMPLEMENTATION_STATUSES],
            epistemicStates3: [...CONTROLLED_SYNTHESIS_EPISTEMIC_STATES],
        },
        sectionG01ContractMapping,
        sectionG02ToG08AxesAnd15LiveWitnesses,
        sectionG09ConclusionCategoriesAndConflicts,
        sectionG10ClaimIdentityAndDeduplication,
        sectionG11HonestRuleStatusAndBoundaries,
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
        throw new Error(`WAVE24_CONTROLLED_SYNTHESIS_AUDIT_FAILED:${JSON.stringify({
            g01: sectionG01ContractMapping.passed,
            g02_g08: sectionG02ToG08AxesAnd15LiveWitnesses.passed,
            g09: sectionG09ConclusionCategoriesAndConflicts.passed,
            g10: sectionG10ClaimIdentityAndDeduplication.passed,
            g11: sectionG11HonestRuleStatusAndBoundaries.passed,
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
    const built = buildWave24ControlledSynthesisAuditArtifact();
    const serialized = `${JSON.stringify(built, null, 2)}\n`;

    if (LOCAL_PATH_LEAK_RE.test(serialized)) {
        throw new Error('LOCAL_PATH_LEAK_IN_SERIALIZED_ARTIFACT');
    }

    if (checkMode) {
        if (!existsSync(AUDIT_ARTIFACT_PATH)) {
            process.stderr.write(`MISSING ${relative(REPO_ROOT, AUDIT_ARTIFACT_PATH)}\n`);
            process.exit(1);
        }
        const artifactHygiene = checkLfAndPathHygiene(AUDIT_ARTIFACT_PATH);
        if (!artifactHygiene.passed) {
            process.stderr.write(`HYGIENE_FAILED ${JSON.stringify(artifactHygiene)}\n`);
            process.exit(1);
        }
        const onDisk = readFileSync(AUDIT_ARTIFACT_PATH, 'utf8');
        if (onDisk !== serialized) {
            process.stderr.write('DRIFT_DETECTED in wave24-controlled-synthesis-audit.v1.json\n');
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
            `PASS --check: wave24-controlled-synthesis-audit.v1.json verified `
            + `(axes=7, rules=18 [5 IMPLEMENTED / 8 PARTIAL / 5 BLOCKED_BY_GATE], witnesses=15/15, sha256=${built.artifactSha256})\n`
        );
        return;
    }

    writeFileSync(AUDIT_ARTIFACT_PATH, serialized, 'utf8');
    process.stdout.write(
        `WROTE wave24-controlled-synthesis-audit.v1.json (sha256=${built.artifactSha256})\n`
    );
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
