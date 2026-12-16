# Phase 5C Owner Decision Bottleneck Delta & Reconciliation (`[Anti1]`)

> **Governance Lock (`INERT` / `WITHHELD`):** `publication: "WITHHELD"` | `ownerAuthorized: false` | `runtimeActivated: false` | `claimedReleasedDelta: 0` | `expertVerified: false` | `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"`.
> **Baseline Delta Reference:** Extends [`OWNER_DECISION_PACKAGE_PHASE5A.md`](../phase5a-authority-and-neon-handoff/OWNER_DECISION_PACKAGE_PHASE5A.md) (`origin/main` `ed133c7d`, PR `#1099` merged). Staged adoption templates sit in [`docs/planning/adoption/staged-scope-006/`](../../../planning/adoption/staged-scope-006/README.md) (`docs/planning/adoption/v2/` remains untouched).

---

## 1. Phase 5C Disposition Shift Summary (`29` Formations: `24` Bucket A/B + `5` Wave-4)

Following Phase 5C candidate remediation across `8` formation packages (`combo_27`, `combo_44`, `combo_45`, `patterns-21`, `patterns-27`, `dinggui-25`, `dingfu-02`, `combo_19`), `0` formations remain blocked by editorial defects or source ambiguity:

| Disposition | Phase 5A (`ed133c7d`) | Phase 5C (Current) | Formations |
| :--- | :---: | :---: | :--- |
| `ELIGIBLE_AFTER_ADOPTION` | `0` | **`0`** | Requires Owner Scope-006 mechanism authorization first |
| `REQUIRES_EDITORIAL_REVISION` | `6` | **`0`** (`-6`) | Remediated: `combo_27`, `combo_44`, `combo_45`, `patterns-21`, `patterns-27`, `dinggui-25` (+ `dingfu-02` secondary removed) |
| `SOURCE_BLOCKED` | `1` | **`0`** (`-1`) | Remediated: `combo_19` (`q3-t1-ma.txt` cross-reviewed & pinned as `T1-Q3-MA-1-27`) |
| `REQUIRES_IMPLEMENTATION_FIX` | `5` | **`7`** (`+2`) | `combo_15`, `dinggui-01`, `dinggui-08`, `combo_57`, `combo_58`, **`combo_44`**, **`dinggui-25`** |
| `REQUIRES_OWNER_DECISION` | `17` | **`22`** (`+5`) | `combo_36`, `combo_33`, `dingpin-08`, `combo_01`, `combo_03`, `combo_06`, `combo_09`, `combo_25`, `dinggui-22`, `dingfu-02`, `dingfu-03`, `dingpin-01`, `dingpin-05`, `dingpin-06`, `combo_05`, `combo_11`, `combo_38`, **`combo_19`**, **`combo_27`**, **`combo_45`**, **`patterns-21`**, **`patterns-27`** |
| `UNRESOLVED` / `REJECTED` | `0` / `0` | **`0` / `0`** | — |

---

## 2. Category A / B / C / D Reconciliation Across All `29` Formations + `D4/D5/D7`

### Category A — Already Covered by Live `Scope-005` (`fd6c5e1a`) Without New Authority
- **Formations (`0 / 29` public release):** `contracts.js:531` (`DECISION_ID_NOT_UNIQUE`), `authorityV2.js:68-96`, and `ownerWave5DecisionPackage.test.mjs:467` forbid mutating `Scope-001..005` or adding `AUTHORITY_V2.scope-006.json` without an Owner-authorized PR.
- **Active Foundation Reused:** `MDC-D2/1` (`D2-STRUCT`, `D2-DIGEST`, `D2-UNIT`), `MDC-D2P3/1#D2P-3` (`FD-V07A`, `FD-V12A`, `FD-V55A`), `MDC-D3/1#L-10` (Mệnh/M3), `MDC-D1-D6/1#D1` (J2 Mệnh), `MDC-D4-ENTAIL/1#D4-ENTAILMENT-V1`, `MDC-D5/1#D5-1A`, `MDC-D7/1#D7-LN1`.

### Category B — Delegable via Carbon High Technical/Doctrinal Rulings Once `OD-DEL-CARBON-PHASE5A-01` (`AUTHORITY_V2.scope-006.json` Mechanism) & Neon Runtime Gates Land
- **`10` `REQUIRES_OWNER_DECISION` + `5` post-Neon-fix formations (`15` total, zero irreducible school/syntax deadlock after technical delegation):**
  - Narrow preface/marker/brightness/unanimous-D3 extensions: `combo_36`, `combo_33`, `dingpin-08` (Bucket A), `combo_06`, `combo_09`, `combo_45` (*Tật Ách* unit; *Mệnh* sibling stays separate), `dinggui-22`, `dingpin-01`, `dingpin-05`, `dingpin-06`, `patterns-21`, `patterns-27` (preserving D-6 & bidirectional Hỏa/Linh table notes).
  - Post-Neon-AST repairs (currently Category D too): `combo_44` (`D-3` 5-profile check), `combo_57` (Ming W1 only, `hoa_ky` fix), `combo_58` (Ming W1 only, `M/V + Cát` disclosure).
  - **Mechanism Blocker:** Requires Owner ratification of [`OD-DEL-CARBON-PHASE5A-01`](../../../planning/adoption/OD-DEL-CARBON-PHASE5A-01.decision.md) (authorizing `AUTHORITY_V2.scope-006.json` in `V2_SCOPE_EXTENSIONS`) + Adoption PR A / Base-Move PR B.

### Category C — Requires Explicit Substantive Owner Doctrinal or Public-Surface Ruling
- **`12` formations (`9` `REQUIRES_OWNER_DECISION` + `3` also needing Neon work) & `3` public DTO contracts:**
  1. **`OD-S6-HOIHOP-01` (`combo_03`, `combo_27`):** `CONV-HOI-HOP-ZONE = tam_phuong_tu_chinh` vs `tam_hop` (`combo_27` has `0/518,400` `tam_hop`; `combo_03` is genuine convention choice).
  2. **`OD-S6-PREFACE-BREAKERS-01` (`combo_01 REVIEW_A`, `combo_26`, `combo_27`, `dinggui-01`):** Explicit policy on breaking `undefined_set` clauses (`"vô Sát"`, `"nhiều sao xấu xa ác độc"`, `"gặp nhiều sao sáng sủa"`, `"Cát Tinh"`): hold fail-closed `UNRESOLVED` vs exempt `combo_26`/`combo_01`; forbid 7-star fabrication on `dinggui-01`.
  3. **`OD-S6-BARE-LOC-01` (`combo_25`, `dingfu-03`):** Bare `"Lộc"` = `Lộc Tồn` primary with competing `Hóa Lộc` disclosure (`dingfu-03`) vs keeping `CONFLICT` `UNRESOLVED` (`combo_25`).
  4. **`OD-S6-DINGGUI08-01` (`dinggui-08` `CW-62`):** Syntactic parsing of `w1_dingju_C:38` (`[Mã+Ấn]@Mệnh + Lộc@±1` vs `Mã@Mệnh + [Lộc+Ấn]@+1`) and `+1` (`1,512`) vs `-1` (`864`) direction + bare `"Lộc"`.
  5. **`OD-S6-MULTI-SCHOOL-CONTESTED-01` (`dingfu-02`, `dinggui-25`, `combo_05`, `combo_11`, `combo_38`):** Allowing `CONTESTED` multi-school peer readings (`winner: null`) and D2P-3 tie-breaks (`FD-V05A`, `FD-V11A`, `FD-V38B`, plus `combo_05` partial-impossibility notice).
  6. **`OD-S6-COMBO19-ANCHOR-01` (`combo_19`):** Accepting bounded `Mệnh` anchor (`target: "menh"`) despite `q3-t1-ma.txt` `3.30. Thiên Mã` omitting an explicit palace name on the `Lộc Mã giao trì` line.
  7. **`OD-D4-SUMMARY-01` (`D4-SUMMARY-V1`), `OD-D5-MENH-STRUCT-01` (`D5-MENH-STRUCT-V1`), `OD-D7-ASSESS-01` (`D7-ASSESS-V1`):** Public DTO surface exposure and `D7` `viewConv` `leapDay15` / `E-4b` fail-closed confirmation (`readingLayers.js:957` fix required first).

### Category D — Additionally Blocked on Neon Engineering Implementation or External Evidence
- **Neon Code Blockers (7 primaries + runtime wiring):** `combo_44` (`EXT-08` 5-profile check), `dinggui-25` (`stars_in_zone ['hoa_loc']` `D-3` bypass closure in `leaves.js`), `combo_15` (`than` vs `menh` AST + provenance split), `dinggui-01` (remove hardcoded 7-star `Cat Tinh`, fix `than` anchor), `dinggui-08` (`CW-62` AST/witness alignment), `combo_57` / `combo_58` (Ming W1 replacement for `"unsourced_peer"` + `hoa_ky`/`M/V+Cat` fix), `dingfu-02` (`anchors: ['menh','tai_bach']`), `combo_45` (optional `Mệnh` sibling unit for `"Mệnh cung diệc nhiên"`), plus `v3Inputs.js` registration & `scope006FormationReadiness.js` runtime promotion across all Scope-006 formations.
- **External Non-Delegable Holds Preserved (`0` bypasses):** `SourceAuthentication/rights: "UNRESOLVED"` on all W1/T1 spans, `GATE-PLATE-NAJ-03` (`expertVerified: false`), `OD-SRC-TB-01` zero new *Tân Biên* text, and `D5-S2` empty-branch borrowing (`BLOCKED`).

---

## 3. Actionable Owner Decision Table (Concise Delta Packages)

| Decision ID | Scope & Unblocked Candidates | Recommended Option & Alternatives | Evidence & Risks / Remaining Deps | Proposed Exact Owner Approval Wording |
| :--- | :--- | :--- | :--- | :--- |
| **`OD-DEL-CARBON-PHASE5A-01` / `OD-DOM-PHASE5-SCOPE006-01`** | Authorizes `AUTHORITY_V2.scope-006.json` mechanism + Carbon High delegation for `Category B` (`15` formations post-Neon) | **Rec (Opt A):** Ratify [`OD-DEL-CARBON-PHASE5A-01`](../../../planning/adoption/OD-DEL-CARBON-PHASE5A-01.decision.md) (`MDC-SCOPE006-FORM/1` + `v2/AUTHORITY_V2.scope-006.json`); **Alt (Opt B):** Restrict Scope-006 strictly to Bucket A (`3`) | Preserves immutable Scope-001..005 & zero auto-releases; risk: requires Two-PR A->B + Neon `v3Inputs.js` + fresh `b3-release-policy/3` reviews | `APPROVE OD-DEL-CARBON-PHASE5A-01 Option A: Authorize Scope-006 mechanism (AUTHORITY_V2.scope-006.json) under MDC-SCOPE006-FORM/1 for delegable Scope-006 formation contracts (D5 borrowing withheld; zero auto-releases).` |
| **`OD-S6-HOIHOP-01`** | `S6-D2P5-HOIHOP` (`combo_03`, `combo_27` -> `2` units) | **Rec (Opt A):** `tam_phuong_tu_chinh` on `combo_27` (`tam_hop = 0/518,400`) and `combo_03` with `tam_hop` disclosure + `Thiên Di` witness; **Alt (Opt B):** `combo_27` only (`combo_03` held) | Mathematically forced on `combo_27`; risk on `combo_03`: modern readers differ on opposite palace (`tam_hop` vs `TPTC`); `combo_27` still needs `OD-S6-PREFACE-BREAKERS-01` | `APPROVE OD-S6-HOIHOP-01 Option A: Adopt CONV-HOI-HOP-ZONE = tam_phuong_tu_chinh for combo_27 and combo_03 with mandatory tam_hop school disclosure and Thiên Di near-miss witness.` |
| **`OD-S6-PREFACE-BREAKERS-01`** | `S6-D2P7-PREFACE` (`combo_36, 33, dingfu-02` vs `combo_01, 26, 27, dinggui-01`) | **Rec (Opt A):** Exempt only non-gating laudatory prefaces (`combo_36`, `combo_33`, `dingfu-02` `加吉曜`); keep `combo_01/27/dinggui-01` open sets fail-closed `UNRESOLVED`; **Alt (Opt B):** Also exempt `combo_26` | Protects `OD-INTERP-01` from fabricated star sets; risk: `combo_01`/`27` remain `UNRESOLVED` at runtime even when published (honest classical ambiguity) | `APPROVE OD-S6-PREFACE-BREAKERS-01 Option A: Exempt laudatory non-gating prefaces on combo_36, combo_33, and dingfu-02 加吉曜 without closed sets; keep breaking undefined_sets fail-closed.` |
| **`OD-S6-BARE-LOC-01`** | `dingfu-03` (`P3:formation:tai_loc_giap_ma:1`) & `combo_25` (`2` units) | **Rec (Opt A):** Bare `Lộc = Lộc Tồn` primary + mandatory `Hóa Lộc` note on `dingfu-03` v2; keep `combo_25` `CONTESTED`/`UNRESOLVED` (`D2-R2`); **Alt (Opt B):** Same for both | Closes oldest registered P3 `WITHHELD` unit (`dingfu-03`) cleanly; risk: `Hóa Lộc` readers must see explicit note; needs `dingfu-03` v2 re-pin + review | `APPROVE OD-S6-BARE-LOC-01 Option A: Authorize bare Loc = Loc Ton with mandatory Hoa Loc disclosure on dingfu-03 v2; retain combo_25 school dispute as CONTESTED/UNRESOLVED.` |
| **`OD-S6-DINGGUI08-01`** | `dinggui-08` `CW-62` (`1` unit) | **Rec (Opt A):** Adopt W1 catalog parse `[Mã+Ấn]@Mệnh + Lộc@+1/-1` (`+1` primary + `-1` note) & Neon align witness; **Alt (Opt B):** Keep `dinggui-08` held | Unblocks `CW-62` conflict cleanly; risk: requires Neon AST/witness rebuild + new candidate digest before review | `APPROVE OD-S6-DINGGUI08-01 Option A: Adopt [Thien Ma + Thien Tuong]@Menh + Loc@(Menh+1/-1) with both offsets surfaced per CW-62; require Neon witness realignment.` |
| **`OD-S6-MULTI-SCHOOL-CONTESTED-01`** | `dingfu-02`, `dinggui-25`, `combo_05`, `combo_11`, `combo_38` (`5` units) | **Rec (Opt A):** Permit `CONTESTED` multi-school serving (`winner: null`, side-by-side); adopt `FD-V05A/V11A/V38B` tie-breaks; **Alt (Opt B):** Hold contested formations | Preserves W1 vs T1 vs Trung Châu without hidden winners; requires Neon `dinggui-25` D-3 fix, `dingfu-02` anchors fix, Wave-4 promotion | `APPROVE OD-S6-MULTI-SCHOOL-CONTESTED-01 Option A: Authorize CONTESTED multi-school formation display (winner: null) for dingfu-02, dinggui-25, combo_05, combo_11, and combo_38.` |
| **`OD-S6-COMBO19-ANCHOR-01`** | `combo_19` (`FD-P3-19`, `1` unit) | **Rec (Opt A):** Authorize `target: "menh"` convention with mandatory `3.30. Thiên Mã` anchor-omission disclosure (`T1-Q3-MA-1-27`); **Alt (Opt B):** Keep `combo_19` held | `q3-t1-ma.txt` cross-review proved general entry omits palace name; Opt A delivers source-faithful Mệnh scope without inventing *Tân Biên* text | `APPROVE OD-S6-COMBO19-ANCHOR-01 Option A: Authorize menh anchor convention for FD-P3-19 with mandatory 3.30 Thien Ma omission disclosure; lift combo_19 evidence hold.` |
| **`OD-D4-SUMMARY-01` / `OD-D5-MENH-STRUCT-01` / `OD-D7-ASSESS-01`** | Public DTO contracts (`D4-SUMMARY-V1`, `D5-MENH-STRUCT-V1`, `D7-ASSESS-V1`) | **Rec (Opt A):** Adopt all three strictly with zero scoring, zero `D5-S2` borrowing, and fail-closed `leapDay15`/`E-4b` on `D7`; **Alt (Opt B):** Keep all three internal/private | Delivers structured chart/temporal/VCD transparency safely; requires Neon `temporalEvaluation.js` / `readingLayers.js:957` fixes before runtime toggle | `APPROVE OD-D4-SUMMARY-01, OD-D5-MENH-STRUCT-01 (with D5-S2 HELD), and OD-D7-ASSESS-01 (confirming fail-closed viewConv leapDay15 & E-4b policy).` |
