/**
 * Read-only, deterministic Evidence-Readiness Contract Evaluator
 * (`b3.anti2-evidence-readiness-contract/1`).
 *
 * Designed to feed Anti 1's Owner-Delegated Authority workflow without ever
 * impersonating Owner authorization, mutating canonical release/authority files,
 * or equating evidence completeness / automated prechecks with permission to publish.
 */

import crypto from 'node:crypto';
import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';

export const CONTRACT_SCHEMA = 'b3.anti2-evidence-readiness-contract/1';

export const SEVEN_EVIDENCE_OUTCOMES = Object.freeze([
  'EVIDENCE_READY',
  'NEEDS_SOURCE_AUTHENTICATION',
  'NEEDS_RIGHTS_CLEARANCE',
  'NEEDS_DOMAIN_DECISION',
  'NEEDS_EDITORIAL_REVIEW',
  'BLOCKED_WITH_EVIDENCE',
  'INSUFFICIENT_EVIDENCE',
]);

export const MANDATORY_TEN_FIELDS = Object.freeze([
  'identifiers',
  'sources',
  'evidenceProfile',
  'sourceAuthentication',
  'rightsClearance',
  'semanticPredicate',
  'witnesses',
  'editorial',
  'openDecisionsAndDependencies',
  'immutableProvenance',
]);

export const APPROVED_RELEASED_STATUSES = Object.freeze([
  'APPROVED_GEMINI_RELEASED',
  'APPROVED_HISTORICAL_OPUS_RELEASED',
]);

export function computeProofReceiptSha256(record) {
  if (!record || typeof record !== 'object') {
    throw new TypeError('computeProofReceiptSha256 expects a record object');
  }
  const clone = structuredClone(record);
  if (clone.immutableProvenance && typeof clone.immutableProvenance === 'object') {
    delete clone.immutableProvenance.proofReceiptSha256;
  }
  return crypto.createHash('sha256').update(canonicalJson(clone), 'utf8').digest('hex');
}

const SHA256_HEX_RE = /^[a-f0-9]{64}$/;
const LOCAL_PATH_LEAK_RE = /(?<![a-zA-Z0-9+.-])[A-Za-z]:[\\/]|[\\/](?:Users|home|root)[\\/]|file:\/\/|\\\\[A-Za-z0-9._-]+[\\/]/;

/**
 * Fail-closed anti-impersonation guards (`GUARD-IMP-01..09`, incl. `GUARD-IMP-06B`).
 * Rejects any forged Owner authorization, release grant, legal clearance,
 * historical source authentication, precheck-as-approval impersonation,
 * unbacked `alreadyReleasedInV3` approval claim, or local path leak.
 */
export function checkAntiImpersonationGuards(record) {
  const violations = [];
  if (!record || typeof record !== 'object') {
    return { ok: false, violations: ['GUARD-IMP-00:RECORD_NOT_OBJECT'] };
  }
  if (record.ownerAuthorized === true) {
    violations.push('GUARD-IMP-01:OWNER_AUTHORIZED_TRUE_FORBIDDEN');
  }
  if (record.releaseAuthorized === true) {
    violations.push('GUARD-IMP-02:RELEASE_AUTHORIZED_TRUE_FORBIDDEN');
  }
  if (record.isPermissionToPublish === true) {
    violations.push('GUARD-IMP-03:PERMISSION_TO_PUBLISH_TRUE_FORBIDDEN');
  }
  if (record.interpretationAllowed === true) {
    violations.push('GUARD-IMP-04:INTERPRETATION_ALLOWED_TRUE_FORBIDDEN');
  }
  if (
    record.sourceAuthentication?.status === 'AUTHENTICATED'
    || record.sourceAuthentication?.humanAuthenticated === true
  ) {
    violations.push('GUARD-IMP-05:SOURCE_AUTHENTICATION_CLAIM_WITHOUT_EXTERNAL_COI_RECEIPT');
  }
  if (
    record.rightsClearance?.status === 'CLEARED'
    || record.rightsClearance?.legalCleared === true
  ) {
    violations.push('GUARD-IMP-06:RIGHTS_CLEARED_CLAIM_WITHOUT_EXTERNAL_LEGAL_RECEIPT');
  }
  if (record.editorial?.automatedPrecheckIsNotApproval !== true) {
    violations.push('GUARD-IMP-07:AUTOMATED_PRECHECK_NOT_APPROVAL_FLAG_MISSING');
  }
  const approval = String(record.editorial?.actualEditorialApproval ?? '');
  const claimsApproved = approval.startsWith('APPROVED') || APPROVED_RELEASED_STATUSES.includes(approval);
  const ledgerList = record.editorial?.ledgerReportSha256List;
  const hasValidLedgerProof = Array.isArray(ledgerList)
    && ledgerList.length > 0
    && ledgerList.every((h) => typeof h === 'string' && SHA256_HEX_RE.test(h));
  if (claimsApproved && (record.alreadyReleasedInV3 !== true || !hasValidLedgerProof)) {
    violations.push('GUARD-IMP-06B:APPROVED_EDITORIAL_WITHOUT_VERIFIED_LEDGER_PROOF');
  }
  if (record.publication === 'RELEASED') {
    violations.push('GUARD-IMP-08:RAW_RELEASED_PUBLICATION_FORBIDDEN_IN_ANTI2_EVIDENCE');
  }
  if (
    record.alreadyReleasedInV3 !== true
    && (record.publication === 'RELEASED_BASELINE_READ_ONLY' || record.registeredInV3Release === true)
  ) {
    violations.push('GUARD-IMP-08B:UNRELEASED_RECORD_CLAIMS_PUBLICATION_OR_REGISTRATION');
  }
  if (record.alreadyReleasedInV3 === true && !hasValidLedgerProof) {
    violations.push('GUARD-IMP-08C:ALREADY_RELEASED_CLAIM_WITHOUT_LEDGER_PROOF');
  }
  if (LOCAL_PATH_LEAK_RE.test(JSON.stringify(record))) {
    violations.push('GUARD-IMP-09:ABSOLUTE_LOCAL_PATH_LEAK_FORBIDDEN');
  }
  return { ok: violations.length === 0, violations };
}

/**
 * Deterministic fail-closed 7-outcome classifier (Precedence 1 -> 7).
 * Never returns permission to publish.
 */
export function classifyEvidenceReadiness(record) {
  const guard = checkAntiImpersonationGuards(record);
  if (!guard.ok) {
    return {
      ok: false,
      outcome: null,
      isPermissionToPublish: false,
      violations: guard.violations,
    };
  }

  for (const field of MANDATORY_TEN_FIELDS) {
    if (record[field] === undefined || record[field] === null) {
      return {
        ok: true,
        outcome: 'INSUFFICIENT_EVIDENCE',
        isPermissionToPublish: false,
        reason: `MISSING_MANDATORY_FIELD:${field}`,
      };
    }
  }

  const sourcesOk = Array.isArray(record.sources)
    && record.sources.length > 0
    && record.sources.every((s) => Boolean(s?.filePath && (s?.spanLfSha256 || s?.fileLfSha256)));
  const totalWitnesses = (record.witnesses?.positiveCount ?? 0)
    + (record.witnesses?.negativeCount ?? 0)
    + (record.witnesses?.unresolvedCount ?? 0);
  const witnessesOk = totalWitnesses > 0 && record.witnesses?.liveEngineCastVerified === true;
  const editorialAuthored = record.editorial?.editorialReadiness !== 'NOT_AUTHORED';

  if (!sourcesOk || !witnessesOk || !editorialAuthored) {
    return { ok: true, outcome: 'INSUFFICIENT_EVIDENCE', isPermissionToPublish: false };
  }

  const isTemporalBlocked = (record.semanticPredicate?.missingContractGates ?? []).some((g) => /MDC-D7\/1|GATE-D7-TEMPORAL/.test(String(g)))
    || (record.openDecisionsAndDependencies?.openOwnerDecisions ?? []).some((g) => /MDC-D7\/1|GATE-D7-TEMPORAL/.test(String(g)));
  if (record.semanticPredicate?.status === 'MATHEMATICALLY_UNREACHABLE_CLAUSE' || isTemporalBlocked) {
    return { ok: true, outcome: 'BLOCKED_WITH_EVIDENCE', isPermissionToPublish: false };
  }

  if (record.sourceAuthentication?.blockerGate === 'GATE-PLATE-NAJ-03') {
    return { ok: true, outcome: 'NEEDS_SOURCE_AUTHENTICATION', isPermissionToPublish: false };
  }

  if (record.rightsClearance?.blockerGate === 'GATE-RIGHTS-WIKISOURCE-02') {
    return { ok: true, outcome: 'NEEDS_RIGHTS_CLEARANCE', isPermissionToPublish: false };
  }

  const openDecisions = record.openDecisionsAndDependencies?.openOwnerDecisions ?? [];
  const hasOpenDomainDecision = record.semanticPredicate?.status !== 'VERIFIED_PASS'
    || openDecisions.some((d) => !/^GATE-RIGHTS-IZTRO-01$/.test(String(d)));
  if (hasOpenDomainDecision) {
    return { ok: true, outcome: 'NEEDS_DOMAIN_DECISION', isPermissionToPublish: false };
  }

  if (
    !APPROVED_RELEASED_STATUSES.includes(record.editorial?.actualEditorialApproval)
    || record.editorial?.editorialReadiness !== 'AUTOMATED_PRECHECK_PASS'
  ) {
    return { ok: true, outcome: 'NEEDS_EDITORIAL_REVIEW', isPermissionToPublish: false };
  }

  return { ok: true, outcome: 'EVIDENCE_READY', isPermissionToPublish: false };
}

export function verifyEvidenceRecord(record) {
  const guard = checkAntiImpersonationGuards(record);
  if (!guard.ok) return { ok: false, errors: guard.violations };

  const errors = [];
  for (const field of MANDATORY_TEN_FIELDS) {
    if (record[field] === undefined || record[field] === null) {
      errors.push(`MISSING_FIELD:${field}`);
    }
  }
  const expectedReceipt = record.immutableProvenance?.proofReceiptSha256;
  const computedReceipt = computeProofReceiptSha256(record);
  if (expectedReceipt !== computedReceipt) {
    errors.push(`RECEIPT_MISMATCH:${expectedReceipt}!=${computedReceipt}`);
  }
  const classified = classifyEvidenceReadiness(record);
  if (!classified.ok) {
    errors.push(...(classified.violations ?? ['CLASSIFICATION_FAILED']));
  } else if (
    typeof record.evidenceClassification !== 'string'
    || !SEVEN_EVIDENCE_OUTCOMES.includes(record.evidenceClassification)
  ) {
    errors.push(`MISSING_OR_INVALID_OUTCOME:${String(record.evidenceClassification)}`);
  } else if (classified.outcome !== record.evidenceClassification) {
    errors.push(`OUTCOME_MISMATCH:recorded=${record.evidenceClassification},computed=${classified.outcome}`);
  }
  return { ok: errors.length === 0, errors, computedOutcome: classified.outcome, computedReceipt };
}
