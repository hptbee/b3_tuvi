# Quan Lộc × 14 main stars: progress matrix and clause triage

Baseline: `origin/main` at `674313a2`, coverage ledger v10 (`docs/knowledge/research/v3-p2-cell-coverage-ledger-v10`), release artifact `backend/src/knowledge/v3Release/v3-release.v1.json` (30 candidates: 28 RELEASED, 2 WITHHELD). Numbers come from those artifacts, not from roadmap prose.

Source: Juan2 官祿宮, `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt` lines 737-764 (file sha256 `b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7`). Transcription of 紫微斗數全書 (iztro pin); authenticity and rights remain UNRESOLVED and every public text keeps that disclosure.

## State per star (independent flags)

| Star | SOURCE_LOCATED | AUTHORED | COMPILED | VERIFIED | CANON-REG | ED-APPROVED | RELEASED |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Thiên Tướng | yes | 7 units (Ref001) | 7 | 0 (ledger) | `:5` | `:5` | **`:5` (existing, preserved)** |
| Tử Vi | yes (J2:738) | legacy CSI 8, not counted | no | no | no | no | no |
| Thiên Phủ | yes (J2:745) | legacy CSI 5, not counted | no | no | no | no | no |
| Thiên Đồng | yes (J2:743) | legacy CSI 7, not counted | no | no | no | no | no |
| Thiên Cơ, Thái Dương, Vũ Khúc, Liêm Trinh, Thái Âm, Tham Lang, Cự Môn, Thiên Lương, Thất Sát, Phá Quân | yes | none | no | no | no | no | no |

Existing vs new: 1 existing RELEASED Quan Lộc unit (Thiên Tướng `:5`, content digest `75d23744956f8d97735d914ff5da2a4cbc3f7038d643d66eb7889b5d52107db0`); 0 new so far.

## Why most stars are not yet publishable

Every 官祿宮 entry opens with a brightness-gated clause (入廟 / 陷宮), so any unit built on the opening needs the brightness profile (D-1/D-3). Entries that end in a 羊陀火鈴空劫 tail make every favourable co-host clause depend on the unresolved tail-attachment question (EX-1 / B3-ADJ-v1-016 / DSP-12), the same open finding as Thiên Tướng `:5` (R-P1-1-ATT-01). Disputes recorded for this palace: CSI-D-052 (Cơ-Âm), CSI-D-053 (Tử-Phá), CSI-D-054 (Phá with malefics), CSI-D-055 (Đồng clause run-together), CSI-D-056 (Dương with Xương/Khúc).

## Clause triage (preliminary; every row still needs independent source/domain review)

"Tail" = the adverse malefic tail occurs AFTER the clause inside the same entry (can negate a favourable clause). "Pre-tail" = the tail occurs before the clause. Only clauses that need no brightness gate, no tail attachment and no disputed reading are candidates for batch 1.

| Star | Same-palace co-host clause (J2 line) | Polarity | Blocker | Triage |
| --- | --- | --- | --- | --- |
| Liêm Trinh | 貪狼同鬧中權貴 (744) | favourable-in-turmoil | none (entry has no tail) | candidate |
| Liêm Trinh | 七殺同軍旅出身 (744) | neutral/military origin | none | candidate |
| Liêm Trinh | 天相天府同衣錦富貴 (744) | favourable | disjunction of two co-hosts | split by co-host, review |
| Thất Sát | 武曲同權貴 (753) | favourable | none (entry has no tail) | candidate |
| Thất Sát | 廉貞同功名顯達 (753) | favourable | none | candidate |
| Thái Âm | 天同同文武皆宜 (746) | favourable | none (no tail) | candidate |
| Thái Âm | 天機同鬧中進身吏員立腳 (746) | mixed | CSI-D-052 | hold |
| Thiên Cơ | 天梁同文武之材 (739) | favourable | pre-tail only | candidate |
| Thiên Cơ | 太陰同名振邊夷 (739) | favourable | CSI-D-052 | hold |
| Thái Dương | 太陰同貴顯 (740) | favourable | pre-tail only | candidate |
| Tử Vi | 天府同權貴名利兩全 (738) | favourable | pre-tail only | candidate |
| Tử Vi | 破軍同鬧中安身 (738) | mixed | CSI-D-053 | hold |
| Phá Quân | 廉貞同文人不耐久，胥吏最美 (754) | mixed | pre-tail only | candidate |
| Phá Quân | 紫微同宮名振揚 (754) | favourable | CSI-D-053 | hold |
| Phá Quân | 武曲同加權祿 (754) | favourable | tail follows | blocked (EX-1) |
| Cự Môn | 太陽同有進退 (748) | mixed | tail follows but clause is not favourable | candidate, review |
| Cự Môn | 天機同在卯宮吉美 / 酉宮雖美無始終 (749) | favourable / qualified | tail follows | blocked (EX-1) |
| Thiên Đồng | 巨門同先小後大 (743) | mixed | CSI-D-055 | hold |
| Thiên Lương | 天同同權貴不小, 天機同崢嶸貴顯 (752) | favourable | tail follows | blocked (EX-1) |
| Thiên Phủ | 紫微同文武聲名, 廉貞武曲同權貴 (745) | favourable | tail follows (見空劫平常) | blocked (EX-1) |
| Tham Lang | 紫微同文武之職權貴非小 (747) | favourable | tail follows | blocked (EX-1) |
| Vũ Khúc | 貪狼同, 破軍同, 七殺同 (741-742) | mixed/favourable | tail follows (陷宮及陀鈴劫忌) | blocked (EX-1) |

Clauses naming 會 (meeting, tam hợp) or supporting stars (昌曲左右魁鉞) are out of scope for this session (P3/M5 and supporting-star cohorts).

## Batch-1 status (units packet, 2026-11-05)

Seven co-host units are AUTHORED, COMPILED, VERIFIED (42 engine-cast witnesses) and registered privately (WITHHELD). None is editorially approved or RELEASED; engineering verification is not editorial approval.

| Unit | Source | State |
| --- | --- | --- |
| P2:that_sat:quan_loc:1 (武曲同權貴) | J2:753 | **BLOCKED / SOURCE_LIMITED**; engine-VERIFIED but not a release candidate |
| P2:that_sat:quan_loc:2 (廉貞同功名顯達) | J2:753 | VERIFIED, unreleased; source/domain review PASS |
| P2:liem_trinh:quan_loc:1 (貪狼同鬧中權貴) | J2:744 | **BLOCKED / SOURCE_LIMITED**; engine-VERIFIED but not a release candidate |
| P2:liem_trinh:quan_loc:2 (七殺同軍旅出身) | J2:744 | VERIFIED, unreleased; source/domain review PASS |
| P2:thai_am:quan_loc:1 (天同同文武皆宜) | J2:746 | **BLOCKED / SOURCE_LIMITED**; engine-VERIFIED but not a release candidate |
| P2:thai_duong:quan_loc:1 (太陰同貴顯) | J2:740 | VERIFIED, unreleased; PASS_WITH_NOTES (R-GRADE undecided; J2:746 陷地 disclosed) |
| P2:tu_vi:quan_loc:1 (天府同權貴名利兩全) | J2:738 | **BLOCKED / SOURCE_LIMITED**; engine-VERIFIED but not a release candidate |

Not authored: Thiên Cơ J2:739 天梁同文武之材 — followed by a 陷宮 tail whose attachment is the open EX-1 / B3-ADJ-v1-016 question; SOURCE_LIMITED/BLOCKED pending that decision.

### Source/domain review disposition (two independent advisory reviews)

Four of the seven are BLOCKED / SOURCE_LIMITED and are not release candidates. They stay registered WITHHELD and are never served.

| Unit | State | Exact blocking clauses | Convention decision that unblocks it |
| --- | --- | --- | --- |
| P2:that_sat:quan_loc:1 | BLOCKED / SOURCE_LIMITED | J2:742 Vũ Khúc entry, Vũ-Sát variant 七殺同橫立功名, with the end tail 陷宮及陀鈴劫忌功名無分 | EX-1 / CO-1 attachment (D-8, D-8a) and R-GRADE (DSP-37; D-1, D-3) |
| P2:liem_trinh:quan_loc:1 | BLOCKED / SOURCE_LIMITED | J2:747 Tham Lang entry 陷宮貪汙之官，加羊陀空劫平常 | CO-1 and EX-1 (D-8, D-8a) and R-GRADE (D-1, D-3) |
| P2:thai_am:quan_loc:1 | BLOCKED / SOURCE_LIMITED | 陷 clauses J2:746 (陷地氣高橫破難顯達) and J2:743 (太陰同，陷宮胥更論); legacy CSI-v2-thien_dong-quan_loc-05 is OPERAND_BRIGHTNESS | R-GRADE brightness profile (D-1, D-3) and CO-1 (D-8) |
| P2:tu_vi:quan_loc:1 | BLOCKED / SOURCE_LIMITED | omits the Thiên Phủ entry J2:745 無羊陀火鈴空耗全美 and the end 見空劫平常; legacy CSI-v1-tu_vi-quan_loc-03 carries those arms | EX-1 / CO-1 (D-8, D-8a) |

Cause: `exclusion: null` silently takes the alternative of the retained, un-adopted conventions CO-1, EX-1 and R-GRADE(DSP-37) in `docs/knowledge/research/v3-domain-rulings-p1/conventions.json`. Unblocking needs an owner decision on those conventions, then a re-encoded unit and a fresh review.

Remaining candidates (still unreleased, still need a registered AI editorial review of the exact digest): P2:that_sat:quan_loc:2 (PASS), P2:liem_trinh:quan_loc:2 (PASS), P2:thai_duong:quan_loc:1 (PASS_WITH_NOTES: R-GRADE undecided; Thái Âm entry 陷地 clause J2:746 disclosed in Vietnamese).

Open questions for review: seat-grade openings not encoded as gates; mid-entry malefic clauses not taken as exclusions (legacy CSI-v1-tu_vi-quan_loc-03 differs); no P1 relations yet for these units.
