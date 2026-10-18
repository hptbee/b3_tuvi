# Codex engineering handoff (knowledge-wave-2)

Claude owns research; Codex owns implementation, catalogs, formulas, registries, schemas, validators, CI and migrations.

Every item here is a **research observation for Codex to verify independently**. Nothing is applied by this packet. Anything that changes runtime-visible data needs Codex's normal review and, where the repository requires it, separate authorization.

## Formations (Checkpoint 1)

| ID | Item | Evidence | Proposal |
| --- | --- | --- | --- |
| H-F1 | Source-to-formula discrepancies for all 63 formations | [FORMATION_FORMULA_DISCREPANCIES.md](FORMATION_FORMULA_DISCREPANCIES.md) (167 observations); [FORMATION_EVIDENCE_DELTA.json](FORMATION_EVIDENCE_DELTA.json) | Review each against `combinations.json` and `formulaV1.mjs`. The highest-impact cases: **combo_17** (the executable default requires neither Lộc in Mệnh; every witness puts both in Mệnh, and the split Tài/Quan form belongs to a different pattern, 合祿拱祿); **combo_20** (sources: 雄宿朝元 at 申/未; runtime: Dần/Thân); **combo_38** (the Ming commentary defines 日月同臨 as the opposite palace, both orientations, 丙辛); **combo_49** (runtime adds a Không/Kiếp group; the same section glosses 四殺 = 羊陀火鈴); **combo_48** (定貴局: 天刑 + 廉貞 同臨, noble; 太微賦註解: a 羊貞 flank, adverse); **combo_41** (three Ming definitions of 馬頭帶劍/箭); **combo_53** (the source condition is 祿 broken by 忌) |
| H-F2 | Stale state in `combination-research.json` | combo_18 still says NOT_IMPLEMENTED with `ruleId: null`, but `formulaV1.mjs` has an ACTIVE row. `ruleId` is null for combo_18, 33, 47, 52, 53. combo_44's runtime note "historical name not established" is contradicted by WS1:45 帝遇凶徒. 33 formations recorded as PASSAGE_NOT_LOCATED now have passages (PR #83 + this wave). | Update through the normal review process; do not copy decisions from this packet |
| H-F3 | Catalog names attested only for other formations | combo_31 (半天折翅, not 折齒); combo_42 (only 財印夾祿 / 財蔭夾印 exist, both structurally impossible as written); combo_52 (兩重華蓋 = 祿存化祿坐命遇空劫; 兩重天祿天馬 = two Lộc and one Mã); combo_22 (刑忌夾印 in no witness); combo_51 (no historical source) | Product/catalog decision; research cannot rename |
| H-F4 | Structural observations | the combo_04 condition is redundant; combo_62's catalog "đồng cung" is impossible; combo_56's catalog text could read as both Hao in one palace; the 全書's 劫空夾命 example puts 空 at 亥 (a flank needs 戌), and this is in the Ming print too | Confirm with the engine; catalog text only |

## Supporting stars (Checkpoint 2)

| ID | Item | Evidence | Proposal |
| --- | --- | --- | --- |
| H-S1 | Index policy for supporting stars | [SUPPORTING_STAR_COVERAGE_CONTRACT.md](SUPPORTING_STAR_COVERAGE_CONTRACT.md) | Decide whether to adopt a separate star × relation × context index. **Do not** add supporting stars to the 168-cell metric. |
| H-S2 | Identity IDs for polysemous operands | [OPERAND_TERMINOLOGY_COLLATION.md](OPERAND_TERMINOLOGY_COLLATION.md) | Keep source words. Map 刑, 忌, 空, 祿 and 耗 to star IDs only per clause gloss. Examples: 刑 = 擎羊 in 紫微居午無刑忌 (WS3:299 note, also in the W1 Ming print, AI reading). 刑囚夾印 has two incompatible glosses in the same print: 天刑 + 廉貞 同臨 (定貴局, WS1:835) vs a 羊貞 flank (W1 太微賦註解, AI reading), so keep a record per clause and do not pick one referent. 空亡 = 截路空亡 in 馬遇空亡 (W1 太微賦註解; AI reading, pending human check). |
| H-S3 | combo_63 star identity | the catalog requires Địa Không; `formulaV1.mjs` uses Thiên Không. In the 全書 family, 天空 is *possibly* the hour-placed 地空 (W2 quotes 天空 inside its 地空 entry; one AI-only W1 gloss points to hour placement), while the engine's Thiên Không is the Thái Tuế + 1 star (a T1 convention). The identity is not settled. | Decide per profile; record which identity each predicate uses |
| H-S4 | Triệt and 正/傍 空亡 | the W1 太微賦註解 distinguishes 正截路空亡 (申 for 甲) from 傍空 (酉); the engine marks both Triệt palaces equally | Observation; any change needs a source-scoped decision |
| H-S5 | Runtime brightness for supporting stars | `starStatus.json` marks Văn Xương, Văn Khúc, Thiên Mã, Lộc Tồn and the four Hóa. Lộc Tồn all-M matches the 全書 祿存十二宮皆入廟 (WS3:589; W1 卷五), and Thiên Mã Hợi = H matches a T1 note. The Văn Xương / Văn Khúc marks (丑 and 巳 hãm), Thiên Mã Thân = Đ and the four Hóa marks match no witness table found. Hóa Kỵ is hãm in all 12 palaces in the runtime, while T1 §3.26 gives đắc at Thìn, Tuất, Sửu, Mùi. | Trace or label as unsourced |
| H-S6 | Spelling variants | runtime "Tả Phù" vs Tả Phụ; "Thiên Diêu" vs T1 Thiên Riêu; Trường/Tràng Sinh; Hỉ/Hỷ Thần | Display-name decision |
| H-S7 | Placement differences vs T1 (observations) | Khôi/Việt for Canh years (engine Sửu/Mùi vs T1 Ngọ/Dần); Lưu Hà for Đinh, Canh, Tân | Variant documentation (TU_VI_SCHOOL_VARIANTS), not a correction |

## Brightness, Tứ Hóa, temporal (Checkpoint 3)

| ID | Item | Evidence | Proposal |
| --- | --- | --- | --- |
| H-B1 | Provenance of the runtime 14-star brightness table | `starStatus.json` equals T1 §3 cell for cell (verified for all 14 stars by the CP3 critic). `tuviRules.mjs` L28 attributes it to "Tử Vi Đẩu Số Toàn Thư". | Relabel the provenance as T1 (Tân Biên), or document the mapping. The Ming/Qing 全書 tables differ in grade on many cells ([BRIGHTNESS_SOURCE_MATRIX.md](BRIGHTNESS_SOURCE_MATRIX.md)). |
| H-B2 | Supporting-star and Hóa brightness marks | Văn Xương/Văn Khúc runtime H cells contradict T1 đắc (Xương 丑巳未; Khúc 丑辰巳亥); Thiên Mã has only 4 runtime entries; Hóa Kỵ is H at all 12 branches | Trace each mark to a source or label it unsourced |
| H-B3 | No default brightness table | Ming chart, Ming verse tables, Qing chart/tables, T1 and V1 disagree in grade; polarity mostly agrees | A default-table decision needs the evidence listed in BRIGHTNESS_SOURCE_MATRIX §E; research does not choose one |
| H-T1 | Year-stem Tứ Hóa variants | `tuHoaMap.json` = iztro default = T1 except 辛. **庚**: Ming print reads 日武同相 (天同科, 天相忌); the Qing 全書 reads 日武陰同 (= runtime). **壬**: both Ming and Qing 全書 read 梁紫府武 (天府化科); runtime and T1 have 左輔化科. T1's 辛 Quyền reads Thiên Lương in its text layer (likely typo; page image unchecked). | Record as profile variants with source labels. A variant switch, if ever wanted, is an engineering and product decision; W1 readings need a human check first. |
| H-T2 | Time-dependent 四化 | No witness read (全書 Ming/Qing, Daozang, T1, V1, H1) states lưu-niên 四化 or 飛星/宮干 四化; the runtime `tu_hoa_han` is blocked | Keep blocked; decadal/annual 四化 remains an iztro modern convention |
| H-TM1 | Đại hạn starting palace | Ming and Qing 全書: 陽男陰女 from 父母宮 (命前一宮), 陰男陽女 from 兄弟宮 (命後一宮); the Ming print lacks 順行/逆行. Runtime/iztro/T1 start at Mệnh. (Known in B3 since `fortune/ziwei-quanshu-juan2-limits.txt`; now Ming-attested.) | Profile difference; no change implied |
| H-TM2 | 斗君 (monthly) anchor | 全書 (Wikisource 卷二 l.145–149): count from the 流年太歲 palace; T1 counts from the tiểu hạn palace | Record if a monthly layer is ever built |

Checkpoint 4 adds gap-delta items.
