# Batch Q4 — `TOAN_THU_J1`, `WS1`/`WS2`, `QING_QA` & `W1` Fixed-Seat Clauses (`8` Cells)

- **Owner / Stream:** Anti 3 (`supporting-150-expansion-anti3`)
- **Stage / Publication Lock:** `INERT` (`publication: "WITHHELD"`, `registeredInV3Release: false`, `interpretationAllowed: false`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`)
- **Package File:** [`batch.v1.json`](./batch.v1.json)
- **Package `packageSha256`:** `6128cd822880568f2adc9ccba5861adb70686c528a40ccf3de783732d5a8fee4`
- **Schema / Tier:** `b3.supporting-wave5-release-batch/1` / `TIER_2_EXT_BLOCKER_GATED`
- **Units / Distinct Cells:** `8` units / `8` net-new classical cells (`170 -> 178 / 948` candidate pipeline, `+28` reserve above `150`)
- **Required Decision Keys:** `MDC-SUPCTX/1#SUP-ZONE`, `MDC-SUPSET/1#SUP-SHA`, `MDC-SUPSET/1#SUP-SISHA`, plus `OD-SUP-THAN-01#Q1b` & external fixed-seat/folio rulings

## Classical Units & Source Anchors

Anchors exclusively to classical Chinese excerpts ([ws1-7913704.txt](../../../../../knowledge/research/source-reproducibility-v3/qing-excerpts/excerpts/ws1-7913704.txt), [ws2-1963110.txt](../../../../../knowledge/research/source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt), [qing-hinh.txt](../../../supporting-five-foundation/evidence/qing-hinh.txt), [juan1-fawei-excerpt.txt](../../../../../knowledge/research/knowledge-first-batch-9/juan1-fawei-excerpt.txt), [w1_juan3_f79_C.txt](../../../../../knowledge/research/knowledge-wave-3/temporal/w1_juan3_f79_C.txt), [w1_gusui_G.txt](../../../../../knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt), [w1_shisi_A.txt](../../../../../knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_A.txt)), carrying `16` canonical numeric (`gender: 1 | -1`) witness controls (with genuine secondary-operand `NO_MATCH` negatives on fixed-seat `thien_su:tat_ach` and `thien_thuong:no_boc`):

| Unit ID | Star | Palace | Source Locator | Mandatory Notices / Special Gate | Unresolved Control (`D/M/Y/H/G`) | Negative Control (`NO_MATCH`) |
| --- | --- | --- | --- | --- | --- | --- |
| `P2:thien_ma:menh:1` | `thien_ma` | `menh` | `ws1-7913704.txt:L12` | `OD_SUP_THAN_01_Q1B_SHEN_MING_AND_COSTARS` | `1/1/1978/2/1` (`Hợi`) | `1/1/1978/0/1` (`Tí`) |
| `P2:thien_hinh:phu_mau:1` | `thien_hinh` | `phu_mau` | `qing-hinh.txt:L3` | `OD-H5` `phu_mau` + `OD-SUP-THAN-01` scope | `1/1/1978/12/1` (`Mùi`) | `1/1/1978/0/1` (`Sửu`) |
| `P2:thien_hinh:huynh_de:1` | `thien_hinh` | `huynh_de` | `qing-hinh.txt:L3` | `OD_SUP_THAN_01_KIN_CLAUSE_SCOPE` | `1/1/1978/8/1` (`Mùi`) | `1/1/1978/0/1` (`Hợi`) |
| `P2:thien_hinh:tu_tuc:1` | `thien_hinh` | `tu_tuc` | `juan1-fawei-excerpt.txt:L16` | `OD-H5` `tu_tuc` + `J2:604` + `HINH_SAT` | `1/1/1978/4/1` (`Mùi`) | `1/1/1978/0/1` (`Dậu`) |
| `P2:thien_hy:phu_the:1` | `thien_hy` | `phu_the` | `w1_juan3_f79_C.txt:L8-9` | `W1_FOLIO_TEXT_VARIANT_AND_AGE_SCOPE` | `1/1/1978/12/1` (`Thìn`) | `1/1/1978/0/1` (`Tuất`) |
| `P2:quan_phu_f9:menh:1` | `quan_phu_f9` | `menh` | `w1_gusui_G.txt:L27-28` | `COSTAR_THAI_TUE_AND_SHEN_MING_SCOPE` | `1/1/1978/6/1` (`Dậu`) | `1/1/1978/0/1` (`Tí`) |
| `P2:thien_su:tat_ach:1` | `thien_su` | `tat_ach` | `w1_shisi_A.txt:L149` | Fixed seat; gated on `kinh_duong@tat_ach` | `1/1/1978/0/1` (`Mùi`) | `1/1/1978/2/1` (`Ngọ`) |
| `P2:thien_thuong:no_boc:1` | `thien_thuong` | `no_boc` | `ws2-1963110.txt:L37` | Fixed seat; gated on `supset_sisha@no_boc` | `1/1/1978/0/1` (`Tị`) | `1/1/1978/2/1` (`Thìn`) |

## Related Artifacts & Verification

- Generator & preflight runner: [build-batches-q3-q4-and-handoff.mjs](../build-batches-q3-q4-and-handoff.mjs)
- Parent partition & handoffs: [948-cell partition](../../ownership-and-948-cell-partition.v1.json), [Campaign Overview](../../README.md), and [Anti 1 & Anti 2 Handoff](../../HANDOFF_ANTI_1_AND_ANTI_2_150.md)
- Verification test suite: [anti3Supporting150BatchesQ3Q4AndHandoff.test.mjs](../../../../../../backend/test/anti3Supporting150BatchesQ3Q4AndHandoff.test.mjs)
