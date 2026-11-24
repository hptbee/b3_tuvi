# Anti 2 Wave 13 — Supporting-Star Contextual Candidate Batches (`R2A`, `R2B`, `R2C` & `R2D`)

> **Governance Lock (`INERT` / `WITHHELD`):** All 25 candidates across [`batch-r2a-w1-palace-and-axis.v1.json`](batch-r2a-w1-palace-and-axis.v1.json), [`batch-r2b-qing-taizuo-and-dauquan.v1.json`](batch-r2b-qing-taizuo-and-dauquan.v1.json), [`batch-r2c-dai-hao-palaces.v1.json`](batch-r2c-dai-hao-palaces.v1.json), and [`batch-r2d-tieu-hao-palaces.v1.json`](batch-r2d-tieu-hao-palaces.v1.json) are strictly `publication: "WITHHELD"`, `registrationStatus: "NOT_REGISTERED"`, `registeredInV3Release: false`, `interpretationAllowed: false`, `sourceAuthentication: "UNRESOLVED"`, and `rights: "UNRESOLVED"`.

## Pipeline Accounting & Disjointness Proof

- **Previous pipeline:** `216` cells (`178` baseline + `38` Wave 12 `R1A..R1C`) + `43` barred/quarantined/unreachable = `259` excluded.
- **Wave 13 total net-new cells (`R2A..R2D`):** `25` distinct cells (`0` overlap; cumulative pipeline `216 -> 241 / 948`; combined `Q1..Q4 + R1A..R1C + R2A..R2D` preflight = `103` expansion classical cells, `0` errors, `0` conflicts).
- **Batch Digests:**
  - [`batch-r2a-w1-palace-and-axis.v1.json`](batch-r2a-w1-palace-and-axis.v1.json) (`7` cells): `packageSha256 = a5591f837bc3676bb49955a983e0864b5f1183c53e1d9d6fb913d9f36b846c78`
  - [`batch-r2b-qing-taizuo-and-dauquan.v1.json`](batch-r2b-qing-taizuo-and-dauquan.v1.json) (`5` cells): `packageSha256 = 8ed7468275d471b9fd111d6ada4ff14e6203458f146311f827605051bbe25ea6`
  - [`batch-r2c-dai-hao-palaces.v1.json`](batch-r2c-dai-hao-palaces.v1.json) (`6` cells): `packageSha256 = c034dece30d431f97f6ea13a97fad262ba1c2483e93836f5f9fdaa64c049bd92`
  - [`batch-r2d-tieu-hao-palaces.v1.json`](batch-r2d-tieu-hao-palaces.v1.json) (`7` cells): `packageSha256 = 688db3caf4718c52163f498e0314347035e6ed27ce568c28e6b25045c5b3efc9`
- **Anti 2 -> Anti 1 Handoffs:** [`HANDOFF_ANTI1_R2AB.md`](HANDOFF_ANTI1_R2AB.md) (`12` cells) & [`HANDOFF_ANTI1_R2CD.md`](HANDOFF_ANTI1_R2CD.md) (`13` cells).

## Batch R2A — `batch-r2a-w1-palace-and-axis.v1.json` (7 Net-New Cells)

| # | Unit ID | Cell | Source ID | Primary Classical Locator | Required Decisions | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `P2:thien_la:menh:1` | `thien_la:menh` | `NAJ_W1` | [w1_dingju_C.txt](../../../../docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt) L18-19 | `MDC-SUPCTX/1#SUP-ZONE` | `WITHHELD` |
| 2 | `P2:dia_vong:menh:1` | `dia_vong:menh` | `NAJ_W1` | [w1_dingju_C.txt](../../../../docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt) L18-19 | `MDC-SUPCTX/1#SUP-ZONE` | `WITHHELD` |
| 3 | `P2:thai_tue:tai_bach:1` | `thai_tue:tai_bach` | `NAJ_W1` | [w1_tongyuan_E.txt](../../../../docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt) L84-85 | `MDC-SUPCTX/1#SUP-ZONE` | `WITHHELD` |
| 4 | `P2:thai_tue:quan_loc:1` | `thai_tue:quan_loc` | `NAJ_W1` | [w1_tongyuan_E.txt](../../../../docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt) L84-85 | `MDC-SUPCTX/1#SUP-ZONE` | `WITHHELD` |
| 5 | `P2:thien_khoi:thien_di:1` | `thien_khoi:thien_di` | `NAJ_W1` | [w1_gusui_F.txt](../../../../docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_F.txt) L99 | `MDC-SUPCTX/1#SUP-ZONE, MDC-SUPGRP/1#SUP-GRP` | `WITHHELD` |
| 6 | `P2:thien_viet:thien_di:1` | `thien_viet:thien_di` | `NAJ_W1` | [w1_gusui_F.txt](../../../../docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_F.txt) L99 | `MDC-SUPCTX/1#SUP-ZONE, MDC-SUPGRP/1#SUP-GRP` | `WITHHELD` |
| 7 | `P2:hong_loan:phu_the:1` | `hong_loan:phu_the` | `TOAN_THU_WIKISOURCE_J2` | [ws-toan-thu-wave13-excerpts.txt](../../../../docs/knowledge/research/supporting-wave13-classical-excerpts/ws-toan-thu-wave13-excerpts.txt) L11-12 | `MDC-SUPCTX/1#SUP-ZONE` | `WITHHELD` |

## Batch R2B — `batch-r2b-qing-taizuo-and-dauquan.v1.json` (5 Net-New Cells)

| # | Unit ID | Cell | Source ID | Primary Classical Locator | Required Decisions | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `P2:tam_thai:menh:1` | `tam_thai:menh` | `TOAN_THU_WIKISOURCE_J1` | [ws-toan-thu-wave13-excerpts.txt](../../../../docs/knowledge/research/supporting-wave13-classical-excerpts/ws-toan-thu-wave13-excerpts.txt) L9 | `MDC-SUPCTX/1#SUP-ZONE, MDC-SUPGRP/1#SUP-GRP` | `WITHHELD` |
| 2 | `P2:bat_toa:menh:1` | `bat_toa:menh` | `TOAN_THU_WIKISOURCE_J1` | [ws-toan-thu-wave13-excerpts.txt](../../../../docs/knowledge/research/supporting-wave13-classical-excerpts/ws-toan-thu-wave13-excerpts.txt) L9 | `MDC-SUPCTX/1#SUP-ZONE, MDC-SUPGRP/1#SUP-GRP` | `WITHHELD` |
| 3 | `P2:tam_thai:quan_loc:1` | `tam_thai:quan_loc` | `TOAN_THU_QING_QA` | [qa-ziwei-excerpt.txt](../../../../docs/knowledge/research/knowledge-first-batch-9/qa-ziwei-excerpt.txt) L3 | `MDC-SUPCTX/1#SUP-ZONE, MDC-SUPGRP/1#SUP-GRP` | `WITHHELD` |
| 4 | `P2:bat_toa:tu_tuc:1` | `bat_toa:tu_tuc` | `TOAN_THU_QING_QA` | [qa-duong-excerpt.txt](../../../../docs/knowledge/research/knowledge-first-batch-10/qa-duong-excerpt.txt) L3 | `MDC-SUPCTX/1#SUP-ZONE, MDC-SUPGRP/1#SUP-GRP` | `WITHHELD` |
| 5 | `P2:dau_quan:menh:1` | `dau_quan:menh` | `TOAN_THU_WIKISOURCE_J2` | [ws-toan-thu-wave13-excerpts.txt](../../../../docs/knowledge/research/supporting-wave13-classical-excerpts/ws-toan-thu-wave13-excerpts.txt) L16-17 | `MDC-SUPCTX/1#SUP-ZONE` | `WITHHELD` |

## Batch R2C — `batch-r2c-dai-hao-palaces.v1.json` (6 Net-New Cells)

| # | Unit ID | Cell | Source ID | Primary Classical Locator | Required Decisions | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `P2:dai_hao:phu_the:1` | `dai_hao:phu_the` | `TOAN_THU_J2` | [derived-juan2.txt](../../../../docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) L579-580 | `MDC-SUPCTX/1#SUP-ZONE, MDC-SUPGRP/1#SUP-GRP` | `WITHHELD` |
| 2 | `P2:dai_hao:tu_tuc:1` | `dai_hao:tu_tuc` | `TOAN_THU_J2` | [derived-juan2.txt](../../../../docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) L628 | `MDC-SUPCTX/1#SUP-ZONE, MDC-SUPGRP/1#SUP-GRP` | `WITHHELD` |
| 3 | `P2:dai_hao:phu_mau:1` | `dai_hao:phu_mau` | `TOAN_THU_WIKISOURCE_J1` | [ws-toan-thu-wave13-excerpts.txt](../../../../docs/knowledge/research/supporting-wave13-classical-excerpts/ws-toan-thu-wave13-excerpts.txt) L3 | `MDC-SUPCTX/1#SUP-ZONE, MDC-SUPGRP/1#SUP-GRP` | `WITHHELD` |
| 4 | `P2:dai_hao:tai_bach:1` | `dai_hao:tai_bach` | `TOAN_THU_J2` | [derived-juan2.txt](../../../../docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) L648 | `MDC-SUPCTX/1#SUP-ZONE, MDC-SUPGRP/1#SUP-GRP` | `WITHHELD` |
| 5 | `P2:dai_hao:no_boc:1` | `dai_hao:no_boc` | `TOAN_THU_J2` | [derived-juan2.txt](../../../../docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) L729 | `MDC-SUPCTX/1#SUP-ZONE, MDC-SUPGRP/1#SUP-GRP` | `WITHHELD` |
| 6 | `P2:dai_hao:phuc_duc:1` | `dai_hao:phuc_duc` | `TOAN_THU_J2` | [derived-juan2.txt](../../../../docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) L798 | `MDC-SUPCTX/1#SUP-ZONE, MDC-SUPGRP/1#SUP-GRP` | `WITHHELD` |

## Batch R2D — `batch-r2d-tieu-hao-palaces.v1.json` (7 Net-New Cells)

| # | Unit ID | Cell | Source ID | Primary Classical Locator | Required Decisions | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `P2:tieu_hao:phu_the:1` | `tieu_hao:phu_the` | `TOAN_THU_J2` | [derived-juan2.txt](../../../../docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) L579-580 | `MDC-SUPCTX/1#SUP-ZONE, MDC-SUPGRP/1#SUP-GRP` | `WITHHELD` |
| 2 | `P2:tieu_hao:tu_tuc:1` | `tieu_hao:tu_tuc` | `TOAN_THU_J2` | [derived-juan2.txt](../../../../docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) L628 | `MDC-SUPCTX/1#SUP-ZONE, MDC-SUPGRP/1#SUP-GRP` | `WITHHELD` |
| 3 | `P2:tieu_hao:phu_mau:1` | `tieu_hao:phu_mau` | `TOAN_THU_WIKISOURCE_J1` | [ws-toan-thu-wave13-excerpts.txt](../../../../docs/knowledge/research/supporting-wave13-classical-excerpts/ws-toan-thu-wave13-excerpts.txt) L3 | `MDC-SUPCTX/1#SUP-ZONE, MDC-SUPGRP/1#SUP-GRP` | `WITHHELD` |
| 4 | `P2:tieu_hao:tai_bach:1` | `tieu_hao:tai_bach` | `TOAN_THU_J2` | [derived-juan2.txt](../../../../docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) L648 | `MDC-SUPCTX/1#SUP-ZONE, MDC-SUPGRP/1#SUP-GRP` | `WITHHELD` |
| 5 | `P2:tieu_hao:no_boc:1` | `tieu_hao:no_boc` | `TOAN_THU_J2` | [derived-juan2.txt](../../../../docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) L729 | `MDC-SUPCTX/1#SUP-ZONE, MDC-SUPGRP/1#SUP-GRP` | `WITHHELD` |
| 6 | `P2:tieu_hao:phuc_duc:1` | `tieu_hao:phuc_duc` | `TOAN_THU_J2` | [derived-juan2.txt](../../../../docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) L798 | `MDC-SUPCTX/1#SUP-ZONE, MDC-SUPGRP/1#SUP-GRP` | `WITHHELD` |
| 7 | `P2:tieu_hao:dien_trach:1` | `tieu_hao:dien_trach` | `TOAN_THU_J2` | [derived-juan2.txt](../../../../docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) L779 | `MDC-SUPCTX/1#SUP-ZONE, MDC-SUPGRP/1#SUP-GRP` | `WITHHELD` |

## Deterministic Verification

```bash
node docs/engineering/release-preparation/supporting-wave13-candidates/build-and-verify.mjs --check
node --test backend/test/supportingWave13Candidates.test.mjs
```
