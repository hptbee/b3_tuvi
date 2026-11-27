# C01–C05: Tier-1 Pure-J2 Integrity Reconciliation, Split-Regime Verification, Editorial Submission Index & `decisionCatalog16` Audit

> **GOVERNANCE LOCK (FAIL-CLOSED / `INERT` / `WITHHELD`):**
> `status: "INERT"` | `publication: "WITHHELD"` | `registeredInV3Release: false` | `interpretationAllowed: false` | `ownerAuthorized: false` | `releaseAuthorized: false` | `isPermissionToPublish: false` | `claimedReleasedDelta: 0` | `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"` | `expertVerified: false`.
> Canonical machine-verified artifact: [`wave24-tier1-and-decisions.v1.json`](./wave24-tier1-and-decisions.v1.json) (`packageSha256 = 13f276f9f8cd5bc10d5dbb87c4d1f879f36ccb7d61f81c97d4678ce49ce0e47b`).

---

## 1. C01 — Tier-1 Integrity Reconciliation on `28f083d3` (`0` Byte Drift)

- **Live `AUTHORITY_V2` & V3 State:**
  - `V3_DOMAIN_AUTHORITY_BASE`: `57eee2073cd44fc8c19cfb8aad15f92f2804af3f`
  - `V3_DOMAIN_AUTHORITY_V2_BASE`: `048371b397227c5c585fb26be3c106e1a71eddd7` (active supporting keys: `MDC-SUPCTX/1#SUP-EX1`, `MDC-SUPCTX/1#SUP-SOLO`, `MDC-SUPCTX/1#SUP-ZONE`; inactive: `MDC-SUPBR/1#SUP-BR`, `MDC-SUPSET/1#SUP-{JI,SISHA,SHA}`, `MDC-SUPGRP/1#SUP-GRP`, `S4`, `D2`, `D4`, `D7`).
  - `v3-release.v1.json` LF SHA-256 `ffb83a08f4e4ca2b9db0a52c1266c396d0444137a5ce2ac8276f2763b3485421`: `248` total (`237` `RELEASED`, `11` `WITHHELD`); `155/168` Major cells (`14/14` Mệnh), `33/948` Supporting cells (`34` units).
- **Live Byte & Digest Reconciliation (`0` Drift):**
  - [`tier1-pure-j2-editorial-remediated.v2.json`](../supporting-wave15-tier1-remediation/tier1-pure-j2-editorial-remediated.v2.json) (`lfSha256 = 1986da184d32d0c3c17a2215d5dc5e677b60d2aa5a25081dea9e3cc506e35ef8`, `packageSha256 = 17d279b9e90c4e1ea0d51fa66acc2ddf0cee263247fc75144aa99962b5575fb5`): `24` pure-J2 cells (`4` remediated v2 + `20` clean) + `4` `excludedBatchK1` cells (`GATE-RIGHTS-WIKISOURCE-02`, preserving the 5th minor `"bán"` defect on `P2:thien_hu:phu_mau:1`).
  - [`tier1-split-regime-candidates.v1.json`](../supporting-wave15-tier1-remediation/tier1-split-regime-candidates.v1.json) (`lfSha256 = 565e249c7cc253f60732ea13c97435830eba92cd4982ac378bceba6a44732b9f`, `packageSha256 = c132040610b0ef03df380ecd7994d9b00736922a22dd631e89a67192be762339`): `13` atomic split-regime candidates + `33`-unit atomic roster.
  - [`AUTHORITY_V2.scope-003.staged.json`](../../../planning/adoption/pending/MDC-SUP-ALL/AUTHORITY_V2.scope-003.staged.json) (`lfSha256 = ac518d973767f01ee317d10917010ecbdcc72ea32e78d7ccb92f80ee1d34bdfb`) & [`OD-DEL-TIER1-01.delegation.proposed.json`](../../../planning/adoption/pending/AUTONOMOUS-DELEGATION/OD-DEL-TIER1-01.delegation.proposed.json) (`lfSha256 = 714ca04ffd89ec5a94a1ba03a750f06871b0e8b036f3a51ee178ed6fdfd781a5`): exact LF SHA-256 match, both `PROPOSED` / `INERT`.
  - Prior advisory reviews reconciled: Wave 10 Carbon review (`od-sup-tier1-01-carbon-review.v1.json`, `ADOPT_AS_PROPOSED`, `AWAITING_OWNER_DECISION`), Wave 14 PR `#917` closure (`4f283038...`), Wave 15 PR `#927` (`AWAITING_OWNER_DECISION`, `ownerAuthorized: false`), Wave 16 pilot (`6/6 HARD_BLOCK` on live head, `SIMULATED_ACTIVE_DELEGATION_ONLY` dry-run).
  - All `33` atomic units match live `derived-juan2.txt` spans (`b824c61e...`) and recomputed `recordOf()` `contentDigest` / `sourceRevision` / `editorialVersion` byte-for-byte against Wave 15 & Wave 16 `evidence-readiness-contract-and-241-ledger.v1.json` (`0` drift).
- **Why `#990` Observed `0/301` Progressable Today:**
  1. `048371b3` activates only `MDC-SUPCTX/1` `S1–S3`; `SUP-BR`, `SUP-JI`, `SUP-SISHA`, `SUP-SHA`, `SUP-GRP` are inactive AND absent from `V3_DECISION_FOR_BLOCKER` in `v3Inputs.js`.
  2. All `33` atomic units are staged outside `v3-release.v1.json` and carry `editorialReviewStatus: "NOT_REVIEWED_AUTOMATED_PRECHECK_ONLY"`.
  3. The `3` `S1–S3`-only split-regime sub-units (`P2:da_la:phuc_duc:1`, `P2:van_khuc:no_boc:3`, `P2:da_la:tai_bach:3`) belong to multi-regime cells whose sibling sub-units require `MDC-SUPBR/1` / `MDC-SUPSET/1` under `cellCoherenceGateDecisions` and the anti-partial-coverage guard.
  4. The remaining `277` cells hit additional domain clusters (`94`), temporal `D7` (`38`), NAJ plate (`37`), Wikisource rights (`84`), Wanli `1607` school isolation (`43`), or heading-only primary text capture (`34`).

---

## 2. C02 — Split-Regime Independent Verification (`13` Split + `20` Single = `33` Units, `174` Controls)

Every control (`85` split-regime + `89` single-regime = `174` total) passed independent deterministic `evalPredicateAst` AND `evaluateSupportingPendingUnit` cross-verification against real `castLocalChart` charts:
- **Live `048371b3` (`cellCoherenceGateDecisions`):** `174/174` `UNRESOLVED`, `0` `MATCH`.
- **Simulated `scope-003` (`kleeneOrder: false` & `kleeneOrder: true`):** `174/174` parity across all positive, negative, boundary/semantic-unresolved, and excluded witnesses.

### Sibling Coherence & Mixed-Contract Matrix (`4` Bundled Cells → `13` Split Units)

| Cell (`Bundled ID`) | Split Units | `S1–S3`-Only Sub-Units | Mixed Contracts in Cell (`cellCoherenceGateDecisions`) | Controls (`Pass`) |
| --- | :---: | --- | --- | :---: |
| `da_la:phuc_duc` (`P2:da_la:phuc_duc:1`) | `4` (`:1..:4`) | `P2:da_la:phuc_duc:1` (`SUP-SOLO`) | `MDC-SUPBR/1#SUP-BR`, `MDC-SUPCTX/1#SUP-{SOLO,ZONE}`, `MDC-SUPSET/1#SUP-JI` | `28/28` |
| `kinh_duong:thien_di` (`P2:kinh_duong:thien_di:1`) | `3` (`:1..:3`) | `—` (`:2` mixes `SUPBR+SUPCTX+SUPSET`) | `MDC-SUPBR/1#SUP-BR`, `MDC-SUPCTX/1#SUP-ZONE`, `MDC-SUPSET/1#SUP-JI` | `18/18` |
| `van_khuc:no_boc` (`P2:van_khuc:no_boc:1`) | `3` (`:1..:3`) | `P2:van_khuc:no_boc:3` (`SUP-ZONE`) | `MDC-SUPBR/1#SUP-BR`, `MDC-SUPCTX/1#SUP-{EX1,ZONE}` | `21/21` |
| `da_la:tai_bach` (`P2:da_la:tai_bach:1`) | `3` (`:1..:3`) | `P2:da_la:tai_bach:3` (`SUP-ZONE`) | `MDC-SUPBR/1#SUP-BR`, `MDC-SUPCTX/1#SUP-{EX1,ZONE}` | `18/18` |

- **Anti-Partial-Coverage Guard:** Verified across all `4` split cells under both `LIVE_S1_S3_PARTIAL_SIBLING_APPROVAL` and `POST_SCOPE003_PARTIAL_EDITORIAL_APPROVAL`: approving `1 <= k < N` sibling regimes returns `fullCellCoverageAllowed: false`, `partialCellClaimRejected: true`, `cellReleaseDelta: 0`.

---

## 3. C03 — Editorial Submission Index (`33` Atomic Units, `0` Approved / `0` Published)

**Prerequisites before Anti 1 may invoke `gemini-4-carbon-high` (`b3-release-policy/3`, profile `carbon-high-editorial`, delegation `OD-REV-DEFAULT-AGY-01`):**
1. Authentic Owner approval of `OD-SUP-TIER1-01` adopting [`AUTHORITY_V2.scope-003.staged.json`](../../../planning/adoption/pending/MDC-SUP-ALL/AUTHORITY_V2.scope-003.staged.json) (`ac518d973767f01ee317d10917010ecbdcc72ea32e78d7ccb92f80ee1d34bdfb`).
2. Reviewed Adoption PR 1 (`docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json` + `{SUPBR,SUPSET,SUPGRP}.adoption.v2.json` + `adoptionPins.v2.json`) and PR 2 advancing `V3_DOMAIN_AUTHORITY_V2_BASE`.
3. `V3_DECISION_FOR_BLOCKER` mapping & `WITHHELD` cohort registration in `v3Inputs.js` (`0` automatic releases).

| # | `unitId` | Regime | J2 Line | `contentDigest` | `sourceRevision` (12) | `editorialVersion` (12) | `requiredDecisions` |
| ---: | --- | --- | :---: | --- | --- | --- | --- |
| 1 | `P2:da_la:menh:1` | Single | `L472` | `263941047efef058052ff89c658146bdddf8658afbff17be67ab47b1ccf9eca6` | `6717a176fbdd` | `694fc381e1da` | `SUP-BR` |
| 2 | `P2:kinh_duong:dien_trach:1` | Single | `L784` | `3a0ced29959fbbd3dd76538ec7dcc0567b3bfd6c9f485b3b0c8fa91fa656f707` | `40f9c2d5a23b` | `ca41a59336c5` | `SUP-BR`, `SUP-ZONE` |
| 3 | `P2:kinh_duong:no_boc:1` | Single | `L732` | `08c25b43335c4975473cd5ce182927a73ec6020aa877552cfb6fe7e8b4dbc01f` | `f9bc57edf415` | `c180ba77a786` | `SUP-BR` |
| 4 | `P2:kinh_duong:quan_loc:1` | Single | `L760` | `320e0a6a009b9d9402b0c525572ec8890e807191e48d08c040544800ef426e59` | `93a09d0bb53c` | `a04efa39db36` | `SUP-BR` |
| 5 | `P2:kinh_duong:tai_bach:1` | Single | `L657` | `c26132671b96a98c7608dd5e3612b8801d7b2a5bf775051ec4c36fb4ee36485a` | `f891d1b91edd` | `d5ea75654eda` | `SUP-BR` |
| 6 | `P2:van_khuc:phu_mau:1` | Single | `L837` | `8136f19879d40d0b1944ae47f15059ccf557f7a9bc26a309e11b050db74dec8d` | `e064adb9997f` | `c9ea95c025d6` | `SUP-BR`, `SUP-EX1`, `SUP-SOLO`, `SUP-ZONE` |
| 7 | `P2:da_la:dien_trach:1` | Single | `L785` | `364028cde34c210a4a7073aca25e5352588e921554cf8f936a377c635eca44c9` | `4ed74bd65938` | `eec789f819ac` | `SUP-ZONE`, `SUP-JI` |
| 8 | `P2:hoa_tinh:dien_trach:1` | Single | `L786` | `4e5e7267b374de1550d2ad7d8f3138646789f22b1441aec39b8a74ee3a889d6d` | `c15ddecdae16` | `cb86804a09c6` | `SUP-SOLO`, `SUP-ZONE`, `SUP-JI` |
| 9 | `P2:hoa_tinh:phu_mau:1` | Single | `L843` | `734d3f601405d5cc0fd020308f7ed58076f389eca48207fad62f837160fc4e58` | `fadeff4585a4` | `992a9cee9111` | `SUP-SOLO`, `SUP-ZONE`, `SUP-JI` |
| 10 | `P2:hoa_tinh:thien_di:1` | Single | `L709` | `0cbf0a7094ba47a8cfb61a8f60a248669b6dfd487bdb1c644930d881d550f482` | `9bb0c4fb867f` | `f90b24e47fe2` | `SUP-SOLO`, `SUP-ZONE`, `SUP-JI` |
| 11 | `P2:kinh_duong:tat_ach:1` | Single | `L684` | `1e079d94e1cda0db7ad29490cd30c2df216b6f55250645f5008b7586ad92eaa7` | `532b2a3ae72e` | `255d26c15c34` | `SUP-ZONE`, `SUP-JI` |
| 12 | `P2:linh_tinh:phuc_duc:1` | Single | `L814` | `2eb8cfe334aa32d3d919f3066aaabcb43f782a079f10fa6433ba9d8ede4e75d7` | `5a5525ba589e` | `928c66de9106` | `SUP-ZONE`, `SUP-JI` |
| 13 | `P2:loc_ton:quan_loc:1` | Single | `L759` | `708476d471b7513a99f900b10e18e545471f1746a1bb1cbef33c0f730b3e6499` | `18eb6bd926f8` | `092cf1684858` | `SUP-ZONE`, `SUP-JI` |
| 14 | `P2:loc_ton:tat_ach:1` | Single | `L682` | `2bfcff491b3dc9e66bd15e73a5d757fea5cd254914338cb490385d41bac6dcdb` | `a327ec8b7df6` | `8b507a614da0` | `SUP-ZONE`, `SUP-JI` |
| 15 | `P2:da_la:no_boc:1` | Single | `L733` | `4ef4dbdec9796c3901ef81d5334072f104b9ce94fab452c4f5787910fc7c5126` | `d72b00bdc1d0` | `bc0009830266` | `SUP-BR`, `SUP-ZONE`, `SUP-JI` |
| 16 | `P2:da_la:thien_di:1` | Single | `L708` | `deb99988dc29f88db3b34947441daf8db647ca2a7fcaef2c4ee7e3ad4fd02c4a` | `a60ec3095263` | `43e6878b732b` | `SUP-BR`, `SUP-EX1`, `SUP-ZONE`, `SUP-JI` |
| 17 | `P2:loc_ton:tu_tuc:1` | Single | `L627` | `0757f7c7c1bcffbc335b2e65144578a664f931670624877ac9b4902e1a416435` | `e6f7204c5eeb` | `3f0f26133352` | `SUP-ZONE`, `SUP-JI` |
| 18 | `P2:van_xuong:dien_trach:1` | Single | `L780` | `463e09f3ddade16161b9f7477c3a0fd30254a1113390056717fd46d69fca7c37` | `c333865914d0` | `a188a9ada759` | `SUP-EX1`, `SUP-ZONE`, `SUP-JI` |
| 19 | `P2:van_khuc:huynh_de:1` | Single | `L568` | `2b87206bb969befa46d9a61b9e86afd39a714c4f15537ea1c3a5cf3cb433d21a` | `77dd7d55d670` | `912eacb8a07a` | `SUP-EX1`, `SUP-ZONE`, `SUP-GRP` |
| 20 | `P2:van_xuong:huynh_de:1` | Single | `L568` | `0401880034b58dbcd18cc5815efe14aa5d0f756cd16d98e36e2e4a2681db3968` | `cadbf90f60fb` | `0034a9126bd4` | `SUP-EX1`, `SUP-ZONE`, `SUP-GRP` |
| 21 | `P2:da_la:phuc_duc:1` | Split (`doc_thu`) | `L812` | `e33ff43db1bb4998f75dfc0965d65a52a6fcbe2f635ccca8449716571ba83253` | `38647a60d5e8` | `61d44d1c23c0` | `SUP-SOLO` (coh: `SUP-BR,SOLO,ZONE,JI`) |
| 22 | `P2:da_la:phuc_duc:2` | Split (`miao`) | `L812` | `29257cc415775a2bd2eba34866036f9cf00b8d439d9a54512f7c06ab3f3a306e` | `821c31b85100` | `9cab1c4984b4` | `SUP-BR` (coh: `SUP-BR,SOLO,ZONE,JI`) |
| 23 | `P2:da_la:phuc_duc:3` | Split (`xian`) | `L812` | `ba808b6895c33ef4e21697965b50afe832247b607fce788e0710b9ba53f7c23e` | `1985358a7b69` | `006b3b2c61d0` | `SUP-BR` (coh: `SUP-BR,SOLO,ZONE,JI`) |
| 24 | `P2:da_la:phuc_duc:4` | Split (`gia_cat`) | `L812` | `34c20e8713cf1a2bf6f7761667d1860d186d0bf546797453bec39309f2a76d1d` | `ec18952841f7` | `9352dad215d8` | `SUP-ZONE`, `SUP-JI` (coh: `SUP-BR,SOLO,ZONE,JI`) |
| 25 | `P2:kinh_duong:thien_di:1` | Split (`miao`) | `L707` | `ed045aa89c47685d9ba34fc42cabc7f2e305bfdbcafd76a634abe3ec2a0d0949` | `b089af92aa5d` | `3f11867792f7` | `SUP-BR` (coh: `SUP-BR,ZONE,JI`) |
| 26 | `P2:kinh_duong:thien_di:2` | Split (`miao_gia_cat`) | `L707` | `9a888b2f3823dbd9d4cc8ef4ae2f197c0ada95340e1afda1bf3f225b5e2396aa` | `b64268b30b46` | `5a5c4773fdbe` | `SUP-BR`, `SUP-ZONE`, `SUP-JI` |
| 27 | `P2:kinh_duong:thien_di:3` | Split (`xian`) | `L707` | `7c76637acae30c58c8334d8407134e716640ba2843e11418c05dce375b6a5dec` | `c3d1f7f887c8` | `3457c8926bf5` | `SUP-BR` (coh: `SUP-BR,ZONE,JI`) |
| 28 | `P2:van_khuc:no_boc:1` | Split (`miao_clean`) | `L728` | `b75861ef5aa2b5575cf46dc2d124b286a54c674959062b34d9e83c7cab02449b` | `157b23e9b2ea` | `acf771ec129a` | `SUP-BR`, `SUP-EX1`, `SUP-ZONE` |
| 29 | `P2:van_khuc:no_boc:2` | Split (`xian`) | `L728` | `04048cc0bc2029f61b48ec4d01c3e0e0855bce3402fe873e9e4c85547a17b0db` | `9eac40e8523d` | `e4db78fd352a` | `SUP-BR` (coh: `SUP-BR,EX1,ZONE`) |
| 30 | `P2:van_khuc:no_boc:3` | Split (`gia_luc_sat`) | `L728` | `a7879284b9c0daba8ca91d81f71fd9c34af4e3fac0a64179db5856ac3633ae68` | `7f3c1313fecc` | `57c8ac1e321a` | `SUP-ZONE` (coh: `SUP-BR,EX1,ZONE`) |
| 31 | `P2:da_la:tai_bach:1` | Split (`miao_clean`) | `L658` | `522bffd4c26bd4373d44022f6a0dbfb100abfaf0a4a9f109c7985fb05d99ab2e` | `a75b3fe2e552` | `b4d3e1547376` | `SUP-BR`, `SUP-EX1`, `SUP-ZONE` |
| 32 | `P2:da_la:tai_bach:2` | Split (`xian`) | `L658` | `61d0f1d21c8240133bd62405c3d9bb7020d97647e8cc8741780a8a27be3a5fe3` | `c284e331a914` | `da390a4613cd` | `SUP-BR` (coh: `SUP-BR,EX1,ZONE`) |
| 33 | `P2:da_la:tai_bach:3` | Split (`gia_kong_jie`) | `L658` | `26f92853f9fd896bcddb3dfeea672487f710e42458a17c299524ac59021d6c8f` | `4813f0729c5d` | `2c031cc13ef4` | `SUP-ZONE` (coh: `SUP-BR,EX1,ZONE`) |

---

## 4. C04–C05 — Set-Based Audit of `decisionCatalog16` (`268` Naive vs Set-Based Reality) & Minimal Owner Sequence

| # | `decisionId` | Actual Repo Status | Naive W23 | Standalone Excl. | `openGates` in `334` | Set-Based Overlap & Residual Blockers |
| ---: | --- | --- | ---: | ---: | ---: | --- |
| 1 | `OD-SUP-TIER1-01` | Pending (`INERT`) | `24` | `24` | `152` | Co-referential with `#2` and `#3` (`3` rows = `1` Owner action for `24` pure-J2 cells; `128` other cells in `334` also have WS/NAJ/D7/extended gates). |
| 2 | `Scope-003` | Pending (`INERT`) | `24` | `0` | `152` | Same `24` cells as `#1` (counting `#1+#2+#3` triple-counts `24 -> 72`). |
| 3 | `SUPBR/SUPSET/SUPGRP` | Pending (`INERT`) | `24` | `0` | `152` | Same `24` cells as `#1`. |
| 4 | `GATE-RIGHTS-IZTRO-01` | Unresolved Legal Gate | `0` | `0` | `0` | Legal clearance of J2 corpus (`~222` precedent allows `WITHHELD` registration with `rights: "UNRESOLVED"`). |
| 5 | `GATE-RIGHTS-WIKISOURCE-02` | Unresolved Legal Gate | `4` | `0` | `84` | `0` standalone; unlocks `4` Batch K1 cells (`57 -> 61`) **only after** `scope-003` + `J1` verifier + `"bán"` fix. Overlaps `13` `scope-003`, `15` `D7`, `43` Wanli. |
| 6 | `GATE-PLATE-NAJ-03` | Unresolved Human Gate | `2` | `0` | `37` | `0` standalone; `0/22` loci `expertVerified`; unlocks `2` `HW-02/06` cells **only after** `scope-003` + human sign-off. |
| 7 | `Q1-COSTAR-MAJOR-TAIL` | Pending (`INERT`) | `12` | `0` | `12` | **Strict subset (`12/12`) of `#8` `OD-COSTAR-PAIRING-01` (`46`)** AND `12/12` require `scope-003`. |
| 8 | `OD-COSTAR-PAIRING-01` | Pending (`INERT`) | `46` | `0` | `46` | `46/46` require `scope-003`; includes `12` Q1, `13` `SUPBR-EXT`, `22` `VERB-HAO`, `13` `P3-COSTARS`, `5` `J3`, `2` geometric, `1` `S4`, `1` `D3`. |
| 9 | `OD-SUPBR-EXT-01` | Pending (`INERT`) | `26` | `0` | `32` | `24/26` cluster cells require `scope-003`; competing `WQC/WS3` vs `W1V` vs Wave 17 tables. |
| 10 | `SUPCTX-S4` | Pending (`INERT`) | `3` | `0` | `4` | All `4` cells (`linh_tinh:huynh_de`, `loc_ton:huynh_de`, `loc_ton:phu_the`, `van_khuc:phu_the`) lie inside the `94`-cell clusters + require `scope-003` (`MDC-SUPCTX-S4/1` Option A). |
| 11 | `OD-P2-HAO-01` | Pending (`INERT`) | `8` | `0` | `21` | `8` cluster cells (`5` need `scope-003`, `5` `P3-COSTARS`, `2` `THAN-01`); `21` other cells in `334` carry `GATE-P2-HAO-IDENTITY-05`. |
| 12 | `OD-SPEC-AUX-VAR-01` | Pending (`INERT`) | `14` | `0` | `14` | `7/14` need `scope-003`, `8` `EDITION-VARIANT-04`, `5` `VERB-HAO`, `2` `S4`. |
| 13 | `MDC-D7/1` | Pending (`INERT`) | `38` | `0` | `38` | `14` overlap `scope-003`, `15` `WS-02`, `7` `NAJ-03`; staged `D7-LN1` covers `LUU_THAI_TUE` only (`DAI_VAN`/`TIEU_VAN`/`LUU_NIEN` remain unresolved). |
| 14 | `OD-SRC-TB-01` | **COMMITTED (2026-11-14)** | `0` | `0` | `0` | [`OD-SRC-TB-01.decision.md`](../../../planning/adoption/OD-SRC-TB-01.decision.md): keeps `171` Tân Biên cells barred; `5` W21 backups touch already-released cells (`0` net new cells). |
| 15 | `OD-SUP-KV-01` | **COMMITTED (2026-11-13)** | `0` | `0` | `0` | [`OD-SUP-KV-01.decision.md`](../../../planning/adoption/OD-SUP-KV-01.decision.md): keeps `12` Pt-2 + `1` Pt-4 = `13` cells barred. |
| 16 | `Wanli-1607-School-Reconciliation` | Pending (`INERT`) | `43` | `0` | `43` | `43/43` ALSO carry `GATE-RIGHTS-WIKISOURCE-02` and `GATE-HIST-AUTH-04`; `0` V3 release without isolated profile + rights + auth. |

- **Note on `OD-DEL-TIER1-01`:** Present in [`owner-decision-queue.v1.json`](../../../planning/adoption/pending/owner-decision-queue.v1.json) (`Queue 1`), absent from `decisionCatalog16`. Because `LIVE_PRODUCTION_EXECUTION_TEMPORARILY_UNAVAILABLE` holds on `28f083d3`, **`OD-SUP-TIER1-01` (`scope-003`) can proceed via manual reviewed PRs without requiring `OD-DEL-TIER1-01`**.
- **Minimal Genuine Owner Decision Sequence (Explicitly: `33 -> 334` is NOT assured):**
  1. **Step 1 (P0 Highest ROI):** `OD-SUP-TIER1-01` adopting [`AUTHORITY_V2.scope-003.staged.json`](../../../planning/adoption/pending/MDC-SUP-ALL/AUTHORITY_V2.scope-003.staged.json) (`ac518d97...`) → PR 1 adoption + PR 2 `V3_DOMAIN_AUTHORITY_V2_BASE` move + `V3_DECISION_FOR_BLOCKER` / `WITHHELD` registration → `33` fresh digest-bound `gemini-4-carbon-high` editorial reviews (`b3-release-policy/3`, `OD-REV-DEFAULT-AGY-01`). Conditional yield: **`33 -> 57`** (`+24` cells / `+33` atomic units). Rollback: revert base pin to `048371b3...` & `v3-release.v1.json` to `ffb83a08...`. `277` cells stay blocked.
  2. **Step 2 (P0 Parallel Major Unit):** `M3:menh:that_sat:19` isolated seam opt-in ([`wave16-that-sat-19-isolated-handoff.v1.json`](../chinhtinh-wave16-isolated-loader/wave16-that-sat-19-isolated-handoff.v1.json)) + Round-2 `gemini-4-carbon-high` review (`2fff637e...`). Conditional yield: `+0` distinct cells, `+1` Mệnh unit (`203 -> 204` Major / `237 -> 238` V3).
  3. **Step 3 (Deferred / Unbundled Triage):** `OD-DOM-CLUSTERS-94-01`, `GATE-RIGHTS-WIKISOURCE-02`, `GATE-PLATE-NAJ-03`, `MDC-SUPCTX-S4/1`, `MDC-D7/1`, `Wanli-1607`, and `OD-CT13-01..06` remain gated on independent rights, paleographic, historical-auth, and primary-capture prerequisites.
