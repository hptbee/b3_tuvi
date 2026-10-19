# Validation

Run by the Lead on Windows 11 with Node 22.23.2, from the repository root, on branch `claude/human-review-preparation-v1`. The branch is based on `main` with `1db2b46` (PR #104) merged in.

**Order and limits.**
- This file was written **before** the final freeze, because frozen files are never rewritten.
- The regression suites were run on a local trial freeze. It was identical to the final tree except for this file and its manifest hash, and was reset before anything was pushed.
- Results that can only exist after the final commit are in the pull request description: the simulated push and pull-request CI events, and hosted CI.
- A pass means structural, status, cross-reference and licensing integrity. **It is not human review, a panel decision, source verification or release.**

## Packet checks (final content)

| Check | Command | Result |
| --- | --- | --- |
| Packet validator, copyright guards off | `node docs/knowledge/research/human-review-preparation-v1/validate-human-review-preparation.mjs` | PASSED |
| Packet validator, copyright guards on | the same, with `B3_T1_TEXT` / `B3_V1_TEXT` set to the external T1 and V1 text layers (not committed) | PASSED (T1, V1) |
| Validator tests | `node --test …/validate-human-review-preparation.test.mjs` | 10 pass, 0 fail |
| Priority matrix | `node …/build-priority-matrix.mjs --check` | matrix reproduces: 92 rows, eligibleCandidates 0 |
| Worker self-checks | `node …/<worker>/counts.mjs` for all nine workers | all exit 0. R3, R5 and R6 runtime checks run strictly while the recorded backend hashes match. |
| Doc links | `node scripts/check-doc-links.mjs` | PASSED (779 markdown files) |
| Whitespace | `git diff --check` | clean |
| Research CI, base-anchored | `RESEARCH_CI_BASE=$(git rev-parse origin/main) node scripts/research/validate-research.mjs` | PASSED: problems 0; new packet validated: `human-review-preparation-v1` |
| Freeze, before the final freeze | `node scripts/research/freeze-research.mjs --check` | wouldAdd 70, changedExisting 0 |
| Citation-remediation planner tests (main's CI step) | `node --test scripts/research/citation-remediation/planner.test.mjs …/plan.integration.test.mjs` | 22 tests: 21 pass, 1 skipped, 0 fail |

## What the packet validator enforces

- **Files and format.**
  - Every required Lead file and all nine worker READMEs exist.
  - Every file is LF with a trailing newline, and all JSON parses.
  - No image or PDF is present, and no validator-named file sits inside a worker directory.
- **No forbidden claims.**
  - Not allowed anywhere: `selected`, `chosen`, `approved`, `verified`, `eligible` or `outcomeSelected` set to true; a non-null `selectedOutcome`; SOURCE_VERIFIED, HUMAN_VERIFIED, EXPERT_APPROVED, RELEASE_AUTHORIZED or `releaseAuthorized` set to true or YES; a `newStatus` of MET.
  - In the Lead Markdown: no positive status claims, no Han run longer than 4 characters (except the book title), and every decision id named must resolve to a matrix row or alias.
- **States.** Every `*_PENDING` state in worker JSON is in the contract vocabulary.
- **Gates.** Every gate in both dossiers equals `citation-readiness-v1/source-review-readiness/READINESS.json`. None is MET, and no candidate is eligible.
- **Priority matrix.**
  - It reproduces from the worker data, and canonical ids are unique.
  - Every batch-1 requirement and every dependency resolves.
  - Every pending row has a decision owner, and every role is in the vocabulary.
- **Self-checks.** Every worker `counts.mjs` exits 0.
- **Canonical index unchanged:** 187 / 167 / 1 / 41. This packet adds no canonical records.
- **Copyright guard** (optional): fails on any 16-character run shared with T1 or V1, after allow-listed names are removed.

## Research CI regression tests (local trial freeze)

The commands are the three regression test files: `node --test scripts/research/validate-research.test.mjs scripts/research/audit-integrity.test.mjs scripts/research/wave2-integrity.test.mjs`.

| Checkout mode | Result |
| --- | --- |
| LF, emulating hosted Linux (`core.autocrlf=false` via `GIT_CONFIG_*`) | **63 tests, 63 pass, 0 fail** |
| Windows default (`core.autocrlf=true`) | 63 tests, 62 pass, **1 fail**: "real base-anchored CLI rejects manifest-blessed in-place evidence that baseline accepted" |

**The Windows failure.** The test's temporary clone is checked out with CRLF line endings.
- Every packet validator reports `CR line ending`: knowledge-wave-3, wave-3.1, source-reproducibility v1/v2/v3, citation-readiness-v1 and this packet.
- The local-only wave-2 check also reports a missing validator.
- The same test passes with LF line endings, so the failure depends on the Windows checkout. It is not caused by packet content.

**Before the freeze**, the same test also failed under LF, at `freeze-research.mjs --check` inside the clone (`validate-research.test.mjs:379`), because this packet was not yet frozen. After the trial freeze it passed.

## Reviews

| Review | Scope | BLOCKER | MAJOR | Outcome |
| --- | --- | ---: | ---: | --- |
| V1 (sources and textual accuracy) | R2–R6 | 0 | 1 | Fixed |
| V2 (conditional semantics and Source Review) | R2, R3, R6–R9 | 0 | 4 | All fixed |
| V3 (rights, provenance, integrity) | R1, R4, R5, R7–R9 | 0 | 1 | Fixed |
| V3 follow-up (bounded) | MAJOR fixes, 9 spot-checked minors, Lead integration | 0 | 2 | All 6 earlier MAJORs confirmed fixed. The 2 new Lead MAJORs and 6 minors are fixed. |

Details are in [CROSS_AGENT_RECONCILIATION.md](CROSS_AGENT_RECONCILIATION.md) and [FINAL_ASSESSMENT.md](FINAL_ASSESSMENT.md).

## Not claimed

- **Hosted CI.** It had not run for this branch when this file was written.
- **H1.** It has no text layer, so H1 leakage was checked only indirectly.
- **Qing leakage.** The scan covers only the WS1, WS2 and WS3 wikitexts.
