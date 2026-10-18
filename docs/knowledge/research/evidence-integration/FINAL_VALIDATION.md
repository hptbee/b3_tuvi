# Final validation

## Executed locally (Windows checkout with LF via worktree config; Node 22), against base `7f2731e`

| Check | Command | Result |
| --- | --- | --- |
| Research CI regression tests | `node --test scripts/research/validate-research.test.mjs` | 23/23 pass |
| Research integrity, base-anchored | `RESEARCH_CI_BASE=7f2731e… node scripts/research/validate-research.mjs` | PASSED: 1,686 frozen files, 185 records, 180 comparisons, new packet `evidence-integration` validated (4 checks), 0 problems |
| Every in-scope file frozen | `node scripts/research/freeze-research.mjs --check` | exit 0 (nothing unfrozen, nothing changed) |
| Checkpoint 1 packet validator and tests | `validate-checkpoint1.mjs`, `validate-checkpoint1.test.mjs` | pass |
| Checkpoint 2 packet validator and tests | `validate-checkpoint2.mjs`, `validate-checkpoint2.test.mjs` | pass (13 packet tests in total) |
| Docs link check and its tests | `node scripts/check-doc-links.mjs`, `.test.mjs` | pass |
| Browser routing tests (unchanged script, reused by research CI) | `node .github/scripts/browser-test-scope.test.mjs` | pass |
| Whitespace | `git diff --check` | clean |
| Historical replay | `node scripts/research/replay-checkpoint.mjs docs/knowledge/research/knowledge-first-batch-36` | Batch 36 validator passes at `068ac0c` |
| End-to-end attack reproduction | New `evidence.json` blessing a modified `sources.json`; manifest addition with the modified hash | Both now FAIL. The working tree was restored byte-identically afterwards. |
| Claim invariants | Inside the research validator and Checkpoint 2 | 14/14 pinned, approved, withheld, `expertVerified: false`; registry, decisions and spans unchanged |

## Not executed locally

- **Backend and frontend test suites:** no backend or frontend file changed. GitHub Actions runs them as usual.
- **The GitHub Actions workflow itself:** results exist only after the push. This file does not claim CI passed. See the PR checks.
- **Batch 2–36 validators against the current tree:** they are checkpoint-bound and fail on any later `main` by design (see [scripts/research/README.md](../../../../scripts/research/README.md)). Batch 36 was replayed at its own commit instead.

## Scope verification

Changed since base `7f2731e`:
- `docs/knowledge/research/evidence-integration/**` (new packet);
- `scripts/research/**` (new);
- `.github/workflows/ci.yml` (new `research` job);
- `docs/README.md` and `docs/planning/ROADMAP_KNOWLEDGE_RESEARCH.md` (appended entries).

No file under `backend/`, `frontend/`, the engine, `docs/knowledge/interpretation-*`, `docs/knowledge/passages`, `docs/knowledge/sources.json`, `docs/knowledge/decisions`, `KNOWLEDGE_RECORD_INDEX.json` or any earlier research packet changed.
