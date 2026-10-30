// Private formation V3 surface. No route, no HTTP, no persistence, and nothing here feeds P3/P4/P5 or /api/combinations.
export { FORMATION_STATUSES, M, N, U, kleeneAnd, kleeneOr, kleeneNot, mergeConventionOutcomes, mergeReadings, capBySource } from './status.js';
export { prepareFormationChart, inspectFormationChart } from './chartFacts.js';
export { evaluateFormationTree, ZONES, LEAF_OPS } from './leaves.js';
export {
    FORMATION_DEFINITIONS_V1, FORMATION_CONVENTIONS_V1, FORMATION_RELATIONS_V1,
    validateFormationDefinition, validateFormationConvention, validateFormationRelation
} from './definitions.js';
export { loadFormationSources, bindEvidence } from './sources.js';
export { evaluateFormation, evaluateFormationBatch } from './evaluate.js';
