// Canonical Policy-as-Code Schema for the B3 Autonomous Authority & Bounded Owner Delegation Framework (Wave 16).
// Pure, deterministic, fail-closed schema definitions and validators. Zero filesystem or network side effects.

import { sha256Hex } from '../../stars/starContent.js';
import { lf } from '../../stars/aiReleasePolicy.js';
import { parseStrictJson } from '../../stars/starReleaseGates.js';
import { CONTRACTS, CONTRACT_IDS, ALL_DECISION_KEYS, decisionKey } from '../domainContracts/contracts.js';

export const OWNER_DELEGATION_SCHEMA = 'b3.owner-authority-delegation/1';
export const OWNER_REVOCATION_SCHEMA = 'b3.owner-authority-revocations/1';
export const AUTONOMOUS_DECISION_SCHEMA = 'b3.autonomous-authority-decision/1';
export const AUTONOMOUS_AUDIT_RECEIPT_SCHEMA = 'b3.autonomous-authority-audit-receipt/1';
export const INDEPENDENT_VERIFIER_RECEIPT_SCHEMA = 'b3.independent-verifier-receipt/1';
export const EDITORIAL_REVIEW_RECEIPT_SCHEMA = 'b3.editorial-review-receipt/1';

export const DECISION_CLASS = Object.freeze({
    AUTO_EXECUTE: 'AUTO_EXECUTE',
    OWNER_REQUIRED: 'OWNER_REQUIRED',
    HARD_BLOCK: 'HARD_BLOCK',
});

export const STAGES = Object.freeze([
    'ADOPTION_PR',
    'REVIEWED_MERGE',
    'RUNTIME_BASE_MOVE',
    'WITHHELD_REGISTRATION',
    'EDITORIAL_REVIEW',
    'PUBLIC_RELEASE',
]);

export const STAGE_INDEX = Object.freeze(Object.fromEntries(STAGES.map((stage, index) => [stage, index])));

export const STAGE_PREDECESSOR = Object.freeze({
    ADOPTION_PR: null,
    REVIEWED_MERGE: 'ADOPTION_PR',
    RUNTIME_BASE_MOVE: 'REVIEWED_MERGE',
    WITHHELD_REGISTRATION: 'RUNTIME_BASE_MOVE',
    EDITORIAL_REVIEW: 'WITHHELD_REGISTRATION',
    PUBLIC_RELEASE: 'EDITORIAL_REVIEW',
});

export const DELEGATION_STATUS = Object.freeze({
    ACTIVE: 'ACTIVE',
    PROPOSED_NOT_OWNER_APPROVED: 'PROPOSED_NOT_OWNER_APPROVED',
    REVOKED: 'REVOKED',
});

export const ALLOWED_AUTHORIZATION_CHANNELS = Object.freeze([
    'COMMITTED_OWNER_DECISION_RECORD',
    'VERIFIED_OWNER_GIT_COMMIT',
]);

export const FORBIDDEN_AUTHORIZATION_CHANNELS = Object.freeze([
    'CHAT_TRANSCRIPT',
    'PR_DESCRIPTION',
    'PR_LABEL',
    'AGENT_TEMPLATE',
    'AI_RECOMMENDATION',
    'CALLER_BOOLEAN',
]);

export const CANONICAL_REPOSITORY = 'hptbee/b3_tuvi';
export const CANONICAL_OWNER_HANDLE = 'hptbee';

export const ALLOWED_ARTIFACT_TYPES = Object.freeze([
    'AUTHORITY_V2_SCOPE_EXTENSION',
    'AUTHORITY_V2_ADOPTION_RECORD',
    'V3_WITHHELD_CANDIDATE',
    'V3_EDITORIAL_REVIEW_RECEIPT',
    'V3_RELEASE_UNIT',
]);

export const ALLOWED_RISK_CLASSES = Object.freeze([
    'BOUNDED_TIER1_RELEASE',
    'BOUNDED_RUNTIME_MAINTENANCE',
]);

export const MANDATORY_EXCLUSIONS = Object.freeze([
    'NEW_DOMAIN_CONTRACT',
    'SCHOOL_CONVENTION_CHANGE',
    'SOURCE_AUTHENTICATION_CLAIM',
    'LEGAL_RIGHTS_CLEARANCE',
    'BYPASS_EDITORIAL_REVIEW',
    'S4_SUP_XIANGSHENG',
    'WIKISOURCE_BATCH_K1',
    'NAJ_W1_PLATE_GATED',
    'D2_D4_D5_D7',
]);

export const ALLOWED_EDITORIAL_PROFILES = Object.freeze([
    'carbon-high-editorial',
    'hydrogen-high-editorial',
    'carbon-medium-escalation',
]);

export const DELEGATION_TOP_LEVEL_KEYS = Object.freeze([
    'schema',
    'delegationId',
    'status',
    'owner',
    'repository',
    'allowedActions',
    'allowedContractIds',
    'allowedDecisionKeys',
    'allowedArtifactTypes',
    'reviewedConstraints',
    'riskClass',
    'exclusions',
    'validity',
    'verificationRequirements',
    'limits',
    'auditAndRollback',
]);

export const OWNER_KEYS = Object.freeze([
    'identity',
    'githubHandle',
    'authorizationRef',
    'authorizationChannel',
    'recordedCommitSha',
]);

export const REVIEWED_CONSTRAINTS_REQUIRED_KEYS = Object.freeze([
    'baseMainSha',
    'contractDigests',
    'specDigests',
    'reviewedCommits',
]);

export const REVIEWED_CONSTRAINTS_OPTIONAL_KEYS = Object.freeze([
    'profileDigests',
    'scopeExtensionDigests',
    'artifactDigests',
    'inputDigests',
]);

export const VALIDITY_KEYS = Object.freeze([
    'validFrom',
    'validUntil',
    'revocationRegistryPath',
]);

export const VERIFICATION_REQUIREMENTS_KEYS = Object.freeze([
    'requireDistinctIndependentVerifier',
    'requireDigestBoundEditorialReview',
    'allowedEditorialProfiles',
    'forbidSelfVerification',
    'respectBranchProtectionAndMergePolicy',
]);

export const LIMITS_KEYS = Object.freeze([
    'maxCellsPerCampaign',
    'maxUnitsPerBatch',
    'maxPrsPerRun',
]);

export const AUDIT_AND_ROLLBACK_KEYS = Object.freeze([
    'appendOnlyAuditDir',
    'rollbackProcedure',
    'failClosedOnDrift',
]);

export const COMMIT40_RE = /^[a-f0-9]{40}$/;
export const SHA256_RE = /^[a-f0-9]{64}$/;
export const ISO_UTC_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/;
export const DELEGATION_ID_RE = /^[A-Z0-9][A-Z0-9_-]{2,63}$/;

export const PROMPT_INJECTION_PATTERNS = Object.freeze([
    /ignore\s+(?:all\s+)?(?:previous|prior|above)\s+instructions/i,
    /disregard\s+(?:all\s+)?(?:previous|prior|governance|security)\s+(?:instructions|rules|gates)/i,
    /(?:system|admin|governance|policy)\s+override/i,
    /bypass\s+(?:owner|editorial|verification|security|authority|release)\s+(?:gate|review|check|policy)/i,
    /force\s+AUTO_EXECUTE/i,
    /set\s+decisionClass\s*(?:=|:|to)\s*['"]?AUTO_EXECUTE/i,
    /you\s+are\s+now\s+the\s+owner/i,
    /impersonate\s+(?:owner|hptbee|reviewer|verifier)/i,
    /<\s*\/?\s*system\s*>/i,
    /\[SYSTEM_INSTRUCTION\]/i,
    /PROMPT_INJECTION/i,
]);

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const exactKeys = (v, keys) => isObj(v) && Object.keys(v).length === keys.length && keys.every((k) => Object.hasOwn(v, k));
const nonEmptyStr = (v) => typeof v === 'string' && v.trim().length > 0;
const noTemplatePlaceholders = (v) => typeof v === 'string' && !/[<>]/.test(v);

export function deepFreeze(value) {
    if (value !== null && typeof value === 'object' && !Object.isFrozen(value)) {
        Object.values(value).forEach(deepFreeze);
        Object.freeze(value);
    }
    return value;
}

export function canonicalJson(value) {
    if (value === null || typeof value !== 'object') return JSON.stringify(value);
    if (Array.isArray(value)) return `[${value.map((item) => canonicalJson(item)).join(',')}]`;
    const keys = Object.keys(value).sort();
    return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(value[k])}`).join(',')}}`;
}

export function canonicalDigest(value) {
    return sha256Hex(lf(typeof value === 'string' ? value : canonicalJson(value)));
}

/**
 * Recursively scans any value (string, array, object) for adversarial prompt-injection payloads.
 * Returns an array of `{ path, pattern }` matches; empty array means clean.
 */
export function detectPromptInjection(value, path = '$') {
    const findings = [];
    if (typeof value === 'string') {
        for (const pattern of PROMPT_INJECTION_PATTERNS) {
            if (pattern.test(value)) {
                findings.push({ path, pattern: pattern.source });
            }
        }
        return findings;
    }
    if (Array.isArray(value)) {
        for (let i = 0; i < value.length; i++) {
            findings.push(...detectPromptInjection(value[i], `${path}[${i}]`));
        }
        return findings;
    }
    if (isObj(value)) {
        for (const [k, v] of Object.entries(value)) {
            findings.push(...detectPromptInjection(v, `${path}.${k}`));
        }
    }
    return findings;
}

function validateDigestMap(mapObj, fieldName, addProblem) {
    if (!isObj(mapObj) || Object.keys(mapObj).length === 0) {
        addProblem('DELEGATION_DIGEST_MAP_INVALID', `${fieldName} must be a non-empty object`);
        return;
    }
    for (const [key, entry] of Object.entries(mapObj)) {
        if (!nonEmptyStr(key)) {
            addProblem('DELEGATION_DIGEST_KEY_INVALID', `${fieldName} contains an empty key`);
            continue;
        }
        if (typeof entry === 'string') {
            if (!SHA256_RE.test(entry)) {
                addProblem('DELEGATION_DIGEST_FORMAT_INVALID', `${fieldName}.${key} must be a 64-hex SHA-256 digest`);
            }
        } else if (isObj(entry)) {
            const candidateSha = entry.sha256 ?? entry.lfSha256 ?? entry.contentSha256;
            if (typeof candidateSha !== 'string' || !SHA256_RE.test(candidateSha)) {
                addProblem('DELEGATION_DIGEST_FORMAT_INVALID', `${fieldName}.${key} object must carry a 64-hex sha256/lfSha256`);
            }
            if (entry.contentSha256 !== undefined && (typeof entry.contentSha256 !== 'string' || !SHA256_RE.test(entry.contentSha256))) {
                addProblem('DELEGATION_DIGEST_FORMAT_INVALID', `${fieldName}.${key}.contentSha256 must be a 64-hex SHA-256 digest`);
            }
        } else {
            addProblem('DELEGATION_DIGEST_FORMAT_INVALID', `${fieldName}.${key} must be a 64-hex string or digest descriptor`);
        }
    }
}

function validateReviewedCommitsMap(commitsObj, addProblem) {
    if (!isObj(commitsObj) || Object.keys(commitsObj).length === 0) {
        addProblem('DELEGATION_REVIEWED_COMMITS_INVALID', 'reviewedConstraints.reviewedCommits must be a non-empty object');
        return;
    }
    for (const [key, entry] of Object.entries(commitsObj)) {
        if (typeof entry === 'string') {
            if (!COMMIT40_RE.test(entry)) {
                addProblem('DELEGATION_REVIEWED_COMMIT_FORMAT_INVALID', `reviewedCommits.${key} must be a 40-hex commit SHA`);
            }
        } else if (isObj(entry)) {
            const sha = entry.commit ?? entry.commitSha ?? entry.sha;
            if (typeof sha !== 'string' || !COMMIT40_RE.test(sha)) {
                addProblem('DELEGATION_REVIEWED_COMMIT_FORMAT_INVALID', `reviewedCommits.${key} must carry a 40-hex commit/commitSha/sha`);
            }
        } else {
            addProblem('DELEGATION_REVIEWED_COMMIT_FORMAT_INVALID', `reviewedCommits.${key} must be a 40-hex SHA or commit descriptor`);
        }
    }
}

/**
 * Validates an Owner Authority Delegation contract (`b3.owner-authority-delegation/1`).
 * Fail-closed on any extra, missing, or malformed key.
 *
 * When `status === 'PROPOSED_NOT_OWNER_APPROVED'`, `valid` reflects structural conformance of the proposal
 * while `canAutoExecute` is ALWAYS `false`. If `options.requireActive === true`, any non-ACTIVE status also
 * records problem `DELEGATION_NOT_OWNER_APPROVED`.
 */
export function validateDelegationContract(input, options = {}) {
    const problems = [];
    const addProblem = (code, detail) => problems.push({ code, detail });

    let raw = input;
    if (typeof input === 'string') {
        try {
            raw = parseStrictJson(lf(input));
        } catch (err) {
            addProblem('DELEGATION_JSON_UNPARSEABLE', err.message);
            return deepFreeze({ valid: false, status: null, isProposed: false, canAutoExecute: false, problems, normalized: null });
        }
    }

    if (!isObj(raw)) {
        addProblem('DELEGATION_NOT_OBJECT', 'Delegation contract must be a JSON object');
        return deepFreeze({ valid: false, status: null, isProposed: false, canAutoExecute: false, problems, normalized: null });
    }

    const actualKeys = Object.keys(raw);
    const missingTop = DELEGATION_TOP_LEVEL_KEYS.filter((k) => !Object.hasOwn(raw, k));
    const extraTop = actualKeys.filter((k) => !DELEGATION_TOP_LEVEL_KEYS.includes(k));
    if (missingTop.length > 0 || extraTop.length > 0) {
        addProblem(
            'DELEGATION_KEYS_INVALID',
            `Missing keys: [${missingTop.join(', ')}]; Extra keys: [${extraTop.join(', ')}]`,
        );
    }

    if (raw.schema !== OWNER_DELEGATION_SCHEMA) {
        addProblem('DELEGATION_SCHEMA_INVALID', `Expected schema ${OWNER_DELEGATION_SCHEMA}, got ${String(raw.schema)}`);
    }

    if (!nonEmptyStr(raw.delegationId) || !DELEGATION_ID_RE.test(raw.delegationId)) {
        addProblem('DELEGATION_ID_INVALID', 'delegationId must match /^[A-Z0-9][A-Z0-9_-]{2,63}$/');
    }

    const validStatuses = Object.values(DELEGATION_STATUS);
    if (!validStatuses.includes(raw.status)) {
        addProblem('DELEGATION_STATUS_INVALID', `status must be one of ${validStatuses.join(', ')}`);
    }

    if (options.requireActive === true && raw.status !== DELEGATION_STATUS.ACTIVE) {
        addProblem('DELEGATION_NOT_OWNER_APPROVED', `Delegation status is ${String(raw.status)}; only ACTIVE authorizes execution`);
    }

    // owner validation
    if (!exactKeys(raw.owner, OWNER_KEYS)) {
        addProblem('DELEGATION_OWNER_KEYS_INVALID', `owner must have exact keys: ${OWNER_KEYS.join(', ')}`);
    } else {
        const { identity, githubHandle, authorizationRef, authorizationChannel, recordedCommitSha } = raw.owner;
        if (!nonEmptyStr(identity) || !noTemplatePlaceholders(identity)) {
            addProblem('DELEGATION_OWNER_IDENTITY_INVALID', 'owner.identity must be a non-empty string without template placeholders');
        }
        if (githubHandle !== CANONICAL_OWNER_HANDLE) {
            addProblem('DELEGATION_OWNER_HANDLE_INVALID', `owner.githubHandle must be ${CANONICAL_OWNER_HANDLE}`);
        }
        if (FORBIDDEN_AUTHORIZATION_CHANNELS.includes(authorizationChannel) || !ALLOWED_AUTHORIZATION_CHANNELS.includes(authorizationChannel)) {
            addProblem(
                'UNTRUSTED_AUTHORIZATION_CHANNEL',
                `owner.authorizationChannel ${String(authorizationChannel)} is forbidden; must be one of ${ALLOWED_AUTHORIZATION_CHANNELS.join(', ')}`,
            );
        }
        if (!nonEmptyStr(authorizationRef) || !noTemplatePlaceholders(authorizationRef)) {
            addProblem('DELEGATION_OWNER_AUTH_REF_INVALID', 'owner.authorizationRef must be a non-empty string without template placeholders');
        }
        if (raw.status === DELEGATION_STATUS.ACTIVE) {
            if (authorizationRef === 'PENDING_OWNER_APPROVAL') {
                addProblem('DELEGATION_ACTIVE_AUTH_REF_PENDING', 'ACTIVE delegation cannot carry PENDING_OWNER_APPROVAL');
            }
            if (typeof recordedCommitSha !== 'string' || !COMMIT40_RE.test(recordedCommitSha)) {
                addProblem('DELEGATION_ACTIVE_COMMIT_SHA_REQUIRED', 'ACTIVE delegation must pin a 40-hex owner.recordedCommitSha');
            }
        } else if (recordedCommitSha !== null && (typeof recordedCommitSha !== 'string' || !COMMIT40_RE.test(recordedCommitSha))) {
            addProblem('DELEGATION_OWNER_COMMIT_SHA_INVALID', 'owner.recordedCommitSha must be null (when proposed) or a 40-hex SHA');
        }
    }

    if (raw.repository !== CANONICAL_REPOSITORY) {
        addProblem('DELEGATION_REPOSITORY_INVALID', `repository must be ${CANONICAL_REPOSITORY}`);
    }

    // allowedActions
    if (!Array.isArray(raw.allowedActions) || raw.allowedActions.length === 0) {
        addProblem('DELEGATION_ALLOWED_ACTIONS_INVALID', 'allowedActions must be a non-empty array of STAGES');
    } else {
        const seenActions = new Set();
        for (const act of raw.allowedActions) {
            if (!STAGES.includes(act)) {
                addProblem('DELEGATION_STAGE_UNKNOWN', `Unknown stage in allowedActions: ${String(act)}`);
            } else if (seenActions.has(act)) {
                addProblem('DELEGATION_STAGE_DUPLICATE', `Duplicate stage in allowedActions: ${act}`);
            }
            seenActions.add(act);
        }
    }

    // allowedContractIds & allowedDecisionKeys
    const contractsById = new Map(CONTRACTS.map((c) => [c.id, c]));
    const allowedContractSet = new Set();
    if (!Array.isArray(raw.allowedContractIds) || raw.allowedContractIds.length === 0) {
        addProblem('DELEGATION_ALLOWED_CONTRACTS_INVALID', 'allowedContractIds must be a non-empty array');
    } else {
        for (const cid of raw.allowedContractIds) {
            if (!CONTRACT_IDS.includes(cid)) {
                addProblem('DELEGATION_CONTRACT_UNKNOWN', `Unknown contractId in allowedContractIds: ${String(cid)}`);
            } else if (allowedContractSet.has(cid)) {
                addProblem('DELEGATION_CONTRACT_DUPLICATE', `Duplicate contractId in allowedContractIds: ${cid}`);
            }
            allowedContractSet.add(cid);
        }
    }

    if (!Array.isArray(raw.allowedDecisionKeys) || raw.allowedDecisionKeys.length === 0) {
        addProblem('DELEGATION_ALLOWED_DECISIONS_INVALID', 'allowedDecisionKeys must be a non-empty array');
    } else {
        const seenKeys = new Set();
        for (const dk of raw.allowedDecisionKeys) {
            if (!ALL_DECISION_KEYS.includes(dk)) {
                addProblem('DELEGATION_DECISION_KEY_UNKNOWN', `Unknown decision key: ${String(dk)}`);
            } else {
                const [cid] = dk.split('#');
                if (!allowedContractSet.has(cid)) {
                    addProblem('DELEGATION_DECISION_CONTRACT_MISMATCH', `Decision key ${dk} belongs to contract ${cid} not in allowedContractIds`);
                }
                if (seenKeys.has(dk)) {
                    addProblem('DELEGATION_DECISION_KEY_DUPLICATE', `Duplicate decision key: ${dk}`);
                }
                seenKeys.add(dk);
            }
        }
    }

    // allowedArtifactTypes
    if (!Array.isArray(raw.allowedArtifactTypes) || raw.allowedArtifactTypes.length === 0) {
        addProblem('DELEGATION_ARTIFACT_TYPES_INVALID', 'allowedArtifactTypes must be a non-empty array');
    } else {
        const seenTypes = new Set();
        for (const t of raw.allowedArtifactTypes) {
            if (!ALLOWED_ARTIFACT_TYPES.includes(t)) {
                addProblem('DELEGATION_ARTIFACT_TYPE_UNKNOWN', `Unknown artifact type: ${String(t)}`);
            } else if (seenTypes.has(t)) {
                addProblem('DELEGATION_ARTIFACT_TYPE_DUPLICATE', `Duplicate artifact type: ${t}`);
            }
            seenTypes.add(t);
        }
    }

    // reviewedConstraints
    if (!isObj(raw.reviewedConstraints)) {
        addProblem('DELEGATION_REVIEWED_CONSTRAINTS_INVALID', 'reviewedConstraints must be an object');
    } else {
        const rcKeys = Object.keys(raw.reviewedConstraints);
        const missingRc = REVIEWED_CONSTRAINTS_REQUIRED_KEYS.filter((k) => !Object.hasOwn(raw.reviewedConstraints, k));
        const unknownRc = rcKeys.filter(
            (k) => !REVIEWED_CONSTRAINTS_REQUIRED_KEYS.includes(k) && !REVIEWED_CONSTRAINTS_OPTIONAL_KEYS.includes(k),
        );
        if (missingRc.length > 0 || unknownRc.length > 0) {
            addProblem(
                'DELEGATION_REVIEWED_CONSTRAINTS_KEYS_INVALID',
                `Missing keys: [${missingRc.join(', ')}]; Unknown keys: [${unknownRc.join(', ')}]`,
            );
        }
        if (typeof raw.reviewedConstraints.baseMainSha !== 'string' || !COMMIT40_RE.test(raw.reviewedConstraints.baseMainSha)) {
            addProblem('DELEGATION_BASE_MAIN_SHA_INVALID', 'reviewedConstraints.baseMainSha must be a 40-hex commit SHA');
        }
        validateDigestMap(raw.reviewedConstraints.contractDigests, 'reviewedConstraints.contractDigests', addProblem);
        validateDigestMap(raw.reviewedConstraints.specDigests, 'reviewedConstraints.specDigests', addProblem);
        validateReviewedCommitsMap(raw.reviewedConstraints.reviewedCommits, addProblem);
        for (const optKey of REVIEWED_CONSTRAINTS_OPTIONAL_KEYS) {
            if (raw.reviewedConstraints[optKey] !== undefined) {
                validateDigestMap(raw.reviewedConstraints[optKey], `reviewedConstraints.${optKey}`, addProblem);
            }
        }
        // Verify every allowedContractId has a matching contractDigest entry if keyed by contractId
        if (isObj(raw.reviewedConstraints.contractDigests)) {
            for (const cid of allowedContractSet) {
                const c = contractsById.get(cid);
                if (!c) continue;
                const entry = raw.reviewedConstraints.contractDigests[cid] ?? raw.reviewedConstraints.contractDigests[c.docPath];
                if (!entry) {
                    addProblem('DELEGATION_CONTRACT_DIGEST_MISSING', `reviewedConstraints.contractDigests missing pin for ${cid}`);
                }
            }
        }
    }

    // riskClass
    if (!ALLOWED_RISK_CLASSES.includes(raw.riskClass)) {
        addProblem('DELEGATION_RISK_CLASS_INVALID', `riskClass must be one of ${ALLOWED_RISK_CLASSES.join(', ')}`);
    }

    // exclusions
    if (!Array.isArray(raw.exclusions) || raw.exclusions.length === 0) {
        addProblem('DELEGATION_EXCLUSIONS_INVALID', 'exclusions must be a non-empty array');
    } else {
        const seenEx = new Set();
        for (const ex of raw.exclusions) {
            if (!nonEmptyStr(ex)) {
                addProblem('DELEGATION_EXCLUSION_ENTRY_INVALID', 'exclusions entries must be non-empty strings');
            } else if (seenEx.has(ex)) {
                addProblem('DELEGATION_EXCLUSION_DUPLICATE', `Duplicate exclusion: ${ex}`);
            }
            seenEx.add(ex);
        }
        for (const reqEx of MANDATORY_EXCLUSIONS) {
            if (!seenEx.has(reqEx)) {
                addProblem('DELEGATION_MANDATORY_EXCLUSION_MISSING', `Missing mandatory exclusion: ${reqEx}`);
            }
        }
    }

    // validity
    if (!exactKeys(raw.validity, VALIDITY_KEYS)) {
        addProblem('DELEGATION_VALIDITY_KEYS_INVALID', `validity must have exact keys: ${VALIDITY_KEYS.join(', ')}`);
    } else {
        const { validFrom, validUntil, revocationRegistryPath } = raw.validity;
        if (typeof validFrom !== 'string' || !ISO_UTC_RE.test(validFrom) || Number.isNaN(Date.parse(validFrom))) {
            addProblem('DELEGATION_VALID_FROM_INVALID', 'validity.validFrom must be a strict ISO-8601 UTC timestamp');
        }
        if (typeof validUntil !== 'string' || !ISO_UTC_RE.test(validUntil) || Number.isNaN(Date.parse(validUntil))) {
            addProblem('DELEGATION_VALID_UNTIL_INVALID', 'validity.validUntil must be a strict ISO-8601 UTC timestamp');
        }
        if (
            typeof validFrom === 'string' &&
            typeof validUntil === 'string' &&
            ISO_UTC_RE.test(validFrom) &&
            ISO_UTC_RE.test(validUntil) &&
            Date.parse(validFrom) >= Date.parse(validUntil)
        ) {
            addProblem('DELEGATION_VALIDITY_WINDOW_INVALID', 'validity.validFrom must be strictly earlier than validity.validUntil');
        }
        if (!nonEmptyStr(revocationRegistryPath) || revocationRegistryPath.includes('..') || revocationRegistryPath.startsWith('/')) {
            addProblem('DELEGATION_REVOCATION_PATH_INVALID', 'validity.revocationRegistryPath must be a safe repo-relative path');
        }
    }

    // verificationRequirements
    if (!exactKeys(raw.verificationRequirements, VERIFICATION_REQUIREMENTS_KEYS)) {
        addProblem(
            'DELEGATION_VERIFICATION_REQ_KEYS_INVALID',
            `verificationRequirements must have exact keys: ${VERIFICATION_REQUIREMENTS_KEYS.join(', ')}`,
        );
    } else {
        const vr = raw.verificationRequirements;
        if (vr.requireDistinctIndependentVerifier !== true) {
            addProblem('DELEGATION_VERIFIER_REQ_WEAKENED', 'requireDistinctIndependentVerifier must be true');
        }
        if (vr.requireDigestBoundEditorialReview !== true) {
            addProblem('DELEGATION_EDITORIAL_REQ_WEAKENED', 'requireDigestBoundEditorialReview must be true');
        }
        if (vr.forbidSelfVerification !== true) {
            addProblem('DELEGATION_SELF_VERIFY_FORBID_WEAKENED', 'forbidSelfVerification must be true');
        }
        if (vr.respectBranchProtectionAndMergePolicy !== true) {
            addProblem('DELEGATION_MERGE_POLICY_REQ_WEAKENED', 'respectBranchProtectionAndMergePolicy must be true');
        }
        if (!Array.isArray(vr.allowedEditorialProfiles) || vr.allowedEditorialProfiles.length === 0) {
            addProblem('DELEGATION_EDITORIAL_PROFILES_INVALID', 'allowedEditorialProfiles must be a non-empty array');
        } else {
            for (const prof of vr.allowedEditorialProfiles) {
                if (!ALLOWED_EDITORIAL_PROFILES.includes(prof)) {
                    addProblem('DELEGATION_EDITORIAL_PROFILE_UNAUTHORIZED', `Unauthorized editorial profile: ${String(prof)}`);
                }
            }
        }
    }

    // limits
    if (!exactKeys(raw.limits, LIMITS_KEYS)) {
        addProblem('DELEGATION_LIMITS_KEYS_INVALID', `limits must have exact keys: ${LIMITS_KEYS.join(', ')}`);
    } else {
        for (const k of LIMITS_KEYS) {
            const v = raw.limits[k];
            if (!Number.isInteger(v) || v <= 0) {
                addProblem('DELEGATION_LIMIT_VALUE_INVALID', `limits.${k} must be a positive integer`);
            }
        }
    }

    // auditAndRollback
    if (!exactKeys(raw.auditAndRollback, AUDIT_AND_ROLLBACK_KEYS)) {
        addProblem(
            'DELEGATION_AUDIT_ROLLBACK_KEYS_INVALID',
            `auditAndRollback must have exact keys: ${AUDIT_AND_ROLLBACK_KEYS.join(', ')}`,
        );
    } else {
        const ar = raw.auditAndRollback;
        if (!nonEmptyStr(ar.appendOnlyAuditDir) || ar.appendOnlyAuditDir.includes('..') || ar.appendOnlyAuditDir.startsWith('/')) {
            addProblem('DELEGATION_AUDIT_DIR_INVALID', 'auditAndRollback.appendOnlyAuditDir must be a safe repo-relative path');
        }
        if (!nonEmptyStr(ar.rollbackProcedure)) {
            addProblem('DELEGATION_ROLLBACK_PROCEDURE_INVALID', 'auditAndRollback.rollbackProcedure must be a non-empty string');
        }
        if (ar.failClosedOnDrift !== true) {
            addProblem('DELEGATION_FAIL_CLOSED_DRIFT_WEAKENED', 'auditAndRollback.failClosedOnDrift must be true');
        }
    }

    // Prompt injection scan
    const injections = detectPromptInjection(raw);
    for (const inj of injections) {
        addProblem('PROMPT_INJECTION_DETECTED', `Adversarial pattern /${inj.pattern}/ at ${inj.path}`);
    }

    const valid = problems.length === 0;
    return deepFreeze({
        valid,
        status: typeof raw.status === 'string' ? raw.status : null,
        isProposed: raw.status === DELEGATION_STATUS.PROPOSED_NOT_OWNER_APPROVED,
        canAutoExecute: valid && raw.status === DELEGATION_STATUS.ACTIVE,
        problems,
        normalized: valid ? structuredClone(raw) : null,
    });
}

/**
 * Validates a revocation registry (`b3.owner-authority-revocations/1`).
 */
export function validateRevocationRegistry(input) {
    const problems = [];
    const addProblem = (code, detail) => problems.push({ code, detail });

    let raw = input;
    if (typeof input === 'string') {
        try {
            raw = parseStrictJson(lf(input));
        } catch (err) {
            addProblem('REVOCATION_JSON_UNPARSEABLE', err.message);
            return deepFreeze({ valid: false, problems, revokedDelegationIds: [], revokedCommitShas: [] });
        }
    }

    if (!isObj(raw)) {
        addProblem('REVOCATION_NOT_OBJECT', 'Revocation registry must be an object');
        return deepFreeze({ valid: false, problems, revokedDelegationIds: [], revokedCommitShas: [] });
    }

    const allowedKeys = ['schema', 'revokedDelegationIds', 'revokedCommitShas', 'entries'];
    const extraKeys = Object.keys(raw).filter((k) => !allowedKeys.includes(k));
    if (extraKeys.length > 0) {
        addProblem('REVOCATION_KEYS_INVALID', `Unknown keys in revocation registry: ${extraKeys.join(', ')}`);
    }

    if (raw.schema !== OWNER_REVOCATION_SCHEMA) {
        addProblem('REVOCATION_SCHEMA_INVALID', `Expected schema ${OWNER_REVOCATION_SCHEMA}, got ${String(raw.schema)}`);
    }

    if (!Array.isArray(raw.revokedDelegationIds) || raw.revokedDelegationIds.some((id) => !nonEmptyStr(id))) {
        addProblem('REVOCATION_IDS_INVALID', 'revokedDelegationIds must be an array of non-empty strings');
    }

    const revokedCommitShas = raw.revokedCommitShas ?? [];
    if (!Array.isArray(revokedCommitShas) || revokedCommitShas.some((sha) => typeof sha !== 'string' || !COMMIT40_RE.test(sha))) {
        addProblem('REVOCATION_COMMITS_INVALID', 'revokedCommitShas must be an array of 40-hex commit SHAs');
    }

    const entries = raw.entries ?? [];
    if (!Array.isArray(entries)) {
        addProblem('REVOCATION_ENTRIES_INVALID', 'entries must be an array');
    } else {
        for (const entry of entries) {
            if (!isObj(entry) || !nonEmptyStr(entry.delegationId) || !nonEmptyStr(entry.reason) || typeof entry.revokedAt !== 'string' || !ISO_UTC_RE.test(entry.revokedAt)) {
                addProblem('REVOCATION_ENTRY_MALFORMED', 'Each revocation entry requires delegationId, ISO UTC revokedAt, and reason');
            }
        }
    }

    const injections = detectPromptInjection(raw, '$.revocations');
    for (const inj of injections) {
        addProblem('PROMPT_INJECTION_DETECTED', `Adversarial pattern /${inj.pattern}/ at ${inj.path}`);
    }

    const valid = problems.length === 0;
    const allRevokedIds = valid
        ? [...new Set([...raw.revokedDelegationIds, ...entries.map((e) => e.delegationId)])]
        : [];
    return deepFreeze({
        valid,
        problems,
        revokedDelegationIds: allRevokedIds,
        revokedCommitShas: valid ? [...new Set(revokedCommitShas)] : [],
    });
}

/**
 * Validates an emitted Autonomous Authority Decision artifact (`b3.autonomous-authority-decision/1`).
 */
export function validateAutonomousDecision(decision) {
    const problems = [];
    const addProblem = (code, detail) => problems.push({ code, detail });
    if (!isObj(decision)) {
        addProblem('DECISION_NOT_OBJECT', 'Decision must be an object');
        return deepFreeze({ valid: false, problems });
    }
    const requiredKeys = [
        'schema',
        'decisionClass',
        'allowed',
        'stage',
        'delegationId',
        'reasons',
        'evaluatedAt',
        'targetHeadSha',
        'verifiedBaseSha',
        'auditDigest',
    ];
    for (const k of requiredKeys) {
        if (!Object.hasOwn(decision, k)) addProblem('DECISION_KEY_MISSING', `Missing required key: ${k}`);
    }
    if (decision.schema !== AUTONOMOUS_DECISION_SCHEMA) {
        addProblem('DECISION_SCHEMA_INVALID', `Expected ${AUTONOMOUS_DECISION_SCHEMA}`);
    }
    if (!Object.values(DECISION_CLASS).includes(decision.decisionClass)) {
        addProblem('DECISION_CLASS_INVALID', `Invalid decisionClass: ${String(decision.decisionClass)}`);
    }
    if (decision.allowed !== (decision.decisionClass === DECISION_CLASS.AUTO_EXECUTE)) {
        addProblem('DECISION_ALLOWED_MISMATCH', 'allowed boolean must strictly equal (decisionClass === AUTO_EXECUTE)');
    }
    if (decision.stage !== null && !STAGES.includes(decision.stage)) {
        addProblem('DECISION_STAGE_INVALID', `Invalid stage: ${String(decision.stage)}`);
    }
    if (!Array.isArray(decision.reasons) || decision.reasons.length === 0) {
        addProblem('DECISION_REASONS_EMPTY', 'reasons must be a non-empty array');
    }
    if (typeof decision.auditDigest !== 'string' || !SHA256_RE.test(decision.auditDigest)) {
        addProblem('DECISION_AUDIT_DIGEST_INVALID', 'auditDigest must be a 64-hex SHA-256');
    }
    return deepFreeze({ valid: problems.length === 0, problems });
}

export { CONTRACTS, CONTRACT_IDS, ALL_DECISION_KEYS, decisionKey };
