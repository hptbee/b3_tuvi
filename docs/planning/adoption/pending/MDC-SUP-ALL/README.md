# Turnkey Batch Package: `MDC-SUP-ALL` (Combined Adoption of `MDC-SUPCTX/1`, `MDC-SUPBR/1`, `MDC-SUPGRP/1`, `MDC-SUPSET/1`)

> **Status:** `INERT_STAGED_PENDING_OWNER_INSTRUCTION` (`DRAFT_PENDING_LEAD_SELECTION`).
> Nothing in this folder activates any domain contract, adopts any decision, or clears editorial release gates. Under `AUTHORITY_V2`, activation requires an explicit Owner comment (e.g. `OD-SUP-ALL-01` in [OWNER_DECISION_MASTER_INDEX.md](../OWNER_DECISION_MASTER_INDEX.md#L138-L147)) followed by a reviewed PR pinning `AUTHORITY_V2.scope-002.json` (or `scope-003.json`), materialized V2 adoption records, `adoptionPins.v2.json`, and `V3_DOMAIN_AUTHORITY_V2_BASE`.

## 1. Package Files
- [AUTHORITY_V2.scope-002.staged.json](./AUTHORITY_V2.scope-002.staged.json) — Exact `b3.domain-authority-v2-scope-extension/1` 6-key staged scope extension adding all four supporting contracts (`MDC-SUPCTX/1`, `MDC-SUPBR/1`, `MDC-SUPGRP/1`, `MDC-SUPSET/1`). Fails closed under `parseV2ScopeExtension` until `<OWNER_*>` placeholders are replaced by an Owner permalink.
- [unlock-simulation-wave15.json](./unlock-simulation-wave15.json) — Full **16-subset simulation** computed over all **`99` prepared cohorts across `94` distinct cells** (`81` `SOURCE_READY` + `11` `BLOCKED_WITH_EVIDENCE` `SUPGRP` + `1` `REGISTERED_WITHHELD` `loc_ton:dien_trach` + `1` `RELEASED` sibling `dia_kiep:menh`).

## 2. Reconciled Baseline Progression (`#730` -> `#735`/`#737` -> Wave 15)
- **Empirical Research Ceiling Preserved:** `473/948` `SOURCE_RESEARCHED`, `475` `NO_SOURCE` (`corpusExhaustedAtCurrentBaseline: true`, `0` fabricated cells).
- **Prepared Cohorts Trajectory:** Wave 13 (`49` cohorts / `47` cells) -> `#735`/`#737` Wave 14 (`87` cohorts / `82` cells, preparing all `5` triple-actionable `HANDOFF_ANTI_2_WAVE3.md` cells: `kinh_duong:thien_di`, `da_la:phuc_duc`, `da_la:no_boc`, `da_la:thien_di`, `van_khuc:tat_ach`) -> **Wave 15 (`99` cohorts / `94` distinct cells, `81/99` `SOURCE_READY`)**.
- **Prerequisite Closure Verified:** Adopting `MDC-SUPSET/1` without `MDC-SUPCTX/1#SUP-ZONE` yields **`0/99` (`0` cells)** under `closeDecisions()`.

## 3. 16-Subset Unlock Simulation Summary (Observed Counts)

| Subset | Adopted Contracts | Effective Keys (`closeDecisions`) | Gate-Unlocked Cohorts / Cells | Positive-Match Cohorts / Cells | Fail-Closed Extra-Unresolved |
| :---: | --- | :---: | :---: | :---: | :---: |
| `0` | None (`[]`) | `0` | `0 / 0` | `0 / 0` | `0` |
| `1` | `SUPCTX` | `4` | `30 / 29` | `21 / 20` | `9` |
| `2` | `SUPBR` | `1` | `5 / 5` | `4 / 4` | `1` |
| `3` | `SUPCTX + SUPBR` | `5` | `45 / 44` | `31 / 30` | `14` |
| `4` | `SUPGRP` | `1` | `4 / 4` | `4 / 4` | `0` |
| `5` | `SUPCTX + SUPGRP` | `5` | `40 / 39` | `27 / 26` | `13` |
| `6` | `SUPBR + SUPGRP` | `2` | `9 / 9` | `8 / 8` | `1` |
| `7` | `SUPCTX + SUPBR + SUPGRP` | `6` | `55 / 54` | `37 / 36` | `18` |
| `8` | `SUPSET` alone (dropped by `closeDecisions`) | `0` | `0 / 0` | `0 / 0` | `0` |
| `9` | `SUPCTX + SUPSET` | `7` | `67 / 64` | `36 / 33` | `31` |
| `10` | `SUPBR + SUPSET` | `1` (`SUP-BR` only) | `5 / 5` | `4 / 4` | `1` |
| `11` | `SUPCTX + SUPBR + SUPSET` (Trio) | `8` | **`87 / 84`** (`81` `SOURCE_READY`, `5/5` Handoff Trio `MATCH`) | `51 / 48` | `36` |
| `12` | `SUPGRP + SUPSET` | `1` (`SUP-GRP` only) | `4 / 4` | `4 / 4` | `0` |
| `13` | `SUPCTX + SUPGRP + SUPSET` | `8` | `79 / 74` | `42 / 39` | `37` |
| `14` | `SUPBR + SUPGRP + SUPSET` | `2` | `9 / 9` | `8 / 8` | `1` |
| `15` | **`MDC-SUP-ALL` (All 4 Contracts)** | **`9`** | **`99 / 94`** (`81` `SOURCE_READY` + `11` `BLK` + `1` `WH` + `1` `REL`) | **`57 / 54`** | **`42`** |
