# Wave 24 Formation & Cross-School Evidence Audit (`D01–D05`, `D10`)

- **Scope:** `[Anti2][SchoolEvidence]` Wave 24 Workstream D (`D01`, `D02`, `D03`, `D04`, `D05`, `D10`)
- **Pinned Base SHA:** `28f083d383a003682edf5632090edb47705f8b92`
- **Canonical Machine Contract:** [wave24-advanced-evidence-and-witnesses.v1.json](./wave24-advanced-evidence-and-witnesses.v1.json)
- **Status & Governance Locks:** `INERT` / `WITHHELD` / `claimedReleasedDelta: 0` / `winnerProfileId: null` / `decisionOutcome: "AI_NO_DECISION"` / `interpretationAllowed: false` / `scoring: "NONE"` / `netting: false` / `universalPrecedence: null` / `definiteFutureEventPredictionsAllowed: false`

## 1. Consumed Baselines

- Wave 23 Anti 3 Handoff Package (`#989`): [wave23-advanced-anti3-handoffs.v1.json](../advanced-wave23-anti3-handoffs/wave23-advanced-anti3-handoffs.v1.json) (`24` gap entries, `14` actionable specs, `42` validated ASTs, `30` D01 witnesses, `10x10` Tứ Hóa + Phi Tinh + `WPQ-01..08`, `7` axes / `18` synthesis rules)
- Wave 21 Classical Dossiers (`#979`): [wave21-advanced-classical-dossiers.v1.json](../advanced-wave21-classical-dossiers/wave21-advanced-classical-dossiers.v1.json) (`WF21-01..14`: `9` attested, `5` `NO_MING_PRIMARY_TEXT_SCHOOL_TRANSMISSION`)
- Wave 22 Trung Châu / Nam Phái Formations (`#973`): [wave22-trungchau-namphai-formations.v1.json](../schools-wave22-trungchau-namphai-formations/wave22-trungchau-namphai-formations.v1.json) (`WM22-01..12`)
- Wave 22 Bắc Phái / Khâm Thiên / Tứ Hóa / Temporal (`#980`): [wave22-bacphai-khamthien-tuhoa-temporal.v1.json](../schools-wave22-bacphai-khamthien-tuhoa-temporal/wave22-bacphai-khamthien-tuhoa-temporal.v1.json)
- Canonical Interpretation & Release Policies: [INTERPRETATION_EDITORIAL_POLICY.md](../../../tuvi/INTERPRETATION_EDITORIAL_POLICY.md), [RELEASE_GOVERNANCE_V2.md](../../../tuvi/RELEASE_GOVERNANCE_V2.md)

## 2. D01 — Formation Evidence Audit (`14` Specs & Disputed Conditions)

All `42` ASTs in `#989` pass `validateTreeV3Ext` (`nodeCount <= 64`, `maxDepth <= 8`), and all `14` specs remain **unimplemented/pending** on `28f083d3`. Executing `#989`'s ASTs and existing committed `WF12`/`WF16` evaluators against live `ENGINE_CAST` charts surfaced **five exact AST/engine findings** for Anti 3, centered on the six priority disputed combinations below:

| Spec / Combo | Formation | Committed `28f083d3` State | Disputed Condition & Exact Anti 2 AST / Engine Finding |
| :--- | :--- | :--- | :--- |
| `A3-SPEC-WM22-01` (`combo_01`) | Tử Phủ Đồng Cung | `FD-01` partial (`REVIEW_A`/`B` open); absent in `WF12`/`WF16` | **Breaker omission + algebraic mutual exclusion:** `#989` `breaker` checks only `kinh_duong/da_la/dia_khong/dia_kiep`. Because `Lộc Tồn` never shares TPTC with `Kình/Đà` (`0/518,400`), and `Tả+Hữu` inside `Dần`/`Thân` TPTC constrains `hourBranch` to `{Dần(3), Thìn(5)}` (placing `Không/Kiếp` outside TPTC), `est + loc_ton + kdkk` occurs **`0/7`** in systematic scan (`0` overlap). Only `Hỏa Tinh`/`Linh Tinh` break `Tử Phủ + Tả Hữu + Lộc Tồn` simultaneously (witness `1977-06-23 h=8`, `linh_tinh` in `Mệnh Dần`, `estAndLocWithHl: 5/7`). Anti 3 must add `hoa_tinh` and `linh_tinh` to `combo_01` `breaker` AST. |
| `A3-SPEC-WM22-02` (`combo_03`) | Cơ Nguyệt Đồng Lương | `FD-06` uses unapproved `CONV-HOI-HOP-ZONE`; absent in `WF12`/`WF16` | **Zone boundary & D-3 fail-closed:** Clarifies `tam_phuong_tu_chinh` vs `tam_hop` split; `breaker` depends on `tu_hoa_on_star(hoa_ky)` (correctly returns `UNRESOLVED` without `D-3`). `van_xuong+van_khuc` in TPTC (`1975-03-12 h=8`) is a non-erasing stabilizer alongside any coexisting breaker (`bothKept: true`). |
| `A3-SPEC-WM22-05` (`combo_09`) | Nguyệt Lãng Thiên Môn | Absent in `WF12`/`WF16`; `WF12-03` unlinked | **Geometric `Tý`-hour impossibility under `DN_AGREE_STRICT`:** At `Tý` hour (`hb=1`), `Địa Không` (`12-0=12`) and `Địa Kiếp` (`12+0=12`) both land inside `Mệnh Hợi`. Across `1974–1995`, **`22/22`** `Tý`-hour `Thái Âm` at `Hợi` charts contain `Không+Kiếp` in `Mệnh` (`tyClean: 0`). Meanwhile `DN_AGREE_STRICT` rejects `Hợi` hour (`22h`, e.g., clean witness `1976-10-10 h=22`) with `UNRESOLVED(DN_BOUNDARY_OPEN)`. Thus unbroken `combo_09` is unreachable under `DN_AGREE_STRICT` unless `NIGHT` policy or explicit boundary disclosure is decided. |
| `A3-SPEC-WM22-04` (`combo_10`) | Nhật Chiếu Lôi Môn | Absent in `WF12`/`WF16`; `WF12-03` (`PHA_CACH_BROKEN` on `1978-09-12 h=12` under valid profiles) lacks `EXT-04` stem & `sourceStarId` | **`DN_AGREE_STRICT` breaker witness fix:** `#989`'s breaker witness (`1984-06-05 h=20`, `Tuất`) hit `UNRESOLVED(DN_BOUNDARY_OPEN)`. Wave 24 supplies true `NIGHT` `Tý`-hour breaker witness `1975-03-25 h=0` (`[NO_MATCH, MATCH, MATCH]`). |
| `A3-W16-COMBO41-SPLIT` & `A3-SPEC-WM22-12` (`combo_41a/b`) | Kình Dương Nhập Miếu (`41a`) / Mã Đầu Đới Tiễn (`41b`) | `WF16-05` bundles `41a` & `41b`; procedural branch lacks `41b` `thien_dong`/`tham_lang` TPTC | **Bundled variant divergence:** Confirmed under valid `TRUNG_CHAU_COMPARATIVE` and `NAM_PHAI_W1` profiles (`0` `UNKNOWN_SCHOOL_PROFILE`), `WF16-05` evaluates `1974-01-01 h=0` as `DAC_CACH` and `1975-09-10 h=10` as `PHA_CACH` (`reasonCodes: ["CROSS_SCHOOL_DISAGREEMENT_PRESERVED"]`), while on `combo_41b` (`1976-05-12 h=22`) it diverges (`DAC_CACH` under `TRUNG_CHAU_COMPARATIVE` vs `KHONG_THANH_CACH` under `NAM_PHAI_W1`) without checking `thien_dong`/`tham_lang` TPTC. `#989` split spec resolves the AST boundary; D-3 `hoa_ky` breaker remains fail-closed `UNRESOLVED`. |
| `A3-W16-COMBO46-PARITY` (`combo_46`) | Khúc Ám Đồng Cung | `WF16-07` evaluates `DAC_CACH`/`PHA_CACH`/`KHONG_THANH_CACH` across `combo_46` witnesses; procedural check is target-only vs `12`-palace `TPTC` AST | **CRITICAL `guardSafePlainData` `256`-node runtime failure:** Both `49`-AST-node disjunctions in `#989` (and `WF16-07` `astProfiles[0].breakingConditions.ast`) pass `validateTreeV3Ext` (`nodeCount: 49 <= 64`, `maxDepth: 3 <= 8`), yet **fail closed inside `evaluateTreeV3Ext` (`evaluateExt.js:909`)** because `guardSafePlainData(tree, { maxDepth: 16, maxNodes: 256 })` counts `257 > 256` JSON values and emits `MAX_NODES_EXCEEDED` -> `UNRESOLVED(TREE_LIMIT_OR_SHAPE)`! Anti 3 must either raise `guardSafePlainData` budget proportionally (`>= 512`) or refactor `combo_46` breaker to a palace-scoped / `co_host_any_palace` AST (`< 256` JSON nodes). |

**Additional Anti 3 D-3 Gate Finding (`combo_22`, `A3-SPEC-WM22-07`):** `evaluateRelativeOffsetBranchLeaf` in `operatorsBasicExt.js` reads `chart.byStarId` directly without checking `d3TuHoaActive`. Consequently, `relative_offset_branch` with `starIds: ["hoa_loc"]` bypasses D-3 gating (`MATCH` on live `#989` establishment witness `1975-03-14 h=22` while `D-3` is inactive). Anti 3 must block `tu_hoa` category stars in `relative_offset_branch` unless `d3TuHoaActive` is true.

## 3. D02 — Breaker, Restoration, Coexistence & Classical Impossibility Witnesses

Wave 24 validates live `ENGINE_CAST` witnesses across all four required behavioral classes without inventing any unattested restorations:
- **Supported Unbroken Establishment (`establishment=MATCH`, `breaker=NO_MATCH` or D-3 gated):** `combo_01` (`1974-06-25 h=8`, `[MATCH, NO_MATCH, UNRESOLVED]`), `combo_10` (`1978-09-12 h=12`, `[MATCH, UNRESOLVED, MATCH]`), `combo_22` (`1975-03-14 h=22`, `[MATCH, NO_MATCH, MATCH]`), `combo_11` (`1974-01-07 h=22`, `[MATCH, NO_MATCH, NO_MATCH]`).
- **Breaking (`phá cách`, `breaker=MATCH`):** `combo_09` (`1974-11-15 h=0`, `Không+Kiếp` inside `Mệnh Hợi`, `[MATCH, MATCH, NO_MATCH]`), `combo_10` (`1975-03-25 h=0`, `Tý` `NIGHT` at `Mão`, `[NO_MATCH, MATCH, MATCH]`), `combo_15` (`1976-05-07 h=22`, `[NO_MATCH, MATCH, NO_MATCH]`), `combo_41a` (`1975-09-10 h=10`, `[MATCH, MATCH, NO_MATCH]`).
- **Restoration & Non-Netting Coexistence (`cứu giải` / `cùng tồn tại`):** `combo_01` (`1977-06-23 h=8`, `Tử Phủ` + `Tả Hữu` + `Lộc Tồn` + `Linh Tinh` coexisting without erasing `Linh Tinh`), `combo_03` (`1975-03-12 h=8` and `1974-01-23 h=4`, `Xương Khúc` stabilizer alongside D-3-gated `Hóa Kỵ`), `combo_11` (`1980-03-12 h=12`, `#989` restoration witness where `breaker=MATCH` and `transformation_or_restoration=MATCH`).
- **Classically Unsupported / Impossible Restorations (Never Invented):**
  1. `combo_09` unbroken at `Tý` hour under `DN_AGREE_STRICT` (`0/22` possible — `Địa Không + Địa Kiếp` forced at `Hợi`).
  2. `combo_01` simultaneous `Tả+Hữu` + `Lộc Tồn` + `{Kình, Đà, Không, Kiếp}` (`0/7` exhaustive check — `Lộc Tồn` excludes `Kình/Đà`, `Tả+Hữu` at `Dần/Thân` TPTC excludes `Không/Kiếp`).
  3. `combo_13/14` (`Hỏa/Linh Tham Tứ Mộ Biến Cách`), `combo_18/25` (`Khoa Minh Lộc Ám / Lộc Phùng Xung Phá`), `combo_41b` (`Mã Đầu Đới Tiễn`): classical texts record no single-factor erasure cancelling `Cự Môn`/`Tuần-Triệt`/`Kình`+`Hóa Kỵ`; any co-present benefic remains non-erasing coexistence (`netting: false`, `scoring: "NONE"`).

## 4. D03 — Vô Chính Diệu (VCD) & `Mệnh–Thân` Geometry

- **Historical School Scope:** *Quán Thư* treats `Mệnh` and `Thân` jointly across life without a hard age-30 handover; later conventions introduce an age-30 `Mệnh -> Thân` focus shift; *Trung Châu* uses `Địa Bàn` virtual borrowing (`tá tinh nhập cung`) as a non-mutating reading lens; *Bắc Phái* sidelines `Thân` relative to palace-stem flying `Tứ Hóa`.
- **Hard Non-Mutation Invariant (Verified on `evaluateTrungChauVcdVirtualLayer`):** Witness `1984-01-02 h=10` (`Mệnh Mùi` VCD, opposite `Sửu` holding `cu_mon`, `thien_dong`) returns `d5AuthorityState: "D5_NOT_ADOPTED"`, `status: "UNRESOLVED_D5"`, `borrowedStarsMutateOccupancy: false`, `geometryGrantsBorrowing: false`, `canonicalBorrowedMainStarIds: []`, `occupyingMainStarIds: []`. **Opposite-palace stars are NEVER copied into natal placements.**
- **Even-Offset `Thân` Geometry:** Exhaustive hour check across all `12` branches confirms `(than.branchId - menh.branchId + 12) % 12` spans strictly the `6` even offsets `{0: menh, 2: phuc_duc, 4: quan_loc, 6: thien_di, 8: tai_bach, 10: phu_the}`. Odd offsets (`huynh_de, dien_trach, no_boc, tat_ach, tu_tuc, phu_mau`) occur `0/518,400`.

## 5. D04 — Tứ Hóa Five Unresolved Stems & Khâm Thiên `21/40` Lock

Reusing `#980`'s `10`-stem × `10`-profile matrix (`EXTENDED_TU_HOA_PROFILES`), Wave 24 isolates ONLY the **5 disputed stems (`Mậu, Canh, Tân, Nhâm, Quý`)**:
- **Mậu:** `Khoa` splits between `huu_bat` (9 full/partial refs) and `thai_duong` (*Trung Châu Vương Đình Chi*). Khâm Thiên: `[UNRESOLVED_OR_GATED, thai_am, huu_bat, UNRESOLVED_OR_GATED]` (`2/4`).
- **Canh:** 4-way split across `Khoa`/`Kỵ`: `[thai_duong, vu_khuc, thai_am, thien_dong]` (Qing / `RUNTIME_ENGINE` / Bắc Phái Phi Tinh), `[thai_duong, vu_khuc, thien_dong, thai_am]` (VN *Thiên Lương* / *Lục Bân Triệu*), `[thai_duong, vu_khuc, thien_dong, thien_tuong]` (Ming), `[thai_duong, vu_khuc, thien_phu, thien_dong]` (*Vương Đình Chi*). Khâm Thiên: `[thai_duong, UNRESOLVED_OR_GATED, UNRESOLVED_OR_GATED, UNRESOLVED_OR_GATED]` (`1/4`).
- **Tân:** `Quyền` splits between `thai_duong` (majority) and `thien_luong` (*Tân Biên* ref). Khâm Thiên: `[UNRESOLVED_OR_GATED, thai_duong, van_khuc, van_xuong]` (`3/4`).
- **Nhâm:** `Khoa` splits cleanly between `ta_phu` (*Tân Biên*, *iztro*, `RUNTIME_ENGINE`, VN *Thiên Lương*, Bắc Phái) and `thien_phu` (Ming/Qing *Quán Thư*, *Trung Châu* Vương/Lục). Khâm Thiên: `[UNRESOLVED_OR_GATED, UNRESOLVED_OR_GATED, ta_phu, UNRESOLVED_OR_GATED]` (`1/4`).
- **Quý:** `Khoa` splits between `thai_am` (majority) and `thai_duong` (*Lục Bân Triệu*). Khâm Thiên: `[pha_quan, UNRESOLVED_OR_GATED, thai_am, tham_lang]` (`3/4`).
- **Khâm Thiên Preservation Lock:** Direct programmatic audit of `EXTENDED_TU_HOA_PROFILES["bac-phai-kham-thien-attested-partial"].rows` confirms **`21/40` attested cells and `19/40` `UNRESOLVED_OR_GATED` cells** (`promotedToPrimaryAttestation: false`, `winnerProfileId: null`, `decisionOutcome: "AI_NO_DECISION"`).

## 6. D05 — Temporal Doctrine (`WPQ-01..08`), Uncertain Calendar & Leap Boundaries

- **Classical vs Multi-Plate Divergence:** Live chart `1990-06-15 h=8 gender=1` (`Canh Ngọ` Dương Nam, `Mệnh Dần`, `Cục 5`, `age=16`) proves `classicalMajorPeriod` lands on **`Thìn`** (`periodIndex: 1`, `15–24`) whereas `modernMajorPeriod` lands on **`Mão`** (`decadeIndex: 1`, `15–24`).
- **Natal vs Annual Đẩu Quân (`WPQ-06`):** `computeNatalVsAnnualDauQuanBoundary` returns `resolution: "UNRESOLVED"` (`MDC-D7/1#DAU-QUAN-NATAL-VS-ANNUAL`, `interpretationAllowed: false`).
- **Uncertain Calendar Boundary (`DEF-W15-CAL-01`):** Date `2117-02-01` triggers `isB3LunarYearUncertain === true`, `convertB3.calendar.certainty === "BOUNDARY_UNCERTAIN"` (`NEW_MOON_NEAR_LOCAL_MIDNIGHT`), and forces `resolvePalaceStemsAndLaiNhan` to fail closed (`UNRESOLVED(LUNAR_YEAR_BOUNDARY_UNCERTAIN)`).
- **Leap-Month Condition:** `1995-10-03` resolves to lunar month `8` (`isLeapMonth: true`, `isB3LunarYearUncertain: false`); golden corpus `DIM_09` pins `day14` vs `day15` leap splits (`1960, 1985, 1990`).
- **Calculation vs Event Interpretation:** Every `WPQ-01..08` witness emits `lifeEventPredictionsEmitted: 0`, `interpretation: null`, `publicRelease: "withheld"`.

## 7. D10 — Rolling Independent Review Status (`28f083d3` & GitHub PR State)

- **Read-Only GitHub PR Snapshot:**
  - **Open PRs:** `#992` (`[Codex] Improve chart-first frontend experience`, Draft — outside Anti 3 formation/synthesis backend scope) and `#968` (`[Anti1] Phase 5: tighten trine disclosure lint precision` — Anti 1 editorial lint). **Zero open Anti 3 formation or synthesis PRs.**
  - **Historical Anti 3 PRs:** `#921`, `#922`, `#923`, `#924` all `MERGED` (`2026-11-24`) prior to `#989` (`MERGED` `2026-11-27`).
- **Review Readiness vs `#989` Pinned Contracts on `28f083d3`:**
  1. All `14` `#989` formation specs, D02 Phi Tinh/temporal handoffs, and D03 `SYNTH-AX-01..07` (`18` rules) remain **unimplemented** on `28f083d3` (`backend/private/` untouched by Anti 2).
  2. `WF12-03` still lacks `EXT-04` stem & `sourceStarId`; `WF16-05` still bundles `combo_41a/41b`; `WF16-07` still has target-only procedural vs `12`-palace TPTC discrepancy AND exceeds `evaluateTreeV3Ext`'s `256`-node `guardSafePlainData` cap.
  3. `operatorsBasicExt.js` `relative_offset_branch` needs a D-3 active guard on `tu_hoa` starIds (`hoa_loc` in `combo_22`); `combo_01` breaker needs `hoa_tinh`/`linh_tinh`; `combo_09` needs `DN_AGREE_STRICT` / `NIGHT` disposition ruling.
