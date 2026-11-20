# Batch P2 — Hỏa Tinh & Linh Tinh `phu_the` (`J2:597` / NAJ W1 `v2_f0006.jpg` L, `INERT`)

Deterministic preparation batch under the Antigravity `[Anti2]` 30 Supporting-Star Campaign (`supporting-thirty-campaign`).

- **Cells (`2` net-new):**
  1. `P2:hoa_tinh:phu_the:1` — `derived-juan2.txt:597` (`火星鈴星入廟加吉無刑，陷地刑克。`) + NAJ W1 `v2_f0006.jpg` L.
  2. `P2:linh_tinh:phu_the:1` — `derived-juan2.txt:597` (`火星鈴星入廟加吉無刑，陷地刑克。`) + NAJ W1 `v2_f0006.jpg` L.
- **Guardrails:**
  - Strict `CO_HOST_ONLY` pairing via `supgrp_cohost(["hoa_tinh", "linh_tinh"])` (`MDC-SUPGRP/1#SUP-GRP`).
  - Strict `FORBIDDEN_BRIGHTNESS_5` compliance: neither unit declares `MDC-SUPBR/1#SUP-BR` or invokes `op: "brightness"`; both fail closed on `BRIGHTNESS_NO_J2_TABLE:HOA_TINH_LINH_TINH` (`OD-SUPBR-EXT-01`).
- **Governance:** Both units stay `WITHHELD`, `NOT_REGISTERED`, `registeredInV3Release: false`, `interpretationAllowed: false`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`.
- **Files:**
  - [batch.v1.json](./batch.v1.json)
  - [build.mjs](./build.mjs)
  - [batch.test.mjs](./batch.test.mjs)
  - [derived-juan2.txt](../../../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt)
