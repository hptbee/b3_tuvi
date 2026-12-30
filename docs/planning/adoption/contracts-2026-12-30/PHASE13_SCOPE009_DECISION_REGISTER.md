# Phase 13B — `AUTHORITY_V2` Scope-009 Decision Register (`P13B-01`..`P13B-07`, Commit 1 of 2)

- **Pre-Adoption Baseline (`origin/main`):** `6400db6503a9a2b5ae59748a19b5292aff7e6d5c` (post PR `#1196` Phase 13 plan, PR `#1197` Phase 13A baseline eval, PR `#1198` Phase 13H/13K synthesis UI)
- **Active Authority Before Scope-009 (`74` active keys; `80` registered `ALL_DECISION_KEYS`):**
  - `AUTHORITY_V1` (`V3_DOMAIN_AUTHORITY_BASE = 57eee2073cd44fc8c19cfb8aad15f92f2804af3f`): **`2` keys** (`MDC-D8/1#D8-REG`, `MDC-D8A/1#D8A-SOLO`)
  - `AUTHORITY_V2` (`V3_DOMAIN_AUTHORITY_V2_BASE = a4d1dd919f99771bd0484d9f01517e79edc9de9e`): **`72` keys** across `genesis` + `scope-001..008`
- **Net-New Scope-009 Registration (`5` contracts, `12` globally unique keys, `ALL_DECISION_KEYS: 80 -> 92`; `0` active in Commit 1):**
- **Delegation Authority:** [`OD-DEL-CARBON-PHASE13-01`](../OD-DEL-CARBON-PHASE13-01.decision.md) (`OWNER-DELEGATION-2026-12-30`, `AI_DELEGATED_DOMAIN_DECISION`, Owner written Antigravity chat instruction 2026-12-30 tracked on [Issue #1149](https://github.com/hptbee/b3_tuvi/issues/1149)).
- **Paired Independent `gemini-4-carbon-high` Sessions (`4` disjoint conversations):**
  - **Batch A (`MDC-SCOPE009-FORM/1`, `5` keys, `13` remaining Category-C formations):**
    - `PRIMARY_ANALYSIS`: [`PHASE13-SCOPE009-FORM.primary-analysis.md`](../records-2026-12-30/PHASE13-SCOPE009-FORM.primary-analysis.md) (`conversationId: 883f7c11-37ac-4192-92a0-9fa1314b8f9a`, `agentId: a94b4b309a691d957`, `transcriptJsonlSha256: f58dbe9c80157c872c33b7824c881fc2a16ab24e61a7592b5d62c62b7cf6d8a5`)
    - `INDEPENDENT_ADVERSARIAL_REVIEW`: [`PHASE13-SCOPE009-FORM.adversarial-review.md`](../records-2026-12-30/PHASE13-SCOPE009-FORM.adversarial-review.md) (`conversationId: 0fadbef7-b8da-4d6d-a07d-8d169c2c1357`, `agentId: ae188a6e09205c6aa`, `transcriptJsonlSha256: 13dab52f0e77884ffbd992918d87394720d2e7c33ee3380a906e79a569d8d165`)
  - **Batch B (`MDC-LEVELC-MAJOR/2`, `MDC-MENH-RULE-E-NONNET/1`, `MDC-P2BR-DN-EXT/1`, `MDC-CT13-06-J1-SUP/1`, `7` keys):**
    - `PRIMARY_ANALYSIS`: [`PHASE13-SCOPE009-CONTRACTS.primary-analysis.md`](../records-2026-12-30/PHASE13-SCOPE009-CONTRACTS.primary-analysis.md) (`conversationId: c756eff2-3076-4385-8741-cb3ea950c74a`, `agentId: a778130b6f994671a`, `transcriptJsonlSha256: 56490db83772442a22fa404b52093dd462fb29b6e5ffb7146e06b5d97c207954`)
    - `INDEPENDENT_ADVERSARIAL_REVIEW`: [`PHASE13-SCOPE009-CONTRACTS.adversarial-review.md`](../records-2026-12-30/PHASE13-SCOPE009-CONTRACTS.adversarial-review.md) (`conversationId: d8041991-2038-4aa3-9733-00949897e645`, `agentId: a474f78c0e8d4e9b5`, `transcriptJsonlSha256: 1ba1bdfe3f561d34465cc0470f831f88bc3fb609a4a09509aaa26f68503d6576`)

---

## 1. Five-Contract Scope-009 Register (`12` Net-New Globally Unique Keys)

| # | Contract ID | `adoptionName` | `decisionId` | Net-New Keys | Adversarial Verdict | Binding Scope Summary |
| :-: | :--- | :--- | :--- | ---: | :---: | :--- |
| **1** | [`MDC-SCOPE009-FORM/1`](./DECISION_CONTRACT_SCOPE009_FORM_V1.md) | `SCOPE009-FORM` | `SCOPE009-FORM-DFR/1` | `5` | `AGREE + 6 NARROWINGS (A-CORR-01..06)` | `#S9-HOIHOP-TPTC`, `#S9-PREFACE-BREAKERS`, `#S9-BARE-LOC-TON`, `#S9-MULTI-SCHOOL-CONTESTED`, `#S9-COMBO19-MENH-ANCHOR`. Strictly **`8 ADOPT`** in additive `SCOPE009_DEFINITION_PROFILES` vs **`5 KEEP FAIL-CLOSED`** (`FD-01`, `FD-P3-27`, `W3-GATED-04-DINGGUI-01`, `FD-P3-25`, `W3-DISP-24-DINGFU_02`); `SCOPE006_DEFINITION_PROFILES` (`29`) untouched. |
| **2** | [`MDC-LEVELC-MAJOR/2`](./DECISION_CONTRACT_LEVELC_MAJOR_V2.md) | `MAJ-LEVELC-V2` | `MAJ-LEVELC-DFR/2` | `4` | `NARROW` | `#OD-MAJ-FALLBACK-01`, `#OD-MAJ-FALLBACK-PEER-01`, `#OD-MAJ-FALLBACK-CLEANROOM-01`, `#OD-MAJ-FALLBACK-NEGCTRL-01`. Pure zero-I/O `v3Policy.js` per-cell `:1` complement gate + `v3Runtime.js` 4-key `AUTHORITY_V2` gate; `P2:thien_phu:phu_the:2` stays `WITHHELD` across PR A & PR B (`claimedReleasedDelta === 0`). |
| **3** | [`MDC-MENH-RULE-E-NONNET/1`](./DECISION_CONTRACT_MENH_RULE_E_NONNET_V1.md) | `MENH-RULE-E-NONNET` | `MENH-RULE-E-NONNET-DFR/1` | `1` | `NARROW + PARTIAL OVERRIDE` | `#OD-MENH-RULE-E-NONNET-01`. Strict 5-invariant `(I1)`–`(I5)` transitive co-serving closure (`CO_RELEASED_PEERS_REQUIRED`, zero dual-disclosure-only bypass for unreleased peers); `P2M3:pha_quan:menh:25` and `OD-PP-1` rejected units stay fail-closed. |
| **4** | [`MDC-P2BR-DN-EXT/1`](./DECISION_CONTRACT_P2BR_DN_EXT_V1.md) | `P2BR-DN-EXT` | `P2BR-DN-EXT-DFR/1` | `1` | `NARROW (3-Palace)` | `#OD-P2BR-DN-TY-NGO-3PAL-01`. Strictly **`{phu_the, dien_trach, phu_mau}`** (`quan_loc` excluded; `0/144` `MATCH` on `J2:740` `['M']`), `Tý`/`Ngọ` ONLY (`0` change to 10 intermediate hours `DN_BOUNDARY_OPEN`), forbids `['M'] -> ['M','V']` inflation. |
| **5** | [`MDC-CT13-06-J1-SUP/1`](./DECISION_CONTRACT_CT13_06_J1_SUP_V1.md) | `CT13-06-J1-SUP` | `CT13-06-J1-SUP-DFR/1` | `1` | `OVERRIDE (ID + 5 Clean Groups)` | `#OD-J1-IZTRO-SUP-EXCERPTS-01`. Distinct supporting-only ID keeping `j1-contract-proposal.v1.json` (`MDC-CT13-06-J1/1`) byte-identical & `INERT`; strictly `5` clean clause groups (`7` per-star supporting units); holds `羊陀守疾厄`, `紫府祿權`, `紫府吉星同垣`, `歌曰`, `左右會於紫府`, `紅鸞差逢貪宿`, `玄媼三宮`, `刑殺守子宮` `UNRESOLVED`. |

---

## 2. Nine Non-Delegable External Holds & Two-PR Boundary Preserved

- Preserved 100% unchanged: `Q-BR-01a`, `DN_BOUNDARY_OPEN` (`10` intermediate hours), `OD-SUPBR-EXT-01`, `OD-SUP-KV-01`, `OD-SUP-QUANTITY-01`, `B3-ADJ-v1-016`, `GATE-PLATE-NAJ-03` (`expertVerified: false`), `OD-RIGHTS-WIKISOURCE-02` (`rights: "UNRESOLVED"`), `OD-SRC-TB-01`, `GATE-HIST-AUTH-04` (`sourceAuthentication: "UNRESOLVED"`), absent `J1 問天梁`, `M0`/`M1` `DEFERRED`, `Docker` `DEFERRED`.
- **Two-PR Authority Boundary:** Commit 1 registers contracts, JSON specs, paired Carbon High reviews, `OD-DEL-CARBON-PHASE13-01.decision.md`, and inert `contracts.js` / `d245Contracts.js` / `d2FormationAuthority.js` registrations. Commit 2 (after the real Issue `#1149` audit-trail comment citing Commit 1's SHA) adds `AUTHORITY_V2.scope-009.json`, `*.ai-delegated.v2.json`, `delegatedDecision.js`, `authorityV2.js`, and `adoptionPins.v2.json` while keeping `V3_DOMAIN_AUTHORITY_V2_BASE = a4d1dd91...` unchanged (`claimedReleasedDelta === 0`). Base-Move PR B advances `V3_DOMAIN_AUTHORITY_V2_BASE` strictly after PR A merges (`74 -> 86` active keys, `claimedReleasedDelta === 0`).
