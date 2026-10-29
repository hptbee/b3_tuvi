# M3 Mệnh batch 1: ledger review and authoring plan

Research only, at base `e476b531f1c3e7e6075ad18852d805893b578efe`. This packet prepares [MASTER_ROADMAP M3](../../../planning/MASTER_ROADMAP.md#m3--per-cell-p2-coverage-pri-1-critical-path-for-user-value) task 2 ("author units per cell, Mệnh first") for the 14 `menh:<star>` cells. It also reviews the merged [168-cell coverage ledger](../v3-p2-cell-coverage-ledger/README.md) (task 1).

- `method: NONE`, `releaseAuthority: NONE`, `scope: RESEARCH_ONLY`, `meaningAuthored: false`.
- No meaning, gloss, reading or interpretation is written. No unit is authored or encoded.
- No frozen file, runtime file, owner decision, reviewer registry or release artifact is changed. Corrections to the ledger are findings here only.
- Every statement about a cell is backed by an evidence pointer that the validator resolves.

## Files

| File | Role |
| --- | --- |
| [LEDGER_REVIEW.md](LEDGER_REVIEW.md) | Task A: findings on the ledger, by severity, with evidence pointers |
| [AUTHORING_PLAN.md](AUTHORING_PLAN.md) | Task B: priority, lanes, waves, the exact clause list per cell, predicate needs, engine-cast witness needs, blockers |
| [menh-batch.authored.json](menh-batch.authored.json) | Machine-readable plan: the 14 cells and the ledger findings. The two Markdown files render this file. |
| [validate-menh-batch.mjs](validate-menh-batch.mjs) | Deterministic validator, no network and no engine. Exports the segmentation, token flags, geometry, rubric and selection rules. |
| [validate-menh-batch.test.mjs](validate-menh-batch.test.mjs) | node:test: the plan validates; independent plain-fs recomputation of identity, spans and clause hashes; the placement formulas reproduce Ref001; 14 mutations are rejected |

Reproduce from the repository root:

```sh
node docs/knowledge/research/v3-m3-menh-batch-1/validate-menh-batch.mjs
node --test docs/knowledge/research/v3-m3-menh-batch-1/validate-menh-batch.test.mjs
```

## Method

1. **Identity.** The cells are exactly the 14 major stars × `menh`, in the frozen ledger's `starOrder`. The validator and the test both check this against the ledger file.
2. **Located passages.** For each cell:
   - every KRI record of the cell (`/cells`, `/records`) and its record-file entry;
   - every `sourceReferences` and `governingContext` span, re-hashed against the pinned J2 (`juan2-palace/foundational-single-star-packet/derived-juan2.txt`, file SHA-256 `b824c61e…`).

   All 16 Mệnh records verify.
3. **J2 layout.** Each star's Mệnh block is split into its literal layers:
   - heading;
   - prose;
   - the branch table;
   - verses under the 男命 heading;
   - verses under the 女命 heading.

   The 入限 lines are listed as excluded. They are time-limit verses, not natal (as each record already states). Every layout span is hash-pinned.
4. **Clause rows.** Each layer is segmented mechanically (see `clauseRowContract` in the JSON). Each row records:
   - the J2 line and its hash;
   - UTF-16 segment offsets and a clause hash;
   - an anchor of at most six characters;
   - literal-token flags;
   - an encodability class;
   - dependency tags;
   - predicate needs;
   - for table rows, the seats, the named co-hosts and the stems.

   The validator recomputes every row and fails on any difference.
5. **Seat geometry.** For table rows, the co-hosts present at each seat come from the placement formulas recorded in [INDEPENDENT_WITNESSES.md](../v3-p4-palace-meaning-coverage/INDEPENDENT_WITNESSES.md):
   - z is the Tử Vi branch, and f = (4 − z) mod 12;
   - the Tử Vi group sits at z + {0, −1, −3, −4, −5, −8};
   - the Thiên Phủ group sits at f + {0, 1, 2, 3, 4, 5, 6, 10}.

   The test checks the formulas against the committed Ref001 chart.
6. **Witnesses, disputes, existing encodings.** These come from:
   - the cell records' comparisons;
   - the retained Q&A and Juan3 excerpts;
   - every OPEN `contextual-stars-v2/SPECS.json` dispute that cites a J2 line inside the cell's own primary span;
   - the latest dispositions (`evidence-integration/dispositions.json`);
   - the Ref001 `star-specs.json` units;
   - the SPECS candidates;
   - the contextual release file.

   The validator recomputes the completeness of the dispute list and of the existing-encoding lists.
7. **Priority, lanes, waves and first clauses** follow the rubric and selection rule below. The validator recomputes them.

## Rubric (source quality, not unit count)

Total = W + D + S + C, each 0–3 (0–12).

| Axis | 0 | 1 | 2 | 3 |
| --- | --- | --- | --- | --- |
| W witness breadth | Pinned J2 only | + retained same-family layer (Q&A, Juan3, scan transcript) | + separately attributed authored witness in a comparison (text not retained) | Independent retained authored family with exact locators (none in the repository) |
| D research depth | — | PASSAGE_LOCATED only | CONTEXT_MAPPED | COMPARED or CONFLICTING (a cross-witness comparison was done) |
| S textual stability | KRI CONFLICTING | Recorded source variant or open disposition on the cell's own lines | Only coding/convention/reading disputes, or unassessed | Compared, no variant recorded |
| C clause clarity | share < 0.15 | ≥ 0.15 | ≥ 0.30 | ≥ 0.50 |

- **S cap.** S is capped at 2 when the cell has no recorded cross-witness comparison. Absence of analysis is not agreement.
- **C share.** C is the share of rows that are DETERMINATE or DETERMINATE_SEAT_LABEL. It measures how explicitly the source states its conditions, not how many units result.
- **Ties.** Ties go to the higher clarity share, then catalog order.
- **Hand-authored inputs.** W, D and the raw S are hand-authored inputs, each with a rationale string in the JSON. C, the cap and the total are recomputed.

Selection rule:
- **First clauses** are DETERMINATE or DETERMINATE_SEAT_LABEL rows of one of two kinds:
  - table rows with at least one stem and every seat CONSISTENT or SOLO_SEAT;
  - prose or verse rows that name a palace branch or a co-host.
- **Existing encodings.** In cells that already have encodings, rows on a J2 line with a primary candidate are left out.
- **Wave 1** is the four highest-ranked NEW_AUTHORING cells with S ≥ 1.

## Results

| Rank | Cell | Lane | Wave | Total | First clauses |
| ---: | --- | --- | --- | ---: | ---: |
| 1 | tu_vi | MIGRATE_EXISTING | parallel | 9 | 0 |
| 2 | thien_co | NEW_AUTHORING | 2 (CONFLICTING) | 8 | 8 |
| 3 | thien_phu | GAP_FILL_EXISTING | parallel | 8 | 0 |
| 4 | pha_quan | NEW_AUTHORING | **1** | 7 | 10 |
| 5 | vu_khuc | NEW_AUTHORING | **1** | 7 | 6 |
| 6 | cu_mon | NEW_AUTHORING | **1** | 7 | 9 |
| 7 | thien_luong | NEW_AUTHORING | 2 (CONFLICTING) | 7 | 6 |
| 8 | thien_tuong | NEW_AUTHORING | **1** | 6 | 4 |
| 9 | liem_trinh | NEW_AUTHORING | 2 | 6 | 9 |
| 10 | thien_dong | MIGRATE_EXISTING | parallel | 6 | 0 |
| 11 | thai_am | NEW_AUTHORING | 2 | 6 | 2 |
| 12 | that_sat | NEW_AUTHORING | 2 | 6 | 4 |
| 13 | thai_duong | NEW_AUTHORING | 2 | 6 | 0 |
| 14 | tham_lang | NEW_AUTHORING | 2 | 5 | 4 |

Totals:
- 275 clause rows; 62 first clauses; 186 engine-cast witness needs (one positive and two negatives each).
- Ledger review: 1 HIGH, 2 MEDIUM, 4 LOW, 3 INFO findings.

## Limitations

- **Token flags are literal.** A flag says a token is written, not what it governs. Examples: 遇 before a star name, 陷 after another star's name, 權祿 as Hóa or Lộc Tồn (DSP-65). Attachment, quorum and zone are not adjudicated.
  - Abbreviations outside the token list can be missed. The rule is conservative where it matters: unframed malefic names and verbs before star names add MEETING, and a seatless table verdict adds SEAT_UNSTATED.
  - Prose sentences can hold several conditions. They are split into encodable units at authoring time, following SPECS precedent.
- **One transmission family.** All retained text is the iztro reproduction of the Quanshu (J2, its Q&A layer, Juan3). The Hàm Số and Ling Donglai witnesses are comparison records with no retained text.
  - No Mệnh cell has an independent retained witness, so W never exceeds 2.
  - The QA excerpts are star-general, not Mệnh-specific.
- **Seat-label precedent.** DETERMINATE_SEAT_LABEL depends on reading a table grade as a label of the seat (as `CSI-v1-tu_vi-menh-03` does). D-1 may decide otherwise.
- **Geometry.** The geometry is hand-derived and checked against Ref001 only. It is not the production engine and not an independent natal oracle.
- **Engine-cast witnesses.** The witness specifications are requirements for Codex. No chart is cast or fabricated here.
- **Checkpoint-bound.** The validator pins the J2 file hash and reads mutable inputs (the KRI, SPECS, release file and handoff doc). After merge the packet is frozen and is not re-run, like other packets.
- **Rights.**
  - The packet stores line numbers, offsets, hashes and anchors of at most six characters from the classical Juan2 transcription. No Vietnamese book or modern commentary text is quoted.
  - This is not a rights clearance or source authentication.
- **Policy.** This packet follows [OD-INTERP-01](../../../tuvi/INTERPRETATION_EDITORIAL_POLICY.md).
  - `SENSITIVE_TOPIC` is informational. It never excludes, deprioritises or softens a clause.
  - Kin, health, longevity and morality rows are planned like any other.
