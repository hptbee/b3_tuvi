# Batch P2 — Hỏa Tinh & Linh Tinh `phu_the` (`J2:597` / NAJ W1 `v2_f0006.jpg` L, `INERT`)

Deterministic preparation batch under the Antigravity `[Anti2]` 30 Supporting-Star Campaign (`supporting-thirty-campaign`).

- **Cells (`2` net-new):**
  1. `P2:hoa_tinh:phu_the:1` — `derived-juan2.txt:597` (`火星鈴星入廟加吉無刑，陷地刑克。`) + NAJ W1 `v2_f0006.jpg` L.
  2. `P2:linh_tinh:phu_the:1` — `derived-juan2.txt:597` (`火星鈴星入廟加吉無刑，陷地刑克。`) + NAJ W1 `v2_f0006.jpg` L.
- **Guardrails:**
  - Strict `CO_HOST_ONLY` pairing via `supgrp_cohost(["hoa_tinh", "linh_tinh"])` (`MDC-SUPGRP/1#SUP-GRP`); under VN Tam Hợp default, co-hosting reaches only `[1, 3, 7, 9]` (`Tí, Dần, Ngọ, Thân`) and never `ti_dau_suu` or `hoi_mao_mui`.
  - Strict `FORBIDDEN_BRIGHTNESS_5` compliance: neither unit declares `MDC-SUPBR/1#SUP-BR` or invokes `op: "brightness"`; both fail closed on `BRIGHTNESS_NO_J2_TABLE:HOA_TINH_LINH_TINH` (`OD-SUPBR-EXT-01`).
  - Honest folio-level W1 witness anchor (`w1FolioReference` binding `v2_f0006.jpg` SHA-256 via cross-ref `w1-j4-phu_the-thien_ma`, `folioLevelReferenceOnly: true`, `exactClauseCollationVerified: false`).
  - All `6` `ENGINE_CAST` witnesses satisfy exact `p2Unit.requiredDecisions` closure as well as full supporting simulation.
- **Governance:** Both units stay `WITHHELD`, `NOT_REGISTERED`, `registeredInV3Release: false`, `interpretationAllowed: false`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`.
- **Files:**
  - [batch.v1.json](./batch.v1.json)
  - [build.mjs](./build.mjs)
  - [batch.test.mjs](./batch.test.mjs)
  - [derived-juan2.txt](../../../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt)
  - [primary-passage-collations.json](../../../../classical-source-research/historical-editions-witness-v1/primary-passage-collations.json)
