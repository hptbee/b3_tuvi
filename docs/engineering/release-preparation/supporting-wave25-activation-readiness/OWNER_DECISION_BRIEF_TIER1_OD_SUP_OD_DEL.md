# Supporting-Star Wave 25 Owner Decision Brief — `OD-SUP-TIER1-01` & `OD-DEL-TIER1-01`

> [!IMPORTANT]
> **STRICTLY `INERT` / `WITHHELD` — ZERO LIVE AUTHORITY MUTATION OR OWNER CONSENT IMPLIED:**
> - `ownerAuthorized: false`, `releaseAuthorized: false`, `isPermissionToPublish: false`, `claimedReleasedDelta: 0`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`.
> - This brief prepares exact reviewed commits, pinned digests, two-PR adoption instructions, and remaining gates for Owner inspection. It does **not** record Owner consent, adopt any contract, or publish any unit.
> - Paired machine manifest: [`tier1-33-unit-submission-manifest.v1.json`](./tier1-33-unit-submission-manifest.v1.json) (`lfSha256`: `6a554c866399d52a349658dfe73ef61dc28184ecd95200baca294396f0190804`, `packageSha256`: `50a4cd3e90890a3c7840af52e41ef666274b1e5a14633082df713e7b06f4d18e`).
> - Paired census v2 reconciliation: [`successor.v2.json`](../supporting-wave19-canonical-948-census/successor.v2.json) (`lfSha256`: `cf0b21a577883ad369d174b4e12ebcf58e5cf0a5eb2520355c84ff917ec74076`, `packageSha256`: `1070ed03fed81582a8d7ebb33d76f17b9a261aada8e9f9d4ab46da07bf878d7e`).

---

## 1. Executive Summary & Decision Options

| Decision ID | Purpose | Status Today | Required While `LIVE_PRODUCTION_EXECUTION_TEMPORARILY_UNAVAILABLE`? | Conditional Outcome If Approved & Post-Gates Cleared |
| --- | --- | --- | --- | --- |
| `OD-SUP-TIER1-01` | Adopt `AUTHORITY_V2.scope-003` (`MDC-SUPBR/1#SUP-BR`, `MDC-SUPSET/1#SUP-{JI,SISHA,SHA}`, `MDC-SUPGRP/1#SUP-GRP`) via reviewed PR 1 + PR 2 base move | `PENDING_OWNER_DECISION` (`ownerAuthorized: false`) | **YES — sufficient on its own via manual reviewed PRs** | Unlocks domain layer for **24 pure-J2 cells / 33 atomic units** (`33 -> 57` conditional supporting ceiling after `33` fresh editorial approvals & source/rights disposition) |
| `OD-DEL-TIER1-01` | Optional bounded delegation for autonomous Tier-1 execution | `PROPOSED_NOT_OWNER_APPROVED` (`ownerAuthorized: false`) | **NO — optional companion only** (`adapters.js` hard-blocks `LIVE_PRODUCTION` with `LIVE_PRODUCTION_EXECUTION_TEMPORARILY_UNAVAILABLE`) | Bounded to max `24` cells / `23` units per batch / `6` PRs; remains `HARD_BLOCK` until Owner explicitly authorizes |

**Key live repository baseline (`origin/main` = `ef398e6382d982b92acfb20c4f3b52db01718263`):**
- Live V1 base: `57eee2073cd44fc8c19cfb8aad15f92f2804af3f`; live V2 base: `048371b397227c5c585fb26be3c106e1a71eddd7`.
- Live active supporting decision keys: `MDC-SUPCTX/1#SUP-EX1`, `MDC-SUPCTX/1#SUP-SOLO`, `MDC-SUPCTX/1#SUP-ZONE`.
- Live V3 counts ([`v3-release.v1.json`](../../../../backend/src/knowledge/v3Release/v3-release.v1.json)): `237/248` released (`203` Major + `34` Supporting units across `33` Supporting cells), `0` immediately eligible supporting units today without further Owner/editorial/rights gates.

---

## 2. Pinned Digests & Reviewed Commit Ancestry

### 2.1 Reviewed Commits & Ancestry
- `MDC-SUPBR/1`: commit `e0eb34cb597f4ebbaefdf042d1522f90fb807e3e` (PR `#682`).
- `MDC-SUPSET/1` & `MDC-SUPGRP/1`: commit `bc96447fabbbab7297505d3940e84c3a4d9cad56` (PR `#728`).
- Tier-1 pure-J2 remediation (`supporting-wave15-tier1-remediation`): commit `fa540f9b03fe6de5c1620ae3f8e876bb2c767c62` (PR `#928`).

### 2.2 Input Artifact Pins

| Artifact | Path | LF SHA-256 | `packageSha256` |
| --- | --- | --- | --- |
| Wave 25 Manifest | [`tier1-33-unit-submission-manifest.v1.json`](./tier1-33-unit-submission-manifest.v1.json) | `6a554c866399d52a349658dfe73ef61dc28184ecd95200baca294396f0190804` | `50a4cd3e90890a3c7840af52e41ef666274b1e5a14633082df713e7b06f4d18e` |
| Wave 24 Tier-1 (`#999`) | [`wave24-tier1-and-decisions.v1.json`](../supporting-wave24-tier1-and-decisions/wave24-tier1-and-decisions.v1.json) | `57cfbaa34c7f8b09148aa2a26e4128f8f5fddc9635455abd6459fc207094d7fd` | `13f276f9f8cd5bc10d5dbb87c4d1f879f36ccb7d61f81c97d4678ce49ce0e47b` |
| Wave 24 Quality (`#997`) | [`wave24-supporting-quality-and-cohorts.v1.json`](../supporting-wave24-quality-and-cohorts/wave24-supporting-quality-and-cohorts.v1.json) | `e9e6eab07b059a8598bee9fe5a72ff6d399c68834d449e423c2e52aad6cabad7` | `0b50abb95717421488a0376f84a64bfe486e9ebe41b585f422dcd5a5537171e9` |
| PR `#928` Pure-J2 v2 | [`tier1-pure-j2-editorial-remediated.v2.json`](../supporting-wave15-tier1-remediation/tier1-pure-j2-editorial-remediated.v2.json) | `1986da184d32d0c3c17a2215d5dc5e677b60d2aa5a25081dea9e3cc506e35ef8` | `17d279b9e90c4e1ea0d51fa66acc2ddf0cee263247fc75144aa99962b5575fb5` |
| PR `#928` Split-Regime v1 | [`tier1-split-regime-candidates.v1.json`](../supporting-wave15-tier1-remediation/tier1-split-regime-candidates.v1.json) | `565e249c7cc253f60732ea13c97435830eba92cd4982ac378bceba6a44732b9f` | `c132040610b0ef03df380ecd7994d9b00736922a22dd631e89a67192be762339` |
| Staged Scope-003 (6-key) | [`AUTHORITY_V2.scope-003.staged.json`](../../../planning/adoption/pending/MDC-SUP-ALL/AUTHORITY_V2.scope-003.staged.json) | `ac518d973767f01ee317d10917010ecbdcc72ea32e78d7ccb92f80ee1d34bdfb` | — |
| Staged `SUPBR` Adoption | [`SUPBR.adoption.v2.staged.json`](../../../planning/adoption/pending/MDC-SUPBR/SUPBR.adoption.v2.staged.json) | `62b5358e603d099bdc51341598e4b8cfb2d2cf62a94ace38fca8eb662cc1a8cd` | — |
| Staged `SUPSET` Adoption | [`SUPSET.adoption.v2.staged.json`](../../../planning/adoption/pending/MDC-SUPSET/SUPSET.adoption.v2.staged.json) | `56e6a0078d5f94f12409cb9db0ff75e1fd9306f1d89d1458cdac806d505bdebf` | — |
| Staged `SUPGRP` Adoption | [`SUPGRP.adoption.v2.staged.json`](../../../planning/adoption/pending/MDC-SUPGRP/SUPGRP.adoption.v2.staged.json) | `0af7b70a30d7b50ca8f0abe2c4ee86291ee78b83c25c17e6092e7c5024b8aeee` | — |
| Proposed Delegation | [`OD-DEL-TIER1-01.delegation.proposed.json`](../../../planning/adoption/pending/AUTONOMOUS-DELEGATION/OD-DEL-TIER1-01.delegation.proposed.json) | `714ca04ffd89ec5a94a1ba03a750f06871b0e8b036f3a51ee178ed6fdfd781a5` | — |
| Live V3 Release Catalog | [`v3-release.v1.json`](../../../../backend/src/knowledge/v3Release/v3-release.v1.json) | `d5488e8815143350df1ba66727da3d55f0dc73bade3a3c66d16d1b8d23fd685e` | — |

---

## 3. Exact Scope, Batch Ceiling (`33 -> 57`), and Hard Exclusions

- **Included Cohort (`24` pure-`J2` cells, `33` atomic units = `20` single-regime + `13` split-regime):**
  1. **Wave A / Batch C (`MDC-SUPBR/1#SUP-BR`):** `8` cells, `12` atomic units (`6` single + `6` split across `van_khuc:no_boc` [3] and `da_la:tai_bach` [3]) -> conditional `33 -> 41`.
  2. **Wave B / Batch DE (`MDC-SUPSET/1#SUP-{JI,SISHA,SHA}`):** `14` cells, `19` atomic units (`12` single + `7` split across `da_la:phuc_duc` [4] and `kinh_duong:thien_di` [3]; strictly `<= 23` unit batch limit) -> conditional `41 -> 55`.
  3. **Wave C / Batch K2 (`MDC-SUPGRP/1#SUP-GRP`):** `2` cells, `2` atomic units (`P2:van_khuc:huynh_de:1`, `P2:van_xuong:huynh_de:1`) -> conditional `55 -> 57`.
- **Anti-Partial-Coverage Guard (`4` bundled cells / `13` split units):** For `da_la:phuc_duc` (`4`), `kinh_duong:thien_di` (`3`), `van_khuc:no_boc` (`3`), and `da_la:tai_bach` (`3`), all siblings and `cellCoherenceGateDecisions` MUST release atomically all-or-none; releasing a partial split regime as full cell coverage is prohibited.
- **Explicit Exclusions (Do NOT activate under `OD-SUP-TIER1-01`):**
  - Wikisource `Batch K1` (`4` Khốc–Hư cells) — requires `GATE-RIGHTS-WIKISOURCE-02`.
  - NAJ `W1` plate-gated `HW-02` (`luu_nien_van_tinh:menh`) & `HW-06` (`van_xuong:phuc_duc`) — requires `GATE-PLATE-NAJ-03` human paleographic sign-off.
  - Unadopted/deferred contracts: `MDC-SUPCTX/1#SUP-XIANGSHENG` (`S4`), `MDC-D2/1`, `MDC-D4/1`, `MDC-D5/1`, `MDC-D7/1`, `Q1-COSTAR-MAJOR-TAIL`.
  - All `25` Wave 24 audited drafts (`15` defective, `4` partial, `2` prose-faithful school-isolated, `2` pass-fidelity pending governance, `2` pass with cell-bundle caveat), `6` Wave 18 source-ready cells (no forced publication), `184` gated cells (`187` active units), `44` Wanli 1607 school-matrix records, `184` barred cells (`171` Tân Biên + `12` KV Pt-2 + `1` KV Pt-4), and `8` quarantined cells.

---

## 4. Manual Two-PR Adoption Path & Remaining Release Gates

Because [`adapters.js`](../../../../backend/src/knowledge/semantics/autonomousAuthority/adapters.js) enforces `LIVE_PRODUCTION_EXECUTION_TEMPORARILY_UNAVAILABLE` across all 6 autonomous stages, **manual reviewed PRs are the active execution path** once the Owner posts an explicit GitHub Issue/PR decision comment (`https://github.com/hptbee/b3_tuvi/(pull|issues)/<N>#issuecomment-<M>`):

1. **PR 1 (Adoption & Scope Pinning, keeping `V3_DOMAIN_AUTHORITY_V2_BASE` unchanged):**
   - Materialize [`AUTHORITY_V2.scope-003.staged.json`](../../../planning/adoption/pending/MDC-SUP-ALL/AUTHORITY_V2.scope-003.staged.json) (use the 6-key format; never legacy 9-key templates) and `{SUPBR,SUPSET,SUPGRP}.adoption.v2.json` under `docs/planning/adoption/v2/`.
   - Append the 4 new SHA-256 entries to `adoptionPins.v2.json` and update [`authorityV2.js`](../../../../backend/src/knowledge/semantics/domainContracts/authorityV2.js) (`V2_SCOPE_EXTENSIONS`) + [`v3Inputs.js`](../../../../backend/src/knowledge/v3Release/v3Inputs.js) (`V3_V2_SCOPE_EXTENSIONS`).
   - Keep `V3_DOMAIN_AUTHORITY_V2_BASE` unchanged at `048371b397227c5c585fb26be3c106e1a71eddd7`.
2. **PR 2 (Base-Move Activation):**
   - Branched strictly off `<PR1_MERGE_SHA>`, advance `V3_DOMAIN_AUTHORITY_V2_BASE` in [`v3Runtime.js`](../../../../backend/src/knowledge/v3Release/v3Runtime.js) to `<PR1_MERGE_SHA>`.
3. **Post-Adoption Gates Remaining Before Any Unit Reaches `released`:**
   - Register `V3_DECISION_FOR_BLOCKER` mappings and `WITHHELD` unit payloads in [`v3Inputs.js`](../../../../backend/src/knowledge/v3Release/v3Inputs.js).
   - Issue **33 fresh digest-bound `gemini-4-carbon-high` editorial approvals** (`b3-release-policy/3`, [`OD-REV-DEFAULT-AGY-01`](../../../planning/adoption/OD-REV-DEFAULT-AGY-01.decision.md)); current approved count is `0/33`.
   - Record explicit Owner/governance disposition for `sourceAuthentication` (`UNRESOLVED`) and `rights` (`GATE-RIGHTS-IZTRO-01`, `UNRESOLVED`).
   - Pass anti-partial-coverage sibling coherence checks on all 4 split cells.

---

## 5. Workstream E: `M3:menh:that_sat:19`, CT13 Prioritization, and W21 Backup Isolation

### 5.1 `M3:menh:that_sat:19` Candidate (`#931`) & `M3:menh:liem_trinh:09` Invariance
- Staged `#931` candidate ([`that-sat-19-revisions-32-candidate.v1.json`](../chinhtinh-wave15-that-sat-19/that-sat-19-revisions-32-candidate.v1.json), `lfSha256`: `20e3b2853f343b3864a979fcffd93c197a7603482b4f7c9cad8e73d5439f0e8e`; assignable to the next contiguous `REVISIONS-N.json` slot upon activation since `REVISIONS-32..33` landed `V3-QA-11..26`) has `candidateContentDigest = 2fff637ebaad0e170834cdc7e5b3f2f9d83a97766d3490ae8ee3b1e5900b6616` and addresses all 5 Low editorial findings; it remains **unmerged/not staged in live `revisions/`** awaiting Owner & Round-2 `gemini-4-carbon-high` activation.
- Isolated opt-in channel [`wave2ThatSat19IsolatedSuccessor.js`](../../../../backend/src/knowledge/semantics/interpretationV3/wave2ThatSat19IsolatedSuccessor.js) (handoff [`wave16-that-sat-19-isolated-handoff.v1.json`](../chinhtinh-wave16-isolated-loader/wave16-that-sat-19-isolated-handoff.v1.json), `lfSha256`: `c32aaa4a54abdc2ed7885fcbdc0351e7580d2a5de04a21ba39f0ef9f71032b3d`) keeps frozen `wave2-*` untouched and preserves **`0/237` digest drift** on `M3:menh:liem_trinh:09` (`v3u-TTM6bWVuaDpsaWVtX3RyaW5oOjA5`, `18991308b0b8648931ee1171340e8495dee2d497ce0f0e6e62c167eccfcd4e9b`). Conditional activation yields `+0` distinct Major cells (`155/168` unchanged) and `+1` Mệnh unit (`203 -> 204`).

### 5.2 CT13 Owner/Human Decision Prioritization (`13` Missing Major Cells: `5` Contextual vs `8` No-New-Primary)
- **Tier A — `5` Newly Contextualized Cells (Zero Overclaiming Policy):**
  - `huynh_de:thai_duong`, `tu_tuc:thai_duong`, `tat_ach:thai_duong` (`OD-CT13-01`: extending `MDC-P2BR/1#P2-BR-DN`; `tat_ach:thai_duong` also awaits `D3-HUA-AGREE` + human punctuation check on `v2_f0012.jpg`).
  - `phuc_duc:thien_luong`, `tat_ach:thien_luong` (`OD-CT13-06`: absent own-entry in `J2/W1/1607`; Vol. 1 Q&A supplies global/trine context only, never palace-specific primary proof).
  - *Rule enforced:* Every contextual capture (`palaceSpecificSupportOverclaimed: false`) is kept strictly distinct from palace-specific primary evidence.
- **Tier B — `8` Cells Lacking New Primary Passages (`OD-CT13-02..06`):**
  - `phu_the:thai_am` (`OD-CT13-02`, W1 frame 5/6 typo check), `phu_the:thien_phu` (`OD-CT13-03`, `W1-R09/R10`), `thien_di:liem_trinh` (`OD-CT13-04`, `v2_f0015` + mortality guard), `quan_loc:thien_dong` & `thien_di:thien_phu` (`OD-CT13-05`, `HQ-01` & `W1-J4` human plate sign-off -> quick `+2` after human verification), plus `tai_bach:that_sat`, `dien_trach:that_sat`, `tat_ach:tham_lang` (`OD-CT13-06` Option A `163/168` strict J2 ceiling vs Option B `166/168` J1 Q&A).

### 5.3 Five W21 Alternative-Source Records on Released Cells
- `kiep_sat:menh`, `kiep_sat:tat_ach`, `thai_tue:menh`, `thien_khong:menh` (also 1607 placement conflict), and `tuong_quan:menh` remain **`SEPARATE_RESEARCH_ALTERNATIVE`** (`rejectDropInReplacement: true`, `replacementSpecsAuthorized: 0`), preserving live released V3 digests untouched.
