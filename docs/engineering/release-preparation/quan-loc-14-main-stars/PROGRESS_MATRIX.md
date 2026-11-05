# Quan Lộc × 14 main stars: progress matrix and clause triage

Baseline: `origin/main` at `674313a2`, coverage ledger v10 (`docs/knowledge/research/v3-p2-cell-coverage-ledger-v10`), release artifact `backend/src/knowledge/v3Release/v3-release.v1.json` (at baseline: 30 candidates, 28 RELEASED, 2 WITHHELD; see the current counts below). Numbers come from those artifacts, not from roadmap prose.

Source: Juan2 官祿宮, `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt` lines 737-764 (file sha256 `b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7`). Transcription of 紫微斗數全書 (iztro pin); authenticity and rights remain UNRESOLVED and every public text keeps that disclosure.

## State per star (independent flags)

Each row is a unit or star, not a palace. States are independent: RELEASED needs a registered AI editorial approval of the exact current digest; engineering VERIFIED (engine-cast witnesses) is not editorial approval.

| Star / unit | Source | State | Notes |
| --- | --- | --- | --- |
| Thiên Tướng `P2:thien_tuong:quan_loc:5` | Ref001 | **RELEASED (existing, preserved)** | digest `75d23744956f8d97735d914ff5da2a4cbc3f7038d643d66eb7889b5d52107db0`; unchanged |
| Thất Sát `P2:that_sat:quan_loc:2` (廉貞同功名顯達) | J2:753 | **RELEASED (new)** | favourable; digest `fea8e81474b2…`; pair-atomic with `liem_trinh:2` |
| Liêm Trinh `P2:liem_trinh:quan_loc:2` (七殺同軍旅出身) | J2:744 | **RELEASED (new)** | neutral; digest `6af9af257e97…`; pair-atomic with `that_sat:2` |
| Thái Dương `P2:thai_duong:quan_loc:1` (太陰同貴顯) | J2:740 | **BLOCKED / SOURCE_LIMITED** | independent Opus review of digest `925e1bd9…` REJECTED it (not recorded in the ledger; no decision, WITHHELD). Thái Âm's own Quan Lộc entry J2:746 has the grade-keyed adverse clause 陷地氣高橫破難顯達; under retained conventions CO-1 and R-GRADE it becomes an exclusion keyed to brightness; with D-1 open it is UNRESOLVED and fails closed, and `exclusion: null` wrongly takes CO-1 "report both". Precedent: Đồng–Âm pairs blocked by Thái Âm 陷 clauses (R-GRADE, DSP-46). Unblock: owner decision D-1/D-3 (R-GRADE) and D-8 (CO-1), then re-encode and re-review |
| Thái Âm `P2:thai_am:quan_loc:1` (天同同文武皆宜) | J2:746 | **BLOCKED / SOURCE_LIMITED** | 陷 clauses J2:746 (陷地氣高橫破難顯達) and J2:743 (太陰同，陷宮胥更論); legacy CSI-v2-thien_dong-quan_loc-05 is OPERAND_BRIGHTNESS. Unblock: R-GRADE (D-1, D-3) and CO-1 (D-8) |
| Tử Vi `P2:tu_vi:quan_loc:1` (天府同權貴名利兩全) | J2:738 | **BLOCKED / SOURCE_LIMITED** | omits the Thiên Phủ entry J2:745 無羊陀火鈴空耗全美 and the end 見空劫平常; legacy CSI-v1-tu_vi-quan_loc-03 carries those arms. Unblock: EX-1 / CO-1 (D-8, D-8a) |
| Thất Sát `P2:that_sat:quan_loc:1` (武曲同權貴) | J2:753 | **BLOCKED / SOURCE_LIMITED** | Vũ Khúc entry J2:742, Vũ-Sát variant 七殺同橫立功名, with the end tail 陷宮及陀鈴劫忌功名無分. Unblock: EX-1 / CO-1 (D-8, D-8a) and R-GRADE (D-1, D-3) |
| Liêm Trinh `P2:liem_trinh:quan_loc:1` (貪狼同鬧中權貴) | J2:744 | **BLOCKED / SOURCE_LIMITED** | Tham Lang entry J2:747 陷宮貪汙之官，加羊陀空劫平常. Unblock: CO-1 and EX-1 (D-8, D-8a) and R-GRADE (D-1, D-3) |
| Thiên Cơ (天梁同文武之材) | J2:739 | **SOURCE_LIMITED** (not authored) | followed by a 陷宮 tail whose attachment is the open EX-1 / B3-ADJ-v1-016 question |
| Tham Lang | J2:747 | **SOURCE_LIMITED** (not authored) | 紫微同文武之職權貴非小 is followed by the 陷宮貪汙之官，加羊陀空劫平常 tail (EX-1) |
| Vũ Khúc, Thiên Đồng, Thiên Phủ, Cự Môn, Thiên Lương | J2:741-743, 745, 748-749, 752 | not yet analysed beyond the preliminary clause triage below | need a batch (and mostly the EX-1 / D-8a decision) |
| Phá Quân | J2:754 | not yet analysed | needs a batch; CSI-D-053 / CSI-D-054 disputes in the cell |

Quan Lộc release status: 3 of 14 stars have a RELEASED unit (Thiên Tướng `:5` existing; Thất Sát `:2` and Liêm Trinh `:2` new, one pair). Existing vs new: 1 existing, 2 new RELEASED units.

Release artifact now: 37 candidates, **30 RELEASED, 7 WITHHELD** (`backend/src/knowledge/v3Release/v3-release.v1.json`; the 28 earlier released digests are unchanged). The 7 WITHHELD are the five Quan Lộc units above (`thai_duong:1`, `thai_am:1`, `tu_vi:1`, `that_sat:1`, `liem_trinh:1`), `M3:menh:thien_dong:04a` and `P2:that_sat:thien_di:5`.

### 168-cell coverage (exact before / after)

| | Before (ledger v10, `origin/main`) | After (this branch, computed from the release artifact by `currentCoverage` in `prepare-p2-palace-cohort.mjs`) |
| --- | --- | --- |
| RELEASED cells (distinct star × palace) | 14 of 168 | **16 of 168** (`quan_loc:that_sat`, `quan_loc:liem_trinh` newly RELEASED) |
| Released records | 28 | **30** |
| Registered records | 37 | 37 |

The committed ledger v10 is **not** updated: its inputs only cover the Ref001 packet, the M3 Mệnh waves and Wave 2f, so it does not ingest the Quan Lộc batch-1 units at all (in v10 `quan_loc:that_sat` and `quan_loc:liem_trinh` are `NO_UNIT`, and the reading above is not in its 429 counted units). The established process is a new additive ledger version (as v9 and v10 were) pinned to the reconciled release, built on the latest `main`, with the generator extended by a Quan Lộc batch-1 layer. That needs the generator and validator changes plus the Git blob pins, so it is left as a separate step after this branch is rebased on the latest `main`. The generated preparation file `quan-loc-batch1-cohort/prepared-records.generated.json` records the 16/30 numbers (its `ledgerSnapshot.matchesCurrentRelease` stays `false`, as before, because that field compares against the older v7 snapshot).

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

## Batch-1 status (units packet, 2026-11-05; updated after the pair release)

Seven co-host units are AUTHORED, COMPILED, VERIFIED (42 engine-cast witnesses) and registered. Two are RELEASED (the Thất Sát:2 / Liêm Trinh:2 pair, each on a registered AI editorial approval of its current digest, released atomically); five stay WITHHELD. Engineering verification is not editorial approval. The per-unit state table above is the current record; the older source/domain disposition below is kept for its blocking clauses.

### Source/domain review disposition (two independent advisory reviews)

Four of the seven are BLOCKED / SOURCE_LIMITED and are not release candidates. They stay registered WITHHELD and are never served.

| Unit | State | Exact blocking clauses | Convention decision that unblocks it |
| --- | --- | --- | --- |
| P2:that_sat:quan_loc:1 | BLOCKED / SOURCE_LIMITED | J2:742 Vũ Khúc entry, Vũ-Sát variant 七殺同橫立功名, with the end tail 陷宮及陀鈴劫忌功名無分 | EX-1 / CO-1 attachment (D-8, D-8a) and R-GRADE (DSP-37; D-1, D-3) |
| P2:liem_trinh:quan_loc:1 | BLOCKED / SOURCE_LIMITED | J2:747 Tham Lang entry 陷宮貪汙之官，加羊陀空劫平常 | CO-1 and EX-1 (D-8, D-8a) and R-GRADE (D-1, D-3) |
| P2:thai_am:quan_loc:1 | BLOCKED / SOURCE_LIMITED | 陷 clauses J2:746 (陷地氣高橫破難顯達) and J2:743 (太陰同，陷宮胥更論); legacy CSI-v2-thien_dong-quan_loc-05 is OPERAND_BRIGHTNESS | R-GRADE brightness profile (D-1, D-3) and CO-1 (D-8) |
| P2:tu_vi:quan_loc:1 | BLOCKED / SOURCE_LIMITED | omits the Thiên Phủ entry J2:745 無羊陀火鈴空耗全美 and the end 見空劫平常; legacy CSI-v1-tu_vi-quan_loc-03 carries those arms | EX-1 / CO-1 (D-8, D-8a) |

Cause: `exclusion: null` silently takes the alternative of the retained, un-adopted conventions CO-1, EX-1 and R-GRADE(DSP-37) in `docs/knowledge/research/v3-domain-rulings-p1/conventions.json`. Unblocking needs an owner decision on those conventions, then a re-encoded unit and a fresh review.

Candidates after review: P2:that_sat:quan_loc:2 and P2:liem_trinh:quan_loc:2 passed and are now RELEASED. P2:thai_duong:quan_loc:1 was PASS_WITH_NOTES at source/domain review but the later independent AI editorial review REJECTED it (J2:746 grade-keyed clause, CO-1 / R-GRADE, D-1 open); it is BLOCKED / SOURCE_LIMITED like the four above and the rejection is not recorded in the ledger.

Open questions for review: seat-grade openings not encoded as gates; mid-entry malefic clauses not taken as exclusions (legacy CSI-v1-tu_vi-quan_loc-03 differs); no P1 relations yet for these units.
