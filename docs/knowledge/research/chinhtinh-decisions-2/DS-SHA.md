# DS-SHA: bare 殺 (加殺, 無殺, 見殺, 有殺) and 兇殺

> **Status: AWAITING OWNER.** AI-prepared research packet (Claude, claude-opus-5-5). This is not an owner decision, adoption, editorial verification or release. An "AI-preferred" option is a research preference only and must not be cited as a decision. Source: 紫微斗數全書 Juan 2, `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt` (J2; its sha256 is in `occurrences.generated.json`). The transcription is not authenticated, and no rights are cleared. Cell counts come from `unlocks.generated.json` under the [counting rule](README.md#counting-rule). "Ready" means fully source-ready. It never means released.

## Question
In clauses such as 見殺全無, 無殺加有三人, 陷地加殺孤單 and 俱要無殺, what does a bare 殺 denote? Separately, what does 兇殺 (J2:693) denote? OD-H5-SCOPE-01 left the identity of bare 殺 open.

## J2 occurrences
All 171 occurrences of 殺 are in `occurrences.generated.json` (`terms.SHA`), each with a lexical tag:

| Tag | Count |
| --- | --- |
| The star 七殺 | 54 |
| **Bare 殺** | **59** |
| 四殺 | 19 |
| 兇殺 | 11 |
| 惡殺 | 10 |
| 耗殺 | 5 |
| 諸殺 | 4 |
| 劫殺 | 4 |
| 刑殺 | 2 |
| 二殺, 殺星, the 化殺 label | 1 each |

These are the bare 殺 occurrences in the palace sections, plus 兇殺 at J2:693:

| J2 | Window | Cell blocked |
| --- | --- | --- |
| 556 | 與巨門同無殺加有三人 | huynh_de:thai_duong |
| 557 | 陷宮加殺只一人 | huynh_de:vu_khuc |
| 558 | 巨門同無殺三人 | — (the huynh_de:thien_dong pair) |
| 564 | 天相和平有二三人，見殺全無 | huynh_de:thien_tuong, huynh_de:liem_trinh, huynh_de:vu_khuc |
| 567 | 陷地加殺孤單 | huynh_de:pha_quan |
| 571 | 祿存相生有兄弟見殺克害招怨 | — |
| 573 | 加廉殺破鈴孤克 (殺 abbreviates 七殺) | — |
| 596 | 武殺 (= 武曲 and 七殺) | — |
| 618 | 有殺先招祀子居長 | tu_tuc:thien_tuong |
| 623 | 見破殺羊陀火鈴 (= 破軍 and 七殺) | — |
| 628 | 吉星多無殺沖 | — |
| 629 | 陷宮加殺刑傷 | — |
| 815 | 逢殺不寧 | — |
| 819 | 貪狼同無殺加亦無刑 | — |
| 821 (x2) | 俱要無殺，加有殺，加也不免刑傷 | phu_mau:thien_co, phu_mau:thai_am |
| 829 | 紫微同無殺加雙全 | phu_mau:tham_lang |
| 833 | 無殺無刑 | phu_mau:thien_luong |
| 693 | 加羊陀並三方有兇殺死於外道 (兇殺) | thien_di:liem_trinh |

## How the Quanshu itself uses the term
- **殺 inside a list of stars abbreviates 七殺:** J2:573 廉殺破, J2:596 武殺, J2:623 破殺 and J2:235 破軍貪殺.
- **After 加 / 見 / 無 / 有 with no list, the same sections use 殺 as a class.** J2:833 sets 加四殺有刑 against 無殺無刑 in one sentence, so there 無殺 is the negation of the 四殺 class.
- **J2:601** 若加羊陀火玲空劫殺忌 lists 殺 after 空劫 and before 忌. There 殺 cannot be 羊陀火鈴, which are already named. It is a further item: 七殺, or the star 劫殺.
- **殺 is also a transformation label,** as in J2:75 貪狼化桃花殺 and J2:219 廉貞化殺. These are not operands.
- **兇殺 and 惡殺 (21 occurrences)** are always unlisted classes. The edition never enumerates their members.

## Options
| Option | Reading | Source support |
| --- | --- | --- |
| SHA-A (AI-preferred) | After 加/見/無/有, bare 殺 = the 四殺 class (羊陀火鈴, read disjunctively). 七殺, 地空 and 地劫 form a wider arm that evaluates UNRESOLVED. Inside a star list, 殺 = 七殺. | J2:833, 573, 596, 623 |
| SHA-B | Bare 殺 = 七殺 only | The list usage at J2:573/596/623. Weak support for the 無殺 tails. |
| SHA-C | Bare 殺 = 羊陀火鈴空劫 plus 七殺 (the widest reading) | The J2:601 list |
| SHA-D | Status quo | — |
| 兇殺 | Stays UNRESOLVED under every option, because the edition never enumerates it | J2:693 |

How SHA-A evaluates:
- An exclusion such as 見殺 is EXCLUDED where a 四殺 star is in the palace.
- It is UNRESOLVED where only a wider-arm star is present.
- It is NO_MATCH where neither is present.
- So a favourable clause gated by 無殺 is served only on charts with no wider-arm star either.

## Cells
- **Need DS-SHA (12):** huynh_de:liem_trinh, huynh_de:pha_quan, huynh_de:thai_duong, huynh_de:thien_tuong, huynh_de:vu_khuc, phu_mau:thai_am, phu_mau:tham_lang, phu_mau:thien_co, tat_ach:liem_trinh, thien_di:liem_trinh, thien_di:tham_lang, tu_tuc:thien_tuong.
- **Ready with SHA alone (1):** huynh_de:thien_tuong.
- **Ready with SHA + D1-B (7):** huynh_de:thien_tuong, huynh_de:thai_duong and the five D1-B-only cells.
- tu_tuc:thien_tuong also needs the [見 zone](KIAN-ZONE.md) ruling.
- thien_di:liem_trinh is counted as never ready here: its blocker is 兇殺, which no SHA option enumerates (`NEVER:XIONGSHA_UNENUMERATED` in `unlocks.generated.json`). It also needs the 三方 zone ([見 zone](KIAN-ZONE.md)). An explicit 兇殺 ruling would be a further decision.
