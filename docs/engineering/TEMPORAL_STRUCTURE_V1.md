# Temporal structure v1

Scope: re-check whether any time-dependent **structural** capability (positions, branches, stems; never prose) can be implemented with a committed, registered source locator and an independent oracle. Branch `claude/temporal-structure`, from `origin/main` 760c76b. All sources are AI-read: the Ming print is a single-pass AI transcription, the Qing text is an unauthenticated digital transcription family, T1 is located only by line in a scratch text layer. Nothing here is human or expert verified. `publicFortune: false` and `interpretation: null` everywhere.

## 1. Outcome

| Candidate | Result | Deciding evidence (re-read for this change) |
| --- | --- | --- |
| Lưu niên Thái Tuế palace (流年 太歲 palace) | **Implemented, internal opt-in, positional only** | TC-18, TC-19, TC-20; E-A9-04 item 2; E-A5-02 |
| Đại hạn, classical | Blocked (evidence) | No start age in any 全書 witness (U-04); years per palace only implied (U-05) |
| Tiểu hạn, classical | Blocked (evidence) | No age at the start palace; 童限 handover undefined (U-12) |
| Nguyệt hạn / lưu nguyệt | Blocked (evidence, ruling) | E-A9-04 item 3: three anchors, no leap rule |
| Lưu Tứ Hóa (annual stem) | Blocked (evidence) | 四化 keyed by birth stem only (TC-45); no witness for a year stem (U-01) |
| Lưu Lộc / Kình / Đà | Blocked (evidence) | Two worked examples, no general rule (U-08) |
| Tang Môn / Bạch Hổ / Điếu Khách / Quan Phủ | Blocked (evidence) | 前二位 count convention open (U-07, HW3-C-04) |

## 2. Implemented: `luu_thai_tue_position_quanshu`

Code: `backend/src/time/temporalStructure.js`, `luuThaiTuePosition(normalizedChart, options)`. Profile `quanshu-ming-qing-year-branch-palace-v1`, DTO version `b3.temporal-structure/1`.

### 2.1 Rule and sources
In a year whose earthly branch is X, 太歲 stands in the natal palace whose branch is X.

Evidential basis (revised by [TEMPORAL_SOURCE_VALIDATION_V2](TEMPORAL_SOURCE_VALIDATION_V2.md), TSV-01): the rule rests on **the 12 year-branch headings in both witnesses** (Ming and Qing) plus the **Qing anchors** ws2 L59 (Đẩu Quân starts at the 流年太歲 palace) and ws2 L65 (Thiên Đức and Nguyệt Đức count to the 流年太歲 as the year branch). The worked example (IZ3 L149, W1-I L156) names no year and fixes nothing by itself. TEMPORAL_MATRIX TC-18 marks the rule as "shown by example", and no witness states it as one placement sentence. TC-20 cites T1 p.268, which is not in the repository, so only the matrix row text can be drift-tested.
- Qing family (IZ3): `docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt` L149 (the worked example) and L176 onward: 12 headings of the form "year X, Thái Tuế together with Tiểu hạn at palace X", with the palace branch always equal to the year branch.
- Ming print (W1, AI transcription): `docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt` L155-156 (the same worked example) and `w1_juan5b_J.txt` L39 onward: the same 12 headings, all 12 branches present, palace branch always equal to the year branch.
- Registered rows: `docs/knowledge/research/knowledge-wave-3/temporal/TEMPORAL_MATRIX.md` TC-18 (thai_tue_palace, Ming + Qing), TC-19 (太歲 and 小限 are separate pointers that can coincide), TC-20 (T1 p.268 §4.1 agrees).
- Ruling: `ESCALATION_RULINGS.json` E-A9-04 item 2: a positional viewing-year pointer is ENGINEERING_SAFE_TO_PREPARE as internal opt-in only, under a NEW profile-scoped id, and never by unblocking `luu_nien`. E-A5-02 keeps "Lưu niên" (this pointer) separate from "Tiểu hạn" (小限).
- `backend/test/temporalStructure.test.mjs` pins each witness line and the 12-branch pairing, so a changed source file fails the test. The test builds its Han search strings from pieces of at most 4 characters.

### 2.2 Contract
- Input: `view.date` (`{ day, month, year }`) with `view.timezone = 'Asia/Ho_Chi_Minh'` and `conventions.yearBoundary = 'lunar_new_year'`, or an explicit `view.yearBranch`. When both are given they must agree. A bare civil `view.year` is refused with `CIVIL_YEAR_NOT_ACCEPTED`, because a civil year straddles Tết (A9-06, E-A9-04). A dated view before the natal lunar year is refused (`VIEW_DATE_BEFORE_NATAL_YEAR`), as in `createFortuneTimeContext`.
- Evidence fields (phase 2): every result also carries `evidenceStatus` (SUPPORTED, SUPPORTED_WITH_CONVENTION, UNRESOLVED, BLOCKED) and `conventionReasons` (sorted codes). Dated views 1960-01-01..2199-12-31 are SUPPORTED_WITH_CONVENTION (`B3_VIETNAMESE_UTC7_V1` plus `YEAR_BOUNDARY_TET_VN_CONVENTION`, Calendar V4); only the four dates whose lunar year is boundary-uncertain (2117-02-01, 2175-01-22, 2179-02-06, 2199-01-26) return `UNRESOLVED` (`CALENDAR_LUNAR_YEAR_BOUNDARY_UNCERTAIN`) with no position, and dates outside the range are refused as `INVALID_VIEW_DATE`. The earlier range codes and historical windows (1903, 1925, 1935, 1965, 1968, 1969) are historical notes under OD-CAL-04, listed in TIME_CONTEXT_V2. Full table: [TIME_CONTEXT_V2](TIME_CONTEXT_V2.md#luu_thai_tue-evidence-status).
- Output (frozen): `{ version, id, status, reason, evidenceStatus, conventionReasons, profile, sources, view: { lunarYear, yearBranch, origin }, branch, palaceId, functionId, boundaries, publicFortune: false, interpretation: null, interpretationStatus: 'blocked', publicRelease: 'withheld' }`. Only ids, branch names and enums appear. There is no `functionLabel` and no text.
- `boundaries` records what is not applied: `flowYearMenhRotation: 'not_applied'` (TC-18 does not state a lưu-niên Mệnh rotation), `schoolVariant: 'trung_chau_not_applied'` (Trung Châu is reported to differ, `sources.json:143`, secondary and unverified), `leapMonth: 'not_relevant_to_year_pointer'`.
- Status vocabulary, as in the time context: SUPPORTED, INVALID_INPUT, INSUFFICIENT_INPUT, UNSUPPORTED_CONVENTION, plus UNRESOLVED (the date does not fix the year) and BLOCKED_SOURCE (converter range not validated). Malformed natal layouts, accessor traps and conflicts are refused, never guessed.
- Wiring: the only importer is the internal opt-in `createFortuneTimeContext`, which exposes it as capability `luu_thai_tue` (see [TIME_CONTEXT_V2](TIME_CONTEXT_V2.md)); it delegates here and repackages the result. No route, `timeOverlay` or `/analyze` imports the module (a test checks the importer list). `luu_nien` stays `blocked` with `no_approved_formula`, so default outputs are unchanged.

### 2.3 Independent oracle
The earlier objection was "positional, low value, tautological oracle". That still holds for the last step: branch to `palaceId` is the engine id convention. The parts that can fail are the year identity and the natal function, and both are checked here against values not produced by the engine.
- Year branch: the published Vietnamese Tết table `backend/src/data/placementReference.json` `tetDates` (9 dates, not taken from `lunar.js`), cross-checked against the sexagenary arithmetic `(year - 4) mod 12`. Every Tết day gives the new branch, and the day before gives the previous branch. The Vietnam-specific dates 1968-01-29, 1985-01-21 and 2007-02-17 differ from the Chinese calendar (30 Jan, 20 Feb, 18 Feb), so a Chinese-calendar converter would fail these cases. There is also a 12-year sweep (1 July 2024-2035: Thìn ... Mão).
- Natal function at the palace: two charts born on Tết days (1968-01-29 hour Tý; 1985-01-21 hour Ngọ, female). Mệnh is derived by hand with the 安命 count (month 1 at Dần, hour counted back: Dần, and Thân). The 12 function ids per branch are written out literally from the palace order 命前一宮 = 父母, 命後一宮 = 兄弟 (W1-K L77-79, ws2 file L78-80). The test first checks that the engine charts match these hand tables.
- Consistency (not independence): Nguyệt Đức, which the 全書 places on the year branch itself, equals the pointer branch for all 12 branches.

### 2.4 Verification
- `node --test backend/test/temporalStructure.test.mjs`: 10 tests, all pass.
- Registered: `backend/scripts/runTests.mjs` (`unitTests`) and `docs/engineering/TEST_FIXTURES.md` both list the test, so `node backend/scripts/runTests.mjs unit` runs it and `fixtureClasses.test.mjs` covers it.
- Byte identity: `node backend/scripts/interpretationApplicability.mjs | sha256sum` = `f6ba17c85af1dae369ca8beed70ed9e770e685e0cc33eefd786e2af026052ccb` before and after. A sample of 258 `/analyze` responses (`analyzeChartRequest`: 8 years x 4 dates x 4 hours x 2 genders, plus a minor-period and a view-branch request) hashes to `7416fb15c3620fdf421adf5f9637c0cf973872b7777fcdd12b60dd03865f00c8` before and after. The change only adds files.

## 3. Blocked, with the exact evidence gap

### 3.1 Classical Đại hạn
- Read: Qing `ziwei-quanshu-juan2-limits.txt` L6-7 (= ws2 file L78-80) and Ming `w1_juan3_K.txt` L77-79. Both give only the first palace: 陽男陰女 start at 命前一宮 (父母), 陰男陽女 at 命後一宮 (兄弟). The Qing text adds 順行/逆行; the Ming box omits the direction words.
- Missing: (a) start age. No 全書 witness ties it to the Cục number (TEMPORAL_MATRIX U-04; the Cục start comes from T1 and iztro). (b) Years per palace. This is only implied by a section heading on ten-year Đại hạn fortunes (W1-I L116, IZ3 L125) and by a line that splits star effects into the first and the last five years of a Đại hạn (W1-I L152-153). There is no placement sentence (U-05). (c) Definition of 陽/陰 (year stem, year branch, or year boundary).
- Also, the classical first decade sits on the palace adjacent to Mệnh, not on Mệnh, so the modern `dai_han_modern` projection cannot be relabelled as classical.
- The iztro documentation captured in `fortune/modern-minor/review-context.txt` L2962 paraphrases the 全書 as "one palace every ten years". No committed witness contains that sentence; it is a modern secondary paraphrase.

### 3.2 Classical Tiểu hạn
- Read: Ming `w1_juan3_K.txt` L83-85 and Qing ws2 file L82-84: the triad start palace (Thìn, Tuất, Mùi, Sửu), forward for all men and backward for all women.
- Missing: the age at the start palace. The same Ming page has 安童限訣 (L86-88: ages 1-6 on Mệnh, Tài, Tật, Thê, Phúc, Quan, then "age 15 at Mệnh"), a separate child limit whose handover age is not explained (U-12; T1 says 13). This conflicts with any assumption of "age 1 at the triad palace". ws1 L28 (Tiểu hạn "for one year") implies a one-year span, but it is not a placement rule.

### 3.3 Nguyệt hạn
E-A9-04 item 3 says do not prepare. There are three incompatible anchors (全書 流年太歲 palace, ws2 file L59; T1 §8.35 natal Thái Tuế; T1 §10.4 tiểu hạn palace, with three methods), the direction after 正月 is not stated (U-06), and no witness gives a leap rule. This pointer would supply the 全書 anchor, but the anchor choice is still an owner decision.

### 3.4 Lưu Tứ Hóa
- The 四化 table is keyed by birth stem: the heading note "by birth-year stem" (論生年干; W1-K L51; ws2 file L21; TC-45). No 全書, T1, V1 or H1 witness applies it to a year stem (U-01; TC-46, TC-48). Only iztro does.
- Reusing the natal table for the year stem is therefore an unstated assumption, and the natal table itself has open variants (Mậu and Nhâm Khoa, A2 / A10).
- Unblocks: a located statement, or a pinned iztro yearly-mutagen dossier reviewed by two reviewers, plus an owner decision on the table variant.

### 3.5 Lưu Lộc / Kình / Đà
There are two worked examples: 己丑 year gives 流祿 午, 流羊 未, 流陀 巳 (W1-K L107; annual-stars.txt L10), and a 庚 year gives 流祿 申, 流羊 酉, 流陀 未 (W1-I L167). Both agree with the natal 祿存 table and its ±1 offsets, but no general rule is stated (U-08). T1 has a table, but it is not committed.

### 3.6 Tang Môn group
Tang Môn is placed "two positions in front of" (前二位) the flowing-year Thái Tuế (ws2 file L53; Ming TC-27). The same book counts inclusively in "命前六位 = 奴僕" (ws2 file L37), which would give +1. T1 gives +2 exclusive (TC-30). The count is open (U-07, HW3-C-04), and the reviewers disagreed (`juan2-annual-star-review.json`, DO_NOT_IMPLEMENT).

## 4. Owner follow-ups
- Done: the test is registered in `backend/scripts/runTests.mjs` and classified in `docs/engineering/TEST_FIXTURES.md`.
- Any public exposure, UI or interpretation requires a policy change (E-A9-04, REQUIRES_POLICY_CHANGE).

Model: claude-opus-5-5.
