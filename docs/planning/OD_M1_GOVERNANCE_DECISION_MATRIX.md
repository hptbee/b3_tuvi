# M1 governance decision matrix (options, not decisions)

**Record identity:** `OD-M1-MATRIX-01/v1`. **Status: `OPTIONS_PENDING_OWNER_DECISION`.**

**Prepared by:** an AI engineering agent (Claude Opus 5.5, Workstream C) at baseline `origin/main` `3ea8ec01`. The work was delegated by an orchestrating agent. That delegation is not an owner decision.

**What this record is not:**
- It records no adoption, approval or `authorizedBy`.
- It does not change [RELEASE_GOVERNANCE_V2.md](../tuvi/RELEASE_GOVERNANCE_V2.md).
- It does not activate revision 3.1, K1a or any approval mechanism.

Each "Prepared position" is non-binding.

**Sources:**
- [OD_M1_ATTESTATION_DECISION.md](OD_M1_ATTESTATION_DECISION.md) §7 (gates G1–G6);
- [OD_M1_REVISION_3_1_ADOPTION_PACKAGE.md](OD_M1_REVISION_3_1_ADOPTION_PACKAGE.md);
- [OD_M1_GOVERNANCE_CLOSURE.md](OD_M1_GOVERNANCE_CLOSURE.md);
- [M1_PHASE1_ENFORCER_SECURITY_REVIEW.md](../engineering/M1_PHASE1_ENFORCER_SECURITY_REVIEW.md), which defines GAP-P1-01 to -04;
- [OD_RESEARCH_FREEZE_EOL_CORRECTION.md](OD_RESEARCH_FREEZE_EOL_CORRECTION.md).

Labels follow the decision record:

| Label | Meaning |
| --- | --- |
| `SOURCE_FACT` | Verified in the repository |
| `OWNER_ADOPTION_REQUIRED` | Only the owner can take this step |
| `ENGINEERING_DECISION` | Accepted or rejected in ordinary PR review |
| `BLOCKED` | No mechanism exists |

## 1. Matrix

| # | Decision | Options | Prepared position | Depends on | If declined or deferred | Label |
| --- | --- | --- | --- | --- | --- | --- |
| ADMIN-1 | Re-enable GitHub Actions | Enable / keep disabled | Enable. Without it, no control in this matrix runs hosted. | none | Every result stays local. No hosted PASS exists. | `OWNER_ADOPTION_REQUIRED` |
| CO-1 | Enable a `main` ruleset: "Require review from Code Owners" plus the required check `ci-gate` | Enable / not | Enable. Without it, CODEOWNERS enforces nothing (see its header). | ADMIN-1 for the check | Every CODEOWNERS-based argument here is void. | `OWNER_ADOPTION_REQUIRED`; current state `UNKNOWN` |
| CO-2 (GAP-P1-01) | Add `/backend/src/knowledge/attestation/ @hptbee` to CODEOWNERS | In a PR of its own before G1 (recommended by the package) / inside the G1 PR | A PR of its own, before G1 | CO-1 | A module-only PR can switch the enforcer `ACTIVE` before adoption, or `INERT` after it (demonstrated). The G02 tripwire is the only interim guard, and only where tests run. | `OWNER_ADOPTION_REQUIRED` |
| CO-3 (GAP-P1-03) | CODEOWNERS for `backend/src/knowledge/semantics/personalPrediction.js` and `backend/src/engine/palaceCatalog.js` | Cover both / cover a narrower helper extracted for release use / accept the risk | Cover both, or extract the Rule G detector under `stars/` | CO-1 | A non-owner PR can weaken the Rule G regression detector used by the AI release evaluator and by the enforcer. | `OWNER_ADOPTION_REQUIRED` |
| G1 (OD-1) | Adopt revision 3.1 (R1–R5, EN and VI) | As written / with named edits / decline | Adopt as written, after CO-2 | ADMIN-1, CO-1, CO-2 | M1 stays open. The enforcer stays `INERT`. | `OWNER_ADOPTION_REQUIRED` |
| G2 (OD-1b) | First-time attestation for a report never committed | Allow / refuse | Allow. Retroactive attestation stays refused. | G1 | The Sprint AB reviews cannot be recorded without re-review. | `OWNER_ADOPTION_REQUIRED` |
| G3 (OD-1c) | Request ids in clear or hashed | Clear in `/1` / hashed as a new schema | Clear in `/1` | G1 | n/a | `OWNER_ADOPTION_REQUIRED` |
| G4 (OD-2) | `tu_vi` provenance disposition | T1 disclosure / T2 at the next substantive revision / T3 withdraw | T1 with the §4.4 disclosure | G1 | The M1 inconsistency stays recorded but undisclosed. | `OWNER_ADOPTION_REQUIRED` |
| G5 (OD-3) | Correction path for approved-but-flawed V3 text | K0 (withheld) / K1a with I1–I6 | K0 until G5 is decided | G1 | K0 continues. It is the only compliant state today. | `OWNER_ADOPTION_REQUIRED` |
| G6 | Phase 1 wiring: the enforcer and the `validate-attestation*.test.mjs` tests in `ci.yml`; retire C03; narrow C01 | Wire as packaged / wire with GAP-P1-02 and GAP-P1-04 fixes first | Fix GAP-P1-02 first. Choose the GAP-P1-04 option below. | G1 merged, ADMIN-1 | The enforcer stays a local-only tool. | `OWNER_ADOPTION_REQUIRED` |
| E-1 (GAP-P1-02) | When the base holds a record, require the identical record on every resolved tip, including the default-branch tip | Apply before G6 / rely on the `ci.yml` trigger restriction (pinned by G03) | Apply before G6. It changes activation semantics, so it needs owner review. | none (code PR under `/scripts/release/`) | Safe only while `ci.yml` keeps `main`-only triggers and never sets `RESEARCH_CI_BASE`. | `ENGINEERING_DECISION` (owner-reviewed) |
| E-2 (GAP-P1-04) | Where the enforcer's code comes from in CI | Head code (as packaged) / base-revision code checked against the head tree | Base-revision code. A PR then cannot change the code that judges it. | G6 | Head code: the control reduces to owner review of the code change (CO-1, CO-2). | `ENGINEERING_DECISION` (owner-reviewed) |
| E-3 | Transcript verification in hosted CI | Owner-local only (as designed) / none in CI, documented | Keep owner-local. Hosted `ACTIVE … PASSED` is not evidence that a review occurred. | G1 | n/a | `BLOCKED` for provider confirmation; otherwise `ENGINEERING_DECISION` |
| R-1 | OD-RESEARCH-FREEZE-EOL-01: three `frozenOverrides` entries and a **new** `policyChanges` declaration | Adopt the prepared patch / decline / another versioned mechanism | Adopt. The pins are byte-equivalent EOL forms (verified independently). | none | Research CI on `main` keeps failing (3 problems). | `OWNER_ADOPTION_REQUIRED` |

## 2. Ordering that keeps every step fail-closed

1. **ADMIN-1 and CO-1.** The owner's repository settings.
2. **CO-2 and CO-3.** A CODEOWNERS-only PR. G01 then requires removing the closed entries from its known-gap lists, which is the ratchet working.
3. **E-1**, plus **R-1** independently. R-1 needs only the owner's `authorizedBy`; the patch is prepared in [OD_RESEARCH_FREEZE_EOL_CORRECTION.pending-config-patch.json](OD_RESEARCH_FREEZE_EOL_CORRECTION.pending-config-patch.json).
4. **G1–G5.** The decision PR, per adoption package §3 step 2.
5. **G6, with E-2.** The enforcer prints `ACTIVE … PASSED` on the wiring PR.

None of these steps may be performed by an AI agent on the owner's behalf. An agent may prepare a diff. The adoption is the owner's statement and merge.
