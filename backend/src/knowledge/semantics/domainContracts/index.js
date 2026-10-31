// Public (non-simulation) API of the M3 domain-contract runtime. simulation.js is deliberately NOT re-exported.
export {
    CONTRACTS, CONTRACT_IDS, CONTRACT_STATUS, AUTHORITY_MODES, ALL_DECISION_KEYS, DK, DECISION_SPEC, DECISION_INFO, STATEMENT_IDS, D8_REG_IDS, D8_ROUTED, D8_DEFERRED,
    D8_WITHHELD, D8_INSTANTIATIONS, HUA_X_LEXICAL_ALTERNATIVES, HUA_AGREEMENT_ALTERNATIVES, P1_REGISTRY, D1_PROFILE_PIN, BR_CONTEST, D1_DISPUTES,
    D3_PROFILE_PINS, D3_PROFILE_ORDER, adoptionPathFor, decisionKey, contractById, closeDecisions,
} from './contracts.js';
export {
    ADOPTION_SCHEMA, PROPOSAL_SCHEMA, ADOPTION_KEYS, ADOPTION_PROBLEM, TRUSTED_ADOPTION_RECORD_SHA256, adoptionRecordProblems, decisionsForStatements,
    resolveDomainContractAuthority, inspectAuthority, activeDecisions, authorityMode, trustedBaseProblems, pinnedRecordShasInSource, AUTHORITY_SOURCE_PATH, OA1_VERIFIER_INTERFACE,
} from './authority.js';
export { loadDomainContractAuthority, fileReader, repositoryRoot } from './loadAuthority.js';
export { BLOCKER_GROUPS, classifyBlocker, blockerCoverage, unitBlockerCoverage, groupDecision, withheldNamed } from './blockerGroups.js';
export {
    parseNotComputable, notComputableFlags, jointAgreement, agreementOverInputs, evaluateConventionPolicy, negativeConventionPolicy, exclusionConventionPolicy, nodeAt, classifyUnitConventions,
    isRegistryAlternative, activeRegistryIds, PRODUCT_LIMIT,
} from './d8Conventions.js';
export {
    combinedThaiDuongLeaf, dnAgree, contestedCell, evaluateSeatLabel, leadingGrade, createD1Hook, createProfileNotBoundHook, adoptedBindings, d1Disputes,
} from './d1Brightness.js';
export { unassignedCellGuard, profileCells, hoaSlotsUsed, profilePinsProblem, profileSetIdentity, lexicalGuardKinds, hoaGuardPaths, createD3Hook } from './d3TuHoa.js';
export { evaluateScope1, soloGateShape, mainStarInventory } from './d8aScope.js';
export { loadM3Units, M3_PACKETS, M3_UNIT_COUNT } from './m3Units.js';
