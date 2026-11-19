# SA-07 — Batch L/M Grouped-Star & V3 Sibling Successors Handoff (`10` Cohorts / `6` Cells)

> **Status:** `PENDING_CONTRACT_ADOPTION_INERT` (`publication: "WITHHELD"`, `registeredInV3Release: false`, `interpretationAllowed: false`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`).
> **State Boundary:** `RESEARCHED != AUTHORED != REGISTERED != REVIEWED != RELEASED != RUNTIME_AUTHORIZED != SERVED != DEPLOYED`. Nothing in this package adopts a domain contract, mutates `v3-release.v1.json`, submits or approves an editorial review, or serves public prose.
> **Canonical Audit Artifact:** [batch-lm-successors-audit.v1.json](./batch-lm-successors-audit.v1.json) (`schema: "b3.wave6-sa07-batch-lm-audit/1"`).
> **Automated Verification Suite:** [supportingWave6Sa07BatchLm.test.mjs](../../../../../backend/test/supportingWave6Sa07BatchLm.test.mjs).

---

## 1. Executive Mission & Inspected Baseline Artifacts

This package audits all **`10` cohorts across `6` distinct cells** in Wave 5 Batch L and Batch M for the Anti 2 Wave 6 Supporting-Star Knowledge Expansion Swarm:

1. **Batch L (`6` cohorts / `4` cells, `36` witness controls):** [batch-l-supgrp-blocked-ext/batch.v1.json](../../supporting-wave5-batches/batch-l-supgrp-blocked-ext/batch.v1.json) (`lfSha256: a7c1e908ddbec33234d8448725c394e67634bf895eb25502add4626534a7c641`).
2. **Batch M (`4` cohorts / `2` cells, `10` witness controls):** [batch-m-v3-sibling-successors/batch.v1.json](../../supporting-wave5-batches/batch-m-v3-sibling-successors/batch.v1.json) (`lfSha256: 876476a8f17dbd6ee1388477272ca5809a84bd4f71c708b3699cb2f992544ff3`).
3. **Canonical V3 Release Artifact (`213` candidates):** [v3-release.v1.json](../../../../../backend/src/knowledge/v3Release/v3-release.v1.json) (`lfSha256: 9a0c846e5a175f951dbb0ecaa9d9a657bc068568ff39846e98476677a149b93f`; Wave 5 `af2cc7a0` snapshot `fe23c3d823455a8476501eef6e7c53ae3dfb41335b60110bb48e9fe2959cf712`).
4. **Fast-Lane Preflight Validator (`KA-03`):** [preflight-supporting-batches.mjs](../../../../../scripts/release/preflight-supporting-batches.mjs).
5. **Queue & Overlap Baseline:** [supporting-wave5-batches/README.md](../../supporting-wave5-batches/README.md) and [QUEUE_AND_OVERLAP_AUDIT.md](../../supporting-wave5-batches/QUEUE_AND_OVERLAP_AUDIT.md).

---

## 2. Strict Coverage Accounting Separation (`netNewReleasedCellImpact`)

At baseline (`44800b32`), [v3-release.v1.json](../../../../../backend/src/knowledge/v3Release/v3-release.v1.json) registers `16` supporting contextual `P2` candidates across `15` cells: **`15` `RELEASED` units across `14/948` distinct cells**, plus **`1` `REGISTERED_WITHHELD` unit** (`P2:loc_ton:dien_trach:1`). Coverage accounting across the `6` cells (`10` cohorts) in Batch L and Batch M strictly separates net-new distinct cell coverage from intra-cell sibling additions:

| Cell | Batch | Prepared Cohort `unitId`s | Existing V3 Unit & Status | In Baseline `14/948` `RELEASED` Cells? | `netNewReleasedCellImpact` | Coverage Accounting & Gate Rule |
| --- | :---: | --- | --- | :---: | :---: | --- |
| `loc_ton:dien_trach` | Batch M | `P2:loc_ton:dien_trach:2`, `P2:loc_ton:dien_trach:3`, `P2:loc_ton:dien_trach:4` | `P2:loc_ton:dien_trach:1` (`withheld`, `HOLD_DO_NOT_SUBMIT`) | **No** (`REGISTERED_WITHHELD` only) | **`+1`** (`14/948 -> 15/948`) | Releasing `:2` + `:3` under `MDC-SUPCTX/1` alone (Sub-batch M1) or `:2` + `:3` + `:4` under `MDC-SUPCTX/1 + MDC-SUPSET/1` adds **`+1` net-new RELEASED cell** while keeping `:1` permanently `HOLD_DO_NOT_SUBMIT`. |
| `dia_kiep:menh` | Batch M | `P2:dia_kiep:menh:1` | `P2:dia_kiep:menh:2` (`released`, female-specific `J2:503` verse) | **Yes** (already in `14/948`) | **`+0`** (`14/948 -> 14/948`) | `:2` already covers `dia_kiep:menh` in `14/948`; `:1` (`J2:499,502`) is a general-scope sibling within an already-covered cell (`+0` distinct cell impact), gated on `MDC-SUPSET/1#SUP-JI` (`+ MDC-SUPCTX/1#SUP-ZONE`), `ESSAY_BEFORE_J2_553_SCOPE`, and `TAIL_VERB_HUU`. |
| `ta_phu:phu_the` | Batch L | `P2:ta_phu:phu_the:1` | None (`NOT_REGISTERED`) | **No** | **`+1`** (structural cell ceiling; `0` empirical `MATCH` charts) | `CO_HOST_ONLY` (`MDC-SUPGRP/1 + MDC-SUPCTX/1`), gated on `COSTAR_RELATION_SCOPE`, `TAIL_VERB_DONG`, and `508/508` `GEOMETRIC_DIA_KIEP_INVARIANT`. |
| `huu_bat:phu_the` | Batch L | `P2:huu_bat:phu_the:1` | None (`NOT_REGISTERED`) | **No** | **`+1`** (structural cell ceiling; `0` empirical `MATCH` charts) | `CO_HOST_ONLY` (`MDC-SUPGRP/1 + MDC-SUPCTX/1`), gated on `COSTAR_RELATION_SCOPE`, `TAIL_VERB_DONG`, and `508/508` `GEOMETRIC_DIA_KIEP_INVARIANT`. |
| `ta_phu:tai_bach` | Batch L | `P2:ta_phu:tai_bach:1`, `P2:ta_phu:tai_bach:2` | None (`NOT_REGISTERED`) | **No** | **`+1`** (`2` cohorts in `1` cell) | `CO_HOST_ONLY` (`MDC-SUPGRP/1 + MDC-SUPCTX/1` on `:1`; `+ MDC-SUPSET/1` on `:2`), gated on `HAO_KY_IDENTITY` (`OD-SUP-VERB-HAO-01`). |
| `huu_bat:tai_bach` | Batch L | `P2:huu_bat:tai_bach:1`, `P2:huu_bat:tai_bach:2` | None (`NOT_REGISTERED`) | **No** | **`+1`** (`2` cohorts in `1` cell) | `CO_HOST_ONLY` (`MDC-SUPGRP/1 + MDC-SUPCTX/1` on `:1`; `+ MDC-SUPSET/1` on `:2`), gated on `HAO_KY_IDENTITY` (`OD-SUP-VERB-HAO-01`). |
| **Total (`SA-07`)** | **Batches L & M** | **`10` Cohorts** | **`1` `withheld` + `1` `released` in V3** | **`1` cell in `14/948`, `5` cells outside** | **`+5` Net-New Distinct Cells (`+1` Batch M, `+4` Batch L)** | Immediate clean unlock on `MDC-SUPCTX/1`: **`+1` cell** (`loc_ton:dien_trach` via Sub-batch M1 `[:2, :3]`). |

---

## 3. Batch M Deep Audit: `loc_ton:dien_trach` Successors & `dia_kiep:menh` Sibling Boundary

### 3.1 `loc_ton:dien_trach` (`P2:loc_ton:dien_trach:2..4` on `J2:783`) — Regime Disjointness vs Co-Holding & Sub-Batch Sequencing

All three prepared cohorts decompose `J2:783` ([derived-juan2.txt](../../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt), line `783`, `sha256: b56f54f79ca3124c081ade6db8f529e99994f5ea751257cd724f4acc40ec8e92`) and declare `supersedes: "P2:loc_ton:dien_trach:1"`:

1. **`P2:loc_ton:dien_trach:1` (`v3u-UDI6bG9jX3RvbjpkaWVuX3RyYWNoOjE`) Immutability:**
   - Currently registered in [v3-release.v1.json](../../../../../backend/src/knowledge/v3Release/v3-release.v1.json) with `publication: "withheld"` (`v3InputContentDigest: 86518ce6ba096fe292b7fb314c170d28e2a03cc6c202cddab6fd538fecbe2e96`).
   - Permanently marked `HOLD_DO_NOT_SUBMIT` (`HOLD_DO_NOT_SUBMIT_WAVE3C_OMITTED_ADVERSE_LIMB`) because its Wave 3C prose omitted the adverse malefic tail limb. It must never be submitted for editorial review or promoted to `released`.
2. **Pairwise Regime Disjointness vs Co-Holding Rules:**
   - **`:2` vs `:3` (Strictly Mutually Exclusive & Structurally Disjoint under `MDC-SUPCTX/1`):**
     - `P2:loc_ton:dien_trach:2` (`FAVOURABLE` base limb) uses `supctx_zone_tail` (`verb: "gia"`, default `mode: "exclusion"`, `tailStars`: 6 malefics).
     - `P2:loc_ton:dien_trach:3` (`UNFAVOURABLE` adverse limb) uses `supctx_zone_tail` (`verb: "gia"`, `mode: "adverse_only"`, `tailStars`: same 6 malefics).
     - When any of the 6 malefics occupies `dien_trach` (witness `1986-01-01 h0 nam` at Mão), `:3` evaluates to `MATCH` and `:2` evaluates to `EXCLUDED` (`SUP_EX1_ADVERSE_TAIL_IN_HOST`). When `dien_trach` has `loc_ton` and no malefics in host or opposite (witness `1985-01-01 h4 nam` at Dần), `:2` evaluates to `MATCH` and `:3` evaluates to `NO_MATCH`. `arePredicatesStructurallyDisjoint(:2, :3)` is `true`.
   - **`:3` vs `:4` (Strictly Mutually Exclusive & Structurally Disjoint):**
     - `P2:loc_ton:dien_trach:4` (`FAVOURABLE` middle limb) also carries `supctx_zone_tail` (`verb: "gia"`, default `mode: "exclusion"` on the same 6 malefics) alongside `supset_ji` (`verb: "hoi"`, `mode: "condition"`, `hostStarId: "loc_ton"`, `cohostStarIds: []`).
     - Whenever `:3` evaluates to `MATCH` (host malefic present, e.g. witness `1984-03-01 h6 nam` with `loc_ton + thien_ma + dia_kiep` at Dần), `:4` evaluates to `EXCLUDED`. `arePredicatesStructurallyDisjoint(:3, :4)` is `true`.
   - **`:2` vs `:4` (Co-Holding Auspicious Limbs — Single-Batch Preflight Conflict):**
     - Both `:2` (base self-built property reading) and `:4` (middle ancestral-inheritance reading when `JI-B'` stars join in host) carry `supctx_zone_tail` in `exclusion` mode without a negative `supset_ji` exclusion leaf on `:2`.
     - Consequently, on any chart where `loc_ton` co-occupies `dien_trach` with at least one `SUPSET_JI_B_PRIME` star (`ta_phu`, `huu_bat`, `van_xuong`, `van_khuc`, `thien_khoi`, `thien_viet`, `thien_ma`) and zero 6-malefics in host/opposite — such as `:2`'s positive witness (`1985-01-01 h4 nam`, `loc_ton + thien_ma` at Dần) and `:4`'s positive witness (`1984-07-01 h16 nam`, `loc_ton + van_xuong + thien_ma` at Dần) — **both `:2` and `:4` simultaneously evaluate to `MATCH`** (`[":2": "MATCH", ":3": "NO_MATCH", ":4": "MATCH"]`).
     - Submitting `:2` and `:4` together in a single unsequenced batch triggers `NON_DISJOINT_SAME_CELL_SOURCE_CONFLICT` (and `MUTUALLY_EXCLUSIVE_CANDIDATE_CONFLICT` while `mutualExclusionGroup: "LOC_TON_DIEN_TRACH_J2_783_ALTERNATIVES"` remains set across all three alternatives).
3. **Sub-Batch M1 (`[:2, :3]`) & Sub-Batch M2 (`[:4]`) Sequencing Protocol for Anti 1:**
   - **Sub-Batch M1 (`["P2:loc_ton:dien_trach:2", "P2:loc_ton:dien_trach:3"]`):** Requires **only `MDC-SUPCTX/1`** (`MDC-SUPCTX/1#SUP-EX1`, `MDC-SUPCTX/1#SUP-ZONE`). When packaged as the selected `MDC-SUPCTX/1` regime (with `mutualExclusionGroup` resolved for the active pair), `preflightSupportingBatches` verifies **`0` validation errors and `0` intra-batch conflicts** (`0` `NON_DISJOINT_SAME_CELL_SOURCE_CONFLICT`, `0` `MUTUALLY_EXCLUSIVE_CANDIDATE_CONFLICT`), emitting only the expected V3 supersedence notice `V3_REGISTERED_WITHHELD_CELL_OVERLAP` against `P2:loc_ton:dien_trach:1`. Releasing Sub-Batch M1 immediately delivers the **`+1` net-new RELEASED cell** (`14/948 -> 15/948`).
   - **Sub-Batch M2 (`["P2:loc_ton:dien_trach:4"]`):** Requires **`MDC-SUPCTX/1 + MDC-SUPSET/1`** (`MDC-SUPSET/1#SUP-JI`). Sequenced after `MDC-SUPSET/1` adoption with explicit Anti 1 multi-limb co-serving authorization alongside `:2` (or predicate narrowing on `:2`), adding **`+0` additional distinct cells** (since `loc_ton:dien_trach` is already covered by M1).

### 3.2 `dia_kiep:menh` (`P2:dia_kiep:menh:1` vs Released `P2:dia_kiep:menh:2`)

- **Non-Overlapping Source Line Citations:**
  - `P2:dia_kiep:menh:1` binds strictly to `J2:499` (`lineSha256: 204b956f9ca66e9a70a4a36d9f8928fa635a3572173ab805c6855bcc8bb5e983`, general star essay) and `extraSourceLines[0]` at `J2:502` (`lineSha256: 178235444cc94a88555a5cb9affc9a5133548bf8792f66c50b2ffc3c843fd266`, general Mệnh verse).
  - Released `P2:dia_kiep:menh:2` (`v3u-UDI6ZGlhX2tpZXA6bWVuaDoy`, `contentDigest: 82d4a3f07891057ce6cc92929a03b445cc6fb85bbd37458d0f1e4a0e8192a166`) covers exclusively the standalone female-specific clause (`native_sex: "female"`, `lineSha256: eef7ff996251f897beb04938a8a2d6e4173bceb2ae39b8e95393ed14eeb8c70c`, located at line `503` of `derived-juan2.txt` and referenced as `v3SourceLine: "J2:500"` in the batch overlap metadata, with `j2_503UncitedRemoved: true` verified in Wave 3 cleanup).
  - Neither `J2:500` nor `J2:503` is cited in `P2:dia_kiep:menh:1`'s `sourceProvenance` or `sentenceMap`, and both units explicitly cross-reference their sibling separation in `relationNoticeVi`.
- **Fail-Closed Semantic Gates:**
  - `P2:dia_kiep:menh:1` declares `requiredDecisions: ["MDC-SUPSET/1#SUP-JI"]` (which transitively requires `MDC-SUPCTX/1#SUP-ZONE` via `closeDecisions()`) and embeds two unconditional `op: "unresolved"` leaves: `ESSAY_BEFORE_J2_553_SCOPE` and `TAIL_VERB_HUU` (`OD-SUP-VERB-HAO-01`).
  - Under both live `AUTHORITY_V2` and simulated full `MDC-SUP-ALL`, `P2:dia_kiep:menh:1` evaluates to `UNRESOLVED` on every host-present chart (`1984-01-07 h2 nam` at Tí) and `NO_MATCH` when `dia_kiep` is absent (`1984-01-01 h0 nam`).

---

## 4. Batch L Deep Audit: `ta_phu` / `huu_bat` Grouped Pairs (`CO_HOST_ONLY`)

All `6` cohorts in [batch-l-supgrp-blocked-ext/batch.v1.json](../../supporting-wave5-batches/batch-l-supgrp-blocked-ext/batch.v1.json) enforce `attributionMode: "JOINT_PAIR_COHOST_ONLY"` (`CO_HOST_ONLY` under `MDC-SUPGRP/1#SUP-GRP`) with `supgrp_cohost` requiring `stars: ["ta_phu", "huu_bat"]` in the target functional palace, and strictly obey `FORBIDDEN_BRIGHTNESS_5` (`0` `brightness` leaves and `0` `MDC-SUPBR/1#SUP-BR` declarations on `ta_phu` or `huu_bat`):

### 4.1 `phu_the` Co-Host Geometry Theorem (`508 / 508` Charts at `Mùi` / `Sửu`, Lunar Months `4` & `10`)

- **Audited Units:** `P2:ta_phu:phu_the:1` (`v3u-UDI6dGFfcGh1OnBodV90aGU6MQ`) and `P2:huu_bat:phu_the:1` (`v3u-UDI6aHV1X2JhdDpwaHVfdGhlOjE`) on `J2:595` (`sha256: 1d079b755659d574eab212496ee81255fb955d0687c0f356de2c8129def4ee12`).
- **Algebraic & Empirical Proof (`508 / 508` Co-Host Charts Across 60 Solar Years `1960..2019`):**
  1. `ta_phu` starts at **Thìn** (`branchId = 5`) and steps forward by `(anSaoMonth - 1)`; `huu_bat` starts at **Tuất** (`branchId = 11`) and steps backward by `(anSaoMonth - 1)`.
  2. The pair `ta_phu + huu_bat` can co-occupy the **same branch** if and only if:
     - **`anSaoMonth = 4` (Lunar Month 4):** both stars land at **Mùi** (`branchId = 8`), OR
     - **`anSaoMonth = 10` (Lunar Month 10):** both stars land at **Sửu** (`branchId = 2`).
  3. For the functional palace `phu_the` (which sits 2 branches counter-clockwise from `menh`) to fall at **Mùi (`8`)** in Month 4 or **Sửu (`2`)** in Month 10, `menh` is forced to **Dậu (`10`)** in Month 4 or **Mão (`4`)** in Month 10, which in both cases forces the birth hour branch to **Thân (`branchId = 9`, `hour = 15`)**.
  4. Because `dia_kiep` starts at **Hợi (`12`)** at Tí hour (`branchId = 1`) and advances forward by `(hourBranch - 1)`, a **Thân hour (`branchId = 9`)** chart **always places `dia_kiep` at Mùi (`branchId = 8`)**:
     - When `phu_the` is at **Mùi** (`anSaoMonth = 4`, e.g. witness `1984-05-03 h15 nu`), `dia_kiep` is in **Mùi (host palace)** -> `supctx_zone_tail` evaluates to **`EXCLUDED`** (`SUP_EX1_ADVERSE_TAIL_IN_HOST`) on `100%` of Mùi co-host charts.
     - When `phu_the` is at **Sửu** (`anSaoMonth = 10`, e.g. witness `1985-11-13 h15 nu`), `dia_kiep` is in **Mùi (opposite Quan Lộc palace)** -> `supctx_zone_tail` evaluates to **`UNRESOLVED`** (`OPPOSITE_ONLY`) on `100%` of Sửu co-host charts.
  5. Across all `508` `ta_phu + huu_bat` `phu_the` co-host charts in the 60-year sweep, **`0` charts evaluate to `MATCH`** under `MDC-SUPCTX/1 + MDC-SUPGRP/1`, even before reaching `{ op: "unresolved", operand: "COSTAR_RELATION_SCOPE" }` (`TAIL_VERB_DONG`).

### 4.2 `tai_bach` Base (`:1`) & Middle (`:2`) Cohorts — `HAO_KY_IDENTITY` & Mandatory Pair Self-Exclusion

- **Audited Units on `J2:655` (`sha256: aa310df3b02a0b9b35f2b0dab451ae4253630252e9c6943a3acd54e612fa64bc`):**
  - **Base Limb (`:1`):** `P2:ta_phu:tai_bach:1` and `P2:huu_bat:tai_bach:1` (`MDC-SUPCTX/1 + MDC-SUPGRP/1`, `7` witness controls each).
  - **Middle Auspicious Limb (`:2`):** `P2:ta_phu:tai_bach:2` and `P2:huu_bat:tai_bach:2` (`MDC-SUPCTX/1 + MDC-SUPGRP/1 + MDC-SUPSET/1`, `6` witness controls each).
- **`HAO_KY_IDENTITY` (`耗忌`) Fail-Closed Gate (`OD-SUP-VERB-HAO-01`):**
  - All `4` `tai_bach` units carry `{ op: "unresolved", operand: "HAO_KY_IDENTITY" }` because `J2:655` includes `耗忌` in its adverse tail (`加羊陀火鈴空劫耗忌，主成敗而不聚`).
  - On host-present co-host charts clean of the 6 malefics (witnesses `1985-05-25 h11 nam` without `hoa_ky`, `2012-05-20 h11 nam` with `hoa_ky` in host, and `1988-05-16 h11 nu` with `thien_viet` in host), evaluation deterministically halts at `UNRESOLVED` (`UNRESOLVED_OPERAND:HAO_KY_IDENTITY`), preventing false positives when Song Hao or Hóa Kỵ is present.
  - Stripping `HAO_KY_IDENTITY` in provisional pre-ratification verification (`provisionalPreHaoKyMatchVerification`) confirms that `unresolvedHostMatchCleanOfHaoKy` (`1985-05-25 h11 nam` on `:1`) and `unresolvedHostMatchJiCleanOfHaoKy` (`1988-05-16 h11 nu` on `:2`) immediately evaluate to `MATCH` with zero hidden blockers.
- **Mandatory Pair Self-Exclusion on Middle Limb (`:2`):**
  - Because `ta_phu` and `huu_bat` are themselves members of `SUPSET_JI_B_PRIME`, `P2:ta_phu:tai_bach:2` and `P2:huu_bat:tai_bach:2` both bind `cohostStarIds: ["ta_phu", "huu_bat"]` inside their `supset_ji` leaf (`selfExclusionApplied: true`).
  - On witness `noMatchCohostSelfExcluded` (`1961-11-10 h11 nam` at Sửu, where `ta_phu + huu_bat` co-occupy `tai_bach` with no other `JI-B'` star), both `:2` units deterministically evaluate to **`NO_MATCH` (`SELF_EXCLUDED`)** rather than self-satisfying `會諸吉星`.
- **Base (`:1`) vs Middle (`:2`) Co-Holding in `tai_bach`:**
  - Because `:1` and `:2` share `J2:655` in `ta_phu:tai_bach` and `huu_bat:tai_bach` without a negative `supset_ji` exclusion leaf on `:1`, `preflightSupportingBatches` flags `NON_DISJOINT_SAME_CELL_SOURCE_CONFLICT` when `:1` and `:2` are preflighted together. Once `OD-SUP-VERB-HAO-01` (`HAO_KY_IDENTITY`) is ratified, Anti 1 can sequence Sub-Batch L1 (`[:1]`, requiring `MDC-SUPCTX/1 + MDC-SUPGRP/1`) and Sub-Batch L2 (`[:2]`, adding `MDC-SUPSET/1#SUP-JI`) or authorize multi-limb co-serving.

---

## 5. Structured Five-Point Three-Anti Handoff Records

### 5.1 Handoff `Anti 2 -> Anti 1` (`KA-03` Batch L/M Preflight, Sub-Batch Sequencing & V3 Sibling Governance)

1. **Source Anti, Target Anti, Related PRs & Exact Commit SHA:**
   - **Source:** **Anti 2** (`SA-07` Batch L/M Grouped-Star & V3 Sibling Successors Engineer, branch `anti2/w6-sa07`).
   - **Target:** **Anti 1** (`KA-01` Authority & Pins, `KA-03` Canonical V3 Release Integration, `KA-09` Product/HTTP/React QA).
   - **Exact Baseline Main Commit SHA:** `44800b3285c63ea6795ba9c40c4e77f60150b6a2` (`44800b32`; upstream Wave 5 queue/batch baseline `af2cc7a0`).
2. **Scope, Owned Files, Designated Integration Writer & Completed Status:**
   - **Exclusively Owned Files (this PR):**
     1. `docs/engineering/release-preparation/supporting-wave6-expansion/sa07-batch-lm-successors/batch-lm-successors-audit.v1.json`
     2. `docs/engineering/release-preparation/supporting-wave6-expansion/sa07-batch-lm-successors/BATCH_LM_SUCCESSORS_HANDOFF.md`
     3. `backend/test/supportingWave6Sa07BatchLm.test.mjs`
   - **Designated Integration Writer:** **Anti 1** exclusively writes `backend/src/knowledge/v3Release/v3-release.v1.json`, `docs/knowledge/releases/**`, `adoptionPins.json`, `adoptionPins.v2.json`, and `AUTHORITY_V2` scope files.
   - **Completed Status:** All `10` cohorts / `6` cells across Batch L and Batch M audited and verified; all `10` cohorts remain `WITHHELD` and `NOT_REGISTERED` (`registeredInV3Release: false`, `interpretationAllowed: false`).
3. **Evidence, Source References/Digests, Tests, Witnesses & Unrun Checks:**
   - **Source & Digest Evidence:** Verified against [batch-l-supgrp-blocked-ext/batch.v1.json](../../supporting-wave5-batches/batch-l-supgrp-blocked-ext/batch.v1.json) (`sha256: a7c1e908...`), [batch-m-v3-sibling-successors/batch.v1.json](../../supporting-wave5-batches/batch-m-v3-sibling-successors/batch.v1.json) (`sha256: 876476a8...`), [derived-juan2.txt](../../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) (`J2:499`, `J2:502`, `J2:503`, `J2:595`, `J2:655`, `J2:783`), and [v3-release.v1.json](../../../../../backend/src/knowledge/v3Release/v3-release.v1.json) (`sha256: fe23c3d8...`).
   - **Witnesses & Focused Tests:** `46` real `normalizedChartCastOf` witness controls (`36` Batch L + `10` Batch M) verified `100%` `UNRESOLVED` under live `AUTHORITY_V2` and verified under simulated contract subsets; Sub-Batch M1 (`[:2, :3]`) clean preflight (`0` validation errors, `0` intra-batch conflicts) verified; `node --test backend/test/supportingWave6Sa07BatchLm.test.mjs` `PASS`.
   - **Unrun Checks (`NOT_RUN`):** Full backend test suite, full frontend suite, browser E2E, hosted CI, Docker/deployment (`DEFERRED` per Owner directive 2026-11-02), and post-adoption `b3-release-policy/3` AI editorial reviews (`REVIEW_NOT_PERFORMED`).
4. **Remaining Blockers, Source Authentication / Rights Limitations & Required Owner Decisions:**
   - **For This Audit & Handoff Preparation:** **None for this preparation.**
   - **For Downstream Canonical Registration & Release (`Anti 1`):**
     - **Sub-Batch M1 (`P2:loc_ton:dien_trach:2`, `P2:loc_ton:dien_trach:3` — `+1` net-new RELEASED cell):** Requires only `MDC-SUPCTX/1` (`SUP-EX1`, `SUP-ZONE`) adoption on `AUTHORITY_V2`, superseding `P2:loc_ton:dien_trach:1` (which stays permanently `HOLD_DO_NOT_SUBMIT`), plus two independent digest-bound `default`-tier Gemini editorial reviews.
     - **Sub-Batch M2 (`P2:loc_ton:dien_trach:4` — `+0` additional distinct cell):** Requires `MDC-SUPCTX/1 + MDC-SUPSET/1` (`SUP-JI`) plus Anti 1 multi-limb co-serving authorization alongside `:2` (or narrowing of `:2`).
     - **`P2:dia_kiep:menh:1` (`+0` net-new distinct cell):** Requires `MDC-SUPCTX/1#SUP-ZONE + MDC-SUPSET/1#SUP-JI` plus extended-blocker rulings on `ESSAY_BEFORE_J2_553_SCOPE` and `TAIL_VERB_HUU` (`OD-SUP-VERB-HAO-01`).
     - **Batch L (`ta_phu/huu_bat` at `phu_the` and `tai_bach` — `+4` net-new distinct cells ceiling):** `tai_bach` (`:1`, `:2`) requires `MDC-SUPCTX/1 + MDC-SUPGRP/1` (`+ MDC-SUPSET/1` on `:2`) plus `HAO_KY_IDENTITY` (`OD-SUP-VERB-HAO-01`); `phu_the` (`:1`) requires `COSTAR_RELATION_SCOPE` + `TAIL_VERB_DONG` (`OD-SUP-VERB-HAO-01`) and yields `0` empirical `MATCH` charts due to the `508/508` `dia_kiep` geometric invariant.
     - `sourceAuthentication` and `rights` remain `"UNRESOLVED"`.
5. **Next Implementation Task, Dependencies, Acceptance Criteria & Downstream Owner:**
   - **Downstream Owner:** **Anti 1**.
   - **Next Task & Acceptance Criteria:** Upon `MDC-SUPCTX/1` adoption in `KA-01`, intake Sub-Batch M1 (`P2:loc_ton:dien_trach:2` and `P2:loc_ton:dien_trach:3`) into `v3-release.v1.json` as `withheld` while keeping `P2:loc_ton:dien_trach:1` untouched as `withheld` (`HOLD_DO_NOT_SUBMIT`), run two independent `default`-tier Gemini editorial reviews (`gemini-4-carbon-high` / `gemini-4-hydrogen-high`), and promote `:2` and `:3` to `released` to advance public supporting contextual coverage from `14/948` to `15/948` cells.

---

### 5.2 Handoff `Anti 2 <-> Anti 3` (`KA-04` Grouped-Star Geometry, Pair Self-Exclusion & Sibling Boundary Semantics)

1. **Source Anti, Target Anti, Related PRs & Exact Commit SHA:**
   - **Bidirectional Flow:** **Anti 2** (`SA-07` Batch L/M audit, branch `anti2/w6-sa07`) `<->` **Anti 3** (`KA-06` school/structural engines & golden-chart corpus, `KA-07` M6 released-only synthesis, `KA-08` temporal pilot).
   - **Exact Baseline Main Commit SHA:** `44800b3285c63ea6795ba9c40c4e77f60150b6a2` (`44800b32`).
2. **Scope, Owned Files, Designated Integration Writer & Completed Status:**
   - **Anti 2 Owned Scope:** [batch-lm-successors-audit.v1.json](./batch-lm-successors-audit.v1.json), [BATCH_LM_SUCCESSORS_HANDOFF.md](./BATCH_LM_SUCCESSORS_HANDOFF.md), and [supportingWave6Sa07BatchLm.test.mjs](../../../../../backend/test/supportingWave6Sa07BatchLm.test.mjs) (`0` edits to `backend/src/`).
   - **Anti 3 Owned Scope:** Private comparative engines (`backend/private/**`) and M6/temporal bridges; **Anti 1** is sole writer for shared `backend/src/` files.
   - **Status:** Complete `10`-cohort semantic/witness audit published with deterministic `sha256` digests.
3. **Evidence, Source References/Digests, Tests, Witnesses & Unrun Checks:**
   - **Evidence & Witnesses:** `508/508` 60-year sexagenary cycle proof of the `ta_phu + huu_bat` `phu_the` co-host geometry theorem; `376`-chart sexagenary parity note and `cohostStarIds: ["ta_phu", "huu_bat"]` pair self-exclusion proof on `tai_bach:2`; `loc_ton:dien_trach:2..4` disjointness/co-holding witness matrix; `dia_kiep:menh:1` vs `:2` non-overlapping line proof (`J2:499,502` vs `J2:503`).
   - **Tests:** `node --test backend/test/supportingWave6Sa07BatchLm.test.mjs` (`PASS`).
   - **Unrun Checks (`NOT_RUN`):** Anti 3 private `integrationHub` comparative sweep and full backend test suite.
4. **Remaining Blockers, Source Authentication / Rights Limitations & Required Owner Decisions:**
   - **For This Preparation:** **None for this preparation.**
   - **Cross-Engine Guardrails:** Anti 3 must never synthesize `WITHHELD` / `NOT_REGISTERED` Batch L/M candidates or `P2:loc_ton:dien_trach:1` in M6 synthesis (`KA-07`), must preserve `P2:dia_kiep:menh:2`'s female-only scope (`native_sex: "female"`) without conflating it with `P2:dia_kiep:menh:1`, must not inject non-`J2` brightness into `ta_phu`/`huu_bat` (`FORBIDDEN_BRIGHTNESS_5`), and must not resolve `HAO_KY_IDENTITY` (`耗忌`) from private Phi Tinh / Tứ Hóa tables prior to `OD-SUP-VERB-HAO-01` + `MDC-D3/1` adoption.
5. **Next Implementation Task, Dependencies, Acceptance Criteria & Downstream Owner:**
   - **Downstream Owners:** **Anti 3** (`KA-06` / `KA-07`) and **Anti 2** (`KA-04`).
   - **Next Task & Acceptance Criteria:** Anti 3 cross-verifies the `46` Batch L/M witness controls and the `loc_ton:dien_trach:2..4` regime split against its private golden-chart fixtures while keeping M6 synthesis strictly restricted to canonically `RELEASED` and `RUNTIME_AUTHORIZED` V3 units.
