# M1 Phase 1 attestation enforcer: security review

**Record identity:** `M1-P1-SECREVIEW-01`. **Status: `REVIEW_FINDINGS` — engineering evidence only. It adopts nothing.**

**Prepared by:** an AI engineering agent (Claude Opus 5.5, Workstream C), delegated by an orchestrating agent, at baseline `origin/main` `3ea8ec01`. That delegation is not an owner decision.

**What this record is not:**
- It does not activate revision 3.1, K1a or any approval mechanism.
- It records no owner decision, approval, reviewer report or attestation.
- It does not change activation behaviour. The only code it adds is tests: [validate-attestation-governance.test.mjs](../../scripts/release/validate-attestation-governance.test.mjs), cases G01–G05.

**Question.** Can the merged Phase 1 enforcer ([validate-attestation-enforce.mjs](../../scripts/release/validate-attestation-enforce.mjs), [policyAdoption.js](../../backend/src/knowledge/attestation/policyAdoption.js)) be self-activated from an untrusted pull request?

**Scope.** Four areas were reviewed:
- base versus head adoption semantics;
- CODEOWNERS coverage;
- review-evidence checks;
- release-builder isolation.

The governance context is [OD_M1_ATTESTATION_DECISION.md](../planning/OD_M1_ATTESTATION_DECISION.md) and [OD_M1_REVISION_3_1_ADOPTION_PACKAGE.md](../planning/OD_M1_REVISION_3_1_ADOPTION_PACKAGE.md). The owner decisions this review feeds are in [OD_M1_GOVERNANCE_DECISION_MATRIX.md](../planning/OD_M1_GOVERNANCE_DECISION_MATRIX.md).

## 1. Verdict

| Self-activation path | Verdict | Evidence |
| --- | --- | --- |
| **Data only.** The PR adds the adoption record, alone or together with a decision or an attestation. | **Cannot self-activate.** The result stays `INERT`. Any extra content fails `ADOPTION_NOT_ISOLATED` or `ATTESTATION_BEFORE_ADOPTION`. | E02, E10, E16; G04a (temporary git repository, CLI, `CI=true`) |
| **Stale base.** The target tip adopted, but the merge-base predates the adoption. | Guarded: fails with `ADOPTION_BRANCH_PREDATES`. A tip that cannot be resolved fails closed in CI. | E15, E15b, E17 |
| **Flags or environment.** | No switch exists. | E09 (source scan and CLI) |
| **Code.** The PR edits a module the enforcer loads that CODEOWNERS does not cover. | **Possible (GAP-P1-01).** It works in both directions. | Scratch demonstration in §3.1 (not committed); G01, G02 |
| **Base selection.** The base is an untrusted commit that holds a record `main` lacks. | Possible at tool level (GAP-P1-02). Not reachable through hosted CI as configured today. | G04b and G04c (`todo`, failing as expected); G03 |

**Overall.** Through data alone, the enforcer cannot be self-activated from an untrusted PR that targets `main`. Through code, it can be: either directly, or by a split change whose first PR touches only `backend/src/knowledge/attestation/`.

Today the enforcer controls nothing, for two reasons:
- it is not wired into `ci.yml`;
- GitHub Actions is disabled (ADMIN-1).

All results here are **local runs**. None is a hosted PASS.

## 2. Base versus head semantics (confirmed sound for data)

Activation is read only from the base snapshot (`git show <base>:<ADOPTION_PATH>`). A record added by the head is checked for validity and isolation, and the result stays `INERT` (step 3 in `enforcementResult`). The base record is immutable (`ADOPTION_IMMUTABLE_MODIFIED` / `_REMOVED`).

The base comes from `resolveRange` in [validate-research.mjs](../../scripts/research/validate-research.mjs), as follows:

| Event | Base |
| --- | --- |
| `pull_request` | merge-base of `pull_request.base.sha` and the head |
| `push` | merge-base of `before` and `after` |
| `workflow_dispatch` or a local run | merge-base with `origin/main` |
| `RESEARCH_CI_BASE` set | that commit, taken verbatim |

**GAP-P1-02 (tool level).** Neither the base nor `tipSnapshot` proves that the base record is on the default branch.
- `tipSnapshot` returns at the first tip that holds a record. When that tip is the untrusted base itself, the default-branch tip that lacks the record is never compared.
- Two cases therefore yield `ACTIVE … revision 3.1 adopted at base` while `origin/main` has no record:
  - a `push` to a non-default branch whose `before` holds a record (G04b);
  - `RESEARCH_CI_BASE` pointing at an unmerged record (G04c).
- Effect: an attestation-bearing change passes instead of failing `ATTESTATION_BEFORE_ADOPTION`, and the summary line misstates the adoption.
- **Mitigation that holds today:** `ci.yml` runs `push` and `pull_request` only for `main`, has no `pull_request_target` or `workflow_run` trigger, and never sets `RESEARCH_CI_BASE`. Test G03 pins this.
- **Fail-closed fix (not applied; changes activation semantics, so it needs owner review):** whenever the base holds a record, every resolved tip must hold the identical record, including the default-branch tip. Otherwise the run fails with a new code. Both `todo` tests flip to passing under that fix.

## 3. CODEOWNERS coverage

[.github/CODEOWNERS](../../.github/CODEOWNERS) covers:
- `/scripts/release/`;
- `/scripts/research/`;
- `/backend/src/knowledge/stars/`;
- `/docs/knowledge/releases/`, which includes the adoption record path and the ledgers;
- `/.github/`.

Its own header states that it enforces nothing unless the owner enables a ruleset with "Require review from Code Owners". That ruleset cannot be verified from the repository: **UNKNOWN**.

G01 computes the enforcer's transitive in-repo import closure and finds five modules without an owner:

| Module | Role | Gap |
| --- | --- | --- |
| `backend/src/knowledge/attestation/policyAdoption.js` | `ADOPTION_PATH`, `GOVERNANCE_PATH`, record validity, immutability | GAP-P1-01 |
| `backend/src/knowledge/attestation/reviewAttestation.js` | attestation path, validity and set checks | GAP-P1-01 |
| `backend/src/knowledge/attestation/hostTranscript.js` | transcript verification (owner CLI) | GAP-P1-01; not in the enforcer's closure |
| `backend/src/knowledge/semantics/personalPrediction.js` | Rule G detector, used by `aiReleasePolicy.js` | GAP-P1-03 (new finding) |
| `backend/src/engine/palaceCatalog.js` | imported by the module above | GAP-P1-03 (new finding) |

Any module in the closure runs inside the enforcer process, so it can subvert the result. GAP-P1-03 also reaches the AI release evaluator itself (`aiReleasePolicy.js`, Rule G regression), independently of attestation.

### 3.1 Demonstration (scratch, temporary repositories, not committed)

Each scenario ran the real CLI with `RESEARCH_CI_BASE=<base>` in a temporary copy of `scripts/` and `backend/src/`. In every scenario the head changed only `policyAdoption.js`, plus synthetic data.

| Scenario | Unmodified module | Module-only change | Result |
| --- | --- | --- | --- |
| Before adoption | `INERT`, FAIL `ATTESTATION_BEFORE_ADOPTION` | `ADOPTION_PATH` points at an existing base file, and `adoptionProblems` returns `[]` | `ACTIVE … PASSED; revision 3.1 adopted at base` |
| After adoption | `ACTIVE`, FAIL `ATTESTATION_MISSING` | `ADOPTION_PATH` points at a missing file | `INERT … PASSED; revision 3.1 not adopted`: enforcement switched off |

### 3.2 Decision-independent mitigations added (tests only)

| Test | What it does |
| --- | --- |
| G01 | A ratchet: no new uncovered module may enter the enforcer's closure, and a closed gap must be removed from the list. |
| G02 | A tripwire: it pins the LF sha256 of the three uncovered attestation modules inside a CODEOWNERS-covered test file, so changing them also changes an owner-reviewed file. It is retired once the CODEOWNERS line exists. |
| G01b, G01c | `todo` tests that state the desired coverage. |

**Limit.** These tests protect only where they run. `validate-attestation*.test.mjs` is **not** in `ci.yml` until G6, so before then the owner's local run is the only place they run.

**Fix needing owner action.** Add `/backend/src/knowledge/attestation/ @hptbee`; adoption package step 2 already prepares it. Decide coverage for the two GAP-P1-03 helpers. Enable and verify the Code Owners ruleset.

### 3.3 Structural residual (GAP-P1-04)

The enforcer runs the **head's** code against the base's data. Even with complete CODEOWNERS coverage, the control is therefore owner review of the code change, not the check itself.

A G6 wiring option that removes this dependency is to run the enforcer and its modules **from the base revision**: check out the base, then point the enforcer at the head tree. That is a wiring design decision for the owner and is not implemented here.

## 4. Review-evidence checks

When `ACTIVE`, every appended decision needs exactly one recorded-mode attestation at `attestationPath(...)`. The checks are:
- the report sha256 binding (`ATTEST_REPORT_HASH_MISMATCH`, E08);
- no retroactive attestation (E07);
- the set and immutability checks.

**By design, CI does not verify the transcript.** It emits a `NOTE … ATTEST_TRANSCRIPT_NOT_VERIFIED` and still passes (E03, E10). A well-formed but fabricated attestation therefore passes the hosted enforcer, and only the owner's local `validate-attestation.mjs` run with the transcript catches it.

That is the stated design (`enforcement.transcriptVerification: "owner-local-cli"`), not a defect. The owner should know that a hosted `ACTIVE … PASSED` is **not** evidence that a review occurred. No channel exists for provider confirmation (`BLOCKED`).

## 5. Release-builder isolation (confirmed)

| Test | What it confirms |
| --- | --- |
| C01 | No release entry point (builders, checker, runtimes, routes) reaches `backend/src/knowledge/attestation/`, and no other source names it. |
| C04, C05 | Builders and the checker cannot see attestations. |
| C06 | Builder `--check` output is byte-identical with attestations present. |
| E12 | The enforcer and the policy module use no write API, and the CLI spawns only `git rev-parse`. |

All passed locally (§6). C01's scan follows only literal import specifiers; a computed dynamic `import()` would escape it. None exists today.

## 6. Commands and results (local, Windows, Node 22.23.2, baseline `3ea8ec01` plus this branch)

| Command | Result |
| --- | --- |
| `node --test scripts/release/validate-attestation-enforce.test.mjs scripts/release/validate-attestation.test.mjs scripts/release/validate-attestation-compat.test.mjs` | 91 tests: 89 pass, 0 fail, 2 skipped (symlink tests: symlinks are not permitted on this host) |
| `node --test scripts/release/validate-attestation-governance.test.mjs` | 9 tests: 5 pass, 0 fail, 4 `todo` (G01b, G01c, G04b, G04c fail as expected, which confirms GAP-P1-01, -02 and -03) |
| Scratch demonstration (§3.1) | Matches the table in §3.1 |

**Not verified:**
- hosted CI (`NOT_RUN`: Actions disabled, and instructed not to run it);
- whether the Code Owners ruleset or branch protection is enabled (`UNKNOWN`);
- symlink cases E10b and T50 on this host (skipped).
