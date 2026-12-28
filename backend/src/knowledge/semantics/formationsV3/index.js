// Private formation V3 surface. No route, no HTTP, no persistence, and nothing here feeds P3/P4/P5 or /api/combinations.
export { FORMATION_STATUSES, M, N, U, kleeneAnd, kleeneOr, kleeneNot, mergeConventionOutcomes, mergeReadings, capBySource } from './status.js';
export { prepareFormationChart, inspectFormationChart } from './chartFacts.js';
export { evaluateFormationTree, ZONES, LEAF_OPS, BRIGHTNESS_LEAF_CONTRACT } from './leaves.js';
export {
    FORMATION_DEFINITIONS_V1, FORMATION_CONVENTIONS_V1, FORMATION_RELATIONS_V1,
    validateFormationDefinition, validateFormationConvention, validateFormationRelation
} from './definitions.js';
export { loadFormationSources, bindEvidence } from './sources.js';
export { evaluateFormation, evaluateFormationBatch } from './evaluate.js';
export {
    FORMATION_DEFINITIONS_CATALOG_V1, FORMATION_CONVENTIONS_CATALOG_V1,
    TRUSTED_FORMATION_DEFINITIONS, TRUSTED_FORMATION_CONVENTIONS, TRUSTED_FORMATION_RELATIONS
} from './catalogV1.js';
export { FORMATION_DEFINITIONS_CATALOG_V2, FORMATION_CONFLICT_VARIANTS_V1, FORMATION_CAPTURES_V1 } from './catalogV2.js';
export { FORMATION_DEFINITIONS_W1_PURE_7, loadW1FormationSources, evaluateW1Formation } from './catalogW1.js';
export {
    FORMATION_CATALOG_W1_EXT_SCHEMA,
    QUARANTINED_SCHOOL_PROFILES_W1_EXT,
    CLASSICAL_SCHOOL_PROFILES_W1_EXT,
    FORMATION_DEFINITIONS_SAFE_GATED_9,
    FORMATION_DEFINITIONS_DISPUTED_24,
    FORMATION_DEFINITIONS_W1_EXT_33,
    FORMATION_DEFINITIONS_PHASE5B_MING_W1,
    FORMATION_DEFINITIONS_MING_W1_ADDITIVE,
    TEMPORAL_D7_ISOLATED_FORMATIONS_9,
    EXCLUDED_DEPRECATED_UNREACHABLE_FORMATIONS_7,
    SHARED_REACHABLE_NATAL_FORMATION_SUMMARY,
    evaluateExtAstTree,
    evaluateW1ExtFormation,
} from './catalogW1Ext.js';
export {
    SHARED_LIFECYCLE_ENGINE_SCHEMA,
    SHARED_CHART_LIFECYCLE_SCHEMA,
    CANONICAL_FORMATION_LIFECYCLE_STATES,
    LIFECYCLE_GOVERNANCE_LOCKS,
    SHARED_DECLARATIVE_PHASE_SPECS,
    ADDITIVE_MING_W1_PHASE_SPECS,
    CONFLICT_VARIANT_B_PHASE_SPECS,
    computeCanonicalLifecycleState,
    evaluateDynamicFormationLifecycle,
    evaluateChartFormationLifecycles,
} from './lifecycleEngine.js';
export {
    FORMATION_LIFECYCLE_METADATA_SCHEMA,
    FORMATION_LIFECYCLE_METADATA_23,
    FORMATION_LIFECYCLE_METADATA_W1_7,
    FORMATION_LIFECYCLE_METADATA_PHASE5C_12,
    FORMATION_LIFECYCLE_METADATA_W12_7,
    FORMATION_LIFECYCLE_SUMMARY_23,
    FORMATION_LIFECYCLE_SUMMARY_W1_7,
    getFormationLifecycleMetadata,
    getFormationLifecycleMetadataByDefinitionId,
    getPhase5cLifecycleMetadata,
    publicFormationLifecycleFor,
} from './formationLifecycleMetadata.js';
export {
    SC05_FOUR_AXIS_LIFECYCLE_ENUMS,
    validateScope006FourAxisLifecycleDto,
} from './scope006FormationReadiness.js';
export { CACH_STATES, cachStateOf, analyzeFormationSet, FORMATION_EXCLUSIONS_V1, FORMATION_EXCLUSIONS_EXT_V2, FORMATION_EXCLUSIONS_VARIANT_B_V1, FORMATION_PRIORITIES_V1 } from './structure.js';
