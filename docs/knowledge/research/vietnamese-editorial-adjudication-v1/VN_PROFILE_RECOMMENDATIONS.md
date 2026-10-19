# Vietnamese profile recommendations (Lead synthesis)

This page states the AI-recommended Vietnamese editorial conventions, with alternatives and the strongest counterarguments.

**What these are.** Every item is an AI research and engineering-readiness state.
- None is a human or expert verification, a MET Source Review gate, or a release.
- None is activated.

**Three questions are kept separate throughout:**
1. Historical reading: what a witness says.
2. Vietnamese product convention: what this product should prefer.
3. Scientific validity: not claimed.

Evidence and full records are in the worker directories. Every backlog row's disposition is in [DECISION_MATRIX.json](DECISION_MATRIX.json).

## 1. Calculation profile (A1, E1)

| Item | Recommendation | Alternatives | Strongest counterargument | States |
| --- | --- | --- | --- | --- |
| Default profile | **Keep `vn-tam-hop-default`** as the only calculating profile | Variants already wired, internal opt-in only: `chuMenhBy=menhChi`, `vanTinhNham=dau`. Research-only: Trung Châu, Thiên Lương, Phi Tinh. | Its Vietnamese pedigree is a product convention, not a single attested source table. Several minor-star rules are undocumented in the repo. | AI_RECOMMENDED_FOR_VN_PROFILE, MULTIPLE_VALID_PROFILES |
| Profile keys | Document that **only `chuMenhBy` and `vanTinhNham` change a chart**. The other 7 keys describe rules that are hard-coded in the engine. | Wiring a key | Users of `schoolProfile` may assume the keys are switchable. | ENGINEERING_SAFE_TO_PREPARE (docs and test, done) |
| Chủ Mệnh | Keep the year branch (an engine convention, web-attested as one of two theories) | Mệnh palace branch, which is the 全書 reading: Ming w1_juan3_K and Qing WS2 L185-189 | The classical text keys by the Mệnh palace. | TEXTUALLY_SUPPORTED (for the 全書 reading), MULTIPLE_VALID_PROFILES, UNRESOLVED_CONFLICT |
| Khôi Việt for Canh | Keep Sửu/Mùi, which equals the 全書 reading | T1 Ngọ/Dần, kept as a named variant | T1 is the main Vietnamese manual. | TEXTUALLY_SUPPORTED (全書), MULTIPLE_VALID_PROFILES |
| Lưu Hà (Đinh, Canh, Tân) | Keep the engine table | The T1 table | T1 contradicts the engine. | UNRESOLVED_CONFLICT |

## 2. Tứ Hóa (A2)

**Recommended: keep the current table as `P-VN-EDITORIAL`.**
- It is an openly labelled editorial synthesis: the T1 Tân Biên table, except that the 辛權 cell follows every other witness (太陽).
- It equals the runtime cell for cell (40/40), and the test now pins the absolute table.

**Confidence by cell:**
- 庚科/庚忌: HIGH.
- 壬科 左輔: MEDIUM.
- 辛權: MEDIUM, and the weakest. The 2014 T1 file prints 天梁, confirmed by glyph check, and no Vietnamese witness supports 太陽.

**Alternatives** (separate named profiles, never mixed). The measured effect is over 876,588 charts (1900–2099).

| Profile | Differing cells | Charts where a Hóa moves | Formula outputs changed (A8 grid) |
| --- | --- | --- | --- |
| P-QING-QUANSHU (壬科 天府) | 1 | 9.16% | 1.73% |
| P-T1-TEXT-LAYER (辛權 天梁) | 1 | 8.49% | 0.64% |
| P-MING-AI-READ | 3 | 19.18% | 2.45% |

**Scoped evaluation.** `P-SCOPED-QUANSHU` would evaluate 全書 clauses with that row while displaying the VN table. It is a provisional proposal and REQUIRES_POLICY_CHANGE. It also needs a new operand, which V3 ruled must be a separate PR.

## 3. Brightness, 陷 and 閑宮 (A3)

**Recommended representation:**
- **M/V/Đ/B/H** (`starStatus.json`) stays the only display and evaluation scale.
- 全書 grades and the 閑 list are **source-labelled metadata**, never crosswalked onto it.
- Clauses keyed to 閑宮, or to 陷地 without a defined cell set, stay **blocked**.

**Findings:**
- 陷 and Hãm overlap only partly: 18 of 21 WQC cells against 50 runtime H cells.
- The 閑 list is a separate cell set.
- Only T1 equates 閑宮 with Hãm.

**Measured effect:** 0 runtime evaluations change. **Q-BR-01.A stays unresolved.**

## 4. R10 support classification (A4)

**Position P (provisional):** keep the per-attribute class (rule R3) and add a non-gating entry flag, `ENTRY_OMITS_ADVERSE_BRANCH`.
- Rule R1 takes precedence where an opposite is stated in a branch.
- Any source-supported count must be reported with its flagged and not-assessed parts.
- No historical status is rewritten. Adopting it needs a later schema PR (REQUIRES_POLICY_CHANGE).

## 5. Terminology (A5)

**Canonical terms:**
- **Palaces:** the 12 Title Case names from `palaceCatalog`. Thân is an overlay ("Thân cư …"), not a 13th palace.
- **Star classes:** Chính tinh / Phụ tinh.
- **Grades:** Miếu, Vượng, Đắc, Bình, Hãm map to the runtime scale only. Chinese grade terms are per-witness metadata.
- **Formations:** "khớp mẫu" means a runtime pattern match. Thành cách / phá cách are used only when source conditions are implemented.
- **Periods:** Tiểu hạn (小限) and Lưu niên (流年) are distinct and are never aliased.

**Phrasing:** attributive and conditional, for example "Theo [nguồn], khi … thì thường được luận là …". No deterministic, health, financial or verdict claims. Ten inconsistencies are listed for a separate front-end PR.

## 6. Calendar and fortune conventions (A9, E1)

| Item | Recommendation | States |
| --- | --- | --- |
| Natal year boundary | Tết. 立春 is a named alternative; it differs on 2.02% of days. | AI_RECOMMENDED_FOR_VN_PROFILE, MULTIPLE_VALID_PROFILES |
| Leap month | Keep the engine's day-15 split provisionally. No witness supports any rule. | AI_SELECTED_PROVISIONAL, UNRESOLVED_CONFLICT, REQUIRES_POLICY_CHANGE |
| Tý hour (23:00–00:59) | Keep: Tý, entered civil date, day changes at 00:00. This pairs T1's branch with the 全書's date, and no witness states the pair. B (roll at 23:00) and C (亥, same date; 全書 family) stay named alternatives. | AI_RECOMMENDED_FOR_VN_PROFILE, TEXTUALLY_SUPPORTED (separate readings only), MULTIPLE_VALID_PROFILES, UNRESOLVED_CONFLICT |
| Age | The engine derives none. If a helper is ever built, it uses tuổi mụ and requires `view.date` or an explicit lunar year. | AI_SELECTED_PROVISIONAL, MULTIPLE_VALID_PROFILES |

## 7. Pilots (A10, A11)

**tuhoa_nham.** A candidate spec ("壬 化科 = 天府, 全書, natal", under P-SCOPED-QUANSHU) is proposed but **cannot be evaluated**:
- no edition is registered for WS2;
- there is no source-scoped Tứ Hóa operand or year-stem fact.

It comes with 13 AI-designed cases (AI_DESIGNED_NOT_C9). Gates are unchanged: c7 and c9 are NOT_MET.

**NC-01.** The provisional scope is **S-B** (start palace + direction): the widest scope the text states without invented values. It comes with 26 AI-designed cases.
- It is not expressible in Sprint 3B, because there is no natal birth-year or sex fact.
- Gates are unchanged, and none is pre-marked N_A.

## 8. Citations, variants and rights (A6, A7, A12)

**Citations:** 9 of the 12 cases resolve to a single line. G4 (attribution), G5 (文曲) and part of G1 stay multiple. OD-1 goes to an append-only re-pin addendum.

**Variants.** No recommendation changes chart output.
- **TXV-03:** use the frozen `tiankong_hour` record's runtimeName. No alias is added to `dia_khong`. An executable link would be a separate PR.
- **TXV-09/11/25:** keep the engine readings as Vietnamese editorial choices.
- Six items stay unresolved.

**Rights:**
- Cite by id, locator, hash and length.
- Write independent Vietnamese paraphrase; this is prepare-only, needs a second reviewer, and is not cleared.
- H1 is locator-only.
- The 139 V1 project-wording rows are blocked until reworded.
- No legal conclusion is drawn and no permission is assumed.
