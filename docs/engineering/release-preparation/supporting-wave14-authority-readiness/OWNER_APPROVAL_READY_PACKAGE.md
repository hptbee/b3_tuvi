# Owner Approval-Ready Decision Package — `OD-SUP-TIER1-01` (`AUTHORITY_V2.scope-003` & Standalone Options on `289fc22d`)

> **GOVERNANCE STOP BOUNDARY (`AWAITING_OWNER_DECISION`, `ownerAuthorized: false`):**
> This package refreshes and re-verifies the Wave 13 Carbon-led comprehensive review (`PR #909`, `c03c1496cc79d061e96beafe6b8e56a715a51f47`) against current `origin/main` **`289fc22daa91216d1d4fe85d7d51682536742451`** (post-PRs `#909`–`#914`).
> - **Zero Owner authorization currently exists** in `docs/planning/adoption/` or `docs/planning/adoption/v2/` for `OD-SUP-TIER1-01`, `AUTHORITY_V2.scope-003.json`, `MDC-SUPBR/1`, `MDC-SUPSET/1`, or `MDC-SUPGRP/1`.
> - **Zero contracts are activated**, **zero pins are appended**, `V3_DOMAIN_AUTHORITY_V2_BASE` stays **`048371b397227c5c585fb26be3c106e1a71eddd7`**, **zero sources are authenticated** (`sourceAuthentication: "UNRESOLVED"`), **zero copyright/edition rights are cleared** (`rights: "UNRESOLVED"`), and **zero V3 interpretation units are registered or released** (`v3-release.v1.json` stays at `237/248` `RELEASED`, `34` supporting units across `33/948` cells).
> - **Execution MUST STOP HERE** until the Owner (`hptbee`) posts an explicit GitHub issue/PR comment or review permalink (`#issuecomment-N` or `#pullrequestreview-N`) authorizing one of the options below.

---

## 1. Re-Verified Artifact Digests, Code Pins & Git Ancestry (`289fc22daa91216d1d4fe85d7d51682536742451`)

Machine-checked deterministically by [`build-and-verify.mjs`](./build-and-verify.mjs) into [`wave14-owner-decision-readiness.v1.json`](./wave14-owner-decision-readiness.v1.json) (building on [`od-sup-tier1-01-carbon-review.v1.json`](../supporting-wave10-tier1-readiness/od-sup-tier1-01-carbon-review.v1.json) `packageSha256: 0bfc84a5bbf96b2c40d50a9e976a123e5b46b4482062300fc2841b5815019a69`, verified byte-identical across `c03c1496..289fc22d`).

### 1.1 Active `AUTHORITY_V2` Lane & Baseline Pins

| Artifact / Runtime Pin | Path / Constant | Verified LF SHA-256 / Value | Live State on `289fc22d` |
| --- | --- | --- | --- |
| `V3_DOMAIN_AUTHORITY_BASE` | [`v3Runtime.js`](../../../../backend/src/knowledge/v3Release/v3Runtime.js) | `57eee2073cd44fc8c19cfb8aad15f92f2804af3f` | Active V1 (`M3-D8A`, `M3-D8` S1–S2) |
| `V3_DOMAIN_AUTHORITY_V2_BASE` | [`v3Runtime.js`](../../../../backend/src/knowledge/v3Release/v3Runtime.js) | `048371b397227c5c585fb26be3c106e1a71eddd7` | Active V2 (`#854` merge; `SUP-EX1`, `SUP-ZONE`, `SUP-SOLO` only) |
| `AUTHORITY_V2.genesis.json` | [`AUTHORITY_V2.genesis.json`](../../../planning/adoption/v2/AUTHORITY_V2.genesis.json) | `a5509d0bb6e794a1ee69f8691966c04a4036936c543c29a3e5c79bbe72427b2e` | Immutable genesis (`#530` intro `c0597bb5...`, merge `8bb26890...`) |
| `AUTHORITY_V2.scope-001.json` | [`AUTHORITY_V2.scope-001.json`](../../../planning/adoption/v2/AUTHORITY_V2.scope-001.json) | `e3ad08e9b49a68fe6432a1108be774237202e77474f4f1ab28cc12c8c3589089` | Active one-off (`MDC-P2BR/1`, `OD-D1D6-P2-02`) |
| `AUTHORITY_V2.scope-002.json` | [`AUTHORITY_V2.scope-002.json`](../../../planning/adoption/v2/AUTHORITY_V2.scope-002.json) | `b30a45d8aa21f92d4575b2107a815b4e66395e8ceb57e5bbd05a1432b6c66295` | Active one-off (`MDC-SUPCTX/1` S1–S3, `OD-SUPCTX-W7-01`; `S4` deferred) |
| `adoptionPins.v2.json` | [`adoptionPins.v2.json`](../../../../backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json) | `b39bfad9a64bee931dab6ff280718a01d4b6177d93acdf59fa4fba06d07f4593` | 5 append-only V2 record pins (`0` Tier-1 pins) |
| `v3-release.v1.json` | [`v3-release.v1.json`](../../../../backend/src/knowledge/v3Release/v3-release.v1.json) | `ffb83a08f4e4ca2b9db0a52c1266c396d0444137a5ce2ac8276f2763b3485421` | `248` registered (`237` `RELEASED`, `11` `WITHHELD`; `33/948` supporting cells) |

### 1.2 Staged Tier-1 Contracts, Specs, Templates & Verified `reviewedCommit` Ancestry

| Contract (`Spec`) | Artifact | Path | Verified LF SHA-256 | Earliest Valid `reviewedCommit` on `main` |
| --- | --- | --- | --- | --- |
| **Bundle `scope-003`** (6-key canonical) | Staged scope extension | [`AUTHORITY_V2.scope-003.staged.json`](../../../planning/adoption/pending/MDC-SUP-ALL/AUTHORITY_V2.scope-003.staged.json) | `ac518d973767f01ee317d10917010ecbdcc72ea32e78d7ccb92f80ee1d34bdfb` | Fails closed (`null`) until `ownerInstruction` filled |
| **`MDC-SUPBR/1`** (`SUP-BR-DFR/1`, `S1`) | Contract `.md` | [`SUPPORTING_DECISION_CONTRACT_SUPBR.md`](../../../planning/adoption/pending/MDC-SUPBR/SUPPORTING_DECISION_CONTRACT_SUPBR.md) | `0be2dd5c07ad7d6a955a9ec998ba9b352a1b6b9e3009b101a239da69516a07f0` | **`e0eb34cb597f4ebbaefdf042d1522f90fb807e3e`** (`PR #682`; ancestor of `048371b3` & `289fc22d`) |
| **`MDC-SUPBR/1`** | Draft spec `.json` | [`supporting-brightness-decisions.v1.draft.json`](../../../planning/adoption/pending/MDC-SUPBR/supporting-brightness-decisions.v1.draft.json) | `c8d3fd820cf536276fa2f5bceaa10c8776d3ec28c403fef1b4cdc46ce0d9bff4` | Matches pinned digest at `e0eb34cb...` |
| **`MDC-SUPBR/1`** | Bound `J2` profile (`supbr-j2-wave3`) | [`supbr-j2-wave3.v1.json`](../../../../backend/src/data/brightness-profiles/supporting/supbr-j2-wave3.v1.json) | File: `d616583e093f71d1f4ed268725ecd3c4e87811e75763e6e5f05c0c88bb4f0afb`<br>`contentSha256`: `a9926378d7366e2b2a33ed233d07dda8c382696768e9bb6286a13d0c2e7bc4ff` | Matches `SUPBR_PROFILE_PIN` in `contracts.js` |
| **`MDC-SUPBR/1`** | Staged v2 record & standalone 6-key scope | [`SUPBR.adoption.v2.staged.json`](../../../planning/adoption/pending/MDC-SUPBR/SUPBR.adoption.v2.staged.json)<br>[`AUTHORITY_V2.scope-supbr.staged.json`](../../../planning/adoption/pending/MDC-SUPBR/AUTHORITY_V2.scope-supbr.staged.json) | `62b5358e603d099bdc51341598e4b8cfb2d2cf62a94ace38fca8eb662cc1a8cd`<br>`386034d602baa40815856b087407cbea43064b1e42bd33fb39e992dab9115b37` | Fails closed (`ADOPTION_MALFORMED` / `null`) while unfilled |
| **`MDC-SUPSET/1`** (`SUP-SET-DFR/1`, `S1–S3`) | Contract `.md` | [`SUPPORTING_DECISION_CONTRACT_SUPSET.md`](../../../planning/adoption/pending/MDC-SUPSET/SUPPORTING_DECISION_CONTRACT_SUPSET.md) | `b00a1cc0b39324ec0189b1151cccc8d8e6f4e97c632b486ed376a35ff97906f3` | **`bc96447fabbbab7297505d3940e84c3a4d9cad56`** (`PR #728`; ancestor of `048371b3` & `289fc22d`; `#713`/`#727` lack `.draft.json` and fail `REVIEWED_CONTENT_CHANGED`) |
| **`MDC-SUPSET/1`** | Draft spec `.json` | [`supporting-set-decisions.v1.draft.json`](../../../planning/adoption/pending/MDC-SUPSET/supporting-set-decisions.v1.draft.json) | `cb841478a20bcc9bdc107771595a8bd729c2464cf1dab835a5d248f65d044464` | Matches pinned digest at `bc96447f...` |
| **`MDC-SUPSET/1`** | Staged v2 record & standalone 6-key scope | [`SUPSET.adoption.v2.staged.json`](../../../planning/adoption/pending/MDC-SUPSET/SUPSET.adoption.v2.staged.json)<br>[`AUTHORITY_V2.scope-supset-extension.staged.json`](../../../planning/adoption/pending/MDC-SUPSET/AUTHORITY_V2.scope-supset-extension.staged.json) | `56e6a0078d5f94f12409cb9db0ff75e1fd9306f1d89d1458cdac806d505bdebf`<br>`846ab0526e3c473852363cf399d004d5dbcc6926951e829277871d11ff92137f` | **Warning:** Never use legacy 9-key `AUTHORITY_V2.scope-supset.staged.json` (`c020f7e7...`), which `parseV2ScopeExtension` rejects |
| **`MDC-SUPGRP/1`** (`SUP-GRP-DFR/1`, `S1`) | Contract `.md` | [`SUPPORTING_DECISION_CONTRACT_SUPGRP.md`](../../../planning/adoption/pending/MDC-SUPGRP/SUPPORTING_DECISION_CONTRACT_SUPGRP.md) | `1f764c7e6edcb799bbb65cceb0e16d6da35c246c1a9e473f8f80ef053f5e083d` | **`bc96447fabbbab7297505d3940e84c3a4d9cad56`** (`PR #728`; ancestor of `048371b3` & `289fc22d`; `#699` lacks `.draft.json` and fails `REVIEWED_CONTENT_CHANGED`) |
| **`MDC-SUPGRP/1`** | Draft spec `.json` | [`supporting-group-decisions.v1.draft.json`](../../../planning/adoption/pending/MDC-SUPGRP/supporting-group-decisions.v1.draft.json) | `1561d92a1bac7b93b5d7e5297f76fb0ee6110d09b1418f82bab84b48caeeab86` | Matches pinned digest at `bc96447f...` |
| **`MDC-SUPGRP/1`** | Staged v2 record & standalone 6-key scope | [`SUPGRP.adoption.v2.staged.json`](../../../planning/adoption/pending/MDC-SUPGRP/SUPGRP.adoption.v2.staged.json)<br>[`AUTHORITY_V2.scope-supgrp-extension.staged.json`](../../../planning/adoption/pending/MDC-SUPGRP/AUTHORITY_V2.scope-supgrp-extension.staged.json) | `0af7b70a30d7b50ca8f0abe2c4ee86291ee78b83c25c17e6092e7c5024b8aeee`<br>`abceea855ef7eb275bf894b0d622aa9d5ce3b07d9931f5d4c5eb2603551ba244` | **Warning:** Never use legacy 9-key `AUTHORITY_V2.scope-supgrp.staged.json` (`7e8ae21f...`), which `parseV2ScopeExtension` rejects |

### 1.3 Non-Activated / Deferred Contract Guards (`INERT`)

- **`MDC-SUPCTX/1#SUP-XIANGSHENG` (`S4`):** `false` on live `048371b3` and `false` under `AUTHORITY_V2.scope-003` (deadlock options documented in [`MDC-SUPCTX-S4/DECISION_MEMO.md`](../../../planning/adoption/pending/MDC-SUPCTX-S4/DECISION_MEMO.md)).
- **`MDC-D2/1`, `MDC-D4/1`, `MDC-D7/1`:** `false` on live `048371b3` and `false` under `AUTHORITY_V2.scope-003`.
- **Stage 4 W1 Paleographic Plate Cells (`HW-02` `P2:van_khuc:phuc_duc:1`, `HW-06` `P2:thien_ma:phu_the:1,:2`):** Excluded from all 28 clean Tier-1 candidates; gated on human paleographic sign-off (`GATE-PLATE-NAJ-03`, [`tier1d-plate-gated-hw02-hw06.v1.json`](../supporting-wave11-readiness/tier1d-plate-gated-hw02-hw06.v1.json)).

---

## 2. Copy-Pasteable Owner Decision Wording (Refreshed to `289fc22daa91216d1d4fe85d7d51682536742451`)

> **Important:** Remove the top `DRAFT — NOT YET AUTHORIZED BY OWNER` line **only** when the Owner (`hptbee`) actually posts the comment on a GitHub Issue or PR so it generates a permanent `#issuecomment-N` or `#pullrequestreview-N` URL required by `authorityV2.js:85` (`OWNER_INSTRUCTION_URL`).

### Option 1 (Recommended — Combined `AUTHORITY_V2.scope-003` Bundle: `MDC-SUPBR/1 + MDC-SUPSET/1 + MDC-SUPGRP/1`)

Unlocks evaluation semantics for all `28` clean Tier-1 candidates (`33 -> 57/948` pure-`J2` cells eligible for governed `WITHHELD` registration + editorial review immediately after base activation; `+4` `WS-CONTRIB` `Batch K1` Khốc–Hư cells `57 -> 61/948` remaining gated at V3 registration on `GATE-RIGHTS-WIKISOURCE-02`; `0` automatic V3 releases).

```text
DRAFT — NOT YET AUTHORIZED BY OWNER

OD-SUP-TIER1-01: As a one-off authority-model change to the AUTHORITY_V2 lane set up under OD-AUTH-HIST-1, limited strictly to contracts MDC-SUPBR/1, MDC-SUPSET/1, and MDC-SUPGRP/1 (generic reusable scope extensions remain PROPOSED and are not adopted as settled policy), I authorize the scope extension docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json adding MDC-SUPBR/1 (decision SUP-BR), MDC-SUPSET/1 (decisions SUP-JI, SUP-SISHA, SUP-SHA), and MDC-SUPGRP/1 (decision SUP-GRP) on main baseline commit 289fc22daa91216d1d4fe85d7d51682536742451 (leaving active AUTHORITY_V2.scope-002.json sha256 b30a45d8aa21f92d4575b2107a815b4e66395e8ceb57e5bbd05a1432b6c66295 for MDC-SUPCTX/1 S1–S3 intact and keeping S4: SUP-XIANGSHENG deferred), and I ADOPT:

1. SUP-BR-DFR/1 (contract docs/planning/adoption/pending/MDC-SUPBR/SUPPORTING_DECISION_CONTRACT_SUPBR.md lfSha256 0be2dd5c07ad7d6a955a9ec998ba9b352a1b6b9e3009b101a239da69516a07f0; spec docs/planning/adoption/pending/MDC-SUPBR/supporting-brightness-decisions.v1.draft.json lfSha256 c8d3fd820cf536276fa2f5bceaa10c8776d3ec28c403fef1b4cdc46ce0d9bff4; bound profile backend/src/data/brightness-profiles/supporting/supbr-j2-wave3.v1.json file lfSha256 d616583e093f71d1f4ed268725ecd3c4e87811e75763e6e5f05c0c88bb4f0afb, contentSha256 a9926378d7366e2b2a33ed233d07dda8c382696768e9bb6286a13d0c2e7bc4ff; reviewedCommit e0eb34cb597f4ebbaefdf042d1522f90fb807e3e): Statement S1 (TOAN_THU_J2 only for van_khuc, kinh_duong, da_la; 閑宮, impossible Lộc Tồn-ring branches, all 26/28 non-J2 brightness cells, NAJ W1 HW-02, and starStatus.json overwrite remain excluded).

2. SUP-SET-DFR/1 (contract docs/planning/adoption/pending/MDC-SUPSET/SUPPORTING_DECISION_CONTRACT_SUPSET.md lfSha256 b00a1cc0b39324ec0189b1151cccc8d8e6f4e97c632b486ed376a35ff97906f3; spec docs/planning/adoption/pending/MDC-SUPSET/supporting-set-decisions.v1.draft.json lfSha256 cb841478a20bcc9bdc107771595a8bd729c2464cf1dab835a5d248f65d044464; reviewedCommit bc96447fabbbab7297505d3940e84c3a4d9cad56): Statements S1, S2, S3 (mandatory EXCLUDE_HOST_AND_COHOSTS_FROM_SET_MATCH across core and wider arms; GUI, D-3 without supporting D-3 adoption, KONG_JIE_IN_SISHA, and 兇殺/惡殺/諸殺/耗殺 remain excluded).

3. SUP-GRP-DFR/1 (contract docs/planning/adoption/pending/MDC-SUPGRP/SUPPORTING_DECISION_CONTRACT_SUPGRP.md lfSha256 1f764c7e6edcb799bbb65cceb0e16d6da35c246c1a9e473f8f80ef053f5e083d; spec docs/planning/adoption/pending/MDC-SUPGRP/supporting-group-decisions.v1.draft.json lfSha256 1561d92a1bac7b93b5d7e5297f76fb0ee6110d09b1418f82bab84b48caeeab86; reviewedCommit bc96447fabbbab7297505d3940e84c3a4d9cad56): Statement S1 (CO_HOST_ONLY; explicitly carving out OD-SUP-PAIR-01 §3 bullet 1 solely for reachable same-palace CO_HOST_ONLY P2 units while strictly preserving OD-SUP-KV-01 Point 2 barring Thiên Khôi–Thiên Việt 12 palace cells, OD-SUP-PAIR-01 §3 bullet 2 on unverified witness variants, DZ1485, COSTAR_RELATION_SCOPE, LIMITED_TEMPORAL, LIMITED_COMPOUND, and ODD_TOKEN).

Two-PR & non-grant boundary: Adoption PR 1 pins AUTHORITY_V2.scope-003.json and {SUPBR,SUPSET,SUPGRP}.adoption.v2.json without advancing V3_DOMAIN_AUTHORITY_V2_BASE; runtime activation requires a separate post-merge base-move PR. This decision authenticates no historical source (sourceAuthentication stays "UNRESOLVED"), clears no copyright or edition rights (rights stays "UNRESOLVED", and WS-CONTRIB Batch K1 remains gated on GATE-RIGHTS-WIKISOURCE-02 prior to V3 registration), and approves or releases zero V3 interpretation units without governed WITHHELD registration, digest-bound Gemini editorial review (b3-release-policy/3), and regression validation.
```

---

### Option 2A (Standalone `MDC-SUPBR/1` Only — `+8` Pure-`J2` Cells, `33 -> 41/948`)

Uses [`AUTHORITY_V2.scope-supbr.staged.json`](../../../planning/adoption/pending/MDC-SUPBR/AUTHORITY_V2.scope-supbr.staged.json) (`386034d602baa40815856b087407cbea43064b1e42bd33fb39e992dab9115b37`) + [`SUPBR.adoption.v2.staged.json`](../../../planning/adoption/pending/MDC-SUPBR/SUPBR.adoption.v2.staged.json).

```text
DRAFT — NOT YET AUTHORIZED BY OWNER

OD-SUPBR-01: As a one-off authority-model change to the AUTHORITY_V2 lane set up under OD-AUTH-HIST-1, limited strictly to contract MDC-SUPBR/1 (generic reusable scope extensions remain PROPOSED), I authorize docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json (from docs/planning/adoption/pending/MDC-SUPBR/AUTHORITY_V2.scope-supbr.staged.json lfSha256 386034d602baa40815856b087407cbea43064b1e42bd33fb39e992dab9115b37) adding MDC-SUPBR/1 (decision SUP-BR) on main baseline commit 289fc22daa91216d1d4fe85d7d51682536742451, and I ADOPT SUP-BR-DFR/1 (contract docs/planning/adoption/pending/MDC-SUPBR/SUPPORTING_DECISION_CONTRACT_SUPBR.md lfSha256 0be2dd5c07ad7d6a955a9ec998ba9b352a1b6b9e3009b101a239da69516a07f0; spec docs/planning/adoption/pending/MDC-SUPBR/supporting-brightness-decisions.v1.draft.json lfSha256 c8d3fd820cf536276fa2f5bceaa10c8776d3ec28c403fef1b4cdc46ce0d9bff4; bound profile backend/src/data/brightness-profiles/supporting/supbr-j2-wave3.v1.json file lfSha256 d616583e093f71d1f4ed268725ecd3c4e87811e75763e6e5f05c0c88bb4f0afb, contentSha256 a9926378d7366e2b2a33ed233d07dda8c382696768e9bb6286a13d0c2e7bc4ff; reviewedCommit e0eb34cb597f4ebbaefdf042d1522f90fb807e3e): Statement S1. Two-PR adoption + base-move boundary applies; sourceAuthentication and rights stay "UNRESOLVED", and 0 V3 units are approved or released by this decision.
```

---

### Option 2B (Standalone `MDC-SUPSET/1` Only — `+10` Pure-`J2` Cells `33 -> 43/948`, or `+14` with `SUPBR` `41 -> 55/948`)

Uses canonical 6-key [`AUTHORITY_V2.scope-supset-extension.staged.json`](../../../planning/adoption/pending/MDC-SUPSET/AUTHORITY_V2.scope-supset-extension.staged.json) (`846ab0526e3c473852363cf399d004d5dbcc6926951e829277871d11ff92137f`) + [`SUPSET.adoption.v2.staged.json`](../../../planning/adoption/pending/MDC-SUPSET/SUPSET.adoption.v2.staged.json) (`S1`, `S2`, `S3` together so `parseV2ScopeExtension` never strands `SUP-SISHA`/`SUP-SHA`).

```text
DRAFT — NOT YET AUTHORIZED BY OWNER

OD-SUPSET-01: As a one-off authority-model change to the AUTHORITY_V2 lane set up under OD-AUTH-HIST-1, limited strictly to contract MDC-SUPSET/1 (generic reusable scope extensions remain PROPOSED), I authorize docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json (from docs/planning/adoption/pending/MDC-SUPSET/AUTHORITY_V2.scope-supset-extension.staged.json lfSha256 846ab0526e3c473852363cf399d004d5dbcc6926951e829277871d11ff92137f) adding MDC-SUPSET/1 (decisions SUP-JI, SUP-SISHA, SUP-SHA) on main baseline commit 289fc22daa91216d1d4fe85d7d51682536742451, and I ADOPT SUP-SET-DFR/1 (contract docs/planning/adoption/pending/MDC-SUPSET/SUPPORTING_DECISION_CONTRACT_SUPSET.md lfSha256 b00a1cc0b39324ec0189b1151cccc8d8e6f4e97c632b486ed376a35ff97906f3; spec docs/planning/adoption/pending/MDC-SUPSET/supporting-set-decisions.v1.draft.json lfSha256 cb841478a20bcc9bdc107771595a8bd729c2464cf1dab835a5d248f65d044464; reviewedCommit bc96447fabbbab7297505d3940e84c3a4d9cad56): Statements S1, S2, S3. Two-PR adoption + base-move boundary applies; sourceAuthentication and rights stay "UNRESOLVED", and 0 V3 units are approved or released by this decision.
```

---

### Option 2C (Standalone `MDC-SUPGRP/1` Only — `+2` Pure-`J2` Cells `Batch K2`, plus `+4` `WS-CONTRIB` `Batch K1` Gated on `GATE-RIGHTS-WIKISOURCE-02`)

Uses canonical 6-key [`AUTHORITY_V2.scope-supgrp-extension.staged.json`](../../../planning/adoption/pending/MDC-SUPGRP/AUTHORITY_V2.scope-supgrp-extension.staged.json) (`abceea855ef7eb275bf894b0d622aa9d5ce3b07d9931f5d4c5eb2603551ba244`) + [`SUPGRP.adoption.v2.staged.json`](../../../planning/adoption/pending/MDC-SUPGRP/SUPGRP.adoption.v2.staged.json).

```text
DRAFT — NOT YET AUTHORIZED BY OWNER

OD-SUPGRP-01: As a one-off authority-model change to the AUTHORITY_V2 lane set up under OD-AUTH-HIST-1, limited strictly to contract MDC-SUPGRP/1 (generic reusable scope extensions remain PROPOSED), I authorize docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json (from docs/planning/adoption/pending/MDC-SUPGRP/AUTHORITY_V2.scope-supgrp-extension.staged.json lfSha256 abceea855ef7eb275bf894b0d622aa9d5ce3b07d9931f5d4c5eb2603551ba244) adding MDC-SUPGRP/1 (decision SUP-GRP) on main baseline commit 289fc22daa91216d1d4fe85d7d51682536742451, and I ADOPT SUP-GRP-DFR/1 (contract docs/planning/adoption/pending/MDC-SUPGRP/SUPPORTING_DECISION_CONTRACT_SUPGRP.md lfSha256 1f764c7e6edcb799bbb65cceb0e16d6da35c246c1a9e473f8f80ef053f5e083d; spec docs/planning/adoption/pending/MDC-SUPGRP/supporting-group-decisions.v1.draft.json lfSha256 1561d92a1bac7b93b5d7e5297f76fb0ee6110d09b1418f82bab84b48caeeab86; reviewedCommit bc96447fabbbab7297505d3940e84c3a4d9cad56): Statement S1 (CO_HOST_ONLY; carving out OD-SUP-PAIR-01 §3 bullet 1 solely for reachable same-palace CO_HOST_ONLY P2 units while preserving OD-SUP-KV-01 Point 2, DZ1485, COSTAR_RELATION_SCOPE, LIMITED_TEMPORAL, LIMITED_COMPOUND, and ODD_TOKEN). Two-PR adoption + base-move boundary applies; WS-CONTRIB Batch K1 remains gated on GATE-RIGHTS-WIKISOURCE-02 prior to V3 registration; sourceAuthentication and rights stay "UNRESOLVED", and 0 V3 units are approved or released by this decision.
```

---

## 3. Exact Source & Rights Boundary (`24` Pure-`J2` vs `4` `WS-CONTRIB` `Batch K1`)

Verified against [`wave12-source-rights-triage.v1.json`](../supporting-wave12-source-expansion/wave12-source-rights-triage.v1.json) (`d729c3262139405ae1efa03f8727e7830ea606760123b2c4fbf5087145c2de01`) and [`tier1-28-editorial-remediated.v1.json`](../supporting-wave12-tier1-remediation/tier1-28-editorial-remediated.v1.json) (`5d385ee704dda4dce4c62eae0c507f6f6ccea7aaafa1f253812fa7f461940b5e`):

1. **`24` Pure-`J2` Tier-1 Cells (`IZ-TRANSCRIPTION` — `GATE-RIGHTS-IZTRO-01`):**
   - **Cells (`8` `SUPBR` Batch C + `14` `SUPSET` Batch DE + `2` `SUPGRP` Batch K2 Văn Xương–Văn Khúc Huynh Đệ):** `da_la:dien_trach`, `da_la:menh`, `da_la:no_boc`, `da_la:phuc_duc`, `da_la:tai_bach`, `da_la:thien_di`, `hoa_tinh:dien_trach`, `hoa_tinh:phu_mau`, `hoa_tinh:thien_di`, `kinh_duong:dien_trach`, `kinh_duong:no_boc`, `kinh_duong:quan_loc`, `kinh_duong:tai_bach`, `kinh_duong:tat_ach`, `kinh_duong:thien_di`, `linh_tinh:phuc_duc`, `loc_ton:quan_loc`, `loc_ton:tat_ach`, `loc_ton:tu_tuc`, `van_khuc:huynh_de`, `van_khuc:no_boc`, `van_khuc:phu_mau`, `van_xuong:dien_trach`, `van_xuong:huynh_de`.
   - **Committed Witness:** [`derived-juan2.txt`](../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) (`lfSha256: b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7`).
   - **Posture:** `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`. `GATE-RIGHTS-IZTRO-01` (root MIT `LICENSE` vs `ancientBook-2.html` page footer `© 2025 iztro.com All rights reserved`) remains open on the Owner/Legal queue; matches the ~222 already-registered `J2` V3 units (`PROVENANCE_NOTE_VI`). Does **not** block domain adoption or post-activation `WITHHELD` V3 registration (`33 -> 57/948`).
2. **`4` `WS-CONTRIB` `Batch K1` Khốc–Hư Cells (`GATE-RIGHTS-WIKISOURCE-02`):**
   - **Cells:** `thien_hu:menh`, `thien_hu:phu_mau`, `thien_khoc:menh`, `thien_khoc:phu_mau`.
   - **Committed Witness:** [`qing-ku-xu.txt`](../../../knowledge/research/supporting-stars-c2/evidence/qing-ku-xu.txt) (`lfSha256: 5b944e504295962041a721d271810a68728245e996f71e8020c61f00061d227b`, transcribed from `zh.wikisource.org` `oldid=7913704` under CC BY-SA 3.0/4.0 + GFDL).
   - **Posture:** `GATE-RIGHTS-WIKISOURCE-02` does **not** block adopting `MDC-SUPGRP/1` (`S1: CO_HOST_ONLY`), **but strictly blocks V3 registration (`57 -> 61/948`)** until the Owner rules on:
     1. Segregated CC BY-SA 3.0/4.0 + GFDL attribution/share-alike notice placement vs original Vietnamese editorial prose (repo root currently has `license: null`).
     2. Reconciling [`docs/knowledge/sources.json`](../../../knowledge/sources.json) line 21 (`ziwei-quanshu-tradition`: `"Không chép nguyên văn."`) with an explicit Wikisource edition entry.
     3. Adding a `J1`/`WS-CONTRIB` cohort verifier and extending `namedStars()` in [`v3Inputs.js`](../../../../backend/src/knowledge/v3Release/v3Inputs.js) (`:90`).

---

## 4. Two-PR Adoption + Base-Move Execution Checklist (Post-Owner Authorization Only)

Modeled on the verified `OD-SUPCTX-W7-01` (`PR #854` `048371b3` -> `PR #859` `c5460212`) precedent:

### Step 0 — Mandatory Prerequisite (STOP Gate)
- [ ] Owner (`hptbee`) posts an explicit decision comment or PR review on GitHub matching `OWNER_INSTRUCTION_URL` (`https://github.com/hptbee/b3_tuvi/(pull|issues)/N#issuecomment-M` or `.../pull/N#pullrequestreview-M`), with exact UTC creation timestamp `adoptedAt`.

### Step 1 — Adoption PR 1 (Record & Code Pins Only — Do NOT Move `V3_DOMAIN_AUTHORITY_V2_BASE`)
- [ ] Create `docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json` (LF-only) from the canonical **6-key** staged template ([`AUTHORITY_V2.scope-003.staged.json`](../../../planning/adoption/pending/MDC-SUP-ALL/AUTHORITY_V2.scope-003.staged.json) for Option 1, or the matching 6-key standalone template for Option 2A/2B/2C — **never** the 9-key legacy files) with exact `decisionId`, permalink `url`, and `verbatim` Owner text.
- [ ] Create the adopted V2 record file(s) in `docs/planning/adoption/v2/` (`SUPBR.adoption.v2.json`, `SUPSET.adoption.v2.json`, `SUPGRP.adoption.v2.json` — LF-only) using exact `adoptedAt` (ISO-8601 UTC), `ownerStatement.url`, and verified `reviewedCommit`:
  - `SUPBR.adoption.v2.json`: `e0eb34cb597f4ebbaefdf042d1522f90fb807e3e` (`#682`)
  - `SUPSET.adoption.v2.json`: `bc96447fabbbab7297505d3940e84c3a4d9cad56` (`#728`)
  - `SUPGRP.adoption.v2.json`: `bc96447fabbbab7297505d3940e84c3a4d9cad56` (`#728`)
- [ ] Append the LF SHA-256 digest(s) of the new `.adoption.v2.json` file(s) to [`adoptionPins.v2.json`](../../../../backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json) (strictly append-only; preserve all 5 existing digests).
- [ ] Append `{ path: 'docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json', sha256: '<LF_SHA256>' }` to `V2_SCOPE_EXTENSIONS` in [`authorityV2.js`](../../../../backend/src/knowledge/semantics/domainContracts/authorityV2.js) **and** mirror it identically in `V3_V2_SCOPE_EXTENSIONS` in [`v3Inputs.js`](../../../../backend/src/knowledge/v3Release/v3Inputs.js).
- [ ] Leave `V3_DOMAIN_AUTHORITY_V2_BASE` in [`v3Runtime.js`](../../../../backend/src/knowledge/v3Release/v3Runtime.js) **unchanged at `048371b397227c5c585fb26be3c106e1a71eddd7`** and leave [`v3-release.v1.json`](../../../../backend/src/knowledge/v3Release/v3-release.v1.json) untouched (`0` units released).
- [ ] Run `domainAuthorityV2*.test.mjs`, `buildV3Release.mjs --check`, and independent code/security review; merge PR 1 to `main` and record its 40-hex merge commit `<PR1_MERGE_SHA>`.

### Step 2 — Post-Merge Base-Move PR 2 (Advance `V3_DOMAIN_AUTHORITY_V2_BASE`)
- [ ] Branch fresh off `origin/main` at `<PR1_MERGE_SHA>`.
- [ ] Update `V3_DOMAIN_AUTHORITY_V2_BASE` in [`v3Runtime.js`](../../../../backend/src/knowledge/v3Release/v3Runtime.js) from `048371b397227c5c585fb26be3c106e1a71eddd7` to `<PR1_MERGE_SHA>`.
- [ ] Update authority/wiring test expectations (`domainAuthorityV2.test.mjs`, `domainAuthorityV2Records.test.mjs`, `domainAuthorityV2ScopeExtension.test.mjs`, `domainAuthorityV2Wiring.test.mjs`, `build-wave7-supporting-queue.mjs`, [`M3_DOMAIN_CONTRACT_RUNTIME.md`](../../M3_DOMAIN_CONTRACT_RUNTIME.md)), verifying `activeDecisions()` activates only the adopted Tier-1 keys while `MDC-SUPCTX/1#SUP-XIANGSHENG` (`S4`), `MDC-D2/1`, `MDC-D4/1`, and `MDC-D7/1` remain inactive (`false`) and `v3-release.v1.json` stays unchanged (`0` automatic releases).

### Step 3 — Post-Activation V3 Registration & Editorial Review Gatekeeping
- [ ] Extend `namedStars()` in [`v3Inputs.js`](../../../../backend/src/knowledge/v3Release/v3Inputs.js) (`:90`) to collect `n.stars` when `n.op === 'supgrp_cohost'` (so `:155` `cohostStarIds` validation accepts `Batch K`), and wire the corresponding `V3_DECISION_FOR_BLOCKER` entries.
- [ ] Decide split-regime vs aligned-prose registration for the 4 multi-regime bundled units (`P2:da_la:phuc_duc:1`, `P2:kinh_duong:thien_di:1`, `P2:van_khuc:no_boc:1`, `P2:da_la:tai_bach:1`).
- [ ] Register the `24` pure-`J2` candidates (`33 -> 57/948`) as `WITHHELD` V3 cohorts, run genuine 1-per-digest Gemini default-tier editorial review (`b3-release-policy/3`), rebuild `v3-release.v1.json`, and run chart -> HTTP -> React witness tests.
- [ ] Keep the `4` `WS-CONTRIB` `Batch K1` Khốc–Hư cells (`57 -> 61/948`) **unregistered in `v3-release.v1.json`** until the Owner explicitly resolves `GATE-RIGHTS-WIKISOURCE-02` and a `J1`/`WS-CONTRIB` cohort verifier lands.
