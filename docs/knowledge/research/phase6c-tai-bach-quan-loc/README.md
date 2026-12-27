# Phase 6C — Tài Bạch & Quan Lộc Research Packet

- **Status:** `INERT` | **Publication:** `WITHHELD` | **Editorial Release:** `WITHHELD`
- **Source Authentication:** `UNRESOLVED` | **Rights:** `UNRESOLVED` | **Expert Verified:** `false`
- **Claimed Released Delta:** `0` | **Scoring:** `NONE` | **Netting:** `false` | **Winner:** `null`
- **Tân Biên Policy:** `OD-SRC-TB-01_ZERO_NEW_TAN_BIEN_TEXT`

## Live Baseline Summary (`559f8e4d`)

- **Tài Bạch (major):** **23** released, **0** withheld. `vu_khuc` is dual-only (no released solo). `that_sat:tai_bach` has `NO_STANDALONE_CLASSICAL_CLAUSE`. CO-1 anomaly at `J2:653-656`: `J2:654` (文曲) reads `家忌` vs `J2:655-656` reading `耗忌`.
- **Quan Lộc (major):** **17** released, **3** withheld (`P2:that_sat:quan_loc:1` r2, `P2:thai_am:quan_loc:1` r2, `P2:liem_trinh:quan_loc:1` batch-1 hard-blocked by raw Han tokens `貪狼, 同, 鬧中, 權貴` in `editorial.detailVi`). **11/14** major stars lack a released solo reading: `cu_mon, liem_trinh, pha_quan, thai_duong, tham_lang, that_sat, thien_luong, thien_phu, thien_tuong, tu_vi, vu_khuc`.
- **Quan Lộc Relation Lock:** [`quanLocRelations.js`](../../../../backend/src/knowledge/semantics/interpretationV3/quanLocRelations.js) strictly enforces `type === null`, `status === 'COMPATIBLE_NO_RELATION'`, `peerEffect === 'SHOWN_TOGETHER'`.
- **Văn Xương shadow note:** `J2:755-756` verified; keep Văn Xương and Văn Khúc clauses strictly separated.

## §4 Candidates (`7`)

| Candidate ID | Locator | Polarity | Status / Block |
| --- | --- | --- | --- |
| `P2:vu_khuc:tai_bach:3` | `J2:638-639` | `favourable` | INERT research candidate |
| `P2:thai_am:tai_bach:4` | `J2:644` | `favourable` | INERT research candidate |
| `P2:thai_duong:tai_bach:2` | `J2:637` | `favourable` | INERT research candidate |
| `P2:liem_trinh:quan_loc:1` | `J2:744-747` | `favourable` | BATCH-1 HARD BLOCK (raw Han in `detailVi`), r2 ready |
| `P2:thai_am:quan_loc:3` | `J2:746` | `mixed` | INERT research candidate |
| `P2:that_sat:quan_loc:3` | `J2:753` | `favourable` | INERT research candidate |
| `P2:tu_vi:quan_loc:3` | `J2:738` | `favourable` | BLOCKED (`OPEN:QUANTITY-THRESHOLD` + `["M","V"]`) |

Full JSON evidence with LF SHA-256 span hashes and real `ENGINE_CAST` positive/negative witnesses: [`packet.v1.json`](./packet.v1.json).
