# Tật Ách batch 1: five solo openings (research packet)

**Scope.** Research only (`scope: RESEARCH_ONLY`, `releaseAuthority: NONE`). This is AI domain research by Claude (`claude-opus-5-5`); no human, expert or owner decided anything here. Source: Juan 2 疾厄宮 (J2:663-686), `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt` (LF sha256 `b824c61e…`), unauthenticated, rights UNRESOLVED. First Tật Ách packet. Every reading is a traditional symbolic image, never a medical prediction.

**J2:664** 先看命宮星曜落陷加羊陀火鈴空劫化忌守照如何，又看疾厄宮星曜善惡廟旺落陷如何斷之 is a reading order (Mệnh stars first, then the Tật Ách stars). Under R-P2-3 (`../v3-domain-rulings-p1/P2_RULINGS.md`, items 1-2) a preamble adds no hidden condition, so no unit inherits it. It is disclosed in every unit and in the editorial text, never encoded.

| Unit | J2 | Clause | Mode | Malefics / supporting stars in Tật Ách | Open co-hosts (UNRESOLVED) |
| --- | --- | --- | --- | --- | --- |
| `P2:tu_vi:tat_ach:1` | 665 | 紫微災少 (FAVOURABLE) | own tail | Kình, Linh, Không, Kiếp EXCLUDED (同羊鈴主有暗疾 / 加空劫主疢疾心氣疾, entry-level; PAIR_LEVEL alt.); Đà La, Hỏa Tinh, Lộc Tồn UNRESOLVED | Tham Lang, Thất Sát |
| `P2:thien_phu:tat_ach:1` | 671 | 天府災少臨災有救 (FAVOURABLE) | own tail | six EXCLUDED (加羊陀火鈴空劫有瘋疾, mid-entry); Lộc Tồn UNRESOLVED | Vũ Khúc |
| `P2:thien_tuong:tat_ach:1` | 675 | 天相災少面皮黃腫血氣之疾 (MIXED, both limbs) | OPEN | six malefics and five supporting stars UNRESOLVED | none |
| `P2:that_sat:tat_ach:1` | 676 | 七殺幼年多災，長主痔疾 (UNFAVOURABLE) | OPEN | same (end tail 加擎羊四肢有傷殘 intensifies) | Tử Vi |
| `P2:pha_quan:tat_ach:1` | 677 | 破軍幼年瘡癩濃血羸黃 (UNFAVOURABLE) | OPEN | same | none |

CO-1 supporting-star lines J2:678-685 are re-read in `units.src.mjs`. None is reconciled with a host reading, so a live arm is UNRESOLVED. For the favourable units, Văn Xương / Văn Khúc / Tả Phù / Hữu Bật without a malefic agree (災少 / 平和 / 逢災有救) and do not withhold. J2:685 羊鈴主一生災少 runs against the J2:665 tail; there the own tail excludes.

## Cells not taken (re-verified against derived-juan2.txt)

- **Thiên Cơ J2:666** 天機繈褓多災，陷地頭面破相 …加羊火陷宮有目疾: grade-keyed adverse clauses (陷地, 陷宮; D-1). Every Thiên Cơ pair inherits them.
- **Thái Dương J2:667** 太陽頭風，太陰同加化忌，羊陀主眼目有傷，陷宮亦主目疾欠光明: grade-keyed adverse clause 陷宮 (D-1) and 化忌 (D-3).
- **Vũ Khúc J2:668** …貪狼同廟旺無疾，陷地加四殺，眼手足疾痔疾瘋瘡: grade-keyed (廟旺 / 陷地, D-1) and 四殺 undefined; 七殺同 pair co-host J2:676 adds 武曲同加四殺手足傷殘 (undefined set).
- **Thiên Đồng J2:669** 天同入廟災少: the opening is grade-keyed (D-1); pairs carry 加四殺 (undefined) and the co-host Cự Môn 加忌 (D-3).
- **Liêm Trinh J2:670** 廉貞繈褓災瘡腰足之疾，入廟加吉和平 …陷地眼疾災多: grade-keyed (入廟 / 陷地, D-1) and 吉 undefined; the 七殺破軍天府同災少 pairs meet the co-host readings 廉貞同主目疾 (J2:676, contradiction), 廉貞同加羊火四肢有傷殘 (J2:677) and 廉貞同加劫殺空亡 (J2:671, 殺 / 空亡 undefined).
- **Thái Âm J2:672-673** 太陰廟旺無災，陷地災多: grade-keyed (D-1).
- **Cự Môn J2:674** 巨門少年膿血之厄 …加忌有耳目之憂: the adverse tail 加忌 needs Hóa Kỵ (D-3, not adopted); it can be neither tested nor shown as a gate.
- **Tham Lang, Thiên Lương**: no entry in J2:663-686.

Files: `units.src.mjs`, `build-units.mjs`, `tat-ach-units.json`, `witness-inputs.json` (`tools/search-witnesses.mjs <this dir> --write`, 37 engine casts), `validate-tat-ach.mjs` (+ test). Family `tatach1` (wave 5, `backend/scripts/registerPalaceUnits.mjs`).
