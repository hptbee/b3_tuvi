// Pure unified private extended formations evaluator (`b3.private.trung-chau-extended-formations/1`).
// Combines Wave-12 (12 formations) and Wave-16 (10 formations) = 22 private extended formations,
// verifying zero combinationId overlap with `TRUSTED_FORMATION_DEFINITIONS` (36) -> 58 / 63 unique modeled combinations.
// Strictly PRIVATE & WITHHELD: zero public exposure, zero polarity netting, zero numeric scoring,
// interpretationAllowed strictly false.

import { TRUSTED_FORMATION_DEFINITIONS } from '../../src/knowledge/semantics/formationsV3/catalogV1.js';
import {
    WAVE12_FORMATION_CATALOG,
    WAVE12_FORMATION_STATES,
    evaluateAllWave12Formations,
} from './wave12FormationsExt.js';
import {
    WAVE16_FORMATION_CATALOG,
    WAVE16_TO_CANONICAL_STATE,
    evaluateAllWave16Formations,
} from './wave16FormationsExt.js';

const deepFreeze = (value, seen = new WeakSet()) => {
    if (value !== null && typeof value === 'object' && !seen.has(value)) {
        seen.add(value);
        if (!Object.isFrozen(value)) {
            for (const child of Object.values(value)) {
                deepFreeze(child, seen);
            }
            Object.freeze(value);
        }
    }
    return value;
};

const compareStrings = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const uniqueSorted = (items) => [...new Set(items)].sort(compareStrings);
const uniqueOrdered = (items) => [...new Set(items)];

export const EXTENDED_FORMATIONS_UNIFIED_SCHEMA = 'b3.private.trung-chau-extended-formations/1';

export const EXTENDED_FORMATIONS_GOVERNANCE_LOCKS = Object.freeze({
    schemaVersion: EXTENDED_FORMATIONS_UNIFIED_SCHEMA,
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    interpretationAllowed: false,
    publicExposure: false,
    promotedToCatalog: false,
    expertVerified: false,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    netting: false,
    winner: null,
});

function computeCatalogPartitionInvariant() {
    const trustedIds = new Set(TRUSTED_FORMATION_DEFINITIONS.map((d) => d.formationId));
    const wave12Ids = new Set(WAVE12_FORMATION_CATALOG.map((d) => d.combinationId));
    const wave16Ids = new Set(WAVE16_FORMATION_CATALOG.map((d) => d.combinationId));

    const overlapWave12WithTrusted = [...wave12Ids].filter((id) => trustedIds.has(id)).sort(compareStrings);
    const overlapWave16WithTrusted = [...wave16Ids].filter((id) => trustedIds.has(id)).sort(compareStrings);
    const overlapBetweenWaves = [...wave16Ids].filter((id) => wave12Ids.has(id)).sort(compareStrings);

    const combinedUnique = new Set([...trustedIds, ...wave12Ids, ...wave16Ids]);
    const overlapCount = overlapWave12WithTrusted.length
        + overlapWave16WithTrusted.length
        + overlapBetweenWaves.length;

    return deepFreeze({
        trustedV3UniqueCount: trustedIds.size,
        wave12UniqueCount: wave12Ids.size,
        wave16UniqueCount: wave16Ids.size,
        extendedUniqueCount: wave12Ids.size + wave16Ids.size,
        totalUniqueModeledCount: combinedUnique.size,
        totalCatalogCombinations: 63,
        overlapWave12WithTrusted,
        overlapWave16WithTrusted,
        overlapBetweenWaves,
        overlapCount,
        zeroOverlapVerified: overlapCount === 0,
    });
}

export const EXTENDED_FORMATIONS_PARTITION_INVARIANT = computeCatalogPartitionInvariant();

function normalizeWave12Entry(res) {
    return {
        formationKey: res.formationKey,
        combinationId: res.combinationId,
        name: res.name ?? null,
        wave: 'WAVE_12',
        state: res.state,
        canonicalState: res.state,
        entryHeadMatched: Boolean(res.entryHeadMatched),
        activeBreakers: [...(res.activeBreakers ?? [])],
        transformations: [...(res.transformations ?? [])],
        rescues: [...(res.rescues ?? [])],
        blockingContracts: uniqueSorted(res.blockingContracts ?? []),
        reasonCodes: uniqueOrdered(res.reasonCodes ?? []),
        crossSchoolComparison: res.crossSchoolComparison ?? null,
        definitionDigest: res.definitionDigest ?? null,
        sourceDigests: [...(res.sourceDigests ?? [])],
        publication: 'WITHHELD',
        editorialRelease: 'WITHHELD',
        interpretationAllowed: false,
        publicExposure: false,
    };
}

function normalizeWave16Entry(res) {
    const canonicalState = res.canonicalState ?? WAVE16_TO_CANONICAL_STATE[res.state] ?? 'UNRESOLVED';
    return {
        formationKey: res.formationKey,
        combinationId: res.combinationId,
        name: res.name ?? null,
        wave: 'WAVE_16',
        state: res.state,
        canonicalState,
        entryHeadMatched: Boolean(res.entryHeadMatched),
        activeBreakers: [...(res.activeBreakers ?? [])],
        transformations: [...(res.transformations ?? [])],
        rescues: [...(res.rescues ?? res.activeRescues ?? [])],
        blockingContracts: uniqueSorted(res.blockingContracts ?? []),
        reasonCodes: uniqueOrdered(res.reasonCodes ?? []),
        crossSchoolComparison: res.crossSchoolComparison ?? null,
        definitionDigest: res.definitionDigest ?? null,
        sourceDigests: [...(res.sourceDigests ?? [])],
        publication: 'WITHHELD',
        editorialRelease: 'WITHHELD',
        interpretationAllowed: false,
        publicExposure: false,
    };
}

/**
 * Evaluates all 22 private extended formations (12 Wave-12 + 10 Wave-16) on a normalized B3 chart,
 * verifying zero combinationId overlap with the 36 trusted formationsV3 combinations (58 / 63 total modeled).
 */
export function evaluateAllPrivateExtendedFormations(rawChart, rawOptions = {}) {
    if (arguments.length > 2) {
        return deepFreeze({
            schema: EXTENDED_FORMATIONS_UNIFIED_SCHEMA,
            ok: false,
            reasonCode: 'CALLER_AUTHORITY_BYPASS_REJECTED',
            reasonCodes: ['CALLER_AUTHORITY_BYPASS_REJECTED'],
            coverage: EXTENDED_FORMATIONS_PARTITION_INVARIANT,
            totalEvaluated: 0,
            countsByCanonicalState: Object.fromEntries(WAVE12_FORMATION_STATES.map((s) => [s, 0])),
            entries: [],
            byFormationKey: {},
            byCombinationId: {},
            ...EXTENDED_FORMATIONS_GOVERNANCE_LOCKS,
        });
    }

    const wave12Batch = evaluateAllWave12Formations(rawChart, rawOptions);
    const wave16Batch = evaluateAllWave16Formations(rawChart, rawOptions);

    const entries = [];
    const byFormationKey = {};
    const byCombinationId = {};
    const countsByCanonicalState = Object.fromEntries(WAVE12_FORMATION_STATES.map((s) => [s, 0]));

    for (const r of wave12Batch.results ?? []) {
        const entry = normalizeWave12Entry(r);
        entries.push(entry);
        byFormationKey[entry.formationKey] = entry;
        byCombinationId[entry.combinationId] = entry;
        if (Object.hasOwn(countsByCanonicalState, entry.canonicalState)) {
            countsByCanonicalState[entry.canonicalState] += 1;
        }
    }

    for (const def of WAVE16_FORMATION_CATALOG) {
        const r = wave16Batch.results?.[def.formationKey];
        if (!r) continue;
        const entry = normalizeWave16Entry(r);
        entries.push(entry);
        byFormationKey[entry.formationKey] = entry;
        byCombinationId[entry.combinationId] = entry;
        if (Object.hasOwn(countsByCanonicalState, entry.canonicalState)) {
            countsByCanonicalState[entry.canonicalState] += 1;
        }
    }

    const batchReasons = uniqueOrdered([
        ...(!wave12Batch.ok ? (wave12Batch.reasonCodes ?? []) : []),
        ...(!wave16Batch.ok ? (wave16Batch.reasonCodes ?? []) : []),
        ...(!EXTENDED_FORMATIONS_PARTITION_INVARIANT.zeroOverlapVerified ? ['COMBINATION_ID_OVERLAP_DETECTED'] : []),
    ]);

    const ok = Boolean(
        wave12Batch.ok
        && wave16Batch.ok
        && EXTENDED_FORMATIONS_PARTITION_INVARIANT.zeroOverlapVerified
        && entries.length === 22
    );

    return deepFreeze({
        schema: EXTENDED_FORMATIONS_UNIFIED_SCHEMA,
        ok,
        ...(!ok
            ? {
                reasonCode: batchReasons[0] ?? 'EXTENDED_FORMATIONS_UNRESOLVED',
                reasonCodes: batchReasons,
            }
            : {
                reasonCode: null,
                reasonCodes: [],
            }),
        coverage: EXTENDED_FORMATIONS_PARTITION_INVARIANT,
        totalEvaluated: entries.length,
        wave12Count: (wave12Batch.results ?? []).length,
        wave16Count: Object.keys(wave16Batch.results ?? {}).length,
        countsByCanonicalState,
        entries,
        byFormationKey,
        byCombinationId,
        ...EXTENDED_FORMATIONS_GOVERNANCE_LOCKS,
    });
}
