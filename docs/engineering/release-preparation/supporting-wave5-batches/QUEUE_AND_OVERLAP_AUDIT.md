# Wave 5 Supporting-Star Dependency Queue, Contract-Subset & Sibling/V3 Overlap Audit

> **Status:** `PENDING_CONTRACT_ADOPTION_INERT` (`registeredInV3Release: false`, `interpretationAllowed: false`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`).
> **Canonical Machine Queue:** [dependency-queue.v1.json](./dependency-queue.v1.json) (`schema: "b3.supporting-wave5-dependency-queue/1"`, baseline `main` `af2cc7a069679415c1312e4d3adc02ca47268c2c`).
> **Companion Index:** [README.md](./README.md) | **Verification Suite:** [supportingWave5Queue.test.mjs](../../../../backend/test/supportingWave5Queue.test.mjs).

---

## 1. Executive Census & Inventory Reconciliation (`99` Cohorts / `94` Distinct Cells)

All counts in [dependency-queue.v1.json](./dependency-queue.v1.json) are deterministically derived from the `9` read-only prepared cohort bundles, [census-wave14.generated.json](../../supporting-campaign/contextual-wave-14/census-wave14.generated.json), [v3-release.v1.json](../../../../backend/src/knowledge/v3Release/v3-release.v1.json), and [supporting-star-release.v1.json](../../../../backend/src/knowledge/stars/supporting-star-release.v1.json):

| Metric | Verified Count | Reconciliation Formula / Invariant |
| --- | :---: | --- |
| Total inventory cells (`79 × 12`) | `948` | `473` `SOURCE_RESEARCHED` + `475` `NO_SOURCE` (`corpusExhaustedAtCurrentBaseline: true`, `0` fabricated cells) |
| Canonical supporting general-star records | `79 / 79` | All `14` distinct `starId`s in the `99` cohorts are `released` in `supporting-star-release.v1.json`; contextual substitution is strictly forbidden (`OD-UX-01`) |
| Registered supporting contextual V3 candidates | `16` (`15` cells) | `15` `released` across `14` cells + `1` `withheld` (`P2:loc_ton:dien_trach:1`, `HOLD_DO_NOT_SUBMIT`) |
| Total prepared `INERT` cohorts | **`99`** | `13` (`supctx`) + `6` (`supctx-next-6`) + `7` (`supbr`) + `4` (`supgrp`) + `17` (`supset`) + `0` (`wave4`) + `2` (`wave13`) + `38` (`wave14`) + `12` (`wave15`) |
| Distinct prepared cells | **`94`** | `81` `SOURCE_READY` + `11` `BLOCKED_WITH_EVIDENCE` + `2` V3-overlap cells (`loc_ton:dien_trach`, `dia_kiep:menh`) |
| Multi-cohort prepared cells | **`4`** (`9` cohorts) | `loc_ton:dien_trach` (`3`), `thien_ma:phu_the` (`2`), `ta_phu:tai_bach` (`2`), `huu_bat:tai_bach` (`2`) -> `90 × 1 + 3 × 2 + 1 × 3 = 99` |
| Cross-batch cell splits | **`0`** | Every multi-cohort cell stays wholly inside a single batch (`9+9+8+8+7+10+7+8+8+7+7+4+2 = 94` cells) |
| Clean cohorts (`hasUnresolvedLeaf: false`) | **`52`** | `42` (`batch-a`..`batch-e`) + `7` (`batch-k`) + `3` (`loc_ton:dien_trach:2..4` in `batch-m`) |
| Extended-blocker cohorts (`hasUnresolvedLeaf: true`) | **`47`** | `40` (`batch-f`..`batch-j`) + `6` (`batch-l`) + `1` (`dia_kiep:menh:1` in `batch-m`) |
| Positive-match vs all-host fail-closed under all 4 contracts | **`57` / `42`** | `52` clean + `5` `or`-branching partial-match cohorts = `57` positive-match (`54` cells); `47 - 5 = 42` fail closed `UNRESOLVED` on every host match |
| Real `ENGINE_CAST` witness evaluations | **`369`** | `361` `engineCastControls` + `8` `supplementalNegativeControls` (`100%` `UNRESOLVED` under live `AUTHORITY_V2`) |
| Unprepared `SOURCE_READY` cells (`99 - 81`) | **`18`** | Accounted in [source-ready-30-disposition.json](../supporting-wave15-prepared-cohorts/source-ready-30-disposition.json): `11` Tân Biên `OD-SRC-TB-01` + `6` pre-`J2:553` `Mệnh` multi-verse essays + `1` temporal `MDC-D7/1` (`dau_quan:quan_loc`) |

---

## 2. Exact Per-Cohort Contract Subsets & 16-Subset `closeDecisions()` Unlock Matrix (`KA-03`)

### 2.1 Minimal Transitive Contract Subsets Across the `99` Cohorts

**Critical `KA-03` Principle — Not Every Cohort Requires Every Contract:**
Each cohort is gated strictly on its own `p2Unit.requiredDecisions` plus `closeDecisions()` prerequisite closure (`MDC-SUPSET/1#SUP-JI` and `MDC-SUPSET/1#SUP-SISHA` require `MDC-SUPCTX/1#SUP-ZONE`, and `MDC-SUPSET/1#SUP-SHA` requires `MDC-SUPSET/1#SUP-SISHA` -> `MDC-SUPCTX/1#SUP-ZONE`). Notably:
- **`0 / 99` individual cohorts require all four contracts (`MDC-SUPCTX/1 + MDC-SUPBR/1 + MDC-SUPGRP/1 + MDC-SUPSET/1`) simultaneously.**
- **Transitive prerequisite catch (`P2:dia_kiep:menh:1`):** `P2:dia_kiep:menh:1` declares `requiredDecisions: ["MDC-SUPSET/1#SUP-JI"]` (`declaredContracts: ["MDC-SUPSET/1"]`), which transitively requires `MDC-SUPCTX/1#SUP-ZONE` under `closeDecisions()`, giving `requiredContracts: ["MDC-SUPCTX/1", "MDC-SUPSET/1"]`.

| Exact Transitive Contract Subset (`requiredContracts`) | Cohorts | Distinct Cells | Representative Batches |
| --- | :---: | :---: | --- |
| `MDC-SUPCTX/1` | `30` | `29` | `batch-a` (`9`), `batch-b` (`9`), `batch-f` (`10`), `batch-m` (`loc_ton:dien_trach:2..3`) |
| `MDC-SUPBR/1` | `5` | `5` | `batch-c` (`da_la:menh:1`, `kinh_duong:no_boc:1`, `kinh_duong:quan_loc:1`, `kinh_duong:tai_bach:1`) + `batch-g` (`van_khuc:dien_trach:1`) |
| `MDC-SUPBR/1 + MDC-SUPCTX/1` | `10` | `10` | `batch-c` (`4` clean dual-gated units) + `batch-g` (`6` ext-gated dual-gated units) |
| `MDC-SUPGRP/1` | `4` | `4` | `batch-k` (`thien_khoc:menh:1`, `thien_hu:menh:1`, `thien_khoc:phu_mau:1`, `thien_hu:phu_mau:1`) |
| `MDC-SUPCTX/1 + MDC-SUPGRP/1` | `6` | `6` | `batch-k` (`van_xuong:huynh_de:1`, `van_khuc:huynh_de:1`) + `batch-l` (`ta_phu/huu_bat:phu_the:1`, `ta_phu/huu_bat:tai_bach:1`) |
| `MDC-SUPCTX/1 + MDC-SUPSET/1` | `37` | `35` | `batch-d` (`8`), `batch-e` (`4`), `batch-h` (`8`), `batch-i` (`8`), `batch-j` (`7`), `batch-m` (`dia_kiep:menh:1`, `loc_ton:dien_trach:4`) |
| `MDC-SUPBR/1 + MDC-SUPCTX/1 + MDC-SUPSET/1` | `5` | `5` | `batch-e` (`da_la:no_boc:1`, `da_la:phuc_duc:1`, `da_la:thien_di:1`, `kinh_duong:thien_di:1`) + `batch-k` (`van_khuc:phuc_duc:1`) |
| `MDC-SUPCTX/1 + MDC-SUPGRP/1 + MDC-SUPSET/1` | `2` | `2` | `batch-l` (`ta_phu:tai_bach:2`, `huu_bat:tai_bach:2`) |
| `MDC-SUPBR/1 + MDC-SUPCTX/1 + MDC-SUPGRP/1 + MDC-SUPSET/1` | **`0`** | **`0`** | None — zero individual cohorts require all 4 contracts |
| **Total** | **`99`** | **`94`*** | (*`loc_ton:dien_trach` spans `SUPCTX` [`:2,:3`] and `SUPCTX+SUPSET` [`:4`]; `ta_phu/huu_bat:tai_bach` span `SUPCTX+SUPGRP` [`:1`] and `SUPCTX+SUPGRP+SUPSET` [`:2`]) |

### 2.2 Complete 16-Subset `closeDecisions()` Unlock Table

Verified identically against [unlock-simulation-wave15.json](../../../planning/adoption/pending/MDC-SUP-ALL/unlock-simulation-wave15.json):

| Mask | Adopted Contracts | Effective Active Keys (`closeDecisions`) | Gate-Unlocked Cohorts / Cells | Positive-Match Cohorts / Cells | All-Host Fail-Closed Cohorts |
| :---: | --- | :---: | :---: | :---: | :---: |
| `0` | `[]` (Live `AUTHORITY_V2`) | `0` | `0 / 0` | `0 / 0` | `0` |
| `1` | `MDC-SUPCTX/1` | `4` | `30 / 29` | `21 / 20` | `9` |
| `2` | `MDC-SUPBR/1` | `1` | `5 / 5` | `4 / 4` | `1` |
| `3` | `MDC-SUPCTX/1 + MDC-SUPBR/1` | `5` | `45 / 44` | `31 / 30` | `14` |
| `4` | `MDC-SUPGRP/1` | `1` | `4 / 4` | `4 / 4` | `0` |
| `5` | `MDC-SUPCTX/1 + MDC-SUPGRP/1` | `5` | `40 / 39` | `27 / 26` | `13` |
| `6` | `MDC-SUPBR/1 + MDC-SUPGRP/1` | `2` | `9 / 9` | `8 / 8` | `1` |
| `7` | `MDC-SUPCTX/1 + MDC-SUPBR/1 + MDC-SUPGRP/1` | `6` | `55 / 54` | `37 / 36` | `18` |
| `8` | `MDC-SUPSET/1` alone (`SUP-ZONE` missing -> dropped) | `0` | `0 / 0` | `0 / 0` | `0` |
| `9` | `MDC-SUPCTX/1 + MDC-SUPSET/1` | `7` | `67 / 64` | `36 / 33` | `31` |
| `10` | `MDC-SUPBR/1 + MDC-SUPSET/1` (`SUPSET` dropped) | `1` | `5 / 5` | `4 / 4` | `1` |
| `11` | `MDC-SUPCTX/1 + MDC-SUPBR/1 + MDC-SUPSET/1` (Trio) | `8` | **`87 / 84`** | `51 / 48` | `36` |
| `12` | `MDC-SUPGRP/1 + MDC-SUPSET/1` (`SUPSET` dropped) | `1` | `4 / 4` | `4 / 4` | `0` |
| `13` | `MDC-SUPCTX/1 + MDC-SUPGRP/1 + MDC-SUPSET/1` | `8` | `79 / 74` | `42 / 39` | `37` |
| `14` | `MDC-SUPBR/1 + MDC-SUPGRP/1 + MDC-SUPSET/1` (`SUPSET` dropped) | `2` | `9 / 9` | `8 / 8` | `1` |
| `15` | **`MDC-SUP-ALL` (All 4 Contracts)** | **`9`** | **`99 / 94`** | **`57 / 54`** | **`42`** |

> **Why Subset 11 (`SUPCTX + SUPBR + SUPSET`) unlocks `84` cells (`81` `SOURCE_READY` + `3` non-`SOURCE_READY`):** Beyond all `81` prepared `SOURCE_READY` cells, Subset 11 also satisfies the decision-key gates of `loc_ton:dien_trach` (`REGISTERED_WITHHELD` successor trio), `dia_kiep:menh` (`RELEASED` sibling cell), and `van_khuc:phuc_duc` (`BLOCKED_WITH_EVIDENCE` `W1_NAJ` restoration in `batch-k`, which needs `SUPBR + SUPCTX + SUPSET` rather than `SUPGRP`).

---

## 3. Sibling Cohort & Public V3 Overlap Audit (`5` Audited Cells)

Across the `94` prepared cells, `89` cells contain a single prepared cohort with zero V3 overlap (`overlapDisposition: "NONE"`). The remaining **`5` cells** (`4` multi-cohort cells + `1` single-cohort V3-sibling cell) are audited below for regime disjointness, limb complementarity, and non-duplication:

### 3.1 Public V3 Overlap Cells (`2` Cells, `4` Cohorts — Isolated in `batch-m-v3-sibling-successors`)

1. **`loc_ton:dien_trach` (`REGISTERED_WITHHELD` Successor Decomposition — `3` Prepared Cohorts vs `1` Withheld V3 Unit):**
   - **Existing V3 Candidate:** `P2:loc_ton:dien_trach:1` (`v3u-UDI6bG9jX3RvbjpkaWVuX3RyYWNoOjE`, `publication: "withheld"`, `HOLD_DO_NOT_SUBMIT` due to omitted adverse tail limb on `J2:783`).
   - **Prepared Successors (`supersedes: "P2:loc_ton:dien_trach:1"`):**
     - `P2:loc_ton:dien_trach:2` ([supctx-prepared-cohorts.json](../supporting-toan-thu-wave3-supctx-prepared/supctx-prepared-cohorts.json), `FAVOURABLE`): encodes the base limb (`祿存田園多旺自置`) with `supctx_zone_tail` (`verb: "gia"`, `mode: "exclusion"` on the 6 malefics). Requires `MDC-SUPCTX/1` (`SUP-EX1`, `SUP-ZONE`).
     - `P2:loc_ton:dien_trach:3` ([supctx-prepared-cohorts.json](../supporting-toan-thu-wave3-supctx-prepared/supctx-prepared-cohorts.json), `UNFAVOURABLE`): encodes the adverse malefic-tail limb (`加羊陀火鈴空劫田宅少`) with `supctx_zone_tail` (`verb: "gia"`, `mode: "adverse_only"`). Requires `MDC-SUPCTX/1` (`SUP-EX1`, `SUP-ZONE`).
     - `P2:loc_ton:dien_trach:4` ([supset-prepared-cohorts.json](../supporting-toan-thu-wave3-supset-prepared/supset-prepared-cohorts.json), `FAVOURABLE`): encodes the middle auspicious-trine limb (`會吉星承祖業榮昌`) with `supset_ji` (`verb: "hoi"`, `mode: "condition"`, self-excluding `loc_ton` on wider arm) + `supctx_zone_tail` (`verb: "gia"`, `mode: "exclusion"`). Requires `MDC-SUPCTX/1 + MDC-SUPSET/1` (`SUP-EX1`, `SUP-ZONE`, `SUP-JI`).
   - **Regime Soundness:** `:3` (`adverse_only`) is **strictly mutually exclusive** with both `:2` and `:4` (`SUP-EX1` `EXCLUDED` whenever any of the 6 malefics occupies `dien_trach`). When `loc_ton` occupies `dien_trach` without host malefics, `:2` holds as the base reading and `:4` co-holds strictly when `JI-B'` auspicious stars also join without triggering wider-arm/outside-host uncertainty. `P2:loc_ton:dien_trach:1` must never be submitted for editorial review.

2. **`dia_kiep:menh` (`RELEASED` Sibling Separation — `1` Prepared Cohort vs `1` Released V3 Unit):**
   - **Existing V3 Candidate:** `P2:dia_kiep:menh:2` (`v3u-UDI6ZGlhX2tpZXA6bWVuaDoy`, `publication: "released"`, digest `82d4a3f07891...`), encoding only the standalone female-specific `J2:503` clause (`native_sex: "female"`) and explicitly disclosing in `relationNoticeVi`: *"Đoạn chung về Địa Kiếp ở cung Mệnh được giữ ở một mục riêng."*
   - **Prepared Sibling:** `P2:dia_kiep:menh:1` ([supset-prepared-cohorts.json](../supporting-toan-thu-wave3-supset-prepared/supset-prepared-cohorts.json), `UNFAVOURABLE`), encoding the general pre-`J2:553` `J2:499 + J2:502` star essay (`地劫火...有吉禍輕...`) with explicit fail-closed `{ op: "unresolved", operand: "ESSAY_BEFORE_J2_553_SCOPE" }` and `{ op: "unresolved", operand: "TAIL_VERB_HUU" }` leaves.
   - **Regime Soundness:** Zero prose overlap (`J2:503` female-specific verse vs `J2:499/502` general star essay, cleaned in `AUDIT_2026-11-16` via `j2_503UncitedRemoved: true`), and `P2:dia_kiep:menh:1` remains fail-closed `UNRESOLVED` until both `ESSAY_BEFORE_J2_553_SCOPE` and `TAIL_VERB_HUU` (`OD-SUP-VERB-HAO-01`) are ruled.

### 3.2 Intra-99 Multi-Cohort Prepared Cells Without V3 Overlap (`3` Cells, `6` Cohorts)

1. **`thien_ma:phu_the` (`2` Cohorts in `batch-e-supset-and-trio-ready` — Distinct Primary Sources & Disjoint Operand Sets):**
   - `P2:thien_ma:phu_the:1` (`source: "J3"`, `J3:518 + J2:516`, `MIXED`): encodes `天馬四生妻宮富貴還當封贈` + `加殺不美` via `supset_sha` (`verb: "gia"`, `mode: "exclusion"`), gated on `MDC-SUPCTX/1#SUP-ZONE`, `MDC-SUPSET/1#SUP-SISHA`, `MDC-SUPSET/1#SUP-SHA`, plus registration blocker `J3_LOCATOR_SUPPORT`.
   - `P2:thien_ma:phu_the:2` (`source: "NAJ_W1"`, `v2_f0006` col 6 restoration `w1_juan4_restorations_wave13.txt#L35`, `FAVOURABLE`): encodes `天馬坐妻宮必主得妻才加吉星同主貴美夫婦` via `supset_ji` (`verb: "gia"`, `mode: "condition"`, self-excluding `thien_ma`), separating standalone `天馬` from the Qing `DJ2:598` `天魁天鉞` column-fusion corruption, gated on `MDC-SUPCTX/1#SUP-ZONE`, `MDC-SUPSET/1#SUP-JI`, plus `W1_PRIMARY_PLATE_NOT_HUMAN_VERIFIED` and `W1_SCOPE_OUTSIDE_J2_553_847`.
2. **`ta_phu:tai_bach` (`2` Cohorts in `batch-l-supgrp-blocked-ext` — Base vs Middle Limb Under `CO_HOST_ONLY`):**
   - `P2:ta_phu:tai_bach:1` (`J2:655` base limb `左輔右弼，諸宮富足`): `supgrp_cohost([ta_phu, huu_bat])` + `supctx_zone_tail` (`6` malefics) + `unresolved("HAO_KY_IDENTITY")`.
   - `P2:ta_phu:tai_bach:2` (`J2:655` middle limb `會諸吉星得貴人財`): adds `supset_ji` (`verb: "hoi"`, `mode: "condition"`, `cohostStarIds: ["ta_phu", "huu_bat"]` mandatory pair self-exclusion) + `supctx_zone_tail` + `unresolved("HAO_KY_IDENTITY")`.
3. **`huu_bat:tai_bach` (`2` Cohorts in `batch-l-supgrp-blocked-ext` — Symmetric Partner Under `CO_HOST_ONLY`):**
   - `P2:huu_bat:tai_bach:1` (base limb) and `P2:huu_bat:tai_bach:2` (middle `supset_ji` limb with `cohostStarIds: ["ta_phu", "huu_bat"]` self-exclusion), both fail-closed on `unresolved("HAO_KY_IDENTITY")`.

---

## 4. Branch-Scoped vs All-Host Unresolved Leaves & Non-`J2` Locator Gates (`KA-04`)

### 4.1 Five `or`-Branching Partial-Match Cohorts (`hasUnresolvedLeaf: true` & Positive `MATCH` Witness)
Among the `47` cohorts carrying `op: "unresolved"` leaves, **`5` cohorts** in `batch-f`, `batch-g`, and `batch-h` use `op: "or"` regime splits where the cleanly supported branch already evaluates to `MATCH` on verified positive `ENGINE_CAST` controls under `MDC-SUP-ALL`, while the contested branch fails closed `UNRESOLVED`:
1. `P2:linh_tinh:huynh_de:1` (`batch-f-supctx-ext-gated`) — adverse tail limb matches cleanly while clean `寅` / non-`寅` limbs fail closed on `BRIGHTNESS_NO_J2_TABLE`.
2. `P2:van_khuc:quan_loc:1` (`batch-g-supbr-ext-gated`) — `入廟`/`旺地` solo/trine limbs match cleanly while `陷宮` co-star limb fails closed on `COSTAR_RELATION_SCOPE`.
3. `P2:van_khuc:tat_ach:1` (`batch-g-supbr-ext-gated`, one of the `5` `HANDOFF_ANTI_2_WAVE3` Trio cells) — `["入廟","旺地","得地","和平"]` branch matches cleanly while `陷地` branch fails closed on `CLAUSE_ATTACHMENT_OPEN`.
4. `P2:hoa_tinh:no_boc:1` (`batch-h-supset-ext-gated-1`) — adverse solo limb matches cleanly while `見吉星` verb/attachment limb fails closed.
5. `P2:linh_tinh:dien_trach:1` (`batch-h-supset-ext-gated-1`) — adverse `空劫` limb matches cleanly while `入廟有吉星` limb fails closed on `BRIGHTNESS_NO_J2_TABLE` / `TAIL_VERB_YOU_UNRESOLVED`.

The remaining **`42` unresolved-leaf cohorts** place `op: "unresolved"` on every host-matching path (across `22` distinct unresolved keys mapped to `OD-SUPBR-EXT-01`, `OD-SUP-VERB-HAO-01`, and `OD-SUP-THAN-01`), guaranteeing `UNRESOLVED` on all host-present non-excluded charts until `SUP-EXT-BLOCKERS` decisions are adopted.

### 4.2 Non-`J2` Source Families & Registration Locator Gates (`7` Cohorts)
- **`TOAN_THU_WIKISOURCE_J1` (`4` cohorts in `batch-k-supgrp-cohost-ready`):** `P2:thien_khoc:menh:1`, `P2:thien_hu:menh:1`, `P2:thien_khoc:phu_mau:1`, `P2:thien_hu:phu_mau:1` (`gate: "PENDING_SUPGRP_ADOPTION"`, backed by `8` supplemental solo-counterpart negative controls).
- **`J3` (`1` cohort in `batch-e-supset-and-trio-ready`):** `P2:thien_ma:phu_the:1` (`extraRegistrationBlockers: ["J3_LOCATOR_SUPPORT", "SUPCTX_ESSAY_J3_SCOPE_NOTE"]`).
- **`NAJ_W1` / `W1_NAJ` (`2` cohorts):** `P2:thien_ma:phu_the:2` in `batch-e` (`["W1_PRIMARY_PLATE_NOT_HUMAN_VERIFIED", "W1_SCOPE_OUTSIDE_J2_553_847"]`) and `P2:van_khuc:phuc_duc:1` in `batch-k` (`["W1_V2_F0025_PRIMARY_RESTORATION", "W1_BRIGHTNESS_TABLE_CROSS_CHECK", "SUPCTX_W1_RESTORATION_SCOPE"]`).

### 4.3 Editorial & Policy Readiness Across All `99` Cohorts
Every cohort in [dependency-queue.v1.json](./dependency-queue.v1.json) passes all pre-submission B3 editorial gates (`OD-INTERP-01`, `OD-INTERP-02`, `OD-UX-01`, `OD-H5`):
- `8/8` non-empty Vietnamese editorial fields (`paragraphs`, `conditionVi`, `exclusionVi`, `cautionVi`, `detailVi`, `relationNoticeVi`, `attributionVi`, `sourceDisclosureVi`).
- `0` Han characters (`/[\u4e00-\u9fff]/`), `0` internal contract/line code leaks, and `0` `personalPredictionHits` across all `99 × 8` editorial fields.
- `sectionNoticeProblem === null` on every `phu_mau` and `tu_tuc` cohort, and `j2_604NoticeProblem === null` on every `tu_tuc` cohort.

---

## 5. Structured Five-Point Three-Anti Handoff Records

### 5.1 Handoff `Anti 2 -> Anti 1` (`KA-03` Batch Queue & Release Integration)

1. **Source Anti, Target Anti, Related PRs & Exact Commit SHA:**
   - **Source:** **Anti 2** (branch `anti2/wave5-dependency-queue-audit`) -> **Target:** **Anti 1** (`KA-01` / `KA-03` / `KA-09` canonical integration owner).
   - **Exact Baseline Main Commit SHA:** `af2cc7a069679415c1312e4d3adc02ca47268c2c` (`origin/main` `af2cc7a0`; upstream PRs `#727`, `#728`, `#730`, `#733`, `#734`, `#735`, `#737`, `#758`).
2. **Scope, Owned Files, Designated Integration Writer & Completed Status:**
   - **Owned Files (this PR):** `docs/engineering/release-preparation/supporting-wave5-batches/README.md`, `docs/engineering/release-preparation/supporting-wave5-batches/QUEUE_AND_OVERLAP_AUDIT.md`, `docs/engineering/release-preparation/supporting-wave5-batches/dependency-queue.v1.json`, `backend/test/supportingWave5Queue.test.mjs` (sibling Anti 2 PRs materialize `batch-a-supctx-ready-1/batch.v1.json` .. `batch-m-v3-sibling-successors/batch.v1.json`).
   - **Designated Integration Writer:** **Anti 1** exclusively writes `v3-release.v1.json`, `docs/knowledge/releases/**`, `adoptionPins*.json`, and `AUTHORITY_V2` scope files.
   - **Status:** Complete `99`-cohort / `94`-cell queue & overlap audit verified; all `99` cohorts remain `PENDING_CONTRACT_ADOPTION_INERT` (`registeredInV3Release: false`, `interpretationAllowed: false`).
3. **Evidence, Source References/Digests, Tests, Witnesses & Unrun Checks:**
   - **Evidence & Digests:** Bound to the `9` prepared cohort bundles, `derived-juan2.txt` / `derived-juan3.txt` / `w1_juan4_restorations_wave13.txt` / `TOAN_THU_WIKISOURCE_J1` SHA-256 digests, `census-wave14.generated.json` (`473/948` `SOURCE_RESEARCHED`, `475` `NO_SOURCE`), `v3-release.v1.json`, and `supporting-star-release.v1.json`.
   - **Tests & Witnesses:** `361` primary `ENGINE_CAST` controls + `8` supplemental `SUPGRP` negative controls verified fail-closed (`UNRESOLVED`) under live `AUTHORITY_V2` and verified across all `16` `closeDecisions()` contract subsets; `node --test backend/test/supportingWave5Queue.test.mjs` and `node scripts/check-doc-links.mjs` `PASS`.
   - **Unrun Checks (`NOT_RUN`):** Full backend test suite, full frontend suite, browser E2E, hosted CI, Docker/deployment (`DEFERRED`), and post-adoption `b3-release-policy/3` AI editorial reviews (`REVIEW_NOT_PERFORMED`).
4. **Remaining Blockers, Source Authentication / Rights Limitations & Exact Required Owner Decisions:**
   - **For This Preparation:** **None for this preparation.**
   - **For Downstream Canonical Registration & Release:** Applicable per-batch subset of `MDC-SUPCTX/1`, `MDC-SUPBR/1`, `MDC-SUPGRP/1`, `MDC-SUPSET/1` on `AUTHORITY_V2` (`KA-01`); non-`J2` locator/plate verification on `P2:thien_ma:phu_the:1`, `P2:thien_ma:phu_the:2`, and `P2:van_khuc:phuc_duc:1`; extended-blocker decisions (`OD-SUPBR-EXT-01`, `OD-SUP-VERB-HAO-01`, `OD-SUP-THAN-01`) for the `47` unresolved-leaf cohorts; `OD-SRC-TB-01` local PDF rebuild for the `11` unprepared Tân Biên `SOURCE_READY` cells; two independent digest-bound `default`-tier Gemini editorial approvals per candidate (`OD-REV-DEFAULT-AGY-01`). `sourceAuthentication` and `rights` remain `"UNRESOLVED"`; Class D IP remains excluded; `P2:loc_ton:dien_trach:1` remains `HOLD_DO_NOT_SUBMIT`.
5. **Next Implementation Task, Dependencies, Acceptance Criteria & Downstream Owner:**
   - **Downstream Owner:** **Anti 1**.
   - **Next Task & Acceptance Criteria:** Consume `dependency-queue.v1.json` + sibling `batch-*/batch.v1.json` manifests immediately after any `KA-01` `AUTHORITY_V2` pin update, run post-adoption preflight on unlocked Tier 1 / Tier 3 / Tier 5 clean cohorts (`batch-a`..`batch-e`, `batch-k`, and `loc_ton:dien_trach:2..4`), register `WITHHELD` candidates in `v3-release.v1.json`, run eligible editorial reviews, and verify matching/non-matching/uncertain HTTP & React serving (`KA-09`).

---

### 5.2 Handoff `Anti 2 <-> Anti 3` (`KA-04` Supporting Semantics, Discrepancies & Witnesses)

1. **Source Anti, Target Anti, Related PRs & Exact Commit SHA:**
   - **Bidirectional Flow:** **Anti 2** (branch `anti2/wave5-dependency-queue-audit`) `<->` **Anti 3** (`KA-06` school/structural engines & golden-chart corpus, `KA-07` M6 synthesis evidence, `KA-08` temporal pilot).
   - **Exact Baseline Main Commit SHA:** `af2cc7a069679415c1312e4d3adc02ca47268c2c` (`origin/main` `af2cc7a0`; upstream PRs `#727`, `#733`, `#734`, `#735`, `#758`).
2. **Scope, Owned Files, Designated Integration Writer & Completed Status:**
   - **Anti 2 Owned Scope:** `dependency-queue.v1.json`, `README.md`, `QUEUE_AND_OVERLAP_AUDIT.md`, `backend/test/supportingWave5Queue.test.mjs` (zero edits to `backend/src/`, preserving the `8`-importer lock in `backend/test/domainContractsTrust.test.mjs`).
   - **Anti 3 Owned Scope:** `backend/private/{trungChau60,phiTinh,integrationHub,formationsV3Ext,unifiedEvidenceV2}/` and golden-chart technical fixtures; **Anti 1** is sole writer for shared `backend/src/` synthesis/semantic files.
   - **Status:** Complete per-cohort `predicateOps`, `unresolvedKeys`, `witnessSummary`, and school/quarantine boundaries published in `dependency-queue.v1.json`.
3. **Evidence, Source References/Digests, Tests, Witnesses & Unrun Checks:**
   - **Evidence & Witnesses:** `99` `p2Unit` ASTs, `22` `unresolvedKeys`, `361 + 8 = 369` real `normalizedChartCastOf` witness evaluations, `FORBIDDEN_BRIGHTNESS_5` non-invocation proof, mandatory `SUPSET` host/co-host self-exclusion controls, and `508/508` `ta_phu`/`huu_bat` `phu_the` co-host geometry witness.
   - **Tests:** `node --test backend/test/supportingWave5Queue.test.mjs` (`PASS`).
   - **Unrun Checks (`NOT_RUN`):** Anti 3 private `integrationHub` comparative golden-chart sweep, full backend suite, and `KA-08` `MDC-D7/1` annual-pointer vectors.
4. **Remaining Blockers, Source Authentication / Rights Limitations & Exact Required Owner Decisions:**
   - **For This Preparation:** **None for this preparation.**
   - **Cross-Engine Semantic & School Guardrails:** Keep non-`J2` supporting brightness (`OD-SUPBR-EXT-01`), `耗忌` / Tứ Hóa cross-profile agreement (`OD-SUP-VERB-HAO-01` + `MDC-D3/1`), and annual `鬥君` / `飛天三殺` temporal pointers (`MDC-D7/1` + `OD-SUP-W1-LEADS-01`) strictly isolated from natal supporting predicates; enforce all `6` `#734` identity quarantines (`天空` = `dia_khong`, `兩重華蓋` != `hoa_cai`, `武曲寡宿` != `qua_tu`, `台輔`/`三台`/`八座` office terms, `an_quang`/`thien_quy` *Toàn Thư* prose silence, `dai_hao` != `tue_pha`) and Class D IP exclusion; `sourceAuthentication` and `rights` remain `"UNRESOLVED"`.
5. **Next Implementation Task, Dependencies, Acceptance Criteria & Downstream Owner:**
   - **Downstream Owners:** **Anti 3** (`KA-06` / `KA-07` / `KA-08`) and **Anti 2** (`KA-04`).
   - **Next Task & Acceptance Criteria:** Anti 3 validates `dependency-queue.v1.json` predicates and `369` witnesses against its golden-chart corpus inside `backend/private/` without exposing `WITHHELD`/`NOT_REGISTERED` units to M6 synthesis (`KA-07`), and reports any predicate/witness discrepancy back to Anti 2 with reproducible chart inputs.
