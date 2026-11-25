// Private, inert Trung Châu 60-Star-System, 6-State Machine, Lục/Vương Comparator, and Virtual VCD barrel.
// Zero public HTTP exposure; natal star occupancy never mutated; Vietnamese Tam Hợp default preserved.

export {
    ORBIT_6_SELF_REFLECTED_SYSTEM_IDS,
    SIXTY_STAR_SYSTEM_IDS,
    SYS_55_UNIQUE_VACUUM_SYSTEM_ID,
    TRUNG_CHAU_60_SCHEMA,
    TRUNG_CHAU_GOVERNANCE_LOCKS,
    TRUNG_CHAU_ORBITS,
    TWELVE_VCD_AXIS_IDS,
    evaluateAll12PalaceStarSystems,
    evaluatePalaceGeometry,
    identifyChartOrbit,
    identifyPalaceStarSystem,
    verifyAll60StarSystemsCatalogAndOrbits,
} from './starSystemsGeometry.js';

export {
    TRUNG_CHAU_BREAKER_IDS,
    TRUNG_CHAU_FORMATION_STATES,
    TRUNG_CHAU_PIPELINE_STEPS,
    TRUNG_CHAU_RESCUE_IDS,
    TRUNG_CHAU_SCHOOL_VARIANTS,
    TRUNG_CHAU_TRANSFORM_IDS,
    compareLucVuongVariantsOnChart,
    evaluateTrungChauFormationState,
    getLucVuongDivergenceCatalog,
} from './formationStatesAndVariants.js';

export {
    SPEC_VECTOR_MODE_MAP,
    VCD_COMPARATOR_LIMITS,
    VCD_VIRTUAL_MODES,
    compareAll12PalacesVcdVirtual,
    evaluateTrungChauVcdVirtualLayer,
} from './vcdVirtualComparator.js';

export {
    WAVE12_FORMATIONS_SCHEMA,
    WAVE12_FORMATION_CATALOG,
    WAVE12_FORMATION_IDS,
    WAVE12_FORMATION_STATES,
    WAVE12_GOVERNANCE_LOCKS,
    WAVE12_SCHOOL_COMPARISON_PROFILES,
    computeWave12LiveCoverageSnapshot,
    evaluateAllWave12Formations,
    evaluateWave12Formation,
    verifyWave12GeometricInvariants,
    verifyWave12SourceAndDefinitionDigests,
} from './wave12FormationsExt.js';

export {
    WAVE16_FORMATIONS_SCHEMA,
    WAVE16_FORMATION_CATALOG,
    WAVE16_FORMATION_IDS,
    WAVE16_FORMATION_STATES,
    WAVE16_GOVERNANCE_LOCKS,
    WAVE16_SCHOOL_COMPARISON_PROFILES,
    WAVE16_TO_CANONICAL_STATE,
    computeWave16LiveCoverageSnapshot,
    evaluateAllWave16Formations,
    evaluateWave16Formation,
    verifyWave16GeometricInvariants,
    verifyWave16SourceAndDefinitionDigests,
} from './wave16FormationsExt.js';

export {
    EXTENDED_FORMATIONS_UNIFIED_SCHEMA,
    EXTENDED_FORMATIONS_GOVERNANCE_LOCKS,
    EXTENDED_FORMATIONS_PARTITION_INVARIANT,
    TRUNG_CHAU_63_DISPOSITION_CATEGORIES,
    TRUNG_CHAU_63_CATALOG_DISPOSITION,
    verifyTrungChau63CatalogDisposition,
    evaluateAllPrivateExtendedFormations,
} from './extendedFormationsUnified.js';

export {
    COMBO21_TEMPORAL_PROTOTYPE_SCHEMA,
    COMBO21_GOVERNANCE_LOCKS,
    COMBO21_STATES,
    COMBO21_THIN_TUAT_BRANCHES,
    COMBO21_CORE_STAR_IDS,
    COMBO21_MITIGATOR_STAR_IDS,
    evaluateCombo21LinhXuongDaVu,
} from './combo21TemporalPrototype.js';
