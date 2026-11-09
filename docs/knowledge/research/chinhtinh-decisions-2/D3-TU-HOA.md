# D-3 (cross-palace): Tứ Hóa operands 忌, 化忌, 科權祿 and 化吉 in palace clauses

> **Status: AWAITING OWNER.** AI-prepared research packet (Claude, claude-opus-5-5). This is not an owner decision, adoption, editorial verification or release. An "AI-preferred" option is a research preference only and must not be cited as a decision. Source: 紫微斗數全書 Juan 2, `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt` (J2; its sha256 is in `occurrences.generated.json`). The transcription is not authenticated, and no rights are cleared. Cell counts come from `unlocks.generated.json` under the [counting rule](README.md#counting-rule). "Ready" means fully source-ready. It never means released.

## Question
Which Tứ Hóa table, if any, binds 忌 / 化忌 / 科權祿 / 化吉 when they appear as conditions or exclusion arms in the palace sections? The existing [Tài Bạch D-3 packet](../v3-p2-tai-bach-decisions/D-3-TU-HOA.md) and `docs/planning/adoption/M3-D3.adoption.proposed.json` (OD-D3-TUHOA/v1: NO ADOPTION) cover Tài Bạch and Mệnh. This packet lists what the same ruling would unlock across the other palaces.

## J2 occurrences
- `terms.TUHOA` lists 36 occurrences of 忌 / 化X / 科權祿 / 權祿 inside the palace sections (J2:553-849).
- The cross-reference `terms.JI` tags 7 occurrences of 化吉 across the whole text.
- Occurrences in the blocked cells:

| J2 | Window | Cell |
| --- | --- | --- |
| 558 | 見羊陀火鈴空劫忌，少宜分居不和 | huynh_de:thien_dong |
| 561 | 科權同四五人 | huynh_de:thai_am |
| 585 | 加羊陀火鈴空劫耗忌，不克主生離 | phu_the:thai_am |
| 638 | 武曲豐足化吉有巨萬家資 | tai_bach:vu_khuc |
| 648 | 加羊陀火鈴空劫耗忌，成敗無積聚 | tai_bach:thien_tuong |
| 667 | 太陰同加化忌 | tat_ach:thai_duong |
| 674 | 加忌有耳目之憂 | tat_ach:cu_mon, tat_ach:thien_dong (the Cự pair) |
| 740 | 左右昌曲魁鉞同更君科祿權 | quan_loc:thai_duong |
| 741-742 | 會科權祿; 陷宮及陀鈴劫忌功名無分 | quan_loc:vu_khuc |
| 743 | 太陽昌曲科權祿吉美天姿 | quan_loc:thien_dong |
| 771 | 加羊陀火鈴空忌全無 | dien_trach:thien_dong |
| 774 | 陷地加忌 | dien_trach:thai_am |
| 779 | 耗忌全無 | dien_trach:pha_quan |
| 793 | 加羊陀火鈴空劫忌耗 | phuc_duc:thai_duong |
| 798 | 加羊陀火鈴空劫耗忌 | phuc_duc:thien_phu |

Mệnh (J2:164 化忌目疾, J2:349) is covered by the M3-D3 contract.

## How the Quanshu itself uses the terms
- **J2:94-97 glosses the four transformations:** 化祿屬土喜見祿存, 化權屬木, 化科屬水喜會魁鉞, 化忌屬水即計都星. It does not give a stem table.
- **Bare 忌 is ambiguous in the edition itself:**
  - J2:89 陀羅…化忌 gives 陀羅 the transformation label 忌;
  - J2:593 has 忌星 ("the 忌 star").
  - So bare 忌 in a tail could mean 化忌 or 陀羅. 陀羅 is already listed separately in every tail (羊陀…忌), so the 化忌 reading is the coherent one.
- **No stem-to-Hóa table appears in Juan 2.** Every table option is external to this juan.

## Options
The options are those of the Tài Bạch D-3 packet, applied to all palaces:

| Option | Reading | Effect |
| --- | --- | --- |
| D3-A | Status quo | Nothing unlocks. |
| D3-B (AI-preferred) | The M3-D3 agreement table: a Hóa leaf holds only where every registered table agrees. The disputed cells are 庚 Khoa, 庚 Kỵ, 辛 Quyền and 壬 Khoa, which stay fail-closed. Bare 忌 = 化忌. | Hóa leaves are determinate except where the tables disagree. |
| D3-C | The runtime table only (TABLE_RUNTIME) | Every Hóa leaf is determinate, under one disclosed table. |

## Cells
- **Need D-3 (19):** dien_trach:pha_quan, dien_trach:thai_am, dien_trach:thien_dong, huynh_de:thai_am, huynh_de:thien_dong, menh:thai_duong, menh:that_sat, phu_the:thai_am, phuc_duc:thai_duong, phuc_duc:thien_phu, quan_loc:thai_duong, quan_loc:thien_dong, quan_loc:vu_khuc, tai_bach:thai_duong, tai_bach:thien_tuong, tai_bach:vu_khuc, tat_ach:cu_mon, tat_ach:thai_duong, tat_ach:thien_dong.
- **Ready with D-3 alone (1):** tat_ach:cu_mon.
- **Ready with D-3 + D1-B (7):** tat_ach:cu_mon, tat_ach:thai_duong and the five D1-B-only cells.
- Under D3-B, a counting cell is ready only on charts where the tables agree. The cell count is the same under B and C.
- If every grade word were decided ([README](README.md#sensitivity)), D-3 would be the most valuable second decision (see the sensitivity table).
