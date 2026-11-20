# Batch P1 — Kình Dương & Đà La (`huynh_de`, `phu_the`, `tu_tuc`, J2 `INERT`)

Deterministic preparation batch under the Antigravity `[Anti2]` 30 Supporting-Star Campaign (`supporting-thirty-campaign`).

- **Cells (`6` net-new):**
  1. `P2:kinh_duong:huynh_de:1` — `derived-juan2.txt:572` + NAJ W1 `v2_f0004.jpg` Vol. 2 卷之四 兄弟 R col 10 (`w1-j4-huynh_de-kinh_da`).
  2. `P2:da_la:huynh_de:1` — `derived-juan2.txt:572` + NAJ W1 `v2_f0004.jpg` Vol. 2 卷之四 兄弟 R col 10 (`w1-j4-huynh_de-kinh_da`).
  3. `P2:kinh_duong:phu_the:1` — `derived-juan2.txt:596` (all host-present valid branches remain fail-closed `UNRESOLVED` on `COSTAR_RELATION_SCOPE` / `OD-P3-COSTARS`).
  4. `P2:da_la:phu_the:1` — `derived-juan2.txt:596` (all host-present valid branches remain fail-closed `UNRESOLVED` on `COSTAR_RELATION_SCOPE` / `OD-P3-COSTARS`).
  5. `P2:kinh_duong:tu_tuc:1` — `derived-juan2.txt:628` (carries mandatory `OD-H5` `J2:601` + `MDC-P2SETS/1` `J2:604` notices).
  6. `P2:da_la:tu_tuc:1` — `derived-juan2.txt:628` (carries mandatory `OD-H5` `J2:601` + `MDC-P2SETS/1` `J2:604` notices).
- **Group Isolation:** `SUPGRP_NEVER_COHOST_PAIRS` explicitly forbids pairing `kinh_duong` and `da_la` via `supgrp_cohost`; each entry is modeled as an individual star-in-palace unit.
- **Governance:** All `6` units stay `WITHHELD`, `NOT_REGISTERED`, `registeredInV3Release: false`, `interpretationAllowed: false`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`.
- **Files:**
  - [batch.v1.json](./batch.v1.json)
  - [build.mjs](./build.mjs)
  - [batch.test.mjs](./batch.test.mjs)
  - [derived-juan2.txt](../../../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt)
  - [primary-passage-collations.json](../../../../classical-source-research/historical-editions-witness-v1/primary-passage-collations.json)
