# Quan Lộc × 14 main stars: progress matrix and clause triage

Baseline: `origin/main` at `674313a2`, coverage ledger v10 (`docs/knowledge/research/v3-p2-cell-coverage-ledger-v10`), release artifact `backend/src/knowledge/v3Release/v3-release.v1.json` (at baseline: 30 candidates, 28 RELEASED, 2 WITHHELD; see the current counts below). Numbers come from those artifacts, not from roadmap prose.

Source: Juan2 官祿宮, `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt` lines 737-764 (file sha256 `b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7`). Transcription of 紫微斗數全書 (iztro pin); authenticity and rights remain UNRESOLVED and every public text keeps that disclosure.

## State per star (independent flags)

Each row is a unit or star, not a palace. States are independent: RELEASED needs a registered AI editorial approval of the exact current digest; engineering VERIFIED (engine-cast witnesses) is not editorial approval.

| Star / unit | Source | State | Notes |
| --- | --- | --- | --- |
| Thiên Tướng `P2:thien_tuong:quan_loc:5` | Ref001 | **RELEASED (existing, preserved)** | digest `75d23744956f8d97735d914ff5da2a4cbc3f7038d643d66eb7889b5d52107db0`; unchanged |
| Thất Sát `P2:that_sat:quan_loc:2` (廉貞同功名顯達) | J2:753 | **HELD, re-encoded, WITHHELD (no decision)** | Favourable. The approval of the batch-1 digest `fea8e81474b2…` (commit `146cc699`) was removed on this unmerged branch. Its `exclusion: null` omits the CO-1 supporting-star arms of J2:755-763: its own `positive_b` (Mùi, Kình Dương + Hỏa Tinh) was served as plain APPLIES, where chosen CO-1 gives EXCLUDED and REPORT_BOTH at most APPLIES_UNDER_CONVENTION. Now the r2 successor under the same id: digest `6349d6858c27…`, packet `v3-p2-quan-loc-units-r2`, cohort `quan-loc-batch2-cohort`. Hỏa Tinh → EXCLUDED; Văn Khúc / Tả Phù / Hữu Bật + a malefic → EXCLUDED; Hữu Bật / Kình Dương / Linh Tinh (陷 brightness leaves) and Đà La (加吉星) → UNRESOLVED; a minor in the host with a malefic only opposite → APPLIES_UNDER_CONVENTION. Served only where it APPLIES convention-free, after a fresh registered review |
| Liêm Trinh `P2:liem_trinh:quan_loc:2` (七殺同軍旅出身) | J2:744 | **HELD, WITHHELD (no decision)** | Neutral; digest `6af9af257e97…` unchanged. Its approval was removed because it is pair-atomic with `that_sat:2`. It is CO-1-robust on its own: the supporting-star verdicts concern level of success, not origin, and the DSP-28 timing rule applies only against a favourable candidate. Needs a fresh review together with the successor |
| Thái Dương `P2:thai_duong:quan_loc:1` (太陰同貴顯) | J2:740 | **BLOCKED / SOURCE_LIMITED** | independent Opus review of digest `925e1bd9…` REJECTED it (not recorded in the ledger; no decision, WITHHELD). Thái Âm's own Quan Lộc entry J2:746 has the grade-keyed adverse clause 陷地氣高橫破難顯達; under retained conventions CO-1 and R-GRADE it becomes an exclusion keyed to brightness; with D-1 open it is UNRESOLVED and fails closed, and `exclusion: null` wrongly takes CO-1 "report both". Precedent: Đồng–Âm pairs blocked by Thái Âm 陷 clauses (R-GRADE, DSP-46). Unblock: owner decision D-1/D-3 (R-GRADE) and D-8 (CO-1), then re-encode and re-review |
| Thái Âm `P2:thai_am:quan_loc:1` (天同同文武皆宜) | J2:746 | **BLOCKED / SOURCE_LIMITED** | 陷 clauses J2:746 (陷地氣高橫破難顯達) and J2:743 (太陰同，陷宮胥更論); legacy CSI-v2-thien_dong-quan_loc-05 is OPERAND_BRIGHTNESS. Unblock: R-GRADE (D-1, D-3) and CO-1 (D-8) |
| Tử Vi `P2:tu_vi:quan_loc:1` (天府同權貴名利兩全) | J2:738 | **BLOCKED / SOURCE_LIMITED** | omits the Thiên Phủ entry J2:745 無羊陀火鈴空耗全美 and the end 見空劫平常; legacy CSI-v1-tu_vi-quan_loc-03 carries those arms. Unblock: EX-1 / CO-1 (D-8, D-8a) |
| Thất Sát `P2:that_sat:quan_loc:1` (武曲同權貴) | J2:753 | **BLOCKED / SOURCE_LIMITED** | Vũ Khúc entry J2:742, Vũ-Sát variant 七殺同橫立功名, with the end tail 陷宮及陀鈴劫忌功名無分. Unblock: EX-1 / CO-1 (D-8, D-8a) and R-GRADE (D-1, D-3) |
| Liêm Trinh `P2:liem_trinh:quan_loc:1` (貪狼同鬧中權貴) | J2:744 | **BLOCKED / SOURCE_LIMITED** | Tham Lang entry J2:747 陷宮貪汙之官，加羊陀空劫平常. Unblock: CO-1 and EX-1 (D-8, D-8a) and R-GRADE (D-1, D-3) |
| Thiên Cơ (天梁同文武之材) | J2:739 | **SOURCE_LIMITED** (not authored) | followed by a 陷宮 tail whose attachment is the open EX-1 / B3-ADJ-v1-016 question |
| Tham Lang | J2:747 | **SOURCE_LIMITED** (not authored) | 紫微同文武之職權貴非小 is followed by the 陷宮貪汙之官，加羊陀空劫平常 tail (EX-1) |
| Cự Môn | J2:748-749 | **BLOCKED / SOURCE_LIMITED** (no CLEAN unit) | Every clause is brightness-gated, followed by the J2:749 end tail 陷宮遭悔吝，加羊陀火鈴空劫更不美，退宮卸職, or both. **太陽同有進退 is overturned** (it was "candidate, review"): the attached 入廟久長 is a grade-keyed counter-arm on the pair itself, decisive across the registered profiles (W2/WQC: 入廟 at both Cự–Dương seats; RT: at neither); its referent (Cự, Dương or both) is an open reading; EX-1 covers co-host sub-clauses whatever their polarity; and CO-1 applies from J2:740 不見羊陀火鈴吉. 天機同在卯宮吉美 / 在酉宮雖美無始終 are on J2:748, not 749; they carry the J2:749 tail (EX-1) and Thiên Cơ 陷宮退官失職 (R-GRADE, fail-closed). Unblock: D-1/D-3 (R-GRADE); D-8/D-8a (EX-1 attachment of J2:749, CO-1 for J2:740); a reading ruling on 入廟久長; the 空 identity (DSP-34) |
| Vũ Khúc | J2:741-742 (+ co-host clauses in 745, 747, 751, 753, 754) | **BLOCKED / SOURCE_LIMITED** (no CLEAN unit) | The end tail J2:742 陷宮及陀鈴劫忌功名無分 is grade-keyed and malefic/忌-keyed. EX-1 covers every Vũ-hosted co-host clause; CO-1 + R-GRADE cover every clause of another host that names Vũ Khúc. Legacy CSI-v1-thien_phu-quan_loc-05 is OPERAND_BLOCKED for this reason. Unblock: D-8/D-8a (EX-1, CO-1); D-1 (T1 hãm vs W2/WQC 平 at Tị/Hợi is decisive); D-3 (忌 table); reading rulings on 陷宮及陀鈴劫忌 (及 conjunctive or disjunctive) and on 加權祿 (J2:754); a transmission ruling on 與安身 (J2:741/742); relation rows for the Vũ–Sát and Vũ–Phá pairs |
| Thiên Phủ | J2:745 | **BLOCKED / SOURCE_LIMITED** (no CLEAN unit) | Every clause is brightness-keyed (入廟), followed by 見空劫平常 (EX-1), or meets a co-host entry clause that runs against it (CO-1 / R-GRADE). No clause of J2:745 escapes a tail. Unblock: D-8/D-8a (is 見空劫平常 entry-level or pair-level; does the mid-entry 無羊陀火鈴空耗全美 exclude the later pair clauses); D-8 CO-1 (Liêm, Tử and Vũ entries; Hữu Bật J2:758 陷宮); D-1/D-3 (R-GRADE); readings DSP-34 (空), the 耗 identity (HW31-A-08) and DSP-12 |
| Thiên Đồng | J2:743 (+ 746, 752) | **BLOCKED / SOURCE_LIMITED** (no CLEAN unit) | 巨門同先小後大 has its own end tail 陷宮胥更論 (EX-1; D-1 decisive, T1 hãm vs W2/WQC 不得地), meets the Cự entry's 陷宮遭悔吝 + 加羊陀火鈴空劫更不美 (CO-1, R-GRADE), and has the DSP-28 timing issue and CSI-D-055. The 太陽昌曲… / 同權貴太陰同 span is run-together (DSP-48 / CSI-D-055). 天同同文武皆宜 is the existing blocked `thai_am:1`. Unblock: D-1/D-3, D-8/D-8a, a second witness for DSP-48 |
| Thiên Lương | J2:752 | **BLOCKED / SOURCE_LIMITED** (no CLEAN unit) | 天同同權貴不小 and 天機同崢嶸貴顯 are followed by the end tail 加羊陀火鈴空劫平 (EX-1). They also meet the co-host's grade-keyed clause (Đồng 陷宮胥更論; Cơ 陷宮退官失職), which is R-GRADE and the `thai_duong:1` rejection pattern. Whether 廟午 is a brightness or a branch condition is open. Unblock: D-1 (any registered profile clears R-GRADE for both pairs); D-8/D-8a (EX-1 entry or pair level; CO-1 for J2:739 見羊陀火鈴方宜); DSP-48 for the Đồng pair |
| Phá Quân `P2:pha_quan:quan_loc:3` (廉貞同文人不耐久，胥吏最美) | J2:754 | **AUTHORED, BLOCKED pending an R2 ruling (not registered)** | MIXED, Mão/Dậu. Recorded in `blocked[]` of `v3-p2-quan-loc-units-r2` with its full encoding: R1, the mid-entry tail 加羊陀火鈴平常 as an exclusion (EX-1 mid-entry extension + B3-ADJ-v1-016; CSI-D-054 disclosed); R4, the supporting-star arms (右弼陷宮 UNRESOLVED; 曲/輔/弼 + 空劫 EXCLUDE); R3, 胥吏最美 read as the second limb of 廉貞同, with the alternative disclosed. **R2 blocks it.** J2:744 紫微會三方文職諭 is met on every positive, because Tử Vi is always in Liêm Trinh's tam hợp; its 文職 verdict can run against 文人不耐久; and 諭 is an open reading. Under chosen CO-1 the unit is never servable; under REPORT_BOTH, CO-1 is decisive on every positive. No adopted convention resolves this: it needs a recorded domain ruling (a reviewed relation, or a CO-1 coding with a reading of 諭). The other Phá Quân clauses (武曲同加權祿, 紫微同宮名振揚, 破軍廟旺…) stay BLOCKED (EX-1 / CO-1 / SCOPE-1 / D-1, CSI-D-053) |

Quan Lộc release status: 1 of 14 stars has a RELEASED unit (Thiên Tướng `:5`, existing). The Thất Sát `:2` / Liêm Trinh `:2` pair is held (see below).

Release artifact now: 37 candidates, **28 RELEASED, 9 WITHHELD** (`backend/src/knowledge/v3Release/v3-release.v1.json`). The 28 released records are byte-identical to the earlier release. The 9 WITHHELD are the seven Quan Lộc batch-1 tokens (`that_sat:2` now carries its r2 successor record), `M3:menh:thien_dong:04a` and `P2:that_sat:thien_di:5`.

### 168-cell coverage (exact before / after)

| | Before (ledger v10, `origin/main`) | After (this branch, computed from the release artifact by `currentCoverage` in `prepare-p2-palace-cohort.mjs`) |
| --- | --- | --- |
| RELEASED cells (distinct star × palace) | 14 of 168 | **14 of 168** (the pair is held) |
| Released records | 28 | **28** |
| Registered records | 37 | 37 |

The committed ledger v10 is **not** updated: its inputs only cover the Ref001 packet, the M3 Mệnh waves and Wave 2f, so it does not ingest the Quan Lộc batch-1 units at all (in v10 `quan_loc:that_sat` and `quan_loc:liem_trinh` are `NO_UNIT`, and the reading above is not in its 429 counted units). The established process is a new additive ledger version (as v9 and v10 were) pinned to the reconciled release, built on the latest `main`, with the generator extended by a Quan Lộc batch-1 layer. That needs the generator and validator changes plus the Git blob pins, so it is left as a separate step after this branch is rebased on the latest `main`. The generated preparation file `quan-loc-batch1-cohort/prepared-records.generated.json` records the 14/28 numbers (its `ledgerSnapshot.matchesCurrentRelease` stays `false`, as before, because that field compares against the older v7 snapshot).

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
| Phá Quân | 廉貞同文人不耐久，胥吏最美 (754) | mixed | the mid-entry tail is an exclusion (R1); R2: 紫微會三方文職諭 is always met | authored, BLOCKED pending an R2 ruling |
| Phá Quân | 紫微同宮名振揚 (754) | favourable | CSI-D-053 | hold |
| Phá Quân | 武曲同加權祿 (754) | favourable | tail follows | blocked (EX-1) |
| Cự Môn | 太陽同有進退 (748) | mixed | attached 入廟久長 grade-keyed counter-arm (D-1 decisive); EX-1 also covers mixed clauses | **overturned: BLOCKED** |
| Cự Môn | 天機同在卯宮吉美 / 酉宮雖美無始終 (748) | favourable / qualified | tail follows | blocked (EX-1) |
| Thiên Đồng | 巨門同先小後大 (743) | mixed | CSI-D-055 | hold |
| Thiên Lương | 天同同權貴不小, 天機同崢嶸貴顯 (752) | favourable | tail follows | blocked (EX-1) |
| Thiên Phủ | 紫微同文武聲名, 廉貞武曲同權貴 (745) | favourable | tail follows (見空劫平常) | blocked (EX-1) |
| Tham Lang | 紫微同文武之職權貴非小 (747) | favourable | tail follows | blocked (EX-1) |
| Vũ Khúc | 貪狼同, 破軍同, 七殺同 (741-742) | mixed/favourable | tail follows (陷宮及陀鈴劫忌) | blocked (EX-1) |

Clauses naming 會 (meeting, tam hợp) or supporting stars (昌曲左右魁鉞) are out of scope for this session (P3/M5 and supporting-star cohorts).

## Batch-1 status (units packet, 2026-11-05; updated after the pair release)

Seven co-host units are AUTHORED, COMPILED, VERIFIED (42 engine-cast witnesses) and registered. None is RELEASED: the Thất Sát:2 / Liêm Trinh:2 pair was released and is now held (see below), and the other five stay WITHHELD. Engineering verification is not editorial approval. The per-unit state table above is the current record; the older source/domain disposition below is kept for its blocking clauses.

### Source/domain review disposition (two independent advisory reviews)

Four of the seven are BLOCKED / SOURCE_LIMITED and are not release candidates. They stay registered WITHHELD and are never served.

| Unit | State | Exact blocking clauses | Convention decision that unblocks it |
| --- | --- | --- | --- |
| P2:that_sat:quan_loc:1 | BLOCKED / SOURCE_LIMITED | J2:742 Vũ Khúc entry, Vũ-Sát variant 七殺同橫立功名, with the end tail 陷宮及陀鈴劫忌功名無分 | EX-1 / CO-1 attachment (D-8, D-8a) and R-GRADE (DSP-37; D-1, D-3) |
| P2:liem_trinh:quan_loc:1 | BLOCKED / SOURCE_LIMITED | J2:747 Tham Lang entry 陷宮貪汙之官，加羊陀空劫平常 | CO-1 and EX-1 (D-8, D-8a) and R-GRADE (D-1, D-3) |
| P2:thai_am:quan_loc:1 | BLOCKED / SOURCE_LIMITED | 陷 clauses J2:746 (陷地氣高橫破難顯達) and J2:743 (太陰同，陷宮胥更論); legacy CSI-v2-thien_dong-quan_loc-05 is OPERAND_BRIGHTNESS | R-GRADE brightness profile (D-1, D-3) and CO-1 (D-8) |
| P2:tu_vi:quan_loc:1 | BLOCKED / SOURCE_LIMITED | omits the Thiên Phủ entry J2:745 無羊陀火鈴空耗全美 and the end 見空劫平常; legacy CSI-v1-tu_vi-quan_loc-03 carries those arms | EX-1 / CO-1 (D-8, D-8a) |

Cause: `exclusion: null` silently takes the alternative of the retained, un-adopted conventions CO-1, EX-1 and R-GRADE(DSP-37) in `docs/knowledge/research/v3-domain-rulings-p1/conventions.json`. Unblocking needs an owner decision on those conventions, then a re-encoded unit and a fresh review.

Candidates after review: P2:that_sat:quan_loc:2 and P2:liem_trinh:quan_loc:2 passed and were RELEASED, then held (see the last section). P2:thai_duong:quan_loc:1 was PASS_WITH_NOTES at source/domain review but the later independent AI editorial review REJECTED it (J2:746 grade-keyed clause, CO-1 / R-GRADE, D-1 open); it is BLOCKED / SOURCE_LIMITED like the four above and the rejection is not recorded in the ledger.

Open questions for review: seat-grade openings not encoded as gates; mid-entry malefic clauses not taken as exclusions (legacy CSI-v1-tu_vi-quan_loc-03 differs); no P1 relations yet for these units.

## Hold of the Thất Sát:2 / Liêm Trinh:2 pair and the r2 successor (2026-11-06)

**Finding (adversarial meta review, read-only).** The retained CO-1 also reaches the **supporting-star entries** of the same 官祿宮 section, J2:755-763. The batch-1 standard (own entry plus the co-host main-star entry) was too narrow. Evidence:
- `conventions.json` CO-1 (its title and its limitations);
- SPECS rule EX-3 (CO-1), and the `co1MinorStarClauses` audit of every favourable SPECS Quan Lộc candidate (`CSI-v1-tu_vi-quan_loc-02..08`, `CSI-v1-thien_phu-quan_loc-02..04`);
- P2_RULINGS R-P2-1: minor-star variants and tails are EX-1 / CO-1.

The AI review of digest `fea8e814…` checked CO-1 only against J2:744.

**Hold.** Done as in `3b775e32`: the two `aiVerification` entries and their report files were removed from this unmerged branch (history is kept in `146cc699`), and the artifact was regenerated (28 RELEASED).

**Re-encoding.** Text revisions (`v3Revisions.js`) cannot change a definition, and the batch-1 loader rejects duplicate ids. So a new immutable packet was built: `docs/knowledge/research/v3-p2-quan-loc-units-r2`. It has:
- its own pins (`quan-loc-r2-registry-pins.v1.json`, `registerQuanLocR2.mjs`);
- an opt-in in-place substitution (`quanLocSuccessors.js`, `loadP2QuanLoc {unitSuccessors}`) and an id+digest compiler lookup;
- witnesses on real `castLocalChart` casts, a validator, tamper tests, a README and 10 additive frozen-manifest entries.

The id is kept, following the `M3:menh:thien_dong:04a` unit-successor precedent, so `liem_trinh:2` and the `QL1-REL-001` pair gate stay byte-identical. The batch-1 packet, pins, cohort file and frozen verification (42/42) are unchanged. All 14 r2 witnesses match the literal expectations on the real evaluator.

**Registration.** The successor is registered WITHHELD through `quan-loc-batch2-cohort`: new Vietnamese text discloses every arm, the digest is `6349d685…`, and the ledger entry has no decision. The published executor runs the successor.

**Release path.** A fresh registered AI editorial review of **both** current digests is needed: `that_sat:2` at `6349d685…` and `liem_trinh:2` at `6af9af25…`. Bundles:
- `.b3/ai-review/v3/v3u-UDI6dGhhdF9zYXQ6cXVhbl9sb2M6Mg.json`
- `.b3/ai-review/v3/v3u-UDI6bGllbV90cmluaDpxdWFuX2xvYzoy.json`

**Out-of-scope audit candidates (not touched).** These released units may have the same cross-entry CO-1 exposure and need the same review:
- `P2:thien_tuong:quan_loc:5`: J2:758 右弼陷宮 and the 曲/輔/弼 + 空劫 arms; already self-flagged in its REVIEW_RECORD.
- `P2:thien_tuong:quan_loc:3` (紫微同權貴): lacks the J2:758 arm that SPECS `CSI-v1-tu_vi-quan_loc-04` carries.
- `P2:tham_lang:phuc_duc:3` (J2:800): ignores the co-host Tử Vi tail J2:790 and the Phúc Đức supporting-star clauses J2:811-814.

## Final disposition of this session (2026-11-06)

Released through all gates in this work: **none new**. Existing: Thiên Tướng `:5` (Ref001; flagged below). Released count on this branch: 28 (unchanged from main at branch start).

| Unit | State | Reason / evidence |
| --- | --- | --- |
| P2:that_sat:quan_loc:2 (r2 successor, digest 6349d685…) | AUTHORED, VERIFIED (14/14 witnesses), WITHHELD, **BLOCKED** | Independent Opus review REJECTED: Liêm Trinh's own opening 廉貞入廟…不耐久 (J2:744) is a brightness leaf under R-GRADE/DSP-54 and runs against 功名顯達 under DSP-28; UNRESOLVED on every Liêm–Sát chart until D-1 (or a recorded domain ruling). The first (exclusion:null) version was withdrawn after CO-1 was shown to reach the supporting-star entries J2:755-763. |
| P2:liem_trinh:quan_loc:2 (digest 6af9af25…) | AUTHORED, VERIFIED, WITHHELD, review approved by one Opus reviewer but **not recorded** | Pair-atomic with that_sat:2, which is blocked. The two reviewers disagree on whether Liêm Trinh's J2:744 opening is decisive, so the approval is not relied on; revisit with the D-1 / R-GRADE decision. |
| P2:thai_duong:quan_loc:1 | BLOCKED | Thái Âm's J2:746 陷地 clause under CO-1/R-GRADE (see above). |
| P2:that_sat:quan_loc:1, liem_trinh:quan_loc:1, thai_am:quan_loc:1, tu_vi:quan_loc:1 | BLOCKED | See batch-1 cohort README. |
| P2:pha_quan:quan_loc:3 | AUTHORED, not registered, **BLOCKED on R2** | 紫微會三方文職諭 is always met (Tử Vi is always 三方 of Liêm Trinh) and may run against 文人不耐久; needs a recorded domain ruling. R1/R3/R4 encoded or disclosed. |

Per-star: Tử Vi, Thiên Cơ, Thái Dương, Vũ Khúc, Thiên Đồng, Liêm Trinh, Thiên Phủ, Thái Âm, Tham Lang, Cự Môn, Thiên Lương, Thất Sát, Phá Quân have **no released Quan Lộc unit** and a precise BLOCKED / SOURCE_LIMITED disposition (analyses by independent reviewers for Vũ Khúc, Thiên Phủ, Thiên Đồng, Thiên Lương, Cự Môn, Phá Quân; batch-1 reviews for the others). Thiên Tướng `:5` is the only released unit.

### Owner decisions that unblock the palace (shared by almost every blocked unit)
1. D-1 / D-3: brightness profile (and Hóa Kỵ table) — R-GRADE leaves.
2. D-8 / D-8a: EX-1 tail attachment (end-of-entry / mid-entry, pair vs entry level); B3-ADJ-v1-016.
3. CO-1: formally adopt (it is retained, not owner-adopted) and fix its scope for supporting-star entries J2:755-763.
4. DSP-48 / CSI-D-055 (run-together text), DSP-34, DSP-12, reading rulings for 及, 與安身, 加權祿, 紫微會三方 (R2).

### Released units that may need the same audit (not touched)
`P2:thien_tuong:quan_loc:5` (its own review record already calls exclusion:null a defect), `P2:thien_tuong:quan_loc:3`, `P2:tham_lang:phuc_duc:3`. `M3:menh:thien_dong:04a` has public rights wording in its candidate text (Mệnh session).
