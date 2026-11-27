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
import {
    WAVE24_COMBO41_SPLIT_CATALOG,
    evaluateCombo41SplitFormations,
    evaluateAllWave24ReconciledFormations,
} from './wave24FormationsReconciliation.js';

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

export const TRUNG_CHAU_63_DISPOSITION_CATEGORIES = Object.freeze([
    'MODELED_V3_CATALOG',
    'MODELED_WAVE12_PRIVATE',
    'MODELED_WAVE16_PRIVATE',
    'TEMPORALLY_DEPENDENT_D7',
    'CATALOG_REMAPPED_OR_DEPRECATED',
]);

const CANONICAL_63_COMBINATION_IDS = Object.freeze(
    Array.from({ length: 63 }, (_, idx) => `combo_${String(idx + 1).padStart(2, '0')}`)
);

const NON_NATAL_OR_DEPRECATED_DISPOSITIONS = Object.freeze({
    combo_21: Object.freeze({
        combinationId: 'combo_21',
        disposition: 'TEMPORALLY_DEPENDENT_D7',
        moduleSource: 'DEFERRED_D7_TEMPORAL',
        name: 'Linh Xương Đà Vũ',
        classicalNames: Object.freeze([
            '鈴昌陀武 (W1 G:72)',
            '鈴昌羅武 (WS1:583)',
            'Linh Xương La Vũ (V1)',
        ]),
        formationKey: null,
        blockingContract: 'MDC-D7/1',
        remappedToCombinationId: null,
        evidenceRecordId: 'W16-EV-FORM-COMBO_21-DEFERRED-D7',
        proofReceiptSha256: 'fb905360d0b132505bc2390311645f2b02403b750ef1b37ab2f05a2465f6fb1a',
        reachabilityDisposition: 'W1 G:72 (`限至`) is an explicit temporal-limit formation requiring adopted MDC-D7/1 temporal evaluation contract; strictly excluded from natal/structural private modeling.',
        forcedSyntheticFormation: false,
    }),
    combo_31: Object.freeze({
        combinationId: 'combo_31',
        disposition: 'CATALOG_REMAPPED_OR_DEPRECATED',
        moduleSource: 'DEPRECATE_OR_REMAP',
        name: 'Bán Không Chiết Xỉ',
        classicalNames: Object.freeze([
            '半天折翅 (W1 G:40 / W1 B:15 / WS1 / WS3 / IZ3 — simile, NOT 折齒/Xỉ)',
            'Bán thiên chiết sí (T1)',
        ]),
        formationKey: null,
        blockingContract: null,
        remappedToCombinationId: null,
        evidenceRecordId: 'W16-EV-FORM-COMBO_31-DEPRECATE-REMAP',
        proofReceiptSha256: '49b1078e521e9b01d9ffcd3d4d01f9d3adb51f83e2d40cb1e988671f487f5819',
        reachabilityDisposition: 'DEPRECATE_OR_REMAP: Corrupted title `Bán Không Chiết Xỉ` (`半天折翅` 翅->齒); literal Địa Không + Địa Kiếp co-residence at Dần/Thân is 0/518,400 impossible (W15-PROOF-31-KHONG-KIEP-DAN-THAN).',
        sexagenaryReachability: '0/518,400 (Dần/Thân co-residence impossible)',
        forcedSyntheticFormation: false,
    }),
    combo_42: Object.freeze({
        combinationId: 'combo_42',
        disposition: 'CATALOG_REMAPPED_OR_DEPRECATED',
        moduleSource: 'DEPRECATE_OR_REMAP',
        name: 'Tài Ấn Giao Trì',
        classicalNames: Object.freeze([
            '財印夾祿 (W1 C:38 / WS1:827 — IMPOSSIBLE)',
            '財蔭夾印 (W1 C:29 / WS1:811 — IMPOSSIBLE)',
            'Tài Ấn Giáp Lộc (T1 §19.2.27 — REACHABLE)',
            '財印交馳 (modern unattested)',
        ]),
        formationKey: null,
        blockingContract: null,
        remappedToCombinationId: null,
        evidenceRecordId: 'W16-EV-FORM-COMBO_42-DEPRECATE-REMAP',
        proofReceiptSha256: 'e3ac6dc5b254d06c699eadd1a3a65679e07f34b28cf25bc640289e07e43372f0',
        reachabilityDisposition: 'DEPRECATE_OR_REMAP: Literal W1 C:38 `財印夾祿` (W15-PROOF-42A) & W1 C:29 `財蔭夾印` (W15-PROOF-42B) are both 0/518,400 impossible under canonical tuviRing/phuRing geometry; modern rewrite lives in WF12-08 (`combo_22`).',
        sexagenaryReachability: '0/518,400 (W1 literal flank clauses impossible)',
        forcedSyntheticFormation: false,
    }),
    combo_51: Object.freeze({
        combinationId: 'combo_51',
        disposition: 'CATALOG_REMAPPED_OR_DEPRECATED',
        moduleSource: 'DEPRECATE_OR_REMAP',
        name: 'Hoa Cái Cư Phu Thê',
        classicalNames: Object.freeze([
            '(NONE — 0 classical witnesses across W1, WS1, WS3, IZ3, W2, DZ, T1, V1)',
        ]),
        formationKey: null,
        blockingContract: null,
        remappedToCombinationId: null,
        evidenceRecordId: 'W16-EV-FORM-COMBO_51-DEPRECATE-REMAP',
        proofReceiptSha256: 'f67567bd3ec5e7e26d35a94dc75777f43995e1425f3998592280ab7e1d49f6d3',
        reachabilityDisposition: 'DEPRECATE_OR_REMAP: Unattested modern Sprint-9 heuristic with 0 classical witnesses; same-palace Hoa Cái + Cô Thần/Quả Tú is 0/518,400 impossible (W15-PROOF-51-HOACAI-CO-QUA-COHOST).',
        sexagenaryReachability: '0/518,400 (same-palace Hoa Cái + Cô/Quả impossible)',
        forcedSyntheticFormation: false,
    }),
    combo_52: Object.freeze({
        combinationId: 'combo_52',
        disposition: 'CATALOG_REMAPPED_OR_DEPRECATED',
        moduleSource: 'DEPRECATE_OR_REMAP',
        name: 'Lưỡng Trùng Thiên Mã',
        classicalNames: Object.freeze([
            '兩重天祿天馬 (W1 G:50 / WS1:578 — auspicious double-Lộc + Mã)',
            '兩重華蓋 (W1 C:67 / WS1:859 — adjacent adverse double-Lộc + Không/Kiếp)',
        ]),
        formationKey: null,
        blockingContract: null,
        remappedToCombinationId: 'combo_17',
        evidenceRecordId: 'W16-EV-FORM-COMBO_52-DEPRECATE-REMAP',
        proofReceiptSha256: 'f11358253d0f2881f20926a290e33f41d028bbb53445c761b42d4ef5cfdb04ed',
        reachabilityDisposition: 'DEPRECATE_OR_REMAP: Dual natal Thiên Mã is 0/518,400 impossible (W15-PROOF-52-DUAL-NATAL-THIEN-MA); classical W1 G:50 `兩重天祿天馬` remaps as an optionalVariant under combo_17 (WF16-01 / PS-A-14).',
        sexagenaryReachability: '0/518,400 (dual natal Thiên Mã impossible; remapped to combo_17)',
        forcedSyntheticFormation: false,
    }),
});

function buildTrungChau63CatalogDisposition() {
    const trustedById = new Map();
    for (const def of TRUSTED_FORMATION_DEFINITIONS) {
        if (!trustedById.has(def.formationId)) {
            trustedById.set(def.formationId, def);
        }
    }
    const wave12ById = new Map(WAVE12_FORMATION_CATALOG.map((def) => [def.combinationId, def]));
    const wave16ById = new Map(WAVE16_FORMATION_CATALOG.map((def) => [def.combinationId, def]));

    const entries = [];
    const byCombinationId = {};
    const countsByCategory = {
        MODELED_V3_CATALOG: 0,
        MODELED_WAVE12_PRIVATE: 0,
        MODELED_WAVE16_PRIVATE: 0,
        TEMPORALLY_DEPENDENT_D7: 0,
        CATALOG_REMAPPED_OR_DEPRECATED: 0,
    };

    for (const combinationId of CANONICAL_63_COMBINATION_IDS) {
        let entry = null;
        if (trustedById.has(combinationId)) {
            const def = trustedById.get(combinationId);
            entry = {
                combinationId,
                disposition: 'MODELED_V3_CATALOG',
                moduleSource: 'backend/src/knowledge/semantics/formationsV3/catalogV1.js',
                name: def.name ?? null,
                formationKey: def.definitionId ?? null,
                blockingContract: null,
                remappedToCombinationId: null,
                reachabilityDisposition: 'MODELED_STRUCTURAL_V3_CATALOG',
                forcedSyntheticFormation: false,
            };
        } else if (wave12ById.has(combinationId)) {
            const def = wave12ById.get(combinationId);
            entry = {
                combinationId,
                disposition: 'MODELED_WAVE12_PRIVATE',
                moduleSource: 'backend/private/trungChau60/wave12FormationsExt.js',
                name: def.name ?? null,
                formationKey: def.formationKey ?? null,
                blockingContract: null,
                remappedToCombinationId: null,
                reachabilityDisposition: 'MODELED_PRIVATE_WAVE12',
                forcedSyntheticFormation: false,
            };
        } else if (wave16ById.has(combinationId)) {
            const def = wave16ById.get(combinationId);
            entry = {
                combinationId,
                disposition: 'MODELED_WAVE16_PRIVATE',
                moduleSource: 'backend/private/trungChau60/wave16FormationsExt.js',
                name: def.name ?? null,
                formationKey: def.formationKey ?? null,
                blockingContract: null,
                remappedToCombinationId: null,
                reachabilityDisposition: 'MODELED_PRIVATE_WAVE16',
                forcedSyntheticFormation: false,
            };
        } else if (Object.hasOwn(NON_NATAL_OR_DEPRECATED_DISPOSITIONS, combinationId)) {
            entry = { ...NON_NATAL_OR_DEPRECATED_DISPOSITIONS[combinationId] };
        }

        if (entry) {
            countsByCategory[entry.disposition] += 1;
            entries.push(entry);
            byCombinationId[combinationId] = entry;
        }
    }

    return deepFreeze({
        schema: 'b3.private.trung-chau-63-catalog-disposition/1',
        totalCatalogCombinations: 63,
        formula: '36 + 12 + 10 + 1 + 4 = 63 / 63',
        forcedSyntheticFormationsCount: 0,
        countsByCategory,
        entries,
        byCombinationId,
        ...EXTENDED_FORMATIONS_GOVERNANCE_LOCKS,
    });
}

export const TRUNG_CHAU_63_CATALOG_DISPOSITION = buildTrungChau63CatalogDisposition();

/**
 * Verifies the exact 63/63 Trung Châu catalog disposition partition:
 *   36 MODELED_V3_CATALOG
 * + 12 MODELED_WAVE12_PRIVATE
 * + 10 MODELED_WAVE16_PRIVATE
 * +  1 TEMPORALLY_DEPENDENT_D7 (combo_21, requires MDC-D7/1)
 * +  4 CATALOG_REMAPPED_OR_DEPRECATED (combo_31, combo_42, combo_51, combo_52)
 * = 63 / 63 with zero overlap, zero omissions, and zero forced synthetic formations.
 */
export function verifyTrungChau63CatalogDisposition() {
    const trustedIds = new Set(TRUSTED_FORMATION_DEFINITIONS.map((d) => d.formationId));
    const wave12Ids = new Set(WAVE12_FORMATION_CATALOG.map((d) => d.combinationId));
    const wave16Ids = new Set(WAVE16_FORMATION_CATALOG.map((d) => d.combinationId));
    const d7Ids = new Set(
        TRUNG_CHAU_63_CATALOG_DISPOSITION.entries
            .filter((e) => e.disposition === 'TEMPORALLY_DEPENDENT_D7')
            .map((e) => e.combinationId)
    );
    const deprecatedIds = new Set(
        TRUNG_CHAU_63_CATALOG_DISPOSITION.entries
            .filter((e) => e.disposition === 'CATALOG_REMAPPED_OR_DEPRECATED')
            .map((e) => e.combinationId)
    );

    const sets = [
        ['MODELED_V3_CATALOG', trustedIds],
        ['MODELED_WAVE12_PRIVATE', wave12Ids],
        ['MODELED_WAVE16_PRIVATE', wave16Ids],
        ['TEMPORALLY_DEPENDENT_D7', d7Ids],
        ['CATALOG_REMAPPED_OR_DEPRECATED', deprecatedIds],
    ];

    const pairwiseOverlaps = [];
    for (let i = 0; i < sets.length; i += 1) {
        for (let j = i + 1; j < sets.length; j += 1) {
            const [nameA, setA] = sets[i];
            const [nameB, setB] = sets[j];
            for (const id of setA) {
                if (setB.has(id)) {
                    pairwiseOverlaps.push(`${nameA}<->${nameB}:${id}`);
                }
            }
        }
    }

    const unionSet = new Set([...trustedIds, ...wave12Ids, ...wave16Ids, ...d7Ids, ...deprecatedIds]);
    const canonicalSet = new Set(CANONICAL_63_COMBINATION_IDS);
    const missingFromDisposition = CANONICAL_63_COMBINATION_IDS.filter((id) => !unionSet.has(id));
    const extraOutsideCanonical = [...unionSet].filter((id) => !canonicalSet.has(id)).sort(compareStrings);

    const forcedSyntheticFormationsCount = TRUNG_CHAU_63_CATALOG_DISPOSITION.entries.filter(
        (e) => e.forcedSyntheticFormation === true
    ).length;

    const countsByCategory = {
        MODELED_V3_CATALOG: trustedIds.size,
        MODELED_WAVE12_PRIVATE: wave12Ids.size,
        MODELED_WAVE16_PRIVATE: wave16Ids.size,
        TEMPORALLY_DEPENDENT_D7: d7Ids.size,
        CATALOG_REMAPPED_OR_DEPRECATED: deprecatedIds.size,
    };

    const totalReconciled = countsByCategory.MODELED_V3_CATALOG
        + countsByCategory.MODELED_WAVE12_PRIVATE
        + countsByCategory.MODELED_WAVE16_PRIVATE
        + countsByCategory.TEMPORALLY_DEPENDENT_D7
        + countsByCategory.CATALOG_REMAPPED_OR_DEPRECATED;

    const violations = [];
    if (countsByCategory.MODELED_V3_CATALOG !== 36) violations.push(`EXPECTED_36_V3_GOT_${countsByCategory.MODELED_V3_CATALOG}`);
    if (countsByCategory.MODELED_WAVE12_PRIVATE !== 12) violations.push(`EXPECTED_12_WAVE12_GOT_${countsByCategory.MODELED_WAVE12_PRIVATE}`);
    if (countsByCategory.MODELED_WAVE16_PRIVATE !== 10) violations.push(`EXPECTED_10_WAVE16_GOT_${countsByCategory.MODELED_WAVE16_PRIVATE}`);
    if (countsByCategory.TEMPORALLY_DEPENDENT_D7 !== 1 || !d7Ids.has('combo_21')) violations.push('INVALID_TEMPORALLY_DEPENDENT_D7_SET');
    if (
        countsByCategory.CATALOG_REMAPPED_OR_DEPRECATED !== 4
        || !deprecatedIds.has('combo_31')
        || !deprecatedIds.has('combo_42')
        || !deprecatedIds.has('combo_51')
        || !deprecatedIds.has('combo_52')
    ) {
        violations.push('INVALID_CATALOG_REMAPPED_OR_DEPRECATED_SET');
    }
    if (TRUNG_CHAU_63_CATALOG_DISPOSITION.byCombinationId.combo_21?.blockingContract !== 'MDC-D7/1') {
        violations.push('COMBO_21_MISSING_MDC_D7_1_BLOCK');
    }
    if (TRUNG_CHAU_63_CATALOG_DISPOSITION.byCombinationId.combo_52?.remappedToCombinationId !== 'combo_17') {
        violations.push('COMBO_52_MISSING_COMBO_17_REMAP');
    }
    if (pairwiseOverlaps.length > 0) violations.push(`OVERLAPS_DETECTED:${pairwiseOverlaps.join(',')}`);
    if (missingFromDisposition.length > 0) violations.push(`OMISSIONS_DETECTED:${missingFromDisposition.join(',')}`);
    if (extraOutsideCanonical.length > 0) violations.push(`EXTRA_IDS_DETECTED:${extraOutsideCanonical.join(',')}`);
    if (totalReconciled !== 63 || unionSet.size !== 63 || TRUNG_CHAU_63_CATALOG_DISPOSITION.entries.length !== 63) {
        violations.push(`TOTAL_RECONCILED_MISMATCH:${totalReconciled}/${unionSet.size}`);
    }
    if (forcedSyntheticFormationsCount !== 0) {
        violations.push(`FORCED_SYNTHETIC_FORMATIONS:${forcedSyntheticFormationsCount}`);
    }

    const ok = violations.length === 0;
    return deepFreeze({
        schema: 'b3.private.trung-chau-63-catalog-disposition-verification/1',
        ok,
        verified: ok,
        formula: '36 + 12 + 10 + 1 + 4 = 63 / 63',
        totalCatalogCombinations: 63,
        totalReconciled,
        unionSize: unionSet.size,
        countsByCategory,
        overlapCount: pairwiseOverlaps.length,
        pairwiseOverlaps,
        omissionCount: missingFromDisposition.length,
        missingFromDisposition,
        extraCount: extraOutsideCanonical.length,
        extraOutsideCanonical,
        zeroOverlapVerified: pairwiseOverlaps.length === 0,
        zeroOmissionsVerified: missingFromDisposition.length === 0,
        forcedSyntheticFormationsCount,
        violations,
        ...EXTENDED_FORMATIONS_GOVERNANCE_LOCKS,
    });
}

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
        wave24SplitSubFormations: {
            parentFormationKey: 'WF16-05',
            parentCombinationId: 'combo_41',
            countsTowardCanonical63: false,
            subCatalog: WAVE24_COMBO41_SPLIT_CATALOG,
            evaluated: ok ? evaluateCombo41SplitFormations(rawChart) : null,
        },
        ...EXTENDED_FORMATIONS_GOVERNANCE_LOCKS,
    });
}

/**
 * Evaluates the canonical 22 private extended formations alongside the Wave 24
 * reconciled Workstream B & Workstream C suite without inflating the 58/63 partition.
 */
export function evaluatePrivateExtendedAndWave24Formations(rawChart, rawOptions = {}) {
    if (arguments.length > 2) {
        return evaluateAllPrivateExtendedFormations(rawChart, rawOptions, arguments[2]);
    }
    const extended22 = evaluateAllPrivateExtendedFormations(rawChart, rawOptions);
    const wave24Reconciled = evaluateAllWave24ReconciledFormations(rawChart, rawOptions);
    return deepFreeze({
        schema: EXTENDED_FORMATIONS_UNIFIED_SCHEMA,
        ok: Boolean(extended22.ok && wave24Reconciled.ok),
        coverage: EXTENDED_FORMATIONS_PARTITION_INVARIANT,
        canonicalDispositionFormula: TRUNG_CHAU_63_CATALOG_DISPOSITION.formula,
        countsInflatedByAliases: false,
        extended22,
        wave24Reconciled,
        ...EXTENDED_FORMATIONS_GOVERNANCE_LOCKS,
    });
}
