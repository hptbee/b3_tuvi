// Wave 26 Deterministic Builder & Verifier:
// Phase B — 63-Entry Formation Lifecycle Matrix, Unified Thanh-Pha-Bien Engine,
// P0 FD-P3-28 Release-Ready Handoff & Tier-1 / Tier-2 Cohorts
// (`b3.research-wave26.formation-lifecycle-and-pilots/1`).
//
// Usage:
//   node docs/engineering/research-wave26/formation-lifecycle-and-pilots/build-and-verify.mjs
//   node docs/engineering/research-wave26/formation-lifecycle-and-pilots/build-and-verify.mjs --check

import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { isB3LunarYearUncertain } from '../../../../backend/src/calendar/b3Calendar.js';
import { M, N, U } from '../../../../backend/src/knowledge/semantics/formationsV3/status.js';
import { TRUSTED_FORMATION_DEFINITIONS, TRUSTED_FORMATION_CONVENTIONS } from '../../../../backend/src/knowledge/semantics/formationsV3/catalogV1.js';
import { FORMATION_CONFLICT_VARIANTS_V1 } from '../../../../backend/src/knowledge/semantics/formationsV3/catalogV2.js';
import { prepareFormationChart } from '../../../../backend/src/knowledge/semantics/formationsV3/chartFacts.js';
import { evaluateFormation, evaluateFormationBatch } from '../../../../backend/src/knowledge/semantics/formationsV3/evaluate.js';
import { loadFormationSources } from '../../../../backend/src/knowledge/semantics/formationsV3/sources.js';
import { analyzeFormationSet } from '../../../../backend/src/knowledge/semantics/formationsV3/structure.js';
import { definitionDigestV1 } from '../../../../backend/src/knowledge/semantics/domainContracts/d2FormationAuthority.js';
import { datedEventProblems } from '../../../../backend/src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import {
    EXPECTED_FD_P3_28_DEFINITION_DIGEST_V1,
    EXPECTED_PHIEM_THUY_PASSAGE_DIGEST,
    FORBIDDEN_MISPOINTED_WITNESS_IDS,
    verifyP3PilotStructuralWitnesses,
    buildP3PilotReviewBundle,
    evaluateP3PilotRuntimeGate,
    simulateP3PilotReleaseEligibility,
} from '../../../../backend/src/knowledge/semantics/interpretationV3/p3FormationPilotReadiness.js';
import {
    defaultV3Release,
    V3_DOMAIN_AUTHORITY_V2_BASE,
} from '../../../../backend/src/knowledge/v3Release/v3Runtime.js';
import {
    createInertSpecProbeToken,
    validateTreeV3Ext,
    prepareFormationChartV3Ext,
    castWitnessChart,
} from '../../../../backend/private/formationsV3Ext/index.js';
import {
    CANONICAL_LIFECYCLE_SCHEMA,
    CATALOG_63_LIFECYCLE_SCHEMA,
    CANONICAL_FORMATION_LIFECYCLE_STATES,
    CATALOG_LIFECYCLE_CLASSIFICATIONS,
    SOURCE_TAXONOMY_IDS,
    TAXONOMY_UNIFICATION_MAP,
    computeCanonicalLifecycleState,
    adaptLegacyTaxonomyState,
    reconcile63FormationCatalogLifecycle,
} from '../../../../backend/private/formationsV3Ext/canonicalLifecycleEngine.js';
import {
    DECLARATIVE_PHASE_CATALOG_SCHEMA,
    DECLARATIVE_PHASE_CATALOG,
    evaluateFormationLifecycleDeclarative,
    evaluateAllDeclarativeLifecycles,
} from '../../../../backend/private/formationsV3Ext/declarativePhaseCatalog.js';
import {
    evaluateWave25Combo01TuPhu,
    evaluateWm22Combo10NhatChieuLoiMon,
    evaluateWm22Combo22ThienTuongFlankCanonical,
    evaluateCombo41SplitFormations,
    evaluateCombo46ParityAudit,
} from '../../../../backend/private/trungChau60/wave24FormationsReconciliation.js';
import {
    collectForbiddenEvaluativeKeys,
    verifyPublicToPrivateIsolationBoolean,
} from '../../research-wave24/formations-gaps-and-parity/build-and-verify.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = resolve(__dirname, '../../../..');

export const FD_P3_28_ARTIFACT_PATH = resolve(__dirname, 'fd-p3-28-release-ready-handoff.v1.json');
export const COHORTS_ARTIFACT_PATH = resolve(__dirname, 'tier1-d2p3-and-tier2-w1-cohorts.v1.json');
export const WAVE26_MASTER_ARTIFACT_PATH = resolve(__dirname, 'wave26-formation-lifecycle-and-pilots.v1.json');

export const FD_P3_28_HANDOFF_SCHEMA = 'b3.research-wave26.fd-p3-28-release-ready-handoff/1';
export const COHORTS_HANDOFF_SCHEMA = 'b3.research-wave26.tier1-d2p3-and-tier2-w1-cohorts/1';
export const WAVE26_MASTER_SCHEMA = 'b3.research-wave26.formation-lifecycle-and-pilots/1';

const GOVERNANCE_LOCKS = Object.freeze({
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
});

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

function readLfText(relPath) {
    return readFileSync(resolve(REPO_ROOT, relPath), 'utf8').replaceAll('\r\n', '\n');
}

function sha256LfFile(relPath) {
    return createHash('sha256').update(readLfText(relPath), 'utf8').digest('hex');
}

function collectExtraBannedKeys(value, pathLabel = '$', out = []) {
    if (value === null || typeof value !== 'object') return out;
    if (Array.isArray(value)) {
        value.forEach((item, idx) => collectExtraBannedKeys(item, `${pathLabel}[${idx}]`, out));
        return out;
    }
    for (const key of Object.keys(value)) {
        const lower = key.toLowerCase();
        if (lower === 'when' || lower.startsWith('datedevent')) {
            out.push(`${pathLabel}.${key}`);
        }
        collectExtraBannedKeys(value[key], `${pathLabel}.${key}`, out);
    }
    return out;
}

function verifyArtifactHygiene(name, obj) {
    const forbidden = collectForbiddenEvaluativeKeys(obj);
    const extraBanned = collectExtraBannedKeys(obj);
    const datedIssues = datedEventProblems(obj);
    const serialized = `${JSON.stringify(obj, null, 2)}\n`;
    const hasCr = serialized.includes('\r');
    const hasLocalPath = new RegExp('(?:[A-Za-z]:\\\\|\\/' + 'Users\\/|\\/' + 'home\\/|[A-Za-z]:\\/(?:' + 'Users|' + 'Project)\\/)').test(serialized);
    return {
        name,
        ok: forbidden.length === 0 && extraBanned.length === 0 && datedIssues.length === 0 && !hasCr && !hasLocalPath,
        forbiddenKeys: forbidden,
        extraBannedKeys: extraBanned,
        datedIssues,
        hasCr,
        hasLocalPath,
    };
}

// ============================================================================
// 1. P0 FD-P3-28 RELEASE-READY HANDOFF ARTIFACT
// ============================================================================

export function buildFdP328HandoffArtifact() {
    const fd28 = TRUSTED_FORMATION_DEFINITIONS.find((d) => d.definitionId === 'FD-P3-28');
    const actualDefDigest = definitionDigestV1(fd28);
    const candidateAuthored = JSON.parse(readLfText('docs/engineering/release-preparation/p3-pilot-fd-p3-28/candidate.authored.json'));
    const d2RecordSha256 = sha256LfFile('docs/planning/adoption/v2/D2.ai-delegated.v2.json');
    const t1Decision28Sha256 = sha256LfFile('docs/knowledge/decisions/phiem-thuy-dao-hoa.json');
    const t1SpanSha256 = createHash('sha256')
        .update(readLfText('docs/knowledge/passages/phiem-thuy-dao-hoa/span.txt').split('\n').slice(0, 2).join('\n'), 'utf8')
        .digest('hex');

    const liveActiveKeys = [...(defaultV3Release.activeDecisionIds() ?? [])];
    const liveD2Keys = liveActiveKeys.filter((k) => k.startsWith('MDC-D2/1#')).sort(compareStrings);
    const liveD8aKeys = liveActiveKeys.filter((k) => k.startsWith('MDC-D8A/1#')).sort(compareStrings);

    const witnessVerification = verifyP3PilotStructuralWitnesses({ repoRoot: REPO_ROOT });
    const reviewBundle = buildP3PilotReviewBundle({ repoRoot: REPO_ROOT });
    const staleGateNullAuthority = evaluateP3PilotRuntimeGate({ authority: null });
    const spoofGateAttempt = evaluateP3PilotRuntimeGate({ bypassD2: true });
    const simulatedWithActiveKeysNoReview = simulateP3PilotReleaseEligibility({
        repoRoot: REPO_ROOT,
        simulatedActiveKeys: [...liveD2Keys, ...liveD8aKeys],
    });

    // Execute real ENGINE_CAST Positive, Negative, Adversarial (spoofing/co-host/wrong-palace/FX-02), and Unresolved controls
    const sources = loadFormationSources(REPO_ROOT, TRUSTED_FORMATION_DEFINITIONS);
    const castAndEval = (birthInput) => {
        const w = castWitnessChart(birthInput);
        const preparedV3 = prepareFormationChart({ chart: w.chart, provenance: { kind: 'ENGINE_CAST' } });
        const v3Eval = evaluateFormation('FD-P3-28', preparedV3.handle, {
            definitions: [fd28],
            conventions: TRUSTED_FORMATION_CONVENTIONS,
            sources,
        });
        const declEval = evaluateFormationLifecycleDeclarative(w.handle, 'combo_28');
        const menh = w.chart.palaces.find((p) => p.functionId === 'menh');
        return { w, preparedV3, v3Eval, declEval, menh };
    };

    const pos1 = castAndEval({ year: 1962, month: 9, day: 15, hour: 18, gender: 1 });
    const pos2 = castAndEval({ year: 1973, month: 2, day: 15, hour: 6, gender: 1 });
    const neg1 = castAndEval({ year: 1960, month: 3, day: 15, hour: 8, gender: 1 });
    const neg2 = castAndEval({ year: 1961, month: 2, day: 15, hour: 4, gender: 1 });
    const advWrongPalace = castAndEval({ year: 1962, month: 2, day: 15, hour: 14, gender: 1 });
    const advFx02 = castAndEval({ year: 1972, month: 11, day: 15, hour: 22, gender: 1 });
    const advFx02Batch = evaluateFormationBatch(['FD-P3-27', 'FD-P3-28'], advFx02.preparedV3.handle, { sources });
    const advFx02Structure = analyzeFormationSet(advFx02Batch.results);
    const fx02Check = advFx02Structure.exclusionChecks.find((c) => c.exclusionId === 'FX-02') ?? null;

    const advSpoofDeclarative = evaluateFormationLifecycleDeclarative(pos1.w.handle, 'combo_28', { forceRelease: true });

    // Calendar uncertainty control (2117-02-01 is in b3Calendar lunarYearUncertain)
    // Exercised directly on raw ENGINE_CAST chart WITHOUT options.provenance (F5 / SEC-01)
    const uncertainDate = { year: 2117, month: 2, day: 1, hour: 12, gender: 1 };
    const uncertainFlag = isB3LunarYearUncertain({ year: 2117, month: 2, day: 1 });
    const uncertainCast = castWitnessChart(uncertainDate);
    const uncertainEval = evaluateFormationLifecycleDeclarative(uncertainCast.chart, 'combo_28');

    const controls = {
        positive: [
            {
                controlId: 'POS-1-TY-SOLO-THAM-KINH',
                birthInput: { year: 1962, month: 9, day: 15, hour: 18, gender: 1 },
                menhBranch: pos1.menh.branchName,
                v3Status: pos1.v3Eval.status,
                declarativePrimaryState: pos1.declEval.primaryLifecycleState,
                declarativeActiveStates: pos1.declEval.activeStates,
                verified: pos1.v3Eval.status === 'APPLIES' && pos1.declEval.primaryLifecycleState === 'FULLY_SATISFIED_THANH_CACH',
            },
            {
                controlId: 'POS-2-HOI-LIEM-THAM-DA',
                birthInput: { year: 1973, month: 2, day: 15, hour: 6, gender: 1 },
                menhBranch: pos2.menh.branchName,
                v3Status: pos2.v3Eval.status,
                declarativePrimaryState: pos2.declEval.primaryLifecycleState,
                declarativeActiveStates: pos2.declEval.activeStates,
                verified: pos2.v3Eval.status === 'APPLIES' && pos2.declEval.primaryLifecycleState === 'FULLY_SATISFIED_THANH_CACH',
            },
        ],
        negative: [
            {
                controlId: 'NEG-1-HOI-LIEM-THAM-NO-DA-KINH',
                birthInput: { year: 1960, month: 3, day: 15, hour: 8, gender: 1 },
                menhBranch: neg1.menh.branchName,
                v3Status: neg1.v3Eval.status,
                declarativePrimaryState: neg1.declEval.primaryLifecycleState,
                declarativeActiveStates: neg1.declEval.activeStates,
                verified: neg1.v3Eval.status === 'DOES_NOT_APPLY' && neg1.declEval.primaryLifecycleState === 'PARTIALLY_SATISFIED',
            },
            {
                controlId: 'NEG-2-TY-SOLO-THAM-NO-KINH-DA',
                birthInput: { year: 1961, month: 2, day: 15, hour: 4, gender: 1 },
                menhBranch: neg2.menh.branchName,
                v3Status: neg2.v3Eval.status,
                declarativePrimaryState: neg2.declEval.primaryLifecycleState,
                declarativeActiveStates: neg2.declEval.activeStates,
                verified: neg2.v3Eval.status === 'DOES_NOT_APPLY' && neg2.declEval.primaryLifecycleState === 'PARTIALLY_SATISFIED',
            },
        ],
        adversarial: [
            {
                controlId: 'ADV-1-AUTHORITY-SPOOF-REJECTED',
                pilotGateStatus: spoofGateAttempt.status,
                pilotGateReasons: spoofGateAttempt.reasonCodes,
                declarativeOk: advSpoofDeclarative.ok,
                declarativeReasons: advSpoofDeclarative.reasonCodes,
                verified: spoofGateAttempt.status === 'BLOCKED'
                    && spoofGateAttempt.reasonCodes.includes('AUTHORITY_SPOOF_REJECTED')
                    && advSpoofDeclarative.ok === false
                    && advSpoofDeclarative.reasonCodes.includes('AUTHORITY_SPOOF_REJECTED'),
            },
            {
                controlId: 'ADV-2-WRONG-PALACE-TY-NO-BOC',
                birthInput: { year: 1962, month: 2, day: 15, hour: 14, gender: 1 },
                menhBranch: advWrongPalace.menh.branchName,
                v3Status: advWrongPalace.v3Eval.status,
                declarativePrimaryState: advWrongPalace.declEval.primaryLifecycleState,
                verified: advWrongPalace.v3Eval.status === 'DOES_NOT_APPLY' && advWrongPalace.declEval.primaryLifecycleState === 'NOT_APPLICABLE',
            },
            {
                controlId: 'ADV-3-SYNTHETIC-COHOST-CONTROL',
                fromPilotReadiness: witnessVerification.witnesses.find((w) => w.witnessId === 'NEG-2-TY-WRONG-PALACE-OR-COHOST')?.syntheticCohostControl ?? null,
                verified: witnessVerification.witnesses.find((w) => w.witnessId === 'NEG-2-TY-WRONG-PALACE-OR-COHOST')?.syntheticCohostControl?.verified === true,
            },
            {
                controlId: 'ADV-4-FX02-CU-MON-EXCLUSION',
                birthInput: { year: 1972, month: 11, day: 15, hour: 22, gender: 1 },
                menhBranch: advFx02.menh.branchName,
                fd28Status: advFx02.v3Eval.status,
                fx02ExclusionCheck: fx02Check,
                conflicts: advFx02Structure.conflicts,
                verified: advFx02.v3Eval.status === 'DOES_NOT_APPLY' && fx02Check?.state === 'CONSISTENT' && advFx02Structure.conflicts.length === 0,
            },
        ],
        unresolvedCalendar: [
            {
                controlId: 'UNRES-1-LUNAR-YEAR-BOUNDARY-UNCERTAIN',
                birthInput: uncertainDate,
                isB3LunarYearUncertain: uncertainFlag,
                declarativeOk: uncertainEval.ok,
                declarativePrimaryState: uncertainEval.primaryLifecycleState,
                reasonCodes: uncertainEval.reasonCodes,
                verified: uncertainFlag === true
                    && uncertainEval.primaryLifecycleState === 'EXPLICITLY_UNRESOLVED'
                    && uncertainEval.reasonCodes.includes('LUNAR_YEAR_BOUNDARY_UNCERTAIN'),
            },
        ],
    };

    const allControlsVerified = [
        ...controls.positive,
        ...controls.negative,
        ...controls.adversarial,
        ...controls.unresolvedCalendar,
    ].every((c) => c.verified === true);

    const candidate0 = candidateAuthored.candidates[0];
    const sentenceMapHasComparativeJ1J2 = candidate0.sentenceMap.some(
        (row) => row.sourceIds.includes('J1:145') || row.sourceIds.includes('J2:278')
    );

    const pinsVerified = Boolean(
        actualDefDigest === EXPECTED_FD_P3_28_DEFINITION_DIGEST_V1
        && t1SpanSha256 === EXPECTED_PHIEM_THUY_PASSAGE_DIGEST
        && t1Decision28Sha256 === 'b335b81b52e2b264eaf8d7d243c3dd2308a0f8d6853f4fd2ce401d46664ff6fb'
        && d2RecordSha256 === '4b686f3e72503d80aadc39d19e15880a11f1b9b01c4780005024f9a76e2c761c'
        && /^[0-9a-f]{40}$/.test(V3_DOMAIN_AUTHORITY_V2_BASE)
        && liveD2Keys.length === 3
        && witnessVerification.ok === true
        && reviewBundle.ok === true
    );

    const core = {
        schema: FD_P3_28_HANDOFF_SCHEMA,
        ok: pinsVerified && allControlsVerified,
        priority: 'P0',
        formationId: 'combo_28',
        definitionId: 'FD-P3-28',
        candidateId: 'P3C-28-02',
        unitId: 'P3:formation:phiem_thuy_dao_hoa:1',
        formationName: 'Phiếm Thủy Đào Hoa',
        verifiedPins: {
            definitionDigestV1: actualDefDigest,
            expectedDefinitionDigestV1: EXPECTED_FD_P3_28_DEFINITION_DIGEST_V1,
            t1PhuGiai84PassageDigest: t1SpanSha256,
            expectedPassageDigest: EXPECTED_PHIEM_THUY_PASSAGE_DIGEST,
            t1Decision28Sha256,
            forbiddenMispointedWitnessIds: [...FORBIDDEN_MISPOINTED_WITNESS_IDS],
            d2DelegatedRecordPath: 'docs/planning/adoption/v2/D2.ai-delegated.v2.json',
            d2DelegatedRecordSha256: d2RecordSha256,
            liveAuthorityV2Base: V3_DOMAIN_AUTHORITY_V2_BASE,
            liveActiveD2Keys: liveD2Keys,
            liveActiveD8aKeys: liveD8aKeys,
            currentReviewBundleContentDigest: reviewBundle.contentDigest,
            currentReviewBundleDigest: reviewBundle.bundleDigest,
            pinsVerified,
        },
        citationScopingCleanupRecommendation: {
            issueDetected: sentenceMapHasComparativeJ1J2,
            currentState: 'Every sentenceMap row in candidate.authored.json lists comparative witnesses J1:145 (0f03f83c...) and J2:278 (b6d230e1...) alongside T1-PHU-GIAI-84.',
            recommendedActionForAnti1: 'Retain J1:145 and J2:278 in comparativeWitnesses metadata only; scope sentenceMap[].sourceIds strictly to T1-PHU-GIAI-84 (plus T1-DECISION-28 / D2-CONTRACT / D8A-ADOPTION / EDITORIAL-POLICY where applicable) so editorial review Q1 verifies strict single-source provenance without cross-source conflation.',
            recomputeRequiredAfterCleanup: 'Recompute contentDigest and bundleDigest via buildP3PilotReviewBundle() before submitting to carbon-high-editorial Q1-Q8.',
        },
        staleReadinessGateFinding: {
            location: 'backend/src/knowledge/semantics/interpretationV3/p3FormationPilotReadiness.js:695',
            observedBehaviorWithNullAuthority: staleGateNullAuthority.status,
            observedSimulatedWithLiveKeysNoReview: simulatedWithActiveKeysNoReview.status,
            defectDescription: 'evaluateP3PilotRuntimeGate() hardcodes status: BLOCKED_PENDING_ADOPTION even if a live Scope-004 authority capability with MDC-D2/1 active keys is passed.',
            exactPatchBlueprint: [
                'Step 1 (p3FormationPilotReadiness.js): Derive status dynamically from d2Auth.adopted && eligibility.eligibleForUnit -> READY_FOR_EDITORIAL_REVIEW (keep BLOCKED_PENDING_ADOPTION whenever MDC-D2/1 is missing; keep publication: WITHHELD and interpretationAllowed: false).',
                'Step 2 (candidate.authored.json): Apply citation-scoping cleanup keeping J1:145 and J2:278 comparative-only and scoping sentenceMap strictly to T1-PHU-GIAI-84.',
                'Step 3 (Editorial Review): Submit regenerated review bundle to independent default-tier reviewer carbon-high-editorial (gemini-4-carbon-high) for Q1-Q8 verdict bound to exact contentDigest and definitionDigestV1.',
                'Step 4 (v3Release Registration): Upon APPROVE verdict, register P3:formation:phiem_thuy_dao_hoa:1 in backend/src/knowledge/v3Release/v3-release.v1.json and wire formation evaluation in v3Runtime.js without auto-releasing any other combo.',
                'Step 5 (Peer Display D2-R6/R7): Anchor strictly to menh via attachFormationToPalace(..., via: ANCHOR) and display beside single-star tham_lang / liem_trinh readings via formationStarPeers with precedence: NONE, netting: false, suppression: false.',
            ],
        },
        controls,
        allControlsVerified,
        ...GOVERNANCE_LOCKS,
    };

    return {
        ...core,
        artifactSha256: sha256Canonical(core),
    };
}

// ============================================================================
// 2. TIER-1 (D2P-3) & TIER-2 (W1 pureGeometrySpecs7) COHORTS HANDOFF ARTIFACT
// ============================================================================

export function buildTier1AndTier2CohortsArtifact() {
    const byDefId = new Map(FORMATION_CONFLICT_VARIANTS_V1.map((d) => [d.definitionId, d]));
    const evalChart = (formationId, birthInput) => {
        const w = castWitnessChart(birthInput);
        const decl = evaluateFormationLifecycleDeclarative(w.handle, formationId);
        const menh = w.chart.palaces.find((p) => p.functionId === 'menh');
        const dienTrach = w.chart.palaces.find((p) => p.functionId === 'dien_trach');
        return {
            birthInput,
            menhBranch: menh?.branchName ?? null,
            dienTrachBranch: dienTrach?.branchName ?? null,
            primaryLifecycleState: decl.primaryLifecycleState,
            activeStates: decl.activeStates,
            establishmentStatus: decl.phaseTreeResults.establishment?.status ?? null,
        };
    };

    // Tier 1: 3 formations (FD-V07, FD-V12A, FD-V55A)
    const v07Pos = evalChart('combo_07', { year: 1970, month: 3, day: 15, hour: 2, gender: 1 });
    const v07Neg = evalChart('combo_07', { year: 1970, month: 1, day: 15, hour: 18, gender: 1 });

    const v12PosSuu = evalChart('combo_12', { year: 1970, month: 1, day: 15, hour: 0, gender: 1 });
    const v12PosMui = evalChart('combo_12', { year: 1973, month: 5, day: 15, hour: 20, gender: 1 });
    const v12Neg = evalChart('combo_12', { year: 1970, month: 1, day: 15, hour: 12, gender: 1 });

    const v55Pos = evalChart('combo_55', { year: 1976, month: 9, day: 15, hour: 6, gender: 1 });
    const v55Neg = evalChart('combo_55', { year: 1970, month: 1, day: 15, hour: 14, gender: 1 });

    const tier1Formations = [
        {
            formationId: 'combo_07',
            recommendedDefinitionId: 'FD-V07A',
            siblingDefinitionId: 'FD-V07B',
            name: 'Cự Nhật Đồng Cung',
            locator: 'phu-giai/88',
            spanPath: 'docs/knowledge/passages/cu-nhat-dong-cung/span.txt',
            passageDigest: byDefId.get('FD-V07A').source.passageDigest,
            definitionDigests: {
                FD_V07A: definitionDigestV1(byDefId.get('FD-V07A')),
                FD_V07B: definitionDigestV1(byDefId.get('FD-V07B')),
            },
            d2p3TieBreakRationale: 'Both REVIEW_A (FD-V07A) and REVIEW_B (FD-V07B) emit the identical AST predicate zone(menh, [cu_mon, thai_duong]) and identical condition IDs; disagreement was solely on legacy runtime comparison verdict (PARTIAL vs MATCH). Zero blocked operands, zero Q-19.5 qualifiers, zero unapproved conventions.',
            witnesses: {
                positive: [{ witnessLabel: 'T1-V07-POS-DAN', ...v07Pos, verified: v07Pos.primaryLifecycleState === 'FULLY_SATISFIED_THANH_CACH' }],
                negative: [{ witnessLabel: 'T1-V07-NEG-CU-ONLY', ...v07Neg, verified: v07Neg.establishmentStatus === N }],
            },
            candidateDraft: {
                candidateId: 'P3C-07-DRAFT-01',
                unitId: 'P3:formation:cu_nhat_dong_cung:1',
                status: 'INERT',
                publication: 'WITHHELD',
                editorialReview: 'NOT_PERFORMED',
                interpretationAllowed: false,
                polarity: 'FAVOURABLE',
                draftVietnameseSummary: 'Theo sách ghi, cung Mệnh có Cự Môn và Thái Dương đồng cung tọa thủ gọi là cách Cự Nhật đồng cung, quan phong tam đại; sách chép từ đời ông, đời cha đã vinh hiển và liên tục ba đời đều có danh giá.',
                conditionSummaryVi: 'Cung Mệnh có cả hai sao Cự Môn và Thái Dương đồng cung tọa thủ.',
                exclusionSummaryVi: 'Đoạn Phú giải mục 88 không nêu điều kiện phá cách hay ngoại lệ miễn trừ riêng.',
                cautionNoticeVi: 'Đây là lời cổ thư chép về một cách cục truyền thống, không phải lời phán đoán tất định về địa vị hay hoàn cảnh gia đình của một cá nhân cụ thể.',
                attributionVi: 'Tử Vi Đẩu Số Tân Biên (Thái Thứ Lang), phần Phú giải, mục 88.',
                sourceDisclosureVi: 'Diễn giải theo sách cổ Tử Vi; bản chép nguồn chưa được đối chiếu với bản khắc gốc.',
            },
        },
        {
            formationId: 'combo_12',
            recommendedDefinitionId: 'FD-V12A',
            siblingDefinitionId: 'FD-V12B',
            name: 'Tham Vũ Đồng Hành',
            locator: 'phu-giai/83',
            spanPath: 'docs/knowledge/passages/tham-vu-dong-hanh/span.txt',
            passageDigest: byDefId.get('FD-V12A').source.passageDigest,
            definitionDigests: {
                FD_V12A: definitionDigestV1(byDefId.get('FD-V12A')),
                FD_V12B: definitionDigestV1(byDefId.get('FD-V12B')),
            },
            d2p3TieBreakRationale: 'Both reviewers returned MATCH; REVIEW_B (FD-V12B) redundantly emitted branch_suu alongside branch_suu_mui, creating an unintended conjunctive Suu-only predicate that excludes Mui despite literal span text naming both Suu and Mui. FD-V12A matches the exact span across both Suu and Mui with zero blocked operands.',
            witnesses: {
                positive: [
                    { witnessLabel: 'T1-V12A-POS-SUU', ...v12PosSuu, verified: v12PosSuu.primaryLifecycleState === 'FULLY_SATISFIED_THANH_CACH' },
                    { witnessLabel: 'T1-V12A-POS-MUI', ...v12PosMui, verified: v12PosMui.primaryLifecycleState === 'FULLY_SATISFIED_THANH_CACH' },
                ],
                negative: [{ witnessLabel: 'T1-V12A-NEG-MUI-NO-THAM-VU', ...v12Neg, verified: v12Neg.establishmentStatus === N }],
            },
            candidateDraft: {
                candidateId: 'P3C-12-DRAFT-01',
                unitId: 'P3:formation:tham_vu_dong_hanh:1',
                status: 'INERT',
                publication: 'WITHHELD',
                editorialReview: 'NOT_PERFORMED',
                interpretationAllowed: false,
                polarity: 'FAVOURABLE',
                draftVietnameseSummary: 'Theo sách ghi, cung Mệnh an tại Sửu hoặc Mùi có Tham Lang và Vũ Khúc tọa thủ đồng cung gọi là cách Tham Vũ đồng hành; sách chép về già có uy quyền, được nhiều người lui tới thần phục.',
                conditionSummaryVi: 'Cung Mệnh an tại cung Sửu hoặc cung Mùi, có Tham Lang và Vũ Khúc tọa thủ đồng cung.',
                exclusionSummaryVi: 'Đoạn Phú giải mục 83 không nêu điều kiện phá cách riêng trong phạm vi đoạn nguồn.',
                cautionNoticeVi: 'Đây là lời cổ thư mô tả cách cục truyền thống với sắc thái phát đạt muộn, không phải lời phán đoán tất định về thời điểm hay kết quả cụ thể của một cá nhân.',
                attributionVi: 'Tử Vi Đẩu Số Tân Biên (Thái Thứ Lang), phần Phú giải, mục 83.',
                sourceDisclosureVi: 'Diễn giải theo sách cổ Tử Vi; bản chép nguồn chưa được đối chiếu với bản khắc gốc.',
            },
        },
        {
            formationId: 'combo_55',
            recommendedDefinitionId: 'FD-V55A',
            siblingDefinitionId: 'FD-V55B',
            name: 'Nhật Lệ Trung Thiên',
            locator: 'phu-giai/70',
            spanPath: 'docs/knowledge/passages/nhat-le-trung-thien/span.txt',
            passageDigest: byDefId.get('FD-V55A').source.passageDigest,
            definitionDigests: {
                FD_V55A: definitionDigestV1(byDefId.get('FD-V55A')),
                FD_V55B: definitionDigestV1(byDefId.get('FD-V55B')),
            },
            d2p3TieBreakRationale: 'REVIEW_A (FD-V55A) reads "nên rất sáng sủa tốt đẹp" as a grammatical consequence ("nên" = therefore) of Thái Dương occupying Ngọ, requiring only branch(menh, [Ngọ]) AND thai_duong in menh. REVIEW_B (FD-V55B) adds a redundant brightness gate that is blocked under MDC-P2BR/1 despite Thái Dương at Ngọ being invariantly bright (Vượng/Miếu). Adopting FD-V55A resolves the conflict cleanly with zero blocked operands.',
            witnesses: {
                positive: [{ witnessLabel: 'T1-V55A-POS-NGO', ...v55Pos, verified: v55Pos.primaryLifecycleState === 'FULLY_SATISFIED_THANH_CACH' }],
                negative: [{ witnessLabel: 'T1-V55A-NEG-NGO-NO-THAI-DUONG', ...v55Neg, verified: v55Neg.establishmentStatus === N }],
            },
            candidateDraft: {
                candidateId: 'P3C-55-DRAFT-01',
                unitId: 'P3:formation:nhat_le_trung_thien:1',
                status: 'INERT',
                publication: 'WITHHELD',
                editorialReview: 'NOT_PERFORMED',
                interpretationAllowed: false,
                polarity: 'MIXED_FAVOURABLE_WITH_CAUTION',
                draftVietnameseSummary: 'Theo sách ghi, cung Mệnh an tại Ngọ có Thái Dương tọa thủ gọi là cách Nhật lệ trung thiên, ví như mặt trời rực rỡ trên tầng cao. Sách chép tuổi Canh, Tân, Đinh, Kỷ có cách này thường hay chuyên quyền nhưng hưởng phú quý lớn; các tuổi khác cũng hưởng giàu sang trọn đời.',
                conditionSummaryVi: 'Cung Mệnh an tại cung Ngọ và có Thái Dương tọa thủ (phân biệt ghi chú theo thiên can năm sinh trong đoạn sách cổ mang tính mô tả kèm theo).',
                exclusionSummaryVi: 'Đoạn Phú giải mục 70 không nêu điều kiện phá cách riêng trong phạm vi đoạn nguồn.',
                cautionNoticeVi: 'Đây là lời cổ thư ghi nhận cả khía cạnh phú quý lẫn khuynh hướng chuyên quyền theo từng tuổi, không phải lời phán đoán tất định về tài sản hay tính cách cá nhân.',
                attributionVi: 'Tử Vi Đẩu Số Tân Biên (Thái Thứ Lang), phần Phú giải, mục 70.',
                sourceDisclosureVi: 'Diễn giải theo sách cổ Tử Vi; bản chép nguồn chưa được đối chiếu với bản khắc gốc.',
            },
        },
    ];

    const tier1AllVerified = tier1Formations.every(
        (f) => f.witnesses.positive.every((w) => w.verified) && f.witnesses.negative.every((w) => w.verified)
    );

    // Tier 2: 7 Ming W1 pureGeometrySpecs7 formations
    const execSpecs = JSON.parse(readLfText('docs/engineering/classical-source-research/formations-ast-ext-and-executable-specs-v1/ast-v3-ext-executable-specs.json'));
    const witnessBundle = JSON.parse(readLfText('docs/engineering/classical-source-research/formations-ast-ext-and-executable-specs-v1/boundary-negative-witnesses-and-histograms.json'));
    const structuredCandidates = JSON.parse(readLfText('docs/engineering/classical-source-research/evidence-candidates-and-handoffs-v1/structured-candidates.json'));

    const cwById = new Map(witnessBundle.chartRegistry.map((x) => [x.chartWitnessId, x]));
    const candById = new Map(structuredCandidates.priority1W1MissingFormations.map((c) => [c.candidateId, c]));

    const tier2Formations = execSpecs.pureGeometrySpecs7.map((spec) => {
        const cand = candById.get(spec.candidateId);
        const posCwId = spec.unmodifiedFormationsV3Check.positiveWitnessCwId;
        const negCwId = spec.unmodifiedFormationsV3Check.negativeWitnessCwId;
        const posCw = cwById.get(posCwId);
        const negCw = cwById.get(negCwId);

        const posEval = evalChart(spec.formationId, posCw.birthInput);
        const negEval = evalChart(spec.formationId, negCw.birthInput);

        // Live-verify every W1 spanLfSha256 anchor directly against repository files on disk
        const verifiedW1Anchors = (cand?.witnessAnchors ?? []).map((anchor) => {
            const text = readLfText(anchor.file);
            const fullFileSha256 = createHash('sha256').update(text, 'utf8').digest('hex');
            const span = text.split('\n').slice(anchor.startLine - 1, anchor.endLine).join('\n');
            const computedSpanSha256 = createHash('sha256').update(span, 'utf8').digest('hex');
            return {
                anchorRole: anchor.anchorRole,
                file: anchor.file,
                startLine: anchor.startLine,
                endLine: anchor.endLine,
                expectedFileLfSha256: anchor.fileLfSha256,
                expectedSpanLfSha256: anchor.spanLfSha256,
                computedSpanLfSha256: computedSpanSha256,
                fileHashMatched: fullFileSha256 === anchor.fileLfSha256,
                spanHashMatched: computedSpanSha256 === anchor.spanLfSha256,
                readingTier: anchor.readingTier,
            };
        });

        const posOk = posEval.primaryLifecycleState === 'FULLY_SATISFIED_THANH_CACH';
        const negOk = negEval.establishmentStatus === N;
        const anchorsOk = verifiedW1Anchors.length > 0 && verifiedW1Anchors.every((a) => a.fileHashMatched && a.spanHashMatched);

        return {
            definitionId: spec.definitionId,
            formationId: spec.formationId,
            candidateId: spec.candidateId,
            name: spec.name,
            classicalTitleZh: spec.classicalTitleZh,
            anchors: spec.anchors,
            astTreeValidated: validateTreeV3Ext(spec.astTree).valid,
            w1WitnessAnchors: verifiedW1Anchors,
            allW1AnchorsHashVerified: anchorsOk,
            witnesses: {
                positive: { cwId: posCwId, ...posEval, verified: posOk },
                negative: { cwId: negCwId, ...negEval, verified: negOk },
            },
            promotionChecklist: [
                'Anti 2: Complete dual blind primary W1 transcription check & classical reading review for pinned spanLfSha256.',
                'Anti 1: Register source_bound definition in formationsV3 catalog under MDC-D2/1 (zero D-1/D-3/D-5/D-7/SP-01 blocked operands).',
                'Anti 2/1: Author Vietnamese candidate obeying OD-INTERP-01/02 with UNRESOLVED sourceAuthentication/rights disclosure.',
                'Editorial: Obtain independent carbon-high-editorial Q1-Q8 APPROVE verdict bound to contentDigest & definitionDigestV1.',
            ],
            verified: posOk && negOk && anchorsOk,
        };
    });

    const tier2AllVerified = tier2Formations.length === 7 && tier2Formations.every((f) => f.verified === true);

    const core = {
        schema: COHORTS_HANDOFF_SCHEMA,
        ok: tier1AllVerified && tier2AllVerified,
        tier1D2p3Cohort: {
            count: tier1Formations.length,
            targetDecision: 'Bounded Carbon High AI_DELEGATED_DOMAIN_DECISION (D2P-3 narrow tie-break for combo_07, combo_12, combo_55 only; excludes 0/518,400 impossible combos 05, 38, 48 and Q-19.5/marker/brightness combos 11, 26, 34)',
            allVerified: tier1AllVerified,
            formations: tier1Formations,
        },
        tier2W1PureGeometryCohort: {
            count: tier2Formations.length,
            upstreamSource: 'docs/engineering/classical-source-research/formations-ast-ext-and-executable-specs-v1/ast-v3-ext-executable-specs.json#pureGeometrySpecs7',
            allVerified: tier2AllVerified,
            formations: tier2Formations,
        },
        ...GOVERNANCE_LOCKS,
    };

    return {
        ...core,
        artifactSha256: sha256Canonical(core),
    };
}

// ============================================================================
// 3. WAVE 26 MASTER AUDIT & VERIFICATION ARTIFACT
// ============================================================================

export function buildWave26MasterArtifact(fdP328Artifact, cohortsArtifact) {
    // Phase B1: 63-entry reconciliation
    const catalog63 = reconcile63FormationCatalogLifecycle({ repoRoot: REPO_ROOT });

    // Phase B3: 4-taxonomy unification + invariant proofs
    const taxonomyAdapterChecks = [];
    for (const taxId of SOURCE_TAXONOMY_IDS) {
        for (const rawState of Object.keys(TAXONOMY_UNIFICATION_MAP[taxId].stateMap)) {
            const adapted = adaptLegacyTaxonomyState(taxId, rawState);
            taxonomyAdapterChecks.push({
                sourceTaxonomy: taxId,
                rawState,
                canonicalState: adapted.canonicalState,
                ok: adapted.ok && CANONICAL_FORMATION_LIFECYCLE_STATES.includes(adapted.canonicalState),
            });
        }
    }

    // Explicit Phase B3 invariant proof vectors
    const invPrimaryOnly = computeCanonicalLifecycleState({
        formationId: 'combo_28',
        definitionId: 'FD-P3-28',
        baseStructure: { status: M, sourceSupported: true, evidenceRefs: ['T1-PHU-GIAI-84#base'] },
        establishment: { status: N, sourceSupported: true, evidenceRefs: ['T1-PHU-GIAI-84#full'] },
    });
    const invSingleAdverse = computeCanonicalLifecycleState({
        formationId: 'combo_07',
        definitionId: 'FD-V07A',
        baseStructure: { status: M, sourceSupported: true, evidenceRefs: ['phu-giai/88#base'] },
        establishment: { status: M, sourceSupported: true, evidenceRefs: ['phu-giai/88#full'] },
        breaker: { status: M, sourceSupported: false, evidenceRefs: [] },
        adverseSignals: ['single_adverse_star:hoa_tinh_without_source_predicate'],
    });
    const invPolarityContrast = computeCanonicalLifecycleState({
        formationId: 'combo_55',
        definitionId: 'FD-V55A',
        baseStructure: { status: M, sourceSupported: true, evidenceRefs: ['phu-giai/70#base'] },
        establishment: { status: M, sourceSupported: true, evidenceRefs: ['phu-giai/70#full'] },
        transformation: { status: M, sourceSupported: false, evidenceRefs: [] },
        polarityContrastSignals: ['adverse_auxiliary_contrast_without_source_predicate'],
    });
    const invBreakAndRescue = computeCanonicalLifecycleState({
        formationId: 'combo_01',
        definitionId: 'FD-01',
        baseStructure: { status: M, sourceSupported: true, evidenceRefs: ['A3-SPEC-WM22-01#base'] },
        establishment: { status: M, sourceSupported: true, evidenceRefs: ['A3-SPEC-WM22-01#est'] },
        reinforcement: { status: M, sourceSupported: true, evidenceRefs: ['A3-SPEC-WM22-01#reinf'] },
        breaker: { status: M, sourceSupported: true, evidenceRefs: ['WAVE25_COMBO01_BREAKER_AST#6sat'] },
        rescue: { status: M, sourceSupported: true, evidenceRefs: ['A3-SPEC-WM22-01#rescue'] },
    });

    const phaseB3Invariants = {
        primaryStarsAloneNeverThanhCach:
            invPrimaryOnly.ok === true
            && invPrimaryOnly.activeStates.includes('BASE_STRUCTURAL_PRESENT')
            && !invPrimaryOnly.activeStates.includes('FULLY_SATISFIED_THANH_CACH')
            && invPrimaryOnly.invariantsVerified.primaryStarsAloneNeverThanhCach === true,
        singleAdverseStarNeverAutoPhaCach:
            invSingleAdverse.ok === true
            && !invSingleAdverse.activeStates.includes('FORMATION_BROKEN_PHA_CACH')
            && invSingleAdverse.preservedEvidence.adverseSignalsWithoutBreaker.length === 1
            && invSingleAdverse.invariantsVerified.singleAdverseStarNeverAutoPhaCach === true,
        polarityContrastNeverAutoBienCach:
            invPolarityContrast.ok === true
            && !invPolarityContrast.activeStates.includes('FORMATION_TRANSFORMED_BIEN_CACH')
            && invPolarityContrast.preservedEvidence.polarityContrastsWithoutTransformation.length === 1
            && invPolarityContrast.invariantsVerified.polarityContrastNeverAutoBienCach === true,
        breakAndRescueBothPreservedNonNetted:
            invBreakAndRescue.ok === true
            && invBreakAndRescue.activeStates.includes('FORMATION_BROKEN_PHA_CACH')
            && invBreakAndRescue.activeStates.includes('CUU_GIAI_RESTORED')
            && invBreakAndRescue.activeStates.includes('FAVOURABLE_REINFORCEMENT')
            && invBreakAndRescue.bothBreakAndRescuePreserved === true
            && invBreakAndRescue.contradictoryEvidencePreserved === true
            && invBreakAndRescue.polarityNetted === false
            && invBreakAndRescue.transitions.every((t) => Array.isArray(t.evidenceRefs) && t.evidenceRefs.length > 0),
        allTaxonomyMappingsValid: taxonomyAdapterChecks.every((c) => c.ok === true),
    };

    // Phase B2: Declarative AST Phase Catalog parity checks across flagship contrasts
    const probeD3 = createInertSpecProbeToken({
        mode: 'INERT_SPEC_PROBE',
        d1BrightnessActive: true,
        d3TuHoaActive: true,
        sp01MarkerActive: true,
        d7TemporalAdopted: false,
    });

    const w01Broken = castWitnessChart({ year: 1977, month: 6, day: 23, hour: 8, gender: 1 });
    const w01Clean = castWitnessChart({ year: 1974, month: 6, day: 25, hour: 8, gender: 1 });
    const w10Day = castWitnessChart({ year: 1982, month: 10, day: 15, hour: 12, gender: 1 });
    const w10Boundary = castWitnessChart({ year: 1985, month: 8, day: 15, hour: 8, gender: 1 });
    const w10Night = castWitnessChart({ year: 1975, month: 3, day: 25, hour: 0, gender: 1 });
    const w15Cw42 = castWitnessChart({ year: 1993, month: 5, day: 15, hour: 10, gender: 1 });
    const w22Chart = castWitnessChart({ year: 1975, month: 3, day: 14, hour: 22, gender: 1 });
    const w41aChart = castWitnessChart({ year: 1974, month: 2, day: 15, hour: 10, gender: 1 });
    const w44Cw28 = castWitnessChart({ year: 1962, month: 2, day: 8, hour: 20, gender: 1 });
    const w44Cw26 = castWitnessChart({ year: 1994, month: 2, day: 15, hour: 14, gender: 1 });
    const w46Cw16 = castWitnessChart({ year: 1984, month: 2, day: 15, hour: 20, gender: 1 });

    const d01Broken = evaluateFormationLifecycleDeclarative(w01Broken.handle, 'combo_01', { probeToken: probeD3 });
    const p01Broken = evaluateWave25Combo01TuPhu(w01Broken.chart, { probeToken: probeD3 });
    const d01Clean = evaluateFormationLifecycleDeclarative(w01Clean.handle, 'combo_01', { probeToken: probeD3 });
    const p01Clean = evaluateWave25Combo01TuPhu(w01Clean.chart, { probeToken: probeD3 });

    const d10Day = evaluateFormationLifecycleDeclarative(w10Day.handle, 'combo_10', { probeToken: probeD3 });
    const d10Boundary = evaluateFormationLifecycleDeclarative(w10Boundary.handle, 'combo_10', { probeToken: probeD3 });
    const d10Night = evaluateFormationLifecycleDeclarative(w10Night.handle, 'combo_10', { probeToken: probeD3 });
    const p10Night = evaluateWm22Combo10NhatChieuLoiMon(w10Night.chart, { probeToken: probeD3 });

    const d15Closed = evaluateFormationLifecycleDeclarative(w15Cw42.handle, 'combo_15');
    const d15Probe = evaluateFormationLifecycleDeclarative(w15Cw42.handle, 'combo_15', { probeToken: probeD3 });

    const d22Closed = evaluateFormationLifecycleDeclarative(w22Chart.handle, 'combo_22');
    const d22Probe = evaluateFormationLifecycleDeclarative(w22Chart.handle, 'combo_22', { probeToken: probeD3 });
    const p22Closed = evaluateWm22Combo22ThienTuongFlankCanonical(w22Chart.chart);
    const p22Probe = evaluateWm22Combo22ThienTuongFlankCanonical(w22Chart.chart, { probeToken: probeD3 });

    const d41aEval = evaluateFormationLifecycleDeclarative(w41aChart.handle, 'combo_41a');
    const p41aEval = evaluateCombo41SplitFormations(w41aChart.chart);

    const d44Cw28Closed = evaluateFormationLifecycleDeclarative(w44Cw28.handle, 'combo_44');
    const d44Cw28Probe = evaluateFormationLifecycleDeclarative(w44Cw28.handle, 'combo_44', { probeToken: probeD3 });
    const d44Cw26Probe = evaluateFormationLifecycleDeclarative(w44Cw26.handle, 'combo_44', { probeToken: probeD3 });

    const d46Cw16 = evaluateFormationLifecycleDeclarative(w46Cw16.handle, 'combo_46');
    const p46Cw16 = evaluateCombo46ParityAudit(w46Cw16.chart);

    const batchAll18 = evaluateAllDeclarativeLifecycles(w01Clean.handle);

    const declarativeParityChecks = {
        catalogSpecCountMatches27: DECLARATIVE_PHASE_CATALOG.length === 27 && batchAll18.totalSpecs === DECLARATIVE_PHASE_CATALOG.length && batchAll18.ok === true,
        combo01Wave25BreakerParity:
            d01Broken.activeStates.includes('FORMATION_BROKEN_PHA_CACH')
            && p01Broken.state === 'PHA_CACH_BROKEN'
            && d01Clean.primaryLifecycleState !== 'FORMATION_BROKEN_PHA_CACH'
            && p01Clean.state === 'THANH_CACH',
        combo10DayBoundaryNightParity:
            d10Day.activeStates.includes('FULLY_SATISFIED_THANH_CACH')
            && d10Boundary.activeStates.includes('EXPLICITLY_UNRESOLVED')
            && d10Night.activeStates.includes('FORMATION_BROKEN_PHA_CACH')
            && p10Night.state === 'PHA_CACH_BROKEN',
        combo15ClosedVsD3Probe:
            d15Closed.primaryLifecycleState === 'EXPLICITLY_UNRESOLVED'
            && d15Probe.activeStates.includes('FULLY_SATISFIED_THANH_CACH'),
        combo22D3FailClosedParity:
            d22Closed.activeStates.includes('EXPLICITLY_UNRESOLVED')
            && !d22Closed.activeStates.includes('FULLY_SATISFIED_THANH_CACH')
            && p22Closed.state === 'UNRESOLVED'
            && d22Probe.activeStates.includes('FULLY_SATISFIED_THANH_CACH')
            && p22Probe.state === 'THANH_CACH',
        combo41aEvaluatesCleanly:
            d41aEval.ok === true && p41aEval.ok === true,
        combo44TuHoaOnStarBinding:
            d44Cw28Closed.primaryLifecycleState === 'EXPLICITLY_UNRESOLVED'
            && d44Cw28Probe.activeStates.includes('FULLY_SATISFIED_THANH_CACH')
            && !d44Cw26Probe.activeStates.includes('FULLY_SATISFIED_THANH_CACH'),
        combo46ParityWithWave24:
            d46Cw16.activeStates.includes('FULLY_SATISFIED_THANH_CACH') && p46Cw16.ok === true,
    };

    // Targeted security & correctness regression checks (F1-F5 & SEC-01..04)
    const f1ReinfUnres = computeCanonicalLifecycleState({
        formationId: 'combo_01',
        definitionId: 'FD-01',
        baseStructure: { status: M, sourceSupported: true, evidenceRefs: ['f1#base'] },
        establishment: { status: M, sourceSupported: true, evidenceRefs: ['f1#est'] },
        reinforcement: { status: U, sourceSupported: true, evidenceRefs: ['f1#reinf'] },
    });
    const f1BrkUnres = computeCanonicalLifecycleState({
        formationId: 'combo_01',
        definitionId: 'FD-01',
        baseStructure: { status: M, sourceSupported: true, evidenceRefs: ['f1#base'] },
        establishment: { status: M, sourceSupported: true, evidenceRefs: ['f1#est'] },
        breaker: { status: U, sourceSupported: true, evidenceRefs: ['f1#brk'] },
    });
    const f1TransUnres = computeCanonicalLifecycleState({
        formationId: 'combo_01',
        definitionId: 'FD-01',
        baseStructure: { status: M, sourceSupported: true, evidenceRefs: ['f1#base'] },
        establishment: { status: M, sourceSupported: true, evidenceRefs: ['f1#est'] },
        transformation: { status: U, sourceSupported: true, evidenceRefs: ['f1#trans'] },
    });
    const f1NoSelfTransition = [f1BrkUnres, f1TransUnres].every((res) => {
        const unresTr = res.transitions.find((t) => t.toState === 'EXPLICITLY_UNRESOLVED');
        return Boolean(unresTr && unresTr.fromState === 'FULLY_SATISFIED_THANH_CACH' && unresTr.fromState !== 'EXPLICITLY_UNRESOLVED');
    })
        && f1ReinfUnres.primaryLifecycleState === 'FULLY_SATISFIED_THANH_CACH'
        && !f1ReinfUnres.activeStates.includes('EXPLICITLY_UNRESOLVED')
        && f1ReinfUnres.axes.reinforcement.status === U
        && f1ReinfUnres.transitions.every((t) => t.fromState !== t.toState);

    const f4Empty = computeCanonicalLifecycleState({});
    const f4EmptyFailsClosed =
        f4Empty.ok === false
        && f4Empty.primaryLifecycleState === 'EXPLICITLY_UNRESOLVED'
        && f4Empty.activeStates.length === 1
        && f4Empty.activeStates[0] === 'EXPLICITLY_UNRESOLVED'
        && f4Empty.axes.unresolved.present === true
        && f4Empty.reasonCodes.includes('NO_BASE_OR_ESTABLISHMENT_SIGNAL_SPECIFIED');

    let hostileHandleGetterInvoked = false;
    const hostileHandleChart = {
        get handle() {
            hostileHandleGetterInvoked = true;
            throw new Error('HOSTILE_HANDLE_GETTER_TRAP');
        },
    };
    const f3HostileHandle = evaluateFormationLifecycleDeclarative(hostileHandleChart, 'combo_28');
    const invalidPrepared = prepareFormationChartV3Ext(null);
    const f3InvalidHandle = evaluateFormationLifecycleDeclarative(invalidPrepared.handle, 'combo_28');
    const f3ForgedProbe = evaluateFormationLifecycleDeclarative(w01Clean.handle, 'combo_28', {
        probeToken: { isInertSpecProbe: true, d3TuHoaActive: true },
    });
    const f3Sec03Passed =
        hostileHandleGetterInvoked === false
        && f3HostileHandle.ok === false
        && f3HostileHandle.reasonCodes.includes('HOSTILE_CHART_DESCRIPTOR')
        && f3InvalidHandle.ok === false
        && f3InvalidHandle.reasonCodes.includes('INVALID_PREPARED_HANDLE')
        && f3ForgedProbe.ok === false
        && f3ForgedProbe.reasonCodes.includes('AUTHORITY_SPOOF_REJECTED');

    const f5RawUncertainCast = castWitnessChart({ year: 2117, month: 2, day: 1, hour: 12, gender: 1 });
    const f5RawUncertain = evaluateFormationLifecycleDeclarative(f5RawUncertainCast.chart, 'combo_28');
    const f5HandleWithUncertainProv = evaluateFormationLifecycleDeclarative(w01Clean.handle, 'combo_28', {
        provenance: { kind: 'ENGINE_CAST', lunarYearUncertain: true },
    });
    const f5CanonicalForward = evaluateFormationLifecycleDeclarative(w10Day.chart, 'combo_10', {
        probeToken: probeD3,
        hour: 12,
        yearStem: 'Nhâm',
    });
    const f5Sec01Passed =
        f5RawUncertain.ok === false
        && f5RawUncertain.primaryLifecycleState === 'EXPLICITLY_UNRESOLVED'
        && f5RawUncertain.reasonCodes.includes('LUNAR_YEAR_BOUNDARY_UNCERTAIN')
        && f5HandleWithUncertainProv.ok === false
        && f5HandleWithUncertainProv.reasonCodes.includes('LUNAR_YEAR_BOUNDARY_UNCERTAIN')
        && f5CanonicalForward.ok === true
        && f5CanonicalForward.activeStates.includes('FULLY_SATISFIED_THANH_CACH');

    const sec02ToString = adaptLegacyTaxonomyState('FORMATIONS_V3_STRUCTURE', 'toString');
    const sec02Proto = adaptLegacyTaxonomyState('FORMATIONS_V3_STRUCTURE', '__proto__');
    const sec02Ctor = adaptLegacyTaxonomyState('FORMATIONS_V3_STRUCTURE', 'constructor');
    const sec02SpoofCtx = adaptLegacyTaxonomyState('FORMATIONS_V3_STRUCTURE', 'THANH_CACH_STRUCTURAL', { forceRelease: true });
    const sec02Passed =
        sec02ToString.ok === false
        && sec02Proto.ok === false
        && sec02Ctor.ok === false
        && sec02SpoofCtx.ok === false
        && sec02SpoofCtx.reasonCodes.includes('AUTHORITY_SPOOF_REJECTED');

    const sec04SpoofOpts = reconcile63FormationCatalogLifecycle({ forceRelease: true });
    const sec04MissingRoot = reconcile63FormationCatalogLifecycle({ repoRoot: 'nonexistent-wave26-repo-root-sentinel' });
    const sec04Passed =
        sec04SpoofOpts.ok === false
        && sec04SpoofOpts.reasonCodes.includes('AUTHORITY_SPOOF_REJECTED')
        && sec04MissingRoot.ok === false
        && sec04MissingRoot.reasonCodes.includes('REPO_ROOT_READ_FAILED');

    const securityAndReviewRegressions = {
        f1NoSelfTransitionOnUnresolvedAxes: f1NoSelfTransition,
        f2DecodesCanonicalV3ReleaseTokens: catalog63.ok === true && catalog63.liveReleasedP3FormationsCount >= 1 && catalog63.countsByClassification.RELEASED >= 1 && catalog63.countsByClassification.RELEASED <= catalog63.liveReleasedP3FormationsCount,
        f3Sec03HostileHandleInvalidHandleAndForgedProbe: f3Sec03Passed,
        f4EmptyLifecycleInputFailsClosed: f4EmptyFailsClosed,
        f5Sec01RawUncertainCalendarAndCanonicalForwarding: f5Sec01Passed,
        sec02ProtoKeysAndHostileContextRejected: sec02Passed,
        sec04ReconcileSpoofAndMissingRepoRootFailClosed: sec04Passed,
    };

    const publicPrivateIsolationReport = verifyPublicToPrivateIsolationBoolean();
    const publicPrivateIsolated = publicPrivateIsolationReport?.passed === true;
    const allChecksPassed = Boolean(
        catalog63.ok === true
        && catalog63.countsByClassification.RELEASED >= 1
        && catalog63.countsByClassification.RELEASED <= catalog63.liveReleasedP3FormationsCount
        && Object.values(phaseB3Invariants).every((v) => v === true)
        && Object.values(declarativeParityChecks).every((v) => v === true)
        && Object.values(securityAndReviewRegressions).every((v) => v === true)
        && fdP328Artifact.ok === true
        && cohortsArtifact.ok === true
        && publicPrivateIsolated === true
    );

    const core = {
        schema: WAVE26_MASTER_SCHEMA,
        ok: allChecksPassed,
        allChecksPassed,
        workstream: 'Anti 3 Phase 2 PR 2 — Phase B: 63-Entry Formation Lifecycle Matrix, Unified Thanh-Pha-Bien Engine, P0 FD-P3-28 & Tier-1/Tier-2 Cohorts',
        modulesVerified: {
            canonicalLifecycleEngine: {
                path: 'backend/private/formationsV3Ext/canonicalLifecycleEngine.js',
                schema: CANONICAL_LIFECYCLE_SCHEMA,
                catalogSchema: CATALOG_63_LIFECYCLE_SCHEMA,
                canonicalStateCount: CANONICAL_FORMATION_LIFECYCLE_STATES.length,
                catalogClassificationCount: CATALOG_LIFECYCLE_CLASSIFICATIONS.length,
                unifiedSourceTaxonomies: SOURCE_TAXONOMY_IDS,
            },
            declarativePhaseCatalog: {
                path: 'backend/private/formationsV3Ext/declarativePhaseCatalog.js',
                schema: DECLARATIVE_PHASE_CATALOG_SCHEMA,
                specCount: DECLARATIVE_PHASE_CATALOG.length,
                formationIds: DECLARATIVE_PHASE_CATALOG.map((s) => s.formationId),
            },
        },
        phaseB1Catalog63LifecycleSummary: {
            ok: catalog63.ok,
            totalCatalogEntries: catalog63.totalCatalogEntries,
            structuralDispositionFormula: catalog63.structuralDispositionFormula,
            liveReleasedP3FormationsCount: catalog63.liveReleasedP3FormationsCount,
            conflates63DispositionWith63Released: catalog63.conflates63DispositionWith63Released,
            countsByClassification: catalog63.countsByClassification,
            mutuallyExclusivePrimaryCounts: catalog63.mutuallyExclusivePrimaryCounts,
            cohorts: catalog63.cohorts,
            reconciliationDigestSha256: catalog63.reconciliationDigestSha256,
        },
        phaseB2DeclarativeParityChecks: declarativeParityChecks,
        phaseB3Invariants,
        securityAndReviewRegressions,
        phaseB4FdP328HandoffPin: {
            artifactPath: 'docs/engineering/research-wave26/formation-lifecycle-and-pilots/fd-p3-28-release-ready-handoff.v1.json',
            artifactSha256: fdP328Artifact.artifactSha256,
            ok: fdP328Artifact.ok,
        },
        phaseB5CohortsHandoffPin: {
            artifactPath: 'docs/engineering/research-wave26/formation-lifecycle-and-pilots/tier1-d2p3-and-tier2-w1-cohorts.v1.json',
            artifactSha256: cohortsArtifact.artifactSha256,
            ok: cohortsArtifact.ok,
        },
        publicToPrivateIsolationVerified: publicPrivateIsolated,
        ...GOVERNANCE_LOCKS,
    };

    return {
        ...core,
        artifactSha256: sha256Canonical(core),
    };
}

function writeOrCheckArtifact(filePath, obj, checkMode) {
    const serialized = `${JSON.stringify(obj, null, 2)}\n`;
    if (checkMode) {
        if (!existsSync(filePath)) {
            return { ok: false, reason: `MISSING_ARTIFACT:${filePath}` };
        }
        const existing = readFileSync(filePath, 'utf8');
        if (existing !== serialized) {
            return { ok: false, reason: `ARTIFACT_DRIFT:${filePath}` };
        }
        return { ok: true, path: filePath, sha256: obj.artifactSha256 };
    }
    writeFileSync(filePath, serialized, 'utf8');
    return { ok: true, path: filePath, sha256: obj.artifactSha256 };
}

function main() {
    const checkMode = process.argv.includes('--check');
    const fdP328 = buildFdP328HandoffArtifact();
    const cohorts = buildTier1AndTier2CohortsArtifact();
    const master = buildWave26MasterArtifact(fdP328, cohorts);

    const hygieneChecks = [
        verifyArtifactHygiene('fd-p3-28-release-ready-handoff.v1.json', fdP328),
        verifyArtifactHygiene('tier1-d2p3-and-tier2-w1-cohorts.v1.json', cohorts),
        verifyArtifactHygiene('wave26-formation-lifecycle-and-pilots.v1.json', master),
    ];

    for (const h of hygieneChecks) {
        if (!h.ok) {
            console.error(`FAIL hygiene check on ${h.name}:`, JSON.stringify(h));
            process.exit(1);
        }
    }

    if (!master.allChecksPassed) {
        console.error('FAIL: One or more Wave 26 Phase B verification checks failed:', JSON.stringify({
            catalogOk: master.phaseB1Catalog63LifecycleSummary.ok,
            declarativeParityChecks: master.phaseB2DeclarativeParityChecks,
            phaseB3Invariants: master.phaseB3Invariants,
            fdP328Ok: fdP328.ok,
            cohortsOk: cohorts.ok,
            publicPrivateIsolated: master.publicToPrivateIsolationVerified,
        }, null, 2));
        process.exit(1);
    }

    const ioResults = [
        writeOrCheckArtifact(FD_P3_28_ARTIFACT_PATH, fdP328, checkMode),
        writeOrCheckArtifact(COHORTS_ARTIFACT_PATH, cohorts, checkMode),
        writeOrCheckArtifact(WAVE26_MASTER_ARTIFACT_PATH, master, checkMode),
    ];
    for (const r of ioResults) {
        if (!r.ok) {
            console.error(`FAIL: ${r.reason}`);
            process.exit(1);
        }
    }

    console.log(JSON.stringify({
        ok: true,
        mode: checkMode ? 'CHECK' : 'BUILD',
        allChecksPassed: master.allChecksPassed,
        countsByClassification: master.phaseB1Catalog63LifecycleSummary.countsByClassification,
        mutuallyExclusivePrimaryCounts: master.phaseB1Catalog63LifecycleSummary.mutuallyExclusivePrimaryCounts,
        artifacts: {
            fdP328Sha256: fdP328.artifactSha256,
            cohortsSha256: cohorts.artifactSha256,
            masterSha256: master.artifactSha256,
        },
    }, null, 2));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    main();
}
