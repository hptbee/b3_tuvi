// Pure additive Layer-2/3 Source-Bounded Palace Applicability Matrix for Trung Châu 60 Tinh Hệ
// (`b3.private.trung-chau-60-palace-applicability/1`).
// Models palace-specific structural applicability across prioritized functional palaces and contract-bounded
// secondary palaces ONLY — strictly prohibiting blind 60 x 12 = 720 multiplication.
// Strictly INERT & WITHHELD: zero public exposure, zero HTTP routes, zero scoring, zero netting, winner: null.

import { PALACE_FUNCTION_ORDER } from '../../src/engine/palaceCatalog.js';
import {
    SIXTY_SYSTEMS_SEMANTIC_CATALOG,
    evaluateSixtySystemSemanticsOnPalace,
} from './sixtySystemsSemanticsEngine.js';

function deepFreeze(value, seen = new WeakSet()) {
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
}

const compareStrings = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

export const PALACE_APPLICABILITY_SCHEMA = 'b3.private.trung-chau-60-palace-applicability/1';

export const PALACE_APPLICABILITY_GOVERNANCE_LOCKS = deepFreeze({
    schemaVersion: PALACE_APPLICABILITY_SCHEMA,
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
    borrowedStarsMutateOccupancy: false,
    schoolProfileIsolation: 'ISOLATED_LAYER2_PRIVATE_NEVER_OVERRIDE_NAM_PHAI',
});

export const PRIORITIZED_PALACES = Object.freeze([
    'menh',
    'than',
    'quan_loc',
    'tai_bach',
    'phuc_duc',
    'phu_the',
    'thien_di',
]);

const PRIORITIZED_CANONICAL_SIX = Object.freeze([
    'menh',
    'quan_loc',
    'tai_bach',
    'phuc_duc',
    'phu_the',
    'thien_di',
]);

// Narrow source-bounded host-star allowlists for secondary palaces where explicit domain contracts or
// classical structural differentiation exist. Remaining secondary palaces stay UNVARIANTED (0 variants).
const SECONDARY_CONTRACT_STAR_FILTERS = deepFreeze({
    tu_tuc: {
        contractHooks: ['D5-S1_J2_602_VCD_TRIGGER', 'D5-S1b_CHILD_COUNT_WITHHELD'],
        policyBoundary: 'NEVER_CERTAIN_FERTILITY_PREDICTION_AND_NEVER_APPLY_D5_S1B_CHILD_COUNTS',
        differentiatedMajorStars: ['thien_dong', 'thai_am', 'thien_phu', 'that_sat', 'pha_quan', 'tham_lang'],
        structuralFocus: 'J2:602 VCD trigger boundary and major-star temperament contrast without child-count prose.',
    },
    dien_trach: {
        contractHooks: ['T1_SEC_3_47_GIAI_THAN_ADVERSE_TAI_DIEN', 'AXIS_03_THIEN_PHU_KHONG_KHO_LO_KHO'],
        policyBoundary: 'STRUCTURAL_ESTATE_AND_TREASURY_DISCIPLINE_ONLY_WITHHELD',
        differentiatedMajorStars: ['thien_phu', 'thai_am', 'vu_khuc', 'pha_quan', 'tham_lang'],
        structuralFocus: 'Treasury/property retention vs Khong Kho / Lo Kho and T1 §3.47 Giai Than adverse modifier.',
    },
    tat_ach: {
        contractHooks: ['OD_INTERP_01_NO_CERTAIN_MEDICAL_MORTALITY_PREDICTION'],
        policyBoundary: 'NON_DIAGNOSTIC_STRUCTURAL_CONSTITUTION_CLASSIFIER_ONLY_NEVER_MEDICAL_CLAIM',
        differentiatedMajorStars: ['liem_trinh', 'that_sat', 'thien_luong', 'thai_duong', 'thai_am', 'cu_mon'],
        structuralFocus: 'Classical five-element constitutional polarity flags without clinical or mortality prediction.',
    },
});

const UNVARIANTED_SECONDARY_PALACES = Object.freeze(['phu_mau', 'no_boc', 'huynh_de']);

const PRIORITIZED_PALACE_METADATA = deepFreeze({
    menh: {
        palaceId: 'menh',
        applicabilityTier: 'PRIORITIZED_PRIMARY_ANCHOR',
        isDualPalaceOverlay: false,
        structuralRole: 'Primary natal anchor of all 60 Tinh He star-system evaluations; governed by D5-S2 WITHHELD on VCD.',
        contractHooks: ['D5-S2_MENH_VCD_WITHHELD', 'D1_BRIGHTNESS_GATE', 'D3_TU_HOA_GATE', 'SP01_TUAN_TRIET_GATE'],
        sourceBasis: 'Trung Chau 60 Tinh He natal Menh axis + W1/J2 branch-conditioned Phu anchors.',
        policyBoundary: 'PRIVATE_STRUCTURAL_ONLY_NO_RELEASED_PROSE',
    },
    than: {
        palaceId: 'than',
        applicabilityTier: 'PRIORITIZED_DUAL_PALACE_OVERLAY',
        isDualPalaceOverlay: true,
        overlayEligibleCanonicalPalaces: ['menh', 'phuc_duc', 'quan_loc', 'thien_di', 'tai_bach', 'phu_the'],
        structuralRole: 'Post-maturation dual-palace overlay sitting on one of 6 canonical palaces; evaluates host system with overlay context without mutating canonical palace identity.',
        contractHooks: ['EXT01_THAN_ANCHOR_INTEGRATION', 'D5_NOT_ADOPTED'],
        sourceBasis: 'Classical Menh/Than dual-anchor contract (W1/T1/Trung Chau).',
        policyBoundary: 'PRIVATE_STRUCTURAL_ONLY_NO_RELEASED_PROSE',
    },
    quan_loc: {
        palaceId: 'quan_loc',
        applicabilityTier: 'PRIORITIZED_TRIAD_WING',
        isDualPalaceOverlay: false,
        structuralRole: 'Executive/career Tam Hop wing of Menh; directly participates in every 60-system Tam Phuong triad and W1_I:15 Tai/Quan VCD rescue check.',
        contractHooks: ['W1_I_15_TAI_QUAN_RESCUE_WITNESS', 'D3_TU_HOA_GATE'],
        sourceBasis: 'Trung Chau 60 Tinh He Tam Phuong executive wing + W1/J2 Quan Loc structural contrasts.',
        policyBoundary: 'PRIVATE_STRUCTURAL_ONLY_NO_RELEASED_PROSE',
    },
    tai_bach: {
        palaceId: 'tai_bach',
        applicabilityTier: 'PRIORITIZED_TRIAD_WING',
        isDualPalaceOverlay: false,
        structuralRole: 'Treasury/resource Tam Hop wing of Menh; tracks Khong Kho / Lo Kho, Song Loc, Hao/Kiep drain, and T1 §3.47 Giai Than adverse modifier.',
        contractHooks: ['T1_SEC_3_47_GIAI_THAN_ADVERSE_TAI_DIEN', 'W1_I_15_TAI_QUAN_RESCUE_WITNESS', 'D3_TU_HOA_GATE'],
        sourceBasis: 'Trung Chau 60 Tinh He Tam Phuong resource wing + AXIS_03 Thien Phu treasury audit.',
        policyBoundary: 'PRIVATE_STRUCTURAL_ONLY_NO_RELEASED_PROSE',
    },
    phuc_duc: {
        palaceId: 'phuc_duc',
        applicabilityTier: 'PRIORITIZED_SPIRITUAL_MENTAL_AXIS',
        isDualPalaceOverlay: false,
        structuralRole: 'Opposite axis of Tai Bach; core Trung Chau mental-stability and resilience counterbalance to Menh/Tai systems.',
        contractHooks: ['D3_TU_HOA_GATE', 'SP01_TUAN_TRIET_GATE'],
        sourceBasis: 'Trung Chau Star-System Interaction (Tinh He Giao Thiep) Phuc Duc counterbalance.',
        policyBoundary: 'PRIVATE_STRUCTURAL_ONLY_NO_RELEASED_PROSE',
    },
    phu_the: {
        palaceId: 'phu_the',
        applicabilityTier: 'PRIORITIZED_RELATIONAL_AXIS',
        isDualPalaceOverlay: false,
        structuralRole: 'Opposite axis of Quan Loc; highlights singleton Ta/Huu imbalance (W1_E_172), dual-host tension, and peach-blossom modifiers.',
        contractHooks: ['W1_E_172_SINGLETON_TA_HUU_WITNESS', 'D3_TU_HOA_GATE'],
        sourceBasis: 'Trung Chau 60 Tinh He relational-axis structural contrasts + AXIS_11 singleton Luc Cat rule.',
        policyBoundary: 'PRIVATE_STRUCTURAL_ONLY_NO_RELEASED_PROSE',
    },
    thien_di: {
        palaceId: 'thien_di',
        applicabilityTier: 'PRIORITIZED_OPPOSITE_AXIS',
        isDualPalaceOverlay: false,
        structuralRole: 'Direct opposite (Xung Chieu) axis of Menh; carries opposite-star tension, mobility triggers (Thien Ma), and non-mutating VCD opposite donor context.',
        contractHooks: ['D5_NAVIGATION_ONLY_NON_MUTATING', 'D3_TU_HOA_GATE'],
        sourceBasis: 'Trung Chau 60 Tinh He Menh-Thien Di axial polarity + W1/J2 Thien Di anchors.',
        policyBoundary: 'PRIVATE_STRUCTURAL_ONLY_NO_RELEASED_PROSE',
    },
});

function buildPalaceApplicabilityProfiles() {
    const allSystemIds = SIXTY_SYSTEMS_SEMANTIC_CATALOG.systems.map((s) => s.systemId);
    const profiles = {};

    // 1. Prioritized palaces (6 canonical + 1 'than' dual-palace overlay)
    for (const pid of PRIORITIZED_PALACES) {
        const meta = PRIORITIZED_PALACE_METADATA[pid];
        profiles[pid] = {
            ...meta,
            isPrioritized: true,
            isCanonical12Palace: pid !== 'than',
            applicableSystemCount: allSystemIds.length,
            applicableSystemIds: [...allSystemIds],
            unvariantedSystemCount: 0,
            unvariantedSystemIds: [],
            nonMultiplicationNote: pid === 'than'
                ? 'Dual-palace overlay tracked separately from the 12 canonical palaces; never double-counted into 60x12.'
                : 'Prioritized palace with explicit Trung Chau 60 Tinh He axial structural differentiation.',
        };
    }

    // 2. Contract-bounded secondary palaces (strictly star-filtered subset, never blind all-60!)
    for (const [pid, filterCfg] of Object.entries(SECONDARY_CONTRACT_STAR_FILTERS)) {
        const starFilterSet = new Set(filterCfg.differentiatedMajorStars);
        const applicableIds = [];
        const unvariantedIds = [];
        for (const sys of SIXTY_SYSTEMS_SEMANTIC_CATALOG.systems) {
            if (sys.definingStars.some((sid) => starFilterSet.has(sid))) {
                applicableIds.push(sys.systemId);
            } else {
                unvariantedIds.push(sys.systemId);
            }
        }
        profiles[pid] = {
            palaceId: pid,
            applicabilityTier: 'SECONDARY_CONTRACT_BOUNDED_SUBSET',
            isPrioritized: false,
            isCanonical12Palace: true,
            isDualPalaceOverlay: false,
            structuralRole: filterCfg.structuralFocus,
            contractHooks: [...filterCfg.contractHooks],
            sourceBasis: `Source-filtered subset matching defining stars [${filterCfg.differentiatedMajorStars.join(', ')}].`,
            policyBoundary: filterCfg.policyBoundary,
            differentiatedMajorStars: [...filterCfg.differentiatedMajorStars],
            applicableSystemCount: applicableIds.length,
            applicableSystemIds: applicableIds,
            unvariantedSystemCount: unvariantedIds.length,
            unvariantedSystemIds: unvariantedIds,
            nonMultiplicationNote: `Only ${applicableIds.length}/60 systems have source/contract-bounded structural differentiation in ${pid}; remaining ${unvariantedIds.length}/60 remain UNVARIANTED_NO_SOURCE_SUPPORT.`,
        };
    }

    // 3. Unvarianted secondary palaces (0 palace-specific 60-system variants; structural geometry only)
    for (const pid of UNVARIANTED_SECONDARY_PALACES) {
        profiles[pid] = {
            palaceId: pid,
            applicabilityTier: 'STRUCTURAL_GEOMETRY_ONLY_UNVARIANTED',
            isPrioritized: false,
            isCanonical12Palace: true,
            isDualPalaceOverlay: false,
            structuralRole: 'Structural 60-system geometry identification only; no palace-specific 60-system semantic variant is sourced.',
            contractHooks: ['D5-S3_OTHER_PALACES_WITHHELD'],
            sourceBasis: 'No primary 60-system palace-specific variant sourced; retained as structural geometry only.',
            policyBoundary: 'NO_BLIND_60X12_MULTIPLICATION',
            applicableSystemCount: 0,
            applicableSystemIds: [],
            unvariantedSystemCount: allSystemIds.length,
            unvariantedSystemIds: [...allSystemIds],
            nonMultiplicationNote: `0/60 palace-specific variants in ${pid} — explicitly refusing blind 60x12=720 multiplication.`,
        };
    }

    return deepFreeze(profiles);
}

export const PALACE_APPLICABILITY_PROFILES = buildPalaceApplicabilityProfiles();

const VALID_APPLICABILITY_PALACE_IDS = new Set([...PALACE_FUNCTION_ORDER, 'than']);

/**
 * Evaluates source-bounded palace applicability of the Trung Châu 60 Tinh Hệ semantic engine on a chart palace.
 * Never fabricates palace-specific variants for unsourced (systemId, palaceId) pairs.
 */
export function evaluatePalaceSpecificTinhHeApplicability(chart, palaceId, options = undefined) {
    if (typeof palaceId !== 'string' || !VALID_APPLICABILITY_PALACE_IDS.has(palaceId)) {
        return deepFreeze({
            ...PALACE_APPLICABILITY_GOVERNANCE_LOCKS,
            ok: false,
            evaluationStatus: 'NOT_EVALUABLE',
            errorCode: 'UNKNOWN_APPLICABILITY_PALACE_ID',
            palaceId: typeof palaceId === 'string' ? palaceId : null,
        });
    }

    const semanticEval = evaluateSixtySystemSemanticsOnPalace(chart, palaceId, options);
    if (!semanticEval.ok) {
        return deepFreeze({
            ...PALACE_APPLICABILITY_GOVERNANCE_LOCKS,
            ok: false,
            evaluationStatus: semanticEval.evaluationStatus,
            errorCode: semanticEval.errorCode,
            authoritySpoofingRejected: semanticEval.authoritySpoofingRejected === true,
            rejectedOptionKeys: semanticEval.rejectedOptionKeys ?? [],
            palaceId,
        });
    }

    const palaceProfile = PALACE_APPLICABILITY_PROFILES[palaceId];

    if (semanticEval.classificationKind === 'VCD_AXIS') {
        const d5ScopeId = semanticEval.resolvedFunctionPalaceId === 'tu_tuc'
            ? 'D5-S1'
            : semanticEval.resolvedFunctionPalaceId === 'menh'
                ? 'D5-S2'
                : 'D5-S3';
        return deepFreeze({
            ...PALACE_APPLICABILITY_GOVERNANCE_LOCKS,
            ok: true,
            evaluationStatus: 'UNRESOLVED_D5_VCD_HELD',
            palaceId,
            resolvedFunctionPalaceId: semanticEval.resolvedFunctionPalaceId,
            thanOverlay: semanticEval.thanOverlay,
            applicabilityTier: palaceProfile.applicabilityTier,
            palaceVariantStatus: 'VCD_HELD_BY_D5_CONTRACT',
            d5ScopeId,
            classificationKind: 'VCD_AXIS',
            systemId: null,
            vcdSystemId: semanticEval.vcdSystemId,
            contractHooks: palaceProfile.contractHooks,
            policyBoundary: palaceProfile.policyBoundary,
            semanticEvaluation: semanticEval,
        });
    }

    const hasPalaceVariant = palaceProfile.applicableSystemIds.includes(semanticEval.systemId);
    const palaceVariantStatus = hasPalaceVariant
        ? (palaceProfile.isPrioritized ? 'PRIORITIZED_PALACE_VARIANT_STRUCTURED_PRIVATE' : 'SECONDARY_CONTRACT_BOUNDED_VARIANT_PRIVATE')
        : 'UNVARIANTED_NO_SOURCE_SUPPORT';

    // Check palace-specific secondary structural flags (e.g. T1 §3.47 Giai Than in tai_bach/dien_trach)
    const palaceSpecificNotes = [];
    if (palaceId === 'tai_bach' || palaceId === 'dien_trach') {
        const targetBranchPalace = chart?.palaces?.find((p) => p?.branchId === semanticEval.branchId);
        const hasGiaiThan = Boolean(
            Array.isArray(targetBranchPalace?.stars)
            && targetBranchPalace.stars.some((s) => s?.starId === 'giai_than')
        );
        if (hasGiaiThan) {
            palaceSpecificNotes.push('T1_SEC_3_47_GIAI_THAN_ADVERSE_FLAG_IN_TAI_OR_DIEN');
        }
    }
    if (palaceId === 'than') {
        palaceSpecificNotes.push(`THAN_DUAL_OVERLAY_ON_${semanticEval.resolvedFunctionPalaceId.toUpperCase()}`);
    }
    if (!hasPalaceVariant) {
        palaceSpecificNotes.push('GEOMETRY_ONLY_NO_PALACE_VARIANT_SOURCED');
    }

    return deepFreeze({
        ...PALACE_APPLICABILITY_GOVERNANCE_LOCKS,
        ok: true,
        evaluationStatus: hasPalaceVariant ? 'APPLICABLE_VARIANT_PRIVATE_WITHHELD' : 'GEOMETRY_ONLY_UNVARIANTED_PRIVATE',
        palaceId,
        resolvedFunctionPalaceId: semanticEval.resolvedFunctionPalaceId,
        thanOverlay: semanticEval.thanOverlay,
        applicabilityTier: palaceProfile.applicabilityTier,
        palaceVariantStatus,
        hasPalaceSpecificVariant: hasPalaceVariant,
        classificationKind: 'STAR_SYSTEM',
        systemId: semanticEval.systemId,
        shortSystemCode: semanticEval.shortSystemCode,
        contractHooks: palaceProfile.contractHooks,
        policyBoundary: palaceProfile.policyBoundary,
        palaceSpecificNotes,
        semanticEvaluation: semanticEval,
    });
}

/**
 * Summarizes the 5 strictly separated coverage metrics across the Trung Châu 60 Tinh Hệ matrix.
 * Explicitly verifies that blind 60 x 12 = 720 multiplication is NEVER performed.
 */
export function summarizeTinhHeCoverageMatrix() {
    const canonicalPalaceRows = PALACE_FUNCTION_ORDER.map((pid) => {
        const p = PALACE_APPLICABILITY_PROFILES[pid];
        return {
            palaceId: pid,
            applicabilityTier: p.applicabilityTier,
            isPrioritized: p.isPrioritized,
            applicableSystemCount: p.applicableSystemCount,
            unvariantedSystemCount: p.unvariantedSystemCount,
        };
    });

    const prioritizedCanonicalVariantCount = PRIORITIZED_CANONICAL_SIX.reduce(
        (sum, pid) => sum + PALACE_APPLICABILITY_PROFILES[pid].applicableSystemCount,
        0,
    );
    const secondaryContractBoundedVariantCount = Object.keys(SECONDARY_CONTRACT_STAR_FILTERS).reduce(
        (sum, pid) => sum + PALACE_APPLICABILITY_PROFILES[pid].applicableSystemCount,
        0,
    );
    const unvariantedSecondaryPalaceVariantCount = UNVARIANTED_SECONDARY_PALACES.reduce(
        (sum, pid) => sum + PALACE_APPLICABILITY_PROFILES[pid].applicableSystemCount,
        0,
    );
    const totalCanonical12PalaceVariants =
        prioritizedCanonicalVariantCount
        + secondaryContractBoundedVariantCount
        + unvariantedSecondaryPalaceVariantCount;
    const totalCanonical12Unvarianted = (60 * 12) - totalCanonical12PalaceVariants;
    const thanOverlayVariantCount = PALACE_APPLICABILITY_PROFILES.than.applicableSystemCount;

    const blind60x12MultiplicationPrevented =
        totalCanonical12PalaceVariants < 720
        && unvariantedSecondaryPalaceVariantCount === 0
        && secondaryContractBoundedVariantCount < (60 * Object.keys(SECONDARY_CONTRACT_STAR_FILTERS).length);

    return deepFreeze({
        ...PALACE_APPLICABILITY_GOVERNANCE_LOCKS,
        schema: 'b3.private.trung-chau-60-coverage-summary/1',
        prioritizedPalaces: [...PRIORITIZED_PALACES],
        blind60x12MultiplicationPrevented,
        fiveSeparateMetrics: {
            structuralSystemCoverage: {
                populatedSystemsCovered: SIXTY_SYSTEMS_SEMANTIC_CATALOG.systemCount,
                populatedSystemsDenominator: 60,
                vcdAxesCovered: SIXTY_SYSTEMS_SEMANTIC_CATALOG.vcdAxisCount,
                vcdAxesDenominator: 12,
                bijectiveCellsCovered: SIXTY_SYSTEMS_SEMANTIC_CATALOG.total12x12Cells,
                bijectiveCellsDenominator: 144,
                status: 'STRUCTURAL_COMPLETE',
            },
            structuredSemanticCoverage: {
                covered: SIXTY_SYSTEMS_SEMANTIC_CATALOG.systemCount,
                denominator: 60,
                vcdAxisHooksCovered: SIXTY_SYSTEMS_SEMANTIC_CATALOG.vcdAxisCount,
                privateOnly: true,
                antiConcatenationVerified: SIXTY_SYSTEMS_SEMANTIC_CATALOG.systems.every((s) => s.relationalAxis.antiConcatenationVerified),
                status: 'INTERPRETATION_STRUCTURED_PRIVATE',
            },
            palaceSpecificVariantCoverage: {
                prioritizedCanonicalPalacesCount: PRIORITIZED_CANONICAL_SIX.length,
                prioritizedCanonicalVariants: prioritizedCanonicalVariantCount,
                thanDualOverlayVariants: thanOverlayVariantCount,
                secondaryContractBoundedPalaces: Object.keys(SECONDARY_CONTRACT_STAR_FILTERS).sort(compareStrings),
                secondaryContractBoundedVariants: secondaryContractBoundedVariantCount,
                unvariantedSecondaryPalaces: [...UNVARIANTED_SECONDARY_PALACES],
                unvariantedSecondaryVariants: unvariantedSecondaryPalaceVariantCount,
                totalCanonical12PalaceVariants,
                totalCanonical12Unvarianted,
                naiveCartesianDenominator: 720,
                blind60x12MultiplicationPrevented,
            },
            releaseReadyCoverage: {
                covered: 0,
                denominator: 60,
                blockingGates: [
                    'DR-T20_PRIMARY_PRINT_COLLATION',
                    'TSV-02_SCHOOL_VARIANT_VERIFICATION',
                    'EDITORIAL_REVIEW_B3_RELEASE_POLICY_3',
                    'OWNER_DOMAIN_CONTRACTS_D1_D3_D5_SP01',
                ],
            },
            publiclyServedCoverage: {
                covered: 0,
                denominator: 60,
                publicExposure: false,
                httpRoutes: false,
            },
        },
        perCanonicalPalaceBreakdown: canonicalPalaceRows,
        thanOverlayProfile: {
            palaceId: 'than',
            applicabilityTier: PALACE_APPLICABILITY_PROFILES.than.applicabilityTier,
            isDualPalaceOverlay: true,
            applicableSystemCount: thanOverlayVariantCount,
        },
    });
}
