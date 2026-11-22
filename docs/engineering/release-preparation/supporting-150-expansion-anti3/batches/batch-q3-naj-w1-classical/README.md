# Batch Q3 — Ming `NAJ W1` Classical Palace & Ring Clauses (`10` Cells)

- **Owner / Stream:** Anti 3 (`supporting-150-expansion-anti3`)
- **Stage / Publication Lock:** `INERT` (`publication: "WITHHELD"`, `registeredInV3Release: false`, `interpretationAllowed: false`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`)
- **Package File:** [`batch.v1.json`](./batch.v1.json)
- **Package `packageSha256`:** `8c8484343073bd4f4e6c8ed0f744d0a8b988835d94cfe7645447adbab7299e3f`
- **Schema / Tier:** `b3.supporting-wave5-release-batch/1` / `TIER_2_EXT_BLOCKER_GATED`
- **Units / Distinct Cells:** `10` units / `10` net-new classical cells (`160 -> 170 / 948` candidate pipeline)
- **Required Decision Keys:** `MDC-SUPCTX/1#SUP-ZONE`, `MDC-SUPGRP/1#SUP-GRP`, `MDC-SUPSET/1#SUP-SHA`, plus external multi-palace/ring/costar rulings

## Classical Units & Source Anchors (`NAJ W1` Transcriptions)

All 10 units anchor to Ming `NAJ W1` transcriptions ([w1_juan5a_I.txt](../../../../../knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt), [w1_tongyuan_E.txt](../../../../../knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt), [w1_gusui_G.txt](../../../../../knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt), [w1_tongyuan_H.txt](../../../../../knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_H.txt)) and supply `26` canonical numeric (`gender: 1 | -1`) witness controls (`6` co-host cells x `3` + `4` host-only cells x `2`):

| Unit ID | Star | Palace | Source Locator | Mandatory Notices / Special Gate | Unresolved Control (`D/M/Y/H/G`) | Negative Control(s) |
| --- | --- | --- | --- | --- | --- | --- |
| `P2:dia_khong:phu_mau:1` | `dia_khong` | `phu_mau` | `w1_juan5a_I.txt:L14-15` | `OD-H5` `phu_mau` + `supgrp_cohost` | `4/10/1978/0/1` (`Hợi`) | `4/10/1978/2/1` (`soloNegative`), `1/1/1978/0/1` (`negative`) |
| `P2:dia_kiep:phu_mau:1` | `dia_kiep` | `phu_mau` | `w1_juan5a_I.txt:L14-15` | `OD-H5` `phu_mau` + `supgrp_cohost` | `4/10/1978/0/1` (`Hợi`) | `1/1/1978/2/1` (`soloNegative`), `1/1/1978/0/1` (`negative`) |
| `P2:dia_khong:phu_the:1` | `dia_khong` | `phu_the` | `w1_juan5a_I.txt:L14-15` | `supgrp_cohost` | `9/1/1978/0/1` (`Hợi`) | `9/1/1978/2/1` (`soloNegative`), `1/1/1978/0/1` (`negative`) |
| `P2:dia_kiep:phu_the:1` | `dia_kiep` | `phu_the` | `w1_juan5a_I.txt:L14-15` | `supgrp_cohost` | `9/1/1978/0/1` (`Hợi`) | `9/3/1978/2/1` (`soloNegative`), `1/1/1978/0/1` (`negative`) |
| `P2:dia_khong:tu_tuc:1` | `dia_khong` | `tu_tuc` | `w1_juan5a_I.txt:L14-15` | `OD-H5` `tu_tuc` + `J2:604` + `supgrp_cohost` | `9/2/1978/0/1` (`Hợi`) | `9/2/1978/2/1` (`soloNegative`), `1/1/1978/0/1` (`negative`) |
| `P2:dia_kiep:tu_tuc:1` | `dia_kiep` | `tu_tuc` | `w1_juan5a_I.txt:L14-15` | `OD-H5` `tu_tuc` + `J2:604` + `supgrp_cohost` | `9/2/1978/0/1` (`Hợi`) | `1/1/1978/10/1` (`soloNegative`), `1/1/1978/0/1` (`negative`) |
| `P2:luc_si:menh:1` | `luc_si` | `menh` | `w1_tongyuan_E.txt:L133` | `COSTAR_KINH_DUONG_AND_NATAL_STEM_SCOPE` | `1/1/1978/10/-1` (`Mùi`) | `1/1/1978/0/1` (`Tí`) |
| `P2:bach_ho:menh:1` | `bach_ho` | `menh` | `w1_gusui_G.txt:L228-229` | `COSTAR_YANG_LING_AND_BACH_HO_LAYER_SCOPE` | `1/1/1978/22/1` (`Sửu`) | `1/1/1978/0/1` (`Tí`) |
| `P2:quan_phu_1ee7:thien_di:1` | `quan_phu_1ee7` | `thien_di` | `w1_gusui_G.txt:L226-227` | `QUAN_PHU_IDENTITY_AND_HINH_SAT_SCOPE` | `1/1/1978/2/-1` (`Tị`) | `1/1/1978/0/1` (`Ngọ`) |
| `P2:quan_phu_f9:thien_di:1` | `quan_phu_f9` | `thien_di` | `w1_tongyuan_H.txt:L77` | `COSTAR_SAT_NHAN_AND_DUAL_QUAN_PHU_SCOPE` | `1/1/1978/18/1` (`Dậu`) | `1/1/1978/0/1` (`Ngọ`) |

## Related Artifacts & Verification

- Generator & preflight runner: [build-batches-q3-q4-and-handoff.mjs](../build-batches-q3-q4-and-handoff.mjs)
- Parent partition & handoffs: [948-cell partition](../../ownership-and-948-cell-partition.v1.json), [Campaign Overview](../../README.md), and [Anti 1 & Anti 2 Handoff](../../HANDOFF_ANTI_1_AND_ANTI_2_150.md)
- Verification test suite: [anti3Supporting150BatchesQ3Q4AndHandoff.test.mjs](../../../../../../backend/test/anti3Supporting150BatchesQ3Q4AndHandoff.test.mjs)
