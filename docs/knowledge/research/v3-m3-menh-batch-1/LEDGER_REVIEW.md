# Review of the 168-cell coverage ledger (PR #268)

Review target: [v3-p2-cell-coverage-ledger](../v3-p2-cell-coverage-ledger/README.md) (frozen; not edited). Base: `e476b531f1c3e7e6075ad18852d805893b578efe`. The machine-readable findings, with resolving evidence pointers, are in [menh-batch.authored.json](menh-batch.authored.json) `/ledgerReview`.

Read-only review of the frozen packet against its inputs at the stated base. Recomputations (record counts per cell, navigation states, release candidate counts, EXECUTABLE for menh:thien_phu, pins via build-ledger --check) were run independently with plain JSON reads. No frozen file was edited; corrections are recorded here only.

Severity: **HIGH**: A state that misleads M3 target selection for several cells; **MEDIUM**: A state wrong or incomplete for at least one cell against committed evidence; **LOW**: Incomplete or ambiguous presentation; no state is wrong under the axis rule as written; **INFO**: Confirmation or context.

## Summary

| Id | Severity | Finding |
|---|---|---|
| LR-01 | HIGH | DISPUTED does not read the contextual-stars-v2 dispute register |
| LR-02 | MEDIUM | DISPUTED does not read the latest disposition carry-forward |
| LR-03 | MEDIUM | UNIT_AUTHORED counts only Ref001 star-specs units |
| LR-04 | LOW | Unit-level disputes[] of star-specs units are not read |
| LR-05 | LOW | Owner-decision dependencies are invisible in the 154 no-unit cells |
| LR-06 | LOW | A source reference without a locator in a Mệnh record |
| LR-07 | LOW | README results table is split |
| LR-08 | INFO | Independent recomputations agree |
| LR-09 | INFO | Mệnh seat geometry: no unreachable co-host row; six rows silent about a co-host |
| LR-10 | INFO | One transmission family throughout |

## LR-01 (HIGH): DISPUTED does not read the contextual-stars-v2 dispute register

The DISPUTED rule reads KRI CONFLICTING, record contradicts[], R-P2-2, RB-607, SCOPE-1, D-8a and CONTESTED only. The 61 OPEN disputes in contextual-stars-v2/SPECS.json are not read. For Mệnh, 9 of 14 cells are NONE_RECORDED although an OPEN dispute cites a J2 line inside the cell's own primary span: tu_vi (13 disputes, including CROSS_TEXT DSP-07/08/31, CROSS_EDITION DSP-26, SOURCE_CONFLICT DSP-61), thien_phu (9), vu_khuc and liem_trinh (DSP-22, DSP-29), tham_lang, thien_tuong and that_sat (DSP-22), pha_quan (DSP-22, DSP-61), thai_am (DSP-40). A span-overlap scan over all 168 cells flags 91 NONE_RECORDED cells, but that count is an upper bound: records of non-Mệnh sections often cite whole sections or reciprocal Mệnh lines, so it needs adjudication cell by cell.

**Correction (recorded here, not applied to the frozen packet):** A successor ledger should add a SPECS_DISPUTE signal (dispute id, kind, state, cited line inside the cell's own record span). For Mệnh, use this packet's per-cell disputes.specsDisputes.

Evidence:

- `v3-p2-cell-coverage-ledger/ledger-method.authored.json#/axes/DISPUTED` asserts states = ["DISPUTED","NONE_RECORDED"]
- `contextual-stars-v2/SPECS.json#/disputes/21` asserts id = "DSP-22", kind = "PARTIAL_AGREEMENT", state = "OPEN"
- `contextual-stars-v2/SPECS.json#/disputes/27` asserts id = "DSP-29", kind = "BRIGHTNESS", state = "OPEN"
- `contextual-stars-v2/SPECS.json#/disputes/58` asserts id = "DSP-61", kind = "SOURCE_CONFLICT", state = "OPEN"
- `contextual-stars-v2/SPECS.json#/disputes/35` asserts id = "DSP-40", kind = "ATTACHMENT", state = "OPEN"
- `contextual-stars-v2/SPECS.json#/disputes/6` asserts id = "DSP-07", kind = "CROSS_TEXT", state = "OPEN"
- `v3-p2-cell-coverage-ledger/cell-ledger.generated.json#/cells/0/DISPUTED` asserts state = "NONE_RECORDED"
- `v3-p2-cell-coverage-ledger/cell-ledger.generated.json#/cells/1/DISPUTED` asserts state = "NONE_RECORDED"
- `v3-p2-cell-coverage-ledger/cell-ledger.generated.json#/cells/3/DISPUTED` asserts state = "NONE_RECORDED"
- `v3-p2-cell-coverage-ledger/cell-ledger.generated.json#/cells/5/DISPUTED` asserts state = "NONE_RECORDED"
- `v3-p2-cell-coverage-ledger/cell-ledger.generated.json#/cells/6/DISPUTED` asserts state = "NONE_RECORDED"
- `v3-p2-cell-coverage-ledger/cell-ledger.generated.json#/cells/7/DISPUTED` asserts state = "NONE_RECORDED"
- `v3-p2-cell-coverage-ledger/cell-ledger.generated.json#/cells/9/DISPUTED` asserts state = "NONE_RECORDED"
- `v3-p2-cell-coverage-ledger/cell-ledger.generated.json#/cells/12/DISPUTED` asserts state = "NONE_RECORDED"
- `v3-p2-cell-coverage-ledger/cell-ledger.generated.json#/cells/13/DISPUTED` asserts state = "NONE_RECORDED"

## LR-02 (MEDIUM): DISPUTED does not read the latest disposition carry-forward

evidence-integration/dispositions.json (the latestDispositions file in research-ci.config.json) is not an input. menh:thai_am is NONE_RECORDED, yet B10D18 (SOURCE_VARIANT, J2:253–258 against the QA layer) lies inside its primary span, and the cell's own record names B10D18 in its conditions. tat_ach:thien_phu is NONE_RECORDED, yet B4D06 (STILL_UNRESOLVED) lists its record KRB2-TA-PHU.

**Correction (recorded here, not applied to the frozen packet):** Add a DISPOSITION signal (by recordIds, and by exactSourceSpans inside the cell's own record span). Corrected state for both cells: DISPUTED.

Evidence:

- `evidence-integration/dispositions.json#/dispositions/17` asserts dispositionId = "B10D18", disposition = "SOURCE_VARIANT"
- `evidence-integration/dispositions.json#/dispositions/5` asserts dispositionId = "B4D06", disposition = "STILL_UNRESOLVED"
- `v3-p2-cell-coverage-ledger/cell-ledger.generated.json#/cells/6/DISPUTED` asserts state = "NONE_RECORDED"
- `v3-p2-cell-coverage-ledger/cell-ledger.generated.json#/cells/99/DISPUTED` asserts state = "NONE_RECORDED"
- `knowledge-first-batch-25/knowledge-records.json#/records/3/conditions/0`

## LR-03 (MEDIUM): UNIT_AUTHORED counts only Ref001 star-specs units

contextual-stars-v2/SPECS.json holds 242 encoded candidates (condition trees, classification) in 27 cells. Only 3 of those cells (phu_the:tu_vi, menh:thien_phu, no_boc:thien_dong) count as AUTHORED, because they also have Ref001 units. menh:tu_vi (27 candidates) and menh:thien_dong (33) are UNIT_AUTHORED NONE. The RELEASED axis shows 21 and 18 release candidates for them, but 25 Mệnh SPECS candidates are not in the release file at all. For M3 "author units per cell" these cells hold existing encodings to migrate, not blank cells.

**Correction (recorded here, not applied to the frozen packet):** Read UNIT_AUTHORED NONE as "no Ref001 P2 unit", not "no encoding". This packet assigns menh:tu_vi and menh:thien_dong to the MIGRATE_EXISTING lane.

Evidence:

- `v3-p2-cell-coverage-ledger/ledger-method.authored.json#/axes/UNIT_AUTHORED` asserts states = ["AUTHORED","NONE"]
- `v3-p2-cell-coverage-ledger/cell-ledger.generated.json#/cells/0/UNIT_AUTHORED` asserts state = "NONE", unitCount = 0
- `v3-p2-cell-coverage-ledger/cell-ledger.generated.json#/cells/4/UNIT_AUTHORED` asserts state = "NONE", unitCount = 0
- `contextual-stars-v2/SPECS.json#/candidates/0` asserts id = "CSI-v1-tu_vi-menh-01", palaceRole = "menh"
- `contextual-stars-v2/SPECS.json#/candidates/149` asserts id = "CSI-v2-thien_dong-menh-01", palaceRole = "menh"

## LR-04 (LOW): Unit-level disputes[] of star-specs units are not read

menh:thien_phu is NONE_RECORDED although its 20 Ref001 units carry 8 distinct dispute ids (DSP-01, -12, -22, -26, -58, -59, -64, -65) in units[].disputes. no_boc:thien_dong (4 ids) is the same. These ids are adjudicated conventions, not all source conflicts, so the omission is lower impact than LR-01. The cell is still not "nothing recorded".

**Correction (recorded here, not applied to the frozen packet):** A successor ledger should copy units[].disputes as a signal, with the dispute kind, so that CODING/SCOPE rulings are separate from CROSS_TEXT/SOURCE_CONFLICT.

Evidence:

- `v3-p2-ref001-star-specs/star-specs.json#/units/89` asserts unitId = "CSI-v1-thien_phu-menh-01", disputes = ["DSP-58","DSP-64"]
- `v3-p2-cell-coverage-ledger/cell-ledger.generated.json#/cells/1/DISPUTED` asserts state = "NONE_RECORDED"

## LR-05 (LOW): Owner-decision dependencies are invisible in the 154 no-unit cells

UNRESOLVED is NOT_ASSESSED_NO_UNITS for any cell without a unit, so D-1, D-3 and D-8a/SCOPE-1 dependencies never show where nothing is encoded. In Mệnh they are pervasive in the text itself. Example: J2:164 (Thái Dương) keys the reading to day/night birth and to grades. This packet gives clause-level dependency tags for all 14 Mệnh cells.

**Correction (recorded here, not applied to the frozen packet):** No state is wrong under the rule as written. Planning should use this packet's dependencySummary rather than UNRESOLVED.

Evidence:

- `v3-p2-cell-coverage-ledger/cell-ledger.generated.json#/cells/2/UNRESOLVED` asserts state = "NOT_ASSESSED_NO_UNITS"
- `juan2-palace/foundational-single-star-packet/derived-juan2.txt:164`

## LR-06 (LOW): A source reference without a locator in a Mệnh record

KRB6-M-CO-SCAN sourceReferences[1] (sourceId ziwei-quanshu-tradition, the scan witness) has no location. Its scan evidence sits in the comparison B6C04 instead. The ledger counts the record as LOCATED, which is right because sourceReferences[0] carries a hashed J2 span. The scan reading itself cannot be resolved from the record.

**Correction (recorded here, not applied to the frozen packet):** None needed for the ledger. Authoring must cite the comparison (B6C04), not the record reference.

Evidence:

- `knowledge-first-batch-6/knowledge-records.json#/records/3/sourceReferences/1` asserts sourceId = "ziwei-quanshu-tradition"

## LR-07 (LOW): README results table is split

In the ledger README, the UNRESOLVED and RELEASED rows of the axis-count table come after the unit-disposition table and the "Mixed cells" paragraph. Rendered, they are orphan rows of the wrong table.

**Correction (recorded here, not applied to the frozen packet):** Documentation only; correct in a successor packet. The summary JSON is unaffected.

Evidence:

- `v3-p2-cell-coverage-ledger/README.md:69-82`

## LR-08 (INFO): Independent recomputations agree

Recomputed directly from the inputs: record count per cell (0 mismatches over 168; no persisted major-cell record outside KRI), NAVIGATION_LITERAL (0 mismatches), release candidate counts (0 mismatches), and menh:thien_phu EXECUTABLE (2 EXECUTABLE, 14 WITH_UNRESOLVED_OPERANDS, 4 BLOCKED_MIGRATION) against coverage.authored.json. build-ledger.mjs --check passes on this base, so the pins are unchanged. Every J2 span cited by the 16 Mệnh records hash-verifies.

Evidence:

- `v3-p2-cell-coverage-ledger/cell-ledger.generated.json#/cells/1/EXECUTABLE` asserts state = "ANY_UNIT_EXECUTABLE", unitDispositions = {"BLOCKED_MIGRATION":4,"EXECUTABLE":2,"EXECUTABLE_WITH_UNRESOLVED_OPERANDS":14}
- `KNOWLEDGE_RECORD_INDEX.json#/metrics` asserts indexedCells = 168, contextualCells = 167

## LR-09 (INFO): Mệnh seat geometry: no unreachable co-host row; six rows silent about a co-host

Every co-host named by the 14 Mệnh branch tables was checked against the hand-derived placement formulas recorded in v3-p4-palace-meaning-coverage/INDEPENDENT_WITNESSES.md. Every one holds at its seats: there is no RB-607-like row in Mệnh. Six table rows (thai_duong J2:166, thien_dong J2:202, liem_trinh J2:223, thai_am J2:255 and J2:257, cu_mon J2:299) name seats where another main star is always present but do not name it. They carry a SCOPE-1 dependency (dependencySummary.cohostUnstatedTableClauses).

Evidence:

- `v3-p4-palace-meaning-coverage/INDEPENDENT_WITNESSES.md:12`

## LR-10 (INFO): One transmission family throughout

All 14 Mệnh cells rest on one retained transmission family (quanshu-transmission). The separately attributed witnesses (Hàm Số for tu_vi, thien_phu and thien_co; Ling Donglai for thien_luong) are comparison records only, with no retained text. The ledger states this. It caps every Mệnh score here (rubric W ≤ 2).

Evidence:

- `KNOWLEDGE_RECORD_INDEX.json#/familySummary/0`

## Corrected Mệnh states (this packet's reading)

| Cell | Ledger DISPUTED | Signals the ledger did not read | UNIT_AUTHORED | Existing encodings not counted |
|---|---|---|---|---|
| tu_vi | NONE_RECORDED | DSP-07, DSP-08, DSP-10, DSP-11, DSP-22, DSP-26, DSP-29, DSP-31, DSP-32, DSP-58, DSP-64, DSP-59, DSP-61 | NONE | 27 SPECS candidates |
| thien_phu | NONE_RECORDED | DSP-04, DSP-11, DSP-12, DSP-22, DSP-26, DSP-58, DSP-64, DSP-65, DSP-59 | AUTHORED | — |
| thai_duong | NONE_RECORDED | — | NONE | — |
| vu_khuc | NONE_RECORDED | DSP-22, DSP-29 | NONE | — |
| thien_dong | DISPUTED | DSP-40, DSP-41, DSP-43, DSP-52, DSP-53, DSP-57, DSP-58, DSP-63, DSP-66 | NONE | 33 SPECS candidates |
| liem_trinh | NONE_RECORDED | DSP-22, DSP-29 | NONE | — |
| thai_am | NONE_RECORDED | DSP-40, B10D18 | NONE | — |
| tham_lang | NONE_RECORDED | DSP-22 | NONE | — |
| cu_mon | NONE_RECORDED | — | NONE | — |
| thien_tuong | NONE_RECORDED | DSP-22 | NONE | — |
| thien_co | DISPUTED | — | NONE | — |
| thien_luong | DISPUTED | DSP-40 | NONE | — |
| that_sat | NONE_RECORDED | DSP-22 | NONE | — |
| pha_quan | NONE_RECORDED | DSP-22, DSP-61 | NONE | — |

Dependencies on unresolved owner decisions:
- No-unit cells show none in the ledger. This packet tags them per clause; see the counts in each cell's `dependencySummary.dependencyTags`.
- D-1 touches 14 of 14 Mệnh cells.
- D-3 touches 11 of 14 Mệnh cells (no row token in tu_vi, thien_tuong, thien_luong).
- D-8a/SCOPE-1 touches 14 of 14 Mệnh cells.
- D-5, R-P2-2 and RB-607 are not decisive for any Mệnh cell.

## Cells eligible for new units

Cells with no Ref001 unit and no contextual SPECS candidate (lane NEW_AUTHORING): menh:thai_duong, vu_khuc, liem_trinh, thai_am, tham_lang, cu_mon, thien_tuong, thien_co, thien_luong, that_sat, pha_quan. menh:tu_vi and menh:thien_dong have SPECS candidates to migrate. menh:thien_phu has 20 Ref001 units (GAP_FILL_EXISTING).
