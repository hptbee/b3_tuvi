# Batch Q2 — `TOAN_THU_J2`, `TOAN_THU_J3` & `TOAN_THU_QING_QA` Palace & Co-Star Clauses (10 Cells)

- **Owner / Stream:** Anti 3 (`supporting-150-expansion-anti3`)
- **Stage / Publication Lock:** `INERT` (`publication: "WITHHELD"`, `registeredInV3Release: false`, `interpretationAllowed: false`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`)
- **Package File:** [`batch.v1.json`](./batch.v1.json)
- **Package `packageSha256`:** `006527bb5a1e06d48950c8c12bf412082515bba6f682efaeacbb69efc6d83e10`
- **Schema / Tier:** `b3.supporting-wave5-release-batch/1` / `TIER_2_EXT_BLOCKER_GATED`
- **Units / Distinct Cells:** `10` units / `10` net-new classical cells (`150 -> 160 / 948` candidate pipeline)
- **Required Decision Keys:** `MDC-SUPSET/1#SUP-JI`, `MDC-SUPSET/1#SUP-SHA`, `MDC-SUPSET/1#SUP-SISHA`, `MDC-SUPCTX/1#SUP-ZONE`, `MDC-SUPGRP/1#SUP-GRP`, plus clause-specific major-star, compound-palace, brightness, and temporal blockers

## Classical Units & Source Anchors

Covers 10 classical palace clauses drawn from [Toàn Thư Quyển 2 (`derived-juan2.txt`)](../../../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt), [Toàn Thư Quyển 3 (`derived-juan3.txt`)](../../../../../knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt), and [Qing Q&A Thái Âm Excerpt (`qa-am-excerpt.txt`)](../../../../../knowledge/research/knowledge-first-batch-10/qa-am-excerpt.txt) (`21` HTTP-valid controls with numeric `gender: 1 | -1`):

| Unit ID | Star | Palace | Source Anchor | Special Scope / Mandatory Notices | Unresolved Controls | Negative Control(s) |
| --- | --- | --- | --- | --- | --- | --- |
| `P2:hoa_tinh:tat_ach:1` | `hoa_tinh` | `tat_ach` | `J2:666` | Missing J2 brightness table for Hỏa Tinh + Thiên Cơ + Kình Dương | `1/1/1978/4/-1` (`Tị`) | `1/1/1978/0/1` (`Mùi`) |
| `P2:linh_tinh:tat_ach:1` | `linh_tinh` | `tat_ach` | `J2:685` | Textual token check (`羊鈴` vs `羊陀`) + Kình Dương | `9/1/1978/10/1` (`Mão`) | `1/1/1978/0/1` (`Mùi`) |
| `P2:thien_khoi:quan_loc:1` | `thien_khoi` | `quan_loc` | `J2:738` | Tử Vi miếu vượng + 6-auspicious co-star threshold | `1/1/1978/10/1` (`Hợi`) | `1/1/1978/0/1` (`Thìn`) |
| `P2:thien_viet:quan_loc:1` | `thien_viet` | `quan_loc` | `J2:738` | Tử Vi miếu vượng + 6-auspicious co-star threshold | `1/1/1978/14/1` (`Dậu`) | `1/1/1978/0/1` (`Thìn`) |
| `P2:dai_hao:dien_trach:1` | `dai_hao` | `dien_trach` | `J2:769` | Phá Quân co-star & Hao star-identity boundary | `1/1/1978/0/-1` (`Mão`) | `1/1/1978/0/1` (`Mão`) |
| `P2:kiep_sat:tu_tuc:1` | `kiep_sat` | `tu_tuc` | `J2:601` | `OD-H5` `tu_tuc` notice + `J2:604` notice required | `1/1/1978/14/1` (`Dần`) | `1/1/1978/0/1` (`Dậu`) |
| `P2:huu_bat:dien_trach:1` | `huu_bat` | `dien_trach` | `J3:257` | Compound `Tài Trạch` scope (analogous to `OD-SUP-J3-COMPOUND-PALACE-01` `Tài Phúc`) + `ta_phu`/`huu_bat` cohost | `9/5/1978/2/1` (`Mùi`) | `1/1/1978/6/1` (`soloNegative`), `1/1/1978/0/1` (`negative`) |
| `P2:thai_tue:phuc_duc:1` | `thai_tue` | `phuc_duc` | `J2:816` | `Tuế Quân` temporal vs natal boundary | `1/1/1978/18/1` (`Tị`) | `1/1/1978/0/1` (`Dần`) |
| `P2:thai_tue:thien_di:1` | `thai_tue` | `thien_di` | `J3:433` | Cự Cơ Dậu couplet (truncated J3 clause; Ming `W1` outcome cross-ref) + Thái Tuế temporal boundary | `1/1/1978/2/1` (`Tị`) | `1/1/1978/0/1` (`Ngọ`) |
| `P2:bach_ho:phu_mau:1` | `bach_ho` | `phu_mau` | `QA_AM:5` | `OD-H5` `phu_mau` notice required + Lưu Niên Bạch Hổ / Thái Âm hãm | `1/1/1978/0/1` (`Sửu`) | `1/1/1978/2/1` (`Tí`) |

## Related Artifacts & Verification

- Generator & preflight runner: [build-batches-q1-q2.mjs](../build-batches-q1-q2.mjs)
- Parent partition & ownership contract: [948-cell partition](../../ownership-and-948-cell-partition.v1.json) and [Campaign Overview](../../README.md)
- Verification test suite: [anti3Supporting150BatchesQ1Q2.test.mjs](../../../../../../backend/test/anti3Supporting150BatchesQ1Q2.test.mjs)
