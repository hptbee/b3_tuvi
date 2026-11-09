# DS-SHENGZHI: 相生 and 製 / 製化

> **Status: AWAITING OWNER.** AI-prepared research packet (Claude, claude-opus-5-5). This is not an owner decision, adoption, editorial verification or release. An "AI-preferred" option is a research preference only and must not be cited as a decision. Source: 紫微斗數全書 Juan 2, `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt` (J2; its sha256 is in `occurrences.generated.json`). The transcription is not authenticated, and no rights are cleared. Cell counts come from `unlocks.generated.json` under the [counting rule](README.md#counting-rule). "Ready" means fully source-ready. It never means released.

## Question
What does a bare 相生 (天府相生, 祿存相生, 見羊陀相生有製) test on a chart, and what does 製 / 無製 test?

## J2 occurrences (all 18)
| J2 | Window |
| --- | --- |
| 61 | 論星辰生克製化 (method heading) |
| 62 | 星曜全明生克製化之機，次看落於何宮 |
| 64 | 金入火鄉 火入水鄉 水入土鄉 土入木鄉 俱為受製 |
| 127 | 紫微…其威製七殺降火鈴 |
| 332 | 僧道受製誥 (a different word: 製誥, an imperial decree) |
| 358 | 若是殺強無製伏 |
| 367 | 天梁天府能製其惡 |
| 571 | 祿存相生有兄弟 |
| 574 | 鈴星入廟相生有兄弟 |
| 584 | 天府相生寵愛夫主貴 |
| 593 | 文曲相生會太陰諸吉星諧老 |
| 594 | 祿存相生無克 |
| 604 (x2) | 專看刑殺守本宮無製化相生，必然絕祀 |
| 622 (x3) | 見羊陀相生有製，無製見空劫火陀少子 |
| 838 | 加文昌相生無刑 |

J2:63 (如廉真屬火在寅宮，乃木鄉能生廉真之火) contains no 相生 token. It is listed here because it is the edition's worked example of the method.

## How the Quanshu itself uses the terms
- **J2:61-64 defines the terms inside the edition.**
  - 生 is element generation between a star and the palace it sits in. J2:63 says 寅 is a 木 palace, and 木 generates the 火 of 廉貞.
  - 受製 is a star sitting in a palace whose element controls it (J2:64: 金入火鄉, and so on).
- **The star elements are given in J2:66-83,** for example 天府屬土, 祿存屬土, 文曲屬水 and 破軍屬水.
- **Only one branch element is stated in the edition** (寅 = 木, in the J2:63 example). The full branch table is external.
- **A second sense is "restrain":** one star curbing another, as in J2:127 製七殺 and J2:367 能製其惡. This is not an element test.

## Options
| Option | Reading | Source support |
| --- | --- | --- |
| SZ-A (AI-preferred, disclosed) | 相生 = the element of the palace branch generates the element of the star (the J2:63 direction). 受製 / 有製 = the J2:64 control relation. Branch elements come from the standard table, labelled as external. | J2:61-64 |
| SZ-B | As SZ-A, but 相生 is also true when the star's element generates the palace's | 相 means "mutual"; J2:62 生克 |
| SZ-C | 製 in J2:622 = a restraining star is present (紫微, 天府 or 天梁, per J2:127 and 367) | J2:127, 367 |
| SZ-D | Status quo (RU.READING_OPEN) | — |

## Cells
- **Need DS-SHENGZHI (3):** phu_the:thien_phu, tu_tuc:pha_quan, tu_tuc:tu_vi.
- **Ready with SHENGZHI alone:** none.
- **Ready with SHENGZHI + D1-B:** none of the three. Each needs more:

| Cell | Also needs |
| --- | --- |
| phu_the:thien_phu | The [見 zone](KIAN-ZONE.md) ruling |
| tu_tuc:pha_quan | The 見 zone, and D-1 rows that D1-B does not fully determine (J2:622) |
| tu_tuc:tu_vi | The 見 zone, 吉, and D-1 rows that D1-B does not fully determine (J2:605, 622) |

## Notes for the owner
J2:604 also uses the phrase 製化相生. Ruling DS-SHENGZHI does not rule J2:604; that sentence is the separate [H5](H5-J2-604.md) question.
