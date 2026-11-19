# Owner Wave 5 Decision Acceleration Package (`OWNER_WAVE5_DECISION_PACKAGE`)

> **Status: `INERT_DECISION_PACKAGE` — Prepared 2026-11-18 against `main` (`12172812`, post-`#758`–`#779`).**
> This document is an executive, 1-click decision-acceleration package for the project Owner (`hptbee`) covering all **7 prioritized Wave 5 domain contracts** in dependency order, plus the companion **`SUP-EXT-BLOCKERS`** extended supporting-star rulings (`OD-SUPBR-EXT-01`, `OD-SUP-VERB-HAO-01`, `OD-SUP-THAN-01`, `OD-SUP-W1-LEADS-01` `#772`).
> **Governance Invariant:** This document **adopts nothing, selects no Owner-only option as already adopted, activates no contract at runtime, authenticates no source, clears no third-party rights, and releases no reading.** Under `AUTHORITY_V2` ([`authorityV2.js`](../../../../backend/src/knowledge/semantics/domainContracts/authorityV2.js)) and [`contracts.js`](../../../../backend/src/knowledge/semantics/domainContracts/contracts.js), every contract below remains `AI_DECISION_PENDING_OWNER_ADOPTION` (`INERT`) until the Owner posts an explicit GitHub issue/PR comment and a reviewed PR pins the materialized `AUTHORITY_V2.scope-*.json`, `docs/planning/adoption/v2/*.adoption.v2.json`, `adoptionPins.v2.json`, and advances `V3_DOMAIN_AUTHORITY_V2_BASE` (`V3_DOMAIN_AUTHORITY_BASE`).
>
> **Wave 7 Concise Action Request (`MDC-SUPCTX/1` First):** See [`OWNER_WAVE7_SUPCTX_DECISION_REQUEST.md`](./OWNER_WAVE7_SUPCTX_DECISION_REQUEST.md) for the Wave 7 narrowest-entry decision brief (`S1..S3` vs `S1..S4` vs 4-contract bundle) paired with the live [Wave 7 Phase A Supporting Release Queue](../../../engineering/release-preparation/supporting-wave7-release-queue/README.md).

---

## 0. Executive Summary & Prioritized 7-Contract Ledger (`+` Extended Blockers)

| Priority Order | Contract ID | Conceptual Domain Keys | Runtime Decision Keys (`contracts.js`) | Contract / Spec Schema | `statementsAdopted` (Proposed) | Scope Extension Dependency | Immediate Runtime / Cohort Unlock Impact |
| :---: | --- | --- | --- | --- | :---: | --- | --- |
| **1** | **`MDC-SUPCTX/1`** | `#SUP-SCOPE`<br>`#SUP-COHOST`<br>`#SUP-TABLE-ID` | `MDC-SUPCTX/1#SUP-EX1`<br>`MDC-SUPCTX/1#SUP-ZONE`<br>`MDC-SUPCTX/1#SUP-SOLO`<br>`MDC-SUPCTX/1#SUP-XIANGSHENG` | `b3.domain-contract/1` (`b3.p2-domain-decisions/1`) | `["S1", "S2", "S3"]` *(or `["S1", "S2", "S3", "S4"]`)* | `AUTHORITY_V2.scope-002` (root prerequisite: `SUP-ZONE` required by `SUP-EX1`, `SUP-JI`, `SUP-SISHA`) | Gate-unlocks **30 cohorts across 29 distinct cells** (`20` clean in Batches A–B & M, `21` positive-match cohorts / `20` cells; `28` `SOURCE_READY` cells) standalone, and serves as root prerequisite for `99` Wave 3/13–15 cohorts (`94` cells) and **`105` total prepared supporting cohorts (`100` cells)** including Wave 5 Batch N. |
| **2** | **`MDC-SUPBR/1`** | `#SUP-BR-PROFILE`<br>`#SUP-BR-GATE` | `MDC-SUPBR/1#SUP-BR` | `b3.domain-contract/1` (`b3.p2-domain-decisions/1`) | `["S1"]` | `AUTHORITY_V2.scope-002` (or standalone `scope-003`) + `supbr-j2-wave3` v1 pin | Gate-unlocks **5 standalone cohorts across 5 cells** (`4` clean in Batch C, `4` positive-match); combined with `MDC-SUPCTX/1`, unlocks **45 cohorts across 44 cells** (`28` clean, `31` positive-match / `30` cells). |
| **3** | **`MDC-SUPGRP/1`** | `#SUP-RING-THAI-TUE`<br>`#SUP-RING-LOC-TON`<br>`#SUP-RING-TRANG-SINH`<br>`#SUP-PAIR-RULE` | `MDC-SUPGRP/1#SUP-GRP` | `b3.domain-contract/1` (`b3.p2-domain-decisions/1`) | `["S1"]` | `AUTHORITY_V2.scope-002` (or standalone `scope-004`) | Gate-unlocks **4 standalone cohorts across 4 cells** (`thien_khoc`/`thien_hu` × `menh`/`phu_mau` in Batch K, all `4` positive-match) + **10 dual-gated `SUPGRP` cells** (`55` cohorts / `54` cells with `SUPCTX + SUPBR`). |
| **4** | **`MDC-SUPSET/1`** | `#SUP-SET-LUC-CAT`<br>`#SUP-SET-LUC-SAT`<br>`#SUP-SET-TU-HOA` | `MDC-SUPSET/1#SUP-JI`<br>`MDC-SUPSET/1#SUP-SISHA`<br>`MDC-SUPSET/1#SUP-SHA` | `b3.domain-contract/1` (`b3.p2-domain-decisions/1`) | `["S1", "S2", "S3"]` | `AUTHORITY_V2.scope-002` (or `scope-005`); **requires `MDC-SUPCTX/1#SUP-ZONE`** (`SUP-SHA` requires `SUP-SISHA`) | Combined with `1`–`3` (`MDC-SUP-ALL`): gate-unlocks **all 99 Wave 3/13–15 supporting cohorts across 94 cells** (`81` `SOURCE_READY` + `11` `BLK` + `1` `WH` + `1` `REL`) and **all 105 total prepared supporting cohorts across 100 distinct cells** (adding 6 Wave 5 Batch N `Mệnh` cohorts -> **`87/99` `SOURCE_READY` prepared**; **`52` clean + `5` `or`-branching = `57` positive-match cohorts / `54` cells** immediately review-ready, including all `5/5` Handoff Trio cells, plus `48` ext-blocker fail-closed cohorts). |
| **5** | **`MDC-D2/1`** | `#D2-CAT`<br>`#D2-ELIG` | `MDC-D2/1#D2-STRUCT`<br>`MDC-D2/1#D2-DIGEST`<br>`MDC-D2/1#D2-UNIT` | `b3.domain-contract/1` (`b3.domain-decisions/1`) | `["S1", "S2", "S3"]` | `AUTHORITY_V2.scope-003` (or `scope-002`); `D2-UNIT` requires `D2-STRUCT` + `D2-DIGEST` | Unlocks **3 / 46** structural `APPLIES` (`FD-02`, `FD-06`, `FD-P3-28`), **46 / 46** canonical `definitionDigestV1`, and **1 / 46 unit-eligible formation**: First P3 Formation Pilot **`FD-P3-28` (*Phiếm Thủy Đào Hoa*, candidate `P3C-28-02`, unit `P3:formation:phiem_thuy_dao_hoa:1`)** verified across both `p3FormationPilotReadiness.js` (`#773`) and `fdP328Pilot.js` (`#764`) and ready for editorial review & release wiring. |
| **6** | **`MDC-D4/1`** | `#D4-SYN` | `MDC-D4/1#D4-A` | `b3.domain-contract/1` (`b3.domain-decisions/1`) | `["S1"]` | `AUTHORITY_V2.scope-003` (or standalone `scope-004`) | Flips `wholeChart.domain.d4.status` to `ACTIVE`, lifts `D4_NOT_ADOPTED` on **12 palace dossiers + 5 whole-chart blocks**, adopts **2** `presentationOrder` rules (`J2:664` Tật Ách, `J2:601–603` Tử Tức). **Authorizes only bounded, evidence-attributed synthesis (`method: 'NONE'`) over released units; never unrestricted synthesis prose (`0` public prose).** |
| **7** | **`MDC-D7/1`** | `#D7-TEMP` | `MDC-D7/1#D7-LN1` | `b3.domain-contract/1` (`b3.domain-decisions/1`) | `["S1"]` | `AUTHORITY_V2.scope-003` (or standalone `scope-005`) | Resolves **1 / 4** temporal structural layers (`LUU_THAI_TUE` pointer via `LUU_THAI_TUE_QUANSHU_YEAR_BRANCH`) and advances `TEMPORAL_CONVENTIONS` adopted count from `2/20` to **3/20**. Preserves strict Natal-First ordering; `DAI_VAN`, `TIEU_VAN`, `LUU_NIEN`, and all temporal prose remain `UNRESOLVED`/`WITHHELD`. |
| **Ext** | **`SUP-EXT-BLOCKERS`** | `OD-SUPBR-EXT-01`<br>`OD-SUP-VERB-HAO-01`<br>`OD-SUP-THAN-01`<br>`OD-SUP-W1-LEADS-01` | Post-`MDC-SUP*` residual operands (`48` fail-closed cohorts in Batches F–J, L, M, N) | `b3.supporting-extended-blockers-spec/1` | Default Option A fail-closed baseline *(or narrow `hoa_tinh` / `VH-1..3` / `Q1–Q2` extensions)* | Follows Packages 1–4 (`MDC-SUP-ALL`); all `26` non-`J2` brightness cells & `6` pre-`J2:553` `Mệnh` cells prepared as fail-closed `INERT` cohorts (`#772`) | Governs **`26`** non-`J2` brightness cells, **`18`** non-`SUP-ZONE` verb/`耗忌`/open-punctuation clauses, **`11`** `Mệnh, Thân`/Ch.11–14 cells + `1` temporal `dau_quan:quan_loc` (`12` remaining unprepared `SOURCE_READY`), and **`13`** classical W1 leads while preserving the **`473/948` `SOURCE_RESEARCHED` / `475` `NO_SOURCE` ceiling** and 6 mandatory quarantine groups. |

---

## 1. Consolidated 1-Click Wave 5 GitHub Owner Approval Comment (`OD-WAVE5-ALL-01`)

> **How to use (Fastest 1-Click Path):** To adopt all 7 Wave 5 contracts in a single GitHub comment on the adoption PR/issue, copy and paste the block below, replacing `<MERGE_COMMIT_SHA>` with the 40-hex commit SHA on `main` being reviewed. (Individual per-contract approval comments are provided in Sections 2–8 below.)

```text
OD-WAVE5-ALL-01: As a one-off authority-model change to the AUTHORITY_V2 lane set up under OD-AUTH-HIST-1, limited to these seven Wave 5 contracts (MDC-SUPCTX/1, MDC-SUPBR/1, MDC-SUPGRP/1, MDC-SUPSET/1, MDC-D2/1, MDC-D4/1, MDC-D7/1) and not a reusable policy, I authorize the AUTHORITY_V2 scope extensions (AUTHORITY_V2.scope-002 and AUTHORITY_V2.scope-003, or standalone scope-002..scope-005) adding:
- MDC-SUPCTX/1 (decisions SUP-EX1, SUP-ZONE, SUP-SOLO, SUP-XIANGSHENG)
- MDC-SUPBR/1 (decision SUP-BR)
- MDC-SUPGRP/1 (decision SUP-GRP)
- MDC-SUPSET/1 (decisions SUP-JI, SUP-SISHA, SUP-SHA)
- MDC-D2/1 (decisions D2-STRUCT, D2-DIGEST, D2-UNIT)
- MDC-D4/1 (decision D4-A)
- MDC-D7/1 (decision D7-LN1)
to the AUTHORITY_V2 scope, and at commit <MERGE_COMMIT_SHA> I ADOPT:
1. MDC-SUPCTX/1 / SUP-CTX-DFR/1 (spec docs/planning/adoption/pending/MDC-SUPCTX/supporting-context-decisions.v1.draft.json, sha256 7fcf8b05280c852b88a3c6275e6f6f7afd14bafe383e04c768aecda7c9fea6b4; contract docs/planning/adoption/pending/MDC-SUPCTX/SUPPORTING_DECISION_CONTRACT_SUPCTX.md, sha256 bd44ccf2a4f873e01269ea96a729060fad70058a57e9b54eac364952415f0f0c): statementsAdopted ["S1", "S2", "S3", "S4"].
2. MDC-SUPBR/1 / SUP-BR-DFR/1 (spec docs/planning/adoption/pending/MDC-SUPBR/supporting-brightness-decisions.v1.draft.json, sha256 c8d3fd820cf536276fa2f5bceaa10c8776d3ec28c403fef1b4cdc46ce0d9bff4; contract docs/planning/adoption/pending/MDC-SUPBR/SUPPORTING_DECISION_CONTRACT_SUPBR.md, sha256 0be2dd5c07ad7d6a955a9ec998ba9b352a1b6b9e3009b101a239da69516a07f0; J2 profile supbr-j2-wave3 v1 contentSha256 a9926378d7366e2b2a33ed233d07dda8c382696768e9bb6286a13d0c2e7bc4ff): statementsAdopted ["S1"].
3. MDC-SUPGRP/1 / SUP-GRP-DFR/1 (spec docs/planning/adoption/pending/MDC-SUPGRP/supporting-group-decisions.v1.draft.json, sha256 1561d92a1bac7b93b5d7e5297f76fb0ee6110d09b1418f82bab84b48caeeab86; contract docs/planning/adoption/pending/MDC-SUPGRP/SUPPORTING_DECISION_CONTRACT_SUPGRP.md, sha256 1f764c7e6edcb799bbb65cceb0e16d6da35c246c1a9e473f8f80ef053f5e083d): statementsAdopted ["S1"] (Option A: CO_HOST_ONLY; DZ1485 and OD-SUP-KV-01 Point 2 remain excluded).
4. MDC-SUPSET/1 / SUP-SET-DFR/1 (spec docs/planning/adoption/pending/MDC-SUPSET/supporting-set-decisions.v1.draft.json, sha256 cb841478a20bcc9bdc107771595a8bd729c2464cf1dab835a5d248f65d044464; contract docs/planning/adoption/pending/MDC-SUPSET/SUPPORTING_DECISION_CONTRACT_SUPSET.md, sha256 b00a1cc0b39324ec0189b1151cccc8d8e6f4e97c632b486ed376a35ff97906f3): statementsAdopted ["S1", "S2", "S3"] (with mandatory host and co-host self-exclusion EXCLUDE_HOST_AND_COHOSTS_FROM_SET_MATCH and disclosed wider arms).
5. MDC-D2/1 / D2-DFR/1 (spec backend/src/knowledge/semantics/domainContracts/d2-d4-d7-decisions.v1.json, sha256 ac0df917e80dd1f7b07957c9376755fe6243199098e14f02245be3e415f4bed8; record docs/planning/adoption/pending/D2/D2.decision-record.md, sha256 f50e46fc429666eceac4ce37b4305a2598944f3613224d8fcadcb60a63643c97): statementsAdopted ["S1", "S2", "S3"] (unblocking FD-P3-28 Phiếm Thủy Đào Hoa candidate P3C-28-02 at definitionDigestV1 3bfde274f0571f11f7dacf17f8fa0729f87b1abdcbd990ecdde49b3067a4e8cd for independent editorial review; conflict groups D2P-3/5/6/7/8/11 remain open).
6. MDC-D4/1 / D4-DFR/1 (spec backend/src/knowledge/semantics/domainContracts/d2-d4-d7-decisions.v1.json, sha256 ac0df917e80dd1f7b07957c9376755fe6243199098e14f02245be3e415f4bed8; record docs/planning/adoption/pending/D4/D4.decision-record.md, sha256 2c63c38a16fe2349ea5152d637b190cfbcfb8ec75fc48fd65d81715d48b4da22): statementsAdopted ["S1"] (authorizing only bounded, evidence-attributed synthesis metadata with method: NONE, claim references, unknown propagation, and presentationOrder over released units; unrestricted synthesis prose and public synthesis publication stay WITHHELD).
7. MDC-D7/1 / D7-DFR/1 (spec backend/src/knowledge/semantics/domainContracts/d2-d4-d7-decisions.v1.json, sha256 ac0df917e80dd1f7b07957c9376755fe6243199098e14f02245be3e415f4bed8; record docs/planning/adoption/pending/D7/D7.decision-record.md, sha256 7f1d2009bf3b559d94a30fef495abc0a9822fe0dcadeaf6ae0759228ccfa7d49): statementsAdopted ["S1"] (calculation-only for LUU_THAI_TUE_QUANSHU_YEAR_BRANCH with strict Natal-First ordering; adopts no period meaning and does not resolve Lưu Niên, Đại Vận, or Tiểu Vận).
This adoption authenticates no source, clears no third-party rights, and releases no unit without independent AI editorial review under Release Governance V2.
```

---

## 2. Package 1: `MDC-SUPCTX/1` — Supporting Contextual Authority (`#SUP-SCOPE`, `#SUP-COHOST`, `#SUP-TABLE-ID`)

### 2.1 Contract Identity, Schemas & Pinned LF SHA-256 Digests
- **Contract ID:** `MDC-SUPCTX/1` (Decision Spec ID: `SUP-CTX-DFR/1`)
- **Conceptual Domain Keys:** `#SUP-SCOPE` (palace/zone evaluation scope `J2:553–847`), `#SUP-COHOST` (solitary `獨守`/`單居` vs co-host evaluation & contrary tail exclusion), `#SUP-TABLE-ID` (source table/branch identity & `相生` at `寅`)
- **Runtime Decision Keys (`contracts.js`):** `MDC-SUPCTX/1#SUP-EX1` (`S1`), `MDC-SUPCTX/1#SUP-ZONE` (`S2`), `MDC-SUPCTX/1#SUP-SOLO` (`S3`), `MDC-SUPCTX/1#SUP-XIANGSHENG` (`S4`)
- **Contract / Spec Schema:** `b3.domain-contract/1` (runtime decision spec schema `b3.p2-domain-decisions/1`; owner adoption schema `b3.owner-adoption/1`; scope extension schema `b3.domain-authority-v2-scope-extension/1`)

| Artifact Role | Repository Path | LF SHA-256 Digest |
| --- | --- | --- |
| Reviewed Contract (`c.docPath`) | `docs/planning/adoption/pending/MDC-SUPCTX/SUPPORTING_DECISION_CONTRACT_SUPCTX.md` | `bd44ccf2a4f873e01269ea96a729060fad70058a57e9b54eac364952415f0f0c` |
| Decision Spec (`specOf(c).path`) | `docs/planning/adoption/pending/MDC-SUPCTX/supporting-context-decisions.v1.draft.json` | `7fcf8b05280c852b88a3c6275e6f6f7afd14bafe383e04c768aecda7c9fea6b4` |
| Pending Owner Adoption Template (`.adoption.v2.json`) | `docs/planning/adoption/pending/MDC-SUPCTX/SUPCTX.adoption.v2.staged.json` | `83113b4a4dc42418a2922097c05d06b04e771cef35bf3ad66f08ea399adde1b8` |
| Pending AI-Delegated Draft | `docs/planning/adoption/pending/MDC-SUPCTX/SUPCTX.ai-delegated.draft.json` | `3b5a61550a1b6b5a1b5283fcb9cda99cf8837d588ab2e2ac19c03082ab868739` |
| Pending Standalone Scope Extension | `docs/planning/adoption/pending/MDC-SUPCTX/AUTHORITY_V2.scope-supctx.staged.json` | `923e91eabd0d499dbd00e53a4c1f235e2d38951336cfa50ab73d4c14e40d0051` |
| Pending Batch Scope Extension (`MDC-SUP-ALL`) | `docs/planning/adoption/pending/MDC-SUP-ALL/AUTHORITY_V2.scope-002.staged.json` | `f3fb4cb263c1dd19cb3594a33eae82769996d6256e62b277c5a9bf6e95ab5962` |

### 2.2 Proposed Choices (`statementsAdopted`), Alternatives & Source Limitations
- **Proposed `statementsAdopted`:** `["S1", "S2", "S3", "S4"]`
  - **`S1` (`MDC-SUPCTX/1#SUP-EX1` — `#SUP-COHOST` / Contrary Tail Exclusion):** Own-entry contrary tail exclusion on a favourable or neutral base in `J2:553–847` (`EX-1` entry level, host presence, `SUP-ZONE` verbs only); adverse bases are never excluded (`J2:682`, `627`, `709`), and softening tails (`J2:684`, `785`, `843`) remain untouched. Requires `SUP-ZONE`.
  - **`S2` (`MDC-SUPCTX/1#SUP-ZONE` — `#SUP-SCOPE` / Supporting Tail Zone):** Bare `加`/`見` = host-palace presence (opposite-palace-only evaluates `UNRESOLVED`, `三方`-only is disclosed); bare `會` (`J2:706`) evaluates 3-way (`DSP-64`/`ZONE_TAM_HOP`/`ZONE_HOST` agreement); `見` governs `湊` in `見…湊` while bare `湊` (`J2:823`) stays `UNRESOLVED`.
  - **`S3` (`MDC-SUPCTX/1#SUP-SOLO` — `#SUP-COHOST` / Solitary `獨守`/`單居`):** 3-way evaluation across the 14 Chính Tinh + 13/14 named minor stars in `J2:553–847` agreeing with `SOLO-DEF` supporting arm and `NO_OTHER_STAR` (with `NO_OTHER_STAR` flag disclosed). Excludes `單守` (`J2:436`, `507`) and open-punctuation `J2:807`.
  - **`S4` (`MDC-SUPCTX/1#SUP-XIANGSHENG` — `#SUP-TABLE-ID` / `相生` at `寅`):** Restates `SZ-A′` for supporting stars: `相生` applies only at `寅` (`branchId === 3`) for single-element stars where `SZ-A` and `SZ-B` agree (`loc_ton` 土 -> `DOES_NOT_APPLY`; `van_khuc` 水 -> `UNRESOLVED`).
- **Alternatives Considered:**
  - *Option B (Recommended Turnkey Direct Owner Adoption via `b3.owner-adoption/1`):* Adopt `S1..S4` (or `S1..S3`) directly via `SUPCTX.adoption.v2.staged.json` + `AUTHORITY_V2.scope-002.json`.
  - *Option A (AI-Delegated Adoption via `b3.ai-delegated-domain-decision/1`):* Requires backfilling sub-agent `agentId` (`a61475364a6d9fbfc`), Lead selection, and Owner scope-extension merge.
  - *Option C (Keep `INERT`):* Leave all 4 keys inactive (`0` supporting contextual cohorts unlocked).
- **Source Limitations:** Bound to `derived-juan2.txt` (`iztro-juan2-2f00e2ab0c80`, `secondary_transcription`, `originalEditionAuthenticated: false`, rights `UNRESOLVED`). Undecided adverse limbs (`J2:569`, `570` `有空劫欠力`, `J2:838` `廉貞同早刑`), `J2:625`, `耗忌`, `多/少/眾`, `截路空亡`, `權祿`, `身命` scope, and `有製/無製` remain fail-closed `UNRESOLVED`.

### 2.3 Dependencies & Concrete Unlock Impact
- **Dependencies:** `SUP-EX1` (`S1`) requires `SUP-ZONE` (`S2`). Furthermore, in `contracts.js:324` (`closeDecisions()`), `MDC-SUPCTX/1#SUP-ZONE` is the **root prerequisite** for `MDC-SUPSET/1#SUP-JI` and `MDC-SUPSET/1#SUP-SISHA`. Requires `AUTHORITY_V2.scope-002` (combined or standalone).
- **Concrete Unlock Impact (`unlock-simulation-wave15.json` & [`dependency-queue.v1.json`](../../../engineering/release-preparation/supporting-wave5-batches/dependency-queue.v1.json) Subset `1`):**
  - **Standalone (`MDC-SUPCTX/1` only):** Gate-unlocks **30 prepared cohorts across 29 distinct cells** (`20` clean cohorts in `batch-a-supctx-ready-1` [`9`], `batch-b-supctx-ready-2` [`9`], and `batch-m-v3-sibling-successors` [`loc_ton:dien_trach:2,:3`], plus `10` ext-gated cohorts in `batch-f-supctx-ext-gated` including `1` `or`-branching positive-match `linh_tinh:huynh_de:1` = **`21` positive-match cohorts across `20` distinct cells**, `9` extra-unresolved fail-closed cohorts; `28` `SOURCE_READY` cells + `1` `REGISTERED_WITHHELD` `loc_ton:dien_trach`).
  - **Remaining Separate Gates:** Source authentication & rights remain `UNRESOLVED`; each candidate unit still requires independent AI editorial review (`b3-release-policy/3`) and canonical V3 release artifact publication before serving on the UI.

### 2.4 Ready-to-Paste GitHub Owner Approval Comment (`MDC-SUPCTX/1`)
```text
OD-SUPCTX-01: As a one-off authority-model change to the AUTHORITY_V2 lane set up under OD-AUTH-HIST-1, I authorize the scope extension AUTHORITY_V2.scope-002 adding contract MDC-SUPCTX/1 (decisions SUP-EX1, SUP-ZONE, SUP-SOLO, SUP-XIANGSHENG) to the AUTHORITY_V2 scope, and at commit <MERGE_COMMIT_SHA> I ADOPT SUP-CTX-DFR/1 (spec docs/planning/adoption/pending/MDC-SUPCTX/supporting-context-decisions.v1.draft.json, sha256 7fcf8b05280c852b88a3c6275e6f6f7afd14bafe383e04c768aecda7c9fea6b4; contract docs/planning/adoption/pending/MDC-SUPCTX/SUPPORTING_DECISION_CONTRACT_SUPCTX.md, sha256 bd44ccf2a4f873e01269ea96a729060fad70058a57e9b54eac364952415f0f0c): statementsAdopted ["S1", "S2", "S3", "S4"]. This adoption authenticates no source, clears no rights, and releases no unit without independent AI editorial review under Release Governance V2.
```

---

## 3. Package 2: `MDC-SUPBR/1` — Supporting Brightness Authority (`#SUP-BR-PROFILE`, `#SUP-BR-GATE`)

### 3.1 Contract Identity, Schemas & Pinned LF SHA-256 Digests
- **Contract ID:** `MDC-SUPBR/1` (Decision Spec ID: `SUP-BR-DFR/1`)
- **Conceptual Domain Keys:** `#SUP-BR-PROFILE` (`supbr-j2-wave3` v1 J2-bound supporting brightness profile & `INF-SUPBR-FOLD-01` normalization), `#SUP-BR-GATE` (fail-closed gate for unmapped tokens `閑宮`, impossible branches, and 26 non-`J2` supporting brightness cells)
- **Runtime Decision Keys (`contracts.js`):** `MDC-SUPBR/1#SUP-BR` (`S1`)
- **Contract / Spec Schema:** `b3.domain-contract/1` (runtime decision spec schema `b3.p2-domain-decisions/1`; owner adoption schema `b3.owner-adoption/1`; scope extension schema `b3.domain-authority-v2-scope-extension/1`)

| Artifact Role | Repository Path | LF SHA-256 Digest |
| --- | --- | --- |
| Reviewed Contract (`c.docPath`) | `docs/planning/adoption/pending/MDC-SUPBR/SUPPORTING_DECISION_CONTRACT_SUPBR.md` | `0be2dd5c07ad7d6a955a9ec998ba9b352a1b6b9e3009b101a239da69516a07f0` |
| Decision Spec (`specOf(c).path`) | `docs/planning/adoption/pending/MDC-SUPBR/supporting-brightness-decisions.v1.draft.json` | `c8d3fd820cf536276fa2f5bceaa10c8776d3ec28c403fef1b4cdc46ce0d9bff4` |
| Pending Owner Adoption Template (`.adoption.v2.json`) | `docs/planning/adoption/pending/MDC-SUPBR/SUPBR.adoption.v2.staged.json` | `62b5358e603d099bdc51341598e4b8cfb2d2cf62a94ace38fca8eb662cc1a8cd` |
| Pending AI-Delegated Draft | `docs/planning/adoption/pending/MDC-SUPBR/SUPBR.ai-delegated.draft.json` | `b61efbcc439430a474bd9dedfb9c3d7216b903c3b6506642802c7846ecd84887` |
| Pending Standalone Scope Extension | `docs/planning/adoption/pending/MDC-SUPBR/AUTHORITY_V2.scope-supbr.staged.json` | `386034d602baa40815856b087407cbea43064b1e42bd33fb39e992dab9115b37` |
| J2 Supporting Brightness Profile (`file` / `contentSha256`) | `backend/src/data/brightness-profiles/supporting/supbr-j2-wave3.v1.json` | File LF SHA-256: `d616583e093f71d1f4ed268725ecd3c4e87811e75763e6e5f05c0c88bb4f0afb`<br>Pinned `contentSha256`: `a9926378d7366e2b2a33ed233d07dda8c382696768e9bb6286a13d0c2e7bc4ff` |

### 3.2 Proposed Choices (`statementsAdopted`), Alternatives & Source Limitations
- **Proposed `statementsAdopted`:** `["S1"]`
  - **`S1` (`MDC-SUPBR/1#SUP-BR` — `#SUP-BR-PROFILE` + `#SUP-BR-GATE`):** Evaluates J2-bound brightness leaves for `van_khuc` (12 branches, `J2:404–407`: `入廟` `丑巳酉`, `旺地` `卯未亥`, `得地` `子辰申`, `和平` `寅`, `陷地` `午戌`), `kinh_duong` (8 reachable branches, `J2:454–455`: `入廟` `辰戌丑未`, `陷地` `子午卯酉`), and `da_la` (8 reachable branches, `J2:468–469`: `入廟` `辰戌丑未`, `陷地` `寅申巳亥`) using `supbr-j2-wave3` v1 (`contentSha256: a9926378d7366e2b2a33ed233d07dda8c382696768e9bb6286a13d0c2e7bc4ff`) and fold inference `INF-SUPBR-FOLD-01`. Unmapped tokens (`閑宮` at `J2:459` `kinh_duong:menh`) and structurally impossible branches (`kinh_duong` `寅申巳亥`, `da_la` `子卯午酉`) fail closed as `UNRESOLVED`.
- **Alternatives Considered:**
  - *Option B (Recommended Direct Owner Adoption via `b3.owner-adoption/1`):* Adopt `S1` via `SUPBR.adoption.v2.staged.json` + `AUTHORITY_V2.scope-002.json` (or `scope-003.json`).
  - *Option A (Narrow AI-Delegated Adoption):* Adopt via `SUPBR.ai-delegated.draft.json` after Lead selection and Owner scope extension.
  - *Option C (Keep `INERT`):* Leave `MDC-SUPBR/1#SUP-BR` inactive.
- **Source Limitations & School Variance:**
  - Preserves cross-school disagreements visibly without averaging: `van_khuc` has 5 hard polarity conflicts between `J2`/`WQC` and runtime `starStatus.json` (`丑, 辰, 巳, 亥` `J2` `+` vs `RT` `−`; `戌` `J2` `−` vs `RT` `+`) plus `寅` (`和平` vs `RT` `Đ`, `WS3` `陷`); `kinh_duong` conflicts at `子, 酉` (`W1C`/`W1V` `旺` vs `J2`/`WQC`/`WS3` `陷`); `da_la` conflicts at `亥` (`W1V` `地` vs `J2`/`WQC`/`WS3` `陷`). `supBr.js` is strictly isolated from `starStatus.json`.
  - All 26 non-`J2` brightness-conditioned supporting cells (`van_xuong`, `hoa_tinh`, `linh_tinh`, `ta_phu`, `huu_bat`, `loc_ton:menh`) remain fail-closed (`OD-SUPBR-EXT-01`; audited in [`supbr-ext-primary-witness-matrix.v1.json`](SUP-EXT-BLOCKERS/supbr-ext-primary-witness-matrix.v1.json)).

### 3.3 Dependencies & Concrete Unlock Impact
- **Dependencies:** Independent at the contract level (`requires: []`), but pairs with `MDC-SUPCTX/1` (`#SUP-ZONE`, `#SUP-EX1`, `#SUP-SOLO`) and `MDC-SUPSET/1` on multi-gated cohorts. Requires `AUTHORITY_V2.scope-002` (combined) or `AUTHORITY_V2.scope-003` (standalone).
- **Concrete Unlock Impact (`unlock-simulation-wave15.json` & [`dependency-queue.v1.json`](../../../engineering/release-preparation/supporting-wave5-batches/dependency-queue.v1.json) Subsets `2` & `3`):**
  - **Standalone (`MDC-SUPBR/1` only):** Gate-unlocks **5 prepared cohorts across 5 distinct cells** (`4` clean cohorts in `batch-c-supbr-ready`: `da_la:menh:1`, `kinh_duong:no_boc:1`, `kinh_duong:quan_loc:1`, `kinh_duong:tai_bach:1`, plus `1` ext-gated cohort `van_khuc:dien_trach:1` in `batch-g-supbr-ext-gated` = **`4` positive-match cohorts / `4` cells**; `5` `SOURCE_READY` cells).
  - **Combined with `MDC-SUPCTX/1` (`SUPCTX + SUPBR`):** Gate-unlocks **45 prepared cohorts across 44 distinct cells** (`28` clean cohorts across Batches A, B, C, M + `3` `or`-branching positive-match cohorts in Batches F–G = **`31` positive-match cohorts / `30` cells**; `43` `SOURCE_READY` cells, adding `kinh_duong:dien_trach`, `da_la:tai_bach`, `van_khuc:no_boc`, `van_khuc:quan_loc`, `van_khuc:phu_mau:1`, `van_khuc:menh:1`, `van_khuc:tat_ach:1`, etc.).
  - **Remaining Separate Gates:** Source authentication/rights (`UNRESOLVED`), independent AI editorial review (`b3-release-policy/3`), and V3 release publication.

### 3.4 Ready-to-Paste GitHub Owner Approval Comment (`MDC-SUPBR/1`)
```text
OD-SUPBR-01: As a one-off authority-model change to the AUTHORITY_V2 lane set up under OD-AUTH-HIST-1, I authorize the scope extension AUTHORITY_V2.scope-002 (or AUTHORITY_V2.scope-003) adding contract MDC-SUPBR/1 (decision SUP-BR) to the AUTHORITY_V2 scope, and at commit <MERGE_COMMIT_SHA> I ADOPT SUP-BR-DFR/1 (spec docs/planning/adoption/pending/MDC-SUPBR/supporting-brightness-decisions.v1.draft.json, sha256 c8d3fd820cf536276fa2f5bceaa10c8776d3ec28c403fef1b4cdc46ce0d9bff4; contract docs/planning/adoption/pending/MDC-SUPBR/SUPPORTING_DECISION_CONTRACT_SUPBR.md, sha256 0be2dd5c07ad7d6a955a9ec998ba9b352a1b6b9e3009b101a239da69516a07f0; profile supbr-j2-wave3 v1 contentSha256 a9926378d7366e2b2a33ed233d07dda8c382696768e9bb6286a13d0c2e7bc4ff): statementsAdopted ["S1"]. This adoption authenticates no source, clears no rights, and releases no unit without independent AI editorial review under Release Governance V2.
```

---

## 4. Package 3: `MDC-SUPGRP/1` — Supporting Group/Ring Authority (`#SUP-RING-THAI-TUE`, `#SUP-RING-LOC-TON`, `#SUP-RING-TRANG-SINH`, `#SUP-PAIR-RULE`)

### 4.1 Contract Identity, Schemas & Pinned LF SHA-256 Digests
- **Contract ID:** `MDC-SUPGRP/1` (Decision Spec ID: `SUP-GRP-DFR/1`)
- **Conceptual Domain Keys:** `#SUP-RING-THAI-TUE` (Thái Tuế ring pair `thien_khoc`–`thien_hu` & ring exclusions), `#SUP-RING-LOC-TON` (Bác Sỹ / Lộc Tồn ring non-co-occupying guard `kinh_duong`–`da_la`), `#SUP-RING-TRANG-SINH` (Tràng Sinh ring & `DZ1485` 18-star system hard exclusion), `#SUP-PAIR-RULE` (`CO_HOST_ONLY` single-palace `JOINT` attribution across 10 classical co-hostable pairs)
- **Runtime Decision Keys (`contracts.js`):** `MDC-SUPGRP/1#SUP-GRP` (`S1`)
- **Contract / Spec Schema:** `b3.domain-contract/1` (runtime decision spec schema `b3.p2-domain-decisions/1`; owner adoption schema `b3.owner-adoption/1`; staged scope schema `b3.authority-v2-scope-staged/1` -> materialized as `b3.domain-authority-v2-scope-extension/1`)

| Artifact Role | Repository Path | LF SHA-256 Digest |
| --- | --- | --- |
| Reviewed Contract (`c.docPath`) | `docs/planning/adoption/pending/MDC-SUPGRP/SUPPORTING_DECISION_CONTRACT_SUPGRP.md` | `1f764c7e6edcb799bbb65cceb0e16d6da35c246c1a9e473f8f80ef053f5e083d` |
| Decision Spec (`specOf(c).path`) | `docs/planning/adoption/pending/MDC-SUPGRP/supporting-group-decisions.v1.draft.json` | `1561d92a1bac7b93b5d7e5297f76fb0ee6110d09b1418f82bab84b48caeeab86` |
| Pending Owner Adoption Template (`.adoption.v2.json`) | `docs/planning/adoption/pending/MDC-SUPGRP/SUPGRP.adoption.v2.staged.json` | `0af7b70a30d7b50ca8f0abe2c4ee86291ee78b83c25c17e6092e7c5024b8aeee` |
| Pending AI-Delegated Draft | `docs/planning/adoption/pending/MDC-SUPGRP/SUPGRP.ai-delegated.draft.json` | `ee0bd4e1f24ca344c219da659b6aa42881a0b684572efa265f700de695a2d829` |
| Pending Standalone Scope Extension | `docs/planning/adoption/pending/MDC-SUPGRP/AUTHORITY_V2.scope-supgrp.staged.json` | `7e8ae21f8406ea6f7df1c40652aa0f9cf8f45cb2b4b809aa08b724bba1ab8fb7` |

### 4.2 Proposed Choices (`statementsAdopted`), Alternatives & Source Limitations
- **Proposed `statementsAdopted`:** `["S1"]` (Option A: `CO_HOST_ONLY`)
  - **`S1` (`MDC-SUPGRP/1#SUP-GRP` — `#SUP-PAIR-RULE`, `#SUP-RING-THAI-TUE`, `#SUP-RING-LOC-TON`, `#SUP-RING-TRANG-SINH`):** A single-palace `JOINT` pair/group clause evaluates `MATCH` **only** when every named star of the allowed classical pair simultaneously occupies that function palace on the chart (`CO_HOST_ONLY`), with mandatory `relationNoticeVi` and `sourceDisclosureVi` joint-scope disclosure.
  - **10 Allowed Classical Co-Hostable Pairs:** `["ta_phu", "huu_bat"]`, `["van_xuong", "van_khuc"]`, `["thien_khoc", "thien_hu"]` (`#SUP-RING-THAI-TUE`), `["hoa_tinh", "linh_tinh"]`, `["dia_khong", "dia_kiep"]`, `["tam_thai", "bat_toa"]`, `["an_quang", "thien_quy"]`, `["thai_phu", "phong_cao"]`, `["long_tri", "phuong_cac"]`, `["co_than", "qua_tu"]`.
  - **Ring & Pair Hard Exclusions:**
    - `kinh_duong`–`da_la` (`#SUP-RING-LOC-TON`, `Lộc Tồn ± 1`) and `thien_khoi`–`thien_viet` (`OD-SUP-KV-01` Point 2) **never co-occupy** the same palace in B3 placement and never fire under `CO_HOST_ONLY`.
    - `DZ1485` (`萬曆續道藏` 十八飛星, `#SUP-RING-TRANG-SINH` / ring homonym collision where `死符=天刑`) is hard-excluded (`DZ1485_SHIBA_FEIXING_SYSTEM`).
- **Alternatives Considered:**
  - *Option A (Recommended — `CO_HOST_ONLY` via `S1`):* Strict simultaneous co-occupancy in the function palace across the 10 pairs.
  - *Option B (`CO_HOST_OR_UNRESOLVED`):* Same runtime effect on the 10 pairs, plus explicit `UNRESOLVED` marker on non-co-occupying `JOINT` clauses.
  - *Option C (Keep `INERT`):* Keep all `JOINT` pair/group palace clauses blocked (`0` unlocked).
- **Source Limitations:** `J2` (`derived-juan2.txt`) and `W4` (`Tân Biên`) `JOINT` headings name pairs together without specifying whether single-star occupancy suffices; `CO_HOST_ONLY` is the conservative intersection that prevents false single-star triggers while keeping `OD-SUP-KV-01` Point 2 (`Thiên Khôi–Thiên Việt` 12 cells) barred.

### 4.3 Dependencies & Concrete Unlock Impact
- **Dependencies:** Independent in `contracts.js` (`requires: []`); pairs with `MDC-SUPCTX/1` (`#SUP-ZONE`, `#SUP-EX1`) and `MDC-SUPSET/1` on Wave 14 pair cohorts. Requires `AUTHORITY_V2.scope-002` (combined) or `AUTHORITY_V2.scope-004` (standalone).
- **Concrete Unlock Impact (`unlock-simulation-wave15.json` & [`dependency-queue.v1.json`](../../../engineering/release-preparation/supporting-wave5-batches/dependency-queue.v1.json) Subsets `4`, `5`, `7`, `15`):**
  - **Standalone (`MDC-SUPGRP/1` only):** Gate-unlocks **4 prepared cohorts across 4 distinct cells** (`thien_khoc:menh:1`, `thien_hu:menh:1`, `thien_khoc:phu_mau:1`, `thien_hu:phu_mau:1` in `batch-k-supgrp-cohost-ready` — all `4/4` clean positive-match).
  - **Combined with `MDC-SUPCTX/1` (+ `MDC-SUPSET/1`):** Gate-unlocks **12 total `SUPGRP`-dependent cohorts across 10 distinct `SUPGRP` cells** (`6` clean in `batch-k-supgrp-cohost-ready` + `6` `HAO_KY_IDENTITY`/`COSTAR_RELATION_SCOPE`-gated in `batch-l-supgrp-blocked-ext`; plus `van_khuc:phuc_duc:1` in `batch-k` which uses `SUPBR + SUPCTX + SUPSET` across the `11` `BLOCKED_WITH_EVIDENCE` cells).
  - **Remaining Separate Gates:** Source authentication/rights (`UNRESOLVED`), independent AI editorial review (`b3-release-policy/3`), and V3 release publication.

### 4.4 Ready-to-Paste GitHub Owner Approval Comment (`MDC-SUPGRP/1`)
```text
OD-SUPGRP-01: As a one-off authority-model change to the AUTHORITY_V2 lane set up under OD-AUTH-HIST-1, I authorize the scope extension AUTHORITY_V2.scope-002 (or AUTHORITY_V2.scope-004) adding contract MDC-SUPGRP/1 (decision SUP-GRP) to the AUTHORITY_V2 scope, and at commit <MERGE_COMMIT_SHA> I ADOPT SUP-GRP-DFR/1 (spec docs/planning/adoption/pending/MDC-SUPGRP/supporting-group-decisions.v1.draft.json, sha256 1561d92a1bac7b93b5d7e5297f76fb0ee6110d09b1418f82bab84b48caeeab86; contract docs/planning/adoption/pending/MDC-SUPGRP/SUPPORTING_DECISION_CONTRACT_SUPGRP.md, sha256 1f764c7e6edcb799bbb65cceb0e16d6da35c246c1a9e473f8f80ef053f5e083d): statementsAdopted ["S1"] (Option A: CO_HOST_ONLY; DZ1485 and OD-SUP-KV-01 Point 2 remain excluded). This adoption authenticates no source, clears no rights, and releases no unit without independent AI editorial review under Release Governance V2.
```

---

## 5. Package 4: `MDC-SUPSET/1` — Supporting Set/Collective Term Authority (`#SUP-SET-LUC-CAT`, `#SUP-SET-LUC-SAT`, `#SUP-SET-TU-HOA`)

### 5.1 Contract Identity, Schemas & Pinned LF SHA-256 Digests
- **Contract ID:** `MDC-SUPSET/1` (Decision Spec ID: `SUP-SET-DFR/1`)
- **Conceptual Domain Keys:** `#SUP-SET-LUC-CAT` (auspicious set `吉`/`吉星`/`諸吉`/`會吉`/`加吉` via `JI-B'` + `Thiên Mã` with mandatory host/co-host self-exclusion), `#SUP-SET-LUC-SAT` (malefic sets `四殺` `SISHA-A` and narrowed bare `殺`/`煞` `SHA-A` with mandatory host/co-host self-exclusion and `空劫` wider-arm disclosure), `#SUP-SET-TU-HOA` (strict Tứ Hóa boundary: `化祿`/`化權`/`化科`/`化忌` stay governed exclusively by `MDC-D3/1#L-10` and `TU_HUA_WITHOUT_D3` is hard-excluded from supporting set expansion)
- **Runtime Decision Keys (`contracts.js`):** `MDC-SUPSET/1#SUP-JI` (`S1`), `MDC-SUPSET/1#SUP-SISHA` (`S2`), `MDC-SUPSET/1#SUP-SHA` (`S3`)
- **Contract / Spec Schema:** `b3.domain-contract/1` (runtime decision spec schema `b3.p2-domain-decisions/1`; owner adoption schema `b3.owner-adoption/1`; staged scope schema `b3.authority-v2-scope-staged/1` -> materialized as `b3.domain-authority-v2-scope-extension/1`)

| Artifact Role | Repository Path | LF SHA-256 Digest |
| --- | --- | --- |
| Reviewed Contract (`c.docPath`) | `docs/planning/adoption/pending/MDC-SUPSET/SUPPORTING_DECISION_CONTRACT_SUPSET.md` | `b00a1cc0b39324ec0189b1151cccc8d8e6f4e97c632b486ed376a35ff97906f3` |
| Decision Spec (`specOf(c).path`) | `docs/planning/adoption/pending/MDC-SUPSET/supporting-set-decisions.v1.draft.json` | `cb841478a20bcc9bdc107771595a8bd729c2464cf1dab835a5d248f65d044464` |
| Pending Owner Adoption Template (`.adoption.v2.json`) | `docs/planning/adoption/pending/MDC-SUPSET/SUPSET.adoption.v2.staged.json` | `56e6a0078d5f94f12409cb9db0ff75e1fd9306f1d89d1458cdac806d505bdebf` |
| Pending AI-Delegated Draft | `docs/planning/adoption/pending/MDC-SUPSET/SUPSET.ai-delegated.draft.json` | `0275588b8d21ca7c3e398b1d699977931eca111de4103651e21cd0b37c6c5064` |
| Pending Standalone Scope Extension | `docs/planning/adoption/pending/MDC-SUPSET/AUTHORITY_V2.scope-supset.staged.json` | `c020f7e7341198aa40e4ab15ba361ae4b1da14e31165362d00ef65f5683639b5` |

### 5.2 Proposed Choices (`statementsAdopted`), Alternatives & Source Limitations
- **Proposed `statementsAdopted`:** `["S1", "S2", "S3"]`
  - **`S1` (`MDC-SUPSET/1#SUP-JI` — `#SUP-SET-LUC-CAT`):** `JI-B'` core 7 auspicious supporting stars (`ta_phu`, `huu_bat`, `van_xuong`, `van_khuc`, `thien_khoi`, `thien_viet`, `thien_ma`) with **mandatory host and co-host self-exclusion (`EXCLUDE_HOST_AND_COHOSTS_FROM_SET_MATCH`)** so that a `JI-B'` host star never trivially self-matches `加吉星`/`諸吉`. Wider arm (`loc_ton`, `tu_vi`, `thien_phu`, `thai_duong`, `thai_am`) evaluates `UNRESOLVED` and is disclosed when no core member matches. Requires `MDC-SUPCTX/1#SUP-ZONE`.
  - **`S2` (`MDC-SUPSET/1#SUP-SISHA` — `#SUP-SET-LUC-SAT` Four Malefics):** `SISHA-A` (`kinh_duong`, `da_la`, `hoa_tinh`, `linh_tinh`) in the host palace with mandatory host and co-host self-exclusion (`KONG_JIE_IN_SISHA` excluded; opposite/`三方`-only presence stays `UNRESOLVED`). Requires `MDC-SUPCTX/1#SUP-ZONE`.
  - **`S3` (`MDC-SUPSET/1#SUP-SHA` — `#SUP-SET-LUC-SAT` Bare `殺`/`煞`):** Narrowed `SHA-A` after `加`/`見`/`無`/`有`/`逢` with mandatory host/co-host self-exclusion; wider arm (`that_sat`, `dia_khong`, `dia_kiep`, `kiep_sat` without a core `SISHA` match) evaluates `UNRESOLVED` (`SHA_WIDER_ARM_UNRESOLVED`). Compound terms (`兇殺`, `惡殺`, `諸殺`, `耗殺`) stay `UNRESOLVED`. Requires `MDC-SUPSET/1#SUP-SISHA`.
  - **`#SUP-SET-TU-HOA` Guard (`TU_HUA_WITHOUT_D3`):** Supporting set predicates never implicitly absorb `化祿`/`化權`/`化科`/`化忌`; Tứ Hóa operands remain governed strictly by `MDC-D3/1#L-10`.
- **Alternatives Considered:**
  - *Option A (Recommended — `S1, S2, S3` with `EXCLUDE_HOST_AND_COHOSTS_FROM_SET_MATCH`):* Prevents self-matching bugs while unlocking 44 set-gated Wave 3/14/15 cohorts (`+ 6` Wave 5 Batch N `Mệnh` cohorts = `50` set-gated cohorts).
  - *Option B (Keep `INERT`):* Leave all supporting collective terms `UNRESOLVED` (`0` set-gated cohorts unlocked).
- **Source Limitations:** Classical `J2` verses use collective shorthand (`加吉`, `諸吉`, `見殺`) inside entries whose subject star is itself a member of `吉` or `殺`; self-exclusion is required for semantic soundness.

### 5.3 Dependencies & Concrete Unlock Impact
- **Dependencies:** **Hard runtime dependency in `closeDecisions()` (`contracts.js:324`):** `SUP-JI` and `SUP-SISHA` require `MDC-SUPCTX/1#SUP-ZONE`, and `SUP-SHA` requires `SUP-SISHA`. Adopting `MDC-SUPSET/1` alone without `MDC-SUPCTX/1` yields **`0 / 99` (`0 / 105`) unlocked cohorts** (`Subset 8` in `unlock-simulation-wave15.json`). Requires `AUTHORITY_V2.scope-002` (or `scope-005`).
- **Concrete Unlock Impact (`unlock-simulation-wave15.json` & [`dependency-queue.v1.json`](../../../engineering/release-preparation/supporting-wave5-batches/dependency-queue.v1.json) Subsets `9`, `11`, `15`):**
  - **With `MDC-SUPCTX/1` (`SUPCTX + SUPSET`, Subset `9`):** Gate-unlocks **67 Wave 3/13–15 cohorts across 64 distinct cells** (plus `5` Wave 5 Batch N cohorts = **`72 / 69` in the 105-cohort pool**; `33` clean + `3` `or`-branching = **`36` positive-match cohorts / `33` cells**).
  - **With `MDC-SUPCTX/1 + MDC-SUPBR/1` (`Trio`, Subset `11`):** Gate-unlocks **87 Wave 3/13–15 cohorts across 84 distinct cells** (plus all `6` Wave 5 Batch N cohorts = **`93 / 90` in the 105-cohort pool**; `46` clean + `5` `or`-branching = **`51` positive-match cohorts / `48` cells**; **all `81/81` Wave 3/13–15 `SOURCE_READY` cells, all `87/87` prepared `SOURCE_READY` cells including Batch N**, and **all `5/5` Handoff Anti 2 Wave 3 Trio cells**: `kinh_duong:thien_di`, `da_la:phuc_duc`, `da_la:no_boc`, `da_la:thien_di`, `van_khuc:tat_ach`).
  - **All 4 Supporting Contracts (`MDC-SUP-ALL`, Subset `15`):** Gate-unlocks **all 99 Wave 3/13–15 cohorts across 94 distinct cells** and **all 105 total prepared cohorts across 100 distinct cells** (**`52` clean + `5` `or`-branching = `57` positive-match cohorts / `54` cells** immediately review-ready; `42` Wave 3/13–15 + `6` Batch N = `48` extra-unresolved fail-closed cohorts).
  - **Remaining Separate Gates:** Source authentication/rights (`UNRESOLVED`), independent AI editorial review (`b3-release-policy/3`), and V3 release publication (`P2:loc_ton:dien_trach:1` remains `HOLD_DO_NOT_SUBMIT` pending successor review of `:4`).

### 5.4 Ready-to-Paste GitHub Owner Approval Comment (`MDC-SUPSET/1` & Batch `OD-SUP-ALL-01`)
- **`MDC-SUPSET/1` Individual Comment (`OD-SUPSET-01` — requires `MDC-SUPCTX/1`):**
```text
OD-SUPSET-01: As a one-off authority-model change to the AUTHORITY_V2 lane set up under OD-AUTH-HIST-1, I authorize the scope extension AUTHORITY_V2.scope-002 (or AUTHORITY_V2.scope-005) adding contract MDC-SUPSET/1 (decisions SUP-JI, SUP-SISHA, SUP-SHA) to the AUTHORITY_V2 scope, and at commit <MERGE_COMMIT_SHA> I ADOPT SUP-SET-DFR/1 (spec docs/planning/adoption/pending/MDC-SUPSET/supporting-set-decisions.v1.draft.json, sha256 cb841478a20bcc9bdc107771595a8bd729c2464cf1dab835a5d248f65d044464; contract docs/planning/adoption/pending/MDC-SUPSET/SUPPORTING_DECISION_CONTRACT_SUPSET.md, sha256 b00a1cc0b39324ec0189b1151cccc8d8e6f4e97c632b486ed376a35ff97906f3): statementsAdopted ["S1", "S2", "S3"] (with mandatory host and co-host self-exclusion EXCLUDE_HOST_AND_COHOSTS_FROM_SET_MATCH and disclosed wider arms). This adoption authenticates no source, clears no rights, and releases no unit without independent AI editorial review under Release Governance V2.
```
- **Recommended 4-Contract Supporting Batch Comment (`OD-SUP-ALL-01` — Packages 1–4 Together):**
```text
OD-SUP-ALL-01: As a one-off authority-model change to the AUTHORITY_V2 lane set up under OD-AUTH-HIST-1, limited to these four supporting-star contracts and not a reusable policy, I authorize the scope extension AUTHORITY_V2.scope-002 adding contracts MDC-SUPCTX/1 (decisions SUP-EX1, SUP-ZONE, SUP-SOLO, SUP-XIANGSHENG), MDC-SUPBR/1 (decision SUP-BR), MDC-SUPGRP/1 (decision SUP-GRP), and MDC-SUPSET/1 (decisions SUP-JI, SUP-SISHA, SUP-SHA) to the AUTHORITY_V2 scope, and at commit <MERGE_COMMIT_SHA> I ADOPT:
1. SUP-CTX-DFR/1 (spec docs/planning/adoption/pending/MDC-SUPCTX/supporting-context-decisions.v1.draft.json, sha256 7fcf8b05280c852b88a3c6275e6f6f7afd14bafe383e04c768aecda7c9fea6b4; contract sha256 bd44ccf2a4f873e01269ea96a729060fad70058a57e9b54eac364952415f0f0c): S1, S2, S3, S4.
2. SUP-BR-DFR/1 (spec docs/planning/adoption/pending/MDC-SUPBR/supporting-brightness-decisions.v1.draft.json, sha256 c8d3fd820cf536276fa2f5bceaa10c8776d3ec28c403fef1b4cdc46ce0d9bff4; contract sha256 0be2dd5c07ad7d6a955a9ec998ba9b352a1b6b9e3009b101a239da69516a07f0; J2 profile supbr-j2-wave3 v1 contentSha256 a9926378d7366e2b2a33ed233d07dda8c382696768e9bb6286a13d0c2e7bc4ff): S1.
3. SUP-GRP-DFR/1 (spec docs/planning/adoption/pending/MDC-SUPGRP/supporting-group-decisions.v1.draft.json, sha256 1561d92a1bac7b93b5d7e5297f76fb0ee6110d09b1418f82bab84b48caeeab86; contract sha256 1f764c7e6edcb799bbb65cceb0e16d6da35c246c1a9e473f8f80ef053f5e083d): S1 (Option A: CO_HOST_ONLY; DZ1485 and OD-SUP-KV-01 Point 2 remain excluded).
4. SUP-SET-DFR/1 (spec docs/planning/adoption/pending/MDC-SUPSET/supporting-set-decisions.v1.draft.json, sha256 cb841478a20bcc9bdc107771595a8bd729c2464cf1dab835a5d248f65d044464; contract sha256 b00a1cc0b39324ec0189b1151cccc8d8e6f4e97c632b486ed376a35ff97906f3): S1, S2, S3 (with mandatory host and co-host self-exclusion EXCLUDE_HOST_AND_COHOSTS_FROM_SET_MATCH and disclosed wider arms).
This adoption authenticates no source, clears no rights, and releases no unit without independent AI editorial review under Release Governance V2.
```

---

## 6. Package 5: `MDC-D2/1` — P3 Formation Catalog & Eligibility (`#D2-CAT`, `#D2-ELIG`)

### 6.1 Contract Identity, Schemas & Pinned LF SHA-256 Digests
- **Contract ID:** `MDC-D2/1` (Decision Spec ID: `D2-DFR/1` inside shared spec `D2-D4-D7-DFR/1`)
- **Conceptual Domain Keys:** `#D2-CAT` (formation catalog structural authority `D2-FORMATION-AUTHORITY/v1`, peer rules `D2-R6`/`D2-R7`, and canonical `definitionDigestV1`), `#D2-ELIG` (formation interpretation unit eligibility `d2UnitEligibility` bound to `(definitionId, definitionDigest, passageDigest)`)
- **Runtime Decision Keys (`contracts.js`):** `MDC-D2/1#D2-STRUCT` (`S1`), `MDC-D2/1#D2-DIGEST` (`S2`), `MDC-D2/1#D2-UNIT` (`S3`)
- **Contract / Spec Schema:** `b3.domain-contract/1` (runtime decision spec schema `b3.domain-decisions/1`; owner adoption schema `b3.owner-adoption/1`; scope extension schema `b3.domain-authority-v2-scope-extension/1`)

| Artifact Role | Repository Path | LF SHA-256 Digest |
| --- | --- | --- |
| Reviewed Decision Record (`c.docPath`) | `docs/planning/adoption/pending/D2/D2.decision-record.md` | `f50e46fc429666eceac4ce37b4305a2598944f3613224d8fcadcb60a63643c97` |
| Underlying Domain Contract (`D2-FORMATION-AUTHORITY/v1`) | `docs/planning/D2_FORMATION_AUTHORITY_CONTRACT.md` | `63dd5abf4f21d5128a254bc7b154378656fd46ccb552d0aaf8dfd9a1415ffd58` |
| Shared Decision Spec (`specOf(c).path`) | `backend/src/knowledge/semantics/domainContracts/d2-d4-d7-decisions.v1.json` | `ac0df917e80dd1f7b07957c9376755fe6243199098e14f02245be3e415f4bed8` |
| Pending Owner Adoption Template (`.adoption.v2.json`) | `docs/planning/adoption/pending/D2/D2.adoption.v2.staged.json` | `a0621371c4419b6675d8a717959986c5bb07972f55be78757c9316e6cd084ccc` |
| Pending AI-Delegated Draft | `docs/planning/adoption/pending/D2/D2.ai-delegated.draft.json` | `9ce865dd55d273c755ad18370edf61ab885481acc69697e98afafc065731a5ad` |
| Pending Standalone Scope Extension | `docs/planning/adoption/pending/D2/AUTHORITY_V2.scope-d2.staged.json` | `41394b7f0bc36857f350b31b76ac5f1c8ac0cc961516702ac45a8e3318502406` |
| Pending Combined D2/D4/D7 Scope Extension | `docs/planning/adoption/pending/D2-D4-D7/AUTHORITY_V2.scope-002.staged.json` | `282093d471c0ee84fef6b33347bdf1b6fb74c1c36b2b7a70ef2b04a58fc304aa` |
| `FD-P3-28` Candidate (`P3C-28-02`) File | `docs/planning/adoption/pending/D2/FD-P3-28.interpretation-candidate.withheld.json` | `bba03960df28ab34428463e1a46259195ebbbf79fd179716be0a946b2b1bc766` |
| `FD-P3-28` Authored Release-Preparation Package (`#773`) | `docs/engineering/release-preparation/p3-pilot-fd-p3-28/candidate.authored.json` | File LF SHA-256: `cb6ba49c2770894c79aa6344ab437f33a201eca9c0324d83dda09609972ce00d`<br>Review `contentDigest`: `bb44c3ba7ba924ad7b91915a1239ff97942c91bb2ef4bd0ec0d8f8d7af950814`<br>Review `bundleDigest`: `30ed703f51746cd98884ebc3849c7b1e5d855bd3bb7354d6e7f0ae0e1448ee12` |
| `FD-P3-28` Source Span (`phu-giai/84`) | `docs/knowledge/passages/phiem-thuy-dao-hoa/span.txt` | File LF SHA-256: `69ef84d68075e47aa87683d09eaf61cf0fa64b498ae4e94b0cd216a4b8202337`<br>Trimmed `passageDigest`: `82b1bb7a381221602ea04155878d91d722117636feba4561f3a31168a3a48d7d` |
| `FD-P3-28` Source Decision (`combo_28`) | `docs/knowledge/decisions/phiem-thuy-dao-hoa.json` | File LF SHA-256: `b335b81b52e2b264eaf8d7d243c3dd2308a0f8d6853f4fd2ce401d46664ff6fb`<br>Internal `fileSha256`: `941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458` |
| `FD-P3-28` Comparative *Toàn Thư* Witnesses (`J1:145`, `J2:278`) | `docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt` (`#L145`)<br>`docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt` (`#L278`) | `J1:145` Span SHA-256: `0f03f83c2a270c04ba9411204ab7aee540145a3db4327fdde3fe46b77fdcc77a`<br>`J2:278` Span SHA-256: `b6d230e17c6adf95244ea5388b1ab963f41da69ca3f3edd8a1423ee3fff2e4cd` |
| `FD-P3-28` Frozen Catalog Definition (`definitionDigestV1`) | `backend/src/knowledge/semantics/formationsV3/catalogV1.js` (`FD-P3-28`) | `3bfde274f0571f11f7dacf17f8fa0729f87b1abdcbd990ecdde49b3067a4e8cd` |

### 6.2 Proposed Choices (`statementsAdopted`), Alternatives & Source Limitations
- **Proposed `statementsAdopted`:** `["S1", "S2", "S3"]`
  - **`S1` (`MDC-D2/1#D2-STRUCT` — `#D2-CAT`):** Adopts `D2-FORMATION-AUTHORITY/v1` (`D2-C/v1`, `63dd5abf…ffd58`) with `conflictHold` and `evidenceHolds` only lowering status/evidence; only `source_bound` definitions with `AI_ACCEPTED` decision and `COMPLETE` evidence can ever carry prose (`D2P-4`); `D2-R6` (formations and star units are peers with no precedence or netting) and `D2-R7` (function-palace anchors only) apply as written (`D2P-10`).
  - **`S2` (`MDC-D2/1#D2-DIGEST` — `#D2-CAT`):** `definitionDigest` (`D2-R1`) is `definitionDigestV1`: SHA-256 of UTF-8 `JSON.stringify` of the frozen definition object with keys sorted recursively (`D2P-2`). Any edit invalidates prior reviews.
  - **`S3` (`MDC-D2/1#D2-UNIT` — `#D2-ELIG`, requires `S1` + `S2`):** A formation interpretation unit is bound to `(definitionId, definitionDigest, passageDigest)`, reviewed and released only under Release Governance V2 (`b3-release-policy/3`), using traditional framing (`"Theo sách ghi"`), preserving all favourable and adverse limbs unsoftened (`OD-INTERP-02`), with zero certain medical/mortality/fertility predictions and neutral unavailable fallback (`OD-UX-01`, `D2P-9`).
- **Alternatives Considered:**
  - *Option A (Recommended — Direct Owner Adoption of Minimal `S1, S2, S3`):* Unblocks `FD-P3-28` immediately while keeping disputed `D2P-3, 5, 6, 7, 8, 11` open.
  - *Rejected `D2-A` (Runtime formula wins):* Would silently resolve 167 source-vs-formula discrepancies in favour of unsourced code.
  - *Rejected `D2-B` (Source always wins globally):* 9 conflict groups have cross-review/combinatorial issues (including `0 / 518,400` Sexagenary impossibilities on `FD-V05A/B`, `FD-V38A`, `FD-V48A/B`, and `dingpin-07`), and 39 formations lack located passages.
  - *Option C (Keep `INERT`):* All 46 definitions remain `D2_NOT_ADOPTED` and `eligibleForUnit: false`.
- **Source Limitations:** Every `source_bound` definition in `TRUSTED_FORMATION_DEFINITIONS` currently rests on one secondary edition (`thai-thu-lang-tan-bien`, `tan-bien-retypeset-277-cover-1956`, `expertVerified: false`, rights `UNRESOLVED`).

### 6.3 Dependencies & Concrete Unlock Impact (Including First P3 Formation Pilot `FD-P3-28` / `P3C-28-02`)
- **Dependencies:** In `contracts.js:222`, `MDC-D2/1#D2-UNIT` (`S3`) requires `MDC-D2/1#D2-STRUCT` (`S1`) and `MDC-D2/1#D2-DIGEST` (`S2`). Requires `AUTHORITY_V2.scope-003` (or `scope-002` if adopted before supporting contracts).
- **Concrete Unlock Impact Across the 46 Trusted Formation Definitions (`TRUSTED_FORMATION_DEFINITIONS`):**
  1. **Structural `APPLIES` Unlocked (`3 / 46`):** `FD-02` (*Mệnh Vô Chính Diệu*, `196 / 1,152` cohort matches), `FD-06` (*Cơ Nguyệt Đồng Lương*, `174 / 1,152` cohort matches), and **`FD-P3-28`** (*Phiếm Thủy Đào Hoa*, `2 / 1,152` cohort matches).
  2. **Canonical Digest Identity Unlocked (`46 / 46`):** All 46 definitions receive a deterministic `definitionDigestV1`.
  3. **Exact Unlock Impact & Dual-Verifier Parity for First P3 Formation Pilot `FD-P3-28` / `P3C-28-02` (*Phiếm Thủy Đào Hoa*, `combo_28`, `phu-giai/84`, Unit `P3:formation:phiem_thuy_dao_hoa:1`):**
     - **`FD-P3-28` is the ONLY formation (`1 / 46`) that becomes immediately unit-eligible (`eligibleForUnit: true` in `d2UnitEligibility`)** under `S1 + S2 + S3`: it is `source_bound`, has `COMPLETE` evidence, `anchors: ["menh"]`, condition `branch menh in {Hợi, Tý} AND tham_lang target AND (kinh_duong OR da_la) target any`, and has zero blocked operands, undefined sets, unapproved conventions, or holds.
     - **Dual-Verifier Parity (`#773` `<->` `#764`):** Both Anti 1's readiness & review-bundle module ([`p3FormationPilotReadiness.js`](../../../../backend/src/knowledge/semantics/interpretationV3/p3FormationPilotReadiness.js) `#773`, package [`candidate.authored.json`](../../../engineering/release-preparation/p3-pilot-fd-p3-28/candidate.authored.json)) and Anti 3's private structural verifier ([`fdP328Pilot.js`](../../../../backend/private/integrationHub/fdP328Pilot.js) `#764`, handoff [`HANDOFF_ANTI_1_WAVE5.md`](../../../engineering/wave5-integration-handoffs/HANDOFF_ANTI_1_WAVE5.md)) verify the exact same cryptographic digests (`definitionDigestV1 = 3bfde274f0571f11f7dacf17f8fa0729f87b1abdcbd990ecdde49b3067a4e8cd`, `passageDigest = 82b1bb7a381221602ea04155878d91d722117636feba4561f3a31168a3a48d7d`, `J1:145 = 0f03f83c2a270c04ba9411204ab7aee540145a3db4327fdde3fe46b77fdcc77a`, `J2:278 = b6d230e17c6adf95244ea5388b1ab963f41da69ca3f3edd8a1423ee3fff2e4cd`, `contentDigest = bb44c3ba7ba924ad7b91915a1239ff97942c91bb2ef4bd0ec0d8f8d7af950814`, `bundleDigest = 30ed703f51746cd98884ebc3849c7b1e5d855bd3bb7354d6e7f0ae0e1448ee12`), both positive reachable arms (`Tý` solo `tham_lang` + `kinh_duong` on Nhâm years; `Hợi` co-hosted `liem_trinh` + `tham_lang` + `da_la` on Quý years), and `FX-02` mutual exclusion with `FD-P3-27`.
     - **Candidate `P3C-28-02`** (`docs/planning/adoption/pending/D2/FD-P3-28.interpretation-candidate.withheld.json` and `docs/engineering/release-preparation/p3-pilot-fd-p3-28/candidate.authored.json`, superseding `P3C-28-01` to preserve all adverse limbs `"rất mờ ám, xấu xa"`, `"chơi bời, hoang đàng, thường lang thang nay đây mai đó"` under `OD-INTERP-02`) has its `D2_NOT_ADOPTED` blocker lifted and becomes immediately eligible for:
       1. Independent `default`-tier AI editorial review on `carbon-high-editorial` (`gemini-4-carbon-high` / `gemini-4-hydrogen-high` under `OD-REV-DEFAULT-AGY-01` / `b3-release-policy/3`),
       2. Release-artifact formation unit registration (`P3:formation:phiem_thuy_dao_hoa:1`), and
       3. HTTP/UI anchor serving at `menh` beside single-star `Mệnh` readings without polarity netting (`D2-R6`, `D2-R7`).
     - Meanwhile, `FD-02` remains gated on `D-5` (`DEPENDS_ON_D5`), `FD-06` remains gated on `CONV-HOI-HOP-ZONE` (`D2P-5`), and the other 43 definitions remain fail-closed.

### 6.4 Ready-to-Paste GitHub Owner Approval Comment (`MDC-D2/1`)
```text
OD-D2-MIN-01: As a one-off authority-model change to the AUTHORITY_V2 lane set up under OD-AUTH-HIST-1, I authorize the scope extension AUTHORITY_V2.scope-003 (or AUTHORITY_V2.scope-002) adding contract MDC-D2/1 (decisions D2-STRUCT, D2-DIGEST, D2-UNIT) to the AUTHORITY_V2 scope, and at commit <MERGE_COMMIT_SHA> I ADOPT D2-DFR/1 (spec backend/src/knowledge/semantics/domainContracts/d2-d4-d7-decisions.v1.json, sha256 ac0df917e80dd1f7b07957c9376755fe6243199098e14f02245be3e415f4bed8; record docs/planning/adoption/pending/D2/D2.decision-record.md, sha256 f50e46fc429666eceac4ce37b4305a2598944f3613224d8fcadcb60a63643c97): statementsAdopted ["S1", "S2", "S3"] (unblocking FD-P3-28 Phiếm Thủy Đào Hoa candidate P3C-28-02 at definitionDigestV1 3bfde274f0571f11f7dacf17f8fa0729f87b1abdcbd990ecdde49b3067a4e8cd for independent editorial review; conflict groups D2P-3/5/6/7/8/11 remain open). This adoption authenticates no source, clears no rights, and releases no unit without independent AI editorial review under Release Governance V2.
```

---

## 7. Package 6: `MDC-D4/1` — M6 Synthesis Contract (`#D4-SYN`)

### 7.1 Contract Identity, Schemas & Pinned LF SHA-256 Digests
- **Contract ID:** `MDC-D4/1` (Decision Spec ID: `D4-DFR/1` inside shared spec `D2-D4-D7-DFR/1`)
- **Conceptual Domain Keys:** `#D4-SYN` (bounded, evidence-attributed palace and whole-chart synthesis contract `D4-SYNTHESIS-METHOD/v1` / `D4-A/v1`: `method: 'NONE'`, claim-reference traceability, unknown propagation, side-by-side countervailing retention, and `presentationOrder` reading-order metadata)
- **Runtime Decision Keys (`contracts.js`):** `MDC-D4/1#D4-A` (`S1`)
- **Contract / Spec Schema:** `b3.domain-contract/1` (runtime decision spec schema `b3.domain-decisions/1`; owner adoption schema `b3.owner-adoption/1`; scope extension schema `b3.domain-authority-v2-scope-extension/1`)

| Artifact Role | Repository Path | LF SHA-256 Digest |
| --- | --- | --- |
| Reviewed Decision Record (`c.docPath`) | `docs/planning/adoption/pending/D4/D4.decision-record.md` | `2c63c38a16fe2349ea5152d637b190cfbcfb8ec75fc48fd65d81715d48b4da22` |
| Underlying Domain Contract (`D4-SYNTHESIS-METHOD/v1`) | `docs/planning/D4_SYNTHESIS_METHOD_CONTRACT.md` | `310fa192de50682e26e5954014099c8b8e2a653dc8279f66da73769112bc7979` |
| Shared Decision Spec (`specOf(c).path`) | `backend/src/knowledge/semantics/domainContracts/d2-d4-d7-decisions.v1.json` | `ac0df917e80dd1f7b07957c9376755fe6243199098e14f02245be3e415f4bed8` |
| Pending Owner Adoption Template (`.adoption.v2.json`) | `docs/planning/adoption/pending/D4/D4.adoption.v2.staged.json` | `9d70cc04980fc742edeb9be2c28aa0da2e53a6cd7e67e4fc3270d2381559f19c` |
| Pending AI-Delegated Draft | `docs/planning/adoption/pending/D4/D4.ai-delegated.draft.json` | `462d8ca13bf11d0306f9770894b17eeb590471af24e9dcad39d3655f8efc0a88` |
| Pending Standalone Scope Extension | `docs/planning/adoption/pending/D4/AUTHORITY_V2.scope-d4.staged.json` | `715961952dcca7346ff08d85a9a430cf08cba5ec9d5a894d798c542a76c55726` |
| Pending Combined D2/D4/D7 Scope Extension | `docs/planning/adoption/pending/D2-D4-D7/AUTHORITY_V2.scope-002.staged.json` | `282093d471c0ee84fef6b33347bdf1b6fb74c1c36b2b7a70ef2b04a58fc304aa` |

### 7.2 Proposed Choices (`statementsAdopted`), Alternatives & Source Limitations
- **Proposed `statementsAdopted`:** `["S1"]`
  - **`S1` (`MDC-D4/1#D4-A` — `#D4-SYN`):** Adopts `D4-SYNTHESIS-METHOD/v1` (`D4-A/v1`, rules `D4-R1`..`D4-R7`, `310fa192…bc7979`) as written:
    1. **Explicit Non-Prose / Bounded Synthesis Rule:** **`MDC-D4/1` adoption authorizes ONLY bounded, evidence-attributed synthesis (`method: 'NONE'`) over already-released units and NEVER unrestricted synthesis prose.**
    2. **Zero Netting / Zero Scoring (`D4-R5`, `D4-R6`):** `method` is `'NONE'` at every palace and whole-chart level; no overall favourable/adverse verdict, numeric score, grade, ranking, or polarity netting is ever permitted.
    3. **Claim-Level Attribution & Unknown Propagation (`D4-R1`..`D4-R4`):** Every surfaced item carries `unitId`/`definitionId`, source/edition/locator/passageDigest, and `servedUnder` decision keys; countervailing polarities are retained side-by-side (`winner: null`, `netting: false`, `bothSidesKept: true`); every `UNRESOLVED`/`CONTESTED`/`MISSING_CLAUSE` gap propagates visibly.
    4. **Source-Stated `presentationOrder` Metadata Only (`D4-R5`):** Admits the 2 source-stated reading orders (`J2:664` Tật Ách: `menh -> tat_ach`; `J2:601–603` Tử Tức: `own_palace -> opposite_palace -> tam_phuong_tu_chinh`) strictly as ordering metadata (`precedenceEffect: 'NONE'`).
    5. **Prose Prerequisite Lock (`D4-R7`):** `eligibleForText` remains `false` (`ENTAILMENT_CONTRACT_NOT_ADOPTED`) and `publication` stays `'WITHHELD'` until a separate claim-entailment successor contract and per-claim digest-bound editorial review exist.
- **Alternatives Considered:**
  - *Option A (Recommended — Direct Owner Adoption of `S1` `D4-A/v1`):* Establishes bounded, evidence-attributed synthesis rules and `presentationOrder` metadata while keeping freeform prose locked.
  - *Rejected `D4-B` as combination/precedence authority:* `J2:664` and `J2:601–603` state what to inspect first, not how to weight or override conflicting readings.
  - *Rejected `D4-C` / Counting / Numeric Scores:* Classical witnesses (`W1 56R c6`, `W1-F 45L c5`, `T1 p.248–249`) disagree on cross-palace weighting and never assign numeric scores.
  - *Option C (Keep `INERT`):* Leave `D4_NOT_ADOPTED` on all palace and whole-chart synthesis structures.
- **Source Limitations:** Classical witnesses provide palace-level reading sequences at Tật Ách (`J2:664`) and Tử Tức (`J2:601–603`) in secondary transcription (`derived-juan2.txt`, `originalEditionAuthenticated: false`), and disagree across schools on Mệnh vs Thân vs Hạn priority (`UNRESOLVED_CROSS_SCHOOL`).

### 7.3 Dependencies & Concrete Unlock Impact
- **Dependencies:** Independent in `contracts.js` (`requires: []`). Requires `AUTHORITY_V2.scope-003` (combined `D2-D4-D7`) or `AUTHORITY_V2.scope-004` (standalone).
- **Concrete Unlock Impact:**
  - Flips `wholeChart.domain.d4.status` and `palace.presentationOrder.status` from `NOT_ADOPTED` to `ACTIVE` (`key: 'MDC-D4/1#D4-A'`) in `releasedSynthesis.js`.
  - Removes the `D4_NOT_ADOPTED` hold in `d4Synthesis.synthesize({ authority })` across all **12 private palace dossiers and 5 whole-chart synthesis blocks**.
  - Activates the **2 source-stated `presentationOrder` rules** (`J2:664` Tật Ách, `J2:601–603` Tử Tức) and claim-reference index / unknown-propagation rules as adopted domain rules.
  - **Remaining Separate Gates:** **0 of 9 M6 sections and 0 of 12 palace dossiers may publish unrestricted synthesis prose under `MDC-D4/1` alone** (`D4-R7` requires a separate entailment contract, per-claim digest-bound AI editorial review, and a public synthesis contract).

### 7.4 Ready-to-Paste GitHub Owner Approval Comment (`MDC-D4/1`)
```text
OD-D4-MIN-01: As a one-off authority-model change to the AUTHORITY_V2 lane set up under OD-AUTH-HIST-1, I authorize the scope extension AUTHORITY_V2.scope-003 (or AUTHORITY_V2.scope-004) adding contract MDC-D4/1 (decision D4-A) to the AUTHORITY_V2 scope, and at commit <MERGE_COMMIT_SHA> I ADOPT D4-DFR/1 (spec backend/src/knowledge/semantics/domainContracts/d2-d4-d7-decisions.v1.json, sha256 ac0df917e80dd1f7b07957c9376755fe6243199098e14f02245be3e415f4bed8; record docs/planning/adoption/pending/D4/D4.decision-record.md, sha256 2c63c38a16fe2349ea5152d637b190cfbcfb8ec75fc48fd65d81715d48b4da22): statementsAdopted ["S1"] (authorizing only bounded, evidence-attributed synthesis metadata with method: NONE, claim references, unknown propagation, and presentationOrder over released units; unrestricted synthesis prose and public synthesis publication stay WITHHELD).
```

---

## 8. Package 7: `MDC-D7/1` — P5/M7 Temporal Scope & Natal-First Ordering (`#D7-TEMP`)

### 8.1 Contract Identity, Schemas & Pinned LF SHA-256 Digests
- **Contract ID:** `MDC-D7/1` (Decision Spec ID: `D7-DFR/1` inside shared spec `D2-D4-D7-DFR/1`)
- **Conceptual Domain Keys:** `#D7-TEMP` (P5/M7 temporal scope & strict Natal-First ordering: calculation-only `LUU_THAI_TUE_QUANSHU_YEAR_BRANCH` year-branch pointer with zero rotation of the 12 natal function palaces, keeping natal readings primary and keeping `DAI_VAN`, `TIEU_VAN`, `LUU_NIEN`, period `TU_HOA`, and all temporal prose `UNRESOLVED`/`WITHHELD`)
- **Runtime Decision Keys (`contracts.js`):** `MDC-D7/1#D7-LN1` (`S1`)
- **Contract / Spec Schema:** `b3.domain-contract/1` (runtime decision spec schema `b3.domain-decisions/1`; owner adoption schema `b3.owner-adoption/1`; scope extension schema `b3.domain-authority-v2-scope-extension/1`)

| Artifact Role | Repository Path | LF SHA-256 Digest |
| --- | --- | --- |
| Reviewed Decision Record (`c.docPath`) | `docs/planning/adoption/pending/D7/D7.decision-record.md` | `7f1d2009bf3b559d94a30fef495abc0a9822fe0dcadeaf6ae0759228ccfa7d49` |
| Underlying Decision Brief (`MIN-1`) | `docs/planning/OD_D7_TEMPORAL_PROFILE_DECISION.md` | `1351d2761be80e50875bf1c159cee32c0659fe64b9078e59129f016f2c363ca7` |
| Shared Decision Spec (`specOf(c).path`) | `backend/src/knowledge/semantics/domainContracts/d2-d4-d7-decisions.v1.json` | `ac0df917e80dd1f7b07957c9376755fe6243199098e14f02245be3e415f4bed8` |
| Pending Owner Adoption Template (`.adoption.v2.json`) | `docs/planning/adoption/pending/D7/D7.adoption.v2.staged.json` | `7847a7f67dedbecd271aa55b8a9a474c28ffc313f96a4fef3f0ef68398fc7ea5` |
| Pending AI-Delegated Draft | `docs/planning/adoption/pending/D7/D7.ai-delegated.draft.json` | `39d566e6189d6e077c7acd200674bced4fcec678bc6f10ce0f26a837fa9dde89` |
| Pending Standalone Scope Extension | `docs/planning/adoption/pending/D7/AUTHORITY_V2.scope-d7.staged.json` | `0cfd5dcc2206ef6aaf951b066d52aafeca13dde21a594d7d6ca0bdef00d3c6ec` |
| Pending Combined D2/D4/D7 Scope Extension | `docs/planning/adoption/pending/D2-D4-D7/AUTHORITY_V2.scope-002.staged.json` | `282093d471c0ee84fef6b33347bdf1b6fb74c1c36b2b7a70ef2b04a58fc304aa` |

### 8.2 Proposed Choices (`statementsAdopted`), Alternatives & Source Limitations
- **Proposed `statementsAdopted`:** `["S1"]`
  - **`S1` (`MDC-D7/1#D7-LN1` — `#D7-TEMP`):** Adopts convention `LUU_THAI_TUE_QUANSHU_YEAR_BRANCH` (`quanshu-ming-qing-year-branch-palace-v1`) for **calculation only** with **strict Natal-First ordering**: in a viewing lunar year whose earthly branch is `X`, the `Lưu Thái Tuế` pointer stands at the natal palace of branch `X`, with **no rotation of the 12 natal function palaces**. Natal citations on that palace remain strictly natal; `S1` adopts no period meaning, resolves no generic `LUU_NIEN` (`LUU_THAI_TUE_POINTER_IS_NOT_GENERIC_LUU_NIEN`), leaves `DAI_VAN` (`DV-1` vs `DV-4` 10-year shift) and `TIEU_VAN` open (`DV-5`), keeps period `TU_HOA` (`TH-1` `BLOCKED`, `TH-2` `NOT_ADOPTED`) and `MDC-D3/1#L-10` strictly `NATAL`-only (`TU_HOA_DECADAL_OUT_OF_SCOPE`), and refuses all dated-event claims (`DATED_EVENT_CLAIM_REFUSED`).
- **Alternatives Considered:**
  - *Option B (Recommended — Direct Owner Adoption of `S1` `D7-LN1`):* Calculation-only `LUU_THAI_TUE` pointer with Natal-First ordering.
  - *Rejected `LN-2` (`T1 §10.3` `"lưu niên tiểu hạn"` conflation), `LN-3` (12-palace functional rotation around `Lưu Niên Mệnh`, `TSV-03` unsourced), `LN-4` (Trung Châu 3-plate variant, `TSV-02` secondary-only):* Lack primary witness authority or conflate distinct layers.
  - *Deferred `DV-1` vs `DV-4` (`DAI_VAN`):* `NAJ W1` `v1_f0080 R` and `卷之六` worked charts (`startAge = Cục` + `DV-1` adjacent palace) differ by a full 10-year (1-palace) shift from modern `DV-4` (Mệnh start) and remain `expertVerified: false` pending human paleographic sign-off (`HW-06`).
  - *Option C (Keep `INERT`):* Leave all 4 temporal layers `UNRESOLVED`.
- **Source Limitations:** Rely on `derived-juan3.txt` (`Q-HEADINGS`, `Q-TAISUI`), `w1_juan5a_I.txt` (`W1-TAISUI`), and `ws2-1963110.txt` (`secondary_transcription`, `originalEditionAuthenticated: false`, rights `UNRESOLVED`). Calendar boundary `E-4b` (Tết vs Lập Xuân, ~2% of civil days), `leapDay15` (`72/72` day-15 leap split), and `1984 UTC+7 vs UTC+8` (`69` civil days) remain explicit boundaries (`P7-T01` prose stays `WITHHELD`).

### 8.3 Dependencies & Concrete Unlock Impact
- **Dependencies:** Independent in `contracts.js` (`requires: []`). Connected to `temporalEvaluation.js` via `d7ConventionAdoption` (`backend/src/knowledge/semantics/domainContracts/d7Temporal.js`). Requires `AUTHORITY_V2.scope-003` (combined `D2-D4-D7`) or `AUTHORITY_V2.scope-005` (standalone).
- **Concrete Unlock Impact:**
  - Resolves **`1 / 4` temporal structural layers (`LUU_THAI_TUE` -> `RESOLVED`)** on supported dated views in `buildTemporalEvaluation` when called with the trusted runtime authority capability.
  - Advances `TEMPORAL_CONVENTIONS` `OWNER_ADOPTED` count from **`2 / 20` to `3 / 20`** (`CALENDAR_B3_VIETNAMESE_UTC7_V1`, `TIMEZONE_ASIA_HO_CHI_MINH`, `LUU_THAI_TUE_QUANSHU_YEAR_BRANCH`) and resolves `LUU_THAI_TUE` overlay pointers.
  - **Remaining Separate Gates:** `DAI_VAN`, `TIEU_VAN`, `LUU_NIEN` (`3 / 4` layers), `DAI_VAN_TU_HOA`, `ANNUAL_TU_HOA`, annual stars, `P7-T01` temporal clause execution, and all temporal prose (`0` units released) remain `UNRESOLVED`/`WITHHELD`.

### 8.4 Ready-to-Paste GitHub Owner Approval Comment (`MDC-D7/1` & Batch `OD-D247-MIN-01`)
- **`MDC-D7/1` Individual Comment (`OD-D7-MIN-01`):**
```text
OD-D7-MIN-01: As a one-off authority-model change to the AUTHORITY_V2 lane set up under OD-AUTH-HIST-1, I authorize the scope extension AUTHORITY_V2.scope-003 (or AUTHORITY_V2.scope-005) adding contract MDC-D7/1 (decision D7-LN1) to the AUTHORITY_V2 scope, and at commit <MERGE_COMMIT_SHA> I ADOPT D7-DFR/1 (spec backend/src/knowledge/semantics/domainContracts/d2-d4-d7-decisions.v1.json, sha256 ac0df917e80dd1f7b07957c9376755fe6243199098e14f02245be3e415f4bed8; record docs/planning/adoption/pending/D7/D7.decision-record.md, sha256 7f1d2009bf3b559d94a30fef495abc0a9822fe0dcadeaf6ae0759228ccfa7d49): statementsAdopted ["S1"] (calculation-only for LUU_THAI_TUE_QUANSHU_YEAR_BRANCH with strict Natal-First ordering; adopts no period meaning and does not resolve Lưu Niên, Đại Vận, or Tiểu Vận).
```
- **Recommended 3-Contract Layer 2–4 Batch Comment (`OD-D247-MIN-01` — Packages 5–7 Together):**
```text
OD-D247-MIN-01: As a one-off authority-model change to the AUTHORITY_V2 lane set up under OD-AUTH-HIST-1, limited to contracts MDC-D2/1, MDC-D4/1, and MDC-D7/1 and not a reusable policy, I authorize the scope extension AUTHORITY_V2.scope-003 (or AUTHORITY_V2.scope-002 if combined) adding MDC-D2/1 (decisions D2-STRUCT, D2-DIGEST, D2-UNIT), MDC-D4/1 (decision D4-A), and MDC-D7/1 (decision D7-LN1) to the AUTHORITY_V2 scope, and under spec D2-D4-D7-DFR/1 (backend/src/knowledge/semantics/domainContracts/d2-d4-d7-decisions.v1.json, sha256 ac0df917e80dd1f7b07957c9376755fe6243199098e14f02245be3e415f4bed8) at commit <MERGE_COMMIT_SHA> I ADOPT:
1. D2-DFR/1 (record docs/planning/adoption/pending/D2/D2.decision-record.md, sha256 f50e46fc429666eceac4ce37b4305a2598944f3613224d8fcadcb60a63643c97): S1, S2, S3 (unblocking FD-P3-28 at definitionDigestV1 3bfde274f0571f11f7dacf17f8fa0729f87b1abdcbd990ecdde49b3067a4e8cd for independent editorial review; conflict groups D2P-3/5/6/7/8/11 remain open).
2. D4-DFR/1 (record docs/planning/adoption/pending/D4/D4.decision-record.md, sha256 2c63c38a16fe2349ea5152d637b190cfbcfb8ec75fc48fd65d81715d48b4da22): S1 (method: NONE, claim references, presentationOrder metadata only; synthesis text and publication stay WITHHELD).
3. D7-DFR/1 (record docs/planning/adoption/pending/D7/D7.decision-record.md, sha256 7f1d2009bf3b559d94a30fef495abc0a9822fe0dcadeaf6ae0759228ccfa7d49): S1 (calculation-only for LUU_THAI_TUE_QUANSHU_YEAR_BRANCH; adopts no period meaning and does not resolve Lưu Niên, Đại Vận, or Tiểu Vận).
```

### 8.5 Companion Extended Blocker Package (`SUP-EXT-BLOCKERS` — Post-`MDC-SUP*` Residual Operands `#772`)
- **Artifacts & LF SHA-256 Digests:**
  - Decision Memo: [`docs/planning/adoption/pending/SUP-EXT-BLOCKERS/DECISION_MEMO_AND_SPECS.md`](SUP-EXT-BLOCKERS/DECISION_MEMO_AND_SPECS.md) (`ae4d554dff33efc7a67256d89895425588cd48cffa6fa2bd3a1d34653f6132d8`)
  - Resolution Report: [`docs/planning/adoption/pending/SUP-EXT-BLOCKERS/WAVE5_BLOCKER_RESOLUTION_REPORT.md`](SUP-EXT-BLOCKERS/WAVE5_BLOCKER_RESOLUTION_REPORT.md) (`f9de9fc95de96441a86b173fa892aba012332da91679c1e92567f2fb765a249e`)
  - Draft Spec: [`docs/planning/adoption/pending/SUP-EXT-BLOCKERS/supporting-extended-blockers-spec.v1.draft.json`](SUP-EXT-BLOCKERS/supporting-extended-blockers-spec.v1.draft.json) (`731d3a037442f3863cc7d48226e5191e278fe360e82d416611f89057e9a0a3e6`)
  - Primary-Witness Brightness Matrix (`26` cells): [`docs/planning/adoption/pending/SUP-EXT-BLOCKERS/supbr-ext-primary-witness-matrix.v1.json`](SUP-EXT-BLOCKERS/supbr-ext-primary-witness-matrix.v1.json) (`5f77fc81448622af4aeabf89e93c6068e22babcd2552a418dbc3c8a44d4ac254`)
  - Verb / `耗忌` 18-Clause Decomposition: [`docs/planning/adoption/pending/SUP-EXT-BLOCKERS/verb-hao-18-clause-decomposition.v1.json`](SUP-EXT-BLOCKERS/verb-hao-18-clause-decomposition.v1.json) (`7150f01970b1eb3bcf009a33eddd6a14cc7ea0a2a2b881aedee7f614625ce6f8`)
  - `OD-SUP-THAN-01` & `W1` Leads Audit: [`docs/planning/adoption/pending/SUP-EXT-BLOCKERS/than-and-w1-leads-audit.v1.json`](SUP-EXT-BLOCKERS/than-and-w1-leads-audit.v1.json) (`fa9dbd9b8291331c5259125fcb5b240e4ee9b70c452b99a6757f2e71ce239c77`)
  - Wave 5 Extended `Mệnh` Cohorts (`6` units / `18` controls): [`docs/engineering/release-preparation/supporting-wave5-ext-menh-cohorts/wave5-ext-menh-cohorts.json`](../../../engineering/release-preparation/supporting-wave5-ext-menh-cohorts/wave5-ext-menh-cohorts.json) (`a10f026074e42830f1b2c8d96fd84da441d23d5eef7977b094b854199faa03ce`) and Batch N [`docs/engineering/release-preparation/supporting-wave5-batches/batch-n-pre553-menh-ext-6/batch.v1.json`](../../../engineering/release-preparation/supporting-wave5-batches/batch-n-pre553-menh-ext-6/batch.v1.json) (`c69e17e73adbd81dca91e926b1a1f81a13ea5bab58047b5b00299441cecf543a`)
- **Summary of the 4 Extended Decision Packages:**
  1. **`OD-SUPBR-EXT-01` (`26` non-`J2`-table brightness cells):** All `26` cells are prepared as fail-closed `INERT` cohorts (`20` in Wave 14–15 + `6` in Wave 5 Batch N). Primary-witness reconciliation across `J2`, `WQC`, `W1C`, `W1V`, and `WS3` shows `ta_phu`/`huu_bat` have zero 12-branch tables anywhere, `loc_ton:menh` has zero `陷地` branch anywhere, `van_xuong` and `linh_tinh` have hard Ming-vs-Qing polarity clashes, and `hoa_tinh` (`6` cells) is the sole narrow Option B candidate where `WQC` (`12` branches) agrees with `W1V`/`WS3` (`9` listed branches). Default recommendation: **Option A (`A_FAIL_CLOSED_BRIGHTNESS_NO_J2_TABLE_UNTIL_PRIMARY_WITNESS_TABLE`)**.
  2. **`OD-SUP-VERB-HAO-01` (`18` residual verb / `耗忌` / open-punctuation clauses):** Decomposed into `VH-1` (`有`/`逢`/`遇`/`同`, up to `4` cells), `VH-2` (`耗忌` `HAO_KY_IDENTITY`, up to `5` cells on unanimous `L-10` stems), and `VH-3` (`羅陀`/`破殺`/`截路空亡`/`J2:807` open `獨守`, up to `2` cells). Default recommendation: **Option A (`A_PRESERVE_FAIL_CLOSED_UNRESOLVED_LEAVES`)**.
  3. **`OD-SUP-THAN-01` (`11` cells: `4` `Q1a` Tân Biên `"Mệnh, Thân"`, `2` `Q1b` Toàn Thư `守命身`/`守身命`, `5` `Q2` Tân Biên Ch.11/14 intro cautions) + `1` `MDC-D7/1` temporal `dau_quan:quan_loc` (`J2:764`):** Accounts for all **12** remaining unprepared `SOURCE_READY` cells (`87` prepared + `12` remaining = `99` total `SOURCE_READY`, `0` unprepared `J2` `SOURCE_READY` remaining).
  4. **`OD-SUP-W1-LEADS-01` (`13` classical W1 leads):** Preserves the **`473/948` `SOURCE_RESEARCHED` and `475` `NO_SOURCE` non-fabricated ceiling** (`0` invented cells) and all **6 mandatory quarantine groups** (`GR-01`..`GR-05` + `ID-HAO` / Class D IP exclusion).

---

## 9. Post-Approval Execution Checklist for Anti 1 (Only After Genuine Owner GitHub Comment)

Once `hptbee` posts `OD-WAVE5-ALL-01` (or `OD-SUP-ALL-01` / `OD-D247-MIN-01` / individual `OD-*` comments) on GitHub, Anti 1 executes **only** these deterministic steps in a reviewed adoption PR:

1. **Materialize & Pin `AUTHORITY_V2` Scope Extensions (`scope-002` through `scope-005`):**
   - Copy `docs/planning/adoption/pending/MDC-SUP-ALL/AUTHORITY_V2.scope-002.staged.json` to `docs/planning/adoption/v2/AUTHORITY_V2.scope-002.json` and `docs/planning/adoption/pending/D2-D4-D7/AUTHORITY_V2.scope-002.staged.json` to `docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json` (or materialize standalone `AUTHORITY_V2.scope-002.json` through `AUTHORITY_V2.scope-005.json` using the 6-key schema `b3.domain-authority-v2-scope-extension/1`).
   - Populate `ownerInstruction.decisionId`, `ownerInstruction.url` (exact GitHub `#issuecomment-N` or `#pullrequestreview-N` permalink), and `ownerInstruction.verbatim` (exact comment text).
   - Append each new `{ path, sha256 }` entry (LF SHA-256) to `V2_SCOPE_EXTENSIONS` in `backend/src/knowledge/semantics/domainContracts/authorityV2.js` and `V3_V2_SCOPE_EXTENSIONS` in `backend/src/knowledge/v3Release/v3Inputs.js`.
2. **Move & Populate `.adoption.v2.json` Records in `docs/planning/adoption/v2/`:**
   - Copy each adopted `docs/planning/adoption/pending/<PKG>/<NAME>.adoption.v2.staged.json` (`SUPCTX`, `SUPBR`, `SUPGRP`, `SUPSET`, `D2`, `D4`, `D7`) to `docs/planning/adoption/v2/<NAME>.adoption.v2.json`.
   - Replace `<OWNER_COMMENT_CREATED_AT>` with the ISO-8601 UTC timestamp of the Owner comment, `<REVIEWED_COMMIT>` with the 40-hex reviewed commit SHA on `main`, and `<OWNER_COMMENT_URL>` with the exact GitHub comment permalink.
3. **Update `adoptionPins.v2.json`:**
   - Compute the LF SHA-256 of each newly materialized `docs/planning/adoption/v2/<NAME>.adoption.v2.json` file and append it to `backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json`.
4. **Update Inertness Assertion Tests:**
   - Update `backend/test/supportingDecisionPackages.test.mjs`, `backend/test/supCtxContractPrep.test.mjs`, `backend/test/supSetPackage.test.mjs`, `backend/test/d2d4d7AdoptionReadiness.test.mjs`, `backend/test/domainAuthorityV2ScopeExtension.test.mjs`, and `backend/test/ownerWave5DecisionPackage.test.mjs` to reflect the newly active keys.
5. **Advance Trusted Runtime Authority Base (Follow-Up Pin PR After Merge):**
   - After the adoption PR merges to `main`, advance `V3_DOMAIN_AUTHORITY_V2_BASE` (and `V3_DOMAIN_AUTHORITY_BASE` if applicable) in `backend/src/knowledge/v3Release/v3Runtime.js` to the merge commit SHA on `main`.
6. **Downstream Editorial & Release Wiring (Separate Gates):**
   - Select the unlocked supporting cohort batches from [`dependency-queue.v1.json`](../../../engineering/release-preparation/supporting-wave5-batches/dependency-queue.v1.json) (`52` clean cohorts across Batches A–E, K, M + `5` `or`-branching positive-match cohorts in Batches F–H = `57` positive-match cohorts across `54` cells; `81` Wave 3/13–15 + `6` Batch N = `87` prepared `SOURCE_READY` cells across the `105`-cohort / `100`-cell pool) and First P3 Formation Pilot `FD-P3-28` (`P3C-28-02`, unit `P3:formation:phiem_thuy_dao_hoa:1`, verified via both `p3FormationPilotReadiness.js` `#773` and `fdP328Pilot.js` `#764`), and dispatch them to registered `default`-tier Gemini reviewers (`gemini-4-carbon-high` / `gemini-4-hydrogen-high` under `OD-REV-DEFAULT-AGY-01` and `b3-release-policy/3`) before any canonical V3 release artifact publication.
