# Phase 5C Consolidated Owner Decision & Next-Gate Package (`[Anti1]`)

> **Governance Lock (`INERT` / `WITHHELD`):** `publication: "WITHHELD"` | `ownerAuthorized: false` | `runtimeActivated: false` | `claimedReleasedDelta: 0` | `expertVerified: false` | `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"`.
> **Baseline Reference:** Extends [`OWNER_DECISION_PACKAGE_PHASE5A.md`](../phase5a-authority-and-neon-handoff/OWNER_DECISION_PACKAGE_PHASE5A.md) (`origin/main` `ed133c7d`, PR `#1099` merged). Staged adoption templates sit in [`docs/planning/adoption/staged-scope-006/`](../../../planning/adoption/staged-scope-006/README.md) (`docs/planning/adoption/v2/` remains untouched).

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

## 2. Category A / B / C / D Reconciliation Across `29` Formations, `11` `WITHHELD` Units & `D4/D5/D7`

- **Category A (`0 / 29` under live `Scope-005` `fd6c5e1a`):** `contracts.js:531`, `authorityV2.js:68-96`, and [`ownerWave5DecisionPackage.test.mjs`](../../../../backend/test/ownerWave5DecisionPackage.test.mjs) forbid mutating `Scope-001..005` or adding `AUTHORITY_V2.scope-006.json` without an Owner-authorized PR. Reuses active `MDC-D2/1`, `MDC-D2P3/1#D2P-3`, `MDC-D3/1#L-10`, `MDC-D1-D6/1#D1`, `MDC-D4-ENTAIL/1`, `MDC-D5/1#D5-1A`, and `MDC-D7/1#D7-LN1`.
- **Category B (`15 / 29` delegable post-`OD-DEL-CARBON-PHASE5A-01` + Neon gates):** `12` `REQUIRES_OWNER_DECISION` (`combo_36`, `combo_33`, `dingpin-08`, `combo_06`, `combo_09`, `combo_45`, `dinggui-22`, `dingpin-01`, `dingpin-05`, `dingpin-06`, `patterns-21`, `patterns-27` — note `combo_36` and `combo_33` rely strictly on the Bucket-A non-gating preface exemption inside `MDC-SCOPE006-FORM/1#S6-D2P7-PREFACE` under `OD-DEL-CARBON-PHASE5A-01`) + `3` Category-D `REQUIRES_IMPLEMENTATION_FIX` (`combo_44`, `combo_57`, `combo_58`).
- **Category C (`14 / 29` substantive Owner rulings + `3` public DTOs + `P2:liem_trinh:quan_loc:1`):** `10` `REQUIRES_OWNER_DECISION` (`combo_01`, `combo_03`, `combo_19`, `combo_25`, `combo_27`, `dingfu-02`, `dingfu-03`, `combo_05`, `combo_11`, `combo_38`) + `4` Category-D (`combo_15`, `dinggui-01`, `dinggui-08`, `dinggui-25`) + `P2:liem_trinh:quan_loc:1` (`OD-P2-LIEM-THAM-QUAN-LOC-01`) + `3` DTOs (`D4-SUMMARY-V1`, `D5-MENH-STRUCT-V1`, `D7-ASSESS-V1`). Exact `29` partition: `B (15) + C (14) = 29`.
- **Category D (Neon implementation / external non-delegable holds):** `NEON-P5C-01..09` (incl. `7` Category-D formations, shared `NEON-P5C-02` Scope-006 readiness/`v3Inputs.js` wiring, `8` V3 `WITHHELD` `r2` successors, `12` lifecycle specs, `D4/D5/D7`+`EXP-4`, and `ownerWave5DecisionPackage.test.mjs` historical SHA split). External holds preserved with `0` bypasses: `sourceAuthentication/rights: "UNRESOLVED"`, `GATE-PLATE-NAJ-03`, `OD-SRC-TB-01`, `D5-S2` borrowing `BLOCKED`.

---

## 3. Deep Resolution of Findings 1–3

### 3.1 `OD-P2-LIEM-THAM-QUAN-LOC-01` — Liêm Trinh – Tham Lang Quan Lộc (`Tỵ/Hợi` Collision & `SHOWN_TOGETHER` Policy)
- **Evidence & Geometric/Code Collision:** Across all `518,400` natal states, `Liêm Trinh` and `Tham Lang` co-host `Quan Lộc` **exclusively at `Tỵ` (`branchId=6`) and `Hợi` (`branchId=12`)** ([`quan-loc-units.json`](../../../knowledge/research/v3-p2-quan-loc-units/quan-loc-units.json) `engineObservedQuanLocBranchIds: [6, 12]`), where `w2-iztro-juan2` grades both stars *Hãm* (`陷`) on **`100%`** of co-host charts. Thus `J2:744` (`貪狼同鬧中權貴`, favourable, LF SHA `55fa70a2...`) and `J2:747` (`陷宮貪汙之官，加羊陀空劫平常`, adverse conduct warning, LF SHA `3bd9d451...`) fire over the identical `Tỵ/Hợi` placement domain with opposite valence. Wiring `J2:747` *Hãm* seat-grade as a hard exclusion on `P2:liem_trinh:quan_loc:1` would produce `0/518,400` dead-code vacuity. Meanwhile, [`quanLocRelations.js`](../../../../backend/src/knowledge/semantics/interpretationV3/quanLocRelations.js) restricts additive `SHOWN_TOGETHER` rows strictly to two registered `P2:*:quan_loc:*` units with `type: null`, `status: "COMPATIBLE_NO_RELATION"`, and `ownerDecision: null` (used for `QL1-REL-001` *Thất Sát + Liêm Trinh*), whereas `P2:tham_lang:quan_loc:1` currently encodes *Tử Vi đồng* only (no registered `P2:tham_lang:quan_loc:2` *Hãm-cung* unit exists yet).
- **Options:**
  - **Option A (Recommended):** Authorize non-vacuous `Tỵ/Hợi` co-host evaluation on `P2:liem_trinh:quan_loc:1` `r2` with `CO-1` (`J2:755-763`) + `J2:747` malefic (`羊陀空劫`) exclusions in `definition.exclusion`, mandatory unsoftened `OD-INTERP-02` parallel disclosure of `J2:747` (*hãm cung tham ô chi quan*) in `exclusionVi` and `relationNoticeVi` (`netting: false`, `scoring: "NONE"`), and an explicit Owner-attributed `SHOWN_TOGETHER` cross-star relation whenever `P2:tham_lang:quan_loc:2` is later registered (forbidding misuse of `COMPATIBLE_NO_RELATION` with `ownerDecision: null`).
  - **Option B:** Paired dual-unit lock holding `P2:liem_trinh:quan_loc:1` `r2` until `P2:tham_lang:quan_loc:2` (`J2:747`) is authored and both units pass `b3-release-policy/3` review atomically as a `SHOWN_TOGETHER` pair.
  - **Option C:** Fail-closed hold keeping `P2:liem_trinh:quan_loc:1` permanently `WITHHELD` (cell remains served by `P2:liem_trinh:quan_loc:2`).
- **Acceptance Criteria:** Non-vacuous `APPLIES` on clean `Tỵ/Hợi` `Liêm-Tham` charts; `DOES_NOT_APPLY` on `CO-1`/`羊陀空劫`/non-cohost; `NOT_EVALUABLE` on uncertain calendar; `0` misuse of `COMPATIBLE_NO_RELATION`/`ownerDecision: null`; `P2:liem_trinh:quan_loc:2` + `P2:that_sat:quan_loc:2` untouched; fresh `b3-release-policy/3` approval on compiled `r2` `contentDigest`.

### 3.2 `OD-S6-DINGGUI08-01` (`dinggui-08` / `CW-62`) — Strict Layer Separation
Resolves prior `+1` vs `+-1` ambiguity on [`w1_dingju_C.txt:38`](../../../knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt#L38) (`祿馬佩印〔馬前有祿印星同宮是也〕`):
1. **Runtime Activation Predicate (Option A — ONLY condition returning `APPLIES`):** `[thien_ma, thien_tuong]` co-resident in `Mệnh` (`quantifier: "all"`) **AND** `relative_offset_branch(target: "menh", starIds: ["loc_ton"], offset: +1)` clockwise ONLY (`CW-62`: `1960-01-04 h=16, gender=1`, `Mệnh=Tỵ [Mã,Tướng]`, `+1 Ngọ [Lộc Tồn]` -> `APPLIES`). Both `offset: -1` and unguarded `hoa_loc` **MUST be removed from the runtime activation AST** so `CW-64` (`-1 Tuất [Hóa Lộc]`) and Parse-S2 `POS-1` (`1973-08-12 h=18`) evaluate `DOES_NOT_APPLY`.
2. **Alternative School / Syntactic Interpretations:** **Option B** allows dual `CONTESTED` classical readings (`winner: null`) for Parse S1 (`CW-62`) and Parse S2 (`POS-1`), still keeping `offset: -1` non-activating. The modern heuristic `offset: -1` (`馬後一宮`) stays permanently quarantined (`MODERN_HEURISTIC_DO_NOT_ADOPT`) because `CW-62` proves `+1` (`馬前`) is astronomically reachable. **Option C** holds `dinggui-08` `WITHHELD`.
3. **Informational Editorial Disclosures (Zero Runtime Activation Effect):** Post-AST realignment, the `/2` candidate prose explains in `conditionVi`/`detailVi` (a) Parse S2 syntactic variant, (b) `Hóa Lộc` secondary gloss, and (c) that `-1` (`Mã hậu`) does **not** trigger the formation.

### 3.3 `OD-S6-MULTI-SCHOOL-CONTESTED-01` — Reconciled `6`-Candidate Scope & `winner: null`
All tables, JSON manifests, staged notes, and approval wording cover the **exact `6` candidates** 1-to-1 while preserving `winner: null`, `netting: false`, and `UNRESOLVED` boundaries:
1. **`dingfu-02`** (`W3-DISP-24-DINGFU_02`): `W1_QUANSHU` vs `TRUNG_CHAU` `CONTESTED` (`winner: null`; open `gia cát diệu` non-gating caveat; post `NEON-P5C-03` `anchors` fix).
2. **`dinggui-25`** (`W3-DISP-23-DINGGUI_25`): `W1_QUANSHU` 3-disjunct vs `T1_TAN_BIEN` `nhị hợp` (`winner: null`; *Lưỡng Trùng Hoa Cái* contrast; post `NEON-P5C-01` `D-3` closure).
3. **`combo_15`** (`W3-GATED-01-COMBO_15`): intra-W1 `w1_shisi_A:90-92` (`Mệnh` vs `Thân Mệnh` + `Khoa, Lộc`) vs quyển 5 `w1_tongyuan_E:77` (`Khoa, Quyền, Lộc` + `Bính/Mậu chủ khốn`) (`winner: null`; `Biến/Cứu Giải` `UNRESOLVED`; post `NEON-P5C-04` + `/2` re-pin).
4. **`combo_05`** (`FD-V05A`): `S6-D2P3-EXT` tie-break (`winner: null`; preserves `PROOF-09` `Sửu+Sun@Tỵ+Moon@Hợi = 0/518,400` disclosure & `Q-19.5`/`Mùi` boundaries; post `NEON-P5C-05` placeholder cleanup).
5. **`combo_11`** (`FD-V11A`): `S6-D2P3-EXT` tie-break over identical-AST `FD-V11B` (`winner: null`; preserves `Q-19.5` warning; post `NEON-P5C-05` cleanup).
6. **`combo_38`** (`FD-V38B`): `S6-D2P3-EXT` tie-break selecting `FD-V38B` (`14,976/518,400` over `FD-V38A` `0/12` `Sửu` per `PROOF-09`; preserves `winner: null`, `PROOF-09`, `Q-19.5`; post `NEON-P5C-05` cleanup).

---

## 4. Consolidated Adoption-Ready Owner Decision Package (`9` Decisions)

| Decision ID | Scope & Unblocked Candidates | Recommended Option (vs Alternatives) | Remaining Dependencies | Exact Proposed Owner Approval Wording |
| :--- | :--- | :--- | :--- | :--- |
| **`OD-DEL-CARBON-PHASE5A-01`** | `AUTHORITY_V2.scope-006.json` mechanism + `15` Category-B formations (incl. `combo_36`/`combo_33` Bucket-A prefaces) | **Opt A (Rec):** Ratify `MDC-SCOPE006-FORM/1` + `v2/AUTHORITY_V2.scope-006.json` (`D-5` held); *Alt (Opt B): Bucket A `3` only* | Adoption PR A -> Base-Move PR B + `NEON-P5C-01..05` + `b3-release-policy/3` reviews | `APPROVE OD-DEL-CARBON-PHASE5A-01 Option A: Authorize Scope-006 mechanism (AUTHORITY_V2.scope-006.json) under MDC-SCOPE006-FORM/1 for delegable Scope-006 formation contracts (D5 borrowing withheld; zero auto-releases).` |
| **`OD-S6-HOIHOP-01`** | `combo_03`, `combo_27` (`2` units) | **Opt A (Rec):** `CONV-HOI-HOP-ZONE = tam_phuong_tu_chinh` + `tam_hop` disclosure + `Thiên Di` near-miss; *Alt (Opt B): `combo_27` only* | `combo_27` also requires `OD-S6-PREFACE-BREAKERS-01` + `NEON-P5C-02` | `APPROVE OD-S6-HOIHOP-01 Option A: Adopt CONV-HOI-HOP-ZONE = tam_phuong_tu_chinh for combo_27 and combo_03 with mandatory tam_hop school disclosure and Thien Di near-miss witness.` |
| **`OD-S6-PREFACE-BREAKERS-01`** | `dingfu-02` `加吉曜` vs breaking `combo_01`, `combo_27`, `dinggui-01` (`combo_36`/`33` via Bucket A) | **Opt A (Rec):** Keep breaking `undefined_set` clauses fail-closed `UNRESOLVED` (forbid fabricated 7-star sets); exempt non-gating `dingfu-02` `加吉曜`; *Alt (Opt B): hold all* | `NEON-P5C-04` (`dinggui-01`) + `NEON-P5C-02` + Scope-006 PRs | `APPROVE OD-S6-PREFACE-BREAKERS-01 Option A: Ratify S6-D2P7-PREFACE breaking/caveat boundaries keeping combo_01, combo_27, and dinggui-01 undefined_sets fail-closed (forbidding fabricated 7-star sets) while exempting non-gating laudatory prefaces on dingfu-02 加吉曜 (complementing Bucket-A combo_36 and combo_33 under OD-DEL-CARBON-PHASE5A-01).` |
| **`OD-S6-BARE-LOC-01`** | `dingfu-03` (`tai_loc_giap_ma:1`) & `combo_25` (`2` units) | **Opt A (Rec):** Bare `Lộc = Lộc Tồn` + `Hóa Lộc` note on `dingfu-03` v2; keep `combo_25` `CONTESTED`/`UNRESOLVED`; *Alt (Opt B): both; Alt (Opt C): hold both* | `NEON-P5C-05` (`v3Inputs.js:2686-2702` `dingfu-03` v2 re-pin) + Scope-006 PRs + review | `APPROVE OD-S6-BARE-LOC-01 Option A: Authorize bare Loc = Loc Ton with mandatory Hoa Loc disclosure on dingfu-03 v2; retain combo_25 school dispute as CONTESTED/UNRESOLVED.` |
| **`OD-S6-DINGGUI08-01`** | `dinggui-08` (`CW-62`, `1` unit) | **Opt A (Rec):** Activation AST strictly `[thien_ma, thien_tuong]@menh AND loc_ton@(menh+1)` (`+1` clockwise `CW-62`; remove `-1` & `hoa_loc`); Parse S2/`Hóa Lộc`/`-1` = disclosure only; *Alt (Opt B): CONTESTED S1/S2; Alt (Opt C): hold* | `NEON-P5C-03` AST & `CW-62` witness alignment + `/2` prose refresh + review | `APPROVE OD-S6-DINGGUI08-01 Option A: Set dinggui-08 (W3-DISP-22-DINGGUI_08) runtime activation predicate strictly to [thien_ma, thien_tuong]@Menh AND loc_ton@(Menh+1) clockwise (CW-62; removing offset -1 and unguarded hoa_loc from activation AST so -1 and Parse-S2 charts return DOES_NOT_APPLY), while recording Parse S2, Hoa Loc, and non-activating -1 Ma-hau solely as informational editorial disclosures in the /2 candidate after Neon AST/witness realignment.` |
| **`OD-S6-MULTI-SCHOOL-CONTESTED-01`** | `dingfu-02`, `dinggui-25`, `combo_15`, `combo_05`, `combo_11`, `combo_38` (`6` units) | **Opt A (Rec):** Authorize `CONTESTED` peer serving (`winner: null`, `netting: false`, explicit `UNRESOLVED`) + `FD-V05A/V11A/V38B` tie-breaks across all `6`; *Alt (Opt B): hold contested* | `NEON-P5C-01/03/04/05` fixes + `combo_15` `/2` refresh + reviews | `APPROVE OD-S6-MULTI-SCHOOL-CONTESTED-01 Option A: Authorize CONTESTED multi-school / intra-corpus peer display and S6-D2P3-EXT reading tie-breaks (strictly preserving winner: null, netting: false, and explicit UNRESOLVED boundaries) across all 6 candidates: dingfu-02 (W3-DISP-24-DINGFU_02), dinggui-25 (W3-DISP-23-DINGGUI_25), combo_15 (W3-GATED-01-COMBO_15, after Menh/Than AST & w1_tongyuan_E:77 remediation), combo_05 (FD-V05A, with PROOF-09 partial-impossibility notice), combo_11 (FD-V11A), and combo_38 (FD-V38B, with PROOF-09 FD-V38A Suu impossibility notice).` |
| **`OD-S6-COMBO19-ANCHOR-01`** | `combo_19` (`FD-P3-19`, `1` unit) | **Opt A (Rec):** Bounded `target: "menh"` with mandatory `3.30. Thiên Mã` omission disclosure (`T1-Q3-MA-1-27`); *Alt (Opt B): keep held* | Scope-006 PRs + `NEON-P5C-02` `v3Inputs.js` wiring + `b3-release-policy/3` review | `APPROVE OD-S6-COMBO19-ANCHOR-01 Option A: Authorize menh anchor convention for FD-P3-19 with mandatory 3.30 Thien Ma omission disclosure; lift combo_19 evidence hold.` |
| **`OD-P2-LIEM-THAM-QUAN-LOC-01`** | `P2:liem_trinh:quan_loc:1` (`Tỵ/Hợi` collision, `1` unit) | **Opt A (Rec):** Non-vacuous `Tỵ/Hợi` evaluation + `CO-1`/`J2:747` malefic exclusions + unsoftened `tham ô chi quan` parallel disclosure + Owner `SHOWN_TOGETHER` on future `tham_lang:2`; *Alt (Opt B): paired dual-unit lock; Alt (Opt C): hold* | `NEON-P5C-06` `r2` packet & exclusion binding + `b3-release-policy/3` review | `APPROVE OD-P2-LIEM-THAM-QUAN-LOC-01 Option A: Authorize non-vacuous co-host evaluation for P2:liem_trinh:quan_loc:1 r2 at Ty/Hoi with CO-1 + J2:747 malefic exclusions, mandatory unsoftened J2:747 (ham cung tham o chi quan) parallel disclosure (netting: false), and Owner-attributed SHOWN_TOGETHER co-display (never COMPATIBLE_NO_RELATION with ownerDecision: null) when P2:tham_lang:quan_loc:2 is registered.` |
| **`OD-D4-D5-D7-PUBLIC-SURFACE-01`** | `D4-SUMMARY-V1`, `D5-MENH-STRUCT-V1`, `D7-ASSESS-V1` (`3` DTOs) | **Opt A (Rec):** Adopt bounded public structural surfaces (`D5-S2` held; fail-closed `leapDay15`/`E-4b` confirmed on `D7`); *Alt (Opt B): keep private* | `NEON-P5C-08` (`temporalEvaluation.js:350,372` & `readingLayers.js:957` fixes) + Adoption PR A/B | `APPROVE OD-D4-SUMMARY-01, OD-D5-MENH-STRUCT-01 (with D5-S2 HELD), and OD-D7-ASSESS-01 (confirming fail-closed viewConv leapDay15 & E-4b policy).` |

### Consolidated One-Shot Copy-Pasteable Owner Approval Block *(Optional Full-Slate Authorization)*
```text
APPROVE OD-DEL-CARBON-PHASE5A-01 Option A
APPROVE OD-S6-HOIHOP-01 Option A
APPROVE OD-S6-PREFACE-BREAKERS-01 Option A
APPROVE OD-S6-BARE-LOC-01 Option A
APPROVE OD-S6-DINGGUI08-01 Option A
APPROVE OD-S6-MULTI-SCHOOL-CONTESTED-01 Option A
APPROVE OD-S6-COMBO19-ANCHOR-01 Option A
APPROVE OD-P2-LIEM-THAM-QUAN-LOC-01 Option A
APPROVE OD-D4-SUMMARY-01, OD-D5-MENH-STRUCT-01 (with D5-S2 HELD), and OD-D7-ASSESS-01 (confirming fail-closed viewConv leapDay15 & E-4b policy)
```

---

## 5. Complete Explicit Next-Gate Inventory (`29` Formations + `11` V3 `WITHHELD` + `3` DTOs + `EXP-4`)

*(Exact sum check: `12 + 5 + 1 + 1 + 3 + 7 = 29` Scope-006 formations; plus `2 + 7 + 1 = 10` non-overlapping V3 `WITHHELD` units [noting `dingfu-03` === `P3:formation:tai_loc_giap_ma:1` covers the `11`th], plus `3` DTOs + `1` `EXP-4` cohort = `43` entries in [`phase5c-neon-handoff-and-prereview.v1.json`](./phase5c-neon-handoff-and-prereview.v1.json) `unresolvedCandidateNextGates`.)*

| Target(s) | Scope / Count | Next Gate Owner | Blocking Owner Decisions | Blocking Neon Tasks | Post-Gate Release Step |
| :--- | :---: | :--- | :--- | :--- | :--- |
| `combo_36`, `combo_33`, `combo_06`, `combo_09`, `patterns-21`, `patterns-27`, `dingpin-01`, `dingpin-05`, `dingpin-06`, `dingpin-08`, `dinggui-22`, `combo_45` | `12` | `OWNER_DECISION_THEN_NEON` | `OD-DEL-CARBON-PHASE5A-01` | `NEON-P5C-02` (opt. `NEON-P5C-04` Mệnh sibling on `combo_45`) | Adoption PR A -> Base-Move PR B -> Neon wiring -> `b3-release-policy/3` review |
| `combo_01`, `combo_03`, `combo_19`, `combo_25`, `combo_27` | `5` | `OWNER_DECISION_THEN_NEON` | `OD-DEL-CARBON-PHASE5A-01` + `HOIHOP` / `PREFACE` / `BARE-LOC` / `COMBO19` | `NEON-P5C-02` | Owner substantive rulings -> PR A/B -> Neon wiring -> `b3-release-policy/3` review |
| `dingfu-03` / `P3:formation:tai_loc_giap_ma:1` | `1` *(in both lists)* | `OWNER_DECISION_THEN_NEON` | `OD-DEL-CARBON-PHASE5A-01`, `OD-S6-BARE-LOC-01` | `NEON-P5C-05` (`v3Inputs.js:2686-2702` v2 re-pin) | Owner `BARE-LOC` -> PR A/B -> Neon v2 re-pin -> `b3-release-policy/3` review |
| `dinggui-08` (`CW-62`) | `1` | `OWNER_DECISION_THEN_NEON` | `OD-DEL-CARBON-PHASE5A-01`, `OD-S6-DINGGUI08-01` | `NEON-P5C-03` | Owner `CW-62` Opt A -> Neon `+1` `loc_ton` AST & `CW-62` witness -> `/2` prose -> review |
| `combo_44`, `combo_57`, `combo_58` | `3` | `NEON_AND_OWNER_PARALLEL` | `OD-DEL-CARBON-PHASE5A-01` | `NEON-P5C-02` (`44`), `NEON-P5C-05` (`57,58`) | Neon AST/witness fixes + `57/58` `/2` alignment + PR A/B -> `b3-release-policy/3` review |
| `dinggui-25`, `dingfu-02`, `combo_15`, `dinggui-01`, `combo_05`, `combo_11`, `combo_38` | `7` | `NEON_AND_OWNER_PARALLEL` | `OD-DEL-CARBON-PHASE5A-01`, `OD-S6-MULTI-SCHOOL-CONTESTED-01` (`dingfu-02`, `dinggui-25`, `combo_15`, `combo_05`, `combo_11`, `combo_38`), `OD-S6-PREFACE-BREAKERS-01` (`dinggui-01`, `dingfu-02`) | `NEON-P5C-01` (`25`), `NEON-P5C-03` (`dingfu-02`), `NEON-P5C-04` (`combo_15`, `dinggui-01`), `NEON-P5C-05` (`05,11,38`) | Parallel Neon AST/placeholder fixes + Owner rulings + `combo_15`/`dingfu-02` `/2` -> reviews |
| `P2:cu_mon:tu_tuc:1`, `P2:loc_ton:dien_trach:1` | `2` | `KEEP_CLOSED_SUPERSEDED` | None | None | **Never reopen** (cells already served by `cu_mon:2` & `loc_ton:2/:3/:4`) |
| `P2M3:pha_quan:menh:04a`, `P2M3:pha_quan:menh:05`, `P2M3:pha_quan:menh:07`, `P2M3:pha_quan:menh:12`, `P2M3:pha_quan:menh:14`, `P2:that_sat:quan_loc:1`, `P2:thai_am:quan_loc:1` | `7` | `NEON_ENGINEERING` | None | `NEON-P5C-06` | Neon binds `r2` drafts & `body_palace`/`CO-1` specs -> `b3-release-policy/3` review |
| `P2:liem_trinh:quan_loc:1` | `1` | `OWNER_DECISION_THEN_NEON` | `OD-P2-LIEM-THAM-QUAN-LOC-01` | `NEON-P5C-06` | Owner `Tỵ/Hợi` ruling Opt A -> Neon `r2` exclusions/relation -> `b3-release-policy/3` review |
| `D4-SUMMARY-V1`, `D5-MENH-STRUCT-V1`, `D7-ASSESS-V1` | `3` | `OWNER_DECISION_THEN_NEON` | `OD-D4-D5-D7-PUBLIC-SURFACE-01` | `NEON-P5C-08` | Owner DTO ratification -> PR A/B -> Neon runtime/UI fixes & reviewed D4 templates |
| `EXP-4` (`huu_bat:menh:2/:3`, `ta_phu:no_boc:2`) | `1` cohort | `NEON_ENGINEERING` | None (Scope-004/005 active) | `NEON-P5C-08` | Neon authors additive `EXP-4` protecting frozen `EXP23` -> `b3-release-policy/3` Batch 3 review |

---

## 6. Forensic Audit of `ownerWave5DecisionPackage.test.mjs` on Clean `main` (`NEON-P5C-09`)

Verified directly against clean `origin/main` (`ed133c7df43ff848b26796511cb1325f362fd775`):
- **Execution:** `node --test backend/test/ownerWave5DecisionPackage.test.mjs` reports **`2/3 PASS`, `1/3 FAIL`** (Subtests `1` & `3` pass; Subtest `2` at [`ownerWave5DecisionPackage.test.mjs:145`](../../../../backend/test/ownerWave5DecisionPackage.test.mjs#L145) fails at `line 211` and `line 229`; all other `7` `WAVE5_PACKAGES` and `15` extra artifacts match `origin/main` `100%`).
- **Root Cause:** Release commit `3949fd9bfd20ec2a9e6d3e3f1338dadc7f809aba` (`[Anti1] Phase A1: First Public P3 Formation Release — FD-P3-28 (Phiếm Thủy Đào Hoa)`) legitimately updated `docs/engineering/release-preparation/p3-pilot-fd-p3-28/candidate.authored.json` from its pre-release Wave 5 LF SHA-256 (`cb6ba49c2770894c79aa6344ab437f33a201eca9c0324d83dda09609972ce00d`, at parent commit `c14410b9b75b9e4cbe89e2be8099431ea4049a59`) to its released LF SHA-256 (`2ff8eb32f1455bbd89b8d347138b8dc2a85588886465efea585700d3c5e02b8d`, pinned in `v3Inputs.js:2531`). The frozen historical records [`OWNER_WAVE5_DECISION_PACKAGE.md`](../../../planning/adoption/pending/OWNER_WAVE5_DECISION_PACKAGE.md) and [`OWNER_DECISION_MASTER_INDEX.md`](../../../planning/adoption/pending/OWNER_DECISION_MASTER_INDEX.md) still record `cb6ba49c...`, while the test asserts live disk bytes equal that historical doc string.
- **Exact Neon Handoff (`NEON-P5C-09`):** Without modifying the frozen Wave 5 markdown files or adding skip guards, update [`ownerWave5DecisionPackage.test.mjs`](../../../../backend/test/ownerWave5DecisionPackage.test.mjs#L196-L230) to assert **both**: (1) historical docs preserve pre-release Wave 5 digest `cb6ba49c2770894c79aa6344ab437f33a201eca9c0324d83dda09609972ce00d`, and (2) live `p3-pilot-fd-p3-28/candidate.authored.json` equals released digest `2ff8eb32f1455bbd89b8d347138b8dc2a85588886465efea585700d3c5e02b8d` and matches `v3Inputs.js:2531`.
