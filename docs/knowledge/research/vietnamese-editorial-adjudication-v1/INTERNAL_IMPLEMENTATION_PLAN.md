# Internal implementation plan (Lead)

This PR contains only behaviour-neutral, internal changes; see [IMPLEMENTATION_REPORT.md](IMPLEMENTATION_REPORT.md).

Everything below is a **proposal for a separate, independently reviewed PR**. None is activated here. Items marked REQUIRES_POLICY_CHANGE also need an explicit policy decision before any code lands.

## Proposals

### SP-01 — Reject marker ids in the Sprint 3B condition contract
Source: ESC-A8-03, ruled by V3. ENGINEERING_SAFE_TO_PREPARE, separate PR.

**Defect.** `contract.js` accepts the catalog marker ids `tuan` and `triet`, but `chartFacts.js` drops the Tuần/Triệt flags.
- With the marker on Mệnh, `star_present` returns NO_MATCH and `star_absent` returns MATCH, which is wrong.
- Reproduced on `calculateTuVi(0,1,10,1,5,1)` and `(0,1,10,3,9,1)`.

**Fix.** In star-id validation, reject catalog entries whose category is `marker`, giving INVALID_CONDITION. Add tests on those two real charts for all four star operators. Do **not** pin the current behaviour.

**Impact.** No production consumer; internal API only.

### SP-02 — Re-specify the combo_15 (Thạch Trung Ẩn Ngọc) grade
Source: ESC-A8-01, ruled by V1. UNRESOLVED_CONFLICT, owner decision.

**Finding.** The served `gradeStatus` (`combinationPublic.js:50`) comes from a rule that is not a transcription of 卷一 L663. That line names a 三方 zone, 科 and 祿, and the stored line covers 子 and 午.

**Steps:**
1. The owner chooses which reading the product follows.
2. Remove any product text that cites L663 for this grade.
3. Deliberately update the characterization pin in `backend/test/vnEditorialRecommendation.test.mjs` (section 8).

**Impact.** The verdict differs on 126 to 2,844 of 3,600 formation charts, depending on the reading (A8).

### SP-03 — Source-scoped Tứ Hóa evaluation (P-SCOPED-QUANSHU)
REQUIRES_POLICY_CHANGE (HW-10.a, SA-14).

**Needs:**
- a registered edition for Wikisource 卷二 rev 1963110;
- a year-stem chart fact with a TP-03 boundary convention;
- a new operand, `tu_hoa_profile{profileTable, hoa, target}`, computed at evaluation time from a registered, versioned table.

Chart facts keep exactly one Hóa view, the runtime one (V3 ruling ESC-A8-04).

In the same PR, validation should reject catalog `hoa_*` ids under a non-VN source profile. A10 measured that `star_present(menh, hoa_khoa)` silently answers from the runtime table.

### SP-04 — NC-01 scope S-B operands
REQUIRES_POLICY_CHANGE (NC01-SCOPE, HW3-C-08, HW3-C-10).

**Needs:**
- a natal operand family (birth-year branch under the Tết boundary, sex);
- a value-producing rule type (start palace and direction).

Sprint 3B produces booleans only. The registered iztro 卷二 edition lacks the passage, so a WS2 edition must also be registered.

### SP-05 — 天空 clause binding (TXV-03, ESC-A8-02)
Separate PR.
- Bind 全書 天空 clauses to the frozen `tiankong_hour` record's recorded runtimeName.
- Add no alias to runtime `dia_khong`.
- Clarify `KNOWLEDGE_PROJECTION_CONTRACT.md:291` in the same PR.
- Keep `tiankong_year` = Thiên Không.

### SP-06 — Brightness table comment
Trivial, separate PR. `tuviRules.mjs:28` calls the table Toàn Thư. Relabel it as matching T1 Tân Biên for the 14 major-star rows, with minor rows undocumented (A3, A5).

### SP-07 — Front-end terminology consistency
Separate front-end PR. A5's 10 inconsistencies, including:
- palace casing;
- "Cung Thân" as a 13th palace (`legacy-palaces.v1.json:204`);
- Hỉ Thần / Thiên Hỷ;
- short and long grade names;
- the English status tokens at `StructuredAnalysis.jsx:84`.

No auto-normalisation of Phù/Phụ.

### SP-08 — R10 entry flag
REQUIRES_POLICY_CHANGE. Add the audit field `ENTRY_OMITS_ADVERSE_BRANCH` (FLAGGED / ASSESSED_NOT_FLAGGED / NOT_ASSESSED), with R1 taking precedence over R3. Report source-supported counts together with their flagged and not-assessed parts. No status rewrite.

### SP-09 — Append-only re-pin addendum (OD-1)
Research PR. A new, versioned addendum records A6's resolved locators: 9 single-line, 3 kept multiple. Frozen bytes are untouched. It works whichever RP-04 option the owner picks.

### SP-10 — Rights working practice
A12, separate PRs:
- add a notice file stating that third-party material is not licensed by the repo;
- replace the 3 committed T1 PNG crops with page, bounding box and hash;
- plan a locator + hash migration pilot for the 80 P1 rows.

Every legal question stays with a legal advisor (REQUIRES_RIGHTS_CLEARANCE).

### SP-11 — Optional: wire a descriptive profile key
REQUIRES_POLICY_CHANGE. Only if a named alternative is wanted, for example leap month, the Tý hour or `chuThanNgo`. The new test lists exactly which keys are wired, so such a change will fail it on purpose and must update it.

## Ordering

SP-01, SP-06 and SP-09 are independent and low risk. SP-02 needs an owner decision first. SP-03, SP-04, SP-05 and SP-08 need policy decisions and the human Source Review process: panel c7 and independent c9.
