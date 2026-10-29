# 168-cell P2 coverage ledger (M3 task 1)

Research only, at baseline `3f9f01a46835e42c9a6307143c30afc1aa2fdccd`. This packet implements task 1 of [MASTER_ROADMAP M3](../../../planning/MASTER_ROADMAP.md#m3--per-cell-p2-coverage-pri-1-critical-path-for-user-value). It records, for each of the 168 cells (14 major stars × 12 function palaces), states that are already recorded in committed artifacts, together with an exact evidence pointer for each state.

- No meaning is written, inferred, summarised or filled in from general astrology knowledge.
- A cell without evidence is recorded as such.
- `method: NONE`, `releaseAuthority: NONE`, `scope: RESEARCH_ONLY`.
- No runtime, release artifact, reviewer registry, owner decision or frozen packet is changed.
- **168 tracked cells is not 168 readings.**

## Files

| File | Role |
| --- | --- |
| [ledger-method.authored.json](ledger-method.authored.json) | Authored axis vocabulary and rules, input paths, and LF-normalised SHA-256 pins of every input |
| [build-ledger.mjs](build-ledger.mjs) | Deterministic generator; `--check` fails when a pin changed or a generated file is stale |
| [cell-ledger.generated.json](cell-ledger.generated.json) | One entry per cell, in canonical order (palace order × catalog star order) |
| [summary.generated.json](summary.generated.json) | Counts per axis, per star and per palace |
| [validate-ledger.mjs](validate-ledger.mjs) | Research CI validator: pins, regeneration, canonical identity, vocabulary, and resolution of every pointer |
| [validate-ledger.test.mjs](validate-ledger.test.mjs) | node:test: independent recomputation of the counts (positive); tampered pointer, path, value, pin and state (negative) |

Reproduce from the repository root:

```sh
node docs/knowledge/research/v3-p2-cell-coverage-ledger/build-ledger.mjs --check
node docs/knowledge/research/v3-p2-cell-coverage-ledger/validate-ledger.mjs
node --test docs/knowledge/research/v3-p2-cell-coverage-ledger/validate-ledger.test.mjs
```

## Identity

- Stars: `listCatalogStars()` with `category === 'chinh_tinh'` (`backend/src/engine/starCatalog.js`).
- Palaces: `PALACE_FUNCTION_ORDER` (`backend/src/engine/palaceCatalog.js`).
- Cell id: `<palaceId>:<starId>`, the same form as `KNOWLEDGE_RECORD_INDEX.json`.
- The validator also checks that both sets equal the stars and palaces of the batch-2 navigation index.

## Axes

The axes are independent. They are not a disjoint sum and must never be combined into one completion percentage. The exact rules are in the method file.

| Axis | Recorded from | States |
| --- | --- | --- |
| `SOURCE_LOCATED` | `KNOWLEDGE_RECORD_INDEX.json` `/cells`, `/records` and each record file | `LOCATED`, `NOT_LOCATED` |
| `NAVIGATION_LITERAL` | batch-2 `major-star-palace-index.json` `/cells` (literal string location in one pinned witness) | verbatim batch-2 status |
| `UNIT_AUTHORED` | `v3-p2-ref001-star-specs/star-specs.json` `/units` with this `starId` and `palace` | `AUTHORED`, `NONE` |
| `EXECUTABLE` | per-unit runtime-corpus disposition in `v3-p4-palace-meaning-coverage/coverage.authored.json` `/units`. The cell state is an any-unit aggregation, with exact per-cell `unitDispositions` counts. `encodeStatus READY` is counted separately. | `ANY_UNIT_EXECUTABLE`, `ANY_UNIT_EXECUTABLE_WITH_UNRESOLVED_OPERANDS`, `ALL_UNITS_BLOCKED`, `NO_UNITS` |
| `DISPUTED` | KRI `CONFLICTING`; record `contradicts[]`; relation ruling `R-P2-2` anchors; `RB-607`; unit convention `SCOPE-1`; unit blocker `D-8a`; unit `expected.result CONTESTED` | `DISPUTED`, `NONE_RECORDED` |
| `NO_SOURCE` | `SOURCE_LOCATED` plus `NAVIGATION_LITERAL` | `KRI_CONTEXTUAL_RECORD`, `NAVIGATION_LITERAL_ONLY`, `NO_SOURCE` |
| `UNRESOLVED` | per unit: `expected.result` UNRESOLVED/CONTESTED, `encodeStatus` other than READY, `blockers[]`, runtime disposition other than EXECUTABLE | `OPEN_ITEMS`, `NONE_RECORDED`, `NOT_ASSESSED_NO_UNITS` |
| `RELEASED` | `backend/src/knowledge/v3Release/v3-release.v1.json` and `backend/src/knowledge/contextualRelease/contextual-release.v1.json` candidates, `publication === 'released'` | `RELEASED`, `NOT_RELEASED` |

Each pointer is `{path, pointer, assert}` or `{path, pointer, equals}`. `pointer` is an RFC 6901 JSON pointer into the committed file. The validator fails unless the target exists and every asserted field (or the scalar value) matches. A record id alone is never trusted: the asserted state is checked too.

## Results at this checkpoint

Counts are cells out of 168, from [summary.generated.json](summary.generated.json):

| Axis | Count |
| --- | --- |
| `SOURCE_LOCATED` | 167 `LOCATED`; 1 `NOT_LOCATED` (`tai_bach:that_sat`) |
| `NAVIGATION_LITERAL` | 159 `PASSAGE_LOCATED`, 5 `COMPARED`, 2 `CONTEXT_MAPPED`, 2 `CONFLICTING` |
| `UNIT_AUTHORED` | 14 `AUTHORED`; 154 `NONE` |
| `EXECUTABLE` (any-unit aggregation) | 11 `ANY_UNIT_EXECUTABLE`, 3 `ANY_UNIT_EXECUTABLE_WITH_UNRESOLVED_OPERANDS`, 0 `ALL_UNITS_BLOCKED`, 154 `NO_UNITS` |
| `DISPUTED` | 27 `DISPUTED`; 141 `NONE_RECORDED` |
| `NO_SOURCE` | 167 `KRI_CONTEXTUAL_RECORD`; 1 `NAVIGATION_LITERAL_ONLY` (`tai_bach:that_sat`); 0 `NO_SOURCE` |

`ANY_UNIT_EXECUTABLE` means that at least one unit in the cell is executable. It does not mean the whole cell is. Always read the state together with the per-cell `EXECUTABLE.unitDispositions` counts. Units in the 14 authored cells:

| Unit disposition | Units (of 86) |
| --- | --- |
| `EXECUTABLE` | 34 |
| `EXECUTABLE_WITH_UNRESOLVED_OPERANDS` | 39 |
| `BLOCKED_MIGRATION` | 11 |
| `BLOCKED_SOURCE` | 2 |

Mixed cells, for example:
- `menh:thien_phu`: 2 executable, 14 with unresolved operands, 4 `BLOCKED_MIGRATION`.
- `tu_tuc:thien_co`: 3 executable, 1 with unresolved operands, 2 `BLOCKED_SOURCE`.

Per-star and per-palace unit disposition totals are in the summary (`perStar.*.unitDispositions`, `perPalace.*.unitDispositions`).
| `UNRESOLVED` | 14 `OPEN_ITEMS`; 154 `NOT_ASSESSED_NO_UNITS` |
| `RELEASED` | 0 `RELEASED`; 168 `NOT_RELEASED` |

Dispute signals, in cells (one cell may carry several):

| Signal | Cells |
| --- | --- |
| `RECORD_CONTRADICTION_FLAG` | 20 |
| `CONFLICTING` | 7 |
| `D-8a` | 6 |
| `SCOPE-1` | 6 |
| `R-P2-2` | 2 |
| `RB-607` | 1 |
| `CONTESTED` | 1 |

Units and candidates:
- Ref001 units: 119 in total; 86 in the 14 authored major cells; 33 outside the 168 cells (supporting stars, or a null `starId` for palace-level clauses).
- 30 of the 86 have `encodeStatus READY`.
- Release candidates: 165 map to major cells (4 V3, 161 contextual); 0 are released; none is unmapped.

Reconciliation with the stated baseline:
- 167/168 located: confirmed. The missing cell is Thất Sát × Tài Bạch.
  - The batch-2 navigation index still records that cell as `PASSAGE_LOCATED` (J2 lines 639, 642), a literal string location only.
  - That is why its `NO_SOURCE` state is `NAVIGATION_LITERAL_ONLY` rather than `NO_SOURCE`. It does not make the cell contextually researched.
- 14 cells with Ref001 units: confirmed.
- 0 released V3: confirmed. The contextual library also has 0 released.

## Runtime cross-check (one-time, local)

`EXECUTABLE` copies the committed observation in `coverage.authored.json`, taken at baseline `7a0c115d`. No file under `backend/src/knowledge/semantics/interpretationV3/` that feeds P2 changed between that baseline and this one; only temporal files changed (commits `57f558e3`, `58dc81d4`).

On 2026-10-29, after a local `npm ci` in `backend/`, `loadP2ExecutionCorpus()` from `p2Corpus.js` returned a disposition for all 119 units, and every one equalled the committed observation (0 missing, 0 mismatched).

Research CI runs without `npm ci`, so this cross-check is not repeated there. Instead, the pins on `p2Corpus.js`, `p2Encoding.js` and `palaceDossiers.js` make any later code change fail `--check` while this packet is new.

## Limitations

- **Checkpoint-bound.** The pins include the mutable `KNOWLEDGE_RECORD_INDEX.json` and backend files. After merge the packet is frozen and is not re-run, like other packets. A later ledger is a new packet.
- **Not coverage of meaning.**
  - `LOCATED` means a persisted research record exists. It is not source authentication, rights clearance, expert review or a reading.
  - `EXECUTABLE` means the unit is evaluable by the private P2 corpus, which is locked to the 119 Ref001 units. It does not mean P2 runs on arbitrary charts.
- **Unit-to-cell mapping is mechanical**, by each unit's recorded `starId` and `palace`.
  - Example: `CSI-v1-tu_vi-phu_the-06` quotes the Phá Quân entry but is recorded under `tu_vi`, so it counts in `phu_the:tu_vi`.
  - `R-P2-2` is attached to both anchored cells (`phu_the:tu_vi`, `phu_the:pha_quan`), as the ruling's `anchors` state.
- **Dispute signals are copied, not adjudicated.**
  - `SCOPE-1` and `D-8a` mark open convention or owner choices, not contradictions between sources.
  - `NONE_RECORDED` is not proof of agreement.
  - Other conventions and owner decisions (for example D-1 brightness) appear under `UNRESOLVED`, not `DISPUTED`.
- **Excluded evidence.**
  - Sprint Z candidates (`Z-HD-*`, `Z-TB-*`) in the P4 coverage packet have no canonical unit id and are not counted as units.
  - The general per-star library (`star-release.v2.json`, 1/14 released) is not cell-scoped and is excluded from `RELEASED`.
  - Per-condition coverage is shown only through the listed units. The ledger adds no condition taxonomy.
- **No all-source absence.** `NO_SOURCE` is scoped to the searched corpus of the cited indexes. One witness family is used throughout.
