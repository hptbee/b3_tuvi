# Wave 6 (`SA-02`) — Tier-1 `MDC-SUPBR/1` Batch C Brightness Validation & Sub-Wave Handoff (`8` Cohorts / `8` Net-New Cells)

> **Status:** `PENDING_CONTRACT_ADOPTION_INERT` (`publication: "WITHHELD"`, `registeredInV3Release: false`, `interpretationAllowed: false`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`).
> **State Boundary:** `RESEARCHED != AUTHORED != REGISTERED != REVIEWED != RELEASED != RUNTIME_AUTHORIZED != SERVED != DEPLOYED`. Nothing in this document or [tier1-supbr-c-audit.v1.json](./tier1-supbr-c-audit.v1.json) adopts a domain contract, modifies `v3-release.v1.json`, registers an editorial review, or serves public readings.

---

## 1. Executive Summary & Authoritative Scope

This package (`SA-02`) delivers the **Tier-1 `MDC-SUPBR/1` Batch C** brightness profile audit, `maskedUnresolved` Four-Sheng/Four-Zheng geometry verification, **Sub-Wave C1 (`4/8`) vs Sub-Wave C2 (`4/8`)** contract-adoption partition, and **`OD-SUPBR-EXT-01` (`26`-cell) boundary contrast** for [batch-c-supbr-ready/batch.v1.json](../../supporting-wave5-batches/batch-c-supbr-ready/batch.v1.json):

- **Machine-Readable Audit Artifact:** [tier1-supbr-c-audit.v1.json](./tier1-supbr-c-audit.v1.json) (`schema: "b3.wave6-sa02-supbr-c-audit/1"`)
- **Target Tier-1 Batch Manifest (Read-Only):** [batch.v1.json](../../supporting-wave5-batches/batch-c-supbr-ready/batch.v1.json) (`8` cohorts / `8` distinct `SOURCE_READY` cells, `33` `ENGINE_CAST` witness controls)
- **Pinned Supporting Brightness Profile (Read-Only):** [supbr-j2-wave3.v1.json](../../../../../backend/src/data/brightness-profiles/supporting/supbr-j2-wave3.v1.json) (`profileId: "supbr-j2-wave3"`, `version: 1`, `contentSha256: "a9926378d7366e2b2a33ed233d07dda8c382696768e9bb6286a13d0c2e7bc4ff"`)
- **Supporting Brightness Domain Evaluator (Read-Only):** [supBr.js](../../../../../backend/src/knowledge/semantics/domainContracts/supBr.js) and [supportingPendingEval.js](../../../../../backend/src/knowledge/semantics/domainContracts/supportingPendingEval.js)
- **Extended Brightness Witness Matrix (Read-Only):** [supbr-ext-primary-witness-matrix.v1.json](../../../../planning/adoption/pending/SUP-EXT-BLOCKERS/supbr-ext-primary-witness-matrix.v1.json) (`decisionPackageId: "OD-SUPBR-EXT-01"`, `26` non-`supbr-j2-wave3` cells)
- **Fast-Lane Preflight Validator (Read-Only):** [preflight-supporting-batches.mjs](../../../../../scripts/release/preflight-supporting-batches.mjs) (`packageSha256: "e047a36a3ac8b67654f14ae29fc623ab0ec93b951ce5f655251722ba9080632e"`)
- **Automated Regression Suite:** [supportingWave6Sa02SupbrC.test.mjs](../../../../../backend/test/supportingWave6Sa02SupbrC.test.mjs)

---

## 2. `supbr-j2-wave3` Profile, Permitted Grade Mappings & `maskedUnresolved` Branch Audit

### 2.1 Pinned J2 Brightness Profile (`supbr-j2-wave3` v1)
`MDC-SUPBR/1` ([supBr.js](../../../../../backend/src/knowledge/semantics/domainContracts/supBr.js)) binds exclusively to `TOAN_THU_J2` ([derived-juan2.txt](../../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt), LF SHA-256 `b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7`) across exactly **3 supporting stars** (`28` documented star-branch cells + `8` impossible-geometry `UNRESOLVED` cells):

| Star (`starId`) | `J2` Source Lines | Reachable Branches | `supbr-j2-wave3` Documented Grades (`rawLabel` -> `foldedGrade`) | Structurally Impossible / Masked `UNRESOLVED` Branches | Cross-Witness Disputes (`J2` / `WQC` / `W1C` / `W1V` / `WS3` / `RT`) |
| --- | :---: | --- | --- | --- | --- |
| `van_khuc` | `J2:404–407` | All `12` (`1..12`) | `丑(2),巳(6),酉(10)`: `入廟` -> `廟`; `卯(4),未(8),亥(12)`: `旺地` -> `旺`; `子(1),辰(5),申(9)`: `得地` -> `得地`; `寅(3)`: `和平` -> `平和`; `午(7),戌(11)`: `陷地` -> `陷` | None (`0`) | `RT` (`starStatus.json`) conflicts at `6` branches (`丑,寅,辰,巳,戌,亥`); `WS3` differs at `寅`; `J2`/`WQC`/`W1C`/`W1V` agree on polarity |
| `kinh_duong` | `J2:454–455` | `8` (`1,2,4,5,7,8,10,11`) | `丑(2),辰(5),未(8),戌(11)`: `入廟` -> `廟`; `子(1),卯(4),午(7),酉(10)`: `陷地` -> `陷` | `寅(3),巳(6),申(9),亥(12)` (`Dần/Tị/Thân/Hợi`) -> `IMPOSSIBLE_CHART_GEOMETRY:KINH_DUONG_FOUR_SHENG` | Ming `W1V`/`W1C` grade `子(1),酉(10)` as `旺` vs Qing `WQC`/`WS3`/`J2` `陷地`; `J2:459` `閑宮` has `0` referent in `J2:56–60` |
| `da_la` | `J2:468–469` | `8` (`2,3,5,6,8,9,11,12`) | `丑(2),辰(5),未(8),戌(11)`: `入廟` -> `廟`; `寅(3),巳(6),申(9),亥(12)`: `陷地` -> `陷` | `子(1),卯(4),午(7),酉(10)` (`Tí/Mão/Ngọ/Dậu`) -> `IMPOSSIBLE_CHART_GEOMETRY:DA_LA_FOUR_ZHENG` | Ming `W1V`/`W1C` differ at `寅(3),申(9),亥(12)` vs Qing `WQC`/`WS3`/`J2` `陷地` |

### 2.2 Permitted Grade Vocabulary vs Disputed / Unmapped Tokens
- **Permitted & Normalized in `GRADE_NORMALISE` (`supBr.js`):**
  - `入廟`, `廟`, `廟地` -> `"廟"`
  - `旺地`, `旺宮`, `旺` -> `"旺"`
  - `得地` -> `"得地"`
  - `和平`, `平和` -> `"平和"`
  - `陷地`, `陷宮`, `陷` -> `"陷"`
- **Fail-Closed Disputed / Unmapped Tokens (`UNMAPPED_BRIGHTNESS_TOKEN` / `UNSUPPORTED_LEAF_ENCODING`):**
  - `利益`, `失陷`, `落陷`, `閑宮`, `旺相`, `廟旺` are **not** in `GRADE_NORMALISE`. Passing any of these via `rawToken` or `grades` into `evaluateSupBrLeaf` deterministically returns `status: "UNRESOLVED"`.

### 2.3 `maskedUnresolved` Fail-Closed Behavior on `Dần/Thân/Tị/Hợi` (`3, 9, 6, 12`) & `Tí/Mão/Ngọ/Dậu` (`1, 4, 7, 10`)
- **`kinh_duong` on `Dần(3), Tị(6), Thân(9), Hợi(12)`:** Because Lộc Tồn never occupies the Four Tombs (`辰戌丑未`), Kình Dương (`Lộc Tồn + 1`) can never occupy the Four Sheng (`寅申巳亥`). Both `KINH_DUONG_IMPOSSIBLE_BRANCHES` in `supBr.js` and `supbr-j2-wave3.v1.json` (`status: "UNRESOLVED", reason: "NOT_LISTED"`) force `evaluateSupBrLeaf` and `evaluateSupportingPendingUnit` to fail closed as `UNRESOLVED` (`IMPOSSIBLE_CHART_GEOMETRY:KINH_DUONG_FOUR_SHENG`).
- **`da_la` on `Tí(1), Mão(4), Ngọ(7), Dậu(10)` & Masked `Dần(3), Tị(6), Thân(9), Hợi(12)`:** By the same Lộc Tồn placement law, Đà La (`Lộc Tồn - 1`) can never occupy the Four Zheng (`子午卯酉`), which fail closed as `IMPOSSIBLE_CHART_GEOMETRY:DA_LA_FOUR_ZHENG`. Furthermore, when `Dần/Tị/Thân/Hợi` (`3, 6, 9, 12`) are masked as `status: "UNRESOLVED"` (`maskedUnresolved`) in a profile test fixture, `evaluateSupBrLeaf` and `evaluateSupportingPendingUnit` fail closed to `UNRESOLVED` (`UNKNOWN_CELL:MASKED_UNRESOLVED`) on both `kinh_duong` and `da_la`.

---

## 3. Actionable Sub-Wave Partition of Batch C (`Sub-Wave C1` vs `Sub-Wave C2`)

While [batch-c-supbr-ready/batch.v1.json](../../supporting-wave5-batches/batch-c-supbr-ready/batch.v1.json) declares the batch-union contract set `["MDC-SUPBR/1", "MDC-SUPCTX/1"]`, per-cohort dependency inspection splits the `8` candidates into **two clean 4-cohort sub-waves**:

### 3.1 Sub-Wave C1 — Immediate `MDC-SUPBR/1`-Only Unlock (`4` Cohorts / `4` Net-New Cells)
Requires **only** `MDC-SUPBR/1#SUP-BR` (`1` contract, `1` decision key). Unlocks `4/8` Batch C cohorts immediately if the Owner adopts `MDC-SUPBR/1` before `MDC-SUPCTX/1`:

| Unit ID | Cell | `J2` Line & SHA-256 Prefix | Brightness Regimes (`supbr-j2-wave3`) | Other Leaf Ops | Valence | Controls | Candidate Digest (`candidateDigestSha256`) |
| --- | --- | :---: | --- | --- | :---: | :---: | --- |
| `P2:da_la:menh:1` | `da_la:menh` | `J2:472` (`dbe4e5b3..`) | `陷地` (`寅申巳亥`) | `native_sex: "male"` | `UNFAVOURABLE` | `3` (`positive`, `negative`, `femaleControl`) | `52c046bebd63ca5a734dc52aabf5a2697e4e0145178c3e4f0bd8f9fdf1e363f3` |
| `P2:kinh_duong:no_boc:1` | `kinh_duong:no_boc` | `J2:732` (`f2d8f3db..`) | `入廟` (`辰戌丑未`) \| `陷地` (`子午卯酉`) | `star_present` only | `MIXED` | `3` (`positive`, `negative`, `hostAbsent`) | `03071f8ca420e614292fec9b37ecc291117954e4cc151ef1e96dc506f7518d4c` |
| `P2:kinh_duong:quan_loc:1` | `kinh_duong:quan_loc` | `J2:760` (`56099add..`) | `入廟` (`辰戌丑未`) \| `陷地` (`子午卯酉`) | `star_present` only (`同吉星` disclosed unresolved) | `MIXED` | `3` (`positive`, `xian`, `negative`) | `82b2672b4030a77c9843ccda1d9f4cc0bc020aa8df3d96bed3725df1f6af340f` |
| `P2:kinh_duong:tai_bach:1` | `kinh_duong:tai_bach` | `J2:657` (`e2df468e..`) | `入廟` (`辰戌丑未`) \| `陷地` (`子午卯酉`) | `star_present` only | `MIXED` | `3` (`positive`, `negative`, `hostAbsent`) | `ec3838a4c4dc7090d9ecd06d322f3f4ff510a09b3ecb9331f50a5ea9cd6e4001` |

### 3.2 Sub-Wave C2 — Dual `MDC-SUPBR/1 + MDC-SUPCTX/1` Unlock (`4` Cohorts / `4` Net-New Cells)
Requires `MDC-SUPBR/1#SUP-BR` together with `MDC-SUPCTX/1` keys (`SUP-ZONE`, `SUP-EX1`, `SUP-SOLO`). Adopting both `MDC-SUPBR/1` and `MDC-SUPCTX/1` unlocks all **`8/8`** Batch C cohorts (`12` C1 controls + `21` C2 controls = `33` verified controls):

| Unit ID | Cell | `J2` Line & SHA-256 Prefix | Required Decision Keys | Brightness + Contextual Semantics | Valence | Controls | Candidate Digest (`candidateDigestSha256`) |
| --- | --- | :---: | --- | --- | :---: | :---: | --- |
| `P2:da_la:tai_bach:1` | `da_la:tai_bach` | `J2:658` (`36d60b61..`) | `SUP-BR`, `SUP-EX1`, `SUP-ZONE` | `陷地` adverse base (`辛勤求財度日`, never `SUP-EX1`-excluded) OR (`入廟` `鬧中生財` with `SUP-EX1` exclusion on host `加空劫`, opposite-only `UNRESOLVED`) | `MIXED` | `6` | `39726a3e2254909e240b8c455e54d8dd00c463542fa54d2aaeb1b7615261e34d` |
| `P2:kinh_duong:dien_trach:1` | `kinh_duong:dien_trach` | `J2:784` (`d6070a1c..`) | `SUP-BR`, `SUP-ZONE` | `入廟` (`先破後成`, never excluded by `空劫`) OR (`陷地` + `supctx_zone_tail(dia_khong, dia_kiep, mode: "adverse_only")` -> `退祖業`) | `MIXED` | `5` | `e72743729c0dfff71ffe0b0549267b0f15a08e580dbfa2f7937194e875a7cae5` |
| `P2:van_khuc:no_boc:1` | `van_khuc:no_boc` | `J2:728` (`faae2f54..`) | `SUP-BR`, `SUP-EX1`, `SUP-ZONE` | (`入廟` `得力` with `SUP-EX1` exclusion on host `6` malefics) OR `陷地` (`無分`); `旺地`/`得地`/`和平` unstated (`NO_MATCH`) | `MIXED` | `5` | `fe896c4a95ba44f1613e0416cb135a9793fa7e164d023b13a4ceec7b042ab937` |
| `P2:van_khuc:phu_mau:1` | `van_khuc:phu_mau` | `J2:837` (`b9ecfcad..`) | `SUP-BR`, `SUP-SOLO`, `SUP-EX1`, `SUP-ZONE` | `入廟` (`丑巳酉`) AND `supctx_zone_tail` (`SUP-EX1` on `6` malefics) AND `supctx_solo` (`獨守`); includes full `OD-H5` Phụ Mẫu section notice | `MIXED` | `5` | `cb1fec8a8243e34b07b07cd0f4c986f640cb66799cd108fb187ffc88454aafd2` |

---

## 4. Contrast Against `26` Non-`supbr-j2-wave3` Cells Blocked on `OD-SUPBR-EXT-01`

Per [supbr-ext-primary-witness-matrix.v1.json](../../../../planning/adoption/pending/SUP-EXT-BLOCKERS/supbr-ext-primary-witness-matrix.v1.json) and [DECISION_MEMO_AND_SPECS.md](../../../../planning/adoption/pending/SUP-EXT-BLOCKERS/DECISION_MEMO_AND_SPECS.md), the `8` clean Batch C cells (`van_khuc`, `kinh_duong`, `da_la` with `0` unresolved leaves) stand in strict contrast to the **`26` cells** gated behind `OD-SUPBR-EXT-01` (plus `kinh_duong:menh` `閑宮`):

| Category / Star | Blocked Cell Count | Prepared Bundles | Primary Witness / Table Finding in `supbr-ext-primary-witness-matrix.v1.json` | Evaluator Fail-Closed Guard in `supBr.js` / `preflight-supporting-batches.mjs` |
| --- | :---: | --- | --- | --- |
| `van_xuong` (`FORBIDDEN_BRIGHTNESS_5`) | `7` | `1` Wave 5 (`menh`) + `6` Wave 14 (`phu_mau`, `phuc_duc`, `quan_loc`, `no_boc`, `tai_bach`, `phu_the`) | `J2:389–392` grades `寅午戌` as `得地` (+) with **zero `旺` or `陷` seats anywhere in `J2`**, clashing with `WQC`/`W1C`/`W1V`/`WS3` (`落陷`/`失陷`/`陷`) and `RT` (`丑,巳` flipped to `H`) | `STAR_NOT_IN_SUPBR_CONTRACT` + `FORBIDDEN_BRIGHTNESS_5_VIOLATION` |
| `ta_phu` (`FORBIDDEN_BRIGHTNESS_5`) | `3` | `1` Wave 5 (`menh`) + `2` Wave 14 (`quan_loc`, `no_boc`) | **Zero 12-branch brightness table** in `J2`, `WQC`, `W1C` (`w1_juan3_K.txt#L202`), `W1V`, `WS3`, or `RT` | `STAR_NOT_IN_SUPBR_CONTRACT` + `FORBIDDEN_BRIGHTNESS_5_VIOLATION` |
| `huu_bat` (`FORBIDDEN_BRIGHTNESS_5`) | `2` | `1` Wave 5 (`menh`) + `1` Wave 14 (`quan_loc`) | **Zero 12-branch brightness table** in `J2`, `WQC`, `W1C`, `W1V`, `WS3`, or `RT` (`W1V`/`WS3` mention `卯酉二陷宮` only inside co-star verse `右弼天相福來臨`) | `STAR_NOT_IN_SUPBR_CONTRACT` + `FORBIDDEN_BRIGHTNESS_5_VIOLATION` |
| `hoa_tinh` (`FORBIDDEN_BRIGHTNESS_5`) | `6` | `1` Wave 5 (`menh`) + `3` Wave 14 (`tu_tuc`, `tai_bach`, `no_boc`) + `2` Wave 15 (`huynh_de`, `quan_loc`) | `J2:480` grades **birth-year triads** (`寅午戌人..亥卯未人`), not palace branches; `WQC`/`W1V`/`WS3` require cross-section binding ruling | `STAR_NOT_IN_SUPBR_CONTRACT` + `FORBIDDEN_BRIGHTNESS_5_VIOLATION` |
| `linh_tinh` (`FORBIDDEN_BRIGHTNESS_5`) | `7` | `1` Wave 5 (`menh`) + `5` Wave 14 (`huynh_de`, `tai_bach`, `no_boc`, `quan_loc`, `dien_trach`) + `1` Wave 15 (`tu_tuc`) | **Zero `J2` table**; Ming `W1V`/`W1C` clash with Qing `WQC`/`WS3` across `6` branches including `5` hard polarity reversals (`丑,辰,申,酉,亥`) | `STAR_NOT_IN_SUPBR_CONTRACT` + `FORBIDDEN_BRIGHTNESS_5_VIOLATION` |
| `loc_ton:menh` (`J2:436/438/442`) | `1` | `1` Wave 15 (`P2:loc_ton:menh:1`) | `J2:436/442` cite `陷地減福` / `陷宮`, whereas `WQC`, `W1V`, `WS3` (`十二宮中皆入廟`), and `RT` have **zero `陷地` branch** for `loc_ton` | `STAR_NOT_IN_SUPBR_CONTRACT` |
| `kinh_duong:menh` (`J2:459` `閑宮` companion) | (`+1` token blocker in Batch N) | `1` Wave 5 / Batch N (`P2:kinh_duong:menh:1`) | `supbr-j2-wave3` covers `入廟`/`陷地` on `kinh_duong`'s `8` reachable branches, but `J2:459` token `閑宮` has **zero referent** in `J2:56–60` | `UNMAPPED_BRIGHTNESS_TOKEN` (`rawToken: "閑宮"`) |

---

## 5. Required Three-Anti Handoff Sections

### 5.1 Handoff `Anti 2 -> Anti 1` (`KA-03` Tier-1 Batch C Sub-Wave Promotion & Editorial Review Intake)

1. **Source Anti, Target Anti, Related PRs & Exact Commit SHA:**
   - **Source:** **Anti 2** (`SA-02` Tier-1 `SUPBR` Batch C Brightness Validation & Sub-Wave Engineer, branch `anti2/w6-sa02`).
   - **Target:** **Anti 1** (Domain Authority, Canonical Ledgers, Release Artifacts & Product QA Orchestrator).
   - **Exact Baseline Main Commit SHA:** `44800b32` (`origin/main` after PR `#782`, building on Wave 5 queue/batch foundation `af2cc7a0`).
2. **Scope, Owned Files, Designated Integration Writer & Current Status:**
   - **Anti 2 Exclusively Owned Scope (this PR):**
     1. `docs/engineering/release-preparation/supporting-wave6-expansion/sa02-tier1-supbr-c/tier1-supbr-c-audit.v1.json`
     2. `docs/engineering/release-preparation/supporting-wave6-expansion/sa02-tier1-supbr-c/HANDOFF_ANTI_1_BATCH_C.md`
     3. `backend/test/supportingWave6Sa02SupbrC.test.mjs`
   - **Designated Integration Writer:** **Anti 1** is the sole authorized writer for `backend/src/knowledge/v3Release/v3-release.v1.json`, `docs/knowledge/releases/**`, `adoptionPins.json`, `adoptionPins.v2.json`, and `AUTHORITY_V2` scope extensions (`KA-01` / `KA-03` single-writer rule).
   - **Completed Work & Current Status:** All `8` Tier-1 Batch C cohorts (`8` net-new cells, `0` V3 overlap) are audited, partitioned into **Sub-Wave C1 (`4` `MDC-SUPBR/1`-only cohorts)** and **Sub-Wave C2 (`4` `MDC-SUPBR/1 + MDC-SUPCTX/1` cohorts)**, and verified `preflightValid: true` (`0` errors, `0` conflicts). Current status remains `PENDING_CONTRACT_ADOPTION_INERT` (`publication: "WITHHELD"`, `registeredInV3Release: false`, `interpretationAllowed: false`).
3. **Evidence, Source References/Digests, Tests, Witnesses & Unrun Checks:**
   - **Source & Profile Digests:** Bound to [derived-juan2.txt](../../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) (`fileLfSha256: "b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7"`) at lines `472`, `657`, `658`, `728`, `732`, `760`, `784`, `837`; pinned profile [supbr-j2-wave3.v1.json](../../../../../backend/src/data/brightness-profiles/supporting/supbr-j2-wave3.v1.json) (`contentSha256: "a9926378d7366e2b2a33ed233d07dda8c382696768e9bb6286a13d0c2e7bc4ff"`); Anti-1 review package digest `packageSha256: "e047a36a3ac8b67654f14ae29fc623ab0ec93b951ce5f655251722ba9080632e"`.
   - **Witnesses & Focused Tests:** All `33` `ENGINE_CAST` witness controls across the `8` Batch C cohorts verified `UNRESOLVED` under live `AUTHORITY_V2`, verified `4/8` unlocked (`12/12` controls matching expected statuses) under `MDC-SUPBR/1#SUP-BR` alone (**Sub-Wave C1**), verified `8/8` unlocked (`33/33` controls matching expected statuses) under `MDC-SUPBR/1 + MDC-SUPCTX/1` (**Sub-Wave C1 + C2**), and verified fail-closed `UNRESOLVED` on `Dần/Thân/Tị/Hợi` (`3, 9, 6, 12`) and `Tí/Mão/Ngọ/Dậu` (`1, 4, 7, 10`). Executed `node --test backend/test/supportingWave6Sa02SupbrC.test.mjs`: `100% PASS`.
   - **Unrun Checks (`NOT_RUN`):** Full backend test suite, full frontend suite, browser E2E, hosted GitHub Actions CI, Docker packaging/deployment (`DEFERRED` per Owner directive 2026-11-02), and post-adoption `b3-release-policy/3` AI editorial reviews (`REVIEW_NOT_PERFORMED`).
4. **Remaining Blockers, Source Authentication / Rights Limitations & Required Owner Decisions:**
   - **For This `SA-02` Audit & Sub-Wave Handoff:** **None for this preparation.**
   - **For Downstream Anti 1 Registration & Release:**
     - **Sub-Wave C1 (`4` cells: `da_la:menh`, `kinh_duong:no_boc`, `kinh_duong:quan_loc`, `kinh_duong:tai_bach`):** Requires Owner adoption of `MDC-SUPBR/1` (`MDC-SUPBR/1#SUP-BR`) in `AUTHORITY_V2` + `V3_DOMAIN_AUTHORITY_V2_BASE` advancement + two independent `default`-tier Gemini editorial reviews (`gemini-4-carbon-high` and `gemini-4-hydrogen-high`).
     - **Sub-Wave C2 (`4` cells: `da_la:tai_bach`, `kinh_duong:dien_trach`, `van_khuc:no_boc`, `van_khuc:phu_mau`):** Requires Owner adoption of both `MDC-SUPBR/1` (`#SUP-BR`) and `MDC-SUPCTX/1` (`#SUP-EX1`, `#SUP-SOLO`, `#SUP-ZONE`) + two independent `default`-tier Gemini editorial reviews.
     - **Out-of-Scope `26` Non-`supbr-j2-wave3` Cells:** Remain strictly gated behind `OD-SUPBR-EXT-01` (and `kinh_duong:menh` `閑宮` behind `OD-SUPBR-EXT-01` / `OD-SUP-THAN-01`).
     - **Provenance & Rights:** `sourceAuthentication` and `rights` remain `"UNRESOLVED"` on all `8` candidates; Class D modern copyrighted material remains excluded.
5. **Next Implementation Task, Dependencies, Acceptance Criteria & Downstream Owner:**
   - **Downstream Owner:** **Anti 1** (`KA-01` authority adoption -> `KA-03` `v3-release.v1.json` registration & `b3-release-policy/3` review intake -> `KA-09` HTTP/React verification).
   - **Acceptance Criteria:** When `MDC-SUPBR/1` is adopted (either standalone or via `MDC-SUP-ALL`), Anti 1 runs `preflightSupportingBatches` on [batch.v1.json](../../supporting-wave5-batches/batch-c-supbr-ready/batch.v1.json), promotes **Sub-Wave C1** (`4` units) if `MDC-SUPBR/1` is adopted alone or **Sub-Wave C1 + C2** (`8` units) if `MDC-SUPBR/1 + MDC-SUPCTX/1` are adopted together, registers each candidate as `WITHHELD` in `v3-release.v1.json`, completes dual digest-bound `default`-tier Gemini reviews, and verifies real-chart serving without general-star substitution (`OD-UX-01`).

---

### 5.2 Handoff `Anti 2 -> Anti 3` (`KA-04` / `KA-06` Brightness Profile Isolation & Cross-School Guardrails)

1. **Source Anti, Target Anti, Related PRs & Exact Commit SHA:**
   - **Source:** **Anti 2** (`SA-02` Tier-1 `SUPBR` Batch C Brightness Validation & Sub-Wave Engineer, branch `anti2/w6-sa02`).
   - **Target:** **Anti 3** (School/Structural Comparative Integration, M6 Synthesis Evidence & Temporal Pilot Orchestrator).
   - **Exact Baseline Main Commit SHA:** `44800b32` (`origin/main` after PR `#782` and Anti 3 golden-chart corpus PR `#781`).
2. **Scope, Owned Files, Designated Integration Writer & Current Status:**
   - **Anti 2 Scope:** Read-only validation of `supBr.js` (`loadSupportingBrightnessProfile`, `evaluateSupBrLeaf`, `checkSupBrGate`, `checkSupportingDualGates`), `supportingPendingEval.js`, and [tier1-supbr-c-audit.v1.json](./tier1-supbr-c-audit.v1.json).
   - **Anti 3 Scope:** Private comparative bridge (`backend/private/supportingBridge/`) and cross-school golden-chart suites (`KA-06`). **Anti 1** remains sole integration writer for shared `backend/src/` runtime/release files (`backend/test/domainContractsTrust.test.mjs` locks the `8` allowed `backend/src/` importers).
   - **Current Status:** All `8` Batch C cohorts are verified deterministic and fail-closed on impossible/masked branches (`Dần/Tị/Thân/Hợi` on `kinh_duong`; `Tí/Mão/Ngọ/Dậu` and masked `Dần/Tị/Thân/Hợi` on `da_la`).
3. **Evidence, Source References/Digests, Tests, Witnesses & Unrun Checks:**
   - **Technical Evidence:**
     - `supbr-j2-wave3.v1.json` (`a9926378d7366e2b2a33ed233d07dda8c382696768e9bb6286a13d0c2e7bc4ff`) is isolated to `van_khuc`, `kinh_duong`, `da_la` under `schoolAttribution.profileId: "toan-thu-juan2-host"` (`isolationRule: "DO_NOT_MIX_WITH_VN_TAM_HOP_DEFAULT_OR_UNADOPTED_EXT_TABLES"`).
     - `SUPBR-BUG-01` (`P2:kinh_duong:dien_trach:1` `mode: "adverse_only"` on `陷地加空劫`) and `SUPBR-BUG-03` (`P2:da_la:tai_bach:1`, `P2:van_khuc:no_boc:1` regime separation) ensure adverse `陷地` limbs are never falsely `EXCLUDED` by `SUP-EX1` malefic tails.
     - Executed `node --test backend/test/supportingWave6Sa02SupbrC.test.mjs` (`PASS`).
   - **Unrun Checks (`NOT_RUN`):** Full backend test suite, Anti 3 private `integrationHub` multi-school sweeps outside Batch C, and `MDC-D7/1` temporal pointer checks.
4. **Remaining Blockers, Source Authentication / Rights Limitations & Required Owner Decisions:**
   - **For This `Anti 2 -> Anti 3` Handoff:** **None for this preparation.**
   - **Mandatory Cross-School & Synthesis Guardrails for Anti 3:**
     - **Strict School Isolation (`DO_NOT_MIX_WITH_VN_TAM_HOP_DEFAULT_OR_UNADOPTED_EXT_TABLES`):** Anti 3 comparative engines (`backend/private/supportingBridge/`, `backend/private/trungChau60/`) must never substitute `starStatus.json` (`RT`) grades (`丑,寅,辰,巳,戌,亥` conflicts on `van_khuc`) or Ming `W1V`/`W1C` grades (`子,酉 = 旺` on `kinh_duong`; `寅,申,亥` differences on `da_la`) into `MDC-SUPBR/1` evaluation.
     - **`FORBIDDEN_BRIGHTNESS_5` & `OD-SUPBR-EXT-01` Quarantine:** Anti 3 must never synthesize or project brightness grades for `van_xuong`, `ta_phu`, `huu_bat`, `hoa_tinh`, `linh_tinh`, `loc_ton:menh`, or `kinh_duong:menh` (`閑宮`) until an explicit Owner decision on `OD-SUPBR-EXT-01` adopts a pinned secondary brightness profile.
     - **M6 Synthesis Gate (`KA-07`):** None of the `8` Batch C cohorts may be consumed as released M6 synthesis evidence while `publication: "WITHHELD"` and `registeredInV3Release: false`.
5. **Next Implementation Task, Dependencies, Acceptance Criteria & Downstream Owner:**
   - **Downstream Owner:** **Anti 3** (`KA-06` cross-school golden-chart verification & `KA-07` M6 synthesis gate enforcement).
   - **Acceptance Criteria:** Anti 3 consumes [tier1-supbr-c-audit.v1.json](./tier1-supbr-c-audit.v1.json) as the read-only Sub-Wave C1/C2 reference for Batch C, preserves `UNRESOLVED` on `kinh_duong` Four-Sheng (`3, 6, 9, 12`) and `da_la` Four-Zheng (`1, 4, 7, 10`) geometries, and keeps all `8` Batch C units excluded from M6 released-unit synthesis until Anti 1 completes post-adoption registration and `b3-release-policy/3` release.
