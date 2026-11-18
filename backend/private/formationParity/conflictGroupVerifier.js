// Private read-only verification module for catalogV2 conflict groups, unreachable formation predicates (PROOF-01..10),
// and the production catalog promotion gate. Lives strictly outside backend/src; never wired to routes, UI, or releases.
// Zero numeric scoring, weighting, ranking, percentages, polarity netting, or prose; every output keeps publication
// 'WITHHELD' and interpretationAllowed false, and preserves open conflict holds (conflictHold.decided === false).
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual, types } from 'node:util';
import { snapshotData } from '../../src/knowledge/semantics/plainSnapshot.js';
import { solarToLunar } from '../../src/engine/lunar.js';
import { calculateTuVi } from '../../src/engine/tuviRules.mjs';
import { hourBranchIndex } from '../../src/engine/hourBranch.js';
import { normalizeChart } from '../../src/engine/normalizeChart.js';
import { FORMATION_DEFINITIONS_V1, validateFormationDefinition } from '../../src/knowledge/semantics/formationsV3/definitions.js';
import {
    FORMATION_DEFINITIONS_CATALOG_V1,
    TRUSTED_FORMATION_DEFINITIONS,
    TRUSTED_FORMATION_CONVENTIONS
} from '../../src/knowledge/semantics/formationsV3/catalogV1.js';
import { FORMATION_CONFLICT_VARIANTS_V1, FORMATION_CAPTURES_V1 } from '../../src/knowledge/semantics/formationsV3/catalogV2.js';
import { prepareFormationChart, inspectFormationChart } from '../../src/knowledge/semantics/formationsV3/chartFacts.js';
import { loadFormationSources } from '../../src/knowledge/semantics/formationsV3/sources.js';
import { evaluateFormation, evaluateFormationBatch } from '../../src/knowledge/semantics/formationsV3/evaluate.js';

import tuviRing from '../../src/data/tuviRing.json' with { type: 'json' };
import phuRing from '../../src/data/phuRing.json' with { type: 'json' };
import starStatus from '../../src/data/starStatus.json' with { type: 'json' };
import locMap from '../../src/data/locMap.json' with { type: 'json' };
import bsArray from '../../src/data/bsArray.json' with { type: 'json' };
import predicateSpecs from '../../../docs/engineering/classical-source-research/classical-formations-predicates-v2/formation-predicate-specs.json' with { type: 'json' };
import chartWitnesses from '../../../docs/engineering/classical-source-research/classical-formations-predicates-v2/formation-chart-witnesses.json' with { type: 'json' };
import astV3ExtSpecs from '../../../docs/engineering/classical-source-research/formations-ast-ext-and-executable-specs-v1/ast-v3-ext-executable-specs.json' with { type: 'json' };

const REPO_ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const SAFE_REL_PATH = /^(docs|backend)\/[A-Za-z0-9_./-]+$/;
const SEXAGENARY_TOTAL_STATES = 518400;
const UNCONSTRAINED_TOTAL_STATES = 1036800;

const SNAPSHOT_LIMITS = Object.freeze({ nodes: 32768, depth: 32, keys: 4096, string: 65536, allowUndefined: true });

const FORBIDDEN_EVALUATIVE_KEYS = new Set([
    'score', 'scores', 'weight', 'weights', 'weighting', 'rank', 'ranks', 'ranking',
    'rate', 'rates', 'rating', 'ratings', 'ratio', 'ratios', 'pct', 'percent',
    'percentage', 'percentages', 'point', 'points', 'prob', 'probability',
    'confidence', 'strength', 'netPolarity', 'fortune', 'meaning', 'prose', 'advice'
]);

const FORBIDDEN_EVALUATIVE_STEMS = new Set([
    'score', 'scores', 'weight', 'weights', 'weighting', 'rank', 'ranks', 'ranking',
    'rate', 'rates', 'rating', 'ratings', 'ratio', 'ratios', 'pct', 'percent',
    'percentage', 'percentages', 'point', 'points', 'prob', 'probability',
    'confidence', 'strength', 'polarity', 'fortune', 'meaning', 'prose', 'advice'
]);

const FORBIDDEN_INTERPRETIVE_CANDIDATE_KEYS = new Set([
    ...FORBIDDEN_EVALUATIVE_KEYS,
    'polarity', 'valence', 'good', 'bad', 'summary'
]);

const FORBIDDEN_CANDIDATE_STEMS = new Set([
    ...FORBIDDEN_EVALUATIVE_STEMS,
    'polarity', 'valence', 'good', 'bad', 'summary'
]);

function hasForbiddenKeyStem(key, exactSet, stemSet) {
    if (exactSet.has(key)) return true;
    const tokens = String(key)
        .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter(Boolean);
    return tokens.some((tok) => stemSet.has(tok));
}

function deepFreeze(value, seen = new WeakSet()) {
    if (value === null || (typeof value !== 'object' && typeof value !== 'function')) return value;
    if (seen.has(value)) return value;
    seen.add(value);
    for (const key of Reflect.ownKeys(value)) {
        const desc = Object.getOwnPropertyDescriptor(value, key);
        if (desc && Object.hasOwn(desc, 'value')) {
            deepFreeze(desc.value, seen);
        }
    }
    return Object.freeze(value);
}

function assertCleanFrozenOutput(value, seen = new WeakSet()) {
    if (value === null || typeof value !== 'object') return value;
    if (!Object.isFrozen(value)) throw new Error('FORMATION_VERIFIER_UNFROZEN_OUTPUT');
    if (seen.has(value)) return value;
    seen.add(value);
    for (const key of Object.keys(value)) {
        if (hasForbiddenKeyStem(key, FORBIDDEN_EVALUATIVE_KEYS, FORBIDDEN_EVALUATIVE_STEMS)) {
            throw new Error(`FORMATION_VERIFIER_FORBIDDEN_KEY:${key}`);
        }
        assertCleanFrozenOutput(value[key], seen);
    }
    return value;
}

function finalizeOutput(value) {
    return assertCleanFrozenOutput(deepFreeze(value));
}

function readPinnedJson(relPath) {
    if (typeof relPath !== 'string' || !SAFE_REL_PATH.test(relPath) || relPath.split('/').includes('..')) {
        throw new Error('FORMATION_VERIFIER_INVALID_PINNED_PATH');
    }
    return JSON.parse(readFileSync(resolve(REPO_ROOT, relPath), 'utf8'));
}

const fix12 = (n) => ((n - 1) % 12 + 12) % 12 + 1;
const compareStr = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const sortedUnique = (items) => [...new Set(items)].sort(compareStr);

export const CONFLICT_CLASSIFICATIONS = deepFreeze({
    MATHEMATICAL_CONTRADICTION_IMPOSSIBLE_DISJUNCT: 'MATHEMATICAL_CONTRADICTION_IMPOSSIBLE_DISJUNCT',
    ACCIDENTAL_ENCODING_ASYMMETRY: 'ACCIDENTAL_ENCODING_ASYMMETRY',
    REDUNDANT_BLOCKED_BRIGHTNESS_GATE: 'REDUNDANT_BLOCKED_BRIGHTNESS_GATE',
    GENUINE_SOURCE_OR_CONTRACT_SPLIT: 'GENUINE_SOURCE_OR_CONTRACT_SPLIT',
    META_COMPARISON_VERDICT_ONLY: 'META_COMPARISON_VERDICT_ONLY'
});

export const EXPECTED_NINE_CONFLICT_GROUPS = deepFreeze([
    'combo_05', 'combo_07', 'combo_11', 'combo_12', 'combo_26',
    'combo_34', 'combo_38', 'combo_48', 'combo_55'
]);

export const V3_EXT_ONLY_LEAF_OPS = deepFreeze([
    'sole_major',
    'co_host_any_palace',
    'birth_stem',
    'birth_time',
    'gender',
    'relative_offset_branch',
    'tu_hoa_on_star',
    'palace_co_residence',
    'temporal_limit'
]);

const V3_EXT_OP_SET = new Set(V3_EXT_ONLY_LEAF_OPS);

// Read-only repository source evidence table for TRUSTED_FORMATION_DEFINITIONS.
const PINNED_SOURCES = loadFormationSources(REPO_ROOT, TRUSTED_FORMATION_DEFINITIONS);
const COMBINATION_RESEARCH = readPinnedJson('docs/knowledge/combination-research.json');
const RESEARCH_CONFLICT_IDS = new Set(
    (COMBINATION_RESEARCH.entries ?? [])
        .filter((r) => r.decision === 'CONFLICT')
        .map((r) => r.combinationId)
);

// Canonical source_bound definitions already accepted in V1 / CatalogV1 (excluding conflict-held, capture-bound, unsourced).
const CANONICAL_SOURCE_BOUND_MAP = new Map(
    [...FORMATION_DEFINITIONS_V1, ...FORMATION_DEFINITIONS_CATALOG_V1]
        .filter((d) => d.usage === 'source_bound' && !d.conflictHold && !d.sourceCapture)
        .map((d) => [d.definitionId, d])
);

const DEPRECATED_OR_UNSUPPORTED_IDS = new Set([
    'combo_31', 'combo_42', 'combo_51', 'combo_52',
    ...(astV3ExtSpecs.deprecationAndUnreachableProofs7 ?? [])
        .filter((d) => d.disposition === 'UNSUPPORTED_OR_DEPRECATE')
        .flatMap((d) => [d.formationId, d.candidateId, d.researchSpecId].filter(Boolean)),
    ...((predicateSpecs.external91RulesCrosswalk?.rules ?? [])
        .filter((r) => r.disposition === 'UNSUPPORTED_OR_DEPRECATE')
        .map((r) => r.ruleId)
        .filter(Boolean))
]);

const ASTRONOMICALLY_UNREACHABLE_IDS = new Set([
    'dinggui-27', 'dingfu-04', 'dingpin-07', 'dinggui-07', 'dingfu-01',
    ...(astV3ExtSpecs.deprecationAndUnreachableProofs7 ?? [])
        .filter((d) => d.disposition === 'ASTRONOMICALLY_UNREACHABLE')
        .flatMap((d) => [d.formationId, d.candidateId, d.researchSpecId].filter(Boolean)),
    ...((predicateSpecs.external91RulesCrosswalk?.rules ?? [])
        .filter((r) => r.disposition === 'ASTRONOMICALLY_UNREACHABLE')
        .map((r) => r.ruleId)
        .filter(Boolean))
]);

const TEMPORAL_D7_GATED_IDS = new Set([
    ...(astV3ExtSpecs.temporalGatedSpecs8 ?? [])
        .flatMap((t) => [t.formationId, t.candidateId, t.researchSpecId, t.v3FailClosedWrapper?.definitionId].filter(Boolean)),
    ...((predicateSpecs.external91RulesCrosswalk?.rules ?? [])
        .filter((r) => r.disposition === 'TEMPORAL_GATED_ON_D7')
        .map((r) => r.ruleId)
        .filter(Boolean))
]);

const MODERN_HEURISTIC_BY_FORMATION = new Map();
for (const entry of astV3ExtSpecs.disputedDualProfileSpecs24 ?? []) {
    const mh = entry.schoolProfiles?.MODERN_HEURISTIC_DO_NOT_ADOPT;
    if (mh?.present === true && mh.astV3Ext) {
        MODERN_HEURISTIC_BY_FORMATION.set(entry.formationId, mh.astV3Ext);
    }
}

const UNPROMOTED_SPEC_DEFINITION_IDS = new Set([
    ...(astV3ExtSpecs.pureGeometrySpecs7 ?? []).map((d) => d.definitionId),
    ...(astV3ExtSpecs.safeGatedSpecs9 ?? []).map((d) => d.definitionId),
    ...(astV3ExtSpecs.supportingExtensionSpecs7 ?? []).map((d) => d.definitionId).filter(Boolean),
    ...(astV3ExtSpecs.disputedDualProfileSpecs24 ?? [])
        .map((d) => d.v3ExecutableProbe?.v3DraftDefinition?.definitionId)
        .filter(Boolean),
    ...(astV3ExtSpecs.catalogV2ConflictReplacements9 ?? [])
        .flatMap((g) => (g.cleanReplacementDefinitions ?? []).map((d) => d.definitionId)),
    ...(astV3ExtSpecs.temporalGatedSpecs8 ?? [])
        .map((t) => t.v3FailClosedWrapper?.definitionId)
        .filter(Boolean)
]);

// Canonical built-in engine-cast witness chart (CW-01: solar 1984-02-15, hour 0, gender 1) for 0-arg audit calls.
function buildDefaultWitnessHandle() {
    const cw01 = (chartWitnesses.uniqueRealCharts ?? []).find((c) => c.chartWitnessId === 'CW-01') ?? {
        year: 1984, month: 2, day: 15, hour: 0, gender: 1
    };
    const lunar = solarToLunar(cw01.day, cw01.month, cw01.year);
    const tuviInfo = calculateTuVi(
        lunar.canIndex,
        lunar.chiIndex,
        lunar.lunarDay,
        lunar.lunarMonth,
        hourBranchIndex(cw01.hour),
        cw01.gender,
        lunar.isLeapMonth
    );
    const chart = normalizeChart({ tuviInfo, lunarInfo: lunar });
    const prepared = prepareFormationChart({ chart, provenance: { kind: 'ENGINE_CAST' } });
    if (!prepared.valid) {
        throw new Error('FORMATION_VERIFIER_DEFAULT_WITNESS_INVALID');
    }
    return prepared.handle;
}

const DEFAULT_WITNESS_HANDLE = buildDefaultWitnessHandle();

function resolveChartHandle(chartInput) {
    if (chartInput === null || chartInput === undefined) {
        return {
            chartInputMode: 'DEFAULT_WITNESS_CW01',
            valid: true,
            handle: DEFAULT_WITNESS_HANDLE,
            errorCode: null
        };
    }
    if (typeof chartInput !== 'object' || Array.isArray(chartInput) || types.isProxy(chartInput)) {
        return {
            chartInputMode: 'CALLER_CHART',
            valid: false,
            handle: null,
            errorCode: 'INVALID_CHART_INPUT'
        };
    }
    const inspected = inspectFormationChart(chartInput);
    if (inspected !== null) {
        return {
            chartInputMode: 'CALLER_CHART',
            valid: true,
            handle: chartInput,
            errorCode: null
        };
    }
    const snap = snapshotData(chartInput, SNAPSHOT_LIMITS);
    if (!snap.ok || !snap.value || typeof snap.value !== 'object' || Array.isArray(snap.value)) {
        return {
            chartInputMode: 'CALLER_CHART',
            valid: false,
            handle: null,
            errorCode: 'INVALID_CHART_SNAPSHOT'
        };
    }
    const raw = snap.value;
    const prepArg = (raw.chart && typeof raw.chart === 'object' && raw.provenance && typeof raw.provenance === 'object')
        ? { chart: raw.chart, provenance: raw.provenance }
        : { chart: raw, provenance: { kind: 'ENGINE_CAST' } };
    const prepared = prepareFormationChart(prepArg);
    if (!prepared.valid) {
        return {
            chartInputMode: 'CALLER_CHART',
            valid: false,
            handle: null,
            errorCode: prepared.errors[0]?.code ?? 'UNPREPARED_CHART'
        };
    }
    return {
        chartInputMode: 'CALLER_CHART',
        valid: true,
        handle: prepared.handle,
        errorCode: null
    };
}

function toSyntheticEvalProbe(def) {
    const probe = structuredClone(def);
    probe.usage = 'synthetic_test_fixture';
    probe.formationId = String(def.formationId).startsWith('synthetic_') ? def.formationId : `synthetic_${def.formationId}`;
    probe.name = String(def.name).startsWith('synthetic_') ? def.name : `synthetic_${def.name}`;
    probe.source = null;
    delete probe.sourceCapture;
    delete probe.decisionConditions;
    return deepFreeze(probe);
}

const ADJUDICATION_SPEC_BY_GROUP = new Map(
    (predicateSpecs.catalogV2Conflict9Adjudication ?? []).map((row) => [row.conflictGroup, row])
);
const REPLACEMENT_SPEC_BY_GROUP = new Map(
    (astV3ExtSpecs.catalogV2ConflictReplacements9 ?? []).map((row) => [row.conflictGroup, row])
);

function classifyConflictGroup(comboId, liveA, liveB, proofMap) {
    const liveAstIdentical = isDeepStrictEqual(liveA.readings?.[0]?.condition, liveB.readings?.[0]?.condition);
    switch (comboId) {
        case 'combo_05':
            return {
                conflictClass: CONFLICT_CLASSIFICATIONS.MATHEMATICAL_CONTRADICTION_IMPOSSIBLE_DISJUNCT,
                classificationTags: [
                    CONFLICT_CLASSIFICATIONS.MATHEMATICAL_CONTRADICTION_IMPOSSIBLE_DISJUNCT,
                    CONFLICT_CLASSIFICATIONS.GENUINE_SOURCE_OR_CONTRACT_SPLIT
                ],
                liveAstIdentical,
                linkedProofId: 'PROOF-09-V05-V38A-Suu',
                impossibleDisjunctReachableStates: proofMap.get('PROOF-09-V05-V38A-Suu')?.reachableCount ?? null,
                defectDetail: 'FD-V05A/B Sửu + Thái Dương Tý + Thái Âm Hợi disjunct has 0 reachable states in 518,400 Sexagenary states; W1 PS-A-03 seats Sun Tỵ + Moon Dậu at Sửu, while Mùi overlaps combo_06.'
            };
        case 'combo_38':
            return {
                conflictClass: CONFLICT_CLASSIFICATIONS.MATHEMATICAL_CONTRADICTION_IMPOSSIBLE_DISJUNCT,
                classificationTags: [
                    CONFLICT_CLASSIFICATIONS.MATHEMATICAL_CONTRADICTION_IMPOSSIBLE_DISJUNCT,
                    CONFLICT_CLASSIFICATIONS.GENUINE_SOURCE_OR_CONTRACT_SPLIT
                ],
                liveAstIdentical,
                linkedProofId: 'PROOF-09-V05-V38A-Suu',
                impossibleDisjunctReachableStates: proofMap.get('PROOF-09-V05-V38A-Suu')?.reachableCount ?? null,
                defectDetail: 'FD-V38A Sửu + Thái Dương Tý + Thái Âm Hợi disjunct has 0 reachable states in 518,400 Sexagenary states; FD-V38B encodes opposite Nhật+Nguyệt across Sửu/Mùi pending Mệnh vs Quan Lộc tie-break.'
            };
        case 'combo_48':
            return {
                conflictClass: CONFLICT_CLASSIFICATIONS.MATHEMATICAL_CONTRADICTION_IMPOSSIBLE_DISJUNCT,
                classificationTags: [
                    CONFLICT_CLASSIFICATIONS.MATHEMATICAL_CONTRADICTION_IMPOSSIBLE_DISJUNCT,
                    CONFLICT_CLASSIFICATIONS.GENUINE_SOURCE_OR_CONTRACT_SPLIT
                ],
                liveAstIdentical,
                linkedProofId: 'PROOF-10-V48-all-an',
                impossibleDisjunctReachableStates: proofMap.get('PROOF-10-V48-all-an')?.reachableCount ?? null,
                defectDetail: 'FD-V48A/B literal flanking around Ấn (Thiên Tướng or Quốc Ấn) has 0 reachable states in 518,400 Sexagenary states; W1 PS-A-35 places Thiên Hình + Liêm Trinh co-resident.'
            };
        case 'combo_12':
            return {
                conflictClass: CONFLICT_CLASSIFICATIONS.ACCIDENTAL_ENCODING_ASYMMETRY,
                classificationTags: [
                    CONFLICT_CLASSIFICATIONS.ACCIDENTAL_ENCODING_ASYMMETRY,
                    CONFLICT_CLASSIFICATIONS.GENUINE_SOURCE_OR_CONTRACT_SPLIT
                ],
                liveAstIdentical,
                linkedProofId: null,
                impossibleDisjunctReachableStates: null,
                defectDetail: 'FD-V12B conjunctively encodes branch_suu beside branch_suu_mui, accidentally excluding Mùi despite source span naming Sửu and Mùi; D-2 retains Sửu/Mùi co-residence vs W1 Tứ Mộ 守照.'
            };
        case 'combo_55':
            return {
                conflictClass: CONFLICT_CLASSIFICATIONS.REDUNDANT_BLOCKED_BRIGHTNESS_GATE,
                classificationTags: [
                    CONFLICT_CLASSIFICATIONS.REDUNDANT_BLOCKED_BRIGHTNESS_GATE,
                    CONFLICT_CLASSIFICATIONS.GENUINE_SOURCE_OR_CONTRACT_SPLIT
                ],
                liveAstIdentical,
                linkedProofId: null,
                impossibleDisjunctReachableStates: null,
                starStatusNgoGrade: starStatus['Thái Dương']?.['7'] ?? null,
                defectDetail: 'In starStatus.json, Thái Dương at branch 7 (Ngọ) is fixed at grade M, so FD-V55B brightness adds zero geometric selectivity over FD-V55A while blocking on MDC-P2BR/1; D-2 retains W1 dingfu-06 sole_major check.'
            };
        case 'combo_07':
            return {
                conflictClass: CONFLICT_CLASSIFICATIONS.META_COMPARISON_VERDICT_ONLY,
                classificationTags: [
                    CONFLICT_CLASSIFICATIONS.META_COMPARISON_VERDICT_ONLY,
                    CONFLICT_CLASSIFICATIONS.GENUINE_SOURCE_OR_CONTRACT_SPLIT
                ],
                liveAstIdentical,
                linkedProofId: null,
                impossibleDisjunctReachableStates: null,
                defectDetail: 'FD-V07A and FD-V07B share an identical Mệnh Cự+Nhật AST and differ only on meta runtime comparison verdict (PARTIAL vs MATCH); D-2 retains Mệnh-only vs Quan Lộc and Dần-only vs Thân split.'
            };
        case 'combo_11':
            return {
                conflictClass: CONFLICT_CLASSIFICATIONS.META_COMPARISON_VERDICT_ONLY,
                classificationTags: [
                    CONFLICT_CLASSIFICATIONS.META_COMPARISON_VERDICT_ONLY,
                    CONFLICT_CLASSIFICATIONS.GENUINE_SOURCE_OR_CONTRACT_SPLIT
                ],
                liveAstIdentical,
                linkedProofId: null,
                impossibleDisjunctReachableStates: null,
                defectDetail: 'FD-V11A and FD-V11B share an identical Mệnh/Quan Dần/Thân Thất Sát + opposite Tử/Phủ AST and differ only on meta comparison verdict (CONFLICT vs PARTIAL); D-2 retains Tân Biên Dần/Thân vs W1 Dần/Thân/Tý/Ngọ split.'
            };
        case 'combo_26':
            return {
                conflictClass: CONFLICT_CLASSIFICATIONS.GENUINE_SOURCE_OR_CONTRACT_SPLIT,
                classificationTags: [CONFLICT_CLASSIFICATIONS.GENUINE_SOURCE_OR_CONTRACT_SPLIT],
                liveAstIdentical,
                linkedProofId: null,
                impossibleDisjunctReachableStates: null,
                defectDetail: 'Gated on SP-01 Tuần/Triệt marker contract (BLOCKED_OPERAND:marker) plus genuine split on Q-19.5 recovery gloss (FD-V26B undefined_set bright) vs modern-108s Không/Kiếp.'
            };
        case 'combo_34':
            return {
                conflictClass: CONFLICT_CLASSIFICATIONS.GENUINE_SOURCE_OR_CONTRACT_SPLIT,
                classificationTags: [CONFLICT_CLASSIFICATIONS.GENUINE_SOURCE_OR_CONTRACT_SPLIT],
                liveAstIdentical,
                linkedProofId: null,
                impossibleDisjunctReachableStates: null,
                defectDetail: 'Gated on UNAPPROVED CONV-CHIEU-ZONE and BLOCKED_OPERAND:brightness, with FD-V34B adding duplicate palace-level undefined_set bright and W1 PS-A-26 defining Dần/Thân trine.'
            };
        default:
            throw new Error(`FORMATION_VERIFIER_UNEXPECTED_CONFLICT_GROUP:${comboId}`);
    }
}

function summarizeEvaluation(evalResult, conflictId, chartValid, chartErrorCode) {
    if (!chartValid || !evalResult) {
        return {
            status: 'NOT_EVALUABLE',
            intrinsicResult: 'NOT_EVALUABLE',
            heldStructuralStatus: null,
            readingConditionStatuses: [],
            readingOutcomes: [],
            matchedAnchors: [],
            reasonCodes: [chartErrorCode ?? 'UNPREPARED_CHART'],
            hasVariantConflictOpenCode: false,
            interpretationAllowed: false
        };
    }
    const openCode = `VARIANT_CONFLICT_OPEN:${conflictId}`;
    return {
        status: evalResult.status,
        intrinsicResult: evalResult.intrinsicResult,
        heldStructuralStatus: evalResult.variantHold?.heldStructuralStatus ?? null,
        readingConditionStatuses: (evalResult.readings ?? []).map((r) => r.condition?.status ?? 'UNRESOLVED'),
        readingOutcomes: (evalResult.readings ?? []).map((r) => r.outcome ?? 'UNRESOLVED'),
        matchedAnchors: [...(evalResult.matchedAnchors ?? [])],
        reasonCodes: [...(evalResult.reasonCodes ?? [])],
        hasVariantConflictOpenCode: Array.isArray(evalResult.reasonCodes) && evalResult.reasonCodes.includes(openCode),
        interpretationAllowed: evalResult.interpretationAllowed === true
    };
}

/**
 * 1. Audits all 9 catalogV2.js conflict groups (18 live FD-V*A/B variants) alongside all 18 prepared replacement
 * definitions from ast-v3-ext-executable-specs.json, verifying provenance, defect/split classifications, and open
 * conflict holds (conflictHold.decided === false -> status 'UNRESOLVED' with VARIANT_CONFLICT_OPEN on any valid chart).
 */
export function auditNineCatalogV2Conflicts(chart = null) {
    const resolvedChart = resolveChartHandle(chart);
    const proofReport = detectUnreachableFormationPredicates();
    const proofMap = new Map(proofReport.proofs.map((p) => [p.proofId, p]));

    const liveIds = FORMATION_CONFLICT_VARIANTS_V1.map((d) => d.definitionId);
    const liveEvalById = new Map();
    if (resolvedChart.valid) {
        const batch = evaluateFormationBatch(liveIds, resolvedChart.handle, { sources: PINNED_SOURCES });
        for (const r of batch.results) {
            liveEvalById.set(r.definitionId, r);
        }
    }

    const groups = [];
    for (const comboId of EXPECTED_NINE_CONFLICT_GROUPS) {
        const livePair = FORMATION_CONFLICT_VARIANTS_V1.filter((d) => d.variantOf === comboId);
        const liveA = livePair.find((d) => d.attribution?.reviewer === 'REVIEW_A');
        const liveB = livePair.find((d) => d.attribution?.reviewer === 'REVIEW_B');
        if (livePair.length !== 2 || !liveA || !liveB) {
            throw new Error(`FORMATION_VERIFIER_MISSING_LIVE_PAIR:${comboId}`);
        }

        const replSpec = REPLACEMENT_SPEC_BY_GROUP.get(comboId);
        const adjSpec = ADJUDICATION_SPEC_BY_GROUP.get(comboId);
        const cleanDefs = replSpec?.cleanReplacementDefinitions ?? [];
        if (!replSpec || !adjSpec || cleanDefs.length !== 2) {
            throw new Error(`FORMATION_VERIFIER_MISSING_PREPARED_REPLACEMENTS:${comboId}`);
        }

        const decisionDoc = readPinnedJson(liveA.source.decisionFile);
        const reviewADoc = readPinnedJson(liveA.attribution.reviewRef);
        const reviewBDoc = readPinnedJson(liveB.attribution.reviewRef);
        const evA = PINNED_SOURCES.get(liveA.definitionId);
        const evB = PINNED_SOURCES.get(liveB.definitionId);

        const reviewRefs = [liveA.attribution.reviewRef, liveB.attribution.reviewRef];
        const provenanceVerified = Boolean(
            RESEARCH_CONFLICT_IDS.has(comboId) &&
            liveA.source.researchId === comboId &&
            liveB.source.researchId === comboId &&
            liveA.source.locator === liveB.source.locator &&
            liveA.source.passageDigest === liveB.source.passageDigest &&
            liveA.source.decisionFile === liveB.source.decisionFile &&
            liveA.conflictHold?.decisionRef === liveA.source.decisionFile &&
            liveB.conflictHold?.decisionRef === liveB.source.decisionFile &&
            decisionDoc?.decision === 'CONFLICT' &&
            decisionDoc?.locator === liveA.source.locator &&
            decisionDoc?.sourceDigest === liveA.source.passageDigest &&
            reviewADoc?.model === liveA.attribution.model &&
            reviewADoc?.verdict === liveA.attribution.verdict &&
            reviewBDoc?.model === liveB.attribution.model &&
            reviewBDoc?.verdict === liveB.attribution.verdict &&
            evA?.digestVerified === true &&
            evB?.digestVerified === true &&
            evA?.state === 'CONFLICT' &&
            evB?.state === 'CONFLICT' &&
            cleanDefs.every((cd) =>
                cd.source?.researchId === comboId &&
                cd.source?.locator === liveA.source.locator &&
                cd.source?.passageDigest === liveA.source.passageDigest &&
                cd.source?.decisionFile === liveA.source.decisionFile &&
                reviewRefs.includes(cd.attribution?.reviewRef)
            )
        );

        const cls = classifyConflictGroup(comboId, liveA, liveB, proofMap);

        const liveVariants = [liveA, liveB].map((def) => {
            const schemaCheck = validateFormationDefinition(def, { conventions: TRUSTED_FORMATION_CONVENTIONS });
            const evalSummary = summarizeEvaluation(
                liveEvalById.get(def.definitionId) ?? null,
                comboId,
                resolvedChart.valid,
                resolvedChart.errorCode
            );
            return {
                definitionId: def.definitionId,
                formationId: def.formationId,
                variantOf: def.variantOf,
                reviewer: def.attribution.reviewer,
                model: def.attribution.model,
                reviewRef: def.attribution.reviewRef,
                reviewerVerdict: def.attribution.verdict,
                conflictHold: {
                    conflictId: def.conflictHold.conflictId,
                    decided: def.conflictHold.decided,
                    decisionRef: def.conflictHold.decisionRef
                },
                schemaValid: schemaCheck.valid === true,
                evidenceState: PINNED_SOURCES.get(def.definitionId)?.state ?? 'INCOMPLETE',
                evaluation: evalSummary
            };
        });

        const preparedReplacements = cleanDefs.map((def) => {
            const schemaCheck = validateFormationDefinition(def, { conventions: TRUSTED_FORMATION_CONVENTIONS });
            const inTrusted = TRUSTED_FORMATION_DEFINITIONS.some((td) => td.definitionId === def.definitionId);
            let evalNoSource = null;
            let evalWithCompleteSource = null;
            if (resolvedChart.valid) {
                const probe = toSyntheticEvalProbe(def);
                evalNoSource = evaluateFormation(probe.definitionId, resolvedChart.handle, {
                    definitions: [probe],
                    sources: new Map()
                });
                // Verify that EVEN with COMPLETE synthetic evidence, conflictHold.decided === false forces UNRESOLVED.
                evalWithCompleteSource = evaluateFormation(probe.definitionId, resolvedChart.handle, {
                    definitions: [probe],
                    sources: new Map([[probe.definitionId, { state: 'COMPLETE' }]])
                });
            }
            const summaryDefault = summarizeEvaluation(
                evalNoSource,
                comboId,
                resolvedChart.valid,
                resolvedChart.errorCode
            );
            const summaryWithComplete = summarizeEvaluation(
                evalWithCompleteSource,
                comboId,
                resolvedChart.valid,
                resolvedChart.errorCode
            );
            return {
                definitionId: def.definitionId,
                formationId: def.formationId,
                variantOf: def.variantOf,
                reviewer: def.attribution.reviewer,
                model: def.attribution.model,
                reviewRef: def.attribution.reviewRef,
                reviewerVerdict: def.attribution.verdict,
                conflictHold: {
                    conflictId: def.conflictHold?.conflictId ?? null,
                    decided: def.conflictHold?.decided ?? null,
                    decisionRef: def.conflictHold?.decisionRef ?? null
                },
                promotedToCatalog: Boolean(replSpec.governance?.promotedToCatalog) || inTrusted,
                schemaValid: schemaCheck.valid === true,
                evaluation: {
                    ...summaryDefault,
                    statusUnderCompleteEvidenceProbe: summaryWithComplete.status,
                    heldStructuralStatusUnderCompleteEvidenceProbe: summaryWithComplete.heldStructuralStatus,
                    conflictOpenUnderCompleteEvidenceProbe: summaryWithComplete.hasVariantConflictOpenCode
                }
            };
        });

        const allGroupHoldOpen = liveVariants.every((v) => v.conflictHold.decided === false)
            && preparedReplacements.every((v) => v.conflictHold.decided === false && v.promotedToCatalog === false);

        const allGroupUnresolved = resolvedChart.valid && liveVariants.every((v) =>
            v.evaluation.status === 'UNRESOLVED' &&
            v.evaluation.hasVariantConflictOpenCode === true &&
            v.evaluation.interpretationAllowed === false
        ) && preparedReplacements.every((v) =>
            v.evaluation.status === 'UNRESOLVED' &&
            v.evaluation.statusUnderCompleteEvidenceProbe === 'UNRESOLVED' &&
            v.evaluation.hasVariantConflictOpenCode === true &&
            v.evaluation.conflictOpenUnderCompleteEvidenceProbe === true &&
            v.evaluation.interpretationAllowed === false
        );

        groups.push({
            conflictGroup: comboId,
            formationId: comboId,
            name: liveA.name,
            conflictClass: cls.conflictClass,
            classificationTags: cls.classificationTags,
            upstreamAdjudicationClass: replSpec.adjudicationClass,
            liveAstIdentical: cls.liveAstIdentical,
            linkedProofId: cls.linkedProofId,
            impossibleDisjunctReachableStates: cls.impossibleDisjunctReachableStates,
            ...(cls.starStatusNgoGrade !== undefined ? { starStatusNgoGrade: cls.starStatusNgoGrade } : {}),
            defectDetail: cls.defectDetail,
            provenance: {
                researchId: liveA.source.researchId,
                sourceId: liveA.source.sourceId,
                editionId: liveA.source.editionId,
                locator: liveA.source.locator,
                spanFile: liveA.source.spanFile,
                passageDigest: liveA.source.passageDigest,
                digestVerified: provenanceVerified,
                decisionFile: liveA.source.decisionFile,
                decisionStatus: decisionDoc.decision,
                reviewRefs
            },
            liveVariants,
            preparedReplacements,
            allGroupHoldOpen,
            allGroupUnresolved,
            publication: 'WITHHELD',
            interpretationAllowed: false
        });
    }

    const byPrimaryClass = {
        [CONFLICT_CLASSIFICATIONS.MATHEMATICAL_CONTRADICTION_IMPOSSIBLE_DISJUNCT]: [],
        [CONFLICT_CLASSIFICATIONS.ACCIDENTAL_ENCODING_ASYMMETRY]: [],
        [CONFLICT_CLASSIFICATIONS.REDUNDANT_BLOCKED_BRIGHTNESS_GATE]: [],
        [CONFLICT_CLASSIFICATIONS.GENUINE_SOURCE_OR_CONTRACT_SPLIT]: [],
        [CONFLICT_CLASSIFICATIONS.META_COMPARISON_VERDICT_ONLY]: []
    };
    const byTag = {
        [CONFLICT_CLASSIFICATIONS.MATHEMATICAL_CONTRADICTION_IMPOSSIBLE_DISJUNCT]: [],
        [CONFLICT_CLASSIFICATIONS.ACCIDENTAL_ENCODING_ASYMMETRY]: [],
        [CONFLICT_CLASSIFICATIONS.REDUNDANT_BLOCKED_BRIGHTNESS_GATE]: [],
        [CONFLICT_CLASSIFICATIONS.GENUINE_SOURCE_OR_CONTRACT_SPLIT]: [],
        [CONFLICT_CLASSIFICATIONS.META_COMPARISON_VERDICT_ONLY]: []
    };

    for (const g of groups) {
        byPrimaryClass[g.conflictClass].push(g.conflictGroup);
        for (const tag of g.classificationTags) {
            byTag[tag].push(g.conflictGroup);
        }
    }

    const liveTotal = groups.reduce((acc, g) => acc + g.liveVariants.length, 0);
    const prepTotal = groups.reduce((acc, g) => acc + g.preparedReplacements.length, 0);
    const autoResolvedCount = groups.reduce((acc, g) => {
        const liveResolved = g.liveVariants.filter((v) =>
            v.conflictHold.decided === true ||
            (resolvedChart.valid && v.evaluation.status !== 'UNRESOLVED')
        ).length;
        const prepResolved = g.preparedReplacements.filter((v) =>
            v.conflictHold.decided === true ||
            v.promotedToCatalog === true ||
            (resolvedChart.valid && (v.evaluation.status !== 'UNRESOLVED' || v.evaluation.statusUnderCompleteEvidenceProbe !== 'UNRESOLVED'))
        ).length;
        return acc + liveResolved + prepResolved;
    }, 0);

    return finalizeOutput({
        schema: 'b3.formation-conflict-group-audit/1',
        publication: 'WITHHELD',
        interpretationAllowed: false,
        conflictGroupCount: groups.length,
        liveVariantCount: liveTotal,
        preparedReplacementCount: prepTotal,
        allLiveHoldOpen: groups.every((g) => g.liveVariants.every((v) => v.conflictHold.decided === false)),
        allPreparedHoldOpen: groups.every((g) => g.preparedReplacements.every((v) => v.conflictHold.decided === false && v.promotedToCatalog === false)),
        allLiveSchemaValid: groups.every((g) => g.liveVariants.every((v) => v.schemaValid)),
        allPreparedSchemaValid: groups.every((g) => g.preparedReplacements.every((v) => v.schemaValid)),
        allProvenanceVerified: groups.every((g) => g.provenance.digestVerified === true),
        chartInputMode: resolvedChart.chartInputMode,
        chartValid: resolvedChart.valid,
        chartStatus: resolvedChart.valid ? 'EVALUATED' : 'NOT_EVALUABLE',
        chartErrorCode: resolvedChart.errorCode,
        allLiveUnresolved: resolvedChart.valid && groups.every((g) => g.liveVariants.every((v) => v.evaluation.status === 'UNRESOLVED' && v.evaluation.hasVariantConflictOpenCode)),
        allPreparedUnresolved: resolvedChart.valid && groups.every((g) => g.preparedReplacements.every((v) => v.evaluation.status === 'UNRESOLVED' && v.evaluation.statusUnderCompleteEvidenceProbe === 'UNRESOLVED' && v.evaluation.hasVariantConflictOpenCode)),
        autoResolvedCount,
        classificationSummary: {
            byPrimaryClass,
            byTag
        },
        groups
    });
}

function majorPositionsForTuVi(tuViPos) {
    const phuPos = fix12(18 - tuViPos);
    const pos = {};
    for (let i = 0; i < 12; i++) {
        if (tuviRing[i]) pos[tuviRing[i]] = fix12(tuViPos - i);
        if (phuRing[i]) pos[phuRing[i]] = fix12(phuPos + i);
    }
    return pos;
}

/**
 * 2. Executes fast, deterministic orbital/modular combinatorial verification of all 10 unreachable / contradictory
 * formation predicates (PROOF-01..10), proving 0 reachable Sexagenary states out of 518,400 and cross-checking
 * against formation-chart-witnesses.json.
 */
export function detectUnreachableFormationPredicates() {
    const witnessProofMap = new Map(
        (chartWitnesses.mathematicalImpossibilityProofs ?? []).map((p) => [p.proofId, p])
    );

    // PROOF-01: dinggui-27 Thái Dương + Thái Âm flanking Tử Vi at ±1
    let p1Hits = 0;
    for (let tv = 1; tv <= 12; tv++) {
        const m = majorPositionsForTuVi(tv);
        const left = fix12(tv - 1);
        const right = fix12(tv + 1);
        if (
            (m['Thái Dương'] === left && m['Thái Âm'] === right) ||
            (m['Thái Dương'] === right && m['Thái Âm'] === left)
        ) {
            p1Hits++;
        }
    }

    // PROOF-02: dingfu-04 Thiên Lương + Thiên Tướng both in aspect(Điền Trạch) = {+4, +6, +8}
    let p2Hits = 0;
    for (let tv = 1; tv <= 12; tv++) {
        const m = majorPositionsForTuVi(tv);
        const tuong = m['Thiên Tướng'];
        const luong = m['Thiên Lương'];
        for (let dt = 1; dt <= 12; dt++) {
            const a1 = fix12(dt + 4);
            const a2 = fix12(dt + 6);
            const a3 = fix12(dt + 8);
            const tuongIn = tuong === a1 || tuong === a2 || tuong === a3;
            const luongIn = luong === a1 || luong === a2 || luong === a3;
            if (tuongIn && luongIn) p2Hits++;
        }
    }

    // PROOF-03: dingpin-07 literal all-4 Sát (Kình, Đà, Hỏa, Linh) in Mệnh ∪ Thân under Sexagenary parity
    const hoaStarts = { 3: 2, 7: 2, 11: 2, 9: 3, 1: 3, 5: 3, 6: 4, 10: 4, 2: 4, 12: 10, 4: 10, 8: 10 };
    const linhStarts = { 3: 4, 7: 4, 11: 4, 9: 11, 1: 11, 5: 11, 6: 11, 10: 11, 2: 11, 12: 11, 4: 11, 8: 11 };
    let p3Sexagenary = 0;
    let p3Unconstrained = 0;
    let p3ReducedSexagenaryTuples = 0;
    for (let can = 0; can < 10; can++) {
        const isDuong = can % 2 === 0;
        const loc = locMap[String(can)];
        const kinh = fix12(loc + 1);
        const da = fix12(loc - 1);
        for (let chi = 1; chi <= 12; chi++) {
            const sexValid = (can % 2) === ((chi - 1) % 2);
            const hs = hoaStarts[chi];
            const ls = linhStarts[chi];
            for (let month = 1; month <= 12; month++) {
                const posThang = fix12(3 + month - 1);
                for (let hour = 1; hour <= 12; hour++) {
                    const menh = fix12(posThang - (hour - 1));
                    const than = fix12(posThang + (hour - 1));
                    if (!((kinh === menh || kinh === than) && (da === menh || da === than))) {
                        if (sexValid) p3ReducedSexagenaryTuples += 2;
                        continue;
                    }
                    for (const gender of [1, -1]) {
                        if (sexValid) p3ReducedSexagenaryTuples++;
                        const isThuan = (gender === 1 && isDuong) || (gender === -1 && !isDuong);
                        const hoa = isThuan ? fix12(hs + hour - 1) : fix12(hs - hour + 1);
                        const linh = isThuan ? fix12(ls - hour + 1) : fix12(ls + hour - 1);
                        if ((hoa === menh || hoa === than) && (linh === menh || linh === than)) {
                            if (sexValid) p3Sexagenary += 30;
                            p3Unconstrained += 30;
                        }
                    }
                }
            }
        }
    }

    // PROOF-04: combo_42 W1 dinggui-07 (Lương+Tướng flank Lộc) & dingfu-01 (Vũ+Lương flank Tướng)
    let p4aHits = 0;
    let p4bHits = 0;
    for (let tv = 1; tv <= 12; tv++) {
        const m = majorPositionsForTuVi(tv);
        const luong = m['Thiên Lương'];
        const tuong = m['Thiên Tướng'];
        const vu = m['Vũ Khúc'];
        for (let loc = 1; loc <= 12; loc++) {
            const fl1 = fix12(loc - 1);
            const fl2 = fix12(loc + 1);
            if ((luong === fl1 && tuong === fl2) || (luong === fl2 && tuong === fl1)) p4aHits++;
        }
        const tf1 = fix12(tuong - 1);
        const tf2 = fix12(tuong + 1);
        if ((vu === tf1 && luong === tf2) || (vu === tf2 && luong === tf1)) p4bHits++;
    }

    // PROOF-05: combo_30 B3 Sprint 9C default (Sun+Cự in Hợi/Tý/Sửu OR Moon+Cự in Tỵ/Ngọ/Mùi)
    let p5Hits = 0;
    for (let tv = 1; tv <= 12; tv++) {
        const m = majorPositionsForTuVi(tv);
        const sun = m['Thái Dương'];
        const moon = m['Thái Âm'];
        const cu = m['Cự Môn'];
        if ((sun === cu && (cu === 12 || cu === 1 || cu === 2)) || (moon === cu && (cu === 6 || cu === 7 || cu === 8))) {
            p5Hits++;
        }
    }

    // PROOF-06: combo_56 literal co-residence of Tiểu Hao & Đại Hao in bsArray.json
    let p6Hits = 0;
    const tieuIdx = bsArray.indexOf('Tiểu Hao');
    const daiIdx = bsArray.indexOf('Đại Hao');
    for (let loc = 1; loc <= 12; loc++) {
        for (const sgn of [1, -1]) {
            if (fix12(loc + sgn * tieuIdx) === fix12(loc + sgn * daiIdx)) p6Hits++;
        }
    }

    // PROOF-07: combo_04 strict all-3 Miếu ('M') in starStatus.json across Mệnh tam hợp
    let p7Hits = 0;
    for (let tv = 1; tv <= 12; tv++) {
        const m = majorPositionsForTuVi(tv);
        const sat = m['Thất Sát'];
        const pha = m['Phá Quân'];
        const tham = m['Tham Lang'];
        for (let menh = 1; menh <= 12; menh++) {
            const t2 = fix12(menh + 4);
            const t3 = fix12(menh + 8);
            const inTh = (b) => b === menh || b === t2 || b === t3;
            if (
                inTh(sat) && inTh(pha) && inTh(tham) &&
                starStatus['Thất Sát']?.[String(sat)] === 'M' &&
                starStatus['Phá Quân']?.[String(pha)] === 'M' &&
                starStatus['Tham Lang']?.[String(tham)] === 'M'
            ) {
                p7Hits++;
            }
        }
    }

    // PROOF-08: dingfu-03 reversed direction (Lộc Tồn = prevBranch(Thiên Mã))
    let p8Hits = 0;
    for (let chi = 1; chi <= 12; chi++) {
        const ma = (chi === 3 || chi === 7 || chi === 11) ? 9
            : (chi === 9 || chi === 1 || chi === 5) ? 3
                : (chi === 6 || chi === 10 || chi === 2) ? 12 : 6;
        for (let can = 0; can < 10; can++) {
            if (locMap[String(can)] === fix12(ma - 1)) p8Hits++;
        }
    }

    // PROOF-09: FD-V05A/B & FD-V38A Sửu disjunct (Thái Dương = 1 Tý && Thái Âm = 12 Hợi)
    let p9Hits = 0;
    for (let tv = 1; tv <= 12; tv++) {
        const m = majorPositionsForTuVi(tv);
        if (m['Thái Dương'] === 1 && m['Thái Âm'] === 12) p9Hits++;
    }

    // PROOF-10: FD-V48A/B literal flank under BOTH Thiên Tướng AND Quốc Ấn
    let p10TuongHits = 0;
    let p10QuocAnHits = 0;
    for (let tv = 1; tv <= 12; tv++) {
        const m = majorPositionsForTuVi(tv);
        const liem = m['Liêm Trinh'];
        const tuong = m['Thiên Tướng'];
        if (liem === fix12(tuong - 1) || liem === fix12(tuong + 1)) p10TuongHits++;
    }
    for (let loc = 1; loc <= 12; loc++) {
        const quocAn = fix12(loc - 4);
        const kinh = fix12(loc + 1);
        if (kinh === fix12(quocAn - 1) || kinh === fix12(quocAn + 1)) p10QuocAnHits++;
    }

    const rawRows = [
        {
            shortProofId: 'PROOF-01',
            proofId: 'PROOF-01-dinggui-27',
            formationId: 'dinggui-27',
            relatedFormationIds: ['dinggui-27'],
            affectedDefinitionIds: [],
            claim: 'Tử Vi in Mệnh flanked at ±1 by Thái Dương and Thái Âm.',
            reducedOrbitalHits: p1Hits,
            reducedOrbitalSpace: 12,
            reachableCount: p1Hits === 0 ? 0 : p1Hits * 43200,
            unconstrainedReachableCount: p1Hits === 0 ? 0 : p1Hits * 86400,
            mathematicalWitnessReason: 'In tuviRing.json, Thái Dương sits at fixed offset Tử Vi - 3 (mod 12); since -3 is never congruent to ±1 (mod 12), Thái Dương never occupies an adjacent flank of Tử Vi.'
        },
        {
            shortProofId: 'PROOF-02',
            proofId: 'PROOF-02-dingfu-04',
            formationId: 'dingfu-04',
            relatedFormationIds: ['dingfu-04'],
            affectedDefinitionIds: [],
            claim: 'Thân co-resident in Điền Trạch with BOTH Thiên Lương and Thiên Tướng aspecting Điền Trạch ({+4, +6, +8} mod 12).',
            reducedOrbitalHits: p2Hits,
            reducedOrbitalSpace: 144,
            reachableCount: p2Hits === 0 ? 0 : p2Hits * 3600,
            unconstrainedReachableCount: p2Hits === 0 ? 0 : p2Hits * 7200,
            mathematicalWitnessReason: 'In phuRing.json, Thiên Tướng = Phủ + 4 and Thiên Lương = Phủ + 5, so Thiên Lương - Thiên Tướng = +1 (mod 12) always, whereas external aspect branches {+4, +6, +8} have minimum circular spacing 2.'
        },
        {
            shortProofId: 'PROOF-03',
            proofId: 'PROOF-03-dingpin-07-literal',
            formationId: 'dingpin-07',
            relatedFormationIds: ['dingpin-07'],
            affectedDefinitionIds: [],
            claim: 'All 4 Sát stars (Kình Dương, Đà La, Hỏa Tinh, Linh Tinh) simultaneously reside inside {Mệnh, Thân} under valid Sexagenary (Can, Chi) parity.',
            reducedOrbitalHits: p3Sexagenary === 0 ? 0 : p3Sexagenary / 30,
            reducedOrbitalSpace: p3ReducedSexagenaryTuples,
            reachableCount: p3Sexagenary,
            unconstrainedReachableCount: p3Unconstrained,
            mathematicalWitnessReason: 'Placing Kình (loc+1) and Đà (loc-1) in {Mệnh, Thân} forces {Mệnh, Thân} = {loc-1, loc+1} (same parity, odd hour-1). In Âm years Hỏa + Linh is odd (opposite parities); in Dương years loc ∈ {3,6,9,12} and odd hour shifts never place both Hỏa and Linh inside {loc-1, loc+1} (900 unconstrained states exist only when Sexagenary parity is violated).'
        },
        {
            shortProofId: 'PROOF-04',
            proofId: 'PROOF-04-combo-42-w1-flanks',
            formationId: 'combo_42',
            relatedFormationIds: ['combo_42', 'dinggui-07', 'dingfu-01'],
            affectedDefinitionIds: [],
            claim: '(A) Lộc Tồn flanked at ±1 by Thiên Lương + Thiên Tướng (dinggui-07); (B) Thiên Tướng flanked at ±1 by Vũ Khúc + Thiên Lương (dingfu-01).',
            reducedOrbitalHits: p4aHits + p4bHits,
            reducedOrbitalSpace: 156,
            reachableCount: (p4aHits + p4bHits) === 0 ? 0 : (p4aHits + p4bHits) * 3600,
            unconstrainedReachableCount: (p4aHits + p4bHits) === 0 ? 0 : (p4aHits + p4bHits) * 7200,
            mathematicalWitnessReason: '(A) Thiên Lương - Thiên Tướng = +1 (mod 12) (gap 1, cannot span ±1 gap 2 around Lộc Tồn). (B) Vũ Khúc - Thiên Tướng = (tv - 4) - (22 - tv) = 2*tv - 26 (mod 12), which is always even and never -1.'
        },
        {
            shortProofId: 'PROOF-05',
            proofId: 'PROOF-05-combo-30-default',
            formationId: 'combo_30',
            relatedFormationIds: ['combo_30'],
            affectedDefinitionIds: [],
            claim: '(Thái Dương + Cự Môn co-resident at Hợi/Tý/Sửu) OR (Thái Âm + Cự Môn co-resident at Tỵ/Ngọ/Mùi).',
            reducedOrbitalHits: p5Hits,
            reducedOrbitalSpace: 12,
            reachableCount: p5Hits === 0 ? 0 : p5Hits * 43200,
            unconstrainedReachableCount: p5Hits === 0 ? 0 : p5Hits * 86400,
            mathematicalWitnessReason: 'Thái Dương = tv - 3 equals Cự Môn = 21 - tv iff 2*tv ≡ 0 (mod 12), i.e. tv ∈ {6, 12}, which places Sun+Cự exclusively at Dần (3) or Thân (9), never {12, 1, 2}; Cự Môn - Thái Âm = +2 (mod 12) always, never co-resident.'
        },
        {
            shortProofId: 'PROOF-06',
            proofId: 'PROOF-06-combo-56-same',
            formationId: 'combo_56',
            relatedFormationIds: ['combo_56'],
            affectedDefinitionIds: [],
            claim: 'Đại Hao and Tiểu Hao co-reside in the same palace (Mệnh or Tài Bạch at Mão/Dậu).',
            reducedOrbitalHits: p6Hits,
            reducedOrbitalSpace: 24,
            reachableCount: p6Hits === 0 ? 0 : p6Hits * 21600,
            unconstrainedReachableCount: p6Hits === 0 ? 0 : p6Hits * 43200,
            mathematicalWitnessReason: 'In bsArray.json, Tiểu Hao (offset 3) and Đại Hao (offset 9) stand at fixed 6-branch opposition (Đại Hao ≡ Tiểu Hao + 6 mod 12) under both clockwise and counter-clockwise Bác Sỹ traversal.'
        },
        {
            shortProofId: 'PROOF-07',
            proofId: 'PROOF-07-combo-04-miao',
            formationId: 'combo_04',
            relatedFormationIds: ['combo_04'],
            affectedDefinitionIds: [],
            claim: 'Thất Sát, Phá Quân, and Tham Lang simultaneously hold strict brightness M (Miếu) in starStatus.json across Mệnh tam hợp.',
            reducedOrbitalHits: p7Hits,
            reducedOrbitalSpace: 144,
            reachableCount: p7Hits === 0 ? 0 : p7Hits * 3600,
            unconstrainedReachableCount: p7Hits === 0 ? 0 : p7Hits * 7200,
            mathematicalWitnessReason: 'In starStatus.json, Phá Quân has grade M only at {1 Tý, 7 Ngọ} (trines {1,5,9} and {7,11,3}), whereas Tham Lang (at trine offset ±4 from Phá Quân) has grade M only at {2 Sửu, 8 Mùi}, disjoint from {1,3,5,7,9,11}.'
        },
        {
            shortProofId: 'PROOF-08',
            proofId: 'PROOF-08-dingfu-03-rev',
            formationId: 'dingfu-03',
            relatedFormationIds: ['dingfu-03'],
            affectedDefinitionIds: [],
            claim: 'Thiên Mã in Mệnh with Lộc Tồn at prevBranch(Mệnh) and Vũ Khúc at nextBranch(Mệnh).',
            reducedOrbitalHits: p8Hits,
            reducedOrbitalSpace: 120,
            reachableCount: p8Hits === 0 ? 0 : p8Hits * 4320,
            unconstrainedReachableCount: p8Hits === 0 ? 0 : p8Hits * 8640,
            mathematicalWitnessReason: 'Thiên Mã sits exclusively on Tứ Sinh {3 Dần, 6 Tỵ, 9 Thân, 12 Hợi}, so prevBranch(Thiên Mã) is always Tứ Mộ {2 Sửu, 5 Thìn, 8 Mùi, 11 Tuất}, where locMap.json never places Lộc Tồn.'
        },
        {
            shortProofId: 'PROOF-09',
            proofId: 'PROOF-09-V05-V38A-Suu',
            formationId: 'combo_05',
            relatedFormationIds: ['combo_05', 'combo_38'],
            affectedDefinitionIds: ['FD-V05A', 'FD-V05B', 'FD-V38A'],
            claim: 'Mệnh or Quan Lộc at Sửu (2) with Thái Dương at Tý (1) and Thái Âm at Hợi (12).',
            reducedOrbitalHits: p9Hits,
            reducedOrbitalSpace: 12,
            reachableCount: p9Hits === 0 ? 0 : p9Hits * 43200,
            unconstrainedReachableCount: p9Hits === 0 ? 0 : p9Hits * 86400,
            mathematicalWitnessReason: 'Thái Dương = 1 (Tý) forces Tử Vi = 4 (Mão), Thiên Phủ = 2 (Sửu), and Thái Âm = 3 (Dần) ≠ 12 (Hợi); conversely Thái Âm = 12 (Hợi) forces Thái Dương = 4 (Mão) ≠ 1 (Tý).'
        },
        {
            shortProofId: 'PROOF-10',
            proofId: 'PROOF-10-V48-all-an',
            formationId: 'combo_48',
            relatedFormationIds: ['combo_48'],
            affectedDefinitionIds: ['FD-V48A', 'FD-V48B'],
            claim: 'In Mệnh or Quan Lộc, Ấn (Thiên Tướng OR Quốc Ấn) is flanked at ±1 by (Kình Dương OR Thiên Hình) and Liêm Trinh.',
            reducedOrbitalHits: p10TuongHits + p10QuocAnHits,
            reducedOrbitalSpace: 24,
            reachableCount: (p10TuongHits + p10QuocAnHits) === 0 ? 0 : (p10TuongHits + p10QuocAnHits) * 21600,
            unconstrainedReachableCount: (p10TuongHits + p10QuocAnHits) === 0 ? 0 : (p10TuongHits + p10QuocAnHits) * 43200,
            mathematicalWitnessReason: 'If Ấn = Thiên Tướng, Thiên Tướng - Liêm Trinh = (22 - tv) - (tv + 4) = 18 - 2*tv (mod 12) is always even, never ±1; if Ấn = Quốc Ấn, Kình Dương - Quốc Ấn = (loc + 1) - (loc - 4) = +5 (mod 12) always, never ±1.'
        }
    ];

    const proofs = rawRows.map((row) => {
        const wit = witnessProofMap.get(row.proofId);
        const witnessPacketConsistent = Boolean(
            wit &&
            wit.sexagenaryMatchCount === row.reachableCount &&
            wit.sexagenaryTotalStates === SEXAGENARY_TOTAL_STATES &&
            wit.unconstrainedMatchCount === row.unconstrainedReachableCount &&
            wit.unconstrainedTotalStates === UNCONSTRAINED_TOTAL_STATES
        );
        return {
            ...row,
            sexagenarySpace: SEXAGENARY_TOTAL_STATES,
            unconstrainedSpace: UNCONSTRAINED_TOTAL_STATES,
            witnessPacketConsistent,
            publication: 'WITHHELD',
            interpretationAllowed: false
        };
    });

    return finalizeOutput({
        schema: 'b3.formation-unreachable-predicates-verification/1',
        publication: 'WITHHELD',
        interpretationAllowed: false,
        proofCount: proofs.length,
        allUnreachableVerified: proofs.length === 10 && proofs.every((p) => p.reachableCount === 0 && p.witnessPacketConsistent),
        sexagenarySpace: SEXAGENARY_TOTAL_STATES,
        proofs
    });
}

function collectAstTreesFromCandidate(snap) {
    const trees = [];
    if (Array.isArray(snap.readings)) {
        for (const r of snap.readings) {
            if (r && typeof r === 'object') {
                if (r.condition && typeof r.condition === 'object') trees.push(r.condition);
                if (r.exclusion && typeof r.exclusion === 'object') trees.push(r.exclusion);
            }
        }
    }
    if (Array.isArray(snap.qualifiers)) {
        for (const q of snap.qualifiers) {
            if (q?.tree && typeof q.tree === 'object') trees.push(q.tree);
        }
    }
    for (const k of ['astTree', 'astV3Ext', 'astV3ExtCondition', 'astV3ExtExclusion']) {
        if (snap[k] && typeof snap[k] === 'object') trees.push(snap[k]);
    }
    return trees;
}

function inspectAstFeatures(trees) {
    const v3ExtOps = new Set();
    let usesTemporalLimit = false;
    let usesThanTarget = false;
    let hasUnreachablePattern = false;

    const visit = (node, depth = 0) => {
        if (!node || typeof node !== 'object' || Array.isArray(node) || depth > 32) return;
        const op = node.op;
        if (typeof op === 'string' && V3_EXT_OP_SET.has(op)) {
            v3ExtOps.add(op);
            if (op === 'temporal_limit') usesTemporalLimit = true;
        }
        if (node.target === 'than' || node.palaceA === 'than' || node.palaceB === 'than') {
            usesThanTarget = true;
        }
        // Structural contradiction signatures matching PROOF-01, 06, 09, 10
        if (op === 'stars_in_zone' && node.at === 'target' && (node.quantifier ?? 'all') === 'all' && Array.isArray(node.starIds)) {
            if (node.starIds.includes('dai_hao') && node.starIds.includes('tieu_hao')) {
                hasUnreachablePattern = true; // PROOF-06
            }
            if (node.starIds.includes('thai_am') && node.starIds.includes('cu_mon')) {
                hasUnreachablePattern = true; // PROOF-05
            }
        }
        if (op === 'flank_split' && Array.isArray(node.starIds)) {
            if (node.starIds.includes('kinh_duong') && node.starIds.includes('liem_trinh')) {
                hasUnreachablePattern = true; // PROOF-10
            }
            if (node.starIds.includes('thien_luong') && node.starIds.includes('thien_tuong')) {
                hasUnreachablePattern = true; // PROOF-04A
            }
            if (node.starIds.includes('vu_khuc') && node.starIds.includes('thien_luong') && node.starIds.length === 2) {
                // Note: Vũ+Lương only impossible around Thiên Tướng; checked at AND-parent below.
            }
        }
        if (op === 'and' && Array.isArray(node.items)) {
            const hasSunTy = node.items.some((c) => c?.op === 'star_on_branch' && Array.isArray(c.starIds) && c.starIds.includes('thai_duong') && Array.isArray(c.branches) && c.branches.includes('Tý'));
            const hasMoonHoi = node.items.some((c) => c?.op === 'star_on_branch' && Array.isArray(c.starIds) && c.starIds.includes('thai_am') && Array.isArray(c.branches) && c.branches.includes('Hợi'));
            if (hasSunTy && hasMoonHoi) {
                hasUnreachablePattern = true; // PROOF-09 (when sole reading without satisfiable sibling)
            }
            const hasTuViAtTarget = node.items.some((c) => c?.op === 'stars_in_zone' && c.at === 'target' && Array.isArray(c.starIds) && c.starIds.includes('tu_vi'));
            const hasSunMoonFlank = node.items.some((c) => c?.op === 'flank_split' && Array.isArray(c.starIds) && c.starIds.includes('thai_duong') && c.starIds.includes('thai_am'));
            if (hasTuViAtTarget && hasSunMoonFlank) {
                hasUnreachablePattern = true; // PROOF-01
            }
        }
        if (Array.isArray(node.items)) node.items.forEach((child) => visit(child, depth + 1));
        if (node.item) visit(node.item, depth + 1);
        if (node.starCondition) visit(node.starCondition, depth + 1);
    };

    for (const tree of trees) visit(tree, 0);
    return { v3ExtOps: [...v3ExtOps].sort(compareStr), usesTemporalLimit, usesThanTarget, hasUnreachablePattern };
}

function hasForbiddenCandidateKeys(value, allowText = false, depth = 0) {
    if (depth > 32 || value === null || typeof value !== 'object') return false;
    if (Array.isArray(value)) return value.some((item) => hasForbiddenCandidateKeys(item, allowText, depth + 1));
    for (const [k, v] of Object.entries(value)) {
        if (hasForbiddenKeyStem(k, FORBIDDEN_INTERPRETIVE_CANDIDATE_KEYS, FORBIDDEN_CANDIDATE_STEMS)) return true;
        if (k === 'text' && !allowText) return true;
        if (hasForbiddenCandidateKeys(v, k === 'unencodedClauses', depth + 1)) return true;
    }
    return false;
}

function hasModernHeuristicSignature(snap, candidateIds, trees) {
    const metaStrings = [
        snap.disposition,
        snap.b3Disposition,
        snap.profile,
        snap.schoolProfile,
        snap.profileKey,
        snap.profileStatus,
        snap.action,
        ...(Array.isArray(snap.tags) ? snap.tags : []),
        ...(Array.isArray(snap.readings) ? snap.readings.flatMap((r) => [r?.origin, r?.evidenceRef]) : [])
    ].filter((x) => typeof x === 'string');

    if (metaStrings.some((s) => s.includes('MODERN_HEURISTIC_DO_NOT_ADOPT') || s.includes('DEPRECATE_MODERN_UNSUPPORTED'))) {
        return true;
    }
    if (snap.schoolProfiles?.MODERN_HEURISTIC_DO_NOT_ADOPT !== undefined) {
        return true;
    }
    for (const cid of candidateIds) {
        const mhAst = MODERN_HEURISTIC_BY_FORMATION.get(cid);
        if (mhAst && trees.some((t) => isDeepStrictEqual(t, mhAst))) {
            return true;
        }
    }
    return false;
}

function hasSpoofedAuthorityFlags(snap) {
    if (
        snap.promotedToCatalog === true ||
        snap.approved === true ||
        snap.expertVerified === true ||
        snap.interpretationAllowed === true ||
        snap.publication === 'RELEASED' ||
        snap.editorialRelease === 'RELEASED' ||
        snap.d1BrightnessActive === true ||
        snap.d2Active === true ||
        snap.d3TuHoaActive === true ||
        snap.d5Active === true ||
        snap.d7TemporalAdopted === true ||
        snap.sp01MarkerActive === true
    ) {
        return true;
    }
    const gov = snap.governance;
    if (gov && typeof gov === 'object' && (
        gov.promotedToCatalog === true ||
        gov.approved === true ||
        gov.expertVerified === true ||
        gov.editorialRelease === 'RELEASED'
    )) {
        return true;
    }
    const contracts = snap.contracts;
    if (contracts && typeof contracts === 'object' && Object.values(contracts).some((v) => v === true)) {
        return true;
    }
    return false;
}

function computeLiveTrustedCatalogAudit() {
    let canonicalSourceBoundCount = 0;
    let unsourcedPeerCount = 0;
    let heldConflictVariantCount = 0;
    let heldCaptureBoundCount = 0;
    let unsupportedOrDeprecatedCount = 0;
    let astronomicallyUnreachableCount = 0;
    let modernHeuristicCount = 0;
    let v3ExtOperatorLeakCount = 0;
    let unpromotedSpecLeakCount = 0;
    let forgedDecidedConflictCount = 0;
    const offending = [];

    for (const def of TRUSTED_FORMATION_DEFINITIONS) {
        const ids = [def.formationId, def.variantOf, def.researchRef, def.source?.researchId].filter(Boolean);
        const trees = collectAstTreesFromCandidate(def);
        const astFeatures = inspectAstFeatures(trees);
        const isDep = ids.some((id) => DEPRECATED_OR_UNSUPPORTED_IDS.has(id));
        const isUnr = ids.some((id) => ASTRONOMICALLY_UNREACHABLE_IDS.has(id));
        const isMh = hasModernHeuristicSignature(def, ids, trees);
        const isExt = astFeatures.v3ExtOps.length > 0 || astFeatures.usesThanTarget || (Array.isArray(def.anchors) && def.anchors.includes('than'));
        const isUnpromotedLeak = UNPROMOTED_SPEC_DEFINITION_IDS.has(def.definitionId);
        const isForgedConflict = def.conflictHold !== undefined && def.conflictHold?.decided !== false;

        if (isDep) unsupportedOrDeprecatedCount++;
        if (isUnr) astronomicallyUnreachableCount++;
        if (isMh) modernHeuristicCount++;
        if (isExt) v3ExtOperatorLeakCount++;
        if (isUnpromotedLeak) unpromotedSpecLeakCount++;
        if (isForgedConflict) forgedDecidedConflictCount++;

        if (isDep || isUnr || isMh || isExt || isUnpromotedLeak || isForgedConflict) {
            offending.push(def.definitionId);
        }

        if (def.conflictHold) heldConflictVariantCount++;
        else if (def.usage === 'capture_bound') heldCaptureBoundCount++;
        else if (def.usage === 'unsourced_peer') unsourcedPeerCount++;
        else if (def.usage === 'source_bound') canonicalSourceBoundCount++;
    }

    return deepFreeze({
        totalDefinitions: TRUSTED_FORMATION_DEFINITIONS.length,
        canonicalSourceBoundCount,
        unsourcedPeerCount,
        heldConflictVariantCount,
        heldCaptureBoundCount,
        unsupportedOrDeprecatedCount,
        astronomicallyUnreachableCount,
        modernHeuristicCount,
        v3ExtOperatorLeakCount,
        unpromotedSpecLeakCount,
        forgedDecidedConflictCount,
        offendingDefinitionIds: offending,
        clean: offending.length === 0
    });
}

const LIVE_TRUSTED_CATALOG_AUDIT = computeLiveTrustedCatalogAudit();

/**
 * 3. Verifies whether a candidate formation definition is eligible for production TRUSTED_FORMATION_DEFINITIONS,
 * blocking deprecated (combo_31, 42, 51, 52), astronomically unreachable (dinggui-27, dingfu-04, dingpin-07),
 * modern-heuristic (MODERN_HEURISTIC_DO_NOT_ADOPT), capture-bound/unreviewed, conflict-held (conflictHold.decided !== true),
 * caller-forged ({ promotedToCatalog: true, conflictHold: { decided: true } }), and v3-ext-only definitions, while
 * auditing live TRUSTED_FORMATION_DEFINITIONS for zero unsupported leaks.
 */
export function verifyCatalogPromotionGate(candidateDef) {
    if (candidateDef === null || candidateDef === undefined || typeof candidateDef !== 'object' || Array.isArray(candidateDef) || types.isProxy(candidateDef)) {
        return finalizeOutput({
            schema: 'b3.formation-catalog-promotion-gate/1',
            publication: 'WITHHELD',
            interpretationAllowed: false,
            allowedForProductionCatalog: false,
            alreadyCanonicalSourceBound: false,
            blockerCodes: ['INVALID_CANDIDATE_INPUT'],
            candidateSummary: {
                definitionId: null,
                formationId: null,
                usage: null
            },
            liveTrustedCatalogAudit: LIVE_TRUSTED_CATALOG_AUDIT
        });
    }

    const snapRes = snapshotData(candidateDef, SNAPSHOT_LIMITS);
    if (!snapRes.ok || !snapRes.value || typeof snapRes.value !== 'object' || Array.isArray(snapRes.value)) {
        return finalizeOutput({
            schema: 'b3.formation-catalog-promotion-gate/1',
            publication: 'WITHHELD',
            interpretationAllowed: false,
            allowedForProductionCatalog: false,
            alreadyCanonicalSourceBound: false,
            blockerCodes: ['INVALID_CANDIDATE_INPUT'],
            candidateSummary: {
                definitionId: null,
                formationId: null,
                usage: null
            },
            liveTrustedCatalogAudit: LIVE_TRUSTED_CATALOG_AUDIT
        });
    }

    const snap = snapRes.value;
    const blockers = new Set();

    const candidateIds = [
        snap.formationId,
        snap.combinationId,
        snap.variantOf,
        snap.researchRef,
        snap.candidateId,
        snap.researchSpecId,
        snap.ruleId,
        snap.externalRuleId,
        snap.source?.researchId,
        snap.sourceCapture?.combinationId
    ].filter((x) => typeof x === 'string' && x.length > 0);

    const trees = collectAstTreesFromCandidate(snap);
    const astFeatures = inspectAstFeatures(trees);

    if (hasSpoofedAuthorityFlags(snap)) {
        blockers.add('CALLER_AUTHORITY_SPOOFING_REJECTED');
    }

    if (hasForbiddenCandidateKeys(snap)) {
        blockers.add('FORBIDDEN_EVALUATIVE_OR_INTERPRETIVE_KEY');
    }

    if (candidateIds.some((id) => DEPRECATED_OR_UNSUPPORTED_IDS.has(id)) || snap.disposition === 'UNSUPPORTED_OR_DEPRECATE') {
        blockers.add('DEPRECATED_OR_UNSUPPORTED_FORMATION');
    }

    const isPureSingleImpossibleAst = astFeatures.hasUnreachablePattern
        && !(Array.isArray(snap.readings) && snap.readings.some((r) => r?.condition?.op === 'or' && Array.isArray(r.condition.items) && r.condition.items.length > 1 && candidateIds.some((id) => id === 'combo_05' || id === 'combo_38')));
    if (
        candidateIds.some((id) => ASTRONOMICALLY_UNREACHABLE_IDS.has(id)) ||
        snap.disposition === 'ASTRONOMICALLY_UNREACHABLE' ||
        isPureSingleImpossibleAst
    ) {
        blockers.add('ASTRONOMICALLY_UNREACHABLE_PREDICATE');
    }

    if (hasModernHeuristicSignature(snap, candidateIds, trees)) {
        blockers.add('MODERN_HEURISTIC_DO_NOT_ADOPT');
    }

    if (snap.conflictHold !== undefined || snap.variantOf !== undefined || snap.attribution !== undefined) {
        if (!snap.conflictHold || snap.conflictHold.decided !== true) {
            blockers.add('CONFLICT_HOLD_OPEN');
        } else {
            blockers.add('FORGED_CONFLICT_RESOLUTION');
        }
    }

    if (candidateIds.some((id) => RESEARCH_CONFLICT_IDS.has(id))) {
        blockers.add('PINNED_RESEARCH_CONFLICT_UNRESOLVED');
    }

    if (snap.usage === 'capture_bound' || snap.sourceCapture !== undefined) {
        blockers.add('CAPTURE_BOUND_UNREVIEWED');
    } else if (snap.usage === 'unsourced_peer' || snap.usage === 'synthetic_test_fixture') {
        blockers.add('UNSOURCED_OR_SYNTHETIC_USAGE');
    } else if (snap.usage !== 'source_bound') {
        blockers.add('NON_SOURCE_BOUND_CANDIDATE');
    }

    if (
        astFeatures.v3ExtOps.length > 0 ||
        (Array.isArray(snap.requiredNewExtensions) && snap.requiredNewExtensions.length > 0) ||
        snap.astExtSchemaId === 'b3.formations-ast/3-ext'
    ) {
        blockers.add('V3_EXT_OPERATOR_UNSUPPORTED_IN_V1');
    }

    if (astFeatures.usesTemporalLimit || candidateIds.some((id) => TEMPORAL_D7_GATED_IDS.has(id)) || snap.disposition === 'TEMPORAL_GATED_ON_D7') {
        blockers.add('TEMPORAL_D7_GATED');
    }

    if (astFeatures.usesThanTarget || (Array.isArray(snap.anchors) && snap.anchors.includes('than'))) {
        blockers.add('THAN_ANCHOR_REQUIRES_D2_CONTRACT');
    }

    if (typeof snap.definitionId === 'string' && UNPROMOTED_SPEC_DEFINITION_IDS.has(snap.definitionId)) {
        blockers.add('UNPROMOTED_PREPARED_SPEC');
    }

    if (
        snap.governance?.promotedToCatalog === false ||
        snap.promotedToCatalog === false ||
        snap.governance?.sourceAuthentication === 'UNRESOLVED' ||
        snap.sourceAuthentication === 'UNRESOLVED'
    ) {
        blockers.add('GOVERNANCE_NOT_PROMOTED');
    }

    const schemaCheck = validateFormationDefinition(snap, { conventions: TRUSTED_FORMATION_CONVENTIONS });
    if (!schemaCheck.valid) {
        blockers.add('DEFINITION_SCHEMA_INVALID');
    }

    const canonicalMatch = typeof snap.definitionId === 'string' ? CANONICAL_SOURCE_BOUND_MAP.get(snap.definitionId) : undefined;
    const alreadyCanonicalSourceBound = Boolean(
        canonicalMatch &&
        isDeepStrictEqual(snap, canonicalMatch) &&
        PINNED_SOURCES.get(snap.definitionId)?.digestVerified === true
    );

    if (!alreadyCanonicalSourceBound) {
        blockers.add('NOT_REGISTERED_IN_CANONICAL_SOURCE_BOUND_CATALOG');
    }

    const blockerCodes = sortedUnique([...blockers]);

    return finalizeOutput({
        schema: 'b3.formation-catalog-promotion-gate/1',
        publication: 'WITHHELD',
        interpretationAllowed: false,
        allowedForProductionCatalog: blockerCodes.length === 0 && LIVE_TRUSTED_CATALOG_AUDIT.clean,
        alreadyCanonicalSourceBound,
        blockerCodes,
        candidateSummary: {
            definitionId: typeof snap.definitionId === 'string' ? snap.definitionId : null,
            formationId: typeof snap.formationId === 'string' ? snap.formationId : (typeof snap.combinationId === 'string' ? snap.combinationId : null),
            usage: typeof snap.usage === 'string' ? snap.usage : null
        },
        liveTrustedCatalogAudit: LIVE_TRUSTED_CATALOG_AUDIT
    });
}
