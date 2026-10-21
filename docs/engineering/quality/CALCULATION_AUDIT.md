# Calculation and formation audit (E-08 follow-up)

Scope: chart calculation (`backend/src/engine/*`, `backend/src/data/*`) and formation matching. Audit base: `main` 785fe34.
Oracle tests: [`backend/test/calculationAudit.test.mjs`](../../../backend/test/calculationAudit.test.mjs).

**Method.** Each check computes the expected value from a written rule (an an-sao mnemonic, the sexagenary cycle, Nạp Âm) or from the independent tables in `backend/src/data/placementReference.json`. Each oracle is written out in the test file and is never read from `calculateTuVi` output. The runtime school profile, the Tứ Hóa table and the brightness table were not changed. Disputed cells are recorded here only.

**Result legend.**
- `MATCH`: the engine equals the independent oracle on the whole tested domain.
- `DISCREPANCY`: the engine disagrees with its own documented rule or range.
- `CONVENTION_CHOICE`: a valid tradition choice. Alternatives are documented and the engine is unchanged.
- `UNVERIFIED`: no independent in-repo source is available to check against.

**Status legend.** `COMPLETED`, `PARTIAL`, `NOT_IMPLEMENTED`, `BLOCKED_BY_EVIDENCE`, `BLOCKED_BY_OWNER_DECISION`.

AI audit only. Nothing here is human- or expert-verified.

## 1. Findings table

| ID | Area | Implementation | Convention / source | Independent check | Result | Status |
| --- | --- | --- | --- | --- | --- | --- |
| P-1 | Mệnh / Thân | `tuviRules.mjs:67-69` | Dần = month 1, forward to the month, then back by hour (Mệnh) or forward by hour (Thân) | Test A1: step-counting oracle over 10 stems × 12 months × 12 hours | MATCH | COMPLETED |
| P-2 | 12 palace names | `tuviRules.mjs:107-108` | Forward from Mệnh in CUNG_CHUC order | Implied by A1 and the A5 Đại hạn check; order not re-derived | MATCH (partial) | PARTIAL |
| P-3 | Palace stems (Ngũ Hổ Độn) | `tuviRules.mjs:44-53` | Giáp/Kỷ → Bính Dần, Ất/Canh → Mậu, Bính/Tân → Canh, Đinh/Nhâm → Nhâm, Mậu/Quý → Giáp | A1: literal Dần-stem table, all 12 palaces | MATCH | COMPLETED |
| P-4 | Cục | `tuviRules.mjs:55-60` (compact formula) | Nạp Âm of the Mệnh can-chi: Thủy 2, Mộc 3, Kim 4, Thổ 5, Hỏa 6 | A1: 30-pair Nạp Âm list plus sexagenary index, 1,440 cases | MATCH | COMPLETED |
| P-5 | Đại hạn | `tuviRules.mjs:110-111` | Start = Cục at Mệnh, step 10; forward for Dương nam / Âm nữ | A5: Mệnh and the next palace, 60 years × 2 genders × 3 months | MATCH | COMPLETED |
| S-1 | Tử Vi | `tuviRules.mjs:119-123` | Smallest x with (day + x) divisible by Cục; Dần + q − 1; x odd → back x, even → forward x | A2: loop oracle, every Cục × day 1–30 | MATCH | COMPLETED |
| S-2 | Thiên Phủ and both star series (14 majors) | `tuviRules.mjs:125-131`, `tuviRing.json`, `phuRing.json` | Phủ mirrors Tử Vi on the Dần–Thân axis. Tử Vi series 0, −1, −3, −4, −5, −8; Phủ series 0, +1..+6, +10 | A2: literal mirror table and offsets, 150 charts × 14 stars | MATCH | COMPLETED |
| S-3 | Lộc Tồn, Kình Dương, Đà La | `tuviRules.mjs:137-138`, `locMap.json` | "Giáp Dần, Ất Mão, Bính Mậu Tị, Đinh Kỷ Ngọ, Canh Thân, Tân Dậu, Nhâm Hợi, Quý Tí"; Kình = +1, Đà = −1 | A3: 60 years × 4 births | MATCH | COMPLETED |
| S-4 | Thiên Khôi / Thiên Việt | `tuviRules.mjs:166`, `khoiMap.json`, `vietMap.json` | Giáp Mậu Canh Sửu/Mùi, Ất Kỷ Tí/Thân, Bính Đinh Hợi/Dậu, Nhâm Quý Mão/Tị, Tân Ngọ/Dần | A3 | MATCH. Canh is a CONVENTION_CHOICE: Ngọ/Dần per Tân Biên; Sửu/Mùi per Toàn Thư (`TU_VI_SCHOOL_VARIANTS.md:30,40`) | COMPLETED |
| S-5 | Tả Phù / Hữu Bật | `tuviRules.mjs:157-158` | Thìn forward / Tuất backward by month (an-sao month) | A4 | MATCH | COMPLETED |
| S-6 | Văn Xương / Văn Khúc | `tuviRules.mjs:160-161` | Tuất backward / Thìn forward by hour | A4 | MATCH | COMPLETED |
| S-7 | Địa Không / Địa Kiếp | `tuviRules.mjs:163-164` | From Hợi: Không backward, Kiếp forward by hour | A4 | MATCH | COMPLETED |
| S-8 | Hỏa Tinh / Linh Tinh | `tuviRules.mjs:168-177` | Start by year-branch group: Dần Ngọ Tuất Sửu/Mão, Thân Tí Thìn Dần/Tuất, Tị Dậu Sửu Mão/Tuất, Hợi Mão Mùi Dậu/Tuất. Dương nam / Âm nữ: Hỏa forward, Linh backward; otherwise reversed | A4: 60 years × 48 month/hour cells × 2 genders | MATCH. Note: the `isDuong` if/else at :170-174 has identical branches (dead duplication, no effect) | COMPLETED |
| S-9 | Other minor stars (Đào Hoa, Hồng Loan, Thiên Mã, Cô/Quả, Khốc/Hư, Long/Phượng, Tam Thai, Bát Tọa, Ân Quang, Thiên Quý, Thai Phụ/Phong Cáo, Hình/Diêu/Y, Giải, Đẩu Quân, Thương/Sứ, Tài/Thọ, Quốc Ấn, Hoa Cái, Kiếp Sát) | `tuviRules.mjs:179-247` | Standard Vietnamese mnemonics | Manual code read against the mnemonics. Văn Tinh, Phá Toái, Thiên/Nguyệt Đức, Đường Phù and Chủ Thân are already pinned by `placementReference.json` in `placement.tables.test.mjs` | MATCH (manual) | PARTIAL: not all in A-tests |
| S-10 | Thiên Trù, Lưu Hà, Thiên Quan, Thiên Phúc | `tuviRules.mjs:216-241` | Stem tables | No independent in-repo table. Lưu Hà differs from Kabala for a few stems (`TU_VI_SCHOOL_VARIANTS.md:31`) | UNVERIFIED | BLOCKED_BY_EVIDENCE |
| S-11 | Thiên Thương / Thiên Sứ, Chủ Mệnh, Đức stars, Văn Tinh Nhâm | `schoolProfile.js:8-31` | Profile keys | Alternatives listed in `TU_VI_SCHOOL_VARIANTS.md` | CONVENTION_CHOICE | COMPLETED (documented) |
| B-1 | Brightness (14 majors plus Xương, Khúc, Mã, Lộc Tồn, Tứ Hóa) | `starStatus.json`, `tuviRules.mjs:29-33` | T1-derived 5-grade table (runtime RT) | No independent in-repo grade table to test against. Research A3 (`a3-brightness/BRIGHTNESS_RESOLUTION.md` §2): WQC vs RT gives 16 opposite-polarity cells, and RT Hãm is a broader class than 陷 | CONVENTION_CHOICE | BLOCKED_BY_OWNER_DECISION (human gate) |
| H-1 | Tứ Hóa table | `tuHoaMap.json`, `tuviRules.mjs:249-258` | P-VN-EDITORIAL (A2 §1-2; R2 re-check `targeted-closure-v1/r2-tuhoa/R2_TUHOA.md`) | A3: literal table; each Hóa sits in the palace of its source star as placed by the independent oracles. 60 years × 4 births | MATCH to P-VN-EDITORIAL. Canh Khoa/Kỵ, Tân Quyền and Nhâm Khoa are CONVENTION_CHOICE (Qing 全書, T1-literal and Ming-AI profiles remain alternatives) | COMPLETED; table change BLOCKED_BY_OWNER_DECISION |
| T-1 | Tuần | `tuviRules.mjs:260-261` | The two branches that the year's Giáp decade does not reach | A5: set-difference oracle, 60 years | MATCH | COMPLETED |
| T-2 | Triệt | `tuviRules.mjs:263-264` | Giáp Kỷ Thân Dậu, Ất Canh Ngọ Mùi, Bính Tân Thìn Tị, Đinh Nhâm Dần Mão, Mậu Quý Tí Sửu | A5 | MATCH | COMPLETED |
| T-3 | Thái Tuế, Tràng Sinh | `tuviRules.mjs:134-135,149-155` | Thái Tuế at the year branch. Tràng Sinh starts Thủy/Thổ Thân, Mộc Hợi, Kim Tị, Hỏa Dần; direction as Đại hạn | A5 | MATCH | COMPLETED |
| F-1 | Palace relations | `palaceRelation.js:4-57` | Tam hợp = element triad, xung = +6, nhị hợp pairs sum to 3 (mod 12) | A6: all 12 branches | MATCH | COMPLETED |
| F-2 | Formation predicates (Formula V1) | `combinationMatch.js:303-357`, `ruleEngine.js:274`, `formulaV1.mjs:84-131` | Tử Phủ Đồng Cung = Tử Vi + Phủ in Mệnh at Dần/Thân. Cơ Nguyệt Đồng Lương = the four stars in the Mệnh tam hợp | A7: rule oracle on 720 charts (both outcomes exercised) | MATCH | PARTIAL: 2 of the catalog formulas are oracle-checked; the rest rely on `formationConsistency` and source-palace tests |
| F-3 | Condition operators (and/or/not, unknown, not_implemented) | `conditionEval.js:60-113` | Fail-closed semantics in `OPERATORS` | Code read; `or` with unknown plus not_implemented returns unknown, as documented | MATCH (manual) | COMPLETED |
| F-4 | Variant, grade and public gating | `combinationMatch.js:316-357` | `resolveRuntime(profile)`; grade `not_certified` unless `grade.complete` | Code read. `disabled` with public allowed is promoted to `provisional` (:324). That is a policy choice, not a calculation defect | CONVENTION_CHOICE | COMPLETED (documented) |
| F-5 | Grade content (e.g. combo_15 Thạch Trung Ẩn Ngọc) | `formulaV1.mjs:378-387` | R3 (`r3-combo15/R3_COMBO15.md`) | Not re-derivable from repo text | UNVERIFIED | BLOCKED_BY_OWNER_DECISION |
| C-1 | Year Can Chi, Tết, leap months | `lunar.js:103-136` | Sexagenary of the lunar year; published Tết and leap-month dates (`placementReference.json`) | A8: 9 Tết and 3 leap fixtures; Can Chi formula every 7th year 1200–2199 | MATCH | COMPLETED |
| C-2 | Lunar data base 1800–2199 | `lunar.js` TK19–TK22 | Hồ Ngọc Đức tables | A9: day-by-day continuity, 146,097 days | MATCH | COMPLETED |
| C-3 | Lunar data 1200–1799 (L3) | `lunar.js` TK13–TK18 | Header says the data base is 1800–2199 | Continuity scan by JDN (Julian before 15 Oct 1582, as `jdn()` reads input). **54 year codes have five hex digits** (TK13[9], [19], [29], …). This gives **106 defective years**: months skipped, and 40 Tết outside the 19 Jan–21 Feb window (e.g. "Tết" on 3 Jan 1209). Hypothesis "a trailing 0 was dropped": with it, all 40 Tết fall inside the window, but 22 years still break continuity, so the repair is not proven | DISCREPANCY | BLOCKED_BY_OWNER_DECISION (OD-CHART / R-B0 supported range); not changed, because it would alter in-range output |
| C-4 | Pre-1582 input calendar | `lunar.js:31-36`, `chartInput.js:12-17` | `jdn()` reads dates before JDN 2299161 as Julian; `isRealSolarDate` is proleptic Gregorian | Probe: 10/10/1582 and 20/10/1582 both map to 24/9/1582 (lunar); 29/2/1300 is valid Julian and convertible, but the gate rejects it | DISCREPANCY | BLOCKED_BY_OWNER_DECISION (input calendar convention for <1582) |
| C-5 | **L1** out-of-range sentinel | `lunar.js:111-118` | No lunar date means no Can Chi | Before: `canName` "Canh", `chiName` "Thân", indices 6 and 9 when `lunarYear` is 0 | DISCREPANCY → **fixed** | COMPLETED |
| C-6 | **L2** input gate vs converter | `chartInput.js:41-44` | Converter range 31 Jan 1200 – 31 Dec 2199 (`lunar.js:82-83`) | Before: the gate accepted 30 days with no lunar date | DISCREPANCY → **fixed** | COMPLETED |
| C-7 | Leap-month day-15 rule, Tý-hour handling (L4) | `tuviRules.mjs:22-26`, `hourBranch.js`, `schoolProfile.js:23-28` | A9-04, A9-07, R4 (`r4-calendar/R4_CALENDAR.md`): no located source | No source to test against | CONVENTION_CHOICE | BLOCKED_BY_EVIDENCE |

**Counts.** 33 rows in total.

| Result | Rows |
| --- | --- |
| MATCH (including manual and partial) | 23. S-4 and H-1 also carry convention-choice cells |
| DISCREPANCY | 4. Two are fixed (L1, L2); two are open (C-3, C-4) |
| CONVENTION_CHOICE | 4 (S-11, B-1, F-4, C-7) |
| UNVERIFIED | 2 (S-10, F-5) |

| Status | Rows |
| --- | --- |
| COMPLETED | 24 |
| PARTIAL | 3 |
| BLOCKED_BY_EVIDENCE | 2 |
| BLOCKED_BY_OWNER_DECISION | 4 |
| NOT_IMPLEMENTED | 0 |

## 2. Fixes

Both fixes change only inputs that have no lunar date. In-range output stays byte-identical.

- **L1 (`lunar.js`).** When `lunarYear` is 0, `solarToLunar` now returns `canName: ''`, `chiName: ''`, `canIndex: null` and `chiIndex: null`. The `0/0/0/false` date fields are unchanged. The callers that use these fields (`chartRoutes.js:24-26`, `analyze.js:14-15`, `timeContext.js`) already reject `lunarYear` 0 before they use Can Chi.
- **L2 (`chartInput.js`).** `validateChartInput` now rejects 1–30 Jan 1200 with the error `Ngày dương lịch phải từ 31/01/1200 đến 31/12/2199`. The year-range error is unchanged.

**Proof of byte-identity.** Every civil day from 1199-12-01 to 2200-01-31 was checked: 365,305 days, of which 365,213 are in range. `JSON.stringify(solarToLunar(...))` was hashed before and after each fix.

| Set | Before | After |
| --- | --- | --- |
| In-range sha256 | `1abf8ac0aea06f17d8f8707d4de52ce16be17bb2e713fe9dec414e9014601a11` | identical |
| Out-of-range (92 days) | changed as intended | changed as intended |
| Gate accepts a day with no lunar date | 30 days | 0 days |
| Gate rejects a day that has a lunar date | 0 days | 0 days |

## 3. Open items for the owner

1. Decide the supported chart range (OD-CHART / R-B0). Until then, the defects in C-3 (TK13–TK18) and C-4 (Julian vs Gregorian before 1582) stay documented and are not patched.
2. B-1 brightness, the H-1 disputed Tứ Hóa cells, S-4 Khôi Việt for Canh, S-10 stem tables and the C-7 conventions each need a source or a human gate. Any table change needs its own PR.
