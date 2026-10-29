# 168-cell ledger: dispute supplement (LR-01 to LR-04)

Research only, at baseline `40e1f19fd1749b7e5bfff5b10f385da170287b14`. This packet is a supplement to the frozen [168-cell coverage ledger](../v3-p2-cell-coverage-ledger/README.md). It addresses findings LR-01 to LR-04 of the [ledger review](../v3-m3-menh-batch-1/LEDGER_REVIEW.md).

- The frozen ledger is read and never edited. This packet copies its DISPUTED and UNIT_AUTHORED states with a pointer and adds signals beside them.
- No meaning is written, inferred or summarised. A dispute is placed in a cell only by where its cited line sits in the text; the dispute itself is not interpreted.
- `method: NONE`, `releaseAuthority: NONE`, `scope: RESEARCH_ONLY`.
- No runtime, release artifact, owner decision or frozen packet is changed. The engine catalogs are imported read-only, for the identity check only.

## Files

| File | Role |
| --- | --- |
| [method.authored.json](method.authored.json) | Axis rules, the line-attribution (false-positive) rule, J2 layout assertions, star and palace tokens, input paths and LF SHA-256 pins |
| [build-disputes.mjs](build-disputes.mjs) | Deterministic generator. `--check` fails when an input pin changed, a J2 layout assertion fails, a cited span does not hash-verify, or a generated file is stale |
| [cell-disputes.generated.json](cell-disputes.generated.json) | One entry per cell, in the frozen ledger order. Every candidate overlap is listed with a verdict for each line, and every item has a resolvable pointer |
| [summary.generated.json](summary.generated.json) | Counts per axis, overlap adjudication, the diff against the frozen ledger, a per-dispute index, the 14 Mệnh rows and a candidate-link cross-check |
| [validate-disputes.mjs](validate-disputes.mjs) | Research CI validator. It checks pins, regeneration, identity against the engine catalogs, vocabulary, every pointer, every asserted span hash and derived file pin, and an independent recount |
| [validate-disputes.test.mjs](validate-disputes.test.mjs) | node:test. Positive: recount, reproduction of the review findings, only-widening, a builder/validator J2 attribution check on every line, affects links (independent count of 102 links, the six cells from the PR #276 review), pair-continuation guard and literal-matcher counts. Negative: tampered pointer, value, span hash, path, derived pin, state, dispute list, affects state, advisory and pointer, ambiguous-continuation pin, input pin and J2 layout |

Reproduce from the repository root:

```sh
node docs/knowledge/research/v3-p2-cell-coverage-ledger-disputes/build-disputes.mjs --check
node docs/knowledge/research/v3-p2-cell-coverage-ledger-disputes/validate-disputes.mjs
node --test docs/knowledge/research/v3-p2-cell-coverage-ledger-disputes/validate-disputes.test.mjs
```

## Axes

The axes are independent. The exact rules are in the method file.

| Axis | Finding | Reads | States |
| --- | --- | --- | --- |
| SPECS_DISPUTE | LR-01 | `contextual-stars-v2/SPECS.json` `/disputes` (61, all OPEN), mapped by line overlap with the cell's KRI record spans, then adjudicated line by line | VERIFIED_OWN_PASSAGE, VERIFIED_NAMED_ONLY, REJECTED_OVERLAP_ONLY, NO_OVERLAP |
| DISPOSITION | LR-02 | The `latestDispositions` file of `research-ci.config.json` (`evidence-integration/dispositions.json`), `/dispositions` and `/p1Followups`. Matched by recordIds, and by their own source spans under the same adjudication | RECORDED, NAMED_ONLY, NONE_RECORDED |
| UNIT_DISPUTE_IDS | LR-04 | `v3-p2-ref001-star-specs/star-specs.json` `/units[].disputes`, with each id's SPECS kind | PRESENT, NONE, NO_UNITS |
| CANDIDATE_SPECS | LR-03 | `contextual-stars-v2/SPECS.json` `/candidates` by palaceRole and starId. This is separate from UNIT_AUTHORED, which it does not change | CANDIDATES, NONE |
| SPECS_AFFECTS | PR #276 review | `contextual-stars-v2/SPECS.json` `/disputes[].affects`. Each candidate id `CSI-v<n>-<star>-<palace>-<nn>` is parsed to its cell. Advisory only | AFFECTS_LINK_ONLY, CONFIRMED_BY_OVERLAP, NONE |
| DISPUTED_CORRECTED | all | The frozen DISPUTED state combined with SPECS_DISPUTE, DISPOSITION and UNIT_DISPUTE_IDS. `advisory` is AFFECTS_LINK_ONLY when SPECS_AFFECTS is; it never changes the state | DISPUTED, DISPUTED_NAMED_ONLY, NONE_RECORDED |

## Method: overlap and false-positive rule

1. **Candidate overlap.** A dispute evidence span and a span cited by one of the cell's KRI records (`sourceReferences[].location`) are on the same file and their line ranges intersect. Files are identified by their LF SHA-256. The two committed `derived-juan2.txt` copies (foundational-family-packet, used by SPECS, and foundational-single-star-packet, used by the records) are byte-identical, so they count as one file. On this baseline the raw scan finds candidate overlaps in 108 cells. 91 of them are NONE_RECORDED in the frozen ledger, which is the upper bound the review reported.
2. **Line attribution.** Each intersecting line is placed by the J2 layout. The layout is derived from the text and asserted against the method: palace section headings, the 14 Mệnh star subsection headings and the entry order inside each palace section. In a palace section, each major-star entry starts with the star's name. `X同…` continues the open entry as a pair clause.
   - Guard: a continuation is ambiguous when X has not yet opened an entry in that section. Every ambiguous continuation must make the other reading (opening X's own entry) break the section order, and the ambiguous lines are pinned in the method.
   - At baseline there are nine: J2:580, 606, 635, 639, 642, 770, 795, 821 and 823. Each is a pair clause such as `天府同` inside the Tử Vi entry, and each fails the entry reading.
   - J2:833 `天同同…` (Phụ Mẫu) is not ambiguous. The Thiên Đồng entry already opened at J2:825, so the line continues the Thiên Lương entry.
   - All 17 continuations are listed in `summary.j2PairContinuations`.
3. **Verdict per line**, for this cell:
   - **OWN tier.** `VERIFIED_OWN_ENTRY`: the line is in this star's own entry of this palace.
   - **NAMED tier.** `VERIFIED_COSTAR_MENTION`: the line is in this palace's section and names this star inside another entry, as a co-host or pair clause. `VERIFIED_NAMED_UNSECTIONED`: a general-section J2 line or a QA/J3 witness line names both this star and this palace.
   - **Rejected (false positive).** `REJECTED_OTHER_PALACE_SECTION`: the line is in another palace's section, for example the reciprocal Mệnh passage cited by a non-Mệnh record. `REJECTED_OTHER_STAR_ENTRY`: the line is in another entry of this palace and does not name this star; this covers whole-section record spans. `REJECTED_UNNAMED_UNSECTIONED`: a general or witness line that does not name both this star and this palace, for example J2:65-85 cited by every Quan Lộc and Tài Bạch record. `REJECTED_BROAD_CITED_SPAN`: the cited span itself crosses entries, for example B19D20's whole Quan Lộc section given as context.
4. A dispute takes the best verdict over all its overlaps. Every overlap is listed in `cell-disputes.generated.json` with the verdict of each line, so each cell can be checked line by line.

Limitations are listed in full in the method file:
- Attribution is per line, not per sub-clause. This is why the NAMED tier is kept apart from OWN and is never folded into DISPUTED.
- Token matching is literal. `summary.literalMatcherMisses` counts the unmatched forms over the 92 distinct J2 lines that are candidate-overlap lines of SPECS disputes:
  - `紫府`: 0 occurrences.
  - `日`: 2 lines, an upper bound because the character also occurs in non-star words.
  - `月`: 2 lines, also an upper bound.
  - `夫同`: 1 line.
  - Only two rejected verdicts hold an alias of the cell's own star: `phuc_duc:thai_duong` DSP-55 at J2:798 (`日`) and `phu_the:thien_dong` DSP-45 at J2:585 (`夫同`, a variant of 天同). The second is also an AFFECTS_LINK_ONLY link below.
- A long QA answer line that names several palaces names each of them.

Cross-check: SPECS candidates also link disputes to cells (`candidates[].disputes`). That link is a second, independent mapping. It is not used as a signal here. Of its 94 cell links, 60 are OWN_PASSAGE here and 4 are NAMED_ONLY. 3 are rejected overlaps; examples are DSP-58, which cites only Mệnh verse lines, and DSP-45. The remaining 27 have no overlap, because the cell's KRI records do not cite that line (for example, `tai_bach:thien_phu` cites only J2:643). See `summary.candidateLinkCrossCheck`.

## Results (baseline 40e1f19f)

| Axis | Counts over 168 cells |
| --- | --- |
| Frozen DISPUTED | DISPUTED 27, NONE_RECORDED 141 |
| SPECS_DISPUTE | VERIFIED_OWN_PASSAGE 59, VERIFIED_NAMED_ONLY 31, REJECTED_OVERLAP_ONLY 18, NO_OVERLAP 60 |
| DISPOSITION | RECORDED 24, NAMED_ONLY 10, NONE_RECORDED 134 |
| UNIT_DISPUTE_IDS | PRESENT 3, NONE 11, NO_UNITS 154 |
| CANDIDATE_SPECS | CANDIDATES 27 (242 candidates), NONE 141 |
| SPECS_AFFECTS (advisory) | AFFECTS_LINK_ONLY 18, CONFIRMED_BY_OVERLAP 9, NONE 141 |
| **DISPUTED_CORRECTED** | **DISPUTED 77, DISPUTED_NAMED_ONLY 27, NONE_RECORDED 64** |

- Overlap adjudication over the 653 (cell, dispute) pairs with a candidate overlap:
  - 110 pairs: OWN entry.
  - 96 pairs: NAMED (91 co-host mentions, 5 unsectioned).
  - 447 pairs: rejected (285 other entry, 142 other palace section, 20 unnamed unsectioned).
- 18 cells have rejected overlaps only.
- Five OPEN disputes have no verified overlap and no unit in any major-star cell: DSP-02, DSP-03, DSP-09, DSP-24, DSP-44.
  - DSP-03 has no evidence span.
  - DSP-24 cites a Văn Khúc entry line (J2:654).
  - The others cite witness lines that no record of a matching cell cites.
  - DSP-02, DSP-09 and DSP-44 do reach cells through affects links (advisory, below).
- 24 cells are UNIT_AUTHORED NONE in the frozen ledger but hold SPECS candidates. They are existing encodings to migrate. The largest are `menh:tu_vi` (27) and `menh:thien_dong` (33).

## Mệnh (14 cells)

The SPECS sets equal the Mệnh batch-1 review packet's `disputes.specsDisputes` for all 14 cells (`summary.menh[].reviewPacketSpecsDisputes.sameSetAsThisPacket`).

| Cell | Frozen DISPUTED | Corrected | SPECS disputes (own entry) | Dispositions | Unit dispute ids | Affects only (advisory) | Rejected overlaps | CANDIDATE_SPECS | Frozen UNIT_AUTHORED |
|---|---|---|---|---|---|---|---|---|---|
| `menh:tu_vi` | NONE_RECORDED | DISPUTED | DSP-07, DSP-08, DSP-10, DSP-11, DSP-22, DSP-26, DSP-29, DSP-31, DSP-32, DSP-58, DSP-59, DSP-61, DSP-64 | — | — | — | — | 27 | NONE |
| `menh:thien_phu` | NONE_RECORDED | DISPUTED | DSP-04, DSP-11, DSP-12, DSP-22, DSP-26, DSP-58, DSP-59, DSP-64, DSP-65 | — | DSP-01, DSP-12, DSP-22, DSP-26, DSP-58, DSP-59, DSP-64, DSP-65 | — | — | 20 | AUTHORED |
| `menh:thai_duong` | NONE_RECORDED | NONE_RECORDED | — | — | — | — | — | 0 | NONE |
| `menh:vu_khuc` | NONE_RECORDED | DISPUTED | DSP-22, DSP-29 | — | — | — | — | 0 | NONE |
| `menh:thien_dong` | DISPUTED | DISPUTED | DSP-40, DSP-41, DSP-43, DSP-52, DSP-53, DSP-57, DSP-58, DSP-63, DSP-66 | B19D19 | — | DSP-02, DSP-44, DSP-59 | — | 33 | NONE |
| `menh:liem_trinh` | NONE_RECORDED | DISPUTED | DSP-22, DSP-29 | — | — | — | — | 0 | NONE |
| `menh:thai_am` | NONE_RECORDED | DISPUTED | DSP-40 | B10D18 | — | — | — | 0 | NONE |
| `menh:tham_lang` | NONE_RECORDED | DISPUTED | DSP-22 | — | — | — | — | 0 | NONE |
| `menh:cu_mon` | NONE_RECORDED | NONE_RECORDED | — | — | — | — | — | 0 | NONE |
| `menh:thien_tuong` | NONE_RECORDED | DISPUTED | DSP-22 | — | — | — | — | 0 | NONE |
| `menh:thien_co` | DISPUTED | DISPUTED | — | B4D08 | — | — | — | 0 | NONE |
| `menh:thien_luong` | DISPUTED | DISPUTED | DSP-40 | B4D03 | — | — | — | 0 | NONE |
| `menh:that_sat` | NONE_RECORDED | DISPUTED | DSP-22 | — | — | — | — | 0 | NONE |
| `menh:pha_quan` | NONE_RECORDED | DISPUTED | DSP-22, DSP-61 | — | — | — | — | 0 | NONE |

## Advisory: SPECS affects links

`/disputes[].affects` gives 102 distinct (dispute, cell) links. Under the overlap method these fall as follows:
- 62 are OWN_PASSAGE and 4 are unit dispute ids; these are already in DISPUTED.
- 3 are NAMED_ONLY and 3 are rejected overlaps.
- 30 have no overlap, because the cell's KRI records do not cite the line.

An affects link is the dispute author's statement of which candidate it bears on. It is not a located line of the cell's passage, so it does not change DISPUTED_CORRECTED. It is surfaced instead as SPECS_AFFECTS and `DISPUTED_CORRECTED.advisory`.
18 cells are AFFECTS_LINK_ONLY. The rows that are not DISPUTED are the important ones: an explicit link exists, but the corrected state is weaker.

| # | Cell | Corrected | Affects-only disputes (overlap result) |
|---|---|---|---|
| 46 | `dien_trach:thien_dong` | **NONE_RECORDED** | DSP-02 (NO_OVERLAP_WITH_RECORD_SPANS), DSP-55 (NO_OVERLAP_WITH_RECORD_SPANS), DSP-60 (NO_OVERLAP_WITH_RECORD_SPANS) |
| 56 | `quan_loc:tu_vi` | **NONE_RECORDED** | DSP-34 (NO_OVERLAP_WITH_RECORD_SPANS), DSP-37 (NO_OVERLAP_WITH_RECORD_SPANS) |
| 144 | `phu_the:thien_dong` | **NONE_RECORDED** | DSP-02 (NO_OVERLAP_WITH_RECORD_SPANS), DSP-45 (REJECTED_OVERLAP), DSP-58 (REJECTED_OVERLAP) |
| 43 | `dien_trach:thien_phu` | **DISPUTED_NAMED_ONLY** | DSP-04 (NAMED_ONLY) |
| 141 | `phu_the:thien_phu` | **DISPUTED_NAMED_ONLY** | DSP-58 (REJECTED_OVERLAP) |
| 155 | `huynh_de:thien_phu` | **DISPUTED_NAMED_ONLY** | DSP-06 (NO_OVERLAP_WITH_RECORD_SPANS), DSP-54 (NAMED_ONLY) |
| 4 | `menh:thien_dong` | DISPUTED | DSP-02 (NO_OVERLAP_WITH_RECORD_SPANS), DSP-44 (NO_OVERLAP_WITH_RECORD_SPANS), DSP-59 (NO_OVERLAP_WITH_RECORD_SPANS) |
| 28 | `phuc_duc:tu_vi` | DISPUTED | DSP-09 (NO_OVERLAP_WITH_RECORD_SPANS), DSP-55 (NO_OVERLAP_WITH_RECORD_SPANS) |
| 29 | `phuc_duc:thien_phu` | DISPUTED | DSP-29 (NO_OVERLAP_WITH_RECORD_SPANS), DSP-36 (NAMED_ONLY), DSP-60 (NO_OVERLAP_WITH_RECORD_SPANS) |
| 42 | `dien_trach:tu_vi` | DISPUTED | DSP-37 (NO_OVERLAP_WITH_RECORD_SPANS) |
| 57 | `quan_loc:thien_phu` | DISPUTED | DSP-29 (NO_OVERLAP_WITH_RECORD_SPANS) |
| 70 | `no_boc:tu_vi` | DISPUTED | DSP-18 (NO_OVERLAP_WITH_RECORD_SPANS), DSP-37 (NO_OVERLAP_WITH_RECORD_SPANS) |
| 74 | `no_boc:thien_dong` | DISPUTED | DSP-02 (NO_OVERLAP_WITH_RECORD_SPANS) |
| 112 | `tai_bach:tu_vi` | DISPUTED | DSP-28 (NO_OVERLAP_WITH_RECORD_SPANS), DSP-37 (NO_OVERLAP_WITH_RECORD_SPANS) |
| 113 | `tai_bach:thien_phu` | DISPUTED | DSP-04 (NO_OVERLAP_WITH_RECORD_SPANS), DSP-06 (NO_OVERLAP_WITH_RECORD_SPANS), DSP-25 (NO_OVERLAP_WITH_RECORD_SPANS), DSP-29 (NO_OVERLAP_WITH_RECORD_SPANS), DSP-60 (NO_OVERLAP_WITH_RECORD_SPANS) |
| 116 | `tai_bach:thien_dong` | DISPUTED | DSP-02 (NO_OVERLAP_WITH_RECORD_SPANS), DSP-55 (NO_OVERLAP_WITH_RECORD_SPANS) |
| 154 | `huynh_de:tu_vi` | DISPUTED | DSP-54 (NO_OVERLAP_WITH_RECORD_SPANS) |
| 158 | `huynh_de:thien_dong` | DISPUTED | DSP-02 (NO_OVERLAP_WITH_RECORD_SPANS) |

## Diff against the frozen ledger

77 cells change state. 50 change from NONE_RECORDED to DISPUTED, and 27 change from NONE_RECORDED to DISPUTED_NAMED_ONLY. No cell narrows.
- The # column is the index in `cells`, which is the same in both packets.
- "Signals making it DISPUTED" lists every family that alone makes the cell DISPUTED: an OWN-tier SPECS dispute, a RECORDED disposition (by recordId or own-entry span), or a unit dispute id.
- The named-only and advisory columns are for review, not proof.
- Cells whose state does not change but that carry an affects-only link (`quan_loc:tu_vi`, `dien_trach:thien_dong`, `phu_the:thien_dong`) are in the advisory table above.

| # | Cell | Corrected | Signals making it DISPUTED | SPECS disputes, own entry | SPECS disputes, named only | Dispositions | Unit dispute ids | Affects only (advisory) |
|---|---|---|---|---|---|---|---|---|
| 0 | `menh:tu_vi` | DISPUTED | SPECS_DISPUTE | DSP-07, DSP-08, DSP-10, DSP-11, DSP-22, DSP-26, DSP-29, DSP-31, DSP-32, DSP-58, DSP-59, DSP-61, DSP-64 | — | — | — | — |
| 1 | `menh:thien_phu` | DISPUTED | SPECS_DISPUTE, UNIT_DISPUTE_IDS | DSP-04, DSP-11, DSP-12, DSP-22, DSP-26, DSP-58, DSP-59, DSP-64, DSP-65 | — | — | DSP-01, DSP-12, DSP-22, DSP-26, DSP-58, DSP-59, DSP-64, DSP-65 | — |
| 3 | `menh:vu_khuc` | DISPUTED | SPECS_DISPUTE | DSP-22, DSP-29 | — | — | — | — |
| 5 | `menh:liem_trinh` | DISPUTED | SPECS_DISPUTE | DSP-22, DSP-29 | — | — | — | — |
| 6 | `menh:thai_am` | DISPUTED | SPECS_DISPUTE, DISPOSITION | DSP-40 | — | B10D18 | — | — |
| 7 | `menh:tham_lang` | DISPUTED | SPECS_DISPUTE | DSP-22 | — | — | — | — |
| 9 | `menh:thien_tuong` | DISPUTED | SPECS_DISPUTE | DSP-22 | — | — | — | — |
| 12 | `menh:that_sat` | DISPUTED | SPECS_DISPUTE | DSP-22 | — | — | — | — |
| 13 | `menh:pha_quan` | DISPUTED | SPECS_DISPUTE | DSP-22, DSP-61 | — | — | — | — |
| 29 | `phuc_duc:thien_phu` | DISPUTED | SPECS_DISPUTE | DSP-55 | DSP-21, DSP-28, DSP-36 | B8D17 (named) | — | DSP-29, DSP-36, DSP-60 |
| 30 | `phuc_duc:thai_duong` | DISPUTED_NAMED_ONLY | — | — | DSP-50 | — | — | — |
| 31 | `phuc_duc:vu_khuc` | DISPUTED | SPECS_DISPUTE | DSP-55 | — | B8D17 (named) | — | — |
| 32 | `phuc_duc:thien_dong` | DISPUTED | SPECS_DISPUTE | DSP-50 | — | B19D19 (named) | — | — |
| 33 | `phuc_duc:liem_trinh` | DISPUTED | SPECS_DISPUTE | DSP-36 | DSP-28, DSP-55 | B8D17 (named) | — | — |
| 36 | `phuc_duc:cu_mon` | DISPUTED | SPECS_DISPUTE | DSP-50 | — | — | — | — |
| 37 | `phuc_duc:thien_tuong` | DISPUTED_NAMED_ONLY | — | — | DSP-21, DSP-28, DSP-36, DSP-55 | B8D17 (named) | — | — |
| 39 | `phuc_duc:thien_luong` | DISPUTED_NAMED_ONLY | — | — | DSP-50 | — | — | — |
| 40 | `phuc_duc:that_sat` | DISPUTED | SPECS_DISPUTE | DSP-28, DSP-55 | — | — | — | — |
| 41 | `phuc_duc:pha_quan` | DISPUTED | DISPOSITION | — | DSP-21, DSP-28, DSP-36, DSP-55 | B8D17 | — | — |
| 43 | `dien_trach:thien_phu` | DISPUTED_NAMED_ONLY | — | — | DSP-04, DSP-06 | — | — | DSP-04 |
| 45 | `dien_trach:vu_khuc` | DISPUTED_NAMED_ONLY | — | — | DSP-20, DSP-37 | — | — | — |
| 47 | `dien_trach:liem_trinh` | DISPUTED_NAMED_ONLY | — | — | DSP-20, DSP-37 | B8D16 (named) | — | — |
| 49 | `dien_trach:tham_lang` | DISPUTED | SPECS_DISPUTE | DSP-37 | — | — | — | — |
| 51 | `dien_trach:thien_tuong` | DISPUTED | SPECS_DISPUTE | DSP-20 | DSP-19 | B8D16 (named) | — | — |
| 55 | `dien_trach:pha_quan` | DISPUTED | SPECS_DISPUTE, DISPOSITION | DSP-20 | DSP-19 | B8D16 | — | — |
| 57 | `quan_loc:thien_phu` | DISPUTED | SPECS_DISPUTE | DSP-34 | — | — | — | DSP-29 |
| 58 | `quan_loc:thai_duong` | DISPUTED_NAMED_ONLY | — | — | DSP-48 | B19D20 (named) | — | — |
| 59 | `quan_loc:vu_khuc` | DISPUTED_NAMED_ONLY | — | — | DSP-34 | — | — | — |
| 61 | `quan_loc:liem_trinh` | DISPUTED_NAMED_ONLY | — | — | DSP-34 | — | — | — |
| 62 | `quan_loc:thai_am` | DISPUTED_NAMED_ONLY | — | — | DSP-48 | B19D20 (named) | — | — |
| 63 | `quan_loc:tham_lang` | DISPUTED | SPECS_DISPUTE | DSP-37 | — | — | — | — |
| 64 | `quan_loc:cu_mon` | DISPUTED_NAMED_ONLY | — | — | DSP-48 | B19D20 (named) | — | — |
| 65 | `quan_loc:thien_tuong` | DISPUTED | SPECS_DISPUTE | DSP-37 | — | — | — | — |
| 70 | `no_boc:tu_vi` | DISPUTED | SPECS_DISPUTE | DSP-05, DSP-17, DSP-33 | — | — | — | DSP-18, DSP-37 |
| 71 | `no_boc:thien_phu` | DISPUTED | SPECS_DISPUTE, DISPOSITION | DSP-06, DSP-60 | DSP-04 | p1Followups/0 | — | — |
| 72 | `no_boc:thai_duong` | DISPUTED_NAMED_ONLY | — | — | DSP-17, DSP-47, DSP-56, DSP-60 | — | — | — |
| 73 | `no_boc:vu_khuc` | DISPUTED_NAMED_ONLY | — | — | DSP-06, DSP-37, DSP-60 | — | — | — |
| 74 | `no_boc:thien_dong` | DISPUTED | SPECS_DISPUTE, UNIT_DISPUTE_IDS | DSP-47, DSP-60 | DSP-17, DSP-56 | — | DSP-47, DSP-55, DSP-56, DSP-60 | DSP-02 |
| 75 | `no_boc:liem_trinh` | DISPUTED | SPECS_DISPUTE | DSP-56 | DSP-18, DSP-37 | — | — | — |
| 76 | `no_boc:thai_am` | DISPUTED | SPECS_DISPUTE | DSP-17 | DSP-47, DSP-60 | — | — | — |
| 77 | `no_boc:tham_lang` | DISPUTED | SPECS_DISPUTE | DSP-18 | DSP-56 | — | — | — |
| 78 | `no_boc:cu_mon` | DISPUTED | SPECS_DISPUTE | DSP-47, DSP-56, DSP-60 | — | — | — | — |
| 79 | `no_boc:thien_tuong` | DISPUTED_NAMED_ONLY | — | — | DSP-05, DSP-17, DSP-33 | — | — | — |
| 82 | `no_boc:that_sat` | DISPUTED_NAMED_ONLY | — | — | DSP-56 | — | — | — |
| 83 | `no_boc:pha_quan` | DISPUTED | SPECS_DISPUTE | DSP-37 | DSP-05, DSP-17, DSP-33 | — | — | — |
| 85 | `thien_di:thien_phu` | DISPUTED | SPECS_DISPUTE | DSP-16 | DSP-12, DSP-60 | — | — | — |
| 88 | `thien_di:thien_dong` | DISPUTED | SPECS_DISPUTE | DSP-46, DSP-60 | — | — | — | — |
| 89 | `thien_di:liem_trinh` | DISPUTED_NAMED_ONLY | — | — | DSP-16, DSP-60 | — | — | — |
| 90 | `thien_di:thai_am` | DISPUTED | SPECS_DISPUTE | DSP-46 | DSP-60 | — | — | — |
| 92 | `thien_di:cu_mon` | DISPUTED_NAMED_ONLY | — | — | DSP-46, DSP-60 | — | — | — |
| 93 | `thien_di:thien_tuong` | DISPUTED | SPECS_DISPUTE | DSP-60 | DSP-12 | — | — | — |
| 95 | `thien_di:thien_luong` | DISPUTED | SPECS_DISPUTE | DSP-60 | — | — | — | — |
| 97 | `thien_di:pha_quan` | DISPUTED_NAMED_ONLY | — | — | DSP-12, DSP-60 | — | — | — |
| 99 | `tat_ach:thien_phu` | DISPUTED | DISPOSITION | — | — | B4D06 | — | — |
| 112 | `tai_bach:tu_vi` | DISPUTED | SPECS_DISPUTE | DSP-12, DSP-13 | — | — | — | DSP-28, DSP-37 |
| 113 | `tai_bach:thien_phu` | DISPUTED | SPECS_DISPUTE | DSP-12, DSP-35, DSP-62, DSP-65 | — | — | — | DSP-04, DSP-06, DSP-25, DSP-29, DSP-60 |
| 114 | `tai_bach:thai_duong` | DISPUTED_NAMED_ONLY | — | — | DSP-49 | — | — | — |
| 115 | `tai_bach:vu_khuc` | DISPUTED | SPECS_DISPUTE | DSP-25 | DSP-12, DSP-28, DSP-35, DSP-62, DSP-65 | — | — | — |
| 116 | `tai_bach:thien_dong` | DISPUTED | SPECS_DISPUTE | DSP-49 | — | — | — | DSP-02, DSP-55 |
| 117 | `tai_bach:liem_trinh` | DISPUTED_NAMED_ONLY | — | — | DSP-12, DSP-28, DSP-35, DSP-62, DSP-65 | — | — | — |
| 119 | `tai_bach:tham_lang` | DISPUTED | SPECS_DISPUTE | DSP-37 | DSP-25 | — | — | — |
| 120 | `tai_bach:cu_mon` | DISPUTED | SPECS_DISPUTE | DSP-49 | — | — | — | — |
| 125 | `tai_bach:pha_quan` | DISPUTED | SPECS_DISPUTE | DSP-28, DSP-37 | — | — | — | — |
| 141 | `phu_the:thien_phu` | DISPUTED_NAMED_ONLY | — | — | DSP-04, DSP-06, DSP-14, DSP-15 | — | — | DSP-58 |
| 146 | `phu_the:thai_am` | DISPUTED | SPECS_DISPUTE | DSP-45 | — | — | — | — |
| 147 | `phu_the:tham_lang` | DISPUTED_NAMED_ONLY | — | — | DSP-14, DSP-15 | — | — | — |
| 149 | `phu_the:thien_tuong` | DISPUTED_NAMED_ONLY | — | — | DSP-14, DSP-15 | — | — | — |
| 155 | `huynh_de:thien_phu` | DISPUTED_NAMED_ONLY | — | — | DSP-05, DSP-23, DSP-54 | — | — | DSP-06, DSP-54 |
| 156 | `huynh_de:thai_duong` | DISPUTED_NAMED_ONLY | — | — | DSP-51 | — | — | — |
| 157 | `huynh_de:vu_khuc` | DISPUTED_NAMED_ONLY | — | — | DSP-23, DSP-54 | — | — | — |
| 158 | `huynh_de:thien_dong` | DISPUTED | SPECS_DISPUTE | DSP-51 | — | — | — | DSP-02 |
| 159 | `huynh_de:liem_trinh` | DISPUTED | SPECS_DISPUTE | DSP-54 | DSP-23 | — | — | — |
| 161 | `huynh_de:tham_lang` | DISPUTED | SPECS_DISPUTE | DSP-54 | — | — | — | — |
| 162 | `huynh_de:cu_mon` | DISPUTED | SPECS_DISPUTE | DSP-51 | — | — | — | — |
| 163 | `huynh_de:thien_tuong` | DISPUTED | SPECS_DISPUTE | DSP-54 | DSP-05, DSP-23 | — | — | — |
| 165 | `huynh_de:thien_luong` | DISPUTED | SPECS_DISPUTE | DSP-51 | — | — | — | — |
| 166 | `huynh_de:that_sat` | DISPUTED_NAMED_ONLY | — | — | DSP-54 | — | — | — |

## Notes

- The frozen ledger's own `build-ledger.mjs --check` fails on this baseline. Its pins for `backend/.../p2Corpus.js` and `palaceDossiers.js` changed after it was frozen.
  - This packet does not read those files.
  - Its validator asserts that the frozen method's pins for `KNOWLEDGE_RECORD_INDEX.json` and `star-specs.json` equal the files read here (`frozenInputAgreement`), so the comparison is like for like.
- NONE_RECORDED is not proof of agreement. DISPUTED is not a ruling on which reading is right. School disagreements stay visible until the owner decides.
