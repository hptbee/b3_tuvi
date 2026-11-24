# Owner GitHub Approval Instructions — `OD-SUP-TIER1-01` (`AUTHORITY_V2.scope-003` & Standalone Options on `9c8bb9b1`)

> [!IMPORTANT]
> **GOVERNANCE STOP BOUNDARY (`AWAITING_OWNER_DECISION`, `ownerAuthorized: false`, `governanceStopEnforced: true`):**
> This package revalidates [`supporting-wave14-authority-readiness/`](../supporting-wave14-authority-readiness/OWNER_APPROVAL_READY_PACKAGE.md) (`PR #916`, `af374ff2`) and the Wave 13 Carbon-led comprehensive review (`PR #909`, `c03c1496`) against current `origin/main` **`9c8bb9b14b79d2c9b988870e53ffe298eb4a8def`** (post-Wave 14 PRs `#915`–`#924`).
> - **Zero Owner authorization currently exists** in `docs/planning/adoption/` or `docs/planning/adoption/v2/` for `OD-SUP-TIER1-01`, `OD-SUPBR-01`, `OD-SUPSET-01`, `OD-SUPGRP-01`, `AUTHORITY_V2.scope-003.json`, `MDC-SUPBR/1`, `MDC-SUPSET/1`, or `MDC-SUPGRP/1`.
> - **Zero pending contracts are activated**, **zero pins are appended**, `V3_DOMAIN_AUTHORITY_V2_BASE` stays **`048371b397227c5c585fb26be3c106e1a71eddd7`** (`MDC-SUPCTX/1` `S1–S3` only; `S4: SUP-XIANGSHENG`, `D-2`, `D-4`, `D-5`, and `D-7` stay strictly `INERT`), **zero sources are authenticated** (`sourceAuthentication: "UNRESOLVED"`), **zero copyright/edition rights are cleared** (`rights: "UNRESOLVED"`), and **zero V3 interpretation units are registered or released** (`v3-release.v1.json` stays at `237/248` `RELEASED`, `34` supporting units across `33/948` cells).
> - **Execution MUST STOP HERE** until the Owner (`hptbee`) posts an explicit GitHub issue/PR comment or PR review permalink (`#issuecomment-N` or `#pullrequestreview-N`) authorizing one of the options below.

---

## 1. Revalidated Artifact Digests, Code Pins & Git Ancestry (`9c8bb9b14b79d2c9b988870e53ffe298eb4a8def`)

Deterministically verified by [`build-and-verify.mjs`](./build-and-verify.mjs) into [`wave15-owner-decision-readiness.v1.json`](./wave15-owner-decision-readiness.v1.json) across all **28** pinned Tier-1/authority files plus Wave 14's newly merged readiness, closure, and runtime prerequisite artifacts (`PRs #915`–`#924`).

### 1.1 Active `AUTHORITY_V2` Lane & Baseline Pins on `9c8bb9b1`

| Artifact / Runtime Pin | Path / Constant | Verified LF SHA-256 / Value | Live State on `9c8bb9b1` |
| --- | --- | --- | --- |
| `V3_DOMAIN_AUTHORITY_BASE` | [`v3Runtime.js`](../../../../backend/src/knowledge/v3Release/v3Runtime.js) | `57eee2073cd44fc8c19cfb8aad15f92f2804af3f` | Active V1 (`M3-D8A`, `M3-D8` S1–S2) |
| `V3_DOMAIN_AUTHORITY_V2_BASE` | [`v3Runtime.js`](../../../../backend/src/knowledge/v3Release/v3Runtime.js) | `048371b397227c5c585fb26be3c106e1a71eddd7` | Active V2 (`#854` merge; `SUP-EX1`, `SUP-ZONE`, `SUP-SOLO` only) |
| `AUTHORITY_V2.genesis.json` | [`AUTHORITY_V2.genesis.json`](../../../planning/adoption/v2/AUTHORITY_V2.genesis.json) | `a5509d0bb6e794a1ee69f8691966c04a4036936c543c29a3e5c79bbe72427b2e` | Immutable genesis (`#530` intro `c0597bb5...`, merge `8bb26890...`) |
| `AUTHORITY_V2.scope-001.json` | [`AUTHORITY_V2.scope-001.json`](../../../planning/adoption/v2/AUTHORITY_V2.scope-001.json) | `e3ad08e9b49a68fe6432a1108be774237202e77474f4f1ab28cc12c8c3589089` | Active one-off (`MDC-P2BR/1`, `OD-D1D6-P2-02`) |
| `AUTHORITY_V2.scope-002.json` | [`AUTHORITY_V2.scope-002.json`](../../../planning/adoption/v2/AUTHORITY_V2.scope-002.json) | `b30a45d8aa21f92d4575b2107a815b4e66395e8ceb57e5bbd05a1432b6c66295` | Active one-off (`MDC-SUPCTX/1` S1–S3, `OD-SUPCTX-W7-01`; `S4` deferred) |
| `adoptionPins.v2.json` | [`adoptionPins.v2.json`](../../../../backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json) | `b39bfad9a64bee931dab6ff280718a01d4b6177d93acdf59fa4fba06d07f4593` | `5` append-only V2 record pins (`0` Tier-1 pins) |
| `v3-release.v1.json` | [`v3-release.v1.json`](../../../../backend/src/knowledge/v3Release/v3-release.v1.json) | `ffb83a08f4e4ca2b9db0a52c1266c396d0444137a5ce2ac8276f2763b3485421` | `248` registered (`237` `RELEASED`, `11` `WITHHELD`; `33/948` supporting cells) |

### 1.2 Staged Tier-1 Contracts, Specs, Templates & Verified `reviewedCommit` Ancestry

| Contract (`Spec`) | Artifact | Path | Verified LF SHA-256 | Earliest Valid `reviewedCommit` on `main` |
| --- | --- | --- | --- | --- |
| **Bundle `scope-003`** (6-key canonical) | Staged scope extension | [`AUTHORITY_V2.scope-003.staged.json`](../../../planning/adoption/pending/MDC-SUP-ALL/AUTHORITY_V2.scope-003.staged.json) | `ac518d973767f01ee317d10917010ecbdcc72ea32e78d7ccb92f80ee1d34bdfb` | Fails closed (`null`) until `ownerInstruction` filled |
| **`MDC-SUPBR/1`** (`SUP-BR-DFR/1`, `S1`) | Contract `.md` | [`SUPPORTING_DECISION_CONTRACT_SUPBR.md`](../../../planning/adoption/pending/MDC-SUPBR/SUPPORTING_DECISION_CONTRACT_SUPBR.md) | `0be2dd5c07ad7d6a955a9ec998ba9b352a1b6b9e3009b101a239da69516a07f0` | **`e0eb34cb597f4ebbaefdf042d1522f90fb807e3e`** (`PR #682`; ancestor of `048371b3`, `289fc22d`, & `9c8bb9b1`) |
| **`MDC-SUPBR/1`** | Draft spec `.json` | [`supporting-brightness-decisions.v1.draft.json`](../../../planning/adoption/pending/MDC-SUPBR/supporting-brightness-decisions.v1.draft.json) | `c8d3fd820cf536276fa2f5bceaa10c8776d3ec28c403fef1b4cdc46ce0d9bff4` | Matches pinned digest at `e0eb34cb...` |
| **`MDC-SUPBR/1`** | Bound `J2` profile (`supbr-j2-wave3`) | [`supbr-j2-wave3.v1.json`](../../../../backend/src/data/brightness-profiles/supporting/supbr-j2-wave3.v1.json) | File: `d616583e093f71d1f4ed268725ecd3c4e87811e75763e6e5f05c0c88bb4f0afb`<br>`contentSha256`: `a9926378d7366e2b2a33ed233d07dda8c382696768e9bb6286a13d0c2e7bc4ff` | Matches `SUPBR_PROFILE_PIN` in `contracts.js` |
| **`MDC-SUPBR/1`** | Staged v2 record & standalone 6-key scope | [`SUPBR.adoption.v2.staged.json`](../../../planning/adoption/pending/MDC-SUPBR/SUPBR.adoption.v2.staged.json)<br>[`AUTHORITY_V2.scope-supbr.staged.json`](../../../planning/adoption/pending/MDC-SUPBR/AUTHORITY_V2.scope-supbr.staged.json) | `62b5358e603d099bdc51341598e4b8cfb2d2cf62a94ace38fca8eb662cc1a8cd`<br>`386034d602baa40815856b087407cbea43064b1e42bd33fb39e992dab9115b37` | Fails closed (`ADOPTION_MALFORMED` / `null`) while unfilled |
| **`MDC-SUPSET/1`** (`SUP-SET-DFR/1`, `S1–S3`) | Contract `.md` | [`SUPPORTING_DECISION_CONTRACT_SUPSET.md`](../../../planning/adoption/pending/MDC-SUPSET/SUPPORTING_DECISION_CONTRACT_SUPSET.md) | `b00a1cc0b39324ec0189b1151cccc8d8e6f4e97c632b486ed376a35ff97906f3` | **`bc96447fabbbab7297505d3940e84c3a4d9cad56`** (`PR #728`; ancestor of `048371b3`, `289fc22d`, & `9c8bb9b1`; `#713`/`#727` lack `.draft.json` and fail `REVIEWED_CONTENT_CHANGED`) |
| **`MDC-SUPSET/1`** | Draft spec `.json` | [`supporting-set-decisions.v1.draft.json`](../../../planning/adoption/pending/MDC-SUPSET/supporting-set-decisions.v1.draft.json) | `cb841478a20bcc9bdc107771595a8bd729c2464cf1dab835a5d248f65d044464` | Matches pinned digest at `bc96447f...` |
| **`MDC-SUPSET/1`** | Staged v2 record & standalone 6-key scope | [`SUPSET.adoption.v2.staged.json`](../../../planning/adoption/pending/MDC-SUPSET/SUPSET.adoption.v2.staged.json)<br>[`AUTHORITY_V2.scope-supset-extension.staged.json`](../../../planning/adoption/pending/MDC-SUPSET/AUTHORITY_V2.scope-supset-extension.staged.json) | `56e6a0078d5f94f12409cb9db0ff75e1fd9306f1d89d1458cdac806d505bdebf`<br>`846ab0526e3c473852363cf399d004d5dbcc6926951e829277871d11ff92137f` | **Warning:** Never use legacy 9-key `AUTHORITY_V2.scope-supset.staged.json` (`c020f7e7...`), which `parseV2ScopeExtension` rejects |
| **`MDC-SUPGRP/1`** (`SUP-GRP-DFR/1`, `S1`) | Contract `.md` | [`SUPPORTING_DECISION_CONTRACT_SUPGRP.md`](../../../planning/adoption/pending/MDC-SUPGRP/SUPPORTING_DECISION_CONTRACT_SUPGRP.md) | `1f764c7e6edcb799bbb65cceb0e16d6da35c246c1a9e473f8f80ef053f5e083d` | **`bc96447fabbbab7297505d3940e84c3a4d9cad56`** (`PR #728`; ancestor of `048371b3`, `289fc22d`, & `9c8bb9b1`; `#699` lacks `.draft.json` and fails `REVIEWED_CONTENT_CHANGED`) |
| **`MDC-SUPGRP/1`** | Draft spec `.json` | [`supporting-group-decisions.v1.draft.json`](../../../planning/adoption/pending/MDC-SUPGRP/supporting-group-decisions.v1.draft.json) | `1561d92a1bac7b93b5d7e5297f76fb0ee6110d09b1418f82bab84b48caeeab86` | Matches pinned digest at `bc96447f...` |
| **`MDC-SUPGRP/1`** | Staged v2 record & standalone 6-key scope | [`SUPGRP.adoption.v2.staged.json`](../../../planning/adoption/pending/MDC-SUPGRP/SUPGRP.adoption.v2.staged.json)<br>[`AUTHORITY_V2.scope-supgrp-extension.staged.json`](../../../planning/adoption/pending/MDC-SUPGRP/AUTHORITY_V2.scope-supgrp-extension.staged.json) | `0af7b70a30d7b50ca8f0abe2c4ee86291ee78b83c25c17e6092e7c5024b8aeee`<br>`abceea855ef7eb275bf894b0d622aa9d5ce3b07d9931f5d4c5eb2603551ba244` | **Warning:** Never use legacy 9-key `AUTHORITY_V2.scope-supgrp.staged.json` (`7e8ae21f...`), which `parseV2ScopeExtension` rejects |

### 1.3 Non-Activated / Deferred Contract Guards (`INERT`)

- **`MDC-SUPCTX/1#SUP-XIANGSHENG` (`S4`):** `false` on live `048371b3` and `false` under `AUTHORITY_V2.scope-003` (deadlock options documented in [`MDC-SUPCTX-S4/DECISION_MEMO.md`](../../../planning/adoption/pending/MDC-SUPCTX-S4/DECISION_MEMO.md)).
- **`MDC-D2/1`, `MDC-D4/1`, `MDC-D7/1`, `D-5`:** `false` on live `048371b3` and `false` under `AUTHORITY_V2.scope-003`.
- **Stage 4 W1 Paleographic Plate Cells (`HW-02` `P2:van_khuc:phuc_duc:1`, `HW-06` `P2:thien_ma:phu_the:1,:2`):** Excluded from all 28 clean Tier-1 candidates; gated on human paleographic sign-off (`GATE-PLATE-NAJ-03`, [`tier1d-plate-gated-hw02-hw06.v1.json`](../supporting-wave11-readiness/tier1d-plate-gated-hw02-hw06.v1.json)).

---

## 2. Copy-Pasteable GitHub Issue / PR Comment Templates (Refreshed to `9c8bb9b14b79d2c9b988870e53ffe298eb4a8def`)

> [!WARNING]
> Remove the top `DRAFT — NOT YET AUTHORIZED BY OWNER` line **only** when the Owner (`hptbee`) posts the comment directly on a GitHub Issue or PR so GitHub mints a permanent `#issuecomment-N` or `#pullrequestreview-N` URL required by [`authorityV2.js`](../../../../backend/src/knowledge/semantics/domainContracts/authorityV2.js) (`OWNER_INSTRUCTION_URL`, line 85).

### Option 1 (Recommended — Combined `AUTHORITY_V2.scope-003` Bundle: `MDC-SUPBR/1 + MDC-SUPSET/1 + MDC-SUPGRP/1`)

Unlocks runtime evaluation semantics for all `28` clean Tier-1 cells (`33 -> 41 -> 55 -> 57/948` across the `24` pure-`J2` cells post-activation after governed `WITHHELD` registration + individual `gemini-4-carbon-high` editorial review; `+4` `WS-CONTRIB` `Batch K1` Khốc–Hư cells `57 -> 61/948` remaining separately gated on `GATE-RIGHTS-WIKISOURCE-02`; `0` automatic V3 releases).

```text
DRAFT — NOT YET AUTHORIZED BY OWNER

OD-SUP-TIER1-01: As a one-off authority-model change to the AUTHORITY_V2 lane set up under OD-AUTH-HIST-1, limited strictly to contracts MDC-SUPBR/1, MDC-SUPSET/1, and MDC-SUPGRP/1 (generic reusable scope extensions remain PROPOSED and are not adopted as settled policy), I authorize the scope extension docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json adding MDC-SUPBR/1 (decision SUP-BR), MDC-SUPSET/1 (decisions SUP-JI, SUP-SISHA, SUP-SHA), and MDC-SUPGRP/1 (decision SUP-GRP) on main baseline commit 9c8bb9b14b79d2c9b988870e53ffe298eb4a8def (leaving active AUTHORITY_V2.scope-002.json sha256 b30a45d8aa21f92d4575b2107a815b4e66395e8ceb57e5bbd05a1432b6c66295 for MDC-SUPCTX/1 S1–S3 intact and keeping S4: SUP-XIANGSHENG deferred), and I ADOPT:

1. SUP-BR-DFR/1 (contract docs/planning/adoption/pending/MDC-SUPBR/SUPPORTING_DECISION_CONTRACT_SUPBR.md lfSha256 0be2dd5c07ad7d6a955a9ec998ba9b352a1b6b9e3009b101a239da69516a07f0; spec docs/planning/adoption/pending/MDC-SUPBR/supporting-brightness-decisions.v1.draft.json lfSha256 c8d3fd820cf536276fa2f5bceaa10c8776d3ec28c403fef1b4cdc46ce0d9bff4; bound profile backend/src/data/brightness-profiles/supporting/supbr-j2-wave3.v1.json file lfSha256 d616583e093f71d1f4ed268725ecd3c4e87811e75763e6e5f05c0c88bb4f0afb, contentSha256 a9926378d7366e2b2a33ed233d07dda8c382696768e9bb6286a13d0c2e7bc4ff; reviewedCommit e0eb34cb597f4ebbaefdf042d1522f90fb807e3e): Statement S1 (TOAN_THU_J2 only for van_khuc, kinh_duong, da_la; 閑宮, impossible Lộc Tồn-ring branches, all 26/28 non-J2 brightness cells, NAJ W1 HW-02, and starStatus.json overwrite remain excluded).

2. SUP-SET-DFR/1 (contract docs/planning/adoption/pending/MDC-SUPSET/SUPPORTING_DECISION_CONTRACT_SUPSET.md lfSha256 b00a1cc0b39324ec0189b1151cccc8d8e6f4e97c632b486ed376a35ff97906f3; spec docs/planning/adoption/pending/MDC-SUPSET/supporting-set-decisions.v1.draft.json lfSha256 cb841478a20bcc9bdc107771595a8bd729c2464cf1dab835a5d248f65d044464; reviewedCommit bc96447fabbbab7297505d3940e84c3a4d9cad56): Statements S1, S2, S3 (mandatory EXCLUDE_HOST_AND_COHOSTS_FROM_SET_MATCH across core and wider arms; GUI, D-3 without supporting D-3 adoption, KONG_JIE_IN_SISHA, and 兇殺/惡殺/諸殺/耗殺 remain excluded).

3. SUP-GRP-DFR/1 (contract docs/planning/adoption/pending/MDC-SUPGRP/SUPPORTING_DECISION_CONTRACT_SUPGRP.md lfSha256 1f764c7e6edcb799bbb65cceb0e16d6da35c246c1a9e473f8f80ef053f5e083d; spec docs/planning/adoption/pending/MDC-SUPGRP/supporting-group-decisions.v1.draft.json lfSha256 1561d92a1bac7b93b5d7e5297f76fb0ee6110d09b1418f82bab84b48caeeab86; reviewedCommit bc96447fabbbab7297505d3940e84c3a4d9cad56): Statement S1 (CO_HOST_ONLY; explicitly carving out OD-SUP-PAIR-01 §3 bullet 1 solely for reachable same-palace CO_HOST_ONLY P2 units while strictly preserving OD-SUP-KV-01 Point 2 barring Thiên Khôi–Thiên Việt 12 palace cells, OD-SUP-PAIR-01 §3 bullet 2 on unverified witness variants, DZ1485, COSTAR_RELATION_SCOPE, LIMITED_TEMPORAL, LIMITED_COMPOUND, and ODD_TOKEN).

Two-PR & non-grant boundary: Adoption PR 1 pins AUTHORITY_V2.scope-003.json and {SUPBR,SUPSET,SUPGRP}.adoption.v2.json without advancing V3_DOMAIN_AUTHORITY_V2_BASE; runtime activation requires a separate post-merge base-move PR. This decision authenticates no historical source (sourceAuthentication stays "UNRESOLVED"), clears no copyright or edition rights (rights stays "UNRESOLVED", and WS-CONTRIB Batch K1 remains gated on GATE-RIGHTS-WIKISOURCE-02 prior to V3 registration), and approves or releases zero V3 interpretation units without governed WITHHELD registration (incorporating Wave 15 Workstream B pure-J2 editorial remediation & split-regime candidates), digest-bound Gemini editorial review (b3-release-policy/3), and regression validation.
```

---

### Option 2A (Standalone `MDC-SUPBR/1` Only — `+8` Pure-`J2` Cells, `33 -> 41/948`)

Uses [`AUTHORITY_V2.scope-supbr.staged.json`](../../../planning/adoption/pending/MDC-SUPBR/AUTHORITY_V2.scope-supbr.staged.json) (`386034d602baa40815856b087407cbea43064b1e42bd33fb39e992dab9115b37`) + [`SUPBR.adoption.v2.staged.json`](../../../planning/adoption/pending/MDC-SUPBR/SUPBR.adoption.v2.staged.json).

```text
DRAFT — NOT YET AUTHORIZED BY OWNER

OD-SUPBR-01: As a one-off authority-model change to the AUTHORITY_V2 lane set up under OD-AUTH-HIST-1, limited strictly to contract MDC-SUPBR/1 (generic reusable scope extensions remain PROPOSED), I authorize docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json (from docs/planning/adoption/pending/MDC-SUPBR/AUTHORITY_V2.scope-supbr.staged.json lfSha256 386034d602baa40815856b087407cbea43064b1e42bd33fb39e992dab9115b37) adding MDC-SUPBR/1 (decision SUP-BR) on main baseline commit 9c8bb9b14b79d2c9b988870e53ffe298eb4a8def, and I ADOPT SUP-BR-DFR/1 (contract docs/planning/adoption/pending/MDC-SUPBR/SUPPORTING_DECISION_CONTRACT_SUPBR.md lfSha256 0be2dd5c07ad7d6a955a9ec998ba9b352a1b6b9e3009b101a239da69516a07f0; spec docs/planning/adoption/pending/MDC-SUPBR/supporting-brightness-decisions.v1.draft.json lfSha256 c8d3fd820cf536276fa2f5bceaa10c8776d3ec28c403fef1b4cdc46ce0d9bff4; bound profile backend/src/data/brightness-profiles/supporting/supbr-j2-wave3.v1.json file lfSha256 d616583e093f71d1f4ed268725ecd3c4e87811e75763e6e5f05c0c88bb4f0afb, contentSha256 a9926378d7366e2b2a33ed233d07dda8c382696768e9bb6286a13d0c2e7bc4ff; reviewedCommit e0eb34cb597f4ebbaefdf042d1522f90fb807e3e): Statement S1. Two-PR adoption + base-move boundary applies; sourceAuthentication and rights stay "UNRESOLVED", and 0 V3 units are approved or released by this decision.
```

---

### Option 2B (Standalone `MDC-SUPSET/1` Only — `+10` Pure-`J2` Cells `33 -> 43/948`, or `+14` with `SUPBR` `41 -> 55/948`)

Uses canonical 6-key [`AUTHORITY_V2.scope-supset-extension.staged.json`](../../../planning/adoption/pending/MDC-SUPSET/AUTHORITY_V2.scope-supset-extension.staged.json) (`846ab0526e3c473852363cf399d004d5dbcc6926951e829277871d11ff92137f`) + [`SUPSET.adoption.v2.staged.json`](../../../planning/adoption/pending/MDC-SUPSET/SUPSET.adoption.v2.staged.json) (`S1`, `S2`, `S3` together so `parseV2ScopeExtension` never strands `SUP-SISHA`/`SUP-SHA`).

```text
DRAFT — NOT YET AUTHORIZED BY OWNER

OD-SUPSET-01: As a one-off authority-model change to the AUTHORITY_V2 lane set up under OD-AUTH-HIST-1, limited strictly to contract MDC-SUPSET/1 (generic reusable scope extensions remain PROPOSED), I authorize docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json (from docs/planning/adoption/pending/MDC-SUPSET/AUTHORITY_V2.scope-supset-extension.staged.json lfSha256 846ab0526e3c473852363cf399d004d5dbcc6926951e829277871d11ff92137f) adding MDC-SUPSET/1 (decisions SUP-JI, SUP-SISHA, SUP-SHA) on main baseline commit 9c8bb9b14b79d2c9b988870e53ffe298eb4a8def, and I ADOPT SUP-SET-DFR/1 (contract docs/planning/adoption/pending/MDC-SUPSET/SUPPORTING_DECISION_CONTRACT_SUPSET.md lfSha256 b00a1cc0b39324ec0189b1151cccc8d8e6f4e97c632b486ed376a35ff97906f3; spec docs/planning/adoption/pending/MDC-SUPSET/supporting-set-decisions.v1.draft.json lfSha256 cb841478a20bcc9bdc107771595a8bd729c2464cf1dab835a5d248f65d044464; reviewedCommit bc96447fabbbab7297505d3940e84c3a4d9cad56): Statements S1, S2, S3. Two-PR adoption + base-move boundary applies; sourceAuthentication and rights stay "UNRESOLVED", and 0 V3 units are approved or released by this decision.
```

---

### Option 2C (Standalone `MDC-SUPGRP/1` Only — `+2` Pure-`J2` Cells `Batch K2`, plus `+4` `WS-CONTRIB` `Batch K1` Gated on `GATE-RIGHTS-WIKISOURCE-02`)

Uses canonical 6-key [`AUTHORITY_V2.scope-supgrp-extension.staged.json`](../../../planning/adoption/pending/MDC-SUPGRP/AUTHORITY_V2.scope-supgrp-extension.staged.json) (`abceea855ef7eb275bf894b0d622aa9d5ce3b07d9931f5d4c5eb2603551ba244`) + [`SUPGRP.adoption.v2.staged.json`](../../../planning/adoption/pending/MDC-SUPGRP/SUPGRP.adoption.v2.staged.json).

```text
DRAFT — NOT YET AUTHORIZED BY OWNER

OD-SUPGRP-01: As a one-off authority-model change to the AUTHORITY_V2 lane set up under OD-AUTH-HIST-1, limited strictly to contract MDC-SUPGRP/1 (generic reusable scope extensions remain PROPOSED), I authorize docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json (from docs/planning/adoption/pending/MDC-SUPGRP/AUTHORITY_V2.scope-supgrp-extension.staged.json lfSha256 abceea855ef7eb275bf894b0d622aa9d5ce3b07d9931f5d4c5eb2603551ba244) adding MDC-SUPGRP/1 (decision SUP-GRP) on main baseline commit 9c8bb9b14b79d2c9b988870e53ffe298eb4a8def, and I ADOPT SUP-GRP-DFR/1 (contract docs/planning/adoption/pending/MDC-SUPGRP/SUPPORTING_DECISION_CONTRACT_SUPGRP.md lfSha256 1f764c7e6edcb799bbb65cceb0e16d6da35c246c1a9e473f8f80ef053f5e083d; spec docs/planning/adoption/pending/MDC-SUPGRP/supporting-group-decisions.v1.draft.json lfSha256 1561d92a1bac7b93b5d7e5297f76fb0ee6110d09b1418f82bab84b48caeeab86; reviewedCommit bc96447fabbbab7297505d3940e84c3a4d9cad56): Statement S1 (CO_HOST_ONLY; carving out OD-SUP-PAIR-01 §3 bullet 1 solely for reachable same-palace CO_HOST_ONLY P2 units while preserving OD-SUP-KV-01 Point 2, DZ1485, COSTAR_RELATION_SCOPE, LIMITED_TEMPORAL, LIMITED_COMPOUND, and ODD_TOKEN). Two-PR adoption + base-move boundary applies; WS-CONTRIB Batch K1 remains gated on GATE-RIGHTS-WIKISOURCE-02 prior to V3 registration; sourceAuthentication and rights stay "UNRESOLVED", and 0 V3 units are approved or released by this decision.
```

---

## 3. Mandatory Wave 14/15 Reminders: Pure-J2 Editorial Fixes, Split-Regime Candidates & `GATE-RIGHTS-WIKISOURCE-02`

> [!NOTE]
> **Explicit Pre-Registration & Rights Boundaries (`PR #917` `d96a4bba`, `PR #920` `b568cebc`, & Wave 15 Workstream B):**
> 1. **PR `#917` Pure-`J2` Editorial Defects + `SPLIT_REGIME_CANDIDATES` (Addressed in Wave 15 Workstream B):**
>    - In [`TIER1_EVIDENCE_CLOSURE_AND_ANTI1_HANDOFF.md`](../supporting-wave14-rights-and-tier1-closure/TIER1_EVIDENCE_CLOSURE_AND_ANTI1_HANDOFF.md) (§1.2–§1.3), Anti 2 identified **4 pure-`J2` pre-editorial defects** in [`tier1-28-editorial-remediated.v1.json`](../supporting-wave12-tier1-remediation/tier1-28-editorial-remediated.v1.json):
>      1. `P2:van_khuc:no_boc:1` (`HIGH`, `J2:728`): `detailVi` / `exclusionVi` vs `brightness ∈ {入廟, 陷地}` predicate contradiction & `EXCLUDED` dark hole on `入廟 + lục sát`.
>      2. `P2:da_la:tai_bach:1` (`MODERATE`, `J2:658`): `exclusionVi` `EXCLUDED` dark hole on `入廟 + 空劫`.
>      3. `P2:loc_ton:tat_ach:1` (`MODERATE`, `J2:682`): `延生` gloss (*mang tật nhưng vẫn kéo dài tuổi thọ*), classical `四肢必傷殘` strength (`OD-INTERP-02`), and `玫` (*mai*) transliteration.
>      4. `P2:da_la:menh:1` (`MINOR`, `J2:472`): `4×7`-char quatrain label (`"câu thơ thất ngôn"`).
>    - Plus **`SPLIT_REGIME_CANDIDATES`** across all **4 multi-regime bundled units** (`P2:da_la:phuc_duc:1` into `4` atomic regimes; `P2:kinh_duong:thien_di:1`, `P2:van_khuc:no_boc:1`, and `P2:da_la:tai_bach:1` into `3` atomic regimes each = `13` atomic candidates).
>    - **All 4 pure-`J2` editorial defects and all 4 split-regime candidate sets are addressed in Wave 15 Workstream B** (`docs/engineering/release-preparation/supporting-wave15-tier1-remediation/`). Post-approval V3 registration MUST consume the remediated Wave 15 Workstream B packages rather than unsplit Wave 12/14 drafts.
> 2. **Wikisource `Batch K1` (`57 -> 61/948`) Separately Gated on `GATE-RIGHTS-WIKISOURCE-02`:**
>    - The `4` `WS-CONTRIB` Khốc–Hư cells (`thien_khoc:menh`, `thien_khoc:phu_mau`, `thien_hu:menh`, `thien_hu:phu_mau`, backed by [`qing-ku-xu.txt`](../../../knowledge/research/supporting-stars-c2/evidence/qing-ku-xu.txt) `lfSha256: 5b944e504295962041a721d271810a68728245e996f71e8020c61f00061d227b`, `zh.wikisource.org` `oldid=7913704` CC BY-SA 3.0/4.0 + GFDL) remain **strictly excluded from `33 -> 57` registration** ([`SOURCE_RIGHTS_AND_AUTHENTICATION_CLOSURE.md`](../supporting-wave14-rights-and-tier1-closure/SOURCE_RIGHTS_AND_AUTHENTICATION_CLOSURE.md) §2.2; [`supporting-wave14-tier1-batches/README.md`](../supporting-wave14-tier1-batches/README.md) §2) until the Owner rules on `GATE-RIGHTS-WIKISOURCE-02`, [`sources.json`](../../../knowledge/sources.json) line 21 (`"Không chép nguyên văn."`) is reconciled, a dedicated `J1` cohort verifier lands in [`v3Inputs.js`](../../../../backend/src/knowledge/v3Release/v3Inputs.js), and minor `"bán"` wording alignment (`賣田莊`) is applied to `P2:thien_hu:phu_mau:1`.
> 3. **Pure-`J2` (`33 -> 57/948`) Precedent Count:**
>    - Follows the **`226`** already-released `J2`-lineage V3 units (`rights: "UNRESOLVED"`, `PROVENANCE_NOTE_VI`, exact census in [`SOURCE_RIGHTS_AND_AUTHENTICATION_CLOSURE.md`](../supporting-wave14-rights-and-tier1-closure/SOURCE_RIGHTS_AND_AUTHENTICATION_CLOSURE.md) §1 refining PR `#909`'s `~222` estimate) while `GATE-RIGHTS-IZTRO-01` stays tracked on the Owner/Legal queue.

---

## 4. Exact Post-Approval 6-Step Execution Sequence (After Owner Permalink Exists)

Modeled on the verified `OD-SUPCTX-W7-01` two-PR precedent (`PR #854` `048371b3` -> `PR #859` `c5460212`), updated for PR `#920` (`b568cebc`, which already landed `v3Inputs.js:90` `namedStars()` `supgrp_cohost.stars` and `supportingPendingEval.js` Kleene/cohost/brightness hardening):

### Prerequisite STOP Gate
- [ ] Confirm Owner (`hptbee`) has posted a permanent GitHub comment or PR review matching `OWNER_INSTRUCTION_URL` (`https://github.com/hptbee/b3_tuvi/(pull|issues)/N#issuecomment-M` or `.../pull/N#pullrequestreview-M`) with exact ISO-8601 UTC timestamp `adoptedAt`.

### Step 1 — PR 1: Materialize Adoption Records & Code Pins (Do NOT Move `V3_DOMAIN_AUTHORITY_V2_BASE`)
- [ ] Materialize `docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json` (LF-only) from the canonical **6-key** staged template ([`AUTHORITY_V2.scope-003.staged.json`](../../../planning/adoption/pending/MDC-SUP-ALL/AUTHORITY_V2.scope-003.staged.json) for Option 1, or the matching 6-key standalone template for Option 2A/2B/2C — **never** the 9-key legacy files) with exact `decisionId`, permalink `url`, and `verbatim` Owner comment.
- [ ] Materialize the adopted V2 record file(s) in `docs/planning/adoption/v2/` (`SUPBR.adoption.v2.json`, `SUPSET.adoption.v2.json`, `SUPGRP.adoption.v2.json` — LF-only) using exact `adoptedAt`, `ownerStatement.url`, and verified `reviewedCommit`:
  - `SUPBR.adoption.v2.json`: `e0eb34cb597f4ebbaefdf042d1522f90fb807e3e` (`PR #682`)
  - `SUPSET.adoption.v2.json`: `bc96447fabbbab7297505d3940e84c3a4d9cad56` (`PR #728`)
  - `SUPGRP.adoption.v2.json`: `bc96447fabbbab7297505d3940e84c3a4d9cad56` (`PR #728`)
- [ ] Append the LF SHA-256 digest(s) of the new `.adoption.v2.json` file(s) to [`adoptionPins.v2.json`](../../../../backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json) (append-only; preserve all `5` existing pins).
- [ ] Append `{ path: 'docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json', sha256: '<LF_SHA256>' }` to `V2_SCOPE_EXTENSIONS` in [`authorityV2.js`](../../../../backend/src/knowledge/semantics/domainContracts/authorityV2.js) (`:80`) **and** mirror it identically in `V3_V2_SCOPE_EXTENSIONS` in [`v3Inputs.js`](../../../../backend/src/knowledge/v3Release/v3Inputs.js) (`:1721`).
- [ ] Keep `V3_DOMAIN_AUTHORITY_V2_BASE` in [`v3Runtime.js`](../../../../backend/src/knowledge/v3Release/v3Runtime.js) **unchanged at `048371b397227c5c585fb26be3c106e1a71eddd7`** and keep [`v3-release.v1.json`](../../../../backend/src/knowledge/v3Release/v3-release.v1.json) untouched (`0` units released).

### Step 2 — Merge PR 1 to `origin/main`
- [ ] Run `domainAuthorityV2*.test.mjs`, `buildV3Release.mjs --check`, and independent code/security review; merge PR 1 cleanly to `origin/main` and record its exact 40-hex merge commit `<PR1_MERGE_SHA>`.

### Step 3 — PR 2: Post-Merge Base-Move (`V3_DOMAIN_AUTHORITY_V2_BASE -> <PR1_MERGE_SHA>`)
- [ ] Open a fresh branch off `origin/main` at `<PR1_MERGE_SHA>`.
- [ ] Advance `V3_DOMAIN_AUTHORITY_V2_BASE` in [`v3Runtime.js`](../../../../backend/src/knowledge/v3Release/v3Runtime.js) from `048371b397227c5c585fb26be3c106e1a71eddd7` to `<PR1_MERGE_SHA>`, update authority/wiring assertions (`domainAuthorityV2*.test.mjs`, `build-wave7-supporting-queue.mjs`, [`M3_DOMAIN_CONTRACT_RUNTIME.md`](../../M3_DOMAIN_CONTRACT_RUNTIME.md)) while keeping `v3-release.v1.json` untouched (`0` automatic releases), and merge PR 2.

### Step 4 — Verify Active Authority & Pending-Contract Isolation
- [ ] Programmatically verify on merged PR 2 that `loadPublishedDomainAuthority()` / `activeDecisions()` activates **only** the Owner-adopted Tier-1 keys (`MDC-SUPBR/1#SUP-BR`, `MDC-SUPSET/1#SUP-JI`, `MDC-SUPSET/1#SUP-SISHA`, `MDC-SUPSET/1#SUP-SHA`, `MDC-SUPGRP/1#SUP-GRP`), while `MDC-SUPCTX/1#SUP-XIANGSHENG` (`S4`), `MDC-D2/1`, `MDC-D4/1`, `MDC-D7/1`, and `D-5` remain strictly `INERT` (`false`) and `v3-release.v1.json` remains at `237/248` (`0` automatic releases).

### Step 5 — Register `WITHHELD` Pure-`J2` Cohorts (Consuming Wave 15 Workstream B Remediation)
- [ ] Wire the adopted Tier-1 blocker mappings into `V3_DECISION_FOR_BLOCKER` in [`v3Inputs.js`](../../../../backend/src/knowledge/v3Release/v3Inputs.js) (`:121`; note that `:90` `namedStars()` `supgrp_cohost.stars` and [`supportingPendingEval.js`](../../../../backend/src/knowledge/semantics/domainContracts/supportingPendingEval.js) hardening are already merged on `9c8bb9b1` via PR `#920`).
- [ ] Register **only** the `24` pure-`J2` Tier-1 cells (`8` Batch C + `14` Batch DE + `2` Batch K2 `van_khuc:huynh_de`, `van_xuong:huynh_de`) as `WITHHELD` V3 cohorts using Wave 15 Workstream B's remediated/split-regime candidates (`docs/engineering/release-preparation/supporting-wave15-tier1-remediation/`).
- [ ] Keep all `4` `WS-CONTRIB` `Batch K1` Khốc–Hư cells (`57 -> 61/948`) **unregistered** until `GATE-RIGHTS-WIKISOURCE-02` is separately resolved.

### Step 6 — Independent `gemini-4-carbon-high` Editorial Review & Governed Publication (`33 -> 41 -> 55 -> 57`)
- [ ] Execute genuine 1-per-digest default-tier **`gemini-4-carbon-high`** AI editorial review under `b3-release-policy/3` ([OD-REV-DEFAULT-AGY-01](../../../planning/adoption/OD-REV-DEFAULT-AGY-01.decision.md); `carbon-medium-escalation` only where policy-eligible).
- [ ] Rebuild [`v3-release.v1.json`](../../../../backend/src/knowledge/v3Release/v3-release.v1.json), run real `ENGINE_CAST` chart -> HTTP -> React serving, non-matching/uncertain, and public/private leak-guard regression suites, and publish **only** individually approved units along the conditional **`33 -> 41 -> 55 -> 57`** trajectory (`0` bulk approvals; `57 -> 61` stays gated on `GATE-RIGHTS-WIKISOURCE-02`).
