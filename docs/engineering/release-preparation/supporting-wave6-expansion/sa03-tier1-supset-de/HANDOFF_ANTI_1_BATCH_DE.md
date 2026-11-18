# Wave 6 SA-03 Handoff (`Anti 2 -> Anti 1`): Tier-1 SUPSET Batch D & Batch E Audit, Self-Exclusion Proofs & 3-Sub-Wave Release Partition

> **Status:** `PENDING_CONTRACT_ADOPTION_INERT` (`publication: "WITHHELD"`, `registeredInV3Release: false`, `interpretationAllowed: false`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`).
> **State Boundary:** `RESEARCHED != AUTHORED != REGISTERED != REVIEWED != RELEASED != RUNTIME_AUTHORIZED != SERVED != DEPLOYED`. Nothing in this directory adopts a domain contract, modifies `v3-release.v1.json`, registers or approves an editorial review, or serves public interpretations.

## 1. Scope & Authoritative Artifacts

This Wave 6 (`SA-03`) package audits all **16 prepared Tier-1 `MDC-SUPSET/1` cohorts across 15 distinct star×palace cells** in Batch D and Batch E, verifies mandatory host/co-host self-exclusion (`EXCLUDE_HOST_AND_COHOSTS_FROM_SET_MATCH`) and `closeDecisions()` prerequisite closure, and partitions the 16 cohorts into **three clean release sub-waves (`DE-1`, `DE-2`, `DE-3`)** so pure-`J2` cohorts never wait on `J3` or `NAJ_W1` woodblock plate verification gates:

- **SA-03 Audit Manifest:** [tier1-supset-de-audit.v1.json](./tier1-supset-de-audit.v1.json) (`schema: "b3.wave6-sa03-supset-de-audit/1"`)
- **Batch D Manifest (`8` cohorts / `8` cells):** [batch-d-supset-ready-1/batch.v1.json](../../supporting-wave5-batches/batch-d-supset-ready-1/batch.v1.json)
- **Batch E Manifest (`8` cohorts / `7` cells):** [batch-e-supset-and-trio-ready/batch.v1.json](../../supporting-wave5-batches/batch-e-supset-and-trio-ready/batch.v1.json)
- **Wave 5 Canonical Dependency Queue:** [dependency-queue.v1.json](../../supporting-wave5-batches/dependency-queue.v1.json) and [Wave 5 Batches README](../../supporting-wave5-batches/README.md)
- **Semantic Evaluators & Fast-Lane Preflight (Read-Only):** [supSet.js](../../../../../backend/src/knowledge/semantics/domainContracts/supSet.js), [contracts.js](../../../../../backend/src/knowledge/semantics/domainContracts/contracts.js), [supportingPendingEval.js](../../../../../backend/src/knowledge/semantics/domainContracts/supportingPendingEval.js), and [preflight-supporting-batches.mjs](../../../../../scripts/release/preflight-supporting-batches.mjs)
- **SA-03 Automated Regression Suite:** [supportingWave6Sa03SupsetDe.test.mjs](../../../../../backend/test/supportingWave6Sa03SupsetDe.test.mjs)

---

## 2. `MDC-SUPSET/1` Operand-Set Audit, Self-Exclusion & Prerequisite Closure

### 2.1 Operand Sets & Classical Tail Dispositions

1. **Cát Tinh (`supset_ji`, `MDC-SUPSET/1#SUP-JI`, requires `MDC-SUPCTX/1#SUP-ZONE`):**
   - **`JI-B'` Core Supporting Auspicious Set (`7` stars):** `ta_phu`, `huu_bat`, `van_xuong`, `van_khuc`, `thien_khoi`, `thien_viet` (`6` core pairs) + `thien_ma`.
   - **Wider-Arm Uncertainty (`SUPSET_JI_WIDER_ARM_UNRESOLVED`, `5` stars):** `loc_ton`, `tu_vi`, `thien_phu`, `thai_duong`, `thai_am`. When present in the host palace without a non-excluded `JI-B'` match, `evalSupSetMatch` fails closed to `UNRESOLVED` (`reason: "JI_WIDER_ARM_UNRESOLVED"`) with `disclosedWiderArm`.
   - **Disclosed Non-Encoded Aggravating / Contrary Tails (`dia_khong`, `dia_kiep`, `hoa_ky`):** Classical aggravating clauses such as `加空劫全無` (`P2:da_la:dien_trach:1`, `P2:hoa_tinh:dien_trach:1`) or `加空劫玫暗疾延生` (`P2:loc_ton:tat_ach:1`) and wider-arm `화_ky`/`khong_kiep` boundaries are preserved verbatim in Vietnamese editorial prose (`paragraphs`, `exclusionVi`, `cautionVi`, `sourceDisclosureVi`) without fabricating unapproved operand-set triggers.
2. **Tứ Sát (`supset_sisha`, `MDC-SUPSET/1#SUP-SISHA`, requires `MDC-SUPCTX/1#SUP-ZONE`):**
   - **`SISHA-A` (`4` malefics):** `kinh_duong`, `da_la`, `hoa_tinh`, `linh_tinh`, evaluated strictly in the host palace (`OUTSIDE_HOST_PALACE_UNRESOLVED` if only in opposite or trine palaces).
3. **Lục Sát / Narrowed Bare `殺` (`supset_sha`, `MDC-SUPSET/1#SUP-SHA`, requires `MDC-SUPSET/1#SUP-SISHA` + `MDC-SUPCTX/1#SUP-ZONE`):**
   - **Core (`4` malefics):** `kinh_duong`, `da_la`, `hoa_tinh`, `linh_tinh`.
   - **Wider-Arm (`SUPSET_SHA_WIDER_ARM_UNRESOLVED`, `4` stars):** `that_sat`, `dia_khong`, `dia_kiep`, `kiep_sat` (strictly host-palace scoped so `P2:thien_ma:phu_the:1` fails closed to `SHA_WIDER_ARM_UNRESOLVED` when `dia_kiep` co-occupies Phu Thê without a `SISHA` member, while remaining `MATCH` when `that_sat` sits in opposite Quan Lộc).
   - **Explicit Named 6-Malefic Lists (`加羊陀火鈴空劫` / `加羊火鈴星空劫`):** Encoded via `supctx_zone_tail` (`MDC-SUPCTX/1#SUP-EX1` + `SUP-ZONE`) in `P2:van_xuong:dien_trach:1` (`6` malefics) and `P2:da_la:thien_di:1` (`5` non-host malefics excluding `da_la`).

### 2.2 Mandatory Host & Co-Host Self-Exclusion (`EXCLUDE_HOST_AND_COHOSTS_FROM_SET_MATCH`)

All 16 cohorts across Batch D and Batch E carry an explicit `conditionsAndExceptions.selfExclusionDisclosure` with Han-free, code-free Vietnamese `disclosedVi`, and `evalSupSetMatch` removes `[hostStarId, ...cohostStarIds]` from both `baseSet` and `widerArm` before matching:

- **`JI-B'` Host Stars (`van_xuong` in `P2:van_xuong:dien_trach:1`; `thien_ma` in `P2:thien_ma:phu_the:1`, `P2:thien_ma:phu_the:2`):** Never self-satisfy `supset_ji` (`result: "NO_MATCH", reason: "SELF_EXCLUDED"` when solo in the host palace). Verified by dedicated real-chart `selfExclusion` witnesses on `P2:van_xuong:dien_trach:1` and `P2:thien_ma:phu_the:2` as well as synthetic solo-host charts.
- **Wider-Arm `JI` Host Star (`loc_ton` in `P2:loc_ton:quan_loc:1`, `P2:loc_ton:tat_ach:1`, `P2:loc_ton:tu_tuc:1`):** Excluded from `SUPSET_JI_WIDER_ARM_UNRESOLVED` so Lộc Tồn never traps its own palace in `JI_WIDER_ARM_UNRESOLVED` unless another wider-arm star (`tu_vi`, `thien_phu`, `thai_duong`, `thai_am`) co-occupies the host palace.
- **`SISHA` Host Stars (`da_la`, `kinh_duong`, `hoa_tinh`, `linh_tinh` across 10 cohorts):** Excluded from `SUPSET_SISHA` and `SUPSET_SHA` (`result: "NO_MATCH", reason: "SELF_EXCLUDED"` when solo in the host palace) and excluded from `supctx_zone_tail.tailStars`.

### 2.3 `closeDecisions()` Prerequisite Closure Proof

In [contracts.js](../../../../../backend/src/knowledge/semantics/domainContracts/contracts.js), `MDC-SUPSET/1#SUP-JI` and `MDC-SUPSET/1#SUP-SISHA` require `MDC-SUPCTX/1#SUP-ZONE`, and `MDC-SUPSET/1#SUP-SHA` requires `MDC-SUPSET/1#SUP-SISHA` (transitively requiring `MDC-SUPCTX/1#SUP-ZONE`). Therefore:

- Calling `closeDecisions(['MDC-SUPSET/1#SUP-JI', 'MDC-SUPSET/1#SUP-SISHA', 'MDC-SUPSET/1#SUP-SHA'])` without `MDC-SUPCTX/1#SUP-ZONE` returns the **empty set (`size === 0`)** and unlocks **`0/16` cohorts**.
- Even if `MDC-SUPCTX/1#SUP-SOLO`, `MDC-SUPCTX/1#SUP-EX1`, and `MDC-SUPBR/1#SUP-BR` are supplied alongside all three `MDC-SUPSET/1` keys, omitting `MDC-SUPCTX/1#SUP-ZONE` causes `closeDecisions()` to drop `SUP-EX1`, `SUP-JI`, `SUP-SISHA`, and `SUP-SHA`, leaving **`0/16` cohorts unlocked**.

---

## 3. Clean 3-Sub-Wave Release Partition (`DE-1`, `DE-2`, `DE-3`)

To prevent pure-`J2` cohorts from waiting on `J3` or `NAJ_W1` plate gates (or waiting on `MDC-SUPBR/1` when brightness is unused), Anti 1 should ingest Batch D and Batch E in three sequential sub-waves:

| Sub-Wave | Cohorts / Net-New Cells | Source Corpus | Minimal Contract Subset (`closeDecisions`) | Additional Source / Locator Gates | Cohort Unit IDs |
| --- | :---: | --- | --- | --- | --- |
| **Sub-Wave `DE-1`** | **`10 / 10`** (`8` Batch D + `2` Batch E) | Pure `TOAN_THU_J2` ([derived-juan2.txt](../../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt)) | `MDC-SUPCTX/1` (`SUP-ZONE`, `SUP-SOLO`, `SUP-EX1`) + `MDC-SUPSET/1` (`SUP-JI`) | **None** (`0` `J3`/`W1` gates) | `P2:da_la:dien_trach:1`, `P2:hoa_tinh:dien_trach:1`, `P2:hoa_tinh:phu_mau:1`, `P2:hoa_tinh:thien_di:1`, `P2:kinh_duong:tat_ach:1`, `P2:linh_tinh:phuc_duc:1`, `P2:loc_ton:quan_loc:1`, `P2:loc_ton:tat_ach:1`, `P2:loc_ton:tu_tuc:1`, `P2:van_xuong:dien_trach:1` |
| **Sub-Wave `DE-2`** | **`4 / 4`** (Batch E Trio) | Pure `TOAN_THU_J2` ([derived-juan2.txt](../../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt)) | `MDC-SUPCTX/1` (`SUP-ZONE`, `SUP-SOLO`, `SUP-EX1`) + `MDC-SUPBR/1` (`SUP-BR`) + `MDC-SUPSET/1` (`SUP-JI`) | **None** (`0` `J3`/`W1` gates) | `P2:da_la:no_boc:1`, `P2:da_la:phuc_duc:1`, `P2:da_la:thien_di:1`, `P2:kinh_duong:thien_di:1` |
| **Sub-Wave `DE-3`** | **`2 / 1`** (`thien_ma:phu_the`) | `TOAN_THU_J3` ([derived-juan3.txt](../../../../knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt)) + `NAJ_W1` ([w1_juan4_restorations_wave13.txt](../../../../knowledge/research/knowledge-wave-13/w1_juan4_restorations_wave13.txt)) | `MDC-SUPCTX/1` (`SUP-ZONE`) + `MDC-SUPSET/1` (`SUP-JI`, `SUP-SISHA`, `SUP-SHA`) | `J3_LOCATOR_SUPPORT` (`:1`), `W1_PRIMARY_PLATE_NOT_HUMAN_VERIFIED` (`:2`, `v2_f0006` col 6) | `P2:thien_ma:phu_the:1`, `P2:thien_ma:phu_the:2` |
| **Total** | **`16 / 15`** | `J2` (`14`), `J3+J2` (`1`), `NAJ_W1` (`1`) | `MDC-SUPCTX/1 + MDC-SUPSET/1 (+ MDC-SUPBR/1)` | `14` pure-`J2` immediate + `2` locator/plate-gated | All `16` `SOURCE_READY`, `0` V3 overlap |

---

## 4. Five-Point Handoff `Anti 2 -> Anti 1` ([THREE_ANTI_KNOWLEDGE_ACTIVATION.md](../../../../planning/THREE_ANTI_KNOWLEDGE_ACTIVATION.md))

1. **Source Anti, Target Anti, Related PRs & Exact Commit SHA:**
   - **Source:** **Anti 2** (`SA-03 — Tier-1 SUPSET Batch D/E Audit, Self-Exclusion & Witness Engineer`, branch `anti2/w6-sa03`).
   - **Target:** **Anti 1** (Domain Authority, Canonical Ledgers, Release Artifacts & Product QA Orchestrator).
   - **Baseline Main Commit SHA:** `origin/main` (`4773e62f3b5b5bb65611a438e15a60257f375000`, containing Wave 5 Batch D/E manifests and `preflight-supporting-batches.mjs`).
2. **Scope, Owned Files, Designated Integration Writer & Current Status:**
   - **SA-03 Exclusively Owned Files (`3` files):**
     1. [tier1-supset-de-audit.v1.json](./tier1-supset-de-audit.v1.json)
     2. [HANDOFF_ANTI_1_BATCH_DE.md](./HANDOFF_ANTI_1_BATCH_DE.md)
     3. [supportingWave6Sa03SupsetDe.test.mjs](../../../../../backend/test/supportingWave6Sa03SupsetDe.test.mjs)
   - **Designated Integration Writer:** **Anti 1** alone writes [v3-release.v1.json](../../../../../backend/src/knowledge/v3Release/v3-release.v1.json), `docs/knowledge/releases/**`, `adoptionPins.json`, `adoptionPins.v2.json`, and `AUTHORITY_V2` scope extensions (`KA-01` / `KA-03` single-writer rule).
   - **Current Status:** All `16` cohorts (`8` in Batch D, `8` in Batch E) are audited, digest-verified, self-exclusion-proven, and partitioned into `DE-1` (`10`), `DE-2` (`4`), and `DE-3` (`2`). All candidates remain `WITHHELD` and `PENDING_CONTRACT_ADOPTION_INERT` (`registeredInV3Release: false`, `interpretationAllowed: false`).
3. **Evidence, Source References/Digests, Tests, Witnesses & Unrun Checks:**
   - **Source & Digest Evidence:** Verified LF file and line-span SHA-256 digests against [derived-juan2.txt](../../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) (`14` pure-`J2` cohorts + `J2:516` paired context), [derived-juan3.txt](../../../../knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt) (`J3:518` on `P2:thien_ma:phu_the:1`), and [w1_juan4_restorations_wave13.txt](../../../../knowledge/research/knowledge-wave-13/w1_juan4_restorations_wave13.txt) (`line 35`, `v2_f0006` col 6 on `P2:thien_ma:phu_the:2`).
   - **Witnesses & Tests:** `72` primary `ENGINE_CAST` controls (`33` in Batch D, `39` in Batch E) + `48` synthetic solo-host self-exclusion proofs (`16` cohorts × `3` `supset_*` kinds) + `closeDecisions()` drop proofs + `preflightSupportingBatches` (`runSupportingBatchPreflight`) and `checkMarkdownFile` link checks verified via `node --test backend/test/supportingWave6Sa03SupsetDe.test.mjs` (`100% PASS`).
   - **Unrun Checks (`NOT_RUN`):** Full backend test suite, frontend unit/integration suite, browser E2E, hosted GitHub Actions CI, Docker packaging (`DEFERRED` per Owner directive 2026-11-02), and post-adoption `b3-release-policy/3` AI editorial reviews (`REVIEW_NOT_PERFORMED`).
4. **Remaining Blockers, Source Authentication / Rights Limitations & Required Owner Decisions:**
   - **For SA-03 Audit & Sub-Wave Packaging:** **None for this preparation.**
   - **For Downstream Anti 1 Promotion:**
     - **Sub-Wave `DE-1` (`10` pure-`J2` cohorts / `10` cells):** Requires Owner adoption of `MDC-SUPCTX/1` (`#SUP-ZONE`, `#SUP-SOLO`, `#SUP-EX1`) + `MDC-SUPSET/1` (`#SUP-JI`) in `AUTHORITY_V2`, followed by `WITHHELD` registration in `v3-release.v1.json` and two independent registered `default`-tier Gemini editorial reviews (`gemini-4-carbon-high` / `gemini-4-hydrogen-high`).
     - **Sub-Wave `DE-2` (`4` pure-`J2` Trio cohorts / `4` cells):** Requires `MDC-SUPBR/1#SUP-BR` in addition to the `DE-1` contract keys.
     - **Sub-Wave `DE-3` (`2` `thien_ma:phu_the` cohorts / `1` cell):** Requires `MDC-SUPCTX/1#SUP-ZONE` + `MDC-SUPSET/1` (`#SUP-JI`, `#SUP-SISHA`, `#SUP-SHA`) **plus** explicit intake clearance for `J3_LOCATOR_SUPPORT` (`P2:thien_ma:phu_the:1`) and human plate verification or explicit Owner acceptance for `W1_PRIMARY_PLATE_NOT_HUMAN_VERIFIED` (`P2:thien_ma:phu_the:2`, `NAJ_W1` `v2_f0006` col 6).
     - `sourceAuthentication` and `rights` remain `"UNRESOLVED"` across all 16 cohorts.
5. **Next Implementation Task, Dependencies, Acceptance Criteria & Downstream Owner:**
   - **Downstream Owner:** **Anti 1** (`KA-01` authority/pins -> `KA-03` fast-lane registration & editorial review -> `KA-09` HTTP/React QA).
   - **Acceptance Criteria:** When `MDC-SUPCTX/1 + MDC-SUPSET/1` are adopted on `main`, Anti 1 promotes Sub-Wave `DE-1` (`10` pure-`J2` cohorts) immediately without blocking on `MDC-SUPBR/1`, `J3_LOCATOR_SUPPORT`, or `W1_PRIMARY_PLATE_NOT_HUMAN_VERIFIED`; promotes Sub-Wave `DE-2` (`4` pure-`J2` Trio cohorts) as soon as `MDC-SUPBR/1` is active; and gates Sub-Wave `DE-3` (`2` `thien_ma:phu_the` cohorts) on its respective `J3`/`W1` source-locator clearances while preserving structurally disjoint predicates (`supset_sha` exclusion on `:1` vs `supset_ji` condition on `:2`).
