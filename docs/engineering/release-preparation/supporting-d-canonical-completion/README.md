# Thái Tuế, Quan Phù and Thiếu Âm: bounded canonical successors

Baseline main: `3ce47e802e9eea91f53247219981e5d20055b485` (#410 merged).
Main has 39 canonical supporting records; this branch appends three for **42/79**,
all WITHHELD. No editorial review, approval or publication is performed here.
The [original proposals](../supporting-cohort-d-followup/drafts.authored.json)
remain unchanged. Existing 39 complete records, source definitions, ledger
entries and release entries are checked against [baseline hashes](baseline.json).

| Star | Source scope | Placement | Canonical branch state | Editorial input |
| --- | --- | --- | --- | --- |
| Thái Tuế `thai_tue` | Tân Biên §3.58, parsed lines 1431–1443 | Natal year-branch ring, offset 0, forward for both sexes | WITHHELD / AI_NO_DECISION | BLOCKED_FULL_ORIGINAL_CONTEXT |
| Quan Phù `quan_phu_f9` | §3.60, parsed lines 1452–1461 | Same natal ring, offset 4 | WITHHELD / AI_NO_DECISION | BLOCKED_FULL_ORIGINAL_CONTEXT |
| Thiếu Âm `thieu_am` | §3.59, explicit individual alternative only, lines 1449–1451 | Same natal ring, offset 3 | WITHHELD / AI_NO_DECISION | BLOCKED_FULL_ORIGINAL_CONTEXT |

## Evidence and limits

[Registration](registration.json) binds minimal literal anchors to the full
parsed-section and clause hashes, original parser line ranges, UTF-8 offsets and
local source hashes. The Thiếu Âm alternative clause is retained completely;
its shared header/core and the separate bright-Nhật clause are not assigned to
Thiếu Âm. Khoa remains an unresolved transformation operand. All predicates are
source prose; no contextual execution or new school convention is activated.
Quan Phù is distinct from `quan_phu_1ee7` (Quan Phủ), and annual identities are
excluded. Source punctuation is not converted to invented AND/OR semantics.
Vietnamese meanings and their adverse qualifications are preserved from the
original drafts; only obsolete process limitations and the editorial version
change.

The PDF's freshly inspected **parsed text** supports the mapping. Raw PDF
downloads returned HTTP 403; no raw-PDF hash or page image was verified in this
session. A historical raw-PDF hash is not presented as freshly verified.
Source authentication and rights remain UNRESOLVED. Related Tân Biên excerpts
are one textual witness, not independent corroboration.

The full source observation is private and ignored. Given that observation,
reproduce parsed text integrity with:

```sh
node scripts/research/verify-supporting-d-capture.mjs .b3/completion/parsed-t1-observation.json
```

This verifies text/offset integrity only. Tiny anchors plus full-clause hashes
are **not** complete editorial review input. [Intake](intake.json) therefore
records `BLOCKED_FULL_ORIGINAL_CONTEXT`, even though canonical integrity and
regression pass. The canonical audit classifies these three as SOURCE_BLOCKED
and excludes them from editorial batches. Dry-run preparation reports the
blocker; actual bundle writing refuses it. No complete review bundle has been
issued and no registered review may be inferred from this engineering/source
review.

## Handoff to Claude

Obtain and inspect each complete original section, preserving all conditions,
adverse lists and the shared-versus-individual boundaries above. Bind that
complete evidence through a reviewed successor to the existing review tooling
before removing the input-readiness block; merely changing a flag or approving
the anchors is insufficient. Recalculate the exact current bundle hash, then
perform the genuine eligible registered editorial review with real provenance.
Any content revision needs a new digest and the normal revision lifecycle.
Only the existing release evaluator can subsequently authorize publication.
Authentication and rights claims require their own genuine evidence.

The supporting router/profile and revision parser now accept the existing
digit-bearing catalog ID without stripping its suffix. Runtime membership still
uses the exact registered cohort, so guessed IDs, Quan Phủ and encoded aliases
remain unavailable. No reviewer authorization or release-policy rule changes.

## Verification checkpoint

Implementation tree tested: `1b0379bc59269790ce5f44322bc6c6936f11de69`,
rebased on main `bff78e83cb9da90c0b76bb86b53d9f57a76ad691`.

| Executed check | Result |
| --- | --- |
| Optimized backend `runPool`, four workers, 30 registered supporting/release/revision files | Exit 0; 185 tests pass; `RESULT null`. Not the full backend suite. |
| `node --test backend/test/supportingDCompletion.test.mjs backend/test/supportingReleaseAudit.test.mjs` | Exit 0; 9 pass, also independently rerun by the engineering reviewer. |
| Current-source observation verifier above | Exit 0; three records; parsed-text integrity only. |
| `buildStarRelease.mjs --check`, `buildV3Release.mjs --check`, `buildContextualRelease.mjs --check` | Exit 0 each. |
| `check-star-ledger.mjs`, `validate-research.mjs` with `RESEARCH_CI_BASE=bff78e83cb9da90c0b76bb86b53d9f57a76ad691`; `freeze-research.mjs --check` | Exit 0 each; no frozen modifications. |
| Frontend `npm test -- --maxWorkers=2 --minWorkers=1` | Exit 1: 86/87 files, 1263 tests pass; fixture startup deadline prevents 63 tests from running. No assertion failed and no timeout was weakened. |
| Isolated unchanged `ChartReadings.http.integration.test.jsx`, one worker | Exit 0; all 63 previously unexecuted cases pass. This does not relabel the full run PASS. |
| Same three V3 frontend control files on pristine main | Exit 0; 69/69 pass. Six failures on the older 3ce47e80 run were resolved by upstream main changes. |
| `node --test frontend/scripts/v3-preview-security.mjs`; frontend `npm run lint`; `node scripts/check-doc-links.mjs`; `git diff --check` | Exit 0; isolation 7/7. |

Full-run startup variability remains an operational limitation, separately owned
by the test-stabilization work. Independent source/domain and engineering/security
reviews found no unresolved HIGH/MEDIUM issues; the incomplete editorial-input
finding was fixed and re-reviewed. Neither review is a registered publication
review. No Docker, deployment, hosted CI or browser E2E was run.
