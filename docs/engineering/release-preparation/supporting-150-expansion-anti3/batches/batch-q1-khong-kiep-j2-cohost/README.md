# Batch Q1 — `TOAN_THU_J2` Co-Star Palace Clauses (`dia_khong` & `dia_kiep`, 12 Cells)

- **Owner / Stream:** Anti 3 (`supporting-150-expansion-anti3`)
- **Stage / Publication Lock:** `INERT` (`publication: "WITHHELD"`, `registeredInV3Release: false`, `interpretationAllowed: false`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`)
- **Package File:** [`batch.v1.json`](./batch.v1.json)
- **Package `packageSha256`:** `2207131399cb29baff06638090ac1c78e52396acc8f929b18f000b76f65f5945`
- **Schema / Tier:** `b3.supporting-wave5-release-batch/1` / `TIER_2_EXT_BLOCKER_GATED`
- **Units / Distinct Cells:** `12` units / `12` net-new classical cells (`138 -> 150 / 948` candidate pipeline)
- **Required Decision Keys:** `MDC-SUPCTX/1#SUP-ZONE`, `MDC-SUPGRP/1#SUP-GRP`, plus external major-star co-star & section tail rulings (`COSTAR_MAJOR_AND_TAIL_SCOPE`)

## Classical Units & Source Anchors

Every unit anchors to paired Địa Không – Địa Kiếp clauses in [Toàn Thư Quyển 2 (`derived-juan2.txt`)](../../../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt), binds `supgrp_cohost` (`["dia_khong", "dia_kiep"]`) + explicit `unresolved` tail guard, and carries `3` canonical numeric (`gender: 1 | -1`) witness controls (`cohostUnresolved` -> `UNRESOLVED`, `soloNegative` -> `NO_MATCH`, `negative` -> `NO_MATCH`; `36` controls total):

| Unit ID | Star | Palace | Source Line | Cohost Unresolved (`D/M/Y/H/G`) | Solo Negative (`D/M/Y/H/G`) | Host-Absent Negative (`D/M/Y/H/G`) |
| --- | --- | --- | --- | --- | --- | --- |
| `P2:dia_khong:huynh_de:1` | `dia_khong` | `huynh_de` | `J2:554` | `1/1/1978/0/1` (`Hợi`) | `1/1/1978/2/1` (`Tuất`) | `9/1/1978/0/1` (`Tí`) |
| `P2:dia_kiep:huynh_de:1` | `dia_kiep` | `huynh_de` | `J2:554` | `1/1/1978/0/1` (`Hợi`) | `9/2/1978/2/1` (`Tí`) | `1/1/1978/2/1` (`Tuất`) |
| `P2:dia_khong:tat_ach:1` | `dia_khong` | `tat_ach` | `J2:665` | `9/4/1978/0/1` (`Hợi`) | `9/4/1978/2/1` (`Tuất`) | `1/1/1978/0/1` (`Mùi`) |
| `P2:dia_kiep:tat_ach:1` | `dia_kiep` | `tat_ach` | `J2:665` | `9/4/1978/0/1` (`Hợi`) | `1/1/1978/8/1` (`Mão`) | `1/1/1978/0/1` (`Mùi`) |
| `P2:dia_khong:thien_di:1` | `dia_khong` | `thien_di` | `J2:688` | `9/5/1978/0/1` (`Hợi`) | `9/5/1978/2/1` (`Tuất`) | `1/1/1978/0/1` (`Ngọ`) |
| `P2:dia_kiep:thien_di:1` | `dia_kiep` | `thien_di` | `J2:688` | `9/5/1978/0/1` (`Hợi`) | `9/1/1978/8/1` (`Mão`) | `1/1/1978/0/1` (`Ngọ`) |
| `P2:dia_khong:no_boc:1` | `dia_khong` | `no_boc` | `J2:713` | `9/6/1978/0/1` (`Hợi`) | `9/6/1978/2/1` (`Tuất`) | `1/1/1978/0/1` (`Tị`) |
| `P2:dia_kiep:no_boc:1` | `dia_kiep` | `no_boc` | `J2:713` | `9/6/1978/0/1` (`Hợi`) | `1/1/1978/6/1` (`Dần`) | `1/1/1978/0/1` (`Tị`) |
| `P2:dia_khong:quan_loc:1` | `dia_khong` | `quan_loc` | `J2:745` | `9/7/1978/0/1` (`Hợi`) | `9/7/1978/2/1` (`Tuất`) | `1/1/1978/0/1` (`Thìn`) |
| `P2:dia_kiep:quan_loc:1` | `dia_kiep` | `quan_loc` | `J2:745` | `9/7/1978/0/1` (`Hợi`) | `9/1/1978/6/1` (`Dần`) | `1/1/1978/0/1` (`Thìn`) |
| `P2:dia_khong:dien_trach:1` | `dia_khong` | `dien_trach` | `J2:766` | `4/8/1978/0/1` (`Hợi`) | `4/8/1978/2/1` (`Tuất`) | `1/1/1978/0/1` (`Mão`) |
| `P2:dia_kiep:dien_trach:1` | `dia_kiep` | `dien_trach` | `J2:766` | `4/8/1978/0/1` (`Hợi`) | `1/1/1978/4/1` (`Sửu`) | `1/1/1978/0/1` (`Mão`) |

## Related Artifacts & Verification

- Generator & preflight runner: [build-batches-q1-q2.mjs](../build-batches-q1-q2.mjs)
- Parent partition & ownership contract: [948-cell partition](../../ownership-and-948-cell-partition.v1.json) and [Campaign Overview](../../README.md)
- Verification test suite: [anti3Supporting150BatchesQ1Q2.test.mjs](../../../../../../backend/test/anti3Supporting150BatchesQ1Q2.test.mjs)
