# Tier-1 SUPCTX Batch A & Batch B Turnkey Release Handoff (`Anti 2 -> Anti 1`)

> **Status:** `PENDING_CONTRACT_ADOPTION_INERT` (`publication: "WITHHELD"`, `registeredInV3Release: false`, `interpretationAllowed: false`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `expertVerified: false`).
> **State Boundary:** `RESEARCHED != AUTHORED != REGISTERED != REVIEWED != RELEASED != RUNTIME_AUTHORIZED != SERVED != DEPLOYED`. Nothing in this directory adopts a domain contract, registers a V3 candidate, submits or approves an editorial review, or serves public prose.

---

## 1. Purpose & Turnkey Package Overview

This package delivers the **Wave 6 `SA-01` Tier-1 SUPCTX Batch A & Batch B turnkey release handoff and deterministic verifier** for the **18 clean `MDC-SUPCTX/1`-only supporting-star contextual cohorts** (`9` in Batch A + `9` in Batch B; `18` distinct net-new star×palace cells, `0` unresolved predicate leaves, `0` extended-blocker dependencies, and `0` dependencies on `MDC-SUPBR/1`, `MDC-SUPGRP/1`, or `MDC-SUPSET/1`):

- **Turnkey Handoff Manifest:** [tier1-supctx-ab-turnkey-handoff.v1.json](./tier1-supctx-ab-turnkey-handoff.v1.json) (`schema: "b3.wave6-sa01-supctx-ab-handoff/1"`)
- **Automated Regression & Handoff Verifier:** [supportingWave6Sa01SupctxAb.test.mjs](../../../../../backend/test/supportingWave6Sa01SupctxAb.test.mjs)
- **Upstream Wave 5 Batch A Manifest (Read-Only):** [batch-a-supctx-ready-1/batch.v1.json](../../supporting-wave5-batches/batch-a-supctx-ready-1/batch.v1.json) (`9` cohorts / `9` cells)
- **Upstream Wave 5 Batch B Manifest (Read-Only):** [batch-b-supctx-ready-2/batch.v1.json](../../supporting-wave5-batches/batch-b-supctx-ready-2/batch.v1.json) (`9` cohorts / `9` cells)
- **Upstream Wave 5 Dependency Queue (Read-Only):** [dependency-queue.v1.json](../../supporting-wave5-batches/dependency-queue.v1.json) ([Wave 5 Batches README](../../supporting-wave5-batches/README.md), [QUEUE_AND_OVERLAP_AUDIT.md](../../supporting-wave5-batches/QUEUE_AND_OVERLAP_AUDIT.md))
- **Fast-Lane Preflight & Review Packager (Read-Only):** [preflight-supporting-batches.mjs](../../../../../scripts/release/preflight-supporting-batches.mjs) (`packageSha256: "ecdb0d56aebfd7d8b8b6b7ceb273c99675da5787991fdcb633abacb8920537a6"`)
- **Classical Source Corpus (Read-Only):** [derived-juan2.txt](../../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) (`fileLfSha256: "b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7"`)
- **Staged Supporting Contract Package (Read-Only):** [MDC-SUP-ALL](../../../../planning/adoption/pending/MDC-SUP-ALL/README.md) ([unlock-simulation-wave15.json](../../../../planning/adoption/pending/MDC-SUP-ALL/unlock-simulation-wave15.json))

---

## 2. Five-Point Three-Anti Handoff Record (`Anti 2 -> Anti 1`)

Per [THREE_ANTI_KNOWLEDGE_ACTIVATION.md](../../../../planning/THREE_ANTI_KNOWLEDGE_ACTIVATION.md), [MASTER_ROADMAP.md](../../../../planning/MASTER_ROADMAP.md), and [CURRENT_STATUS.md](../../../../planning/CURRENT_STATUS.md):

### 2.1 Source Anti, Target Anti, Related PRs & Exact Commit SHA
- **Source Anti:** **Anti 2** (Supporting Knowledge and Semantic Engineering Swarm — `SA-01` Tier-1 SUPCTX Batch A/B Release Handoff & Verifier Engineer, branch `anti2/w6-sa01`).
- **Target Anti:** **Anti 1** (Domain Authority, Canonical Ledgers, Release Artifacts & Product QA Orchestrator).
- **Exact Baseline Main Commit SHA:** `44800b3285c63ea6795ba9c40c4e77f60150b6a2` (`origin/main` `44800b32`; builds on merged Wave 5 supporting batch and preflight foundation PRs `#758`, `#767`, `#769`, `#770`, `#776`, `#781`, `#782`).

### 2.2 Scope, Owned Files, Designated Integration Writer & Current Status
- **Exclusively Owned Files in This PR (`anti2/w6-sa01`):**
  1. [tier1-supctx-ab-turnkey-handoff.v1.json](./tier1-supctx-ab-turnkey-handoff.v1.json)
  2. [HANDOFF_ANTI_1_BATCH_AB.md](./HANDOFF_ANTI_1_BATCH_AB.md)
  3. [supportingWave6Sa01SupctxAb.test.mjs](../../../../../backend/test/supportingWave6Sa01SupctxAb.test.mjs)
- **Designated Integration Writer:** **Anti 1** alone owns and writes [v3-release.v1.json](../../../../../backend/src/knowledge/v3Release/v3-release.v1.json), `docs/knowledge/releases/**`, `adoptionPins.json`, `adoptionPins.v2.json`, and `AUTHORITY_V2` accepted-base/pin extensions (`KA-01` / `KA-03` single-writer rule).
- **Completed Work & Current Status:** All `18` Tier-1 `MDC-SUPCTX/1` candidates across Batch A (`9` cohorts / `9` cells) and Batch B (`9` cohorts / `9` cells) are audited, digest-pinned to [derived-juan2.txt](../../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt), sub-key partitioned across `MDC-SUPCTX/1` decision keys (`SUP-EX1`, `SUP-ZONE`, `SUP-SOLO`, `SUP-XIANGSHENG`), and preflight-packaged (`preflightValid: true`, `validationErrorCount: 0`, `conflictCount: 0`, `packageSha256: "ecdb0d56aebfd7d8b8b6b7ceb273c99675da5787991fdcb633abacb8920537a6"`). Current status of all `18` candidates remains `PENDING_CONTRACT_ADOPTION_INERT` and `WITHHELD` (`registeredInV3Release: false`, `interpretationAllowed: false`, `expertVerified: false`).

### 2.3 Evidence, Source References/Digests, Tests, Positive/Negative Witnesses & Unrun Checks
- **Source & Digest Bindings:**
  - All `18` candidates bind exclusively to `TOAN_THU_J2` ([derived-juan2.txt](../../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt), `fileLfSha256: "b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7"`) across lines `569`, `570`, `624`, `678`, `680`, `681`, `702`, `703`, `704`, `705`, `706`, `761`, `782`, `808`, `809`, `838`, `839`, and `840`.
  - Every candidate's verbatim Chinese clause, `lfSpanSha256`, 8-field `fieldSha256Map`, `editorialDigestSha256`, `p2UnitDigestSha256`, `batchManifestCandidateDigestSha256`, and `preflightCandidateDigestSha256` are verified on disk.
  - Zero overlap with existing registered supporting contextual units in [v3-release.v1.json](../../../../../backend/src/knowledge/v3Release/v3-release.v1.json) (`14` currently released cells + `1` registered withheld cell `loc_ton:dien_trach` across `16` registered units; adding these `18` net-new distinct cells advances released supporting contextual cell coverage from `14/948` to `32/948` once `MDC-SUPCTX/1` is adopted and editorially approved by Anti 1).
- **Positive, Negative, Exclusion & Unresolved Witnesses (`38` Total `ENGINE_CAST` Controls Across `18` Candidates):**
  - Under live `AUTHORITY_V2` ([v3Runtime.js](../../../../../backend/src/knowledge/v3Release/v3Runtime.js)), all `38/38` witness controls across all `18` candidates fail closed to `UNRESOLVED` (`activeSupportingDecisions: []`).
  - Under simulated `MDC-SUPCTX/1` adoption (`SUP-EX1`, `SUP-ZONE`, `SUP-SOLO`, `SUP-XIANGSHENG`), all `18/18` candidates evaluate to `MATCH` on their positive witness (`18` positive `MATCH` controls), `18/18` evaluate to `NO_MATCH` on their primary negative witness (`18` `NO_MATCH` controls), and `P2:loc_ton:thien_di:1` additionally verifies `EXCLUDED` on its host-malefic control (`exclusion`) and `UNRESOLVED` on its trine-only malefic control (`tamPhuongUnresolved` under `verb: "hoi"` / `HOI_OUTSIDE_HOST`).
  - Dropping any single required decision key from a candidate's `requiredDecisions` forces its positive witness back to `UNRESOLVED` (strict minimal-subset gate verification).
- **Executed Focused Checks:**
  - `node --test backend/test/supportingWave6Sa01SupctxAb.test.mjs` (`PASS`)
  - `node scripts/release/preflight-supporting-batches.mjs --input docs/engineering/release-preparation/supporting-wave5-batches/batch-a-supctx-ready-1/batch.v1.json --input docs/engineering/release-preparation/supporting-wave5-batches/batch-b-supctx-ready-2/batch.v1.json` (`PASS`, `preflightValid: true`, `errors=0`, `conflicts=0`)
- **Unrun Checks (`NOT_RUN`):**
  - Full backend test suite, full frontend unit/integration suite, browser E2E, hosted GitHub Actions CI, Docker image build/deployment (`DEFERRED` per Owner directive 2026-11-02), and post-adoption `b3-release-policy/3` AI editorial reviews (`REVIEW_NOT_PERFORMED` while `MDC-SUPCTX/1` remains unadopted).

### 2.4 Remaining Blockers, Source Authentication / Rights Limitations & Required Owner Decisions
- **For This Turnkey Handoff & Verifier Preparation (`SA-01`):** **None for this preparation** (purely read-only batch verification and inert release-preparation handoff).
- **For Downstream Canonical Registration & Publication (`Anti 1`):**
  1. **Owner Contract Adoption (`KA-01`):** Explicit Owner adoption of `MDC-SUPCTX/1` ([unlock-simulation-wave15.json](../../../../planning/adoption/pending/MDC-SUP-ALL/unlock-simulation-wave15.json)) and corresponding `AUTHORITY_V2` accepted-base and pin update by Anti 1:
     - Adopting `MDC-SUPCTX/1#SUP-EX1` + `MDC-SUPCTX/1#SUP-ZONE` alone unlocks **`12/18`** candidates (`6` in Batch A + `6` in Batch B).
     - Adopting `MDC-SUPCTX/1#SUP-SOLO` alone unlocks **`1/18`** candidate (`P2:da_la:quan_loc:1`).
     - Adopting `MDC-SUPCTX/1#SUP-EX1` + `MDC-SUPCTX/1#SUP-ZONE` + `MDC-SUPCTX/1#SUP-SOLO` unlocks all **`18/18`** candidates (`9` in Batch A + `9` in Batch B).
     - `MDC-SUPCTX/1#SUP-XIANGSHENG` is required by **`0/18`** candidates in Batch A/B (and `MDC-SUPBR/1`, `MDC-SUPGRP/1`, `MDC-SUPSET/1` are required by **`0/18`** candidates in Batch A/B).
  2. **Independent Digest-Bound Editorial Review (`b3-release-policy/3`):** After `MDC-SUPCTX/1` adoption and `WITHHELD` registration in [v3-release.v1.json](../../../../../backend/src/knowledge/v3Release/v3-release.v1.json), each candidate requires two independent registered `default`-tier Gemini editorial reviews (`gemini-4-carbon-high` and `gemini-4-hydrogen-high` under [OD-REV-DEFAULT-AGY-01](../../../../planning/adoption/OD-REV-DEFAULT-AGY-01.decision.md)).
  3. **Source Authentication & Rights Limitations:** `sourceAuthentication` and `rights` remain `"UNRESOLVED"` across all `18` `TOAN_THU_J2` records; `expertVerified` remains `false`; no claim of source authentication or rights clearance is made.

### 2.5 Next Implementation Task, Dependencies, Acceptance Criteria & Downstream Owner
- **Downstream Owner:** **Anti 1** (`KA-01` authority/pins -> `KA-03` canonical registration & editorial review intake -> `KA-09` product/HTTP/React QA).
- **Next Implementation Task & Acceptance Criteria:**
  1. Upon Owner adoption of `MDC-SUPCTX/1` (or the `SUP-EX1 + SUP-ZONE [+ SUP-SOLO]` sub-key subset) and update of `V3_DOMAIN_AUTHORITY_V2_BASE` / `adoptionPins.v2.json`, run the exact post-adoption preflight CLI command in §4 below with `--require-active-authority` and confirm exit code `0`, `promotionAuthorized: true`, `promotionStatus: "READY_FOR_ANTI1_EDITORIAL_REVIEW"`, and `authorityUnlockedCount: 18`.
  2. Register the `18` candidates as `WITHHELD` in [v3-release.v1.json](../../../../../backend/src/knowledge/v3Release/v3-release.v1.json) using their exact `candidateToken` and 8-field `editorial` payload.
  3. Execute dual independent `default`-tier Gemini editorial reviews (`b3-release-policy/3`) bound to each candidate's exact content digest, promote approved records to `released`, and verify real-chart HTTP/UI serving across all `18` net-new cells (`14/948 -> 32/948`) without general-star substitution (`OD-UX-01`).

---

## 3. Complete 18-Cohort Audit & Sub-Key Unlock Matrix

### 3.1 `MDC-SUPCTX/1` Sub-Key Partition Summary

| Sub-Key Tier | Required `MDC-SUPCTX/1` Keys | Batch A | Batch B | Total Units | Candidate `unitId`s |
| --- | --- | :---: | :---: | :---: | --- |
| `SUP_EX1_AND_SUP_ZONE_ALONE` | `SUP-EX1`, `SUP-ZONE` | `6` | `6` | **`12`** | `P2:huu_bat:huynh_de:1`, `P2:huu_bat:phuc_duc:1`, `P2:huu_bat:thien_di:1`, `P2:huu_bat:tu_tuc:1`, `P2:loc_ton:phu_mau:1`, `P2:loc_ton:phuc_duc:1`, `P2:loc_ton:thien_di:1`, `P2:ta_phu:dien_trach:1`, `P2:ta_phu:huynh_de:1`, `P2:ta_phu:thien_di:1`, `P2:van_khuc:thien_di:1`, `P2:van_xuong:thien_di:1` |
| `SUP_SOLO_ALONE` | `SUP-SOLO` | `1` | `0` | **`1`** | `P2:da_la:quan_loc:1` |
| `SUP_EX1_AND_SUP_ZONE_PLUS_SUP_SOLO` | `SUP-EX1`, `SUP-SOLO`, `SUP-ZONE` | `2` | `3` | **`5`** | `P2:huu_bat:phu_mau:1`, `P2:huu_bat:tat_ach:1`, `P2:ta_phu:phu_mau:1`, `P2:ta_phu:tat_ach:1`, `P2:van_xuong:tat_ach:1` |
| `PLUS_SUP_XIANGSHENG` | `+ SUP-XIANGSHENG` | `0` | `0` | **`0`** | None (`0` Batch A/B candidates require `SUP-XIANGSHENG`) |
| **Cumulative (`MDC-SUPCTX/1`)** | **`SUP-EX1`, `SUP-SOLO`, `SUP-ZONE`** | **`9`** | **`9`** | **`18`** | **All `18` net-new distinct cells (`+18`: `14/948 -> 32/948`)** |

### 3.2 Per-Candidate Provenance, AST & Digest Table (`18` Cohorts / `18` Net-New Cells)

| # | Batch | `unitId` | Cell (`starId:palace`) | `J2` Line | `j2LineSha256` (prefix) | AST Ops | Sub-Key Tier | Witnesses (`+` / `-` / `?`) | `candidateDigestSha256` (prefix) |
| :---: | :---: | --- | --- | :---: | --- | --- | --- | :---: | --- |
| 1 | A | `P2:da_la:quan_loc:1` | `da_la:quan_loc` | `761` | `0dfa7485c105` | `and`, `star_present`, `supctx_solo` | `SUP_SOLO_ALONE` | `2` (`1 / 1 / 0`) | `407cfad1784a` |
| 2 | A | `P2:huu_bat:huynh_de:1` | `huu_bat:huynh_de` | `570` | `9638f25b7cfb` | `and`, `star_present`, `supctx_zone_tail` | `SUP_EX1_AND_SUP_ZONE_ALONE` | `2` (`1 / 1 / 0`) | `96f6bc018b48` |
| 3 | A | `P2:huu_bat:phu_mau:1` | `huu_bat:phu_mau` | `839` | `c886aacf2480` | `and`, `star_present`, `supctx_solo`, `supctx_zone_tail` | `SUP_EX1_AND_SUP_ZONE_PLUS_SUP_SOLO` | `2` (`1 / 1 / 0`) | `8e3647b71595` |
| 4 | A | `P2:huu_bat:phuc_duc:1` | `huu_bat:phuc_duc` | `808` | `4498813a4e9f` | `and`, `star_present`, `supctx_zone_tail` | `SUP_EX1_AND_SUP_ZONE_ALONE` | `2` (`1 / 1 / 0`) | `089b7faae322` |
| 5 | A | `P2:huu_bat:tat_ach:1` | `huu_bat:tat_ach` | `681` | `b9e83d69d898` | `and`, `star_present`, `supctx_solo`, `supctx_zone_tail` | `SUP_EX1_AND_SUP_ZONE_PLUS_SUP_SOLO` | `2` (`1 / 1 / 0`) | `3f30f8c6f8a7` |
| 6 | A | `P2:huu_bat:thien_di:1` | `huu_bat:thien_di` | `705` | `d2c1acd0e4a3` | `and`, `star_present`, `supctx_zone_tail` | `SUP_EX1_AND_SUP_ZONE_ALONE` | `2` (`1 / 1 / 0`) | `ed765130b4f5` |
| 7 | A | `P2:huu_bat:tu_tuc:1` | `huu_bat:tu_tuc` | `624` | `baff0d7fc0df` | `and`, `star_present`, `supctx_zone_tail` | `SUP_EX1_AND_SUP_ZONE_ALONE` | `2` (`1 / 1 / 0`) | `7638696b2385` |
| 8 | A | `P2:loc_ton:phu_mau:1` | `loc_ton:phu_mau` | `840` | `ac896b012d5e` | `and`, `star_present`, `supctx_zone_tail` | `SUP_EX1_AND_SUP_ZONE_ALONE` | `2` (`1 / 1 / 0`) | `d079633650c4` |
| 9 | A | `P2:loc_ton:phuc_duc:1` | `loc_ton:phuc_duc` | `809` | `15a7f7e5d20b` | `and`, `star_present`, `supctx_zone_tail` | `SUP_EX1_AND_SUP_ZONE_ALONE` | `2` (`1 / 1 / 0`) | `5b95973acb42` |
| 10 | B | `P2:loc_ton:thien_di:1` | `loc_ton:thien_di` | `706` | `96ad06ce0f7c` | `and`, `star_present`, `supctx_zone_tail` | `SUP_EX1_AND_SUP_ZONE_ALONE` | `4` (`1 / 2 / 1`) | `76f1c256531f` |
| 11 | B | `P2:ta_phu:dien_trach:1` | `ta_phu:dien_trach` | `782` | `c6e769759dd4` | `and`, `star_present`, `supctx_zone_tail` | `SUP_EX1_AND_SUP_ZONE_ALONE` | `2` (`1 / 1 / 0`) | `cee6e2928104` |
| 12 | B | `P2:ta_phu:huynh_de:1` | `ta_phu:huynh_de` | `569` | `17b9d03f9a19` | `and`, `star_present`, `supctx_zone_tail` | `SUP_EX1_AND_SUP_ZONE_ALONE` | `2` (`1 / 1 / 0`) | `d3afb0556115` |
| 13 | B | `P2:ta_phu:phu_mau:1` | `ta_phu:phu_mau` | `838` | `1a7dc4f63c21` | `and`, `star_present`, `supctx_solo`, `supctx_zone_tail` | `SUP_EX1_AND_SUP_ZONE_PLUS_SUP_SOLO` | `2` (`1 / 1 / 0`) | `a7cbe4c587da` |
| 14 | B | `P2:ta_phu:tat_ach:1` | `ta_phu:tat_ach` | `680` | `209be4f6dda6` | `and`, `star_present`, `supctx_solo`, `supctx_zone_tail` | `SUP_EX1_AND_SUP_ZONE_PLUS_SUP_SOLO` | `2` (`1 / 1 / 0`) | `d6068a41f289` |
| 15 | B | `P2:ta_phu:thien_di:1` | `ta_phu:thien_di` | `704` | `95baf45af5b2` | `and`, `star_present`, `supctx_zone_tail` | `SUP_EX1_AND_SUP_ZONE_ALONE` | `2` (`1 / 1 / 0`) | `541e12326fcb` |
| 16 | B | `P2:van_khuc:thien_di:1` | `van_khuc:thien_di` | `703` | `e963b414ea83` | `and`, `star_present`, `supctx_zone_tail` | `SUP_EX1_AND_SUP_ZONE_ALONE` | `2` (`1 / 1 / 0`) | `a8ca854b4fd3` |
| 17 | B | `P2:van_xuong:tat_ach:1` | `van_xuong:tat_ach` | `678` | `10d2e657213f` | `and`, `star_present`, `supctx_solo`, `supctx_zone_tail` | `SUP_EX1_AND_SUP_ZONE_PLUS_SUP_SOLO` | `2` (`1 / 1 / 0`) | `8a6269ee84af` |
| 18 | B | `P2:van_xuong:thien_di:1` | `van_xuong:thien_di` | `702` | `a00f59f62b91` | `and`, `star_present`, `supctx_zone_tail` | `SUP_EX1_AND_SUP_ZONE_ALONE` | `2` (`1 / 1 / 0`) | `1db450cb8e05` |

---

## 4. Exact Command-Line Invocations for Anti 1 Post-Adoption Preflight & Editorial Intake

### 4.1 Pre-Adoption / Current Main Deterministic Preflight & Digest Check
```bash
node scripts/release/preflight-supporting-batches.mjs \
  --input docs/engineering/release-preparation/supporting-wave5-batches/batch-a-supctx-ready-1/batch.v1.json \
  --input docs/engineering/release-preparation/supporting-wave5-batches/batch-b-supctx-ready-2/batch.v1.json
```
Expected pre-adoption summary output:
- `candidates: 18 (18 cells, 1 sources)`
- `preflightValid: true (errors=0, conflicts=0)`
- `promotionAuthorized: false (BLOCKED_AWAITING_OWNER_ADOPTION)`
- `publication: WITHHELD (registeredInV3Release=false)`
- `packageSha256: ecdb0d56aebfd7d8b8b6b7ceb273c99675da5787991fdcb633abacb8920537a6`

### 4.2 Post-Adoption Active-Authority Gate (`Anti 1` After `MDC-SUPCTX/1` Adoption & Pin Update)
```bash
node scripts/release/preflight-supporting-batches.mjs \
  --input docs/engineering/release-preparation/supporting-wave5-batches/batch-a-supctx-ready-1/batch.v1.json \
  --input docs/engineering/release-preparation/supporting-wave5-batches/batch-b-supctx-ready-2/batch.v1.json \
  --require-active-authority \
  --json
```
Expected post-adoption gate outcome:
- Exit code `0`
- `preflight.preflightValid === true`
- `preflight.promotionAuthorized === true`
- `preflight.promotionStatus === "READY_FOR_ANTI1_EDITORIAL_REVIEW"`
- `preflight.summary.authorityUnlockedCount === 18`

### 4.3 Turnkey Handoff Verifier & Doc-Link Regression Suite
```bash
node --test backend/test/supportingWave6Sa01SupctxAb.test.mjs
```
