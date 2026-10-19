# Cross-track reconciliation (Lead)

No worker's position overwrites another's. Where two positions conflict, the conflict is recorded.

## Counting units

Different counts measure different units. The same number is never silently re-labelled.

| Quantity | Unit | Value | Source |
| --- | --- | --- | --- |
| `oldid=850734` | **string occurrence** in the repo | 137 | v3 A, B1 |
| | of which **actual citations** | 136 (the remaining occurrence is a manifest key at `frozen-research-manifest.json:304`) | B1 `counts.actualCitations`; `build-matrices.mjs` |
| | flagged for human review in v3 | 37 occurrences | v3 REPIN_MAP, B1 |
| | still needing a human after B1 | 12 of the 37 | B1 |
| T1/V1/H1 quotations | **inventory occurrence** | 1,982 (T1 988, V1 849, H1 145) | v3 C, C1 |
| | distinct texts | 1,111 by core hash; 1,229 by exact NFC; v2's 55/48 is by NFC | v3 C |
| | bound by engineering (D3, D6 or S9C) | 308 occurrences: 140 ENGINEERING_BLOCKED and 168 classed RETAIN, with the blocker carried per row | R2, C1 |
| Source Review | **candidates** | 19 | C3 |
| | **gates** | 190 (19 × 10): 0 MET, 69 PARTLY, 108 NOT_MET, 13 N_A | C3, `SOURCE_REVIEW_READINESS_MATRIX.json` |
| Supporting rows | **supporting-audit row** with no repo copy | 99: 96 T1/V1/H1 rows (never committed) and 3 section-level locators | v3 E. Not re-counted here; carried forward. |
| Adjudication questions | **question record** | 24 (SA-01–24), referencing 48 distinct existing question IDs and 8 B1 occurrence IDs | B3 |
| Textual conflicts | **conflict record** | 15: 7 confirm v3, 8 extend v3, 0 new, 0 genuine contradictions | B2 |

## Reconciled points

| # | Topic | Tracks | Outcome |
| --- | --- | --- | --- |
| X1 | Licence status of NAJ, Wikisource and iztro, which gate c8 depends on | C2 vs C3 | C3 first said "never inspected" or "UNKNOWN". C2 had observed all three on 2026-10-19 (EV-NAJ-SECONDARY-USE, EV-WS1/2/3-RENDER, EV-IZTRO-LICENSE). After R2's review, C3 cites C2's evidence and marks it EVIDENCE_AVAILABLE: observed by AI, **not recorded by the owner**. **c8 stays PARTLY.** C3 owns the c8 entry for each candidate; the Lead owns this reconciliation. |
| X2 | Wikisource licence: what v3 said vs what was observed | v3 F vs v3 E vs C2 | v3 F called CC BY-SA "already known". That was unsupported when written, because v3 E had not observed the footer. C2 has since observed a site-wide CC BY-SA 4.0 footer; some older edits may fall under 3.0, and GFDL also applies. Whether the transcription layer is itself copyrightable is an open legal question. |
| X3 | Questions B1 handed to B3 (Thạch Trung, Nhật Lệ, Thủy Trừng) | B1 vs B3 | R1 found that none of these had an SA record. B3 added SA-22, SA-23 and SA-24, citing B1's occurrence IDs. |
| X4 | Night condition for combo_61 | B3 vs B1 | B3 had treated the condition as settled. It is now worded as "carried by the proposal from the WS3 note, scope open", which matches B1's open Thủy Trừng question (SA-24). |
| X5 | 叠/迭, 雕/凋, 凶/兇 | B2 vs v2 | These are consistent with substitutions made by iztro's zh_TW converter. R1 confirmed the mapping position by position (289/289, 10/10, 1/1, deterministic). The conversion tool and its direction are **unconfirmed**. v2's DISPUTED_PAIR label stays until a human rules (HQ-B2-03). |
| X6 | The 帝遇兇徒 dependency | B2 vs runtime | It affects a **test gate**, not runtime: `sprint9cObligationIds` is called only from `backend/test/sprint9cDiscovery.test.mjs`. Codex's migration has to take it into account. |
| X7 | Quoting Qing text in worker files | B2 vs CONTRACT | **Lead ruling:** Qing text may appear only where it is already committed in v3 `qing-excerpts/`. B2 replaced its uncommitted fragments with a locator plus the line hash. |
| X8 | "Smallest feasible batch" | C3 | No minimality metric was stated. The batch is now presented as a *proposed* next batch (tuhoa_nham + NC-01), with its known risks disclosed: tuhoa_nham has a HIGH conflict, and its governing lines are WS2 76 and 82; within its ratified WS2 76–84 range, lines 77, 79, 81 and 83 are not committed (78, 80 and 84 are committed through other ranges). |

## Still open (not resolved here)

- **R10** (whole entry vs attribute) and **陷/閑宮.** These are SA-01–06. HW31-A-10, HW31-B-06 and HW31-C-12 are one question and must be scheduled together.
- **諸兇/諸吉** (HQ-B-01), the **天空 mapping** (SA-21 / HW3-B-09), and the **Tứ Hóa 庚/辛/壬** rows.
- **The 12 re-pin entries** that still need a human.
- **Rights for every T1/V1/H1 layer**, which are UNKNOWN.
