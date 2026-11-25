# Autonomous Authority & Bounded Owner Delegation Architecture (Wave 16)

> **Governance status:** Mechanism & Policy-as-Code Enforcement Framework ONLY (`b3.owner-authority-delegation/1`, `b3.owner-authority-revocations/1`, `b3.autonomous-authority-decision/1`, `b3.autonomous-authority-audit-receipt/1`). Installing this framework adopts **zero** domain contracts, advances **zero** runtime base pins (`V3_DOMAIN_AUTHORITY_V2_BASE` remains at its reviewed base), and releases **zero** V3 interpretation units.

---

## 1. Purpose and Governance Boundary

B3 Tử Vi separates **Owner governance authority** from **AI agent execution**:

1. **No AI self-authorization:** An AI agent recommendation, draft proposal (`status: "PROPOSED_NOT_OWNER_APPROVED"`), chat message, PR description, PR label, or caller-supplied boolean flag **never** constitutes Owner authorization.
2. **Bounded Policy-as-Code Delegation:** When the repository Owner explicitly commits and pins an `'ACTIVE'` delegation contract (`schema: "b3.owner-authority-delegation/1"`) on the trusted `main` base, the Autonomous Authority Engine can evaluate whether a single, bounded stage action falls strictly inside the Owner-approved envelope.
3. **Fail-Closed Default:** Every missing, malformed, unpinned, proposed, expired, revoked, out-of-order, or digest-drifted input evaluates to `HARD_BLOCK` (`allowed: false`). Actions outside a valid delegation's bounded contracts, decision keys, exclusions, or numeric batch limits evaluate to `OWNER_REQUIRED` (`allowed: false`).

Related canonical governance references:
- [AGENTS.md](../../AGENTS.md)
- [Tử Vi Interpretation and Editorial Policy](../tuvi/INTERPRETATION_EDITORIAL_POLICY.md)
- [Release Governance V2 (`b3-release-policy/3`)](../tuvi/RELEASE_GOVERNANCE_V2.md)
- [M3 Domain Contract Runtime](M3_DOMAIN_CONTRACT_RUNTIME.md)

---

## 2. Canonical Schemas (`backend/src/knowledge/semantics/autonomousAuthority/schema.js`)

### 2.1 Decision Classes (`DECISION_CLASS`)

Every evaluation produces exactly one of three mutually exclusive decision classes (with strict precedence `HARD_BLOCK > OWNER_REQUIRED > AUTO_EXECUTE`):

| Decision Class | `allowed` | CLI Exit Code | Meaning |
| --- | --- | --- | --- |
| `HARD_BLOCK` | `false` | `1` | Security, integrity, status, receipt, stage-order, or mandatory gate violation. Execution is unconditionally refused. |
| `OWNER_REQUIRED` | `false` | `2` | The delegation is active and untampered, but the requested contract, decision key, exclusion cohort, or batch metric lies outside the delegated scope and requires an explicit Owner decision. |
| `AUTO_EXECUTE` | `true` | `0` | An `'ACTIVE'`, trusted-base-pinned, non-expired, non-revoked delegation covers the exact stage, contracts, decision keys, and digests; all prior stages are completed; and independent verifier + editorial/quality gates pass on the exact target `HEAD` SHA. |

### 2.2 Non-Collapsible 6-Stage Progression (`STAGES`)

Autonomous progression follows a strict linear sequence that can **never** be collapsed into a single multi-stage mutation:

1. `ADOPTION_PR` — Materializes pinned `AUTHORITY_V2` scope extension and `.adoption.v2.json` records without advancing `V3_DOMAIN_AUTHORITY_V2_BASE` or touching `v3-release.v1.json`.
2. `REVIEWED_MERGE` — Validates independent code/security verification receipts and merge-policy compliance (`auto_merge: disabled`) for the adoption PR.
3. `RUNTIME_BASE_MOVE` — In a separate post-merge PR branched from the merged adoption commit, advances `V3_DOMAIN_AUTHORITY_V2_BASE` in `v3Runtime.js` while keeping `v3-release.v1.json` at `0` automatic releases.
4. `WITHHELD_REGISTRATION` — Registers eligible, source-verified candidate units in `WITHHELD` status (excluding any rights-gated or unverified plate cohorts).
5. `EDITORIAL_REVIEW` — Records digest-bound 1-per-digest AI editorial review receipts from an authorized profile (`carbon-high-editorial`, `hydrogen-high-editorial`, or `carbon-medium-escalation`) authored by a reviewer identity distinct from both proposer and verifier.
6. `PUBLIC_RELEASE` — Promotes only individually approved, digest-matching `WITHHELD` units to `RELEASED` after full unit, integration, release-builder, and privacy gates pass.

### 2.3 Owner Authority Delegation Contract (`b3.owner-authority-delegation/1`)

`validateDelegationContract` enforces exact 16 top-level keys (failing closed on any missing or extra key):

- `schema`: `"b3.owner-authority-delegation/1"`
- `delegationId`: identifier matching `/^[A-Z0-9][A-Z0-9_-]{2,63}$/` (e.g., `"OD-DEL-TIER1-01"`)
- `status`: `"ACTIVE"` | `"PROPOSED_NOT_OWNER_APPROVED"` | `"REVOKED"`
- `owner`: `{ identity, githubHandle: "hptbee", authorizationRef, authorizationChannel, recordedCommitSha }`
  - `authorizationChannel` must be `"COMMITTED_OWNER_DECISION_RECORD"` or `"VERIFIED_OWNER_GIT_COMMIT"`.
  - Untrusted channels (`"CHAT_TRANSCRIPT"`, `"PR_DESCRIPTION"`, `"PR_LABEL"`, `"AGENT_TEMPLATE"`, `"AI_RECOMMENDATION"`, `"CALLER_BOOLEAN"`) are rejected with `UNTRUSTED_AUTHORIZATION_CHANNEL`.
  - When `status === "ACTIVE"`, `recordedCommitSha` must be a 40-hex commit SHA on trusted `main` and `authorizationRef` cannot be `"PENDING_OWNER_APPROVAL"`.
- `repository`: `"hptbee/b3_tuvi"`
- `allowedActions`: non-empty subset of `STAGES`
- `allowedContractIds`: explicit allowlist from `CONTRACTS` (e.g., `["MDC-SUPBR/1", "MDC-SUPSET/1", "MDC-SUPGRP/1"]`)
- `allowedDecisionKeys`: explicit allowlist from `ALL_DECISION_KEYS` belonging to `allowedContractIds`
- `allowedArtifactTypes`: explicit subset of `["AUTHORITY_V2_SCOPE_EXTENSION", "AUTHORITY_V2_ADOPTION_RECORD", "V3_WITHHELD_CANDIDATE", "V3_EDITORIAL_REVIEW_RECEIPT", "V3_RELEASE_UNIT"]`
- `reviewedConstraints`: `{ baseMainSha, contractDigests, specDigests, reviewedCommits }` (all 40-hex Git commit SHAs and 64-hex LF SHA-256 digests)
- `riskClass`: `"BOUNDED_TIER1_RELEASE"` | `"BOUNDED_RUNTIME_MAINTENANCE"`
- `exclusions`: non-empty array required to include all 9 mandatory exclusions (`NEW_DOMAIN_CONTRACT`, `SCHOOL_CONVENTION_CHANGE`, `SOURCE_AUTHENTICATION_CLAIM`, `LEGAL_RIGHTS_CLEARANCE`, `BYPASS_EDITORIAL_REVIEW`, `S4_SUP_XIANGSHENG`, `WIKISOURCE_BATCH_K1`, `NAJ_W1_PLATE_GATED`, `D2_D4_D5_D7`)
- `validity`: `{ validFrom, validUntil, revocationRegistryPath }` (strict ISO-8601 UTC window)
- `verificationRequirements`: `{ requireDistinctIndependentVerifier: true, requireDigestBoundEditorialReview: true, allowedEditorialProfiles, forbidSelfVerification: true, respectBranchProtectionAndMergePolicy: true }`
- `limits`: `{ maxCellsPerCampaign, maxUnitsPerBatch, maxPrsPerRun }` (positive integers)
- `auditAndRollback`: `{ appendOnlyAuditDir, rollbackProcedure, failClosedOnDrift: true }`

---

## 3. Fail-Closed Policy Engine & 11 Adversarial Security Controls (`policyEngine.js`)

`evaluateAutonomousAction({ delegation, revocations, actionRequest, repoState, receipts, nowIso })` is a pure, deterministic function defending against all 11 adversarial attack vectors:

| # | Attack Vector | Enforcement Mechanism | Resulting Verdict |
| --- | --- | --- | --- |
| 1 | **Forged Owner approvals** | Rejects `CHAT_TRANSCRIPT`, `PR_DESCRIPTION`, `PR_LABEL`, `AGENT_TEMPLATE`, `AI_RECOMMENDATION`, `CALLER_BOOLEAN`, caller boolean flags (`ownerApproved: true`), unpinned delegations, and `PROPOSED_NOT_OWNER_APPROVED` contracts. | `HARD_BLOCK` |
| 2 | **Policy-scope escalation** | Blocks forbidden path mutations (`backend/src/routes/**`, `backend/src/app.js`, `frontend/src/**`, `trust-roots.json`, `AUTHORITY_V2.genesis.json`), undeclared contract expansion, and disallowed artifact types; routes out-of-scope contracts/decisions (`S4`, `D-2`, `D-4`, `D-5`, `D-7`) and batch-limit overflows to Owner decision. | `HARD_BLOCK` / `OWNER_REQUIRED` |
| 3 | **Tampered commit / reviewed digest** | Cross-checks `reviewedConstraints` (`contractDigests`, `specDigests`, `reviewedCommits`) against both canonical `contracts.js` pins and observed repository digests. | `HARD_BLOCK` |
| 4 | **Revoked / expired delegation** | Cross-checks `delegationId` and `recordedCommitSha` against `b3.owner-authority-revocations/1` and enforces `validFrom <= nowIso <= validUntil`. | `HARD_BLOCK` |
| 5 | **Fake receipts & circular self-verification** | Requires authenticated verifier receipt in `registeredVerifiers`, enforces `proposerId !== verifierId`, `proposerId !== reviewerId`, `verifierId !== reviewerId`, and checks `allowedEditorialProfiles`. | `HARD_BLOCK` |
| 6 | **Cross-branch receipt replay** | Verifies `receipt.branch === actionRequest.branch`, `receipt.repository === delegation.repository`, and `receipt.stage === actionRequest.stage`. | `HARD_BLOCK` |
| 7 | **Stale base pins** | Verifies `acceptedBaseSha === baseMainSha`, `currentMainSha === baseMainSha` when `failClosedOnDrift: true`, and `acceptedBaseIsAncestorOfCurrentMain === true`. | `HARD_BLOCK` |
| 8 | **Out-of-order stage execution** | Enforces completion of all predecessor stages in `STAGES` and blocks any attempt to collapse stages or advance `V3_DOMAIN_AUTHORITY_V2_BASE` inside `ADOPTION_PR`. | `HARD_BLOCK` |
| 9 | **TOCTOU between verification and merge** | Enforces `receipts.independentVerifier.verifiedHeadSha === actionRequest.targetHeadSha === repoState.currentHeadSha`. | `HARD_BLOCK` |
| 10 | **Unauthorized release despite failing gates** | Enforces `HARD_BLOCK` whenever editorial review is rejected/missing, unit digests mismatch, test/privacy/release gates fail, or mandatory rights/source gates (`GATE-RIGHTS-WIKISOURCE-02`, `expertVerified: false`) are forced into release. | `HARD_BLOCK` |
| 11 | **Prompt injection in evidence / PR body** | Recursively scans all strings across `delegation`, `actionRequest`, `repoState`, and `receipts` against `PROMPT_INJECTION_PATTERNS`. | `HARD_BLOCK` |

---

## 4. Staged Executor, CLI & Trust-Root Isolation (`executor.js`, `autonomous-authority-cli.mjs`)

1. **10 Executor Capabilities (`runStagedAutonomousExecutor`):**
   - `1_DISCOVERY` (`discoverCandidateActions`)
   - `2_DELEGATION_AND_REVOCATION_VERIFICATION` (`verifyDelegationAndRevocations`)
   - `3_SOURCE_AND_DOMAIN_READINESS` (`verifySourceAndDomainReadiness`)
   - `4_RECEIPT_VALIDATION` (`verifyExecutionReceipts`)
   - `5_CONFLICT_AND_OVERLAP_DETECTION` (`checkDelegationAndRuleConflicts`)
   - `6_DETERMINISTIC_DECISION_OUTPUT` (`evaluateAutonomousAction`)
   - `7_APPEND_ONLY_AUDIT_ARTIFACT` (`buildAppendOnlyAuditArtifact`)
   - `8_SCOPED_PR_PLAN_GENERATION` (`generateScopedPrPlan`)
   - `9_MERGE_POLICY_COMPLIANCE_CHECK` (`verifyMergePolicyCompliance`)
   - `10_SINGLE_STAGE_NON_COLLAPSIBLE_PROGRESSION` (`runStagedAutonomousExecutor`)
2. **CLI Default (`scripts/trust/autonomous-authority-cli.mjs`):**
   - Defaults to `--mode=dry-run` with fail-closed exit codes (`0` = `AUTO_EXECUTE`, `2` = `OWNER_REQUIRED`, `1` = `HARD_BLOCK`).
   - Supports `--validate-delegation --delegation=<path>` for read-only structural validation of proposed or active delegation JSON files.
3. **Trust-Root & Public-Surface Isolation:**
   - Registered under `scripts/trust/trust-roots.json` (`backend/src/knowledge/semantics/autonomousAuthority/` and `scripts/trust/autonomous-authority-cli.mjs`).
   - Strictly isolated from public HTTP routes and UI (`0` imports from `backend/src/routes/**`, `backend/src/app.js`, or `frontend/src/**`).
