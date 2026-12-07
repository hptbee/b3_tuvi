# Phase 3 Independent Primary Domain Analysis (`OD-DEL-CARBON-PHASE3-01` / `PHASE3-SCOPE005`)

- **Role & Model:** Independent Primary Domain Analyst (`PRIMARY_ANALYSIS`, model `gemini-4-carbon-high`) under Owner Phase 3 written delegation `OD-DEL-CARBON-PHASE3-01` / `OWNER-DELEGATION-2026-12-07`
- **Target Artifact Pin:** `docs/planning/adoption/records-2026-12-07/PHASE3-SCOPE005.primary-analysis.md`
- **Verified Read-Only Worktree:** `D:/Project/b3_tuvi/.worktrees/anti1-p3-hub`
- **Live Authority & Release Baseline Observed on Checkout:**
  - `V3_DOMAIN_AUTHORITY_BASE`: `57eee2073cd44fc8c19cfb8aad15f92f2804af3f`
  - `V3_DOMAIN_AUTHORITY_V2_BASE`: `e66d483bd6d244bee657a0181f06be2f9faf6b64` (`AUTHORITY_V2.genesis.json` `a5509d0bb6e794a1ee69f8691966c04a4036936c543c29a3e5c79bbe72427b2e`, extended through `AUTHORITY_V2.scope-001.json` `e3ad08e9...`, `scope-002.json` `b30a45d8...`, `scope-003.json` `e77bdd88...`, `scope-004.json` `ab644e26...`)
  - Canonical release artifact `backend/src/knowledge/v3Release/v3-release.v1.json` (LF SHA-256 `bea0e1c6ec7b08a037bebdd9a247571107296795c9534cf102998c3ab6c403db`): **`1,151 / 1,162` `RELEASED`** across **`1,081`** distinct contextual cells = **`155 / 168`** Major cells (`204 / 214` Major units; `163 / 168` eligible after `OD-CT13-01..05` with `OD-CT13-06` Option A) + **`926 / 926`** reachable Supporting cells (`87` `explicit_rule` / `108` units + `839` `derived_rule` / `839` units = `947 / 948` units; `22` unreachable `thien_thuong`/`thien_su` excluded); **`14/14`** general Major & **`79/79`** general Supporting `RELEASED`; **`11` `WITHHELD`** (`5` `P2M3:pha_quan:menh:{04a,05,07,12,14}`, `4` `P2:{that_sat,liem_trinh,thai_am,tu_vi}:quan_loc:1`, `1` retired `P2:cu_mon:tu_tuc:1` superseded by `:2`, `1` `P2:loc_ton:dien_trach:1`).
- **Precondition Flag (`delegatedDecision.js`):** On the current checkout of `anti1-p3-hub`, `DELEGATION_INSTRUCTIONS` in `backend/src/knowledge/semantics/domainContracts/delegatedDecision.js` registers only `OWNER-DELEGATION-2026-11-09` and `OWNER-DELEGATION-2026-12-06`, and `AUTHORITY_V2.scope-004.json` lists `MDC-P2-HAO/1, MDC-COSTAR/1, MDC-SUPBR-EXT/1, MDC-SPEC-AUX-VAR/1, MDC-D2/1, MDC-D4/1, MDC-D7/1, MDC-LEVELC/1` in `contracts[]` (omitting `MDC-SUPCTX-S4/1` and `MDC-QBR01A/1`). Activation of all Phase 3 rulings strictly requires an additive Owner merge committing `AUTHORITY_V2.scope-005.json`, registering `OD-DEL-CARBON-PHASE3-01` / `OWNER-DELEGATION-2026-12-07`, and matching an independent `INDEPENDENT_ADVERSARIAL_REVIEW` pass (distinct `agentId` matching `/^a[0-9a-f]{16}$/`, matching LF SHA-256 of this document).

---

## 0. Mandatory Fail-Closed Governance Locks

Every recommendation in this analysis operates strictly inside these immutable boundaries:

1. **Zero Automatic Editorial Releases:** Domain rulings only determine predicate/scope eligibility; **every** new or revised unit still requires independent `b3-release-policy/3` (`carbon-high-editorial` `gemini-4-carbon-high` / `hydrogen-high-editorial`, or `escalation` `gemini-4-carbon-medium`) digest-bound approval before transitioning from `WITHHELD` to `RELEASED`.
2. **Non-Delegable External Holds Preserved Untouched:**
   - `GATE-PLATE-NAJ-03`: `expertVerified: false` (zero fabricated human paleographic attestations on NAJ `W1` `子060-0001`).
   - `OD-RIGHTS-WIKISOURCE-02`: `rights: "UNRESOLVED"` across all records; zero legal clearance claimed, zero public rights wording (`V3_PUBLIC_RIGHTS_WORDING`).
   - `GATE-HIST-AUTH-04`: `sourceAuthentication: "UNRESOLVED"` across all records (`OD-REL-04` disclosure preserved).
   - `OD-SRC-TB-01`: Zero new *Tân Biên* text added to repository (`171` barred / `34` locator-only); pre-2026-11-14 committed `span.txt` files stay untouched and attributed.
   - `Docker DEFERRED` & `M0/M1 DEFERRED`: Zero Docker/deployment edits and zero M0/M1 key/CI prerequisites.
3. **Interpretation & Domain Contract Invariants (`OD-INTERP-01/02`, `OD-UX-01`, Domain Contract):** Favourable and unfavourable classical clauses preserved unsoftened; zero numeric scoring (`scoring: "NONE"`); zero polarity netting (`netting: false`, `winner: null`); zero certain medical, mortality, fertility, or dated-event predictions (`datedEventProblems() === 0`); `governs` ≠ `occupies`; `Mệnh` ≠ `Thân`; `borrowedStarsMutateOccupancy: false`; competing schools remain visible and non-merged.

---

## Executive Disposition Matrix (Phase 3 Bounded Decisions)

| # | Decision ID / Scope | Recommended Narrowest Option | Immediate Structural Effect | Public Release Effect |
|---|---|---|---|---|
| **1** | **`D2P-3`** Tier-1 Formation Tie-Break | **Adopt `FD-V07A`, `FD-V12A`, `FD-V55A`**; keep `combo_05/38/48` (impossible) & `combo_11/26/34` (blocked) + `capture_bound` excluded | Elevates `3` definitions out of `CONFLICT_HOLD` in `catalogV2.js` | `0` auto-releases; candidates `P3C-07/12/55-DRAFT-01` still require `D2-UNIT` authoring + `b3-release-policy/3` review |
| **2** | **`MDC-D5/1`** Vô Chính Diệu | **Adopt `D5-1A` (`R_SECTION` 31-star roster) for `D5-S1` `tu_tuc` `主有幾子` ONLY** via bounded secondary-transcription acceptance of `J2:602` (reject `D5-1B` `0/518,400` literal & universal borrowing) | `12,151` clean + `5,090` `Tuần/Triệt` `UNRESOLVED` (`17,241/518,400`); `D5-S1b`/`S2`/`S3` stay `WITHHELD` | `0` auto-releases; `borrowedStarsMutateOccupancy: false`, `oppositeStemBorrowed: false`, 4 schools non-merged |
| **3** | **`MDC-SUPCTX-S4/1`** + Supporting C2 Pre-`J2:553` | **Option A append-only `MDC-SUPCTX-S4/1#SUP-XIANGSHENG` (`寅` branch `3` only)** + **Narrow `ESSAY_BEFORE_J2_553_SCOPE` (`J2:393–509` Mệnh natal binding)** following `P2:dia_kiep:menh:2` precedent | Clears `相生` deadlock at `寅` & pre-`J2:553` section scope for `8` Mệnh stars (`6` Batch N + `2` W15, alongside `dia_kiep`/`dia_khong`) | `0` auto-releases; birth-region, quantity thresholds, `閑宮`, non-`J2` brightness & `Thân` remain fail-closed `UNRESOLVED` |
| **4a** | **Pure-`J2` Major Unlocks** (`OD-CT13-01/02/04`) | **Adopt `OD-CT13-01`** (`huynh_de`/`tu_tuc`/`tat_ach` at `Tý`/`Ngọ` w/ `tu_tuc` night `Tý` & `huynh_de` `Sửu` exclusions), **`OD-CT13-02`** (disjunctive `耗忌` on `phu_the:thai_am`; no `夫同同`), **`OD-CT13-04`** (`P2-SANFANG` + fail-closed `兇殺` on `thien_di:liem_trinh`) | Unlocks **`5`** explicit Major cells (**`155 -> 160/168`**); excludes `OD-CT13-03/05` | `0` auto-releases; requires authoring + `v3Inputs`/`v3Execution` wiring + `b3-release-policy/3` review |
| **4b** | **`MDC-LEVELC-MAJOR/1`** Clean-Room Derived Fallback | **Adopt narrow clean-room `derived_rule`** strictly from released `star-release.v2.json` (`14/14`) + `palaceCatalog.js` + `sectionScopeNotices.js` with `explicit_rule` cell precedence | Covers remaining **`8`** cells (`5` `OD-CT13-06` + `3` `GATE-PLATE-NAJ-03` held) -> **`168/168`** honestly served once reviewed | `0` auto-releases; zero `WS1`/`J1` or `NAJ W1` contact; requires `v3Runtime.js` `isDerivedRecord()` generalization + `b3-release-policy/3` |
| **4c** | **Withheld Major Remediation** (`CO-1 REPORT_BOTH` & `OPENING-BEARING`) | **Adopt `CO-1 REPORT_BOTH` successor channel for `P2:liem_trinh:quan_loc:1`** + **Isolated non-mutating successor channel + narrow `OPENING-BEARING` (`D-8`) for `5` `P2M3:pha_quan:menh`** | Preserves `:1` hard-block & frozen `wave1a/2b` digests (`0` drift on released units); closes missing peer/opening conditions | `0` auto-releases; `P2M3:pha_quan:menh` still retains `H-P2-1` (`body_palace`), `DSP-61`, `R-P1-2`, `D-1/D-3/殺` locks until resolved |
| **5** | **`D4-ENTAILMENT/v1` & `D4-TRACEABLE-SUMMARY/v1`** | **Adopt `D4-ENTAILMENT/v1`** (Bridges A/B/C; `scoring: "NONE"`, `netting: false`, `winner: null`); **keep `D4-TRACEABLE-SUMMARY/v1` structurally separated** as a distinct downstream public-presentation contract | Activates deterministic `L1–L10` / `5` evidenced + `8` partial + `5` abstaining claim-reference index (`WITHHELD`) | `0` auto public prose; any `D4-TRACEABLE-SUMMARY/v1` projection requires `D4-A` + `D4-ENTAILMENT` + `traceStatus==='COMPLETE'` + `D4-R7` gating |
| **6** | **`OD-D3-TUHOA/v1` + Phi Tinh/Lai Nhân + `DV-5`** | **Option A+B (`L-10`+`L-11` `36/40` unanimous natal + `4` general `J2:520–555` essays + natal static `Song Lộc`)** + **`TOPOLOGY_ONLY_NO_SEMANTIC_RULE` `12`-node/`48`-edge Phi Tinh & isolated `Lai Nhân`** + **`DV-5` parallel display** | Unlocks natal consensus Tứ Hóa & static `Song Lộc` eligibility + structural graph/markers (`19/40` Khâm Thiên & non-natal `WITHHELD`; `Đẩu Quân` & `Nguyệt Hạn` `BLOCKED`) | `0` auto-releases; `winner: null`, `datedEventProblems() === 0`; `4` `J2` Hóa essays still need `b3-release-policy/3` review |
| **7** | **`MDC-TINHHE-DERIVED/1`** Clean-Room Tinh Hệ Regime | **Adopt strict two-regime separation: `Regime D-A` (`43/60` explicit `W1`/`J2` axis verses; `SYS_22`/`SYS_49` falsified verses quarantined) vs `Regime D-B` (`controlled_derived_relational_system`)** | Separates verified axis verses from clean-room systemic derivation (`explicitTrungChauPrintVerified: false`; `phu_mau`/`no_boc`/`huynh_de` = `0/60`) | `0` auto-releases; zero Vương/Lục print claims, zero `SB_ZZ` software laundering, `DR-T20`/`TSV-02` preserved open |

---

## 1. Decision 1 — `D2P-3` Narrow Tier-1 Formation Tie-Break (`FD-V07A`, `FD-V12A`, `FD-V55A`)

### Evidence & Options Evaluated
From `docs/engineering/research-wave26/formation-lifecycle-and-pilots/NEXT_COHORTS_ANTI1_HANDOFF.md`, `tier1-d2p3-and-tier2-w1-cohorts.v1.json`, `backend/src/knowledge/semantics/formationsV3/catalogV2.js:70-135`, and `docs/planning/adoption/pending/D2/DECISION_MEMO.md`:

- **Recommended Selection: Narrow Tier-1 `D2P-3` Tie-Break adopting `FD-V07A`, `FD-V12A`, and `FD-V55A` ONLY:**
  1. **`combo_07` (*Cự Nhật Đồng Cung*, `phu-giai/88`, passage `92f5e2400be292d5b760020719797ed802624e53327982e3f30d3d284958b550`):**
     - `FD-V07A` (`8efc1e4d77394a4b83a29221a76565129db1a43a11737274cb1cf4041cbf967f`) vs `FD-V07B` (`f20fa5fc02be537017431193220c9e88a5aed5df90720b5869f8c537e66916a3`). Both share identical condition tree `zone('menh', ['cu_mon', 'thai_duong'])` and condition IDs (`7,200 / 518,400` at `Dần/Thân`; `4,320 / 518,400` `Dần`-only); disagreement is solely a legacy runtime comparison classification (`REVIEW_A` `PARTIAL` vs `REVIEW_B` `MATCH`). Positive witness: `1970-03-15 h=2 g=1` (`Dần`, `MATCH`); Negative: `1970-01-15 h=18 g=1` (`Thìn`, `NO_MATCH`). Candidate: `P3C-07-DRAFT-01` (`P3:formation:cu_nhat_dong_cung:1`).
  2. **`combo_12` (*Tham Vũ Đồng Hành*, `phu-giai/83`, passage `d984566cbce8d7ed26acc141c078fc30557f1dc54b0aaa6ccd938fe1e1192786`):**
     - `FD-V12A` (`3f8bc2004c2dbfc3e42a16afdb3bbd9072e5c7c6269e8cfc54f717732b4c3f8d`) vs `FD-V12B` (`b628f3b45135ec947eeccc83985429c91a16559df86b57b495cd4fd8c15714b0`). `FD-V12B` contains a confirmed conjunctive encoding defect (`and(branch(Sửu, Mùi), branch(Sửu))`, silently dropping `Mùi` and collapsing `7,200` states to `4,320`), whereas `FD-V12A` accurately matches the committed span at both `Sửu` (`1970-01-15 h=0 g=1`) and `Mùi` (`1973-05-15 h=20 g=1`), with Negative `1970-01-15 h=12 g=1` (`Mùi`, `NO_MATCH`). Candidate: `P3C-12-DRAFT-01` (`P3:formation:tham_vu_dong_hanh:1`).
  3. **`combo_55` (*Nhật Lệ Trung Thiên*, `phu-giai/70`, passage `54375e708b99f295a6700aca5548bff97fe8a558e4a0a04626353761e36cc265`):**
     - `FD-V55A` (`3d6aa31077f2a0d57d98af6b4bf862d84609b1511d8b115840f54df2bdeef9f5`) vs `FD-V55B` (`640e22398d16bbb0fca04f378421e76ed4e1e3194d1ea4bd2432f9501c319211`). The span phrase `"nên rất sáng sủa tốt đẹp"` is an explanatory consequence of `Thái Dương` at `Ngọ` (`2,880 / 518,400`), where `starStatus['Thái Dương']['7'] === 'M'` is 100% invariant; `FD-V55B`'s brightness leaf adds zero geometric selectivity while injecting blocked operand `brightness`. Positive witness: `1976-09-15 h=6 g=1` (`Ngọ`); Negative: `1970-01-15 h=14 g=1` (`Ngọ`, `NO_MATCH`). Candidate: `P3C-55-DRAFT-01` (`P3:formation:nhat_le_trung_thien:1`, `MIXED_FAVOURABLE_WITH_CAUTION`).

### Exact Conditions, Invariants & Non-Goals
- **Pre-existing *Tân Biên* Compliance (`OD-SRC-TB-01`):** `docs/knowledge/passages/{cu-nhat-dong-cung,tham-vu-dong-hanh,nhat-le-trung-thien}/span.txt` are pre-2026-11-14 committed files preserved verbatim under `OD-SRC-TB-01` (`0` new *Tân Biên* text added).
- **Candidate Guardrails (`MDC-D2/1#D2-STRUCT/DIGEST/UNIT`):** All 3 candidates must preserve `D2-R6` (non-precedent peers vs P2 units, zero netting), `D2-R7` (function-palace anchors only), `OD-INTERP-01/02` unsoftened outcome disclosure (for `combo_55`, stem outcomes `Canh/Tân/Đinh/Kỷ` *chuyên quyền + phú quý* vs others *giàu sang* stay disclosed as non-gating `OUTCOME` prose rather than hidden or elevated into predicate gates), and pass independent `carbon-high-editorial` review under `b3-release-policy/3`.
- **Additive Authority Hygiene:** Do **not** mutate already-adopted `D2.ai-delegated.v2.json` or `AUTHORITY_V2.scope-004.json`; register the narrow tie-break under a new Phase 3 contract/decision key (`MDC-D2P3/1` or `MDC-D2/2#D2P-3-NARROW`) inside `AUTHORITY_V2.scope-005.json`.
- **Explicit Exclusions:**
  - Impossible groups **`combo_05`** (`FD-V05A/B` `Sửu + Sun Tý + Moon Hợi` = `0/518,400`), **`combo_38`** (`FD-V38A` impossible disjunct = `0/518,400`), **`combo_48`** (`FD-V48A/B` flanking `Ấn` = `0/1,036,800`).
  - Blocked/convention/brightness-gated groups **`combo_11`** (`FD-V11A/B`), **`combo_26`** (`FD-V26A/B` `SP-01` marker-gated), **`combo_34`** (`FD-V34A/B` brightness/`CONV-CHIEU-ZONE`), and all `12` `capture_bound` definitions (`FD-C*`).

### `leftUnresolved`
- `D2P-3` rulings outside `{FD-V07A, FD-V12A, FD-V55A}` (`combo_05, 11, 26, 34, 38, 48`, `dingpin-07`), `D2P-5` (`CONV-HOI-HOP-ZONE`, `FD-06`), `D2P-6`..`D2P-8`, `D2P-11`, Tier-2 `pureGeometrySpecs7` (`RF-P1-W1-patterns-19/20`, `dinggui-04/05/18`, `dingfu-03/05`), and source-backed `Phá Cách`/`Cứu Giải` rules (`combo_01, 10, 15, 22, 41a, 44, 46`).

---

## 2. Decision 2 — `MDC-D5/1` Vô Chính Diệu (`D5-1A` vs `D5-1B`)

### Evidence & Options Evaluated
From `docs/engineering/research-wave26/trung-chau-60-and-vcd-d5/CARBON_HIGH_D5_DECISION_PACKAGE.md`, `docs/planning/D5_VO_CHINH_DIEU_CONTRACT.md`, `backend/src/knowledge/semantics/domainContracts/d5VoChinhDieu.js`, `backend/private/trungChau60/d5SharedPredicateSpec.js`, `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt:601-632`, `w1-wave3-folios-and-provenance-matrix.json:467-479`, and `wave23-ming-quanshu-and-source-expansion.v1.json:200-216`:

1. **`D5-1B` (`R_LITERAL` strict emptiness) Is Mathematically Unreachable (`0 / 518,400`):** Across all `518,400` canonical Sexagenary charts, `bsArray.json` (`12` Bác Sĩ stars) and `tueArray` (`12` Thái Tuế stars) are disjoint 12-branch bijections in `phu_tinh`, guaranteeing `minAuxAnyPalace >= 2` in every palace (`432,576` occupied `NO_MATCH`, `85,824` empty `UNRESOLVED`, `0` `MATCH`). Recommending `D5-1B` produces a strictly dead rule.
2. **Line-by-Line Verification of `R_SECTION` (`31` Stars in `derived-juan2.txt:601-631`):**
   - `derived-juan2.txt:601-631` names **exact `31` stars** (`14` `chinh_tinh` + `17` modifiers `ta_phu, huu_bat, van_xuong, van_khuc, loc_ton, kinh_duong, da_la, hoa_tinh, linh_tinh, dia_khong, dia_kiep, thien_khoi, thien_viet, thien_hinh, dai_hao, tieu_hao, hoa_ky`; line `632` is `鬥君`) and **`0` references to `Tuần` or `Triệt`**.
   - On `518,400` charts, `R_SECTION` yields exactly **`17,241`** empty `tu_tuc` states = **`12,151`** clean non-marker states + **`5,090`** states carrying `Tuần`/`Triệt` markers (`D5_MARKER_READING_OPEN`, fail-closed `UNRESOLVED` until `SP-01` is resolved).
3. **Second-Witness Forensic Audit of `J2:602` (`v2_f0007.jpg` Conflict):**
   - There is **no** committed human-collated second witness for `J2:602` (`如本宮無星曜 / 專看對宮有何星宿主有幾子`).
   - Direct inspection of the two repo transcriptions (`W3-W1-F06` in `w1-wave3-folios-and-provenance-matrix.json:475-479` vs `W23-C01-J4-04` in `wave23-ming-quanshu-and-source-expansion.v1.json:208-216`) proves both read **the exact same single NAJ `W1` plate `stream-b/naj_w1/v2_f0007.jpg`** (`sha256: 2470f87015d183ffdc1a7dbb9db2d9ba2928ea1781eeb68fdc8eedb633a1ee05`), both carry `readingMethod: "AI_ASSISTED_PRELIMINARY_NOT_HUMAN_PALEOGRAPHIC_AUTH"` & `expertVerified: false`, and their preliminary readings **directly conflict** on the operative `J2:602` trigger (`W3-W1-F06` transcribes `如本宮無星曜 / 專看對宮有何星宿主有幾子` and `不見刑尅`; `W23-C01-J4-04` omits `如本宮無星曜` and transcribes `不是刑尅`).
- **Recommendation: Adopt Narrow `D5-1A` (`R_SECTION` `31`-star roster for narrow `D5-S1` `tu_tuc` evidence ONLY) via Explicit Bounded Secondary-Transcription Acceptance of `J2:602`**, explicitly rejecting `D5-1B` (`0/518,400`) and universal VCD borrowing (`D5-C`).

### Exact Conditions, Invariants & Non-Goals
- **Scope:** Strictly `D5-S1` (`tu_tuc`, `J2:602`, `主有幾子` evidence context only), attributing the trigger solely to *Toàn Thư* `J2:602` via secondary-transcription acceptance (without claiming `W1` human second-witness corroboration).
- **Mandatory Locks:** `borrowedStarsMutateOccupancy: false` (`OD-UX-01`: `borrows`/`governs` never mutates `occupies`/`守`); `brightnessAtEmptyBranch: "NOT_EVALUATED"`; Bắc Phái `oppositeStemBorrowed: false` (`借星不借干`); 4-school strict non-merging (`b3_d5_contract`, `nam_phai_quanshu`, `vn_tam_hop`, `trung_chau` `winner: null`, `netting: false`); `5,090` `Tuần`/`Triệt` `tu_tuc` states fail closed to `UNRESOLVED` (`D5_MARKER_READING_OPEN` / `SP-01`); `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `expertVerified: false`; `ROSTER_STATUS` flips from `'CANDIDATE_NEEDS_REVIEW'` to adopted only under `MDC-D5/1#D5-S1`.
- **`D5-S1b`, `D5-S2` (`menh`), `D5-S3` (other 10 palaces) stay strictly `WITHHELD`** (`0` child-count formula transfer from `J2:605-631` onto borrowed opposite majors).

### `leftUnresolved`
- `D5-S1b` (occupying `J2:605-631` prose applied to borrowed stars), `D5-S2` (`menh` `W1` internal conflicts `F:19` / `I:15` / `H:29`), `D5-S3`, `5,090` `Tuần`/`Triệt` marker states (`D5_MARKER_READING_OPEN` / `SP-01`), `GATE-PLATE-NAJ-03` human collation of `v2_f0007.jpg` (`W3-W1-F06` vs `W23-C01-J4-04`), and `FD-02` P3 prose (`D4-R7`).

---

## 3. Decision 3 — `MDC-SUPCTX-S4/1` (`寅`-Only `相生`) + Phase C2 Narrow Extensions (`ESSAY_BEFORE_J2_553_SCOPE`)

### 3A. `MDC-SUPCTX-S4/1` (`相生` at `寅` Branch `3` Only)
From `docs/planning/adoption/pending/MDC-SUPCTX-S4/supctx-s4-deadlock-resolution.spec.v1.json` (live LF SHA-256 `0ceb52f5a68f5522b624753b76a5a69365d9d63fc692c368dc06542ddc9a3493`) and `ULTIMATE-SUPPORTING.primary-analysis.md` §3.2:
- **Deadlock Resolved:** `AUTHORITY_V2.scope-002.json` (`b30a45d8...`) freezes `MDC-SUPCTX/1` strictly to `[SUP-ZONE, SUP-EX1, SUP-DUAL-COHOST, SUP-SOLO-EXACT, SUP-SAME-LOC]`, omitting `SUP-XIANGSHENG` despite `contracts.js`, `supCtx.js`, and `v3Inputs.js:1928-1943` expecting it.
- **Recommendation: Option A — Append-Only `MDC-SUPCTX-S4/1#SUP-XIANGSHENG` (`寅` branch `3` only).**
  - Preserves immutable `AUTHORITY_V2.scope-002.json` byte-for-byte (`parseV2ScopeExtension()` append-only invariant intact); rejects Option B (`scope-002` overwrite).
  - Unblocks the `相生` leaf specifically at `寅` (branch `3`, `J2:571`/`574`/`593`/`594`). Synchronizes all 4 registries (`contracts.js`, `supCtx.js`, `domainContractBatch.js`, `cluster94Contracts.js`) and `v3Inputs.js` `P2_REACHABLE_DECISION_KEYS`.
  - **Fail-Closed Sibling Integrity:** Dependent units `P2:linh_tinh:huynh_de:1` (`BRIGHTNESS_NO_J2_TABLE` / `OD-SUPBR-EXT-01`), `P2:loc_ton:phu_the:1` (`TRIET_LO_KHONG_VONG` `J2:594`), `P2:van_khuc:phu_the:1` (`HAO_KY_IDENTITY`/`COSTAR_RELATION_SCOPE` `J2:593`), and `P2:loc_ton:huynh_de:1` (non-`寅` `相生` / `HAO_KY_IDENTITY` `J2:571`) keep their secondary gates deterministically `UNRESOLVED`.

### 3B. Phase C2 Narrow Extensions (`ESSAY_BEFORE_J2_553_SCOPE` for `8` Mệnh Supporting Stars)
From `BATCH_N_MENH_6_DOSSIER.md`, `WAVE5_BLOCKER_RESOLUTION_REPORT.md`, `source-ready-30-disposition.json:45-69`, `verb-hao-18-clause-decomposition.v1.json:317-338`, `wave6SemanticPredicates.js:328-408`, and released precedent `P2:dia_kiep:menh:2` (`v3u-UDI6ZGlhX2tpZXA6bWVuaDoy`, digest `82d4a3f07891057ce6cc92929a03b445cc6fb85bbd37458d0f1e4a0e8192a166`, approved `2026-11-17`, `J2:500` `女命只可為偏房妓婢而已`):
- **Target Cohort (`8` Mệnh Supporting Stars blocked behind `ESSAY_BEFORE_J2_553_SCOPE`):**
  1–6 in Batch N (`batch-n-pre553-menh-ext-6`): `P2:van_xuong:menh:1` (`J2:393-395`), `P2:ta_phu:menh:1` (`J2:418-420`), `P2:huu_bat:menh:1` (`J2:429-431`), `P2:kinh_duong:menh:1` (`J2:456-459`), `P2:hoa_tinh:menh:1` (`J2:478-480`), `P2:linh_tinh:menh:1` (`J2:484-485`); plus 7–8 in Wave 15 (`wave15-prepared-cohorts.json`): `P2:van_khuc:menh:1` (`J2:408-410`), `P2:loc_ton:menh:1` (`J2:437-439`). *(With companion pre-`553` `Mệnh` cohorts `P2:dia_kiep:menh:1` `J2:499/502` alongside released female sibling `P2:dia_kiep:menh:2`, and `P2:dia_khong:menh:1` `J2:506-509`, subject to the exact same narrow gate.)*
- **Recommendation: Adopt Bounded `ESSAY_BEFORE_J2_553_SCOPE` Narrow Decision (`MDC-SUPCTX-PRE553/1` or `MDC-SUPCTX-S4/2#PRE553-MENH`)** permitting verified pre-`J2:553` star-essay / `入男命吉兇訣` / `入女命吉兇訣` clauses to bind strictly to **natal `Mệnh` function palace** (`star_present('menh', host)` + explicit `native_sex` where headed `入男命`/`入女命` + `selfExclusionDisclosure` per `SUP-JI`/`SUP-SISHA`), **ONLY when free of unresolved secondary operands**.
- **Critical Fail-Closed Guardrails:**
  - Unblocking `ESSAY_BEFORE_J2_553_SCOPE` removes **only** the palace-section boundary gate (`J2 < 553`); it does **not** override secondary unresolved tokens already audited on those candidates. Specifically:
    - **Birth-region (`東南西北`)** stays strictly `UNRESOLVED`.
    - **Quantity thresholds (`多者`, `諸`, `少`)** stay strictly `UNRESOLVED`.
    - **Non-`J2` brightness (`FORBIDDEN_BRIGHTNESS_5`: `van_xuong`, `ta_phu`, `huu_bat`, `hoa_tinh`, `linh_tinh`) & unmapped `閑宮` (`J2:459` on `kinh_duong`)** stay strictly `UNRESOLVED` (`OD-SUPBR-EXT-01` / `supbr-j2-wave3` preserved; zero fabricated tables).
    - **`身命` (`J2:459` `身命同劫殺`)** stays held (`OD-SUP-THAN-01#Q1b`), `VH-1/2/3` (`逢`, `會`, `耗忌`, `三方照/沖`) and `限沖` (`J2:395`) stay `UNRESOLVED` until dedicated decomposition or separate clean solo-clause successor packets (`batch-n` pattern) isolate convention-clean clauses without losing co-occurring adverse disclosures (`OD-INTERP-02`).
    - **`P2:dia_kiep:menh:1` (`J2:499/502`)** must preserve exact non-overlap with released **`P2:dia_kiep:menh:2`** (`J2:500`, `82d4a3f07891...`), and `OD-SRC-TB-01` barred cells remain excluded.

### `leftUnresolved`
- Non-`寅` `相生` (`J2:571` `loc_ton:huynh_de:1`), `OD-SUP-THAN-01` (`Q1a/Q1b/Q2`), `OD-SUP-VERB-HAO-01` (`VH-1/2/3`), birth-region (`東南西北`), quantity thresholds, non-`J2` brightness tables (`OD-SUPBR-EXT-01`) and `閑宮` (`J2:459`), `J2:395` `限沖`.

---

## 4. Major-Star Completion (`OD-CT13-01/02/04`, `MDC-LEVELC-MAJOR/1`, `CO-1 REPORT_BOTH`, `OPENING-BEARING`)

From `OWNER_CHINHTINH_FINAL_13_DECISION_PACKAGE.md`, `ULTIMATE-SUPPORTING.adversarial-review.md:317-338`, `OD-FINAL-CAMPAIGN-CLOSURE-01.decision.md`, `anti1-codex-major-completion/README.md`, `quan-loc-batch1-cohort/README.md`, `chinhtinh-withheld-remediation-wave5/README.md`, `v3-m3-menh-pp1-successors/README.md`, `OD-THAT-SAT-19-ISOLATED-01.decision.md`, `v3Runtime.js:24-150`, and `star-release.v2.json`:

### 4a. Narrow Pure-`J2` `OD-CT13-01`, `OD-CT13-02`, `OD-CT13-04` (`5` Cells: `155 -> 160/168`)

1. **Recommend Adopting `OD-CT13-01` (`P2-BR-DN` Extension — `3` Cells: `huynh_de:thai_duong`, `tu_tuc:thai_duong`, `tat_ach:thai_duong`):**
   - Extend `MDC-P2BR/1#P2-BR-DN` (`Tý`/`Ngọ` day/night brightness ONLY) to `thai_duong` in `huynh_de` (`J2:556`), `tu_tuc` (`J2:608`), and `tat_ach` (`J2:667`/`673`).
   - **Mandatory Bounds:**
     - **Non-`Tý`/`Ngọ` birth hours stay strictly `UNRESOLVED`.**
     - **`tu_tuc:thai_duong` (`J2:608`):** MUST exclude night-hour `Tý` (holding/conflicting against `J2:604` `夜生最怕太陽照，此星若在兒女宮，方恐無兒`, keeping cumulative `J2:604` notice integrity enforced).
     - **`huynh_de:thai_duong` (`J2:556`):** Preserve explicit `Sửu` exclusion per source conditions.
     - **`tat_ach:thai_duong` (`J2:667`/`673`):** Keep any `D-3`/co-host interaction touching disputed stems `UNRESOLVED` unless unanimous under `L-10`, and isolate `GATE-PLATE-NAJ-03` punctuation variants.
2. **Recommend Adopting `OD-CT13-02` (Disjunctive `耗忌` Decomposition on `phu_the:thai_am` — `1` Cell):**
   - On `J2:585` (`加羊陀火鈴空劫耗忌，不克主生離...`), resolve `耗忌` disjunctively into `{dai_hao, tieu_hao}` ∪ `hoa_ky` (restricted strictly to unanimous `L-10` stems; disputed `Canh Kỵ` / non-unanimous stems fail closed `UNRESOLVED` for the `hoa_ky` disjunct when co-present).
   - **Strict Negative Guard:** Encode **zero** positive claim from the corrupt/ambiguous `夫同同內助` token (`J2:585` vs `v2_f0006` `天同〻`), leaving the co-host reading `WITHHELD` / `UNRESOLVED` pending human collation (`GATE-PLATE-NAJ-03`).
3. **Recommend Adopting `OD-CT13-04` (`P2-SANFANG` + Asymmetric Fail-Closed `兇殺` Exclusion on `thien_di:liem_trinh` — `1` Cell):**
   - On `J2:693` (`加羊陀並三方有兇殺死於外道`), adopt structural trine operand `P2-SANFANG` (`tam_phuong_tu_chinh`: `{host, opposite, trine_left, trine_right}`) paired with **asymmetric fail-closed `兇殺` exclusion** matching named explicit malefics (`{thien_hinh, kinh_duong, da_la, hoa_tinh, linh_tinh, dia_khong, dia_kiep, kiep_sat}`) while holding/abstaining (`UNRESOLVED`) rather than relaxing into false `APPLIES` on ambiguous/unlisted malefic combinations.
   - **Strict Policy Lock (`OD-INTERP-01/02` + Rule G):** Preserve the harsh classical hazard phrasing without softening while enforcing non-certainty historical framing (zero certain death/mortality prediction). Keep `W1` / `J3` `Phá Quân`/`Thất Sát` variant lines separated.
4. **Explicit Exclusions from `4a`:** Keep `OD-CT13-03` (`thien_phu:phu_the` `J2:584` non-`寅` `相生` / `W1 R09-R10`) and `OD-CT13-05` (`quan_loc:thien_dong` `J2:743`/`752`/`v2_f0019` `CSI-D-055`, `thien_di:thien_phu` `J2:694`/`v2_f0015`, `phu_the:thien_phu`) **strictly out of `4a`** pending `GATE-PLATE-NAJ-03` human plate checks.
   - **Yield:** `155 -> 160 / 168` domain-eligible explicit Major cells after authoring, `v3Inputs`/`v3Execution` registration, and independent `b3-release-policy/3` reviews (`0` auto-releases).

### 4b. Clean-Room `MDC-LEVELC-MAJOR/1` (`8` Remaining Cells -> `168/168` Honestly Served)
- **Recommendation: Adopt Clean-Room `MDC-LEVELC-MAJOR/1`** (`regime: "derived_rule"`, `explicitRulePresent: false`) covering exclusively the **`8`** cells without released explicit Major P2 units after 4a:
  - **`5` `OD-CT13-06` absent-own-entry cells:** `tai_bach:that_sat`, `phuc_duc:thien_luong`, `dien_trach:that_sat`, `tat_ach:tham_lang`, `tat_ach:thien_luong`.
  - **`3` `GATE-PLATE-NAJ-03`-held explicit cells:** `quan_loc:thien_dong`, `thien_di:thien_phu`, `phu_the:thien_phu` (temporary clean-room derived fallback *only* while their explicit `J2` candidates remain blocked on human plate sign-off).
- **Clean-Room Derivation Boundary (Mandatory):**
  - Derived **strictly** from already-released **`backend/src/knowledge/stars/star-release.v2.json`** (`14/14` general major stars released), **`backend/src/engine/palaceCatalog.js`** (12 function-palace definitions), and **`backend/src/knowledge/v3Release/sectionScopeNotices.js`**.
  - **ZERO contact** with unverified `WS1` / `J1` leads (`刑囚`, `暗殺`, `交並`, Vol. 1 Q&A) or unverified `NAJ W1` plates (`v2_f0015`, `v2_f0019`, `W1 R09-R10`). Never synthesize double-host (`cohost`) interactions, never extrapolate reciprocal entries from another star as target-star rules (`star != reciprocal_host`), and never borrow via VCD.
- **Runtime & UI Contract Invariants (`v3Runtime.js` Technical Finding):**
  - Live `backend/src/knowledge/v3Release/v3Runtime.js:35,132,145` currently hardcodes `DERIVED_DECISION_KEY = 'MDC-LEVELC/1#OD-SUP-DERIVED-01'`. Implementation PRs for Phase 3 **must** generalize `isDerivedRecord(r)` across `v3Runtime.js`, `v3Content.js` (`PRIVATE_PUBLIC_TEXT` allowlist if `MDC-LEVELC-MAJOR/1` appears in disclosures, or neutral non-tokenized disclosure), `v3Policy.js`, and `v3Inputs.js` to recognize both `MDC-LEVELC/1#OD-SUP-DERIVED-01` and `MDC-LEVELC-MAJOR/1#...` so that:
    1. **`explicit_rule` cell precedence** (`rawMatches.some(r => !isDerivedRecord(r))`) strictly suppresses `derived_rule` records whenever any `explicit_rule` unit applies (or supersedes it once `OD-CT13-03/05` clear `GATE-PLATE-NAJ-03`);
    2. Public DTO cleanly emits typed metadata (`regime: "derived_rule"`, `explicitRulePresent: false`) + dedicated UI badge/notice distinguishing controlled star+palace derivation from an explicit classical cell rule;
    3. Every derived Major unit undergoes independent `b3-release-policy/3` (`carbon-high-editorial`) review (`0` auto-releases) -> advances honest served coverage to **`168 / 168` (`100%`)** when released.

### 4c. `CO-1 REPORT_BOTH` (`P2:liem_trinh:quan_loc:1`) & `OPENING-BEARING` (`5` `P2M3:pha_quan:menh` Units)
1. **`CO-1 REPORT_BOTH` on `P2:liem_trinh:quan_loc:1` (`v3u-UDI6bGllbV90cmluaDpxdWFuX2xvYzox`, blocked digest `4442dcc34a0e71119f8edfe8dd76ab85097bc7a61a1f3f2d609069b23a31cb5d`):**
   - **Recommendation:** Keep frozen Batch-1 `P2:liem_trinh:quan_loc:1` permanently blocked inside `QUAN_LOC_BATCH1_BLOCKED_UNIT_IDS` (`v3Execution.js` fail-closed invariant unchanged), and authorize a narrow **`CO-1 REPORT_BOTH`** ruling (`CONTESTED` / side-by-side non-netting display of `J2:744` `貪狼同鬧中權貴` and reciprocal *Tham Lang* `J2:747` `陷宮貪汙之官，加羊陀空劫平常`) for a same-ID **`r2` successor** cohort (`quan_loc:liem_trinh` is already released via `P2:liem_trinh:quan_loc:2` `6af9af257e97...` paired atomically with `P2:that_sat:quan_loc:2` `6349d6858c27...`). Preserve atomic `:2` pair invariance (`0` digest drift on released `:2` pair), disclose `D-1` unresolved status on the `J2:747` `陷宮` limb cleanly without `D-1` inference or netting, and require fresh `carbon-high-editorial` review. *(Keep `P2:that_sat:quan_loc:1`, `P2:thai_am:quan_loc:1`, `P2:tu_vi:quan_loc:1` strictly blocked on their unresolved `D-3` / `D-1` / `CSI-D-052/053` / `耗` gates.)*
2. **`OPENING-BEARING` on `5` `P2M3:pha_quan:menh` Units (`04a, 05, 07, 12, 14`):**
   - **Recommendation:** Adopt **`OPENING-BEARING` (`D-8` / `SCOPE-1` narrow non-netting bearing ruling: `DIRECTIONAL`/`ADD` with explicit side-by-side peer/arm disclosure)** deployed exclusively via an **isolated non-mutating successor channel** strictly patterned on **`OD-THAT-SAT-19-ISOLATED-01`** (`backend/src/knowledge/semantics/interpretationV3/wave2ThatSat19IsolatedSuccessor.js`).
   - **Mandatory Invariants:**
     - **Zero mutation** of frozen `wave1a-units.json`, `wave2b-units.json`, `wave2-relation-successors.v1.json`, `wave2-unit-successors.v1.json`, or `wave2-registry-pins.v1.json` — guaranteeing **`0` digest drift** across all `204` released Major units (especially `P2M3:pha_quan:menh:10a`, `:20`, `:03`, `:24a` and `M3:menh:liem_trinh:09` `18991308...`).
     - Close the `OPENING-BEARING` `D-8` defect (`J2:378` `:21a` male, `J2:382` `:24a` female, `J2:367` `:03`) cleanly without breaking one-directional isolation against immutable released `:24a` and `:03` records.
     - **Honest Non-Leakage on Secondary Blockers (`0` premature `APPLIES`):** Per `v3-m3-menh-pp1-successors/README.md`, `OPENING-BEARING` alone unlocks eligibility only of the opening question; `04a, 05, 07` STILL retain `H-P2-1` (`than_cu_palace` / `body_palace` for `J2:379` `:22`), `04a` retains `DSP-64`, `04a/05/07/12/14` retain `R-P1-2` (`DSP-61` Văn Khúc conflict & `J2:381` `:23` contest) and `D-1`/`D-3`/`殺` arms. Therefore all `5` successors must fail closed `UNRESOLVED` / `CONTESTED` wherever those secondary gates bite (`0` false `APPLIES` leaks on swept charts) and pass fresh Round-2 `carbon-high-editorial` review before any unit publishes.

### `leftUnresolved`
- `OD-CT13-03`, `OD-CT13-05`, `OD-CT13-06` (`WS1`/`J1` unverified leads), `GATE-PLATE-NAJ-03` (`v2_f0006` `夫同同`, `v2_f0015`, `v2_f0019`, `W1 R09-R10`), `H-P2-1` `body_palace` integration (`J2:379` on `pha_quan:04a/05/07`), `DSP-61`/`64`, `R-P1-2`, `P2:{that_sat,thai_am,tu_vi}:quan_loc:1`, `P2:thai_duong:quan_loc:1` (`CSI-D-056` + `J2:740`), and editorial release of `M3:menh:that_sat:19`.

---

## 5. Decision 5 — `D4-ENTAILMENT/v1` & Narrow Public Synthesis Summary Boundary (`D4-TRACEABLE-SUMMARY/v1`)

From `docs/engineering/research-wave26/controlled-synthesis-and-handoffs/CARBON_HIGH_D4_ENTAILMENT_PROPOSAL.md`, `docs/planning/adoption/pending/D4/DECISION_MEMO.md`, `backend/src/interpretation/releasedSynthesis.js:1-100,495-594`, `releasedSynthesisSections.js:1-100,950-1050`, `docs/engineering/M6_RELEASED_SYNTHESIS.md`, `backend/src/knowledge/v3Release/v3ChartReadings.js`, and `backend/private/integrationHub/multiLevelSynthesisV26.js:2200-2291`:

### 5A. Recommend Adopting `D4-ENTAILMENT/v1` (Controlled Structural / Claim-Reference Bridge)
- **What Is Adopted:** Bridges **A, B, and C** connecting Layer-4 synthesis (`releasedSynthesis.js` / `multiLevelSynthesisV26.js`) to verified structural evidence across all `18` candidate axis rules: **`5/18`** evidenced (`R-AX01-03`, `R-AX02-03`, `R-AX04-02`, `R-AX05-01`, `R-AX06-02`), **`8/18`** partial (using `makeClaim` to cleanly partition `COMPUTED` facts from still-open holds), and **`5/18`** abstaining fail-closed (`R-AX03-02`, `R-AX03-03`, `R-AX06-01`, `R-AX07-02`, `R-AX07-03`).
- **Strict Non-Negotiable Locks:** `method: "NONE"`, `scoring: "NONE"`, `netting: false`, `winner: null`, `eligibleForText: false`, `publication: "WITHHELD"`; every claim carries deterministic `claimId`, `unitId`/`definitionId`, `contentDigest`/`servedUnder`, and explicit unknown propagation (`gaps`, `unresolvedDisclosed`, `fourLayerIsolation`).

### 5B. Evaluation of `D4-TRACEABLE-SUMMARY/v1` — Keep Structurally Separated!
- **Decision:** **Do NOT bundle `D4-TRACEABLE-SUMMARY/v1` inside `D4-ENTAILMENT/v1`.** Author and govern **`D4-TRACEABLE-SUMMARY/v1`** strictly as a **separate, downstream public-presentation contract** dependent on prior adoption of `MDC-D4/1#D4-A` AND `D4-ENTAILMENT/v1`.
- **Structural Justification (4 Binding Reasons Observed in Repo):**
  1. **`D4-R7` Compliance Boundary:** `D4/DECISION_MEMO.md` & `M6_RELEASED_SYNTHESIS.md:174` explicitly mandate that *"A public synthesis section needs a versioned public contract, the D-4 adoption, an entailment successor contract and per-claim digest-bound review (D4-R7)."* Mixing public projection rules directly into `D4-ENTAILMENT/v1` collapses structural indexing into public narrative authority (`eligibleForText: false` -> `true` bypass risk).
  2. **Zero-LLM / Zero-Synthesis-Prose Guarantee:** `releasedSynthesis.js:11-12` establishes the strict rule that Layer-4 writes **no prose** (aside from fixed `GAP_TEXT_VI` and audited Vietnamese structural headings in `SECTION_LABELS_VI`/`GROUP_LABELS_VI`). Any `D4-TRACEABLE-SUMMARY/v1` layer MUST remain either (a) a pure deterministic structural aggregator rendering **only** fixed vetted headings + verbatim quotes/attributions from *already-released* V3 units (`unitId`, `contentDigest`) and *active released* P3 formations (`definitionId`) with `countervailingGroup` (`bothSidesKept: true`, `winner: null`, `netting: false`, `contradiction: false`), or (b) digest-bound summary units each independently approved under `b3-release-policy/3`. Never aggregate `sourcePolarity`, never compute scores, and never synthesize future predictions.
  3. **Trace Completeness Fail-Closed Gate:** `M6_RELEASED_SYNTHESIS.md:34-40` proves `interpretIdentified` can return `RESPONSE_BUDGET_EXCEEDED` (64 KiB cap) or `EVALUATION_FAILED` or `SERVED_TRACE_DISCARDED`. Any `D4-TRACEABLE-SUMMARY/v1` consumer MUST enforce `traceStatus === 'COMPLETE'` and refuse public summary projection (`fallback -> withheld / incomplete_trace`, zero silent partial summaries).
  4. **Public API Isolation (`v3ChartReadings.js`):** Today `v3ChartReadings.js:8-10` locks `formations: withheld()` and `synthesis: withheld()`, enforces a strict 256 KiB JSON cap, and requires cold runtime readiness (~24s cold cold-load note in `M6_RELEASED_SYNTHESIS.md:166`). Separating `D4-TRACEABLE-SUMMARY/v1` isolates `D4-ENTAILMENT/v1` activation in backend contracts from public HTTP schema `b3.v3-public-chart-readings/2+` changes and `256 KiB` budget verification.

### `leftUnresolved`
- Public synthesis narrative prose (`D4-R7`), `D4-C` cross-section synthesis weighting/precedence, `5/18` abstaining entailment axes & partial holds on `8/18` axes (`R-AX03-02`, `R-AX03-03`, `R-AX06-01`, `R-AX07-02`, `R-AX07-03`), `D4-B` non-precedence presentation, and `b3-release-policy/3` per-claim review for any newly authored `D4-TRACEABLE-SUMMARY/v1` text claims.

---

## 6. Decision 6 — `OD-D3-TUHOA/v1` Narrow Natal Consensus + Topology-Only Phi Tinh & Isolated Lai Nhân + `DV-5` Parallel Display

From `docs/planning/OD_D3_TUHOA_DECISION.md`, `M3_DECISION_CONTRACT_D3.md`, `OD_D7_TEMPORAL_PROFILE_DECISION.md`, `D7/DECISION_MEMO.md`, `CARBON_HIGH_D7_TEMPORAL_ADOPTION_PACKAGE.md`, `backend/private/phiTinh/{crossSchoolTuHoaMatrixExt.js,tuHoaSemanticCatalog.js,phiTinhVisualGraphAndPatterns.js,songLocAndSongKyContracts.js,laiNhanThreeSchoolComparator.js}`, `wave26-tuhoa-phitinh-lainhan.v1.json`, `derived-juan2.txt:520-555`, and `temporalEvaluation.js`:

### 6A. `OD-D3-TUHOA/v1` Option A+B (`L-10` + `L-11` Natal Consensus + General `J2:520–555` + Static `Song Lộc`)
- **Recommendation: Adopt Option A+B strictly for `layer === 'NATAL'` (`MDC-D3/1#L-10` & `L-11`), leaving `RUNTIME_ENGINE` / `tuHoaMap.json` casting untouched:**
  1. **`36 / 40` Unanimous Natal Slots (`b3UnanimousSlots` across B3's `5` pinned D-3 profiles):** Determinate natal consensus on all `6` completely unanimous stems (`Giáp, Ất, Bính, Đinh, Mậu, Kỷ`) plus the `12` unanimous slots of `{Canh(Lộc,Quyền), Tân(Lộc,Khoa,Kỵ), Nhâm(Lộc,Quyền,Kỵ), Quý(Lộc,Quyền,Khoa,Kỵ)}` = `36/40`. Strictly hold the **`4` B3 D-3 disputed slots** (`Canh:hoa_khoa`, `Canh:hoa_ky`, `Tân:hoa_quyen`, `Nhâm:hoa_khoa`) fail-closed `UNRESOLVED` (`TU_HOA_SCHOOL_TABLE_VARIANT`), and additionally surface the **`2` extended cross-school Trung Châu splits** (`Mậu:hoa_khoa` `huu_bat` vs VDC `thai_duong`; `Quý:hoa_khoa` `thai_am` vs LBT `thai_duong` -> `34/40` across all `9` complete profiles). Reject **`9/9`** unattested folk swaps fail-closed (`UNATTESTED_IN_PINNED_WITNESSES`).
  2. **Carrier Catalog (`33 / 43` B3+Khâm-Thiên-Consensus Carriers across `18` Stars):** In `TU_HOA_CARRIER_SEMANTIC_CATALOG` (`14` major + `4` supporting, `43` `(carrierStarId, hoaType)` active entries; `that_sat` permanently locked at `0` Hoa slots across all `10` profiles):
     - **`33 / 43`** entries carry **zero** B3/Khâm-Thiên-disputed stem conflicts across their originating stems (`32/43` strictly `UNANIMOUS_9_COMPLETE` across all `9` complete profiles + `huu_bat:hoa_khoa` [`Mậu`] unanimous across all `5` B3 profiles & Khâm Thiên partial, split only by VDC).
     - **`8 / 43`** entries touch at least one B3 `DISPUTED_D3` slot (`thai_duong:quyen`, `thien_dong:{khoa,ky}`, `thien_phu:khoa`, `thai_am:khoa`, `thien_tuong:ky`, `thien_luong:quyen`, `ta_phu:khoa`) and **`2 / 43`** touch extended-only splits (`thai_duong:khoa` absent in B3, `thai_am:ky` `Ất` unanimous / `Canh` `VN-TL`+`LBT` split). Under `L-10`/`L-11`, only unanimous `(stem, slot)` pairs (such as `Ất` on `thien_luong:hoa_quyen` & `thai_am:hoa_ky`, or `Quý` on `thai_am:hoa_khoa`) qualify as determinate natal consensus; every disputed `(stem, slot)` and all `disputedOnlyCarriers` (`thien_phu:hoa_khoa` at `Nhâm/Canh`, `thien_tuong:hoa_ky` at `Canh`, `ta_phu:hoa_khoa` at `Nhâm`) fail closed `UNRESOLVED`.
  3. **`4` General Hóa Essays (`derived-juan2.txt:520–555`):** Authorize Option B eligibility for standalone general star reference/essay units (`化祿` `J2:520–526`, `化權` `J2:527–534`, `化科` `J2:535–544`, `化忌` `J2:545–552`), subject to `b3-release-policy/3` editorial verification (`0` auto-releases).
  4. **Natal Static `Song Lộc` (`songLocAndSongKyContracts.js`):** Authorize structural & contextual candidate eligibility ONLY for unanimous natal static `Song Lộc` (`natal Hóa Lộc` on a unanimous `L-10` stem + `natal Lộc Tồn`: `SONG_LOC_TRUNG_PHUNG` same palace, `MINH_LOC_AM_LOC` Nhị Hợp, `LOC_PHUNG_XUNG_PHA` non-netting opposite axis), strictly `natalOnly: true`, `netting: false`, `winner: null`, leaving `Song Kỵ` multi-plate/`TRUNG_DIEP_*` & disputed-stem `Song Lộc` (`Canh`/`Tân`/`Nhâm` as applicable) gated.

### 6B. Topology-Only `12`-Node/`48`-Edge Phi Tinh & School-Isolated `Lai Nhân Cung`
- **Recommendation:** Admit strictly under **`TOPOLOGY_ONLY_NO_SEMANTIC_RULE`** (structural visual/locator overlay only, zero prose or fortune inference):
  - **`phiTinhVisualGraphAndPatterns.js`:** `12` branch nodes (`1..12` in chart palace order) and `48` directed branch×Hoa edges (`phi_edge:<profile>:b<1..12>:<hoa_slot>`), carrying per-edge `witnessLocators[]` and failing closed on disputed stems under strict consensus mode; `semanticRuleBinding === 'TOPOLOGY_ONLY_NO_SEMANTIC_RULE'`.
  - **`laiNhanThreeSchoolComparator.js`:** `Lai Nhân Cung` (`LAI_NHAN_BRANCH_BY_STEM = [11, 10, 9, 8, 7, 6, 5, 4, 3, 12]`, restricted strictly to `3..12` `Dần..Hợi` across `120` verified states eliminating naive `Tân [2,4]` & `Nhâm [1,3]` collisions) tagged `CORE_MANDATORY_PRIVATE_INERT` exclusively inside `bac_phai_kham_thien`, while pinned as **`ABSENT_NOT_USED`** in `nam_phai_toan_thu` and **`ABSENT_REPLACED_BY_THREE_PLATE`** in `trung_chau_three_plate`.
- **Strictly `WITHHELD` Boundary:** All **`19 / 40`** `UNRESOLVED_OR_GATED` slots in `bac-phai-kham-thien-attested-partial` (`CLASS_D_CORPUS_UNINGESTED`), all non-natal Tứ Hóa prose (`ANNUAL_TU_HOA` `TH-1`, `DAI_VAN_TU_HOA_MODERN_IZTRO` `TH-2`), and all semantic claims for `Lộc Chuyển Kỵ`, `Pháp Tượng`, `Xuyến Liên`, `Tự Hóa` (`Hướng Tâm`/`Ly Tâm`), and `Lai Nhân Cung` remain **`WITHHELD`**.

### 6C. `DV-5` Parallel Named Candidates (`DV-1` vs `DV-4`, Zero Winner)
- **Recommendation:** Maintain **`DV-5_PARALLEL_NAMED_CANDIDATES`** across `Đại Vận` (`DV-1` `DAI_VAN_CLASSICAL_QUANSHU` adjacent start + `startAge = Cục` vs `DV-4` `DAI_VAN_MODERN_IZTRO` Mệnh start, which diverge by 1 palace / 10 years on every chart): **`winner: null`**, `PROFILE_DISAGREEMENT` explicitly disclosed, `expertVerified: false` (`HW-06`, `HW3-C-01`, `HW3-C-03`, `HW3-C-06`, `HW3-B-03` W1 `卷之六` vs `卷之三` `長生` contradiction unresolved).
- **Hard Temporal Holds Enforced:**
  - Keep **`11` `CAT3E` `Đẩu Quân`** (`12/144` match vs **`132/144`** diverge) and **`NGUYET_HAN`** strictly `BLOCKED` (`UNRESOLVED`).
  - Keep `LUU_NIEN_GENERIC_PALACE`, `LN-2` (`T1` conflation), `LN-3`, `LN-4`, `LEAP_MONTH_FORTUNE`, `E-4b` (`YEAR_BOUNDARY_TET` vs `LAP_XUAN`), and `P7-T01`/`P7-T05` period prose strictly `BLOCKED`/`WITHHELD` (`MDC-D7/1#D7-LN1` if/when wired in consumers remains calculation pointer `LUU_THAI_TUE` only, zero function rotation).
  - Unconditional runtime invariant **`datedEventProblems() === 0`** (`temporalEvaluation.js:420,438-449`, rejecting any dated/certain event text or `sẽ`/`chắc chắn`).

### `leftUnresolved`
- `Canh` (`GYWTX` vs `GYWYT` vs `GYWFT` vs `GYWTY`), `Tân` (`Thái Dương` vs `T1 Thiên Lương`), `Nhâm` (`Thiên Phủ` vs `Tả Phù`), `Mậu Khoa`, `Quý Khoa`; `19/40` Khâm Thiên Class-D slots & `Phi Tinh` / `Tự Hóa` / `Lai Nhân` semantics; `TH-1`/`TH-2` non-natal Tứ Hóa; `DV-1` vs `DV-4` human collation (`HW-06`, `HW3-B-03`); `11` `CAT3E` `Đẩu Quân`, `NGUYET_HAN`, `E-4b`, `Trực Phù` vs `Quan Phủ`, `Kiếp Sát` vs `Địa Kiếp`, `Mệnh–Thân` age-30, `Lưu Lộc`, `Đồng Hạn`.

---

## 7. Decision 7 — Clean-Room Relational Tinh Hệ Regime (`MDC-TINHHE-DERIVED/1`)

From `docs/engineering/classical-source-research/trung-chau-60-systems-and-d5-v2/{README.md,sixty-star-systems-conditional-semantics.json,luc-vuong-comparison-and-d5-vcd-matrix.json}`, `trung-chau-star-systems-v1/README.md`, `backend/private/trungChau60/{starSystemsGeometry.js,sixtySystemsSemanticsEngine.js,palaceApplicability60.js}`, and `ANTI2_PHASE2_SUPPORTING_REQUESTS.md`:

### Options Evaluated & Recommended Two-Regime Separation
- **Recommendation: Adopt `MDC-TINHHE-DERIVED/1` strictly partitioned into Non-Conflated `Regime D-A` (Explicit Axis Verses) and `Regime D-B` (Clean-Room Controlled Derived Relational System), keeping `0` automatic releases and `WITHHELD` publication pending editorial review.**

1. **`Regime D-A` — Explicit Nam Phái `W1`/`J2` Axis Verses (`43 / 60` Populated Systems):**
   - Covers strictly the **`43 / 60`** systems in `sixty-star-systems-conditional-semantics.json` backed by valid, non-falsified explicit Nam Phái `W1`/`J2` axis/palace *Phú* verses (excluding the **`15`** systems that cite only standalone W1 brightness tables without multi-star axis verses, and excluding the **`2`** systems whose explicit `W1` axis verses are geometrically `0/12` falsified).
   - **Mandatory Quarantine of Geometrically Falsified `W1` Claims (`0 / 12` Orbits):**
     - **`SYS_22`** (`SYS_22_thien_tuong_liem_trinh_子午`, lines `1234-1271`): explicitly quarantines `w1_dingju_C.txt:110` (`刑囚夾印` `羊貞夾`, `0/12`); companion `SYS_36` (`liem_trinh+that_sat_丑未`, line `1842`) quarantines `w1_tongyuan_E.txt:61` (`廉貞七殺居巳亥`, `FALS_W1_E61_LIEM_SAT_TY_HOI`, `0/12`). *(Implementation defect caught in `starSystemsGeometry.js:1544`: `if (sys.systemId === 'SYS_22_thai_am_巳亥')` checks a misnumbered `SYS_22` string instead of `SYS_22_thien_tuong_liem_trinh_子午` / `thai_am_巳亥`; code fix must normalize that identifier check before activating `classicalFormations` projection.)*
     - **`SYS_49`** (`SYS_49_tu_vi_thien_tuong_辰戌`, lines `2365-2379`): explicitly quarantines `w1_tongyuan_D.txt:44` (`紫破辰戌君臣不義`, `FALS_W1_D44_TU_PHA_THIN_TUAT`, `0/12`, since `Tử+Phá` co-resides solely at `Sửu/Mùi` `SYS_13`).
     - All `6` entries in `geometricImpossibilityCatalog` (`FALS_W1_D44`, `FALS_W1_D138`, `FALS_W1_E21`, `FALS_W1_E61`, `FALS_W1_E87`, `FALS_W1_C50`) remain strictly fenced as historical textual impossibilities, never runtime truths.

2. **`Regime D-B` — Clean-Room Controlled Derived Relational System (`regime: "controlled_derived_relational_system"`):**
   - Covers relational systemic structure across the `60` systems + `12` VCD axes (`144` bijective `(Tử Vi × target)` cells, strictly orthogonal to the `63`-formation catalog per `reconcile60TinhHeVs63Formations` in `sixtySystemsSemanticsEngine.js:1269-1339`).
   - **Clean-Room Derivation Inputs ONLY:**
     1. Exact algebraic `6 × 12` Tử–Phủ orbit geometry (`starSystemsGeometry.js`: `TPTC` vectors, `SYS_55` `3/3` pre-borrow vacuum, `0/72` double-empty opposite axis, `(Sun+Moon) ≡ 4 mod 12`, permanent `phuRing` flanking).
     2. Already-released V3 Major + Supporting contextual units (`antiConcatenationVerified: true`: dual-host `24/60` readings strictly synthesize structural interaction rather than concatenating solo P2 star texts).
     3. Already-committed `W1`/`J2`/`T1` structural modifiers (with disputed `Tứ Hóa`, `SP-01` `Tuần/Triệt`, `Lục Cát 單見/雙見`, `Tả/Hữu`, `Khôi/Việt`, `Hỏa/Linh` exclusions cleanly gated unless domain-active).
   - **Hard Provenance & Anti-Laundering Locks:**
     - `explicitTrungChauPrintVerified: false` mandatory on every `Regime D-B` payload (`DR-T20` & `TSV-02` kept visibly open).
     - **ZERO Vương Đình Chi / Lục Bân Triệu primary-print claims** (no fabricated Chinese citations; attribution remains strictly controlled-derived structural synthesis).
     - **ZERO `SB_ZZ` external software brightness laundering** (`SB_ZZ` remains quarantined inside `INSPECTED_EXTERNAL_SOFTWARE_RULE` comparative notes; never overrides `starStatus.json` or `wqc-qing-ws2.v1.json`).
     - **ZERO silent `借星安宮` occupancy mutation** (`borrowedStarsMutateOccupancy: false`, `D5-S1b/S2/S3` stays `WITHHELD`).
     - **Preserve Unvarianted Secondary Palaces at `0 / 60`:** `palaceApplicability60.js:407-413` (`UNVARIANTED_SECONDARY_PALACES = ['phu_mau', 'no_boc', 'huynh_de']`) keeps **`454/720`** canonical variants (`6` prioritized + `Thân` + `3` secondary) and **`266`** unvarianted, prohibiting fabricated palace-specific Tinh Hệ variants for `phu_mau`, `no_boc`, and `huynh_de`.
     - Zero numeric scoring (`scoring: "NONE"`), zero polarity netting (`netting: false`, `winner: null`), and independent `b3-release-policy/3` approval required before any public text exposure.

### `leftUnresolved`
- `DR-T20` primary print collation of Lục Bân Triệu (*Giảng Nghĩa*) and Vương Đình Chi (*60 Tinh Hệ* / *Đoạn Chú*), `TSV-02` school-variant verification, `SB_ZZ` external table anomalies (`紫微:辰=陷`, `天府:酉=陷`, etc.), `phu_mau`/`no_boc`/`huynh_de` (`0/60`), `starSystemsGeometry.js:1544` `SYS_22` ID mismatch fix, and independent editorial authoring/review for any public Tinh Hệ text.

---

## Cross-Decision Technical & Governance Checklist (Before Scope-005 PR)

1. **Authority V2 & Delegation Registration:** Commit `OD-DEL-CARBON-PHASE3-01` / `OWNER-DELEGATION-2026-12-07` in `delegatedDecision.js` (`DELEGATION_INSTRUCTIONS`), pin this Primary Analysis LF SHA-256 + matching independent Adversarial Review (`INDEPENDENT_ADVERSARIAL_REVIEW` with distinct `agentId`), and land `AUTHORITY_V2.scope-005.json` (`V2_SCOPE_EXTENSIONS` + `V3_V2_SCOPE_EXTENSIONS`) followed by the separate `V3_DOMAIN_AUTHORITY_V2_BASE` advancement PR.
2. **Runtime Plumbing Preconditions Observed:**
   - Update `v3Runtime.js:35` (`isDerivedRecord`) + `v3Policy.js` / `v3Inputs.js` to recognize both `MDC-LEVELC/1#OD-SUP-DERIVED-01` and `MDC-LEVELC-MAJOR/1#...`, preserving strict `explicit_rule` cell precedence.
   - Sync 4-module `DK.SUP_XIANGSHENG` declarations (`contracts.js`, `supCtx.js`, `domainContractBatch.js`, `cluster94Contracts.js`) and `P2_REACHABLE_DECISION_KEYS` (`v3Inputs.js`) for `MDC-SUPCTX-S4/1#SUP-XIANGSHENG`.
   - Fix `starSystemsGeometry.js:1544` `SYS_22` check and gate `D4-TRACEABLE-SUMMARY/v1` separately on `traceStatus === 'COMPLETE'` + `D4-R7`.
3. **Final Release Integrity:** Zero silent edits to frozen research packets (`wave1a`, `wave2b`, `wave2-relation-successors.v1.json`) or released digests (`1,151` released V3 records); `0` automatic releases; `b3-release-policy/3` mandatory on every candidate unit.
