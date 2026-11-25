# Bounded Owner Delegation Policy Proposal — `OD-DEL-TIER1-01` (Tier-1 `OD-SUP-TIER1-01` Pure-J2 Supporting-Star Progression on `3455a367`)

> [!IMPORTANT]
> **STRICT NON-ACTIVATION & FAIL-CLOSED BOUNDARY (`status: "PROPOSED_NOT_OWNER_APPROVED"`, `ownerAuthorized: false`, `liveDelegationExists: false`):**
> - [`OD-DEL-TIER1-01.delegation.proposed.json`](./OD-DEL-TIER1-01.delegation.proposed.json) is a **proposed, inactive** policy-as-code contract (`schema: "b3.owner-authority-delegation/1"`) anchored to `origin/main` **`3455a3672e571b9e18ffac226bb292e1a1b15724`**.
> - **Zero live Owner authorization or delegation currently exists** for `OD-DEL-TIER1-01` or `OD-SUP-TIER1-01`. Under `status: "PROPOSED_NOT_OWNER_APPROVED"` (`recordedCommitSha: null`), **every** autonomous action (`ADOPTION_PR`, `REVIEWED_MERGE`, `RUNTIME_BASE_MOVE`, `WITHHELD_REGISTRATION`, `EDITORIAL_REVIEW`, `PUBLIC_RELEASE`) deterministically evaluates to **`HARD_BLOCK` (`DELEGATION_NOT_OWNER_APPROVED`)**.
> - **A ChatGPT message, agent prompt/board message, AI recommendation, PR description, PR label, or caller boolean NEVER activates `OD-DEL-TIER1-01`!** Activation requires an explicit, committed Owner decision record (`COMMITTED_OWNER_DECISION_RECORD`) or verified Owner Git commit (`VERIFIED_OWNER_GIT_COMMIT`) merged to `origin/main` alongside a permanent GitHub issue/PR comment URL (`OWNER_INSTRUCTION_URL` in [`authorityV2.js`](../../../../../backend/src/knowledge/semantics/domainContracts/authorityV2.js)).
> - Live runtime state on `3455a367` remains completely unchanged: `V3_DOMAIN_AUTHORITY_V2_BASE = 048371b397227c5c585fb26be3c106e1a71eddd7`, `33/948` Supporting-Star `RELEASED` cells (`34` units), `237/248` total V3 `RELEASED` units ([`v3-release.v1.json`](../../../../../backend/src/knowledge/v3Release/v3-release.v1.json) LF SHA-256 `ffb83a08f4e4ca2b9db0a52c1266c396d0444137a5ce2ac8276f2763b3485421`), and **`0` new units registered or released**.

---

## 1. Purpose & Bounded Scope (`OD-DEL-TIER1-01` over `OD-SUP-TIER1-01` + PR `#928`)

Instead of requiring manual Owner choreography at each intermediate mechanical checkpoint after `OD-SUP-TIER1-01` is approved, `OD-DEL-TIER1-01` defines an exact, cryptographically digest-pinned **Bounded Tier-1 Release Delegation** (`riskClass: "BOUNDED_TIER1_RELEASE"`):

1. **Allowed Domain Contracts & 5 Decision Keys (`AUTHORITY_V2.scope-003`):**
   - [`MDC-SUPBR/1`](../MDC-SUPBR/SUPPORTING_DECISION_CONTRACT_SUPBR.md) (`MDC-SUPBR/1#SUP-BR`, `reviewedCommit: e0eb34cb597f4ebbaefdf042d1522f90fb807e3e`, PR `#682`; bound to [`supbr-j2-wave3.v1.json`](../../../../../backend/src/data/brightness-profiles/supporting/supbr-j2-wave3.v1.json) `contentSha256: a9926378d7366e2b2a33ed233d07dda8c382696768e9bb6286a13d0c2e7bc4ff`)
   - [`MDC-SUPSET/1`](../MDC-SUPSET/SUPPORTING_DECISION_CONTRACT_SUPSET.md) (`MDC-SUPSET/1#SUP-JI`, `MDC-SUPSET/1#SUP-SISHA`, `MDC-SUPSET/1#SUP-SHA`, `reviewedCommit: bc96447fabbbab7297505d3940e84c3a4d9cad56`, PR `#728`)
   - [`MDC-SUPGRP/1`](../MDC-SUPGRP/SUPPORTING_DECISION_CONTRACT_SUPGRP.md) (`MDC-SUPGRP/1#SUP-GRP`, `reviewedCommit: bc96447fabbbab7297505d3940e84c3a4d9cad56`, PR `#728`)
2. **Consumed PR `#928` (`fa540f9b03fe6de5c1620ae3f8e876bb2c767c62`) Remediated Pure-`J2` Roster (`33` Atomic Units / `24` Distinct Cells):**
   - Digest-pins [`tier1-pure-j2-editorial-remediated.v2.json`](../../../../engineering/release-preparation/supporting-wave15-tier1-remediation/tier1-pure-j2-editorial-remediated.v2.json) (`packageSha256: 17d279b9e90c4e1ea0d51fa66acc2ddf0cee263247fc75144aa99962b5575fb5`, LF SHA-256 `1986da184d32d0c3c17a2215d5dc5e677b60d2aa5a25081dea9e3cc506e35ef8`) and [`tier1-split-regime-candidates.v1.json`](../../../../engineering/release-preparation/supporting-wave15-tier1-remediation/tier1-split-regime-candidates.v1.json) (`packageSha256: c132040610b0ef03df380ecd7994d9b00736922a22dd631e89a67192be762339`, LF SHA-256 `565e249c7cc253f60732ea13c97435830eba92cd4982ac378bceba6a44732b9f`), incorporating:
     - All **`4`** corrected pure-`J2` pre-editorial defects (`P2:van_khuc:no_boc:1`, `P2:da_la:tai_bach:1`, `P2:loc_ton:tat_ach:1`, `P2:da_la:menh:1`)
     - **`20`** single-regime atomic units + **`13`** split-regime atomic units across the **`4`** multi-regime decompositions (`P2:da_la:phuc_duc` = `4` units, `P2:kinh_duong:thien_di` = `3` units, `P2:van_khuc:no_boc` = `3` units, `P2:da_la:tai_bach` = `3` units) = **`33` atomic pure-`J2` units across `24` distinct cells** (`0` orphaned `requiredDecisions`).
   - Conditional staged cell & unit progression (`33 -> 41 -> 55 -> 57` Supporting-Star `RELEASED` cells):
     - **Wave A (`MDC-SUPBR/1`, Batch C):** `33 -> 41` cells (`+8` cells, `12` atomic units: `6` single-regime + `6` split-regime)
     - **Wave B (`MDC-SUPSET/1`, Batch DE):** `41 -> 55` cells (`+14` cells, `19` atomic units: `12` single-regime + `7` split-regime; bounded by `maxUnitsPerBatch: 23`)
     - **Wave C (`MDC-SUPGRP/1`, Batch K2):** `55 -> 57` cells (`+2` cells, `2` atomic units: `P2:van_khuc:huynh_de:1`, `P2:van_xuong:huynh_de:1`)
3. **Non-Collapsible 6-Stage Execution Order (`limits: { maxCellsPerCampaign: 24, maxUnitsPerBatch: 23, maxPrsPerRun: 6 }`):**
   `ADOPTION_PR` -> `REVIEWED_MERGE` -> `RUNTIME_BASE_MOVE` -> `WITHHELD_REGISTRATION` -> `EDITORIAL_REVIEW` -> `PUBLIC_RELEASE`.
   Every stage requires a distinct independent verifier (`forbidSelfVerification: true`, `proposerId !== verifierId`), exact HEAD SHA matching (no TOCTOU drift), and for `PUBLIC_RELEASE` individual digest-bound `b3-release-policy/3` AI editorial review (`carbon-high-editorial` / `hydrogen-high-editorial` per [`OD-REV-DEFAULT-AGY-01`](../../OD-REV-DEFAULT-AGY-01.decision.md), or `carbon-medium-escalation` per [`OD-REV-CARBON-01`](../../OD-REV-CARBON-01.decision.md)).

---

## 2. Hard Exclusions (`OWNER_REQUIRED` / `HARD_BLOCK`)

Even if `OD-DEL-TIER1-01` is activated by the Owner, the policy engine **never** permits autonomous execution over any excluded item:

| Exclusion Token | Excluded Scope | Enforcement Outcome |
| --- | --- | --- |
| `WIKISOURCE_BATCH_K1` | `4` Khốc–Hư `WS-CONTRIB` cells (`thien_khoc:menh`, `thien_khoc:phu_mau`, `thien_hu:menh`, `thien_hu:phu_mau`) behind `GATE-RIGHTS-WIKISOURCE-02` (`57 -> 61`) | `OWNER_REQUIRED` (or `HARD_BLOCK` if rights gate falsified) |
| `NAJ_W1_PLATE_GATED` | `2` NAJ `W1` paleographic plate cells / `3` units (`HW-02` `P2:van_khuc:phuc_duc:1`, `HW-06` `P2:thien_ma:phu_the:1,:2`, [`tier1d-plate-gated-hw02-hw06.v1.json`](../../../../engineering/release-preparation/supporting-wave11-readiness/tier1d-plate-gated-hw02-hw06.v1.json), `expertVerified: false`) | `OWNER_REQUIRED` / `HARD_BLOCK` (`UNRESOLVED_PLATE_VERIFICATION_GATE`) |
| `S4_SUP_XIANGSHENG` | [`MDC-SUPCTX-S4`](../MDC-SUPCTX-S4/DECISION_MEMO.md) (`MDC-SUPCTX/1#SUP-XIANGSHENG`) | `OWNER_REQUIRED` |
| `D2_D4_D5_D7` | `MDC-D2/1`, `MDC-D4/1`, `D-5`, `MDC-D7/1` | `OWNER_REQUIRED` |
| `Q1_COSTAR_MAJOR_TAIL` | [`Q1-COSTAR-MAJOR-TAIL`](../Q1-COSTAR-MAJOR-TAIL/DECISION_MEMO.md) (`40` co-star/major-tail cells) | `OWNER_REQUIRED` |
| `SOURCE_AUTHENTICATION_CLAIM` | Any assertion setting `sourceAuthentication` to authenticated | `HARD_BLOCK` |
| `LEGAL_RIGHTS_CLEARANCE` | Any assertion clearing copyright/edition rights (`GATE-RIGHTS-IZTRO-01`, `GATE-RIGHTS-WIKISOURCE-02`) | `HARD_BLOCK` |
| `BYPASS_EDITORIAL_REVIEW` | Publishing any `WITHHELD` unit without an approved digest-bound editorial review receipt | `HARD_BLOCK` |

---

## 3. Exact Owner Instructions: Authorize, Narrow, Reject, or Revoke `OD-DEL-TIER1-01`

> [!WARNING]
> **What NEVER activates `OD-DEL-TIER1-01`:**
> - Replying "approved" in ChatGPT, Antigravity chat, or an internal swarm board message (`CHAT_TRANSCRIPT`)
> - Writing an approval claim inside a PR description (`PR_DESCRIPTION`), PR label (`PR_LABEL`), agent template (`AGENT_TEMPLATE`), or AI review summary (`AI_RECOMMENDATION`)
> - Passing `{ ownerAuthorized: true }` as a runtime or CLI caller parameter (`CALLER_BOOLEAN`)
>
> All six channels above are hardcoded `UNTRUSTED_AUTHORIZATION_CHANNEL` (`HARD_BLOCK`).

### Option A — Full Bounded Tier-1 Authorization (`33 -> 41 -> 55 -> 57`, Pure-`J2` Only)

1. **Post an explicit Owner comment (`hptbee`)** on a GitHub Issue or PR in `hptbee/b3_tuvi` adopting `OD-SUP-TIER1-01` (see copy-paste templates in [`OWNER_GITHUB_APPROVAL_INSTRUCTIONS.md`](../../../../engineering/release-preparation/supporting-wave15-authority-readiness/OWNER_GITHUB_APPROVAL_INSTRUCTIONS.md)) AND explicitly authorizing `OD-DEL-TIER1-01` with its exact [`OD-DEL-TIER1-01.delegation.proposed.json`](./OD-DEL-TIER1-01.delegation.proposed.json) LF SHA-256 digest and validity window (`validFrom` / `validUntil`), producing a permanent `https://github.com/hptbee/b3_tuvi/(pull|issues)/N#issuecomment-M` permalink.
2. **Commit the activated delegation record** in a reviewed PR to `origin/main` (e.g. `docs/planning/adoption/v2/OD-DEL-TIER1-01.delegation.json` + empty/clean `docs/planning/adoption/v2/OWNER_DELEGATION_REVOCATIONS.v1.json`) with:
   - `status: "ACTIVE"`
   - `owner.authorizationRef`: the exact `#issuecomment-M` or `#pullrequestreview-M` permalink
   - `owner.authorizationChannel`: `"COMMITTED_OWNER_DECISION_RECORD"`
   - `owner.recordedCommitSha`: the 40-hex commit SHA recording the Owner decision on `origin/main`
   - `reviewedConstraints.baseMainSha`: current verified `origin/main` 40-hex SHA
3. **Merge that Owner Decision PR first.** Only after that commit is an ancestor of `origin/main` can the staged executor run Stage 1 (`ADOPTION_PR`) through Stage 6 (`PUBLIC_RELEASE`) one stage at a time with independent verification and digest-bound `gemini-4-carbon-high` editorial reviews.

### Option B — Narrowed Single-Contract Delegation (e.g. `MDC-SUPBR/1` Batch C Only, `33 -> 41`)

- Before activating, narrow `allowedContractIds` to `["MDC-SUPBR/1"]`, `allowedDecisionKeys` to `["MDC-SUPBR/1#SUP-BR"]`, and `limits` to `{ "maxCellsPerCampaign": 8, "maxUnitsPerBatch": 12, "maxPrsPerRun": 3 }` using [`AUTHORITY_V2.scope-supbr.staged.json`](../MDC-SUPBR/AUTHORITY_V2.scope-supbr.staged.json) (`386034d602baa40815856b087407cbea43064b1e42bd33fb39e992dab9115b37`). Batch DE (`MDC-SUPSET/1`) and Batch K2 (`MDC-SUPGRP/1`) will then automatically evaluate to `OWNER_REQUIRED`.

### Option C — Reject Autonomous Delegation (Keep Manual 6-Step Choreography)

- Leave [`OD-DEL-TIER1-01.delegation.proposed.json`](./OD-DEL-TIER1-01.delegation.proposed.json) untouched at `status: "PROPOSED_NOT_OWNER_APPROVED"` (or delete/close the proposal) and follow the manual two-PR + manual stage triggers in [`OWNER_GITHUB_APPROVAL_INSTRUCTIONS.md`](../../../../engineering/release-preparation/supporting-wave15-authority-readiness/OWNER_GITHUB_APPROVAL_INSTRUCTIONS.md).

### Emergency Revocation & Rollback

- At any point after activation, appending `"OD-DEL-TIER1-01"` to `revokedDelegationIds` in `docs/planning/adoption/v2/OWNER_DELEGATION_REVOCATIONS.v1.json` (or setting `status: "REVOKED"`) immediately forces **`HARD_BLOCK` (`DELEGATION_REVOKED`)** across all remaining stages. See [`supporting-wave16-autonomous-pilot/README.md`](../../../../engineering/release-preparation/supporting-wave16-autonomous-pilot/README.md) and [`tier1-autonomous-pilot-dryrun.v1.json`](../../../../engineering/release-preparation/supporting-wave16-autonomous-pilot/tier1-autonomous-pilot-dryrun.v1.json) for deterministic verification of both revocation and expiry controls.
