# DS-JI / DS-GUI: the undefined sets 吉 (吉星, 加吉, 會吉, 再吉星) and 貴 (遇貴, 貴星)

> **Status: AWAITING OWNER.** AI-prepared research packet (Claude, claude-opus-5-5). This is not an owner decision, adoption, editorial verification or release. An "AI-preferred" option is a research preference only and must not be cited as a decision. Source: 紫微斗數全書 Juan 2, `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt` (J2; its sha256 is in `occurrences.generated.json`). The transcription is not authenticated, and no rights are cleared. Cell counts come from `unlocks.generated.json` under the [counting rule](README.md#counting-rule). "Ready" means fully source-ready. It never means released.

## Question
Which stars make a 吉 / 吉星 condition true, and which make an absence (無吉) false? Which stars make 遇貴 / 貴星 true? The question covers every Juan 2 palace section. The packet builds on [D-8 star groups](../v3-p2-tai-bach-decisions/D-8-STAR-GROUPS.md), which covers Tài Bạch only. It asks for one reading across all palaces, because the ruling becomes the A-45 precedent for Mệnh as well.

## J2 occurrences
`occurrences.generated.json` (`terms.JI`, `terms.GUI`) lists all 286 occurrences of 吉 and all 145 of 貴, each with its line, section and a lexical tag. The tags only sort the occurrences. They are not readings.

| Term | Set-like | Verdict or rank | Other |
| --- | --- | --- | --- |
| 吉 (286) | 154: 122 where 吉 is followed by a star or meeting noun, 32 where a verb precedes 吉 | 125 | 7 化吉 (Tứ Hóa, see [D-3](D3-TU-HOA.md)) |
| 貴 (145) | 24 | 121 | — |

These are the occurrences that block the remaining cells:

| J2 | Clause | Cell |
| --- | --- | --- |
| 581 | 武曲背克宜遲娶…加吉星因妻得財，兇娶因妻去產 | phu_the:vu_khuc |
| 577 | 貪狼同有吉星免刑 (Tử Vi entry; the co-host mitigator of the 紫微同 pair in the 貪狼 entry, J2:586) | phu_the:tham_lang |
| 606 | 天府同加吉星四五人 | tu_tuc:tu_vi |
| 611 | 在寅宮加吉星有三子 | tu_tuc:thien_dong |
| 621 | 紫微同再吉星有三人 | tu_tuc:that_sat |
| 637 | 太陰同加左右吉星發財不小 | tai_bach:thai_duong |
| 670 | 入廟加吉和平 | tat_ach:liem_trinh |
| 768 | 太陰同加吉星田多 | dien_trach:thai_duong |
| 793 | 女人會吉星，招賢明之夫 | phuc_duc:thai_duong |

貴 blocks none of the 91 remaining cells (`touches.GUI` is empty). J2:638 遇貴生財 and the 遷移宮 遇貴 / 貴人 clauses (J2:688-708) sit in cells that are already released or blocked for other reasons.

## How the Quanshu itself uses the terms
- **J2:85** 以上自紫微至輔弼一十八星俱南北鬥正曜，魁鉞天馬亦是吉星. The 18 正曜 are the 14 main stars, 祿存, 文昌, 文曲 and 輔弼 (J2:66-83). The text explicitly calls 魁鉞天馬 吉星. One possible reading of 亦 ("also") is that the 正曜 are 吉星 too; it may equally mean only "these, too, are 吉星", and the line adds 俱不入正曜. JI-A does not rest on this reading alone.
- **J2:623** 見紫微天府諸吉星主貴子 and **J2:593** 文曲相生會太陰諸吉星. The text counts the main stars 紫微, 天府 and 太陰 among 諸吉星.
- **J2:449** 諸吉加臨 and 三合吉星守照, and **J2:628** 對宮有吉星多無殺沖: 吉星 can be met from the 三合 positions or the opposite palace, which bears on the [見 zone](KIAN-ZONE.md).
- **J2:602** 善星貴星. The same method passage sets these against 惡星 and 刑殺.
- 貴 carriers named in the edition:
  - J2:449 魁鉞…即天乙貴人
  - J2:436 祿存…司爵貴星
  - J2:164 太陽…化貴
- **J2:506** 有吉禍輕…有正曜星加吉者平安. 吉 is again paired with 正曜.
- 吉 is also a plain verdict, as in J2:579 遲娶吉 and J2:693 動中則吉. Those are outcomes, not operands.

## Options
| Option | Reading | Source support | Effect |
| --- | --- | --- | --- |
| JI-A: internal, wide | 吉星 = the J2:85 正曜 list (excluding the host and co-host) plus 魁鉞天馬. 化祿/權/科 count only under D-3. | J2:85, 593, 623 | The condition becomes true on most charts. 七殺 and 破軍 would count as 吉 because they are 正曜. This conflicts with J2:623, which lists 見破殺 among the adverse stars, so the conflict must be disclosed. |
| JI-B: internal, core (AI-preferred) | 吉星 = 左輔, 右弼, 文昌, 文曲, 天魁, 天鉞. 祿存, 天馬 and main stars named as 吉 (J2:623) form a disclosed wider arm that evaluates UNRESOLVED. | J2:85 names 魁鉞天馬; the meeting lists at J2:164, 245, 457; D-8 option B | A core star gives MATCH. A star from the wider arm gives UNRESOLVED. 無吉 is NO_MATCH where a core star is present. |
| JI-C: status quo | RU.UNDEFINED_SET | — | Nothing unlocks. |
| GUI-A | 貴 = 魁鉞 (天乙貴人, J2:449) | J2:449 | No remaining cell changes. |
| GUI-B | Keep 貴 unresolved | — | No remaining cell changes. |

## Cells
- **Need DS-JI (9):** dien_trach:thai_duong, phu_the:tham_lang, phu_the:vu_khuc, phuc_duc:thai_duong, tai_bach:thai_duong, tat_ach:liem_trinh, tu_tuc:that_sat, tu_tuc:thien_dong, tu_tuc:tu_vi.
- **Ready with DS-JI alone:** none. phu_the:vu_khuc would be, except that its clause 兇娶因妻去產 has a bare 兇 set that no packet defines (counted as never ready).
- **Ready with DS-JI + D1-B (6):** dien_trach:thai_duong and the five cells D1-B unlocks alone (dien_trach:cu_mon, no_boc:cu_mon, no_boc:thai_duong, quan_loc:cu_mon, quan_loc:thien_co).

The other cells that need DS-JI also need:

| Cell | Also needs |
| --- | --- |
| phuc_duc:thai_duong | D-3 and 耗 |
| tu_tuc:that_sat | H5, the 見 zone, and the unmapped J2:604 / 一人之分 contradiction (never ready here) |
| tu_tuc:tu_vi | 相生/製, the 見 zone, and D-1 rows (J2:605, 622) that D1-B does not fully determine |
| tu_tuc:thien_dong | D-1 rows that D1-B does not fully determine |
| tai_bach:thai_duong | D-1; the D-1 matrix has no rows for Tài Bạch, so D1-B coverage is not computed |
| tat_ach:liem_trinh | D-1, a reciprocal ruling and 空亡 |
| phu_the:tham_lang | D-1 rows that D1-B does not fully determine |

## Notes for the owner
吉 here is the same operand as the Mệnh RU.UNDEFINED_SET (A-45) and DSP-66, so it should be ruled once. A wide reading turns many favourable pair clauses on where no core 吉 star is present. A narrow reading keeps those clauses fail-closed on such charts. Neither option weakens an adverse clause.
