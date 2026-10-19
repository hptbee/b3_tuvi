# Validation

Run by the Lead on Windows 11 with Node 22.23.2, from the repository root, on branch `claude/citation-adjudication-readiness`.

**Order.** This file was written **before** `freeze-research.mjs`, because frozen files cannot be rewritten afterwards. Results produced after the freeze are reported in the pull request description, not here.

**What a pass means.** A pass shows structural, coverage, status and licensing integrity. It is not human review, source verification or release authorisation.

## Packet checks (pre-freeze, final content)

| Check | Command | Result |
| --- | --- | --- |
| Packet validator, copyright guards off | `node docs/knowledge/research/citation-readiness-v1/validate-citation-readiness.mjs` | PASSED |
| Packet validator, copyright guards on | the same, with `B3_T1_TEXT` and `B3_V1_TEXT` set to the external T1 and V1 text layers (not committed) | PASSED (T1, V1) |
| Validator tests | `node --test docs/knowledge/research/citation-readiness-v1/validate-citation-readiness.test.mjs` | 6 pass, 0 fail |
| Matrix reproducibility | `node docs/knowledge/research/citation-readiness-v1/build-matrices.mjs --check` | `matrices reproduce` (from both the repo root and the packet directory) |
| Worker self-checks | `node …/repin-adjudication/counts.mjs`, `…/quotation-classification/counts.mjs`, `…/source-review-readiness/counts.mjs` | all exit 0 |
| Doc links | `node scripts/check-doc-links.mjs` | PASSED (739 markdown files) |
| Whitespace | `git diff --check` (packet staged with intent-to-add) | clean |
| Research CI, base-anchored | `RESEARCH_CI_BASE=$(git rev-parse origin/main) node scripts/research/validate-research.mjs` | PASSED: problems 0; new packet validated: `citation-readiness-v1` |
| Freeze, pre-freeze | `node scripts/research/freeze-research.mjs --check` | wouldAdd 33, changedExisting 0 (this packet not yet frozen, as expected) |

## What the packet validator enforces

- **Required files and format.**
  - All Lead files and the six worker READMEs exist.
  - Every file is LF with a trailing newline.
  - Every JSON file parses.
  - No PDF or image is committed.
- **Claims.**
  - Nothing claims SOURCE_VERIFIED or expert/human approval.
  - Nothing sets RELEASE_AUTHORIZED or releaseAuthorized.
- **Coverage.**
  - The 1,982 quotation ids match the v3 inventory one-to-one, and each has a strategy and a rule.
  - There are 137 re-pin entries, of which 37 are flagged.
- **Status.**
  - 19 Source Review candidates; none is eligible.
  - No c7 or c9 gate is recorded MET.
  - No SA decision table selects an outcome.
- **Reproducibility.** Both matrices are byte-identical to a fresh build, and every worker's `counts.mjs` exits 0.
- **Canonical index unchanged.** The index invariant holds: 187 records, 167 contextual cells, 1 located-only cell, 41 compared cells including disputed ones.
- **Copyright guard** (optional, external text layers):
  - Fails on any 16-character run shared with T1 or V1, after allow-listed star, formation and bibliography names are removed.
  - The bounded follow-up review's separate scan found 27 distinct hits, all names.

## Merge with `main`

`main` advanced after this branch was cut (PR #102, the read-only citation remediation planner). It was merged into this branch; the merge was clean.

PR #102 changed two files that C1 pins as inputs: `scripts/research/validate-research.mjs` (a 16 MiB `maxBuffer` for `git cat-file`) and `scripts/research/README.md` (a pointer to the planner). The Lead updated those two pins in `quotation-classification/` (README table and `REMEDIATION_MATRIX.json` `inputs`); no row or classification changed. Because this packet is not yet on `main`, its freeze entries were regenerated from `main`'s manifest after that update.

## Research CI regression tests (local, Windows)

Commands, run on the merged tree:

- `node --test scripts/research/validate-research.test.mjs scripts/research/audit-integrity.test.mjs scripts/research/wave2-integrity.test.mjs`
- `node --test scripts/research/citation-remediation/planner.test.mjs scripts/research/citation-remediation/plan.integration.test.mjs` (main's new CI step): 22 tests, 21 pass, 0 fail.

The first command's results are given in the pull request description, because they depend on the committed and frozen state this file is part of. Before the merge (branch base `426a680`) it gave 62 tests, 60 pass, 2 fail:

- **`spawnSync git ENOBUFS`** in "valid current research state passes against the real base". This came from `validate-research.mjs` reading v3's 2,491,502-byte `QUOTATION_INVENTORY.json` with Node's default 1 MiB buffer. `main`'s PR #102 fixes it; this packet did not change any validator.
- **The known local test** "real base-anchored CLI rejects manifest-blessed in-place evidence that baseline accepted".
  - Its temporary clone is checked out with CRLF (`core.autocrlf=true`), so packet validators, including this one, report `CR line ending`.
  - The local-only wave-2 check reports `Research packet lacks validator: knowledge-wave-2`.
  - This depends on the Windows checkout. Hosted CI runs on Linux.

## Hosted CI, first run

Hosted CI (Linux) failed "real base-anchored CLI rejects manifest-blessed in-place evidence that baseline accepted" with `FAIL quotation-classification/counts.mjs failed (exit 1)`. That test runs an older baseline `validate-research.mjs` inside a clone, so C1's pin of that file drifted. C1's `counts.mjs` now reports drift of its two research-CI tooling pins (`validate-research.mjs`, `scripts/research/README.md`) as a warning; drift of any other input, including every binding source, still fails. No validator was weakened and no frozen file on `main` was changed.

## Not claimed

- **Hosted CI.** It has not run for this branch at the time this file was written.
