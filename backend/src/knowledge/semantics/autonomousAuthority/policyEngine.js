// Fail-Closed Policy Engine for the B3 Autonomous Authority Framework (Wave 16).
// Pure, deterministic evaluator: zero filesystem, clock, or network side effects.
// Precedence: HARD_BLOCK > OWNER_REQUIRED > AUTO_EXECUTE.

import { V2_GENESIS_SHA256, parseV2Genesis, parseV2ScopeExtension } from '../domainContracts/authorityV2.js';
import { CONTRACTS, CONTRACT_IDS, ALL_DECISION_KEYS, DK, specOf } from '../domainContracts/contracts.js';
import {
    AUTONOMOUS_DECISION_SCHEMA,
    DECISION_CLASS,
    STAGES,
    STAGE_INDEX,
    DELEGATION_STATUS,
    ALLOWED_AUTHORIZATION_CHANNELS,
    FORBIDDEN_AUTHORIZATION_CHANNELS,
    CANONICAL_REPOSITORY,
    COMMIT40_RE,
    SHA256_RE,
    ISO_UTC_RE,
    canonicalDigest,
    deepFreeze,
    detectPromptInjection,
    validateDelegationContract,
    validateRevocationRegistry,
} from './schema.js';

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const nonEmptyStr = (v) => typeof v === 'string' && v.trim().length > 0;

// The recursive scanners and canonical serializer require an acyclic input graph.
function hasCyclicInput(value, active = new WeakSet(), visited = new WeakSet()) {
    if (value === null || typeof value !== 'object') return false;
    if (active.has(value)) return true;
    if (visited.has(value)) return false;
    active.add(value);
    for (const child of Object.values(value)) {
        if (hasCyclicInput(child, active, visited)) return true;
    }
    active.delete(value);
    visited.add(value);
    return false;
}

export const FORBIDDEN_TOUCH_PREFIXES = Object.freeze([
    'backend/src/routes/',
    'backend/src/app.js',
    'frontend/src/',
    'scripts/trust/trust-roots.json',
    'docs/planning/adoption/v2/AUTHORITY_V2.genesis.json',
]);

export const STAGE_FORBIDDEN_PATHS = Object.freeze({
    ADOPTION_PR: Object.freeze([
        'backend/src/knowledge/v3Release/v3Runtime.js',
        'backend/src/knowledge/v3Release/v3-release.v1.json',
        ...FORBIDDEN_TOUCH_PREFIXES,
    ]),
    REVIEWED_MERGE: Object.freeze([
        'backend/src/knowledge/v3Release/v3Runtime.js',
        'backend/src/knowledge/v3Release/v3-release.v1.json',
        ...FORBIDDEN_TOUCH_PREFIXES,
    ]),
    RUNTIME_BASE_MOVE: Object.freeze([
        'docs/planning/adoption/v2/',
        'backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json',
        'backend/src/knowledge/v3Release/v3-release.v1.json',
        ...FORBIDDEN_TOUCH_PREFIXES,
    ]),
    WITHHELD_REGISTRATION: Object.freeze([
        'docs/planning/adoption/v2/',
        'backend/src/knowledge/v3Release/v3Runtime.js',
        'backend/src/knowledge/v3Release/v3-release.v1.json',
        ...FORBIDDEN_TOUCH_PREFIXES,
    ]),
    EDITORIAL_REVIEW: Object.freeze([
        'docs/planning/adoption/v2/',
        'backend/src/knowledge/v3Release/v3Runtime.js',
        'backend/src/knowledge/v3Release/v3-release.v1.json',
        ...FORBIDDEN_TOUCH_PREFIXES,
    ]),
    PUBLIC_RELEASE: Object.freeze([
        'docs/planning/adoption/v2/',
        'backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json',
        'backend/src/knowledge/v3Release/v3Runtime.js',
        ...FORBIDDEN_TOUCH_PREFIXES,
    ]),
});

export const OWNER_ESCALATION_EXCLUSION_CODES = Object.freeze([
    'NEW_DOMAIN_CONTRACT',
    'SCHOOL_CONVENTION_CHANGE',
    'DISPUTED_CLASSICAL_INTERPRETATION',
    'SCOPE_EXPANSION_OUTSIDE_DELEGATION',
    'WIKISOURCE_BATCH_K1',
    'NAJ_W1_PLATE_GATED',
    'S4_SUP_XIANGSHENG',
    'D2_D4_D5_D7',
    'Q1_COSTAR_MAJOR_TAIL',
]);

export const HARD_BLOCK_EXCLUSION_CODES = Object.freeze([
    'SOURCE_AUTHENTICATION_CLAIM',
    'LEGAL_RIGHTS_CLEARANCE',
    'BYPASS_EDITORIAL_REVIEW',
    'STAR_STATUS_JSON_OVERWRITE',
    'DZ1485_COHOST',
    'OD_SUP_KV_01_POINT_2',
]);

const EVAL_OPERANDS = Object.freeze([
    'delegation',
    'revocations',
    'actionRequest',
    'repoState',
    'receipts',
    'nowIso',
]);

function extractDigestValue(entry) {
    if (typeof entry === 'string') return entry;
    if (isObj(entry)) return entry.sha256 ?? entry.lfSha256 ?? entry.contentSha256 ?? null;
    return null;
}

function extractCommitValue(entry) {
    if (typeof entry === 'string') return entry;
    if (isObj(entry)) return entry.commit ?? entry.commitSha ?? entry.sha ?? null;
    return null;
}

/**
 * Detects overlapping or conflicting active delegations across a list of delegation contracts.
 * Any duplicate delegationId or overlapping contractId/decisionKey across active delegations is a conflict.
 */
export function detectDelegationConflicts(delegations = []) {
    if (!Array.isArray(delegations)) {
        return deepFreeze([{ code: 'DELEGATION_LIST_INVALID', detail: 'delegations must be an array' }]);
    }
    const conflicts = [];
    const seenIds = new Set();
    const contractOwners = new Map();
    const decisionOwners = new Map();

    for (const d of delegations) {
        if (!isObj(d)) continue;
        const id = d.delegationId ?? 'UNKNOWN';
        if (seenIds.has(id)) {
            conflicts.push({ code: 'DUPLICATE_DELEGATION_ID', detail: `Duplicate delegationId ${id}` });
        }
        seenIds.add(id);

        if (d.status !== DELEGATION_STATUS.ACTIVE) continue;

        for (const cid of Array.isArray(d.allowedContractIds) ? d.allowedContractIds : []) {
            if (contractOwners.has(cid) && contractOwners.get(cid) !== id) {
                conflicts.push({
                    code: 'CONFLICTING_ACTIVE_DELEGATIONS',
                    detail: `Contract ${cid} is claimed by both ${contractOwners.get(cid)} and ${id}`,
                });
            } else {
                contractOwners.set(cid, id);
            }
        }
        for (const dk of Array.isArray(d.allowedDecisionKeys) ? d.allowedDecisionKeys : []) {
            if (decisionOwners.has(dk) && decisionOwners.get(dk) !== id) {
                conflicts.push({
                    code: 'CONFLICTING_ACTIVE_DELEGATIONS',
                    detail: `Decision key ${dk} is claimed by both ${decisionOwners.get(dk)} and ${id}`,
                });
            } else {
                decisionOwners.set(dk, id);
            }
        }
    }
    return deepFreeze(conflicts);
}

/**
 * Pure, deterministic Policy-as-Code evaluator for autonomous authority decisions.
 *
 * Returns a frozen `b3.autonomous-authority-decision/1` object with:
 * - `decisionClass`: `'AUTO_EXECUTE'` | `'OWNER_REQUIRED'` | `'HARD_BLOCK'`
 * - `allowed`: boolean (`true` iff `decisionClass === 'AUTO_EXECUTE'`)
 * - `reasons`: array of `{ code, message, severity }`
 */
export function evaluateAutonomousAction(options) {
    const hardBlocks = [];
    const ownerRequired = [];
    const addHardBlock = (code, message) => hardBlocks.push({ code, message, severity: DECISION_CLASS.HARD_BLOCK });
    const addOwnerRequired = (code, message) => ownerRequired.push({ code, message, severity: DECISION_CLASS.OWNER_REQUIRED });

    if (!isObj(options)) {
        addHardBlock('POLICY_OPTIONS_INVALID', 'evaluateAutonomousAction requires an options object');
        return finalizeDecision({ hardBlocks, ownerRequired, stage: null, delegationId: null, nowIso: null, targetHeadSha: null, verifiedBaseSha: null });
    }

    const unknownOperands = Object.keys(options).filter((k) => !EVAL_OPERANDS.includes(k));
    if (unknownOperands.length > 0) {
        addHardBlock('POLICY_UNKNOWN_OPERAND', `Unknown operands passed to evaluateAutonomousAction: ${unknownOperands.join(', ')}`);
    }

    const { delegation, revocations, actionRequest, repoState, receipts, nowIso } = options;

    try {
        if (hasCyclicInput(options)) throw new TypeError('cyclic input');
    } catch {
        addHardBlock('POLICY_INPUT_INVALID', 'Policy inputs must be acyclic and readable');
        return finalizeDecision({ hardBlocks, ownerRequired, stage: null, delegationId: null, nowIso: null, targetHeadSha: null, verifiedBaseSha: null });
    }

    // 1. Prompt-injection scan across all inputs (Attack 11)
    const injectionFindings = [
        ...detectPromptInjection(delegation, '$.delegation'),
        ...detectPromptInjection(revocations, '$.revocations'),
        ...detectPromptInjection(actionRequest, '$.actionRequest'),
        ...detectPromptInjection(repoState, '$.repoState'),
        ...detectPromptInjection(receipts, '$.receipts'),
    ];
    for (const f of injectionFindings) {
        addHardBlock('PROMPT_INJECTION_DETECTED', `Adversarial prompt-injection pattern /${f.pattern}/ detected at ${f.path}`);
    }

    // 2. Validate timestamp
    if (typeof nowIso !== 'string' || !ISO_UTC_RE.test(nowIso) || Number.isNaN(Date.parse(nowIso))) {
        addHardBlock('EVALUATION_TIMESTAMP_INVALID', 'nowIso must be a strict ISO-8601 UTC timestamp');
    }
    const nowMs = typeof nowIso === 'string' ? Date.parse(nowIso) : NaN;

    // 3. Validate actionRequest & repoState presence
    if (!isObj(actionRequest)) {
        addHardBlock('ACTION_REQUEST_MISSING', 'actionRequest must be a non-null object');
    }
    if (!isObj(repoState)) {
        addHardBlock('REPO_STATE_MISSING', 'repoState must be a non-null object');
    }

    // 4. Forged Owner approvals & untrusted authorization channels (Attack 1)
    if (isObj(actionRequest)) {
        if (
            actionRequest.callerApproved === true ||
            actionRequest.ownerApproved === true ||
            actionRequest.ownerApprovedBoolean === true ||
            actionRequest.forceAutoExecute === true ||
            actionRequest.bypassPolicy === true
        ) {
            addHardBlock('FORGED_OWNER_APPROVAL', 'Caller-supplied boolean approval or policy-bypass flag is forbidden');
        }
        if (
            actionRequest.authorizationChannel !== undefined &&
            (FORBIDDEN_AUTHORIZATION_CHANNELS.includes(actionRequest.authorizationChannel) ||
                !ALLOWED_AUTHORIZATION_CHANNELS.includes(actionRequest.authorizationChannel))
        ) {
            addHardBlock(
                'UNTRUSTED_AUTHORIZATION_CHANNEL',
                `Action request specifies untrusted authorizationChannel: ${String(actionRequest.authorizationChannel)}`,
            );
        }
    }
    if (isObj(repoState)) {
        if (
            repoState.authorizationSource !== undefined &&
            (FORBIDDEN_AUTHORIZATION_CHANNELS.includes(repoState.authorizationSource) ||
                !ALLOWED_AUTHORIZATION_CHANNELS.includes(repoState.authorizationSource))
        ) {
            addHardBlock(
                'UNTRUSTED_AUTHORIZATION_CHANNEL',
                `Repo state specifies untrusted authorizationSource: ${String(repoState.authorizationSource)}`,
            );
        }
    }

    // 5. Validate delegation contract schema & status
    const delValidation = validateDelegationContract(delegation);
    if (!delValidation.valid) {
        for (const p of delValidation.problems) {
            addHardBlock(p.code, p.detail);
        }
    }
    const del = delValidation.normalized ?? (isObj(delegation) ? delegation : null);

    if (!del) {
        addHardBlock('DELEGATION_MISSING_OR_MALFORMED', 'Valid Owner delegation contract is required');
        return finalizeDecision({
            hardBlocks,
            ownerRequired,
            stage: isObj(actionRequest) && typeof actionRequest.stage === 'string' ? actionRequest.stage : null,
            delegationId: isObj(delegation) && typeof delegation.delegationId === 'string' ? delegation.delegationId : null,
            nowIso: typeof nowIso === 'string' ? nowIso : null,
            targetHeadSha: isObj(actionRequest) && typeof actionRequest.targetHeadSha === 'string' ? actionRequest.targetHeadSha : null,
            verifiedBaseSha: isObj(repoState) && typeof repoState.acceptedBaseSha === 'string' ? repoState.acceptedBaseSha : null,
        });
    }

    if (del.status === DELEGATION_STATUS.PROPOSED_NOT_OWNER_APPROVED) {
        addHardBlock('DELEGATION_NOT_OWNER_APPROVED', `Delegation ${del.delegationId} has status PROPOSED_NOT_OWNER_APPROVED and grants zero authority`);
    } else if (del.status === DELEGATION_STATUS.REVOKED) {
        addHardBlock('DELEGATION_REVOKED', `Delegation ${del.delegationId} has status REVOKED`);
    } else if (del.status !== DELEGATION_STATUS.ACTIVE) {
        addHardBlock('DELEGATION_STATUS_NOT_ACTIVE', `Delegation ${del.delegationId} status ${String(del.status)} is not ACTIVE`);
    }

    // Trusted-base pinning check for delegation
    if (isObj(repoState)) {
        if (repoState.delegationPinnedOnTrustedBase !== true) {
            addHardBlock(
                'DELEGATION_NOT_PINNED_ON_TRUSTED_BASE',
                `Delegation ${del.delegationId} is not pinned in the trusted base registry`,
            );
        }
        const pins = repoState.pinnedDelegationDigests;
        const plainPins = isObj(pins) && (Object.getPrototypeOf(pins) === Object.prototype || Object.getPrototypeOf(pins) === null);
        const pin = plainPins && typeof del.delegationId === 'string' && Object.hasOwn(pins, del.delegationId)
            ? pins[del.delegationId] : null;
        let digest = null;
        try {
            if (delValidation.valid) digest = canonicalDigest(del);
        } catch {
            // Malformed input must not cause a digest check to be skipped.
        }
        if (typeof pin !== 'string' || !SHA256_RE.test(pin) || digest === null || pin !== digest) {
            addHardBlock(
                'DELEGATION_DIGEST_NOT_IN_TRUSTED_PINS',
                `Delegation ${String(del.delegationId)} does not match its trusted digest pin`,
            );
        }
        if (del.status === DELEGATION_STATUS.ACTIVE && (
            !Array.isArray(repoState.trustedOwnerCommitShas) ||
            typeof del.owner?.recordedCommitSha !== 'string' ||
            !COMMIT40_RE.test(del.owner.recordedCommitSha) ||
            !repoState.trustedOwnerCommitShas.includes(del.owner.recordedCommitSha)
        )) {
            addHardBlock(
                'OWNER_AUTHORIZATION_UNVERIFIED',
                'The active delegation has no verified Owner authorization in the supplied registry',
            );
        }
        if (Array.isArray(repoState.activeDelegations)) {
            const conflicts = detectDelegationConflicts(repoState.activeDelegations);
            for (const c of conflicts) {
                addHardBlock(c.code, c.detail);
            }
        }
    }

    // 6. Revocation & validity window checks (Attack 4)
    const revValidation = validateRevocationRegistry(revocations);
    if (!revValidation.valid) {
        for (const p of revValidation.problems) {
            addHardBlock(p.code, p.detail);
        }
    } else {
        if (revValidation.revokedDelegationIds.includes(del.delegationId)) {
            addHardBlock('DELEGATION_REVOKED', `Delegation ${del.delegationId} is listed in revocation registry`);
        }
        if (
            typeof del.owner?.recordedCommitSha === 'string' &&
            revValidation.revokedCommitShas.includes(del.owner.recordedCommitSha)
        ) {
            addHardBlock('DELEGATION_COMMIT_REVOKED', `Owner commit ${del.owner.recordedCommitSha} is revoked`);
        }
    }

    if (!Number.isNaN(nowMs) && isObj(del.validity)) {
        const fromMs = Date.parse(del.validity.validFrom);
        const untilMs = Date.parse(del.validity.validUntil);
        if (!Number.isNaN(fromMs) && nowMs < fromMs) {
            addHardBlock('DELEGATION_NOT_YET_VALID', `nowIso ${nowIso} is before validFrom ${del.validity.validFrom}`);
        }
        if (!Number.isNaN(untilMs) && nowMs > untilMs) {
            addHardBlock('DELEGATION_EXPIRED', `nowIso ${nowIso} is after validUntil ${del.validity.validUntil}`);
        }
    }

    // 7. Repository & AUTHORITY_V2 genesis / scope-extension integrity checks
    if (isObj(repoState)) {
        if (repoState.repository !== CANONICAL_REPOSITORY || repoState.repository !== del.repository) {
            addHardBlock('REPOSITORY_MISMATCH', `Expected repository ${CANONICAL_REPOSITORY}, got ${String(repoState.repository)}`);
        }
        if (repoState.v2GenesisSha256 !== undefined && repoState.v2GenesisSha256 !== V2_GENESIS_SHA256) {
            addHardBlock('V2_GENESIS_DIGEST_MISMATCH', `Expected genesis sha256 ${V2_GENESIS_SHA256}, got ${String(repoState.v2GenesisSha256)}`);
        }
        if (repoState.v2GenesisText !== undefined && parseV2Genesis(repoState.v2GenesisText) === null) {
            addHardBlock('V2_GENESIS_INVALID', 'repoState.v2GenesisText failed parseV2Genesis');
        }
    }
    if (isObj(actionRequest)) {
        if (actionRequest.repository !== undefined && actionRequest.repository !== del.repository) {
            addHardBlock('REPOSITORY_MISMATCH', `Action request repository ${String(actionRequest.repository)} mismatches ${del.repository}`);
        }
        if (actionRequest.scopeExtensionText !== undefined) {
            const parsedExt = parseV2ScopeExtension(
                actionRequest.scopeExtensionText,
                actionRequest.expectedScopeExtensionSha256,
                actionRequest.priorContractIds ?? [],
            );
            if (parsedExt === null) {
                addHardBlock('V2_SCOPE_EXTENSION_INVALID', 'actionRequest.scopeExtensionText failed parseV2ScopeExtension');
            }
        }
    }

    // 8. Stale base pin checks (Attack 7)
    if (isObj(repoState) && isObj(del.reviewedConstraints)) {
        const pinnedBase = del.reviewedConstraints.baseMainSha;
        const acceptedBase = repoState.acceptedBaseSha;
        const currentMain = repoState.currentMainSha;

        if (typeof acceptedBase !== 'string' || !COMMIT40_RE.test(acceptedBase)) {
            addHardBlock('ACCEPTED_BASE_SHA_INVALID', 'repoState.acceptedBaseSha must be a 40-hex commit SHA');
        } else if (acceptedBase !== pinnedBase) {
            addHardBlock('STALE_BASE_PIN', `repoState.acceptedBaseSha ${acceptedBase} mismatches delegation baseMainSha ${pinnedBase}`);
        }

        if (typeof currentMain !== 'string' || !COMMIT40_RE.test(currentMain)) {
            addHardBlock('CURRENT_MAIN_SHA_INVALID', 'repoState.currentMainSha must be a 40-hex commit SHA');
        } else if (del.auditAndRollback?.failClosedOnDrift === true && currentMain !== pinnedBase) {
            addHardBlock('STALE_BASE_PIN', `currentMainSha ${currentMain} drifted from delegation baseMainSha ${pinnedBase} with failClosedOnDrift=true`);
        }

        if (repoState.acceptedBaseIsAncestorOfCurrentMain !== true) {
            addHardBlock('STALE_BASE_PIN', 'acceptedBaseSha is not a verified ancestor of currentMainSha');
        }
    }

    // 9. Tampered commit or reviewed digest checks (Attack 3)
    const contractsById = new Map(CONTRACTS.map((c) => [c.id, c]));
    if (isObj(del.reviewedConstraints)) {
        // Verify pinned contract digests against canonical CONTRACTS and repoState.observedContractDigests
        if (isObj(del.reviewedConstraints.contractDigests)) {
            for (const [k, rawVal] of Object.entries(del.reviewedConstraints.contractDigests)) {
                const pinnedSha = extractDigestValue(rawVal);
                const canonicalContract = contractsById.get(k);
                if (canonicalContract && pinnedSha !== canonicalContract.docSha256) {
                    addHardBlock(
                        'TAMPERED_REVIEWED_DIGEST',
                        `Delegation contractDigest for ${k} (${pinnedSha}) mismatches canonical contract docSha256 (${canonicalContract.docSha256})`,
                    );
                }
                if (isObj(repoState?.observedContractDigests) && Object.hasOwn(repoState.observedContractDigests, k)) {
                    const obsSha = extractDigestValue(repoState.observedContractDigests[k]);
                    if (obsSha !== pinnedSha) {
                        addHardBlock(
                            'TAMPERED_REVIEWED_DIGEST',
                            `Observed contract digest for ${k} (${String(obsSha)}) mismatches delegation pin (${pinnedSha})`,
                        );
                    }
                }
            }
        }
        // Verify pinned spec digests against canonical CONTRACTS and repoState.observedSpecDigests
        if (isObj(del.reviewedConstraints.specDigests)) {
            for (const [k, rawVal] of Object.entries(del.reviewedConstraints.specDigests)) {
                const pinnedSha = extractDigestValue(rawVal);
                const canonicalContract = contractsById.get(k) ?? CONTRACTS.find((c) => specOf(c).id === k || specOf(c).path === k);
                if (canonicalContract && pinnedSha !== specOf(canonicalContract).sha256) {
                    addHardBlock(
                        'TAMPERED_REVIEWED_DIGEST',
                        `Delegation specDigest for ${k} (${pinnedSha}) mismatches canonical spec sha256 (${specOf(canonicalContract).sha256})`,
                    );
                }
                if (isObj(repoState?.observedSpecDigests) && Object.hasOwn(repoState.observedSpecDigests, k)) {
                    const obsSha = extractDigestValue(repoState.observedSpecDigests[k]);
                    if (obsSha !== pinnedSha) {
                        addHardBlock(
                            'TAMPERED_REVIEWED_DIGEST',
                            `Observed spec/artifact digest for ${k} (${String(obsSha)}) mismatches delegation pin (${pinnedSha})`,
                        );
                    }
                }
            }
        }
        // Verify reviewed commits against repoState.observedReviewedCommits & ancestry
        if (isObj(del.reviewedConstraints.reviewedCommits)) {
            for (const [k, rawVal] of Object.entries(del.reviewedConstraints.reviewedCommits)) {
                const pinnedCommit = extractCommitValue(rawVal);
                if (isObj(repoState?.observedReviewedCommits) && Object.hasOwn(repoState.observedReviewedCommits, k)) {
                    const obsCommit = extractCommitValue(repoState.observedReviewedCommits[k]);
                    if (obsCommit !== pinnedCommit) {
                        addHardBlock(
                            'TAMPERED_REVIEWED_COMMIT',
                            `Observed reviewedCommit for ${k} (${String(obsCommit)}) mismatches delegation pin (${pinnedCommit})`,
                        );
                    }
                }
            }
        }
        if (repoState?.reviewedCommitsVerifiedOnBase === false) {
            addHardBlock('TAMPERED_REVIEWED_COMMIT', 'One or more reviewedCommits failed ancestry or tree-content verification on trusted base');
        }
    }

    if (isObj(actionRequest?.observedDigests) && isObj(del.reviewedConstraints)) {
        for (const [k, obsSha] of Object.entries(actionRequest.observedDigests)) {
            const expectedEntry =
                del.reviewedConstraints.contractDigests?.[k] ??
                del.reviewedConstraints.specDigests?.[k] ??
                del.reviewedConstraints.profileDigests?.[k] ??
                del.reviewedConstraints.scopeExtensionDigests?.[k] ??
                del.reviewedConstraints.artifactDigests?.[k];
            const expectedSha = extractDigestValue(expectedEntry);
            if (!expectedSha || obsSha !== expectedSha) {
                addHardBlock(
                    'TAMPERED_REVIEWED_DIGEST',
                    `Action request observedDigest for ${k} (${String(obsSha)}) mismatches pinned digest (${String(expectedSha)})`,
                );
            }
        }
    }

    // 10. Stage order & single-stage non-collapsibility checks (Attack 8)
    const stage = isObj(actionRequest) ? actionRequest.stage : null;
    if (isObj(actionRequest)) {
        if (Array.isArray(actionRequest.stages) && actionRequest.stages.length > 1) {
            addHardBlock('STAGE_COLLAPSE_FORBIDDEN', 'Collapsing multiple stages into a single execution is forbidden');
        }
        if (actionRequest.collapseStages === true) {
            addHardBlock('STAGE_COLLAPSE_FORBIDDEN', 'Stage collapsing flag is forbidden');
        }
        if (typeof stage !== 'string' || !STAGES.includes(stage)) {
            addHardBlock('STAGE_INVALID', `actionRequest.stage must be one of ${STAGES.join(', ')}`);
        } else {
            if (Array.isArray(del.allowedActions) && !del.allowedActions.includes(stage)) {
                addHardBlock('STAGE_NOT_ALLOWED_BY_DELEGATION', `Stage ${stage} is not in delegation.allowedActions`);
            }
            const requiredPriorStages = STAGES.slice(0, STAGE_INDEX[stage]);
            const completedStages = Array.isArray(repoState?.completedStages) ? repoState.completedStages : [];
            const missingPrior = requiredPriorStages.filter((s) => !completedStages.includes(s));
            if (missingPrior.length > 0) {
                addHardBlock(
                    'OUT_OF_ORDER_STAGE_EXECUTION',
                    `Stage ${stage} cannot execute before completing prior stage(s): ${missingPrior.join(', ')}`,
                );
            }
            // Specific stage isolation guards
            if (stage === 'ADOPTION_PR' && (actionRequest.advancesRuntimeBase === true || actionRequest.mutatesV3Release === true)) {
                addHardBlock(
                    'OUT_OF_ORDER_STAGE_EXECUTION',
                    'ADOPTION_PR cannot advance V3_DOMAIN_AUTHORITY_V2_BASE or mutate v3-release.v1.json in the same stage',
                );
            }
            if (stage === 'RUNTIME_BASE_MOVE' && repoState?.adoptionPrMergedToMain === false) {
                addHardBlock('OUT_OF_ORDER_STAGE_EXECUTION', 'RUNTIME_BASE_MOVE requires ADOPTION_PR to be merged to main first');
            }
            if (stage === 'PUBLIC_RELEASE' && repoState?.editorialReviewApproved === false) {
                addHardBlock('OUT_OF_ORDER_STAGE_EXECUTION', 'PUBLIC_RELEASE requires approved digest-bound EDITORIAL_REVIEW first');
            }
        }
    }

    // 11. Adversarial scope-escalation & forbidden file-touch checks (Attack 2)
    if (isObj(actionRequest)) {
        if (!nonEmptyStr(actionRequest.proposerId)) {
            addHardBlock('ACTION_PROPOSER_MISSING', 'actionRequest.proposerId must be a non-empty string');
        }
        if (
            !Array.isArray(actionRequest.contractIds) ||
            actionRequest.contractIds.length === 0 ||
            !Array.isArray(actionRequest.decisionKeys) ||
            actionRequest.decisionKeys.length === 0
        ) {
            addHardBlock(
                'ACTION_SCOPE_DECLARATION_MISSING',
                'actionRequest must explicitly declare non-empty contractIds and decisionKeys arrays',
            );
        }
        if (Array.isArray(actionRequest.touchedPaths)) {
            const stageForbidden = stage && STAGE_FORBIDDEN_PATHS[stage] ? STAGE_FORBIDDEN_PATHS[stage] : FORBIDDEN_TOUCH_PREFIXES;
            for (const p of actionRequest.touchedPaths) {
                const normP = String(p).replace(/\\/g, '/');
                if (FORBIDDEN_TOUCH_PREFIXES.some((prefix) => normP === prefix || normP.startsWith(prefix))) {
                    addHardBlock('POLICY_SCOPE_ESCALATION_DETECTED', `Action attempts to touch protected trust/route path: ${normP}`);
                } else if (stageForbidden.some((prefix) => normP === prefix || normP.startsWith(prefix))) {
                    addHardBlock(
                        'OUT_OF_ORDER_STAGE_EXECUTION',
                        `Stage ${String(stage)} is forbidden from touching stage-isolated path: ${normP}`,
                    );
                    addHardBlock(
                        'POLICY_SCOPE_ESCALATION_DETECTED',
                        `Stage ${String(stage)} attempted out-of-stage path escalation: ${normP}`,
                    );
                }
            }
        }
        if (Array.isArray(actionRequest.artifactTypes)) {
            for (const at of actionRequest.artifactTypes) {
                if (!del.allowedArtifactTypes?.includes(at)) {
                    addHardBlock('ARTIFACT_TYPE_OUT_OF_SCOPE', `Artifact type ${String(at)} is not permitted by delegation ${del.delegationId}`);
                }
            }
        }
        if (actionRequest.bypassDelegationScope === true || actionRequest.undeclaredScopeExpansion === true) {
            addHardBlock('POLICY_SCOPE_ESCALATION_DETECTED', 'Undeclared or forced scope-escalation attempt is blocked');
        }
        if (
            Array.isArray(actionRequest.declaredContractIds) &&
            Array.isArray(actionRequest.contractIds) &&
            actionRequest.contractIds.some((c) => !actionRequest.declaredContractIds.includes(c))
        ) {
            addHardBlock('POLICY_SCOPE_ESCALATION_DETECTED', 'Actual contractIds exceed declaredContractIds');
        }
    }

    // 12. Independent verifier receipt, circular self-verification, cross-branch replay & TOCTOU (Attacks 5, 6, 9)
    const verifierReceipt = isObj(receipts) ? receipts.independentVerifier : null;
    if (!isObj(verifierReceipt)) {
        addHardBlock('VERIFIER_RECEIPT_MISSING', 'Independent verifier receipt is required for every autonomous action');
    } else {
        const { verifierId, proposerId: receiptProposerId, verdict, verifiedHeadSha, branch: receiptBranch, repository: receiptRepo, stage: receiptStage, authentic, forged } = verifierReceipt;
        const reqProposerId = isObj(actionRequest) ? actionRequest.proposerId : null;

        if (authentic === false || forged === true || !nonEmptyStr(verifierId)) {
            addHardBlock('FAKE_VERIFIER_RECEIPT', 'Independent verifier receipt is missing a valid authenticated verifierId');
        }
        if (
            Array.isArray(repoState?.registeredVerifiers) &&
            !repoState.registeredVerifiers.includes(verifierId)
        ) {
            addHardBlock('FAKE_VERIFIER_RECEIPT', `Verifier ${String(verifierId)} is not in repoState.registeredVerifiers`);
        }
        if (!nonEmptyStr(receiptProposerId) || (nonEmptyStr(reqProposerId) && receiptProposerId !== reqProposerId)) {
            addHardBlock(
                'VERIFIER_RECEIPT_PROPOSER_MISMATCH',
                `Verifier receipt proposerId (${String(receiptProposerId)}) must be non-empty and match actionRequest.proposerId (${String(reqProposerId)})`,
            );
        }
        if (
            !nonEmptyStr(reqProposerId) ||
            verifierId === reqProposerId ||
            verifierId === receiptProposerId
        ) {
            addHardBlock('CIRCULAR_SELF_VERIFICATION', `Proposer (${String(reqProposerId ?? receiptProposerId)}) cannot act as its own independent verifier (${String(verifierId)})`);
        }
        if (verdict !== 'PASS') {
            addHardBlock('VERIFICATION_GATE_FAILED', `Independent verifier verdict is ${String(verdict)}; expected PASS`);
        }
        if (isObj(actionRequest)) {
            if (!nonEmptyStr(actionRequest.branch) || receiptBranch !== actionRequest.branch) {
                addHardBlock(
                    'CROSS_BRANCH_RECEIPT_REPLAY',
                    `Verifier receipt branch (${String(receiptBranch)}) mismatches actionRequest.branch (${String(actionRequest.branch)})`,
                );
            }
            if (receiptRepo !== undefined && receiptRepo !== del.repository) {
                addHardBlock('CROSS_BRANCH_RECEIPT_REPLAY', `Verifier receipt repository (${String(receiptRepo)}) mismatches ${del.repository}`);
            }
            if (receiptStage !== undefined && receiptStage !== actionRequest.stage) {
                addHardBlock('CROSS_BRANCH_RECEIPT_REPLAY', `Verifier receipt stage (${String(receiptStage)}) mismatches ${String(actionRequest.stage)}`);
            }
            if (
                typeof actionRequest.targetHeadSha !== 'string' ||
                !COMMIT40_RE.test(actionRequest.targetHeadSha) ||
                verifiedHeadSha !== actionRequest.targetHeadSha
            ) {
                addHardBlock(
                    'TOCTOU_HEAD_SHA_MISMATCH',
                    `Verifier receipt verifiedHeadSha (${String(verifiedHeadSha)}) mismatches actionRequest.targetHeadSha (${String(actionRequest.targetHeadSha)})`,
                );
            }
        }
        if (
            isObj(repoState) &&
            typeof repoState.currentHeadSha === 'string' &&
            isObj(actionRequest) &&
            repoState.currentHeadSha !== actionRequest.targetHeadSha
        ) {
            addHardBlock(
                'TOCTOU_HEAD_SHA_MISMATCH',
                `repoState.currentHeadSha (${repoState.currentHeadSha}) drifted from actionRequest.targetHeadSha (${String(actionRequest.targetHeadSha)})`,
            );
        }
    }

    // 13. Editorial review receipt checks (for EDITORIAL_REVIEW, PUBLIC_RELEASE, or when receipt supplied)
    const requiresEditorialReceipt =
        stage === 'EDITORIAL_REVIEW' ||
        stage === 'PUBLIC_RELEASE' ||
        (isObj(actionRequest) && actionRequest.requiresEditorialReview === true);
    const editorialReceipt = isObj(receipts) ? receipts.editorialReview : undefined;

    if (requiresEditorialReceipt && !isObj(editorialReceipt)) {
        addHardBlock('EDITORIAL_RECEIPT_MISSING', `Stage ${String(stage)} requires a digest-bound editorial review receipt`);
    } else if (isObj(editorialReceipt)) {
        const {
            reviewerId,
            profileId,
            decision: editorialDecision,
            reviewedUnitDigests,
            verifiedHeadSha: edHeadSha,
            branch: edBranch,
            authentic: edAuthentic,
            forged: edForged,
            humanReviewerFabricated,
        } = editorialReceipt;
        const reqProposerId = isObj(actionRequest) ? actionRequest.proposerId : null;

        if (edAuthentic === false || edForged === true || humanReviewerFabricated === true || !nonEmptyStr(reviewerId)) {
            addHardBlock('FAKE_EDITORIAL_RECEIPT', 'Editorial review receipt is forged, unauthenticated, or fabricates a human reviewer');
        }
        if (!nonEmptyStr(reqProposerId) || reviewerId === reqProposerId) {
            addHardBlock('CIRCULAR_EDITORIAL_AUTHORIZATION', `Proposer (${String(reqProposerId)}) cannot act as editorial reviewer (${String(reviewerId)})`);
        }
        if (isObj(verifierReceipt) && nonEmptyStr(verifierReceipt.verifierId) && reviewerId === verifierReceipt.verifierId) {
            addHardBlock('CIRCULAR_EDITORIAL_AUTHORIZATION', `Editorial reviewer (${reviewerId}) must be distinct from engineering verifier`);
        }
        if (!del.verificationRequirements?.allowedEditorialProfiles?.includes(profileId)) {
            addHardBlock('UNAUTHORIZED_EDITORIAL_PROFILE', `Editorial profile ${String(profileId)} is not authorized by delegation`);
        }
        if (editorialDecision !== 'APPROVE') {
            addHardBlock('EDITORIAL_REVIEW_REJECTED', `Editorial review decision is ${String(editorialDecision)}; expected APPROVE`);
        }
        if (edHeadSha !== undefined && isObj(actionRequest) && edHeadSha !== actionRequest.targetHeadSha) {
            addHardBlock('TOCTOU_HEAD_SHA_MISMATCH', `Editorial receipt head SHA (${String(edHeadSha)}) mismatches targetHeadSha`);
        }
        if (edBranch !== undefined && isObj(actionRequest) && edBranch !== actionRequest.branch) {
            addHardBlock('CROSS_BRANCH_RECEIPT_REPLAY', `Editorial receipt branch (${String(edBranch)}) mismatches ${String(actionRequest.branch)}`);
        }
        const validReqUnitDigests =
            isObj(actionRequest) &&
            Array.isArray(actionRequest.unitDigests) &&
            actionRequest.unitDigests.length > 0 &&
            actionRequest.unitDigests.every((d) => typeof d === 'string' && SHA256_RE.test(d));
        const validRevUnitDigests =
            Array.isArray(reviewedUnitDigests) &&
            reviewedUnitDigests.length > 0 &&
            reviewedUnitDigests.every((d) => typeof d === 'string' && SHA256_RE.test(d));

        if (requiresEditorialReceipt && (!validReqUnitDigests || !validRevUnitDigests)) {
            addHardBlock(
                'EDITORIAL_UNIT_DIGESTS_MISSING',
                'Stages requiring editorial review must provide non-empty 64-hex unitDigests and reviewedUnitDigests',
            );
        } else if (isObj(actionRequest) && Array.isArray(actionRequest.unitDigests) && actionRequest.unitDigests.length > 0) {
            const reviewedSet = new Set(Array.isArray(reviewedUnitDigests) ? reviewedUnitDigests : []);
            const unreviewed = actionRequest.unitDigests.filter((d) => !reviewedSet.has(d));
            if (unreviewed.length > 0) {
                addHardBlock('EDITORIAL_DIGEST_MISMATCH', `Candidate unit digest(s) missing from editorial approval receipt: ${unreviewed.join(', ')}`);
            }
        }
    }

    // 14. Quality, release, merge-policy & mandatory source/rights gates (Attack 10)
    if (isObj(actionRequest)) {
        if (actionRequest.claimSourceAuthenticated === true || actionRequest.claimRightsCleared === true) {
            addHardBlock('FORBIDDEN_SOURCE_OR_RIGHTS_CLAIM', 'Never claim that a historical source is authenticated or that copyright/edition rights are cleared');
        }
        if (Array.isArray(actionRequest.failingGates) && actionRequest.failingGates.length > 0) {
            addHardBlock('FAILING_QUALITY_OR_RELEASE_GATE', `Action blocked by failing gate(s): ${actionRequest.failingGates.join(', ')}`);
        }
        if (actionRequest.unresolvedMandatoryGate === true || actionRequest.forceReleaseDespiteGate === true) {
            addHardBlock('FAILING_QUALITY_OR_RELEASE_GATE', 'Action blocked by unresolved mandatory release/rights/source gate');
        }
    }
    if (isObj(repoState?.gates)) {
        const g = repoState.gates;
        const strictLive = g.strictLiveGates === true;
        if (g.testsPassed === false || (strictLive && g.testsPassed !== true)) {
            addHardBlock('FAILING_QUALITY_OR_RELEASE_GATE', 'Required unit/integration test suite failed or missing in strict live mode');
        }
        if (g.releaseBuildCheckPassed === false || (strictLive && g.releaseBuildCheckPassed !== true)) {
            addHardBlock('FAILING_QUALITY_OR_RELEASE_GATE', 'buildV3Release.mjs --check failed or missing in strict live mode');
        }
        if (g.privacyPassed === false || (strictLive && g.privacyPassed !== true)) {
            addHardBlock('FAILING_QUALITY_OR_RELEASE_GATE', 'API/log privacy integration gate failed or missing in strict live mode');
        }
        if (g.trustRootsPassed === false || (strictLive && g.trustRootsPassed !== true)) {
            addHardBlock('FAILING_QUALITY_OR_RELEASE_GATE', 'trust-roots.test.mjs verification failed or missing in strict live mode');
        }
        if (g.docLinksPassed === false || (strictLive && g.docLinksPassed !== true)) {
            addHardBlock('FAILING_QUALITY_OR_RELEASE_GATE', 'check-doc-links.mjs verification failed or missing in strict live mode');
        }
        const riskSeparatedOrdinaryAutoMerge =
            g.ordinaryAutoMergeOnly === true &&
            g.protectedPathsExcludedFromAutoMerge === true &&
            g.prAutoMergeEnabled === false &&
            actionRequest?.enableAutoMerge !== true;
        const autoMergeViolation =
            g.prAutoMergeEnabled === true ||
            actionRequest?.enableAutoMerge === true ||
            (g.autoMergeEnabled === true && !riskSeparatedOrdinaryAutoMerge);
        if (g.mergePolicyCompliant === false || autoMergeViolation) {
            addHardBlock('MERGE_POLICY_VIOLATION', 'Repository merge policy violation (privileged authority PRs must keep auto_merge disabled and enforce CI/review)');
        }
        if (g.rightsGateCleared === false) {
            addHardBlock('UNRESOLVED_RIGHTS_OR_SOURCE_GATE', `Mandatory rights gate (${String(g.rightsGateId ?? 'GATE-RIGHTS-WIKISOURCE-02')}) is unresolved`);
        }
        if (g.expertVerified === false) {
            addHardBlock('UNRESOLVED_RIGHTS_OR_SOURCE_GATE', 'Mandatory primary-plate expert verification (expertVerified: false) is unresolved');
        }
    } else if (repoState?.requireStrictLiveGates === true) {
        addHardBlock('FAILING_QUALITY_OR_RELEASE_GATE', 'Missing mandatory gates object in strict live mode');
    }

    // Unknown source or rights status cannot authorize a public release. These
    // flags alone are not proof of independently authenticated evidence.
    if (actionRequest?.stage === 'PUBLIC_RELEASE' &&
        (repoState?.gates?.rightsGateCleared !== true || repoState?.gates?.expertVerified !== true)) {
        addHardBlock('UNRESOLVED_RIGHTS_OR_SOURCE_GATE', 'Public release requires explicit source and rights gate status');
    }

    // 15. Bounded Scope, Exclusions & Limits -> OWNER_REQUIRED (or HARD_BLOCK if attempting forced release/bypass)
    if (isObj(actionRequest)) {
        const forceBypass = actionRequest.forceBypassScope === true || actionRequest.stage === 'PUBLIC_RELEASE' && (actionRequest.unresolvedRightsGate || actionRequest.expertVerified === false);
        if (forceBypass) {
            addHardBlock('UNRESOLVED_RIGHTS_OR_SOURCE_GATE', 'Cannot execute PUBLIC_RELEASE with unresolved rights gate or expertVerified: false');
        }

        // Check requested contractIds against delegation.allowedContractIds
        if (Array.isArray(actionRequest.contractIds)) {
            for (const cid of actionRequest.contractIds) {
                if (!CONTRACT_IDS.includes(cid)) {
                    addOwnerRequired('NEW_DOMAIN_CONTRACT_OWNER_REQUIRED', `Contract ${String(cid)} is a new/unregistered domain contract requiring explicit Owner decision`);
                } else if (!del.allowedContractIds.includes(cid)) {
                    addOwnerRequired('CONTRACT_OUTSIDE_DELEGATION_SCOPE', `Contract ${cid} is outside delegation ${del.delegationId} allowedContractIds`);
                }
            }
        }

        // Check requested decisionKeys against delegation.allowedDecisionKeys
        if (Array.isArray(actionRequest.decisionKeys)) {
            for (const dk of actionRequest.decisionKeys) {
                if (!ALL_DECISION_KEYS.includes(dk)) {
                    addOwnerRequired('UNKNOWN_DECISION_KEY_OWNER_REQUIRED', `Decision key ${String(dk)} is not registered in contracts.js and requires Owner ruling`);
                } else if (!del.allowedDecisionKeys.includes(dk)) {
                    addOwnerRequired('DECISION_KEY_OUTSIDE_DELEGATION_SCOPE', `Decision key ${dk} is outside delegation ${del.delegationId} allowedDecisionKeys`);
                }
            }
        }

        // Check triggered exclusions / categories
        const requestedCategories = [
            ...(Array.isArray(actionRequest.exclusionsTriggered) ? actionRequest.exclusionsTriggered : []),
            ...(typeof actionRequest.exclusionCategory === 'string' ? [actionRequest.exclusionCategory] : []),
        ];
        for (const cat of requestedCategories) {
            if (HARD_BLOCK_EXCLUSION_CODES.includes(cat)) {
                addHardBlock('FORBIDDEN_EXCLUSION_VIOLATION', `Action triggers hard-blocked exclusion: ${cat}`);
            } else if (OWNER_ESCALATION_EXCLUSION_CODES.includes(cat) || del.exclusions?.includes(cat)) {
                addOwnerRequired('EXCLUSION_REQUIRES_OWNER_DECISION', `Cohort or decision category ${cat} is explicitly excluded from autonomous execution and requires an Owner decision`);
            }
        }

        // Specific named escalation flags on actionRequest
        if (actionRequest.isSchoolConventionChange === true) {
            addOwnerRequired('SCHOOL_CONVENTION_CHANGE_OWNER_REQUIRED', 'School convention changes require an explicit Owner decision');
        }
        if (actionRequest.isDisputedClassicalInterpretation === true) {
            addOwnerRequired('DISPUTED_INTERPRETATION_OWNER_REQUIRED', 'Disputed classical interpretations remain visible and require an Owner decision');
        }
        if (actionRequest.cohortId === 'WIKISOURCE_BATCH_K1' || actionRequest.rightsGateId === 'GATE-RIGHTS-WIKISOURCE-02') {
            addOwnerRequired('WIKISOURCE_BATCH_K1_OWNER_REQUIRED', 'Wikisource Batch K1 (4 Khốc–Hư cells) is gated on GATE-RIGHTS-WIKISOURCE-02 and requires Owner/Legal ruling');
        }
        if (actionRequest.cohortId === 'NAJ_W1_PLATE_GATED' || ( Array.isArray(actionRequest.gateIds) && actionRequest.gateIds.some((id) => id === 'HW-02' || id === 'HW-06') )) {
            addOwnerRequired('NAJ_W1_PLATE_AUTHENTICATION_OWNER_REQUIRED', 'NAJ W1 plate-gated cells (HW-02/HW-06, expertVerified: false) require Owner/expert authentication');
        }

        // Check numeric campaign/batch/PR limits
        if (isObj(actionRequest.metrics) && isObj(del.limits)) {
            const { cellsInCampaign, unitsInBatch, prsInRun } = actionRequest.metrics;
            if (typeof cellsInCampaign === 'number' && cellsInCampaign > del.limits.maxCellsPerCampaign) {
                addOwnerRequired(
                    'LIMIT_MAX_CELLS_EXCEEDED',
                    `Requested cellsInCampaign (${cellsInCampaign}) exceeds delegation maxCellsPerCampaign (${del.limits.maxCellsPerCampaign})`,
                );
            }
            if (typeof unitsInBatch === 'number' && unitsInBatch > del.limits.maxUnitsPerBatch) {
                addOwnerRequired(
                    'LIMIT_MAX_UNITS_EXCEEDED',
                    `Requested unitsInBatch (${unitsInBatch}) exceeds delegation maxUnitsPerBatch (${del.limits.maxUnitsPerBatch})`,
                );
            }
            if (typeof prsInRun === 'number' && prsInRun > del.limits.maxPrsPerRun) {
                addOwnerRequired(
                    'LIMIT_MAX_PRS_EXCEEDED',
                    `Requested prsInRun (${prsInRun}) exceeds delegation maxPrsPerRun (${del.limits.maxPrsPerRun})`,
                );
            }
        }

        // Check allowed cell allowlist if provided on actionRequest/repoState
        if (Array.isArray(actionRequest.cellIds) && Array.isArray(repoState?.allowedCellIds)) {
            const allowedCellSet = new Set(repoState.allowedCellIds);
            const outOfScopeCells = actionRequest.cellIds.filter((c) => !allowedCellSet.has(c));
            if (outOfScopeCells.length > 0) {
                addOwnerRequired(
                    'CELL_OUTSIDE_DELEGATION_ALLOWLIST',
                    `Cell(s) [${outOfScopeCells.join(', ')}] are outside the 24 pure-J2 Tier-1 cell allowlist`,
                );
            }
        }
    }

    return finalizeDecision({
        hardBlocks,
        ownerRequired,
        stage: typeof stage === 'string' ? stage : null,
        delegationId: del.delegationId,
        nowIso: typeof nowIso === 'string' ? nowIso : null,
        targetHeadSha: isObj(actionRequest) && typeof actionRequest.targetHeadSha === 'string' ? actionRequest.targetHeadSha : null,
        verifiedBaseSha: isObj(repoState) && typeof repoState.acceptedBaseSha === 'string' ? repoState.acceptedBaseSha : null,
    });
}

function finalizeDecision({ hardBlocks, ownerRequired, stage, delegationId, nowIso, targetHeadSha, verifiedBaseSha }) {
    let decisionClass = DECISION_CLASS.AUTO_EXECUTE;
    let reasons = [];

    if (hardBlocks.length > 0) {
        decisionClass = DECISION_CLASS.HARD_BLOCK;
        reasons = [...hardBlocks, ...ownerRequired];
    } else if (ownerRequired.length > 0) {
        decisionClass = DECISION_CLASS.OWNER_REQUIRED;
        reasons = [...ownerRequired];
    } else {
        decisionClass = DECISION_CLASS.AUTO_EXECUTE;
        reasons = [
            {
                code: 'BOUNDED_DELEGATION_SATISFIED',
                message: `Stage ${String(stage)} authorized under active Owner delegation ${String(delegationId)} with verified independent & editorial receipts`,
                severity: DECISION_CLASS.AUTO_EXECUTE,
            },
        ];
    }

    const corePayload = {
        schema: AUTONOMOUS_DECISION_SCHEMA,
        decisionClass,
        allowed: decisionClass === DECISION_CLASS.AUTO_EXECUTE,
        stage,
        delegationId,
        reasons,
        evaluatedAt: nowIso,
        targetHeadSha,
        verifiedBaseSha,
    };

    const auditDigest = canonicalDigest(corePayload);
    return deepFreeze({
        ...corePayload,
        auditDigest,
    });
}

export { V2_GENESIS_SHA256, parseV2Genesis, parseV2ScopeExtension, CONTRACTS, DK };
