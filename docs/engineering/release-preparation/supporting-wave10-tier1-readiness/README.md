# Supporting-Star Wave 10 — Tier-1 Readiness & Corrected 178-Cell Roadmap

> **Strict Governance Lock (`INERT_PREPARED_RELEASE_PACKS`):** `publication: "WITHHELD"`, `registeredInV3Release: false`, `interpretationAllowed: false`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`.
> Nothing in this directory adopts a domain contract, activates a runtime leaf, authenticates a source, clears edition rights, approves editorial prose, or publishes a V3 interpretation.

---

## 1. Purpose & Baseline Anchor

- **Anchored Baseline:** `origin/main` `13a2bfbfcf07a13af586032cbba0822914158df4` (after Wave 7.6 `PR #872`, Anti 3 / Codex `PRs #873–#888`, and Anti 1 `PR #889`).
- **Live Authority State:**
  - `V3_DOMAIN_AUTHORITY_BASE`: `57eee2073cd44fc8c19cfb8aad15f92f2804af3f`
  - `V3_DOMAIN_AUTHORITY_V2_BASE`: `048371b397227c5c585fb26be3c106e1a71eddd7`
  - Active supporting keys (`3/9`): `MDC-SUPCTX/1#SUP-EX1`, `#SUP-ZONE`, `#SUP-SOLO`
  - Inactive Tier-1 & extended keys (`6/9`): `MDC-SUPBR/1#SUP-BR`, `MDC-SUPSET/1#SUP-JI/#SUP-SISHA/#SUP-SHA`, `MDC-SUPGRP/1#SUP-GRP`, `MDC-SUPCTX/1#SUP-XIANGSHENG`
- **Live Release Totals:** **`237/248` V3 `RELEASED`** (`11` `WITHHELD`), **`155/168` Chính Tinh cells**, **`33/948` Phụ Tinh cells** (`34/35` supporting contextual units `RELEASED`, `1` `WITHHELD` `P2:loc_ton:dien_trach:1`). Zero (`0`) net-new Supporting-Star cells (>33/948) are eligible for registration or release without explicit Owner domain adoption.

---

## 2. Generated Artifacts (`--write` / `--check`)

Run `node docs/engineering/release-preparation/supporting-wave10-tier1-readiness/build-tier1-release-packages.mjs --check` to verify LF-only byte determinism and `packageSha256` self-digests:

| Artifact | Scope & Subgroups | Clean Cells | Canonical Numeric Controls | Separated / Gated Out | LF SHA-256 |
| --- | --- | :---: | :---: | --- | --- |
| [`tier1-supbr-batch-c.v1.json`](./tier1-supbr-batch-c.v1.json) | `C_SUPBR_CLEAN_J2` (`MDC-SUPBR/1#SUP-BR`) | **8** (`33 -> 41`) | **33** (`0` live `MATCH`; `8/8` simulated `MATCH`) | `0` | `665c58cfbfc0896c28781ddc50c9c30787b734ce0e80b82dc77201054245a543` |
| [`tier1-supset-batch-de.v1.json`](./tier1-supset-batch-de.v1.json) | `DE-1` `10` `SUPSET`-only + `DE-2` `4` Trio `SUPSET+SUPBR`; removes `14` legacy `"quy ước đề xuất"` draft strings via additive editorial overlay | **14** (`+10` standalone without `SUPBR`, `+14` with `SUPBR` -> `41 -> 55`) | **62** (`0` live `MATCH`; `10/14` standalone simulated, `14/14` w/ `SUPBR`) | **2 units (`1` cell, `DE-3`):** `P2:thien_ma:phu_the:1,:2` (`HW-06`) | `afe581ddf42fa946263ff10da2765ea23e7d584896a552e73a41af5a260d1588` |
| [`tier1-supgrp-batch-k.v1.json`](./tier1-supgrp-batch-k.v1.json) | `K1` `4` Khốc–Hư (`J1`) + `K2` `2` Xương–Khúc (`J2`) | **6** (`55 -> 61`, `+6` independent of `SUPBR`/`SUPSET`) | **30** (`0` live `MATCH`; `6/6` simulated `MATCH`) | **1 unit (`K3`):** `P2:van_khuc:phuc_duc:1` (`HW-02` + W1 scope) | `b3535a7760733042cd3a78d23468496c3ef342c129c54018731e161d151bb55c` |
| [`supporting-150-corrected-roadmap.v1.json`](./supporting-150-corrected-roadmap.v1.json) | Topologically corrected `178`-cell progression across all 8 governance states + missing blocker specs | **178** (`33` released + `145` inert/blocked) | `518` total pipeline controls | `0` net-new eligible without Owner rulings | `deb3e5f2114696e3da7a44348098e212de4bd1ab5cc8e2e5a90c54610b38885c` |

---

## 3. Topological Corrections Established Over Legacy `optimizer` v1

1. **`TOPO-FIX-01-STAGE2-SUPSET`:** `owner-decision-efficiency-150.v1.json` ordered `Stage 2` (`HW-02`/`HW-06`: `thien_ma:phu_the`, `van_khuc:phuc_duc`, `+2 -> 43`) before `Stage 3` (`MDC-SUPSET/1`). Both cells depend on `MDC-SUPSET/1#SUP-JI` (`thien_ma:phu_the:1` also needs `#SUP-SISHA`/`#SUP-SHA`; `van_khuc:phuc_duc:1` also needs `SUP-BR` + W1 restoration scope). Ordering pure-J2 Tier-1 packages cleanly gives **`33 -> 41 (SUPBR) -> 55 (SUPSET) -> 61 (SUPGRP) -> 63 (HW-02/HW-06)`**, matching [`supporting-150-owner-path.mjs`](../../../../scripts/qa/supporting-150-owner-path.mjs) Option 1 (`conditionalCeiling: 61`, `28` `recordedSourcePolicyEligible` additions, `0` cells lacking a recorded positive control).
2. **`TOPO-FIX-02-S4-XIANGSHENG-DEADLOCK`:** `AUTHORITY_V2.scope-002.json` already declared `MDC-SUPCTX/1` (`["SUP-EX1", "SUP-ZONE", "SUP-SOLO"]`), and [`authorityV2.js`](../../../../backend/src/knowledge/semantics/domainContracts/authorityV2.js) (`parseV2ScopeExtension`) forbids duplicate `contractId` declarations across extensions. Staged [`AUTHORITY_V2.scope-003.staged.json`](../../../planning/adoption/pending/MDC-SUP-ALL/AUTHORITY_V2.scope-003.staged.json) omits `MDC-SUPCTX/1` so Tier-1 contracts (`SUPBR`, `SUPSET`, `SUPGRP`) adopt cleanly today without reopening `S4`; activating `SUP-XIANGSHENG` later requires choosing between Option A (`MDC-SUPCTX-S4/1`) or Option B (loader amendment).
3. **`TOPO-FIX-03-D7-LN1-NON-UNLOCK`:** Enforces [`DAU-QUAN-NATAL-VS-ANNUAL-D7.spec.v1.json`](../../../planning/adoption/pending/WAVE8-SUPPORTING-BLOCKERS/DAU-QUAN-NATAL-VS-ANNUAL-D7.spec.v1.json) (`d7Ln1NonUnlockLock`): adopting `MDC-D7/1#D7-LN1` unlocks **0/11** Batch P4 Đẩu Quân cells without a separate `DAU-QUAN-NATAL-VS-ANNUAL` / `NGUYET_HAN` boundary contract and `OD-SRC-TB-01` separation on `P2:dau_quan:quan_loc:1`.

---

## 4. Next Steps & Decision Pack

- See [`OWNER_DECISION_PACKAGE_TIER1_AND_EXTENDED.md`](./OWNER_DECISION_PACKAGE_TIER1_AND_EXTENDED.md) (`§§ 1–6`) for the Wave 13 Carbon-led comprehensive decision review (`OD-SUP-TIER1-01`), draft Owner adoption block updated to `bce34b376faf34093d58dc94b6ac13a20f3600ce`, standalone `HW-02`/`HW-06` human verification checklist, `S4: SUP-XIANGSHENG` resolution options, and the extended `63 -> 127 -> 138 -> 150 -> 178` blocker roadmap.
- Run [`supportingWave10Tier1Readiness.test.mjs`](../../../../backend/test/supportingWave10Tier1Readiness.test.mjs) and [`supportingTier1ActivationReadiness.test.mjs`](../../../../backend/test/supportingTier1ActivationReadiness.test.mjs) to verify preflight parity, fail-closed live authority, and simulated Tier-1 evaluations.

---

## 5. Wave 13 Carbon-Led Decision Review & Readiness Proof (`OD-SUP-TIER1-01`)

- **Deterministic Review Artifact:** [`od-sup-tier1-01-carbon-review.v1.json`](./od-sup-tier1-01-carbon-review.v1.json) (`status: "AWAITING_OWNER_DECISION"`, `ownerAuthorized: false`, `publication: "WITHHELD"`), generated and verified by [`build-carbon-decision-review.mjs`](./build-carbon-decision-review.mjs) (`--check`) and [`supportingWave13CarbonDecisionReview.test.mjs`](../../../../backend/test/supportingWave13CarbonDecisionReview.test.mjs).
- **Consolidated Carbon High Verdict:** **`ADOPT_AS_PROPOSED`** independently for `MDC-SUPBR/1` (`S1`), `MDC-SUPSET/1` (`S1–S3`), and `MDC-SUPGRP/1` (`S1`) via 6-key `AUTHORITY_V2.scope-003.staged.json`, preserving `0` automatic V3 releases (`33/948` -> `57/948` pure-`J2` registration-ready post-adoption, with `4` `Batch K1` `WS-CONTRIB` cells `57 -> 61/948` gated on `GATE-RIGHTS-WIKISOURCE-02` + `v3Inputs.js` `namedStars()` extension).
