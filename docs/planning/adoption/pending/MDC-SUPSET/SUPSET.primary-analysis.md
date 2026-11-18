# Primary Analysis: Supporting Operand Sets with Self-Exclusion (`MDC-SUPSET/1`)

- **Notice:** Independent AI technical primary analysis for a **`DRAFT_PENDING_LEAD_SELECTION` / `INERT`** domain contract package. It is **not** an Owner decision, grants **0** active decisions, records **no** human editorial approval, and clears **no** source authentication or third-party rights.
- **Baseline:** `origin/main` `e7b56d3bb8078720c29eeb22b4769848d7ce2476`
- **Contract (`docPath`):** [SUPPORTING_DECISION_CONTRACT_SUPSET.md](SUPPORTING_DECISION_CONTRACT_SUPSET.md) (`sha256: b00a1cc0b39324ec0189b1151cccc8d8e6f4e97c632b486ed376a35ff97906f3`)
- **Decision Spec (`SUP-SET-DFR/1`):** [supporting-set-decisions.v1.draft.json](supporting-set-decisions.v1.draft.json) (`sha256: cb841478a20bcc9bdc107771595a8bd729c2464cf1dab835a5d248f65d044464`)
- **Runtime Evaluator:** `backend/src/knowledge/semantics/domainContracts/supSet.js` + `contracts.js:248-254`

## 1. Premise & Structural Self-Exclusion Requirement
`MDC-P2SETS/1` governs Wave 5 major-star P2 units (`P2_REACHABLE_DECISION_KEYS`) and cannot match supporting-star contextual cohorts (`SUPPORTING_TOAN_THU` / `W1_NAJ`). Applying `JI-B'` or `SISHA-A` naively to supporting stars creates a structural circularity bug (`self-match`):
- All **7** core `SUPSET_JI_B_PRIME` members (`ta_phu`, `huu_bat`, `van_xuong`, `van_khuc`, `thien_khoi`, `thien_viet`, `thien_ma`) are themselves supporting stars whose `J2` clauses frequently test `加吉星` / `諸吉` (`van_xuong:dien_trach` `J2:780`, `van_khuc:phu_the` `J2:593`, `ta_phu:phuc_duc` `J2:807`).
- All **4** `SUPSET_SISHA` members (`kinh_duong`, `da_la`, `hoa_tinh`, `linh_tinh`) frequently appear on `J2` lines mentioning `殺` or `四殺` (`linh_tinh:phuc_duc`, `kinh_duong:tat_ach`).
- Evaluating `{H} U C` inside its own operand set would fire trivially (`MATCH` on self-presence even with zero external corroboration). `MDC-SUPSET/1` prevents this via **`EXCLUDE_HOST_AND_COHOSTS_FROM_SET_MATCH`**, enforced across all 3 statements (`S1` `SUP-JI`, `S2` `SUP-SISHA`, `S3` `SUP-SHA`).

## 2. Statement-by-Statement Analysis (`S1`–`S3`)

### 2.1 `S1` — `MDC-SUPSET/1#SUP-JI` (Auspicious Operand Set `JI-B'` + Self-Exclusion)
- **Prerequisite:** Requires `MDC-SUPCTX/1#SUP-ZONE` (`contracts.js:251`, `supSet.js:54`).
- **Core Members (`SUPSET_JI_B_PRIME`, minus `{H} U C`):** `ta_phu`, `huu_bat`, `van_xuong`, `van_khuc`, `thien_khoi`, `thien_viet`, `thien_ma`.
- **Disclosed Wider Arm (`SUPSET_JI_WIDER_ARM_UNRESOLVED`, minus `{H} U C`):** `loc_ton`, `tu_vi`, `thien_phu`, `thai_duong`, `thai_am` (`SUPSET-BUG-04` fixed canonical B3 IDs in `supSet.js:32-38`). When no core `JI-B'` star matches in the host zone and any wider-arm star is present in the host palace (or zone per verb), `SUP-JI` fails closed as `UNRESOLVED` (`JI_WIDER_ARM_UNRESOLVED`) with `disclosedWiderArm`, rather than returning false `NO_MATCH`.
- **Excluded / Out of Scope:** `化祿`/`化權`/`化科` (`D-3`), `貴`/`貴星` (`GUI_STAR_TERM` stays outside `SUP-JI`), and own-palace host star `H` + declared co-hosts `C`.
- **J2 Examples Verified:** `loc_ton:dien_trach` (`J2:783` `會吉星承祖業榮昌`), `loc_ton:tai_bach` (`J2:656`), `loc_ton:no_boc` (`J2:731`), `van_xuong:tu_tuc` (`J2:625`), `ta_phu:phuc_duc` (`J2:807`), `loc_ton:quan_loc` (`J2:757`?), plus softening tails (`J2:684`, `J2:682`).

### 2.2 `S2` — `MDC-SUPSET/1#SUP-SISHA` (Four Malefics `四殺` + Self-Exclusion)
- **Prerequisite:** Requires `MDC-SUPCTX/1#SUP-ZONE` (`contracts.js:252`, `supSet.js:55`).
- **Core Members (`SUPSET_SISHA`, minus `{H} U C`):** `kinh_duong`, `da_la`, `hoa_tinh`, `linh_tinh`, checked in host palace; presence solely in opposite palace or `三方` returns `UNRESOLVED` (consistent with `P2-KIAN` / `SUP-ZONE` never-dropped rule).
- **Non-Members (`NO_MATCH` for `四殺`):** `dia_khong`, `dia_kiep`, `hoa_ky`, `諸殺` are excluded from `SUP-SISHA`.

### 2.3 `S3` — `MDC-SUPSET/1#SUP-SHA` (Narrowed Bare `殺`/`煞` + Wider Arm + Self-Exclusion)
- **Prerequisites:** Requires both `MDC-SUPSET/1#SUP-SISHA` and `MDC-SUPCTX/1#SUP-ZONE` (`contracts.js:253`, `supSet.js:56`).
- **Core vs Wider Arm (`SUPSET_SHA_WIDER_ARM_UNRESOLVED`, minus `{H} U C`):** Mirrors `MDC-P2SETS/1#P2-SHA`: `kinh_duong`, `da_la`, `hoa_tinh`, `linh_tinh` match in host palace; when none of those 4 match and any of `that_sat`, `dia_khong`, `dia_kiep`, `kiep_sat` occupies the host palace (excluding `{H} U C`), `SUP-SHA` returns `UNRESOLVED` (`SHA_WIDER_ARM_UNRESOLVED`) with `disclosedWiderArm`.
- **Explicit Exclusions:** `兇殺`, `惡殺`, `諸殺`, `耗殺` (`XIONG_SHA_ZHU_SHA_HAO_SHA`) remain permanently `UNRESOLVED` under `MDC-SUPSET/1`.

## 3. Technical Recommendation
Adopt **`S1`, `S2`, `S3` together** only alongside `MDC-SUPCTX/1` (`#SUP-ZONE` prerequisite enforced by `closeDecisions()`). Adoption alone (without `MDC-SUPCTX/1`) yields **0** unlocked units.
