# 空亡 / 空劫 / 天空 / 耗 identities in 財帛宮 (D-04 extension)

> **Status: AWAITING OWNER.** AI-prepared research packet (Claude, claude-opus-5-5). This is not an owner decision, adoption, editorial verification or release. Any option marked "AI-preferred" is a research preference only and must not be read or cited as a decision. Source: Quanshu 紫微斗數全書 Juan 2 財帛宮, `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt:633-662` (J2). The transcription is not authenticated and no rights are cleared. Inputs: AI blocker investigation H, audit J and VCD research G (working files outside the repository, base main `3e543071`, not independently re-verified here); inventory [`../v3-p2-tai-bach-inventory/`](../v3-p2-tai-bach-inventory/README.md).

## Question
Which engine stars do 空亡, 空劫, 天空 and 耗 denote in the J2 Tài Bạch section? The register's D-04 is scoped to Mệnh claim #2; this packet asks whether and how it extends to Tài Bạch.

## Source lines (J2 財帛宮 and in-edition glosses)
- J2:639 加羊陀火鈴不聚極怕空亡
- J2:642 如耗劫天空常在官府中破財 (the Ming print reads 加耗 + 劫天空)
- J2:652 加空劫極貧, and the 空劫 tails at J2:634, 636, 643, 647, 648 and 650
- Glosses: J2:506 地空乃空亡之神; J2:92 天空地劫屬火; J2:511 天空入限; 大小耗 is placed only in the 博士 ring (J2:103; engine `tuviRules.mjs:146`)

## Options and consequences
| Option | Consequence |
| --- | --- |
| A. 空亡 = 地空 (J2:506; Tuần/Triệt not read); 空劫 = 地空 + 地劫; 天空 = Thiên Không or 地空 (disjunct); 耗 = 博士-ring 大耗/小耗 | Vũ Khúc L638-1/-4/-5 and L639-1 execute where no 羊陀火鈴/地空/地劫 is in Tài Bạch; L652-4 and L642-3 become evaluable on their pair charts once an EX-1 attachment row exists |
| B. As A, but 空亡 also includes Tuần/Triệt | UNRESOLVED until the marker is computable; the Vũ Khúc units stay blocked |
| C. 空劫 = Thiên Không | Conflicts with J2:92 |
| D. Status quo | As below |

Audit J H5 does not accept reading 耗 as only the Bác Sĩ-ring Hao without an owner ruling: the acceptable fail-closed form keeps an UNRESOLVED arm, so no 耗-tailed unit ships under the status quo. Audit J M1 notes that existing P2 star specs already encode 空劫 = 地空 + 地劫.

## Current fail-closed behaviour
空亡 is a refused marker (RU.MARKER, SP-01; `docs/engineering/CONDITIONAL_OPERATORS.md:36`). An exclusion arm on it is UNRESOLVED on every chart and withholds the unit everywhere. 空劫 exclusions already run fail-closed: or(地空, 地劫) gives EXCLUDED and Thiên Không gives UNRESOLVED.

## Notes for the owner
The 天空 = 地空 reading in this edition conflicts with modern Thiên Không usage; disclose it. AI-preferred (research preference, not a decision): A, scoped to the J2 edition.
