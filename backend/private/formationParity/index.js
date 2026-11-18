// Private, inert Formation Conflicts, Cross-School Parity, Perturbation Witness, and Histogram Verifier barrel.
// Zero public HTTP exposure; nine catalogV2 conflict groups remain undecided; zero unsupported catalog promotion.

export {
    CONFLICT_CLASSIFICATIONS,
    EXPECTED_NINE_CONFLICT_GROUPS,
    V3_EXT_ONLY_LEAF_OPS,
    auditNineCatalogV2Conflicts,
    detectUnreachableFormationPredicates,
    verifyCatalogPromotionGate,
} from './conflictGroupVerifier.js';

export {
    COMPARATIVE_LIMITS,
    COMPARATIVE_SCHEMA_VERSION,
    DENIED_SPOOF_FLAGS,
    FORBIDDEN_OUTPUT_TOKENS,
    GOVERNANCE_LOCKS as COMPARATIVE_GOVERNANCE_LOCKS,
    assertNoForbiddenKeys,
    collectSpoofedAuthorityFlags,
    compareStrings,
    deepFreeze,
    finalizeOutput,
    findForbiddenKeyViolations,
    hashCanonical,
    isPlainRecord,
    lfSha256,
    ownData,
    safeSnapshot,
    sortedUnique,
    splitKeyTokens,
    withinBytes,
} from './comparativeBounds.js';

export {
    COMPARATOR_PROFILE_IDS,
    CORE_SCHOOL_PROFILE_IDS,
    ISOLATION_TAG,
    PINNED_SPEC_ARTIFACTS,
    SCHOOL_PROFILES,
    SCHOOL_PROFILE_IDS,
    SUPPORTING_PLACEMENT_PROFILES,
    listSchoolProfiles,
    loadComparativeSpecs,
} from './comparativeProfiles.js';

export {
    compareBrightnessBySchool,
    compareFormationsBySchool,
    compareSupportingPlacementsBySchool,
    compareTemporalRulesBySchool,
    compareTuHoaBySchool,
    compareVcdAndTuanTrietBySchool,
} from './crossSchoolComparators.js';

export {
    CANONICAL_85_HISTOGRAMS_SHA256,
    CANONICAL_CUC_ORDER,
    CANONICAL_MENH_BRANCH_ORDER,
    DENIED_AUTHORITY_OPTION_KEYS,
    EXPECTED_C16_WS3_LOC_TON_SUB_COUNT,
    EXPECTED_C37_WS3_WITH_KHOA_TPTC_COUNT,
    EXPECTED_CHART_WITNESS_TOTAL,
    EXPECTED_CLASSICAL_AST_FIXTURES_TOTAL,
    EXPECTED_CLASSICAL_UNIQUE_CHARTS_TOTAL,
    EXPECTED_CONDITION_REMOVAL_DNA_COUNT,
    EXPECTED_HISTOGRAMS_TOTAL,
    EXPECTED_IMPOSSIBILITY_PROOF_IDS,
    EXPECTED_MINIMAL_PERTURBATION_TOTAL,
    EXPECTED_MP_SYNTHETIC_DEFINITIONS_COUNT,
    EXPECTED_PHA_CACH_BREAKER_EXCL_COUNT,
    EXPECTED_SWEEP_BINDINGS_TOTAL,
    FORBIDDEN_EVALUATIVE_TOKENS,
    SEXAGENARY_TOTAL_STATES,
    SNAPSHOT_LIMITS,
    UNCONSTRAINED_TOTAL_STATES,
    WITNESS_PERTURBATION_HISTOGRAMS_SCHEMA,
    ZERO_COUNT_HISTOGRAM_PROOF_MAP,
    assert30ClassicalAstFixtures,
    assert85HistogramInvariantsAndWitnesses,
    assertAll44MinimalPerturbationPairs,
    verify30ClassicalAstFixtures,
    verify85HistogramInvariantsAndWitnesses,
    verifyAll44MinimalPerturbationPairs,
    verifyAllFormationWitnessesAndHistograms,
} from './witnessPerturbationAndHistograms.js';
