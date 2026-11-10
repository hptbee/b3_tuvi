# ID-HAO / ID-KONG: the identities of 耗 and 空亡 (plus bare 空)

> **Status: AWAITING OWNER.** AI-prepared research packet (Claude, claude-opus-5-5). This is not an owner decision, adoption, editorial verification or release. An "AI-preferred" option is a research preference only and must not be cited as a decision. Source: 紫微斗數全書 Juan 2, `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt` (J2; its sha256 is in `occurrences.generated.json`). The transcription is not authenticated, and no rights are cleared. Cell counts come from `unlocks.generated.json` under the [counting rule](README.md#counting-rule). "Ready" means fully source-ready. It never means released.

## Question
Which engine stars does a bare 耗 in a palace tail denote (加羊陀火鈴空劫耗忌, 遇耗, 空耗, 耗忌全無)? Which does 空亡 denote (極怕空亡, 劫殺空亡)? And which does a bare 空 outside 空劫 denote (陷空, 火鈴空忌)? The packet extends [D-04](../v3-p2-tai-bach-decisions/D-04-KONG-IDENTITIES.md) (Tài Bạch) to every palace. The campaign brief rules that 耗 is not assumed to be only Đại Hao.

## J2 occurrences: 耗 (all 29)
| J2 | Tag | Window |
| --- | --- | --- |
| 80 | 化耗 label | 破軍屬水北鬥化耗 |
| 103 (x3) | 小耗, 小耗, 大耗 | 大小耗屬火小耗錢財大耗退祖 |
| 192 | bare | 若加耗殺來沖破 |
| 332 | bare | 逢天機耗殺清閑 |
| 367 | 化耗 label | 破軍水，北鬥化耗星 |
| 385 | bare | 殺湊破軍防破耗 (here a verb: "loss") |
| 528 | bare | 如遇羊陀耗使空劫 |
| 580 | bare | 遇耗非禮成婚 |
| 585 | bare | 加羊陀火鈴空劫耗忌 |
| 628 | bare | 見耗殺忌，在本宮絕嗣 |
| 642 | bare | 如耗劫天空常在官府中破財 |
| 648 | bare | 加羊陀火鈴空劫耗忌 |
| 655 | bare | 加羊陀火鈴空劫耗忌 |
| 656 | bare | 羊陀火鈴空劫耗忌先無後有 |
| 662 | bare | 遇兇惡空劫耗忌星其月損財 |
| 696 | bare | 加羊陀火鈴空劫耗殺流年遭兵劫掠 |
| 729 | bare | 加羊陀火鈴空劫耗忌背主難招 |
| 730 | bare | 加羊陀火鈴空劫耗忌 |
| 731 | bare | 見羊陀火鈴耗忌欠力 |
| 735 | bare | 加空劫耗忌全欠力 |
| 736 | bare | 逢兇忌耗殺 |
| 745 | bare | 無羊陀火鈴空耗全美 |
| 769 | 大耗 | 破軍大耗同破蕩家產 |
| 779 | bare | 耗忌全無 |
| 788 | bare | 逢兇殺忌耗退敗 |
| 793 | bare | 加羊陀火鈴空劫忌耗 |
| 798 | bare | 加羊陀火鈴空劫耗忌 |

## J2 occurrences: 空亡, 天空, 地空 and bare 空
`terms.KONG` lists all 47 occurrences. 38 of them are in 命 or general text, and most of those are 空門 ("Buddhist gate"), which is not a star. These are the ones with operand force:

| J2 | Window | Note |
| --- | --- | --- |
| 92 | 天空地劫屬火 | The edition pairs 天空 with 地劫 |
| 116 | 空亡惡曜三方見 | |
| 349 | 落空亡無威力 | |
| 506 | 地空乃空亡之神 | Gloss: 地空 is the spirit of 空亡 |
| 511 | 天空入限破田莊 | |
| 516 | 極忌截路空亡 | |
| 536 | 但嫌截路空亡、旬空、亦畏忌天空 | Three separate items |
| 594 | 加羊陀火鈴空劫見截路空亡孤單 | |
| 639 | 加羊陀火鈴不聚極怕空亡 | tai_bach:vu_khuc |
| 642 | 如耗劫天空 | tai_bach:liem_trinh |
| 653 | 將同陀火鈴空敗寒儒輩 | Bare 空 |
| 671 | 廉貞同加劫殺空亡，半途傷殘 | tat_ach:liem_trinh |
| 714 | 陷空怨主 | Bare 空; no_boc:thien_co |
| 745 | 無羊陀火鈴空耗全美 | Bare 空; quan_loc:thien_phu |
| 771 | 加羊陀火鈴空忌全無 | Bare 空; dien_trach:thien_dong |

## How the Quanshu itself uses the terms
- **耗 has three in-edition referents:**
  - the Bác Sĩ-ring 大耗 and 小耗 (J2:103, where 小耗 means wealth loss and 大耗 means losing the ancestral estate; engine `tuviRules.mjs:146`);
  - 破軍 itself, whose transformation label is 化耗 (J2:80, 367);
  - the plain word "loss" (J2:385 防破耗).
- **J2:769 names 破軍 and 大耗 side by side** (破軍大耗同), so the edition keeps them apart.
- **In the tail formula 羊陀火鈴空劫耗忌,** 耗 sits in a list of malefic stars, so a star reading (大耗 or 小耗) fits better than 破軍.
- **空亡 has two in-edition readings:**
  - J2:506 glosses 地空 as 空亡之神;
  - J2:536 lists 截路空亡, 旬空 and 天空 as three distinct items, and J2:516 and 594 name 截路空亡 on its own.
  - So 空亡 is either 地空 (J2:506) or the Tuần/Triệt marker family (J2:516, 536, 594). The edition supports both.
- **Bare 空 after 羊陀火鈴 without 劫** (J2:653, 745, 771) is most likely a shortening of 空劫 or 地空. J2:714 陷空 could also mean "in a 陷 palace and empty".

## Options
| Group | Option | Reading | Source support |
| --- | --- | --- | --- |
| 耗 | HAO-A (AI-preferred) | Bare 耗 in a star list = 大耗 or 小耗 (disjunctive). 破軍 is not counted. Each result discloses that 耗 could also be read as 大耗 alone. | J2:103, 769 |
| 耗 | HAO-B | 耗 = 大耗 only (the 退祖 sense) | J2:103 |
| 耗 | HAO-C | 耗 = 大耗, 小耗 or 破軍 | J2:80, 367 |
| 耗 | HAO-D | Status quo (fail-closed) | — |
| 空亡 | KONG-A (AI-preferred, matching D-04 A) | 空亡 = 地空. 截路空亡 and 旬空 stay separate refused markers. Bare 空 in a star list = 地空. | J2:506 |
| 空亡 | KONG-B | 空亡 also includes Tuần/Triệt | J2:516, 536, 594. UNRESOLVED until the marker is computable (RU.MARKER, SP-01). |
| 空亡 | KONG-C | Status quo | — |

天空 (J2:642) stays the D-04 disjunct (Thiên Không or 地空), in conflict with J2:92. That conflict must be disclosed.

## Cells
- **Need ID-HAO (11):** dien_trach:pha_quan, dien_trach:vu_khuc, phu_the:thai_am, phu_the:thai_duong, phuc_duc:thai_duong, phuc_duc:thien_phu, quan_loc:thien_phu, tai_bach:liem_trinh, tai_bach:that_sat, tai_bach:thien_tuong, thien_di:tham_lang.
- **Need ID-KONG (7):** dien_trach:thien_dong, menh:that_sat, no_boc:thien_co, tai_bach:liem_trinh, tai_bach:pha_quan, tai_bach:vu_khuc, tat_ach:liem_trinh.
- **Ready with either one alone, or with either one + D1-B:** none of the cells above. With D1-B, only the five D1-B-only cells are ready.
- **The cells need these together:**

| Cell | Needs |
| --- | --- |
| dien_trach:pha_quan | HAO + D-3 |
| phuc_duc:thien_phu | HAO + D-3 |
| tai_bach:thien_tuong | HAO + D-3 + SISHA |
| phuc_duc:thai_duong | HAO + D-3 + 吉 |
| dien_trach:thien_dong | KONG + D-3 |
| tai_bach:vu_khuc | KONG + D-3 |

- HAO + D-3 together add three cells on top of D1-B: dien_trach:pha_quan, phuc_duc:thien_phu and, with 吉, phuc_duc:thai_duong. D1B + JI + HAO + D3 gives 88 cells.
