# Final knowledge maturity (wave 2)

Every count below is reproduced by `node docs/knowledge/research/knowledge-wave-2/maturity-counts.mjs` (run from the repository root), except figures marked † — those are taken from the file cited in the same row (blind-read agreement from VALIDATION.md, dossier rule count from SUPPORTING_STAR_DOSSIERS.md, readiness scores from SOURCE_REVIEW_READINESS.md, PR #83 corrections from GAP_CLOSURE_DELTA.json → pr83Corrections).

This report gives no single percentage, because none would mean anything across these dimensions. It makes no claim about prediction accuracy: no B3 research measures it.

**Base.** The wave started at `dee49e0`. While it ran, `main` advanced to `cb499ce` through other tracks (batch 37; PRs #85 and #86), and this branch is now based on `81ac167`, whose tree equals `cb499ce`. Changes from those tracks are attributed to them, not to this wave.

## A. Source coverage

| Measure | Value |
| --- | --- |
| Ming print 子060-0001 (W1): pages transcribed by AI in this wave | 139 pages in 11 files ([w1-transcriptions/](w1-transcriptions/)): 23,420 distinct transcribed characters (numbered text lines, blind read B excluded); 29,922 Chinese characters in all file content including headers, notes and the second blind read |
| …of which independently double-read (blind) | 13 pages (卷二 一十四等訣, 冊1 61–67R); 95.3 % character agreement † (VALIDATION.md) |
| W1 sections mapped by heading, frame and leaf | 目錄; 卷一 太微賦; 卷二 骨髓賦註解, 太微賦註解, 一十四等訣, 定局 lists; 卷三 placement rules and both charts; 卷五 method, temporal and 諸星同位垣 sections ([CLASSICAL_FORMATION_SOURCE_MAP.md](CLASSICAL_FORMATION_SOURCE_MAP.md)) |
| Qing 全書 transcriptions used | Wikisource 卷一 rev 7913704, 卷二 rev 1963110, 卷三 rev 2268626; iztro 卷二/卷三 (one family) |
| Other witnesses | Daozang 《紫微斗數》 (different work); T1 (separate profile); V1 (dependent); H1 (relays T1) |
| Still unread or unavailable | W1 諸星問答論 (冊1 13–38), 女命/補遺骨髓賦註解, 卷四 palace frames, 卷六–七; any second printed edition; Hàm Số / Tổng Hợp prints |

## B. Major-star completeness

| Measure | Value |
| --- | --- |
| Canonical coverage (current `main`) | 167/168 contextual, 1 locator-only (Thất Sát × Tài Bạch). The 165 → 167 change comes from **batch 37**, not this wave. |
| Records added by this wave | 0 |
| Compared cells (incl. disputed) / cells with contradiction flags | 41 / 20 (index metrics) |
| Semantic gain from this wave | new chart and table evidence for the brightness of all 14 stars (BRIGHTNESS_SOURCE_MATRIX); none of it is entered as records |

## C. Supporting-star maturity

| Measure | Value |
| --- | --- |
| Observed inventory | 52 records covering 86 runtime-placed entries; 102 sourced rules in the inventory |
| Pilot dossiers | 6 star groups; about 190 conditional rules † ([SUPPORTING_STAR_DOSSIERS.md](SUPPORTING_STAR_DOSSIERS.md)) |
| Operand terms collated | 12 |
| Indexed supporting-star records | **0** (the coverage contract is a proposal only) |

## D. Formation maturity (63)

| Measure | Value |
| --- | --- |
| Baseline B3 decisions | 14 AI_ACCEPTED, 9 CONFLICT, 1 UNRESOLVED, 39 PASSAGE_NOT_LOCATED |
| With a Chinese governing passage for the formation itself | 56. Counting the 4 RELATED_DIFFERENT_SEMANTICS cases, whose passages govern a related but different pattern, 60 have some Chinese passage; the other 3 have none (NOT_FOUND, MODERN_CONVENTION_ONLY, VIETNAMESE_AUTHORED_ONLY) |
| Identity class | 35 EXACT_NAMED, 14 SAME_CONFIGURATION_OTHER_NAME, 7 PARTIAL_CONDITION, 4 RELATED_DIFFERENT_SEMANTICS, 1 NOT_FOUND, 1 MODERN_CONVENTION_ONLY, 1 VIETNAMESE_AUTHORED_ONLY |
| Governing passages recorded | 281 |
| Governing line located in W1 (AI) | 59 (44 with no variant detected, 14 with substantive variants, 1 with minor differences) |
| EXACT_NAMED with a W1 line and no detected variant | 27 |
| With at least one source-vs-runtime observation | 63 |
| With witness-to-witness contradictions | 55 |
| Blockers | 52: 43 open; 9 narrowed by W1 AI readings pending human check |
| Expert-verified definitions / verified executable formulas | **0 / 0** |

"Exact named" means the name or configuration is attested. It does not mean the runtime formula is correct, and it does not mean the historical meaning is settled.

## E. Temporal maturity

| Measure | Value |
| --- | --- |
| Calculation-rule rows / interpretation-rule rows ([TEMPORAL_INTERPRETATION_RESEARCH.md](TEMPORAL_INTERPRETATION_RESEARCH.md)) | 40 / 25 |
| Historically attested calculation rules | đại hạn starting palace (命前/後一宮; already in B3, now Ming-attested); tiểu hạn starts 辰/戌/未/丑 with direction by sex; 童限; 太歲 palace; annual 祿/羊/陀 by year stem (worked examples only); 斗君 from the 流年太歲 palace |
| Not attested in any 全書 witness read | đại hạn start age and step (T1 gives a start age from the Cục); lưu Tứ Hóa; flying / palace-stem 四化; 流昌 placement |
| Runtime basis | modern iztro profile (AI_ACCEPTED, not public), unchanged |

## F. Expert-review maturity

| Measure | Value |
| --- | --- |
| Human-verified readings | **0** |
| AI-only W1 transcribed characters (distinct text) | 23,420 |
| Blockers narrowed only by AI readings | 9 |
| Human review items | PR #83 HQ-01…10 plus wave-2 HW-01…11 ([HUMAN_REVIEW_QUEUE_DELTA.md](HUMAN_REVIEW_QUEUE_DELTA.md)) |

## G. Gap delta (PR #83's 94 gaps)

| State | Count |
| --- | ---: |
| MATERIAL_EVIDENCE_GAIN | 33 |
| PARTIALLY_NARROWED | 19 |
| HUMAN_VERIFICATION_REQUIRED | 17 |
| ACCESS_OR_RIGHTS_BLOCKED | 12 |
| CODEX_HANDOFF | 6 |
| RESOLVED_BY_SOURCE_EVIDENCE | 1 (FKA-SUP-003) |
| STANDARDIZED_WITHOUT_NEW_EVIDENCE | 2 |
| STILL_OPEN | 2 |
| NOT_APPLICABLE | 2 |
| DEPENDENT_SOURCE_ONLY | 0 |

FKA-MAJ-002 and FKA-MAJ-003 stay HUMAN_VERIFICATION_REQUIRED. Batch 37 filled their canonical cells from own-star Q&A palace clauses, which is another track's coverage decision; it does not answer PR #83's question about an own palace-profile entry (HQ-03), and wave 2 does not answer it either.

Details and 14 substantive corrections to PR #83 † (16 entries, 2 of them confirmations): [GAP_CLOSURE_DELTA.json](GAP_CLOSURE_DELTA.json).

## H. Source Review readiness

No candidate is eligible (0 of 16 †). None meets criterion 7 (profile compatibility) or criterion 9 (independent reachable examples), and every W1 reading remains AI-only. Prepared review inputs for the top six candidates are in [SOURCE_REVIEW_READINESS.md](SOURCE_REVIEW_READINESS.md).
