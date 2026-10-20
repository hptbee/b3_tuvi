# Tứ Hóa: Vietnamese product convention and source-labelled alternatives (A2)

Data: [DECISIONS.json](DECISIONS.json), [PROFILE_ALTERNATIVES.json](PROFILE_ALTERNATIVES.json) and [ESCALATIONS.json](ESCALATIONS.json). Self-check: [counts.mjs](counts.mjs). The shared rules are in [../CONTRACT.md](../CONTRACT.md).

This packet adds to the R6 packet (`human-review-preparation-v1/tuhoa-profile/`) and does not repeat it. R6 laid out 28 witness rows, 15 decisions and 18 operands, and selected nothing. A2 recommends a Vietnamese product convention, keeps every competing reading as a separately named profile, and measures what each profile would change.

**Scope of these states.** Every state here describes AI research or engineering readiness. No human or expert has verified anything. Each human gate (HW-01, SA-12, SA-13, TP-OP-01, c7) is unchanged.

## 1. Recommendation in one paragraph

**Keep the current table as the Vietnamese product convention.** Label it the *Vietnamese editorial convention* (`P-VN-EDITORIAL`). It is a **labelled editorial synthesis**: it is the table of T1 (Thái Thứ Lang, *Tân Biên*), with a single exception. At 辛權 it gives 太陽, which is the reading of every other witness. Cell for cell, this table is the iztro "南派" row and the current `tuHoaMap.json`, so it changes **0 cells and 0 of 876,588 measured charts**. Three other profiles stay available as named, source-labelled alternatives, each internal and opt-in only:

- the 全書 Qing row;
- T1 exactly as printed in the 2014 file;
- the AI reading of the Ming print.

No table change is permitted now. Any table change requires a separate PR. Source-labelled metadata may be prepared, internal and opt-in only.

## 2. The four differing cells, kept as three separate questions

Each cell below is answered three ways, kept apart:

- **Historical reading:** what each exact witness says.
- **VN convention:** what A2 recommends for a Vietnamese product.
- **Runtime:** what `tuHoaMap.json` does today.

"AI" marks the Ming witness, which is AI-only (four reads by one model family). "T1" means the pinned 2014 InDesign rebuild of *Tân Biên*. Its 1956 printing has not been collated.

| Cell | Ming (AI) | Qing 全書 (WS2) | T1 2014 file | iztro | **VN convention** | Runtime | Confidence (VN) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 庚科 | 天同 | 太陰 (`ws2-1963110.txt`:25) | Thái Âm (L444; glyph = 癸科 cell) | 太陰 | **太陰** | Thái Âm | HIGH |
| 庚忌 | 天相 (own 卷五 list fits 天同, J:178) | 天同 (:25) | Thiên Đồng (L444; glyph = 丙祿 cell) | 天同 | **天同** | Thiên Đồng | HIGH |
| 辛權 | 太陽 | 太陽 (:25) | **Thiên Lương** (L445; glyph = 乙權/己科/壬祿 cells) | 太陽 | **太陽** | Thái Dương | MEDIUM |
| 壬科 | 府 → 天府 | 府 → 天府 (:27) | Tả Phụ = 左輔 (L446, text layer only) | 左輔 | **左輔** | Tả Phù | MEDIUM |

The other 36 cells agree across every witness.

### Why each VN choice

- **庚 (科 太陰, 忌 天同).** Every witness that is not AI-read agrees: T1, the Qing family and iztro. The only dissent is the Ming 四化訣 row, which is AI-only and contradicted by its own 卷五 戌 list. This is a Vietnamese convention with full Vietnamese support.
  - **Counterargument.** Under the Ming reading, the 科 slot holds ten distinct stars. Every other profile repeats 太陰 at 庚 and 癸. That pattern is not a rule any witness states.
- **壬科 (左輔).** The Vietnamese manual departs from both 全書 editions here and sides with the modern profile. For a Vietnamese-oriented product, T1's own reading is the convention.
  - **Counterargument.** 左輔 may be a later modern-school substitution that T1 merely shares (A2-ESC-02).
  - The 全書 reading stays a valid separate profile (`MULTIPLE_VALID_PROFILES`), together with source-scoped evaluation (SA-14).
- **辛權 (太陽).** This is the weakest cell for Vietnamese purposes, because the recommendation goes against the only Vietnamese table witness.
  - **New evidence (AI machine check, not a human reading).** In the pinned PDF (sha256 `941b1045…b4458`), the page draws the 辛權 cell with exactly the same font codes as the agreed 天梁 cells (乙權, 己科, 壬祿). So the 2014 file itself shows 天梁. SA-13's "text-layer error" outcome is therefore excluded for this file.
  - **Why 太陽 anyway.** It is the reading of every non-Vietnamese witness. T1's cell is also the only place in any profile where a 化權 star repeats (天梁 at both 乙 and 辛) and where 太陽 receives no 化權 at all. That points to a typesetting slip in the uncollated 2014 rebuild, though it does not prove one.
  - **Open question.** What the 1956 printing and the 2012 and 2017 copies print is a READER_VN question (A2-ESC-01).

### What A2 did not find

- Apart from T1, no Vietnamese table witness is available. V1 and the H1 excerpt carry no stem table (TU_HOA_RESEARCH.md:26-27). A2 re-searched their scratch text layers and confirmed this.
- Two web searches on 2026-10-20 returned nothing usable. No web content is used as evidence.

## 3. Named profiles and measured impact

The measurement covers every solar day from 1900 to 2099 × 12 hour branches, for 876,588 charts in total. Each chart was computed with the runtime's own `solarToLunar` and `calculateTuVi`, read-only. The columns mean:

- **Star-level change:** a Hóa is now hosted by a different star.
- **Palace-level change:** the palace of a changed Hóa differs.
- **Mệnh-level change:** the Mệnh palace gains or loses a changed Hóa.

| Profile | Family | Synthesis? | Cells ≠ runtime | Star-level | Palace-level | Mệnh-level |
| --- | --- | --- | --- | --- | --- | --- |
| **P-VN-EDITORIAL** (recommended) | T1 + 辛權 from all other witnesses | **yes, labelled** | 0 | 0 | 0 | 0 |
| P-IZTRO-NANPAI | iztro (one profile) | no | 0 | 0 | 0 | 0 |
| P-T1-TEXT-LAYER | T1 2014 file | no | 1 (辛權 天梁) | 9.99% | 8.49% (85.03% of 辛) | 1.33% |
| P-QING-QUANSHU | 全書 Qing (WS2) | no | 1 (壬科 天府) | 9.99% | 9.16% (91.69% of 壬) | 1.55% |
| P-MING-AI-READ | Ming print as AI-read | no | 3 (庚科, 庚忌, 壬科) | 20.01% | 19.18% (100% of 庚) | 3.90% |
| P-SCOPED-QUANSHU | evaluation mode | no | 0 displayed | 0 displayed | 全書 clauses only | — |

- **Consistency check.** The 壬 figure (91.69%) agrees with the 22,968 of 25,056 (91.67%) that R6 quoted from READINESS.
- **Weighting.** Calendar days are weighted uniformly; real birth distributions are not modelled.
- **Formula impact was not executed.** R6's string scan lists combo 15, 16, 18, 22, 24, 25, 37, 43, 50 and 51 as Hóa consumers.
- **No composite historical table is offered.** No mixed Ming + Qing or Ming + T1 table is presented as "historical". The only cross-family table is `P-VN-EDITORIAL`, and it is labelled as an editorial synthesis.

## 4. Decisions (A2's recommendation; owners unchanged)

| ID | A2 recommendation | States | Permitted now |
| --- | --- | --- | --- |
| HW-10.a | Yes: allow named, source-labelled alternatives as internal opt-in metadata | AI_SELECTED_PROVISIONAL, MULTIPLE_VALID_PROFILES, ENGINEERING_SAFE_TO_PREPARE | INTERNAL_OPT_IN_ONLY |
| HW-10.b | Label: Vietnamese editorial convention (T1-aligned; 辛權 per all other witnesses; cell-identical to iztro 南派). Not "南派" alone, and not "全書" | AI_RECOMMENDED_FOR_VN_PROFILE | INTERNAL_OPT_IN_ONLY (label metadata) |
| HW-10.c | Natal default = P-VN-EDITORIAL (no change) | AI_RECOMMENDED_FOR_VN_PROFILE | NONE |
| SA-14 | Product uses 左輔. A 全書 clause is either labelled a substitution now, or later evaluated source-scoped with 天府 (opt-in) | AI_SELECTED_PROVISIONAL, MULTIPLE_VALID_PROFILES | INTERNAL_OPT_IN_ONLY |
| SA-13 | 2014 file prints 天梁 (machine check). Product keeps 太陽. Print-level question goes to READER_VN | TEXTUALLY_SUPPORTED (file), INSUFFICIENT_EVIDENCE (print) | NONE |
| SA-12, HW-01, tuhoa_canh.c7 | Nothing selected. No effect on the VN convention | UNRESOLVED_CONFLICT / INSUFFICIENT_EVIDENCE | NONE |
| SA-15 | Hold as not computable. None of the five profile tables (Ming AI included) yields 太陽 化科, 丁 天同 化忌 or 辛 巨門 化忌 (checked) | AI_SELECTED_PROVISIONAL, INSUFFICIENT_EVIDENCE | NONE |
| TP-OP-01 | Not needed for the VN profile, which writes full names. R6 expansions used provisionally for 全書 profiles. T1 full names match 15 of the 17 Qing abbreviations and iztro 16 (府 is contested) | AI_SELECTED_PROVISIONAL | INTERNAL_OPT_IN_ONLY |
| TP-02 | Does not arise for the default, so the decadal binding stays intact. Alternatives keep the iztro non-natal table, labelled per layer | AI_SELECTED_PROVISIONAL | NONE |
| TP-ENG-01 | Six prerequisites (see DECISIONS.json) | ENGINEERING_SAFE_TO_PREPARE, REQUIRES_POLICY_CHANGE | SEPARATE_PR_REQUIRED (metadata: INTERNAL_OPT_IN_ONLY) |
| HW-11 | Defer until after HW-01. Collating a non-2014 T1 copy is more valuable for the VN profile | INSUFFICIENT_EVIDENCE | NONE |

### Backlog dispositions (11 A2 rows)

| Class | Rows |
| --- | --- |
| VN_EDITORIAL_CHOICE | HW-10, SA-13, TP-02 |
| SOURCE_SPECIFIC_CHOICE | SA-14, TP-OP-01 |
| VALID_ALTERNATIVE | TP-ENG-01 |
| UNRESOLVED_EVIDENCE | HW-01, SA-12, tuhoa_canh.c7 |
| LOW_PRIORITY_NO_PRODUCT_IMPACT | SA-15, HW-11 |

Every disposition carries `humanGateUnchanged: true`.

## 5. Unresolved

- **A2-ESC-01.** What T1 prints at 辛權 in any copy other than the 2014 rebuild. This needs a human READER_VN.
- **A2-ESC-02.** Whether 壬 左輔 is a genuinely Vietnamese reading or a modern-school substitution that T1 shares. This is for the OWNER (HW-10.b) and a Vietnamese manual survey (A1 scope).
- **HW-01 / SA-12.** The Ming 庚 and 壬 glyphs. These matter historically, not for the VN convention.
