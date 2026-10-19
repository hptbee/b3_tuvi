# Wave 3.1 baseline and shared contract (Lead, CP0)

## Baseline (verified on `origin/main` = `e76c252`)

`origin/main` includes PR #89 (Wave 3) and PR #90 (Codex UI/UX).

| Measure | Value | Source |
| --- | --- | --- |
| Canonical research records | 187 | `KNOWLEDGE_RECORD_INDEX.json` metrics.persistedRecords |
| Contextual cells | 167/168; 1 locator-only (Thất Sát × Tài Bạch) | contextualCells, locatedOnlyCells |
| Compared cells, including disputed | 41/168 | comparedCellsIncludingDisputed |
| Cells with contradiction flags | 20 | cellsWithContradictionFlags |
| Contextual cells with no COMPARED/CONFLICTING record | 126 | derived from `cells[].researchStatesObserved` |
| Formation identities / Wave-3 triaged observations / predicate proposals | 63 / 167 / 45 | `knowledge-wave-3/formation/` |
| Unresolved dispositions / withheld internal claims | 20 / 14 | `evidence-integration/` |
| Source Review candidates eligible | 0 of 19 | `knowledge-wave-3/temporal/SOURCE_REVIEW_CANDIDATES.json` |
| Human-verified Ming W1 readings | 0 | — |

## Counting contract

`comparedCellsIncludingDisputed` counts only **canonical records** whose research status is COMPARED or CONFLICTING (`knowledge-first-batch-3/validate.mjs:73`). This wave **must not** edit the canonical index or add records to it. The canonical metric therefore stays 41.

Comparisons made in this packet are counted separately, as `packetComparedCells`, and are never added to 41.

## Isolation

Wave 3 used the same approach. This wave uses one checkout and creates no worktree, following the owner's standing instruction.

Each agent writes only to its own directory:

- Agent A → `major-stars/`
- Agent B → `source-conflicts/`
- Agent C → `source-review/`

Agents run **no git commands**, not even read-only ones. The Lead commits each track and checks its scope, and owns `integration/`, the packet README and the packet validator.

## Status vocabulary

The six statuses below are never collapsed into one another.

| Status | Meaning |
| --- | --- |
| RESEARCH_COMPLETE | The research question in scope has an evidence-backed answer or an explicit unresolved state. |
| SOURCE_VERIFIED | **Not used for any W1 reading.** Reserved for human-verified witness text; currently none exists. |
| HUMAN_REVIEW_REQUIRED | The answer depends on a human paleographic or domain judgement. |
| ENGINEERING_READY | Specified precisely enough for Codex to implement *if* authorized. This is not authorization. |
| RUNTIME_CHANGE_AUTHORIZED | Always **NO** in this wave. Research cannot authorize. |
| PUBLIC_RELEASE_ALLOWED | Always **NO** in this wave. Release permissions are unchanged. |

## Evidence layers

Every substantive statement says which layer it rests on:

- an exact quotation, giving witness, edition and locator;
- an AI-only transcription (W1);
- independent corroboration, meaning a witness that is not a copy of the same text family;
- researcher inference;
- a runtime engineering observation (code path:line);
- human verification status, which is none for W1.

The witness labels are the same as in Wave 3. Qing copies (WS*, IZ3, W2) form one family. V1 and H1 are dependent sources. A second AI reading is not independent.

## Forbidden changes

- Engines, star placement, formulaV1, rulesV2 and runtime brightness values.
- Default profiles, `combinations.json`, `combination-research.json` and `sources.json`.
- The SQLite schema, `migrate.js`, `meaningRoutes.js` and meaning API responses.
- The canonical index, claims, dispositions, review decisions and release permissions.
- Every earlier packet, including Wave 2 and Wave 3.
- Existing validators and CI.

No fortune predictions or personalized conclusions are made. `expertVerified` is never set to true.

## Output contract (per track directory)

- `README.md` with a checkpoint status;
- JSON for every substantive matrix;
- `HUMAN_REVIEW_REQUESTS.md`, with IDs prefixed HW31-A, HW31-B or HW31-C;
- `CODEX_PROPOSALS.md`, which repeats nothing already in Wave 3 W3-* or PR #85/#86/#88;
- `SELF_CRITIQUE.md`.

All files are UTF-8 with LF line endings. Earlier evidence is cited by path:line, not copied. No file may be named `validate*.mjs` or `*.test.mjs`.
