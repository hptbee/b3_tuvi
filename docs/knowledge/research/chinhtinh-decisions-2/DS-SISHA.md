# DS-SISHA: the set 四殺

> **Status: AWAITING OWNER.** AI-prepared research packet (Claude, claude-opus-5-5). This is not an owner decision, adoption, editorial verification or release. An "AI-preferred" option is a research preference only and must not be cited as a decision. Source: 紫微斗數全書 Juan 2, `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt` (J2; its sha256 is in `occurrences.generated.json`). The transcription is not authenticated, and no rights are cleared. Cell counts come from `unlocks.generated.json` under the [counting rule](README.md#counting-rule). "Ready" means fully source-ready. It never means released.

## Question
Which stars make 加四殺 true and 無四殺 false, and is the set read disjunctively (any one member is enough)? This extends [D-8 star groups](../v3-p2-tai-bach-decisions/D-8-STAR-GROUPS.md) from Tài Bạch to every palace.

## J2 occurrences (all 19)
| J2 | Section | Window |
| --- | --- | --- |
| 506 | 命 (the 地空 gloss) | 有吉禍輕，四殺加少者平常論 |
| 509 | 命 | 若逢四殺同身命 |
| 537 | 命 | 雖四殺沖破也主富貴 |
| 580 | 夫妻 | 巨門同無羊陀火鈴空劫不克，有此四殺，反空劫定克 |
| 582 (x2) | 夫妻 | 加四殺欠和生離; 巨門同加四殺亦克 |
| 587 | 夫妻 | 太陽同無四殺加諧老 |
| 640 | 財帛 | 加四殺空劫或九流人生財成家 |
| 648 | 財帛 | 武曲同加四殺百工生財 |
| 668 | 疾厄 | 陷地加四殺，眼手足疾痔疾瘋瘡 |
| 669 | 疾厄 | 天梁同加四殺心氣疾 |
| 675 | 疾厄 | 武曲同加四殺破相 |
| 676 | 疾厄 | 武曲同加四殺手足傷殘 |
| 696 | 遷移 | 廉貞同加四殺，在外艱難 |
| 823 | 父母 | 巨門同加四殺空劫早克 |
| 825 | 父母 | 加四殺重拜父母 |
| 828 | 父母 | 太陽同無四殺父母雙全 |
| 833 (x2) | 父母 | 天同同加四殺有刑; 加四殺空劫亦克早 |

## How the Quanshu itself uses the term
- **J2:580 defines the term inside the section:** 無羊陀火鈴空劫不克，有此四殺，反空劫定克. 此四殺 ("these four 殺") points back to the four stars just named, 羊陀火鈴. 空劫 is named separately in the next phrase. This is a local gloss inside one 夫妻 entry (巨門同), not a general definition.
- **J2:640, 823 and 833** write 四殺空劫 as two items, so 空劫 is not a member of 四殺.
- **J2:506** 四殺加少者 / 多者 counts how many members are present, which fits a set of four.

## Options
| Option | Reading | Source support |
| --- | --- | --- |
| SISHA-A (AI-preferred) | 四殺 = 擎羊, 陀羅, 火星, 鈴星, read disjunctively. A conjunctive reading is structurally impossible, because 擎羊 and 陀羅 never share a palace. | J2:580, 640, 823, 833 |
| SISHA-B | As A, with 空劫 added as a wider arm that evaluates UNRESOLVED | 反空劫 is adjacent in J2:580 |
| SISHA-C | Status quo | — |

## Cells
- **Need DS-SISHA (9):** phu_mau:thai_am, phu_mau:thai_duong, phu_mau:thien_dong, phu_mau:thien_luong, phu_the:thien_dong, tai_bach:thien_tuong, tat_ach:thien_dong, tat_ach:vu_khuc, thien_di:tham_lang.
- **Ready with SISHA alone (1):** phu_the:thien_dong.
- **Ready with SISHA + D1-B (6):** phu_the:thien_dong and the five D1-B-only cells.
- Under SISHA-B, every 加四殺 clause stays UNRESOLVED on charts where 地空 or 地劫 is present. B therefore serves fewer charts than A, but it unlocks the same cells.

## Notes for the owner
Audit J M2 in the D-8 packet notes that the research drafts already base their exclusions on reading 四殺 from J2:580. Adopting a different set under D-8 would remove that basis.
