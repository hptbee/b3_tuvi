# Final check results (source reproducibility v2)

This file records the final run. `VALIDATION.md` was frozen before the final run, and frozen entries are never rewritten, so the results are kept here as a separate, append-only file.

| Check | Result |
| --- | --- |
| `validate-source-reproducibility-v2.mjs` | PASSED |
| The same, with `B3_T1_TEXT` set to the regenerated layer (the T1 copyright guard) | PASSED. Five proper names are allow-listed: the author's pen name and four formation identities. |
| `validate-source-reproducibility-v2.test.mjs` | 8/8 |
| `build-matrix.mjs --check` | the matrix and the inventory reproduce |
| `supporting-scratch/counts.mjs` | exit 0 |
| `regenerate-t1-text-layer.py` | PDF and text-layer hashes OK |
| `scripts/check-doc-links.mjs` | PASSED (706 files) |
| `RESEARCH_CI_BASE=$(git rev-parse origin/main) validate-research.mjs` | 0 problems; packetChecks 2 |
| `freeze-research.mjs` | 32 entries appended, changedExisting 0. `--check` then reports wouldAdd 0. |
| `git diff --check`, and CR in packet files | clean; no packet file contains a CR |
| Scope | Only packet files and the frozen manifest changed. backend/ and frontend/ are unchanged on this branch; the only backend changes are PR #99's, which arrived through the merge with main. |
| Research tests (`validate-research`, `audit-integrity`, `wave2-integrity`) | 61/62. **Test 48 fails locally.** |

**Why test 48 fails locally.** This is recorded here rather than ignored.

The test clones HEAD into a temporary directory and runs the cb499ce validator against the clone. This repository has `core.autocrlf=true`, so on this Windows machine the clone checks out with CRLF line endings. The failure output contains:

- 51 `CR line ending` failures, all coming from the packet validators the Lead wrote, which reject CR. These are the Wave 3, Wave 3.1 and v2 validators.
- One `Research packet lacks validator: knowledge-wave-2`, which also occurs only locally.
- The `Packet check failed` lines that follow from these.

The committed blobs are LF; R2 checked every blob in every commit. Hosted CI on Linux did not show the CRLF lines for Waves 3 or 3.1. **Hosted CI has not yet run on this branch**, so its result must be checked before this PR is marked ready.

