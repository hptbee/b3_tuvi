# Owner Decision Master Index — Pending Contracts, Pins, Unlocks & Copy-Paste GitHub Comments

> **Status: `INERT_MASTER_INDEX` (Synced 2026-11-23 against `main` `13a2bfbf` post-`#854`/`#859`/`#872–#889`; historical Wave 5 ledger preserved below).**
> This document is an executive index and decision-facilitation guide for the project Owner (`hptbee`). **It adopts nothing, activates no contract, authenticates no source, clears no rights, and releases no reading.** Under `AUTHORITY_V2` ([`authorityV2.js`](../../../../backend/src/knowledge/semantics/domainContracts/authorityV2.js)), a contract activates **only** after the Owner posts an explicit comment on a GitHub PR/issue and a reviewed PR merges the populated record, scope extension, `adoptionPins.v2.json` pin, and `V3_DOMAIN_AUTHORITY_V2_BASE` advance to `main`.
>
> **LIVE BASELINE UPDATE (`main` `a3ce528a` / `V3_DOMAIN_AUTHORITY_V2_BASE` `048371b3`):** `MDC-SUPCTX/1` **`S1: SUP-EX1`, `S2: SUP-ZONE`, `S3: SUP-SOLO` are ALREADY ACTIVE** via PR `#854` / PR `#859` (`AUTHORITY_V2.scope-002.json`). Because `parseV2ScopeExtension()` forbids repeating an already-declared `contractId`, **`S4: SUP-XIANGSHENG` cannot be added via `scope-002`/`scope-003` in its current `MDC-SUPCTX/1` contractId** (see [**`MDC-SUPCTX-S4/DECISION_MEMO.md`**](MDC-SUPCTX-S4/DECISION_MEMO.md) & [`supctx-s4-deadlock-resolution.spec.v1.json`](MDC-SUPCTX-S4/supctx-s4-deadlock-resolution.spec.v1.json) LF SHA-256 `abd1bb60c0f3664c37e28982464ed21cf69ccb136c80f72194242d9925a435ab`). For the next `+28` clean pure-J2/J1 Supporting-Star cells (`33 -> 61/948`), use [**`OWNER_DECISION_PACKAGE_TIER1_AND_EXTENDED.md`**](../../../engineering/release-preparation/supporting-wave10-tier1-readiness/OWNER_DECISION_PACKAGE_TIER1_AND_EXTENDED.md) (`OD-SUP-TIER1-01`) and forward-only staged scopes; for Stage 7 `138 -> 150` Batch Q1 (`COSTAR_MAJOR_AND_TAIL_SCOPE`), see [**`Q1-COSTAR-MAJOR-TAIL/DECISION_MEMO.md`**](Q1-COSTAR-MAJOR-TAIL/DECISION_MEMO.md) & [`COSTAR-MAJOR-AND-TAIL-SCOPE.spec.v1.json`](Q1-COSTAR-MAJOR-TAIL/COSTAR-MAJOR-AND-TAIL-SCOPE.spec.v1.json) (LF SHA-256 `2c796fbc670a5a459ab15766264d14c404e29b00dac2b953683caf7ba7c6a4dd`):
> - Combined Tier-1 Scope-003 (`MDC-SUPBR/1` + `MDC-SUPSET/1` + `MDC-SUPGRP/1`): [`MDC-SUP-ALL/AUTHORITY_V2.scope-003.staged.json`](MDC-SUP-ALL/AUTHORITY_V2.scope-003.staged.json) (LF SHA-256 `ac518d973767f01ee317d10917010ecbdcc72ea32e78d7ccb92f80ee1d34bdfb`)
> - Standalone `MDC-SUPSET/1` Scope Extension: [`MDC-SUPSET/AUTHORITY_V2.scope-supset-extension.staged.json`](MDC-SUPSET/AUTHORITY_V2.scope-supset-extension.staged.json) (LF SHA-256 `846ab0526e3c473852363cf399d004d5dbcc6926951e829277871d11ff92137f`)
> - Standalone `MDC-SUPGRP/1` Scope Extension: [`MDC-SUPGRP/AUTHORITY_V2.scope-supgrp-extension.staged.json`](MDC-SUPGRP/AUTHORITY_V2.scope-supgrp-extension.staged.json) (LF SHA-256 `abceea855ef7eb275bf894b0d622aa9d5ce3b07d9931f5d4c5eb2603551ba244`)
>
> **Wave 5 Consolidated 7-Contract Decision Package (`+` Extended Blockers):** See [**`OWNER_WAVE5_DECISION_PACKAGE.md`**](./OWNER_WAVE5_DECISION_PACKAGE.md) for the single concise, decision-ready Wave 5 package covering `MDC-SUPCTX/1`, `MDC-SUPBR/1`, `MDC-SUPGRP/1`, `MDC-SUPSET/1`, `MDC-D2/1` (`FD-P3-28` / `P3C-28-02` pilot across both `p3FormationPilotReadiness.js` `#773` and `fdP328Pilot.js` `#764`), `MDC-D4/1` (bounded `method: 'NONE'` synthesis), `MDC-D7/1` (Natal-First `LUU_THAI_TUE` pointer), and the `SUP-EXT-BLOCKERS` extended rulings (`OD-SUPBR-EXT-01`, `OD-SUP-VERB-HAO-01`, `OD-SUP-THAN-01`, `OD-SUP-W1-LEADS-01` `#772`) with verified LF SHA-256 digests and a 1-click consolidated approval comment (`OD-WAVE5-ALL-01`).
>
> **Wave 7 Concise Action Request (`MDC-SUPCTX/1` First):** See [**`OWNER_WAVE7_SUPCTX_DECISION_REQUEST.md`**](./OWNER_WAVE7_SUPCTX_DECISION_REQUEST.md) and the live [Wave 7 Phase A Supporting Release Queue](../../../engineering/release-preparation/supporting-wave7-release-queue/README.md) for the prioritized Wave 7 Owner decision options (`MDC-SUPCTX/1` `["S1","S2","S3"]` narrowest entry vs staged bundle).
>
> **Final 13 Chính Tinh Cells Turnkey 8-Part Package (`CHINHTINH-FINAL-13`):** See [**`OWNER_CHINHTINH_FINAL_13_DECISION_PACKAGE.md`**](CHINHTINH-FINAL-13/OWNER_CHINHTINH_FINAL_13_DECISION_PACKAGE.md) and its machine-checked ledger [`chinh-tinh-final-13-evidence.v1.json`](CHINHTINH-FINAL-13/chinh-tinh-final-13-evidence.v1.json) (LF SHA-256 `b761b3063d39bbb17a1e8ab21a9cd21cf4cfeb6c9ae4b2ceca07fa5d5ecb5a2e`) for complete primary-source evidence, Wave 7.2 comparison, and 8-part Owner decision packages (`OD-CT13-01`..`OD-CT13-06`) across the remaining 13 unreleased Chính Tinh cells (`155/168` released).

---

## 1. Executive Master Table — All Pending Owner Decisions & Verification Queues

| Priority / Order | Contract / Queue ID | Decision Spec ID | Decision Keys (`DK.*`) | Layer | Staged Package Directory | Dependency Prerequisites | Immediate Unlock Count (Post-Adoption) |
| :---: | --- | --- | --- | :---: | --- | --- | --- |
| **1A** | **`MDC-SUPCTX/1`** | `SUP-CTX-DFR/1` (`S1`–`S4` or `S1`–`S3`) | `MDC-SUPCTX/1#SUP-EX1`<br>`MDC-SUPCTX/1#SUP-ZONE`<br>`MDC-SUPCTX/1#SUP-SOLO`<br>`MDC-SUPCTX/1#SUP-XIANGSHENG` | Layer 1 (Phụ Tinh) | [`pending/MDC-SUPCTX/`](MDC-SUPCTX/README.md)<br>[`pending/MDC-SUP-ALL/`](MDC-SUP-ALL/README.md) | `SUP-EX1` requires `SUP-ZONE` (internal). Root prerequisite for `MDC-SUPSET/1` and dual-gated `MDC-SUPBR/1` units. | **30 standalone/CTX-only cohorts** across `29` cells (`20` clean in Batches A–B + `:2/:3` in Batch M, `21` positive-match / `20` cells; contributing toward **99 Wave 3/13–15 cohorts / 94 cells** and **105 total prepared cohorts / 100 distinct cells** including Wave 5 Batch N). |
| **1B** | **`MDC-SUPBR/1`** | `SUP-BR-DFR/1` (`S1`) | `MDC-SUPBR/1#SUP-BR` (Profile `supbr-j2-wave3` v1: `van_khuc`, `kinh_duong`, `da_la`) | Layer 1 (Phụ Tinh) | [`pending/MDC-SUPBR/`](MDC-SUPBR/README.md) | Independent for standalone brightness; pairs with `MDC-SUPCTX/1` for dual-gated cohorts. | **5 standalone `SUPBR` cohorts** (`4` clean in Batch C, `4` positive-match) + dual/triple-gated cohorts (`45` cohorts / `44` cells with `SUPCTX`; contributing toward **99 / 94** Wave 3/13–15 and **105 / 100** total prepared). |
| **1C** | **`MDC-SUPGRP/1`** | `SUP-GRP-DFR/1` (`S1`) | `MDC-SUPGRP/1#SUP-GRP` (`CO_HOST_ONLY` for 10 classical pairs) | Layer 1 (Phụ Tinh) | [`pending/MDC-SUPGRP/`](MDC-SUPGRP/README.md) | Independent (`OD-SUP-KV-01` Point 2 & `DZ1485` remain hard-excluded). Primary & adversarial analyses completed (`DRIFT-05` closed). | **4 standalone Wave 3/13 cohorts** (`thien_khoc`/`thien_hu` × `menh`/`phu_mau` in Batch K, `4/4` positive-match) + Wave 14 `SUPGRP` cohorts (`12` cohorts across `11` `SUPGRP`-dependent cells in Batches K–L). |
| **1D** | **`MDC-SUPSET/1`** | `SUP-SET-DFR/1` (`S1`–`S3`) | `MDC-SUPSET/1#SUP-JI`<br>`MDC-SUPSET/1#SUP-SISHA`<br>`MDC-SUPSET/1#SUP-SHA` | Layer 1 (Phụ Tinh) | [`pending/MDC-SUPSET/`](MDC-SUPSET/README.md)<br>[`pending/MDC-SUP-ALL/`](MDC-SUP-ALL/README.md) | **Requires `MDC-SUPCTX/1#SUP-ZONE`** (`SUP-SHA` also requires `SUP-SISHA`). Enforces mandatory host & co-host self-exclusion. Primary & adversarial analyses completed (`DRIFT-05` closed). | Combined with `1A`–`1D`: gate-unlocks **all 99 Wave 3/13–15 cohorts across 94 cells** (`81/99` `SOURCE_READY`) and **all 105 total prepared cohorts across 100 distinct cells** (adding 6 Wave 5 Batch N `Mệnh` cohorts -> **`87/99` `SOURCE_READY` prepared**; **`52` clean + `5` `or`-branching = `57` positive-match cohorts / `54` cells** immediately review-ready, plus `48` ext-blocker fail-closed cohorts). |
| **2A** | **`MDC-D2/1`** | `D2-DFR/1` (`S1`–`S3`, in `D2-D4-D7-DFR/1`) | `MDC-D2/1#D2-STRUCT`<br>`MDC-D2/1#D2-DIGEST`<br>`MDC-D2/1#D2-UNIT` | Layer 2 (P3 Cách Cục) | [`pending/D2/`](D2/DECISION_MEMO.md)<br>[`pending/D2-D4-D7/`](D2-D4-D7/ADOPTION_STEPS.md) | `D2-UNIT` requires `D2-STRUCT` + `D2-DIGEST`. | **3 / 46** structural `APPLIES` (`FD-02`, `FD-06`, `FD-P3-28`); **46 / 46** digestible (`definitionDigestV1`); **1 unit-eligible formation (`FD-P3-28` *Phiếm Thủy Đào Hoa*, candidate `P3C-28-02`, unit `P3:formation:phiem_thuy_dao_hoa:1`)** verified across both `p3FormationPilotReadiness.js` (`#773`) and `fdP328Pilot.js` (`#764`) and ready for editorial review & release wiring. |
| **2B** | **`MDC-D4/1`** | `D4-DFR/1` (`S1`, in `D2-D4-D7-DFR/1`) | `MDC-D4/1#D4-A` (`method: NONE`, claim refs, `presentationOrder`) | Layer 4 (M6 Synthesis) | [`pending/D4/`](D4/DECISION_MEMO.md)<br>[`pending/D2-D4-D7/`](D2-D4-D7/ADOPTION_STEPS.md) | Independent metadata/method contract; public text stays `WITHHELD` pending `D4-R7` entailment contract. | Flips `wholeChart.domain.d4.status` to `ACTIVE`, removes `D4_NOT_ADOPTED` hold on **12 private palace dossiers + 5 whole-chart blocks**, and adopts **2** source-stated `presentationOrder` rules (`J2:664` Tật Ách, `J2:601–603` Tử Tức). (`0` public prose). |
| **2C** | **`MDC-D7/1`** | `D7-DFR/1` (`S1`, in `D2-D4-D7-DFR/1`) | `MDC-D7/1#D7-LN1` (`LUU_THAI_TUE_QUANSHU_YEAR_BRANCH`) | Layer 3 (M7 Temporal) | [`pending/D7/`](D7/DECISION_MEMO.md)<br>[`pending/D2-D4-D7/`](D2-D4-D7/ADOPTION_STEPS.md) | Independent calculation-only pointer (`d7ConventionAdoption` wired in `#728`). | Resolves **1 / 4** temporal structural layers (`LUU_THAI_TUE` pointer on supported dated views) and advances `TEMPORAL_CONVENTIONS` adopted count from `2/20` to **3/20**. (`DAI_VAN`, `TIEU_VAN`, `LUU_NIEN`, and all temporal prose remain `UNRESOLVED`/`WITHHELD`). |
| **3A** | **`NAJ W1` `HW-*` Plate Queue** | `w1-folios-and-layer23-handoffs-v2` (`#722`/`#726`/`#730`) | `HW-01`, `HW3-B-01..03`, `HW-02`, `HW-06`, `HQ-01`, `W1-J4-*`, `HW-07` | Layers 1–3 (Source Plates) | [`pending/W1-J4-CORRECTIONS/`](W1-J4-CORRECTIONS/NAJ_W1_CLASSICAL_CORRECTIONS_DISPOSITION.md)<br>[`w1-folios-and-layer23-handoffs-v2/`](../../../engineering/classical-source-research/w1-folios-and-layer23-handoffs-v2/HANDOFF_ANTI_1_WAVE2.md) | 26 staged NAJ woodblock plates (`16` Stream W2-D + `10` Stream B) acquired & SHA-256 pinned; requires human/Owner sign-off. | Unblocks **6 Chính Tinh `卷四` cells/repairs** (`no_boc:liem_trinh`, `phuc_duc:tu_vi`, `quan_loc:thien_dong`, `thien_di:thien_phu`, `huynh_de:liem_trinh`, `tai_bach:liem_trinh`), **2 Phụ Tinh restorations** (`van_khuc:phuc_duc`, `thien_ma:phu_the`), `dao_hoa:tai_bach` Ming/Qing polarity split, and `D-3` / `D-7` primary plate evidence. |
| **3B** | **`D-3` Disputed Stems & `S3`** | `M3-DFR-D3/1` (`S3` + `OD-D3` `L-13/L-15/L-16`) | `MDC-D3/1#D3-HUA-AGREE` (`S3`, requires `D8-L-AGREE/2`) + `Canh`/`Tân`/`Nhâm` stem rulings | Layer 1 & Layer 3 (Tứ Hóa) | [`M3_DECISION_CONTRACT_D3.md`](../../M3_DECISION_CONTRACT_D3.md)<br>[`OD_D3_TUHOA_DECISION.md`](../../OD_D3_TUHOA_DECISION.md) | `MDC-D3/1#L-10` (`S1, S2, S4`) is **ALREADY ACTIVE** on `AUTHORITY_V2`. Disputed stem resolution depends on `HW-01` / `HW31-B-03` (`stream-w3-w1/v2_f0044.jpg`, `e3566840ad031a7d`) & `T1` scan (`L-16`). | `L-10` already serves unanimous cells. Resolving `Canh` (`Khoa`/`Kỵ`), `Tân` (`Quyền`), `Nhâm` (`Khoa`) or adopting `全書`-family source-bound evaluation lifts `TU_HOA_PROFILE_DEPENDENT` across up to **57 stem-sensitive M3 units** and `quan_loc:thai_duong` / `huynh_de:thai_am`. |
| **4 (Opt)** | **`OD-REL-HD-01` (`H-D`)** | Governance V2 revision source-ref rule | `addedSourceRefs` for `MDC-P2SETS/1#P2-J2-604` (`V3-QA-05..09`) | Layer 1 (Governance) | [`pending/HD/OD-REL-HD-01.decision-package.md`](HD/OD-REL-HD-01.decision-package.md) | `MDC-P2SETS/1#P2-J2-604` (`S8`) is already active on `AUTHORITY_V2`. | Unblocks source-bound `J2:604` lineage addition on **5 pre-S8 released Tử Tức records** (`vu_khuc`, `liem_trinh`, `thien_phu`, `cu_mon`, `thien_luong`). |
| **5 (Ext)** | **`SUP-EXT-BLOCKERS`** (`OD-SUPBR-EXT-01`, `OD-SUP-VERB-HAO-01`, `OD-SUP-THAN-01`, `OD-SUP-W1-LEADS-01`) | `b3.supporting-extended-blockers-spec/1` | Post-`MDC-SUP*` residual operands (`48` fail-closed cohorts in Batches F–J, L, M, N) + `#734`/`#772` matrices | Layer 1 (Phụ Tinh Extended) | [`pending/SUP-EXT-BLOCKERS/`](SUP-EXT-BLOCKERS/DECISION_MEMO_AND_SPECS.md)<br>[`WAVE5_BLOCKER_RESOLUTION_REPORT.md`](SUP-EXT-BLOCKERS/WAVE5_BLOCKER_RESOLUTION_REPORT.md) | Follows Batch 1 (`MDC-SUP-ALL`); all `26` `OD-SUPBR-EXT-01` cells & `6` pre-`J2:553` `Mệnh` cells prepared as fail-closed `INERT` cohorts (`105` cohorts / `100` cells, `87/99` `SOURCE_READY`); preserves `473/948` / `475 NO_SOURCE` ceiling and 6 mandatory quarantine groups. | Governs **`26`** non-`J2` brightness cells (`supbr-ext-primary-witness-matrix.v1.json`), **`18`** verb/`耗忌`/open-punctuation clauses (`verb-hao-18-clause-decomposition.v1.json`), **`11`** `身命`/Ch.11/14 `OD-SUP-THAN-01` cells + `1` temporal `dau_quan:quan_loc` (`12` remaining unprepared `SOURCE_READY`), and **`13`** classical W1 leads (`than-and-w1-leads-audit.v1.json`). |

---

## 2. Exact LF SHA-256 Pin Ledger (Verified Against `contracts.js` & Disk)

Every digest below is the lowercase hex SHA-256 of the UTF-8 file content normalized to LF (`\n`), matching `backend/src/knowledge/semantics/domainContracts/contracts.js` and `backend/test/supportingDecisionPackages.test.mjs`.

### 2.1 Active `AUTHORITY_V2` Anchor Pins (Do Not Mutate)

| Artifact | Repository Path | LF SHA-256 |
| --- | --- | --- |
| `AUTHORITY_V2` Genesis | `docs/planning/adoption/v2/AUTHORITY_V2.genesis.json` | `a5509d0bb6e794a1ee69f8691966c04a4036936c543c29a3e5c79bbe72427b2e` |
| `AUTHORITY_V2` Scope 001 (`MDC-P2BR/1`) | `docs/planning/adoption/v2/AUTHORITY_V2.scope-001.json` | `e3ad08e9b49a68fe6432a1108be774237202e77474f4f1ab28cc12c8c3589089` |
| Bound `J2` Classical Witness | `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt` | `b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7` |

### 2.2 Pending Supporting-Star Contracts (`MDC-SUPCTX/1`, `MDC-SUPBR/1`, `MDC-SUPGRP/1`, `MDC-SUPSET/1`) & Wave 5 Extended Blockers (`SUP-EXT-BLOCKERS`)

| Contract | Role | Repository Path | Pinned LF SHA-256 |
| --- | --- | --- | --- |
| **`MDC-SUPCTX/1`** | Reviewed Contract (`docPath`) | `docs/planning/adoption/pending/MDC-SUPCTX/SUPPORTING_DECISION_CONTRACT_SUPCTX.md` | `bd44ccf2a4f873e01269ea96a729060fad70058a57e9b54eac364952415f0f0c` |
| **`MDC-SUPCTX/1`** | Decision Spec (`SUP-CTX-DFR/1`) | `docs/planning/adoption/pending/MDC-SUPCTX/supporting-context-decisions.v1.draft.json` | `7fcf8b05280c852b88a3c6275e6f6f7afd14bafe383e04c768aecda7c9fea6b4` |
| **`MDC-SUPCTX/1`** | Primary Analysis | `docs/planning/adoption/pending/MDC-SUPCTX/SUPCTX.primary-analysis.md` | `dcb9a6b3ada287e51c5ca191e030e8f8a56de9bd1a32a199b936f37b48db41bf` |
| **`MDC-SUPCTX/1`** | Adversarial Review (`.md` / `.json`) | `docs/planning/adoption/pending/MDC-SUPCTX/SUPCTX.adversarial-review.md` | `7fc949a6f0271ebf5c1d76746b6d3163c1416e6fccd61cfaf6d51f08b0bd7b04` |
| **`MDC-SUPCTX/1`** | Staged Owner Record (Template) | `docs/planning/adoption/pending/MDC-SUPCTX/SUPCTX.adoption.v2.staged.json` | `83113b4a4dc42418a2922097c05d06b04e771cef35bf3ad66f08ea399adde1b8` |
| **`MDC-SUPCTX/1`** | Staged Scope Extension (Template) | `docs/planning/adoption/pending/MDC-SUPCTX/AUTHORITY_V2.scope-supctx.staged.json` | `923e91eabd0d499dbd00e53a4c1f235e2d38951336cfa50ab73d4c14e40d0051` |
| **`MDC-SUPBR/1`** | Reviewed Contract (`docPath`) | `docs/planning/adoption/pending/MDC-SUPBR/SUPPORTING_DECISION_CONTRACT_SUPBR.md` | `0be2dd5c07ad7d6a955a9ec998ba9b352a1b6b9e3009b101a239da69516a07f0` |
| **`MDC-SUPBR/1`** | Decision Spec (`SUP-BR-DFR/1`) | `docs/planning/adoption/pending/MDC-SUPBR/supporting-brightness-decisions.v1.draft.json` | `c8d3fd820cf536276fa2f5bceaa10c8776d3ec28c403fef1b4cdc46ce0d9bff4` |
| **`MDC-SUPBR/1`** | Brightness Profile (`supbr-j2-wave3` v1) | `backend/src/data/brightness-profiles/supporting/supbr-j2-wave3.v1.json` (`contentSha256`) | `a9926378d7366e2b2a33ed233d07dda8c382696768e9bb6286a13d0c2e7bc4ff` |
| **`MDC-SUPBR/1`** | Primary & Adversarial Analyses | `docs/planning/adoption/pending/MDC-SUPBR/SUPBR.{primary-analysis,adversarial-review}.md` | `182a6ea729df806db85aef8f90d1317a272485be00218940341486478c6d43d4` / `fa7f15f95821331e2e8bcda22acb87e54c663fd5c1ebb8e7906513dc667d35cf` |
| **`MDC-SUPBR/1`** | Staged Owner Record (Template) | `docs/planning/adoption/pending/MDC-SUPBR/SUPBR.adoption.v2.staged.json` | `62b5358e603d099bdc51341598e4b8cfb2d2cf62a94ace38fca8eb662cc1a8cd` |
| **`MDC-SUPBR/1`** | Staged Scope Extension (Template) | `docs/planning/adoption/pending/MDC-SUPBR/AUTHORITY_V2.scope-supbr.staged.json` | `386034d602baa40815856b087407cbea43064b1e42bd33fb39e992dab9115b37` |
| **`MDC-SUPGRP/1`** | Reviewed Contract (`docPath`) | `docs/planning/adoption/pending/MDC-SUPGRP/SUPPORTING_DECISION_CONTRACT_SUPGRP.md` | `1f764c7e6edcb799bbb65cceb0e16d6da35c246c1a9e473f8f80ef053f5e083d` |
| **`MDC-SUPGRP/1`** | Decision Spec (`SUP-GRP-DFR/1`) | `docs/planning/adoption/pending/MDC-SUPGRP/supporting-group-decisions.v1.draft.json` | `1561d92a1bac7b93b5d7e5297f76fb0ee6110d09b1418f82bab84b48caeeab86` |
| **`MDC-SUPGRP/1`** | Primary & Adversarial Analyses (`DRIFT-05`) | `docs/planning/adoption/pending/MDC-SUPGRP/SUPGRP.{primary-analysis,adversarial-review}.md` | `ef7cd4238bcb68d76d81f8ea9caab4977c4ebd42ee1a33effb9ed931b938451d` / `5abd02253748fb5ba89d47e6abace7b14fbd0128ca1a2ef9fbbdd2e7ab8114c3` |
| **`MDC-SUPGRP/1`** | Staged Owner Record (Template) | `docs/planning/adoption/pending/MDC-SUPGRP/SUPGRP.adoption.v2.staged.json` | `0af7b70a30d7b50ca8f0abe2c4ee86291ee78b83c25c17e6092e7c5024b8aeee` |
| **`MDC-SUPGRP/1`** | Staged Scope Extension (Template) | `docs/planning/adoption/pending/MDC-SUPGRP/AUTHORITY_V2.scope-supgrp.staged.json` | `7e8ae21f8406ea6f7df1c40652aa0f9cf8f45cb2b4b809aa08b724bba1ab8fb7` |
| **`MDC-SUPSET/1`** | Reviewed Contract (`docPath`) | `docs/planning/adoption/pending/MDC-SUPSET/SUPPORTING_DECISION_CONTRACT_SUPSET.md` | `b00a1cc0b39324ec0189b1151cccc8d8e6f4e97c632b486ed376a35ff97906f3` |
| **`MDC-SUPSET/1`** | Decision Spec (`SUP-SET-DFR/1`) | `docs/planning/adoption/pending/MDC-SUPSET/supporting-set-decisions.v1.draft.json` | `cb841478a20bcc9bdc107771595a8bd729c2464cf1dab835a5d248f65d044464` |
| **`MDC-SUPSET/1`** | Primary & Adversarial Analyses (`DRIFT-05`) | `docs/planning/adoption/pending/MDC-SUPSET/SUPSET.{primary-analysis,adversarial-review}.md` | `7d44ee0e43605dafaa8824f005d5415480986e3f16d4b12e677fd1f91224a591` / `85c76da7622bd8808987afd147cf602860f67ce95c59fbfeebc3a55bbf2649dd` |
| **`MDC-SUPSET/1`** | Staged Owner Record (Template) | `docs/planning/adoption/pending/MDC-SUPSET/SUPSET.adoption.v2.staged.json` | `56e6a0078d5f94f12409cb9db0ff75e1fd9306f1d89d1458cdac806d505bdebf` |
| **`MDC-SUPSET/1`** | Staged Scope Extension (Template) | `docs/planning/adoption/pending/MDC-SUPSET/AUTHORITY_V2.scope-supset.staged.json` | `c020f7e7341198aa40e4ab15ba361ae4b1da14e31165362d00ef65f5683639b5` |
| **`MDC-SUP-ALL`** | Turnkey Scope-002 Staged Extension | `docs/planning/adoption/pending/MDC-SUP-ALL/AUTHORITY_V2.scope-002.staged.json` | `f3fb4cb263c1dd19cb3594a33eae82769996d6256e62b277c5a9bf6e95ab5962` |
| **`SUP-EXT-BLOCKERS`** | Extended Blocker Spec (`v1.draft`) | `docs/planning/adoption/pending/SUP-EXT-BLOCKERS/supporting-extended-blockers-spec.v1.draft.json` | `731d3a037442f3863cc7d48226e5191e278fe360e82d416611f89057e9a0a3e6` |
| **`SUP-EXT-BLOCKERS`** | Primary-Witness Brightness Matrix (`26` cells) | `docs/planning/adoption/pending/SUP-EXT-BLOCKERS/supbr-ext-primary-witness-matrix.v1.json` | `5f77fc81448622af4aeabf89e93c6068e22babcd2552a418dbc3c8a44d4ac254` |
| **`SUP-EXT-BLOCKERS`** | Verb / `耗忌` 18-Clause Decomposition | `docs/planning/adoption/pending/SUP-EXT-BLOCKERS/verb-hao-18-clause-decomposition.v1.json` | `7150f01970b1eb3bcf009a33eddd6a14cc7ea0a2a2b881aedee7f614625ce6f8` |
| **`SUP-EXT-BLOCKERS`** | `OD-SUP-THAN-01` (`11` cells) & `W1` Leads (`13` leads) Audit | `docs/planning/adoption/pending/SUP-EXT-BLOCKERS/than-and-w1-leads-audit.v1.json` | `fa9dbd9b8291331c5259125fcb5b240e4ee9b70c452b99a6757f2e71ce239c77` |
| **`SUP-EXT-BLOCKERS`** | Wave 5 Extended `Mệnh` Cohorts (`6` units / `18` controls) | `docs/engineering/release-preparation/supporting-wave5-ext-menh-cohorts/wave5-ext-menh-cohorts.json` | `a10f026074e42830f1b2c8d96fd84da441d23d5eef7977b094b854199faa03ce` |
| **`SUP-EXT-BLOCKERS`** | Wave 5 Batch N Release Manifest (`6` units) | `docs/engineering/release-preparation/supporting-wave5-batches/batch-n-pre553-menh-ext-6/batch.v1.json` | `c69e17e73adbd81dca91e926b1a1f81a13ea5bab58047b5b00299441cecf543a` |
| **`SUP-EXT-BLOCKERS`** | Wave 5 99-Cohort Dependency Queue (`13` batches A–M) | `docs/engineering/release-preparation/supporting-wave5-batches/dependency-queue.v1.json` | `08602cf95d98cbc6679b5f3a44bafb4d9550a67da36333b0d50ac9d028e9fc55` |

### 2.3 Pending Layer 2–4 Contracts (`MDC-D2/1`, `MDC-D4/1`, `MDC-D7/1`) & `D-3`

| Contract | Role | Repository Path | Pinned LF SHA-256 |
| --- | --- | --- | --- |
| **`MDC-D2/1`, `D4/1`, `D7/1`** | Shared Decision Spec (`D2-D4-D7-DFR/1`) | `backend/src/knowledge/semantics/domainContracts/d2-d4-d7-decisions.v1.json` | `ac0df917e80dd1f7b07957c9376755fe6243199098e14f02245be3e415f4bed8` |
| **`MDC-D2/1`** | Reviewed Decision Record (`docPath`) | `docs/planning/adoption/pending/D2/D2.decision-record.md` | `f50e46fc429666eceac4ce37b4305a2598944f3613224d8fcadcb60a63643c97` |
| **`MDC-D2/1`** | Underlying Contract (`D2-FORMATION-AUTHORITY/v1`) | `docs/planning/D2_FORMATION_AUTHORITY_CONTRACT.md` | `63dd5abf4f21d5128a254bc7b154378656fd46ccb552d0aaf8dfd9a1415ffd58` |
| **`MDC-D2/1`** | `FD-P3-28` Frozen Definition (`definitionDigestV1`) | `backend/src/knowledge/semantics/formationsV3/catalogV1.js` (`FD-P3-28`) | `3bfde274f0571f11f7dacf17f8fa0729f87b1abdcbd990ecdde49b3067a4e8cd` |
| **`MDC-D2/1`** | `FD-P3-28` Passage Span (`passageDigest`) | `docs/knowledge/passages/phiem-thuy-dao-hoa/span.txt` | File LF SHA-256: `69ef84d68075e47aa87683d09eaf61cf0fa64b498ae4e94b0cd216a4b8202337`<br>Trimmed `passageDigest`: `82b1bb7a381221602ea04155878d91d722117636feba4561f3a31168a3a48d7d` |
| **`MDC-D2/1`** | `FD-P3-28` Staged Withheld Candidate (`P3C-28-02`) | `docs/planning/adoption/pending/D2/FD-P3-28.interpretation-candidate.withheld.json` | `bba03960df28ab34428463e1a46259195ebbbf79fd179716be0a946b2b1bc766` |
| **`MDC-D2/1`** | `FD-P3-28` Authored Release-Prep Package (`#773`) | `docs/engineering/release-preparation/p3-pilot-fd-p3-28/candidate.authored.json` | File LF SHA-256: `cb6ba49c2770894c79aa6344ab437f33a201eca9c0324d83dda09609972ce00d`<br>`contentDigest`: `bb44c3ba7ba924ad7b91915a1239ff97942c91bb2ef4bd0ec0d8f8d7af950814`<br>`bundleDigest`: `30ed703f51746cd98884ebc3849c7b1e5d855bd3bb7354d6e7f0ae0e1448ee12` |
| **`MDC-D2/1`** | `FD-P3-28` Source Decision JSON (`combo_28`) | `docs/knowledge/decisions/phiem-thuy-dao-hoa.json` | File LF SHA-256: `b335b81b52e2b264eaf8d7d243c3dd2308a0f8d6853f4fd2ce401d46664ff6fb`<br>Internal `fileSha256`: `941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458` |
| **`MDC-D4/1`** | Reviewed Decision Record (`docPath`) | `docs/planning/adoption/pending/D4/D4.decision-record.md` | `2c63c38a16fe2349ea5152d637b190cfbcfb8ec75fc48fd65d81715d48b4da22` |
| **`MDC-D4/1`** | Underlying Contract (`D4-SYNTHESIS-METHOD/v1`) | `docs/planning/D4_SYNTHESIS_METHOD_CONTRACT.md` | `310fa192de50682e26e5954014099c8b8e2a653dc8279f66da73769112bc7979` |
| **`MDC-D7/1`** | Reviewed Decision Record (`docPath`) | `docs/planning/adoption/pending/D7/D7.decision-record.md` | `7f1d2009bf3b559d94a30fef495abc0a9822fe0dcadeaf6ae0759228ccfa7d49` |
| **`MDC-D7/1`** | Underlying Decision Package (`MIN-1`) | `docs/planning/OD_D7_TEMPORAL_PROFILE_DECISION.md` | `1351d2761be80e50875bf1c159cee32c0659fe64b9078e59129f016f2c363ca7` |
| **`MDC-D3/1`** | Reviewed Contract (`docPath`, `L-10` active) | `docs/planning/M3_DECISION_CONTRACT_D3.md` | `5904e9906979c947230b28c2374a8300177bb92025b4fcf19a05b847812e5b95` |
| **`MDC-D3/1`** | M3 Decision Spec (`M3-DFR/1`) | `docs/planning/m3-domain-decisions.v1.json` | `077a0803c68204d426d4b4e78f1c922abd8ab86deb1483cea443c9cba107b67a` |

---

## 3. Dependency Order & Exact Unlock Breakdown

### 3.1 Runtime Dependency Graph (`closeDecisions` in `contracts.js`)

```mermaid
flowchart TD
    subgraph L1["Layer 1: Supporting-Star Contextual Contracts (105 Prepared Cohorts / 100 Cells: 99/94 Wave 3/13–15 + 6/6 Wave 5 Batch N)"]
        Z["MDC-SUPCTX/1#SUP-ZONE (S2)"]
        EX["MDC-SUPCTX/1#SUP-EX1 (S1)"]
        SOLO["MDC-SUPCTX/1#SUP-SOLO (S3)"]
        XS["MDC-SUPCTX/1#SUP-XIANGSHENG (S4)"]
        BR["MDC-SUPBR/1#SUP-BR (S1)"]
        GRP["MDC-SUPGRP/1#SUP-GRP (S1)"]
        JI["MDC-SUPSET/1#SUP-JI (S1)"]
        SISHA["MDC-SUPSET/1#SUP-SISHA (S2)"]
        SHA["MDC-SUPSET/1#SUP-SHA (S3)"]

        Z --> EX
        Z --> JI
        Z --> SISHA
        SISHA --> SHA
    end

    subgraph L234["Layers 2–4: Formations, Temporal Pointer & Synthesis Metadata"]
        D2S1["MDC-D2/1#D2-STRUCT (S1)"]
        D2S2["MDC-D2/1#D2-DIGEST (S2)"]
        D2S3["MDC-D2/1#D2-UNIT (S3) -> FD-P3-28"]
        D4S1["MDC-D4/1#D4-A (S1)"]
        D7S1["MDC-D7/1#D7-LN1 (S1)"]

        D2S1 --> D2S3
        D2S2 --> D2S3
    end
```

1. **Why `MDC-SUPCTX/1` (`S2: SUP-ZONE`) is the Root Supporting Prerequisite:**
   - In `contracts.js:232-254`, `closeDecisions()` automatically drops any decision key whose `requires` dependency is inactive (`SUP-EX1`, `SUP-JI`, `SUP-SISHA` require `SUP-ZONE`; `SUP-SHA` requires `SUP-SISHA`).
   - Therefore, **`MDC-SUPCTX/1` must be adopted first or simultaneously with `MDC-SUPSET/1` and `MDC-SUPBR/1`**.
2. **Exact Breakdown of Prepared Supporting Cohorts (**49** Wave 3/13 across **47** cells + **38** Wave 14 across **35** new cells + **12** Wave 15 across **12** new cells = **99 Wave 3/13–15 cohorts across 94 cells** in Batches A–M, plus **6** Wave 5 extended `Mệnh` cohorts across **6** new cells in Batch N = **105 prepared cohorts across 100 distinct cells**):**

| Prepared Cohort Batch File | Cohorts | Distinct Cells | Required Contract Keys | Unlocked By |
| --- | :---: | :---: | --- | --- |
| [`supporting-toan-thu-wave3-supctx-prepared/supctx-prepared-cohorts.json`](../../../engineering/release-preparation/supporting-toan-thu-wave3-supctx-prepared/supctx-prepared-cohorts.json) | **13** | **12** (`loc_ton:dien_trach` has `:2,:3`) | `SUP-EX1` + `SUP-ZONE` (11); `SUP-EX1` + `SUP-SOLO` + `SUP-ZONE` (2) | **`MDC-SUPCTX/1` alone** |
| [`supporting-toan-thu-wave3-supctx-next-prepared/supctx-next-6-cohorts.json`](../../../engineering/release-preparation/supporting-toan-thu-wave3-supctx-next-prepared/supctx-next-6-cohorts.json) | **6** | **6** | `SUP-SOLO` (1); `SUP-EX1` + `SUP-SOLO` + `SUP-ZONE` (3); `SUP-EX1` + `SUP-ZONE` (2) | **`MDC-SUPCTX/1` alone** |
| [`supporting-wave13-prepared-cohorts/wave13-prepared-cohorts.json`](../../../engineering/release-preparation/supporting-wave13-prepared-cohorts/wave13-prepared-cohorts.json) | **2** | **2** (`loc_ton:thien_di:1`, `van_khuc:phu_mau:1`) | `SUP-EX1` + `SUP-ZONE` (1); `SUP-BR` + `SUP-EX1` + `SUP-SOLO` + `SUP-ZONE` (1) | **1 by `MDC-SUPCTX/1` alone** + **1 by `MDC-SUPBR/1` + `MDC-SUPCTX/1`** |
| [`supporting-toan-thu-wave3-supbr-prepared/supbr-prepared-cohorts.json`](../../../engineering/release-preparation/supporting-toan-thu-wave3-supbr-prepared/supbr-prepared-cohorts.json) | **7** | **7** | `SUP-BR` alone (3); `SUP-BR` + `SUP-CTX` keys (4) | **3 by `MDC-SUPBR/1` alone** + **4 by `MDC-SUPBR/1` + `MDC-SUPCTX/1`** |
| [`supporting-toan-thu-wave3-supgrp-prepared/supgrp-prepared-cohorts.json`](../../../engineering/release-preparation/supporting-toan-thu-wave3-supgrp-prepared/supgrp-prepared-cohorts.json) | **4** | **4** (`thien_khoc`/`thien_hu` × `menh`/`phu_mau`) | `SUP-GRP` alone (4) | **`MDC-SUPGRP/1` alone** |
| [`supporting-toan-thu-wave3-supset-prepared/supset-prepared-cohorts.json`](../../../engineering/release-preparation/supporting-toan-thu-wave3-supset-prepared/supset-prepared-cohorts.json) | **17** | **17** (incl. `loc_ton:dien_trach:4` `J2:783`) | `SUP-JI` / `SUP-SISHA` / `SUP-SHA` + `SUP-ZONE` (+ `SUP-EX1` / `SUP-SOLO`) | **`MDC-SUPSET/1` + `MDC-SUPCTX/1`** |
| *Subtotal Wave 3/13* | *49* | *47* | All 9 `SUPPORTING_REACHABLE_DECISION_KEYS` | Wave 3/13 unlocked by `MDC-SUPCTX/1` + `SUPBR` + `SUPGRP` + `SUPSET` |
| [`supporting-wave14-prepared-cohorts/wave14-prepared-cohorts.json`](../../../engineering/release-preparation/supporting-wave14-prepared-cohorts/wave14-prepared-cohorts.json) | **38** | **35** new cells (`36` within file) | `MDC-SUPCTX/1`, `MDC-SUPBR/1`, `MDC-SUPGRP/1`, `MDC-SUPSET/1` | Wave 14 cohorts (`#735`/`#737`, incl. all 5 Handoff trio cells) |
| [`supporting-wave15-prepared-cohorts/wave15-prepared-cohorts.json`](../../../engineering/release-preparation/supporting-wave15-prepared-cohorts/wave15-prepared-cohorts.json) | **12** | **12** new cells (`10` non-`Mệnh` + `2` `Mệnh`) | `MDC-SUPCTX/1`, `MDC-SUPBR/1`, `MDC-SUPSET/1` | Wave 15 cohorts (`81/99` `SOURCE_READY` prepared) |
| *Subtotal Wave 3/13–15 (Batches A–M)* | *99* | *94* | All 9 `SUPPORTING_REACHABLE_DECISION_KEYS` | All 99 gate-unlocked (`52` clean + `5` `or`-branching = `57/54` positive-match) via [MDC-SUP-ALL](MDC-SUP-ALL/README.md) |
| [`supporting-wave5-ext-menh-cohorts/wave5-ext-menh-cohorts.json`](../../../engineering/release-preparation/supporting-wave5-ext-menh-cohorts/wave5-ext-menh-cohorts.json) ([Batch N](../../../engineering/release-preparation/supporting-wave5-batches/batch-n-pre553-menh-ext-6/batch.v1.json)) | **6** | **6** new `Mệnh` cells (`van_xuong`, `ta_phu`, `huu_bat`, `kinh_duong`, `hoa_tinh`, `linh_tinh`) | `MDC-SUPCTX/1`, `MDC-SUPBR/1` (`kinh_duong`), `MDC-SUPSET/1` + `SUP-EXT-BLOCKERS` (`ESSAY_BEFORE_J2_553_SCOPE`, etc.) | Wave 5 extended `Mệnh` cohorts (`#772`, `18` `ENGINE_CAST` controls -> **`87/99` `SOURCE_READY` prepared**, `0` unprepared `J2` `SOURCE_READY` remaining) |
| **COMBINED TOTAL (Wave 5 Batches A–N)** | **105** | **100** distinct cells | All 9 `SUPPORTING_REACHABLE_DECISION_KEYS` | **All 105 gate-unlocked (`57/54` positive-match + `48` ext-blocker fail-closed) via [MDC-SUP-ALL](MDC-SUP-ALL/README.md)** |

---

## 4. Copy-Pasteable GitHub Decision Comments for the Owner (`hptbee`)

> **How to use:** Copy and paste any of the blocks below into a GitHub Issue or PR comment on `https://github.com/hptbee/b3_tuvi/...`. Replace `<MERGE_COMMIT_SHA>` with the 40-hex commit SHA on `main` being reviewed.
> - **Option B (`b3.owner-adoption/1` Direct Owner Adoption)** is used below because all staged `*.adoption.v2.staged.json` templates are complete and require zero sub-agent session-ID backfilling.

### 4.1 Batch 1 (Recommended P1): Adopt All Four Supporting-Star Contracts Together (`OD-SUP-ALL-01` — Unlocks All 99 Wave 3/13–15 Cohorts / 94 Cells & Gate-Unlocks All 105 Prepared Cohorts / 100 Cells)

```text
OD-SUP-ALL-01: As a one-off authority-model change to the AUTHORITY_V2 lane set up under OD-AUTH-HIST-1, limited to these four supporting-star contracts and not a reusable policy, I authorize the scope extension AUTHORITY_V2.scope-002 adding contracts MDC-SUPCTX/1 (decisions SUP-EX1, SUP-ZONE, SUP-SOLO, SUP-XIANGSHENG), MDC-SUPBR/1 (decision SUP-BR), MDC-SUPGRP/1 (decision SUP-GRP), and MDC-SUPSET/1 (decisions SUP-JI, SUP-SISHA, SUP-SHA) to the AUTHORITY_V2 scope, and at commit <MERGE_COMMIT_SHA> I ADOPT:
1. SUP-CTX-DFR/1 (spec docs/planning/adoption/pending/MDC-SUPCTX/supporting-context-decisions.v1.draft.json, sha256 7fcf8b05280c852b88a3c6275e6f6f7afd14bafe383e04c768aecda7c9fea6b4; contract sha256 bd44ccf2a4f873e01269ea96a729060fad70058a57e9b54eac364952415f0f0c): S1, S2, S3, S4.
2. SUP-BR-DFR/1 (spec docs/planning/adoption/pending/MDC-SUPBR/supporting-brightness-decisions.v1.draft.json, sha256 c8d3fd820cf536276fa2f5bceaa10c8776d3ec28c403fef1b4cdc46ce0d9bff4; contract sha256 0be2dd5c07ad7d6a955a9ec998ba9b352a1b6b9e3009b101a239da69516a07f0; J2 profile supbr-j2-wave3 v1 contentSha256 a9926378d7366e2b2a33ed233d07dda8c382696768e9bb6286a13d0c2e7bc4ff): S1.
3. SUP-GRP-DFR/1 (spec docs/planning/adoption/pending/MDC-SUPGRP/supporting-group-decisions.v1.draft.json, sha256 1561d92a1bac7b93b5d7e5297f76fb0ee6110d09b1418f82bab84b48caeeab86; contract sha256 1f764c7e6edcb799bbb65cceb0e16d6da35c246c1a9e473f8f80ef053f5e083d): S1 (Option A: CO_HOST_ONLY; DZ1485 and OD-SUP-KV-01 Point 2 remain excluded).
4. SUP-SET-DFR/1 (spec docs/planning/adoption/pending/MDC-SUPSET/supporting-set-decisions.v1.draft.json, sha256 cb841478a20bcc9bdc107771595a8bd729c2464cf1dab835a5d248f65d044464; contract sha256 b00a1cc0b39324ec0189b1151cccc8d8e6f4e97c632b486ed376a35ff97906f3): S1, S2, S3 (with mandatory host and co-host self-exclusion EXCLUDE_HOST_AND_COHOSTS_FROM_SET_MATCH and disclosed wider arms).
This adoption authenticates no source, clears no rights, and releases no unit without independent AI editorial review under Release Governance V2.
```

### 4.2 Batch 2 (Recommended P2): Adopt Minimal Layer 2–4 Contracts (`OD-D247-MIN-01` — `MDC-D2/1`, `MDC-D4/1`, `MDC-D7/1`)

```text
OD-D247-MIN-01: As a one-off authority-model change to the AUTHORITY_V2 lane set up under OD-AUTH-HIST-1, limited to contracts MDC-D2/1, MDC-D4/1, and MDC-D7/1 and not a reusable policy, I authorize the scope extension AUTHORITY_V2.scope-003 (or AUTHORITY_V2.scope-002 if combined) adding MDC-D2/1 (decisions D2-STRUCT, D2-DIGEST, D2-UNIT), MDC-D4/1 (decision D4-A), and MDC-D7/1 (decision D7-LN1) to the AUTHORITY_V2 scope, and under spec D2-D4-D7-DFR/1 (backend/src/knowledge/semantics/domainContracts/d2-d4-d7-decisions.v1.json, sha256 ac0df917e80dd1f7b07957c9376755fe6243199098e14f02245be3e415f4bed8) at commit <MERGE_COMMIT_SHA> I ADOPT:
1. D2-DFR/1 (record docs/planning/adoption/pending/D2/D2.decision-record.md, sha256 f50e46fc429666eceac4ce37b4305a2598944f3613224d8fcadcb60a63643c97): S1, S2, S3 (unblocking FD-P3-28 at definitionDigestV1 3bfde274f0571f11f7dacf17f8fa0729f87b1abdcbd990ecdde49b3067a4e8cd for independent editorial review; conflict groups D2P-3/5/6/7/8/11 remain open).
2. D4-DFR/1 (record docs/planning/adoption/pending/D4/D4.decision-record.md, sha256 2c63c38a16fe2349ea5152d637b190cfbcfb8ec75fc48fd65d81715d48b4da22): S1 (method: NONE, claim references, presentationOrder metadata only; synthesis text and publication stay WITHHELD).
3. D7-DFR/1 (record docs/planning/adoption/pending/D7/D7.decision-record.md, sha256 7f1d2009bf3b559d94a30fef495abc0a9822fe0dcadeaf6ae0759228ccfa7d49): S1 (calculation-only for LUU_THAI_TUE_QUANSHU_YEAR_BRANCH; adopts no period meaning and does not resolve Lưu Niên, Đại Vận, or Tiểu Vận).
```

### 4.3 Individual Per-Contract Comments (Use Only If Adopting One by One Instead of Batches 4.1 / 4.2)

- **`MDC-SUPCTX/1` only (`OD-SUPCTX-01`):**
  > `OD-SUPCTX-01: As a one-off authority-model change to the lane set up under OD-AUTH-HIST-1, I authorize the scope extension adding contract MDC-SUPCTX/1 (decisions SUP-EX1, SUP-ZONE, SUP-SOLO, SUP-XIANGSHENG) to the AUTHORITY_V2 scope, and ADOPT SUP-CTX-DFR/1 (sha256 7fcf8b05280c852b88a3c6275e6f6f7afd14bafe383e04c768aecda7c9fea6b4; contract sha256 bd44ccf2a4f873e01269ea96a729060fad70058a57e9b54eac364952415f0f0c) at <MERGE_COMMIT_SHA>: S1, S2, S3, S4.`
- **`MDC-SUPBR/1` only (`OD-SUPBR-01`):**
  > `OD-SUPBR-01: As a one-off authority-model change to the lane set up under OD-AUTH-HIST-1, I authorize the scope extension adding contract MDC-SUPBR/1 (decision SUP-BR) to the AUTHORITY_V2 scope, and ADOPT SUP-BR-DFR/1 (sha256 c8d3fd820cf536276fa2f5bceaa10c8776d3ec28c403fef1b4cdc46ce0d9bff4; contract sha256 0be2dd5c07ad7d6a955a9ec998ba9b352a1b6b9e3009b101a239da69516a07f0; profile supbr-j2-wave3 v1 sha256 a9926378d7366e2b2a33ed233d07dda8c382696768e9bb6286a13d0c2e7bc4ff) at <MERGE_COMMIT_SHA>: S1.`
- **`MDC-SUPGRP/1` only (`OD-SUPGRP-01`):**
  > `OD-SUPGRP-01: As a one-off authority-model change to the lane set up under OD-AUTH-HIST-1, I authorize the scope extension adding contract MDC-SUPGRP/1 (decision SUP-GRP) to the AUTHORITY_V2 scope, and ADOPT SUP-GRP-DFR/1 (sha256 1561d92a1bac7b93b5d7e5297f76fb0ee6110d09b1418f82bab84b48caeeab86; contract sha256 1f764c7e6edcb799bbb65cceb0e16d6da35c246c1a9e473f8f80ef053f5e083d) at <MERGE_COMMIT_SHA>: S1 (Option A: CO_HOST_ONLY; DZ1485 and OD-SUP-KV-01 Point 2 remain barred).`
- **`MDC-SUPSET/1` only (`OD-SUPSET-01` — requires `MDC-SUPCTX/1#SUP-ZONE`):**
  > `OD-SUPSET-01: As a one-off authority-model change to the lane set up under OD-AUTH-HIST-1, I authorize the scope extension adding contract MDC-SUPSET/1 (decisions SUP-JI, SUP-SISHA, SUP-SHA) to the AUTHORITY_V2 scope, and ADOPT SUP-SET-DFR/1 (sha256 cb841478a20bcc9bdc107771595a8bd729c2464cf1dab835a5d248f65d044464; contract sha256 b00a1cc0b39324ec0189b1151cccc8d8e6f4e97c632b486ed376a35ff97906f3) at <MERGE_COMMIT_SHA>: S1, S2, S3 (with mandatory host and co-host self-exclusion EXCLUDE_HOST_AND_COHOSTS_FROM_SET_MATCH).`
- **`OD-REL-HD-01` (`H-D` Post-Release Revision `addedSourceRefs` for `J2:604`):**
  > `OD-REL-HD-01: I authorize H-D (OD-REL-HD-01 Option A) for post_release_correction revisions only, limited to single-line J2 refs that an adopted decision explicitly requires (code-owned DECISION_MANDATED_LOCATORS map; first entry MDC-P2SETS/1#P2-J2-604 -> J2-604) and that the listed QA finding names in a structured requiredSourceRefs field or in the defect text of a MEDIUM-or-higher finding. Refs are stored under editorialDefinition.revision only. Fresh editorial review of each new digest remains required.`
- **`SUP-EXT-BLOCKERS` (`OD-SUPBR-EXT-01`, `OD-SUP-VERB-HAO-01`, `OD-SUP-THAN-01`, `OD-SUP-W1-LEADS-01` Default Safe Posture `OD-SUP-EXT-SAFE-01`):**
  > `OD-SUP-EXT-SAFE-01: For the post-MDC-SUP* extended supporting-star blockers in docs/planning/adoption/pending/SUP-EXT-BLOCKERS/supporting-extended-blockers-spec.v1.draft.json (sha256 731d3a037442f3863cc7d48226e5191e278fe360e82d416611f89057e9a0a3e6) at <MERGE_COMMIT_SHA>, I adopt the fail-closed baseline options: (1) OD-SUPBR-EXT-01 Option A (keep all 26 non-J2-table brightness cells fail-closed BRIGHTNESS_NO_J2_TABLE, never reading starStatus.json; matrix sha256 5f77fc81448622af4aeabf89e93c6068e22babcd2552a418dbc3c8a44d4ac254), (2) OD-SUP-VERB-HAO-01 Option A (keep all 18 non-SUP-ZONE verb/耗忌/open-punctuation leaves fail-closed UNRESOLVED until per-token adjudication; matrix sha256 7150f01970b1eb3bcf009a33eddd6a14cc7ea0a2a2b881aedee7f614625ce6f8), (3) OD-SUP-THAN-01 & OD-SUP-W1-LEADS-01 baseline hold (keep the 11 Mệnh-Thân/Ch.11-14 cells, 1 temporal dau_quan:quan_loc cell, and 13 W1 leads gated on their respective source/temporal prerequisites while preserving the 473/948 SOURCE_RESEARCHED ceiling, 475 NO_SOURCE unfabricated, and all 6 mandatory quarantine groups; matrix sha256 fa9dbd9b8291331c5259125fcb5b240e4ee9b70c452b99a6757f2e71ce239c77).`

---

## 5. `D-3` Disputed Stems & `NAJ W1` `HW-*` Plate Verification Queue

### 5.1 Current Status of `MDC-D3/1` (Natal Tứ Hóa)
- **Already Active on `AUTHORITY_V2`:** `MDC-D3/1#L-10` (`S1, S2, S4`, pinned via `docs/planning/adoption/v2/M3-D3.ai-delegated.v2.json`). Evaluates all 5 pinned profiles (`quanshu-ming-w1-ai`, `quanshu-qing-ws2`, `t1-tan-bien-8-23`, `iztro-nanpai-2f00e2ab`, `RUNTIME_ENGINE`) and resolves 36/40 stem-slot cells where all 5 agree, while keeping the **4 disputed cells** fail-closed (`UNRESOLVED`, `TU_HOA_PROFILE_DEPENDENT`):
  1. **`Canh` (`庚`) Hóa Khoa:** `Thái Âm` (`WS2`/`T1`/`iztro`/`RUNTIME_ENGINE`) vs `Thiên Đồng` (`NAJ W1` `v1_f0076 L` `庚日武同相為首` & `卷六` `孔仲尼`/`孟軻` charts).
  2. **`Canh` (`庚`) Hóa Kỵ:** `Thiên Đồng` (`WS2`/`T1`/`iztro`/`RUNTIME_ENGINE` & `W1` `卷五` `戌` list `w1_juan5b_J.txt:177-181`) vs `Thiên Tướng` (`NAJ W1` `v1_f0076 L` `庚日武同相為首` & `卷六` `孔仲尼`/`孟軻` charts).
  3. **`Tân` (`辛`) Hóa Quyền:** `Thái Dương` (`W1` `v1_f0076 L` `辛巨陽曲昌至臨`, `卷六` `顏亞聖`/`蘇丞相`, `WS2`, `iztro`, `RUNTIME_ENGINE`) vs `Thiên Lương` (`T1` `t1-tan-bien-8-23`).
  4. **`Nhâm` (`壬`) Hóa Khoa:** `Tả Phù` (`T1`, `iztro`, `RUNTIME_ENGINE`) vs `Thiên Phủ` (`W1` `v1_f0076 L` `壬梁紫府武宿是`, `卷六` `子羔` chart, and `WS2`).

### 5.2 Complete `NAJ W1` (`子060-0001`) `HW-*` Plate Verification Queue (`#722` / `#726` / `#730`)

| Tier | `HW-*` / Queue ID | Target Plates (Committed under `w1-folios-and-layer23-handoffs-v2/`) | Plate SHA-256 (first 16 hex) | AI Visual Finding (Awaiting Human/Owner Sign-Off) | Downstream Unblock |
| :---: | --- | --- | --- | --- | --- |
| **P1** | **`HW-01` / `HWF-13` / `HW31-B-03` / `HWSR-07` / `HW3-B-04`** | `stream-w2-d/v1_f0076.jpg`, `stream-b/naj_w1/v2_f0064.jpg`, `stream-w2-d/v2_f0065..0068.jpg`, `stream-w3-w1/v2_f0044.jpg` | `1f024907e1be478e` (`f0076`)<br>`0eabfa0b2359fb67` (`f0064`)<br>`e3566840ad031a7d` (`v2_f0044`) | `76L c7` prints `挨次而化`; `76L c10` prints `庚日武同相為首` (`GYWTX`), `辛巨陽曲昌至臨`, `壬梁紫府武宿是` (`天府`); `76L c6` prints `亥卯未人酉戌房` (`酉`); `卷六` charts plot these exact rules; Wave-3 `v2_f0044.jpg` (`44R c5`) directly confirms `天同庚生人不宜` internal `W1` contradiction vs `76L c10` (`庚日武同相為首`) and narrows `44L c2` (`氵`). | Settles `W1` witness & internal `戌` vs `卷三`/`卷六` contradiction for `D-3` (`Canh`/`Tân`/`Nhâm`) and `Hỏa/Linh` placement (`HW3-B-04`). |
| **P1** | **`HW3-B-01` / `HW31-B-01` / `HW31-B-02`** | `stream-w2-d/v1_f0075.jpg`, `stream-w2-d/v1_f0076.jpg` | `03fef6ff376d29dc` (`f0075`) | `75L c7-8` prints `六辛逢馬虎` & `丙丁猪鷄位` (`鷄=Dậu`, not `WS2` `狗`); `75R c6` has `墨釘` ink block (~7 chars); `75L c2` prints `逆至生月便調停`; `75L c4` omits `戌`. | Confirms `Khôi/Việt`, `Xương/Khúc`, `Tả/Hữu` `W1` woodblock text & damage disclosures. |
| **P1** | **`HW3-B-02` / `HW3-B-09`** | `stream-w2-d/v1_f0077.jpg`, `v2_f0064..0068.jpg`, `12865_P_1655225484912.jpg` | `e8062652cbb9965a` (`f0077`) | `77R c5` prints `亥上起子順安劫 逆回便是天空鄉` (`0` occurrences of `地空` in `W1`; `卷六` plots hour-based `天空` beside `地劫`). | Confirms `Toàn Thư` `天空` = hour-based `Địa Không` (`OD-SUP-TK` homonym guard). |
| **P1** | **`HW-02` / `HWF-11` / `HW3-B-06`** | `stream-w2-d/v1_f0081.jpg`, `stream-w2-d/v1_f0082.jpg` (+ pending `冊1 f88-89`) | `c9cf88dff79d1e64` (`f0081`)<br>`8106dbe2f691d531` (`f0082`) | `81L c8–82R c3` verifies full 8-star `定十二宮星辰落閑宮` table (`紫微, 貪狼, 天相, 七殺, 天梁, 天機, 破軍, 武曲`). | Confirms `閑宮` table boundaries (`kinh_duong` absent -> `J2:459` `UNMAPPED_BRIGHTNESS_TOKEN`). |
| **P1** | **`HW-06` / `HW3-C-01` / `W1-JUAN6-DAIHAN`** | `stream-w2-d/v1_f0080.jpg`, `v2_f0064..0068.jpg` | `2274bdebf1a7458a` (`f0080`) | `80R c8-10` box prints `DV-1` (`父母/兄弟`) only; `卷六` worked charts prove `startAge = Cục` (`3, 4, 5`) + `DV-1` across `8/9` charts (+1 age-64 boundary). | Grounds Layer 3 `classicalMajor.js` (`DV-1`) vs `modernMajor.js` (`DV-4`) separation. |
| **P1** | **`HW3-B-03`** | `stream-w2-d/v1_f0078.jpg`, `v2_f0064..0068.jpg` | `c818af515a5c439e` (`f0078`) | `78L c6` prints `〔男命順 / 女命逆〕`, contradicted by all `6` `陰男` worked charts in `卷六` running `長生` counter-clockwise (`陽男陰女順 / 陰男陽女逆`). | Confirms internal `W1` contradiction and validates B3 `陽男陰女順 / 陰男陽女逆` rule. |
| **P2** | **`HQ-01` (`quan_loc:thien_dong` +3 majors)** | `stream-b/naj_w1/v2_f0019.jpg` | `743ff61ab9379522` | Prints `太陰同加權祿吉美天梁同權貴太陰同陷宮胥吏論` + `天機不見` + `太陽更加科權祿` + `武曲財賦`. | Unblocks `quan_loc:thien_dong` (`CSI-D-055` split) and `quan_loc` sibling repairs. |
| **P2** | **`W1-J4-NOBOC-LIEMTRINH`** | `stream-b/naj_w1/v2_f0017.jpg`, `crop_v2_f0017_liemtrinh.jpg` | `4c9736f1c38709e6`<br>`463d7e1d8bc97563` | Prints `天府同多奴多婢` (proving `J2:718` `天同同` is corruption) and `巨門 天机同不一心` (fixing `J2:722`). | Unblocks `no_boc:liem_trinh` (`E-2` corruption resolved) and `no_boc:cu_mon`. |
| **P2** | **`W1-J4-PHUCDUC-TUVI`** | `stream-b/naj_w1/v2_f0024.jpg` | `82a49f16af47a18b` | Prints `天府同享福終身` (proving `J2:790` `天機同` is downstream drift) and `武曲 加羊陀操心得財` (`財` not `力`). | Unblocks `phuc_duc:tu_vi` and `phuc_duc:vu_khuc` successor revisions. |
| **P2** | **`W1-J4-PHUCDUC-VANKHUC`** | `stream-b/naj_w1/v2_f0025.jpg`, `crop_v2_f0025_vankhuc.jpg` | `63a473e8936c6ead`<br>`da48e04738aa590a` | Prints standalone `文曲廟旺享福一世安逸加吉星福壽雙全見羊陀火鈴空劫心身也不寧靜` (omitted in `J2:806-807`) & `女人單居福德必為娼婢`. | Restores `van_khuc:phuc_duc` standalone entry and confirms `that_sat:phuc_duc`. |
| **P2** | **`W1-J4-PHUTHE-THIENMA`** | `stream-b/naj_w1/v2_f0006.jpg` | `470fa0ebc8bfa336` | Prints standalone `天馬坐妻宮必主得妻才加吉星同主貴美夫婦` (resolving `J2:598` fusion with `天魁天鉞`). | Unblocks clean `thien_ma:phu_the` (`W1` `:2`) and `thien_khoi`/`thien_viet:phu_the`. |
| **P2** | **`W1-J4-THIENDI-HUYNHDE`** | `stream-b/naj_w1/v2_f0015.jpg`, `stream-b/naj_w1/v2_f0003.jpg` | `2bb7f6e5b4656bae`<br>`52b479b0a15175a6` | `v2_f0015` confirms `天府 貴人扶持` & `太陰 天机同欠寧靜`; `v2_f0003` confirms `廉貞` ends cleanly at `有尅且不和`. | Unblocks `thien_di:thien_phu`, `thien_di:thai_am`, and `huynh_de:liem_trinh`. |
| **P2** | **`HW-07` (`W1-J5-FEMALE-POLARITY` + Wave-3 `卷之四` closing folio)** | `stream-w2-d/v2_f0031.jpg`, `stream-w2-d/v2_f0032.jpg`, `stream-w3-w1/v2_f0029.jpg` | `c3cbe2a6d6d88ba5`<br>`804a6a3d0641bc92`<br>`52dc6d22ea7a84e8` (`v2_f0029`) | `v2_f0032 R c3-6` prints `若桃花刑殺要敗絕空亡為吉若諸吉廟旺不佳...以官祿遷移七宮為陷` (vs `WS3`/`DJ3` `為兇`/`則佳`/`七殺`); Wave-3 `v2_f0029.jpg` confirms `29L c3-4` `第一看 / 命主吉凶` (vs `WS3:8` `命宫`) and `先看身命` (vs `WS3:7` `看身安命`), and flags `29R c3` woodblock carving typo `魁鈴主父母榮貴` (`魁鉞`). | Confirms `dao_hoa:tai_bach`/`dien_trach` Ming vs Qing split (`OD-INTERP-01/02`), `卷之四` closing folio attribution, and `魁鈴` erratum sign-off. |
| **P2** | **`W1-XINGQIU` (Wave-3 `刑囚夾印` dual loci)** | `stream-w3-w1/v1_f0056.jpg`, `stream-w3-w1/v1_f0072.jpg` | `5b0aaedec76fd9ea` (`v1_f0056`)<br>`9cc7be9f730677b3` (`v1_f0072`) | Wave-3 `v1_f0056.jpg` (`卷之二`) & `v1_f0072.jpg` (`卷之三`) verify both classical `刑囚夾印` plate loci in `NAJ W1` (`子060-0001`). | Provides human paleographic sign-off baseline for Layer-2 formation formation/breaking `刑囚夾印` citations. |

### 5.3 Copy-Pasteable Owner Comment for `NAJ W1` Plate Verification & `D-3` Posture (`OD-W1-PLATES-01`)

```text
OD-W1-PLATES-01: I acknowledge and accept the 26 staged National Archives of Japan (NAJ 子060-0001 W1) woodblock plate readings in docs/engineering/classical-source-research/w1-folios-and-layer23-handoffs-v2/w1-new-folios-and-reconciliation.json at commit <MERGE_COMMIT_SHA>:
1. Priority 2 Juan 4 & Juan 5 repairs: authorize forward-only witness/unit updates for no_boc:liem_trinh (v2_f0017 天府同多奴多婢), no_boc:cu_mon (v2_f0017 天机同不一心), phuc_duc:tu_vi & vu_khuc (v2_f0024 天府同享福終身 / 操心得財), quan_loc:thien_dong & siblings (v2_f0019), thien_di:thien_phu & thai_am (v2_f0015), huynh_de:liem_trinh (v2_f0003), van_khuc:phuc_duc (v2_f0025 standalone entry), thien_ma:phu_the (v2_f0006 standalone entry), and v2_f0032 R female polarity (preserving both Ming W1 為吉/不佳/七宮 and Qing WS3/DJ3 為兇/則佳/七殺 visibly without netting).
2. Priority 1 Juan 3 & Juan 6 mechanics: record v1_f0076 L (庚日武同相為首, 辛巨陽曲昌至臨, 壬梁紫府武宿是, 亥卯未人酉戌房), v1_f0077 R (天空 = hour-based Địa Không), v1_f0078 L vs Juan 6 (陽男陰女順 / 陰男陽女逆 長生), v1_f0080 R + Juan 6 (DV-1 + startAge = Cục), and v1_f0081-0082 (8-star 落閑宮 table). Keep MDC-D3/1#L-10 (5-profile unanimity, NATAL-only) active as the default evaluation rule while Wave-3 plates (stream-w3-w1/v2_f0044.jpg 戌 list, v2_f0029.jpg, v1_f0056/0072.jpg) and T1 physical scans remain pending human sign-off.
This instruction authenticates no physical edition and clears no third-party rights.
```

---

## 6. Post-Comment Engineering Activation Checklist (Coordinator-Owned Shared Files)

Once the Owner posts any of the comments in §4 on GitHub, the adoption PR performs **only** these deterministic steps:

1. **Materialize V2 Scope Extension (`docs/planning/adoption/v2/AUTHORITY_V2.scope-002.json`):**
   - Use exact 6-key schema `b3.domain-authority-v2-scope-extension/1` (`schema`, `lane`, `purpose`, `extendsGenesisSha256`, `ownerInstruction`, `contracts`).
   - Populate `ownerInstruction.decisionId`, `ownerInstruction.url` (exact `#issuecomment-N` or `#pullrequestreview-N` permalink), and `ownerInstruction.verbatim`.
2. **Materialize V2 Adoption Records (`docs/planning/adoption/v2/<ADOPTION_NAME>.adoption.v2.json`):**
   - Copy each adopted `*.adoption.v2.staged.json` (`SUPCTX`, `SUPBR`, `SUPGRP`, `SUPSET`, `D2`, `D4`, `D7`) to `docs/planning/adoption/v2/<ADOPTION_NAME>.adoption.v2.json`.
   - Replace `<OWNER_COMMENT_CREATED_AT>`, `<REVIEWED_COMMIT>`, and `<OWNER_COMMENT_URL>`.
3. **Pin Scope & Record Digests:**
   - Append `{ path: 'docs/planning/adoption/v2/AUTHORITY_V2.scope-002.json', sha256: '<LF_SHA256>' }` to `V2_SCOPE_EXTENSIONS` in `backend/src/knowledge/semantics/domainContracts/authorityV2.js` and `V3_V2_SCOPE_EXTENSIONS` in `backend/src/knowledge/v3Release/v3Inputs.js`.
   - Append the LF SHA-256 of each `*.adoption.v2.json` file to `backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json`.
4. **Update Inertness Assertion Tests:**
   - Update `backend/test/supportingDecisionPackages.test.mjs`, `backend/test/supCtxContractPrep.test.mjs`, `backend/test/supSetPackage.test.mjs`, `backend/test/d2d4d7AdoptionReadiness.test.mjs`, and `backend/test/domainAuthorityV2ScopeExtension.test.mjs` to assert the newly active keys.
5. **Advance Trusted Runtime Base (Follow-Up PR After Merge):**
   - Advance `V3_DOMAIN_AUTHORITY_V2_BASE` in `backend/src/knowledge/v3Release/v3Runtime.js` to the merge commit of the adoption PR.
