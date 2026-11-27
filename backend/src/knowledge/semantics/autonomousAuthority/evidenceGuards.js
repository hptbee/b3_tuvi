/**
 * Fail-closed anti-impersonation guards (`GUARD-IMP-00..09`, incl. `GUARD-IMP-06B`).
 * Lives inside `CANONICAL_PRIVILEGED_PROTECTED_PATHS` so both autonomous authority
 * discovery (`adapters.js`) and Wave 16 evidence-readiness evaluation share a single
 * protected source of truth without dynamic imports from caller-controlled `repoRoot`.
 */

export const APPROVED_RELEASED_STATUSES = Object.freeze([
  'APPROVED_GEMINI_RELEASED',
  'APPROVED_HISTORICAL_OPUS_RELEASED',
]);

const SHA256_HEX_RE = /^[a-f0-9]{64}$/;
const LOCAL_PATH_LEAK_RE = /(?<![a-zA-Z0-9+.-])[A-Za-z]:[\\/]|[\\/](?:Users|home|root)[\\/]|file:\/\/|\\\\[A-Za-z0-9._-]+[\\/]/;

/**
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
