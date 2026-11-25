# Wave 20 Workstreams C & D — External Classical Primary Source Acquisition & Supporting-Star Expansion

> **GOVERNANCE LOCK (FAIL-CLOSED):** `status: "INERT"`, `publication: "WITHHELD"`, `registeredInV3Release: false`, `interpretationAllowed: false`, `ownerAuthorized: false`, `releaseAuthorized: false`, `isPermissionToPublish: false`, `claimedReleasedDelta: 0`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`.

- **Schema:** `b3.supporting-wave20-external-classical-acquisition/1`
- **Canonical `packageSha256`:** `f004efa95f523a19c67301e41d8e2919d85d65fa8e8bd64e8223098f8b6a1d93`
- **Acquired Classical-Passage-Backed Records:** **30** (**26** newly entered from Wave 19 `NO_SOURCE` + **4** upgraded from Wave 19 `SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE`)
- **Structured Pipeline Expansion:** **290 -> 316 / 948** (remaining `NO_SOURCE`: 465 -> 439; remaining locator-only: 43 -> 39)
- **Zero Overlap:** `overlapWithLedger241Count: 0`, `overlapWithBarredOrQuarantinedCount: 0` (preserves `OD-SRC-TB-01` and `OD-SUP-KV-01` completely)
- **Live Witness Verification:** **30/30** positive & negative `ENGINE_CAST` witnesses verified via `castLocalChart`

## Newly Acquired Public-Domain Classical Sources

| Source ID | Title | Edition | School Attribution | Records | URL |
| --- | --- | --- | --- | ---: | --- |
| `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` | 《紫微斗數》（萬曆續道藏本） | 明·萬曆三十五年（1607）《萬曆續道藏》刻本，署陳摶撰（維基文庫／中國哲學書電子化計劃公開古籍文本） | `WANLI_XU_DAOZANG_SHIBA_FEIXING_1607` | 25 | https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8 |
| `EXT_ZWDSS_QUANSHU_JUAN1` | 《紫微斗數全書》 | 明·羅洪先序／清刻本《紫微斗數全書》卷一（維基文庫公開古籍文本） | `CLASSICAL_ZWDSS_QUANSHU_NANBEIDOU` | 2 | https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8%E5%85%A8%E6%9B%B8/%E5%8D%B7%E4%B8%80 |
| `EXT_ZWDSS_QUANSHU_JUAN2` | 《紫微斗數全書》 | 明·羅洪先序／清刻本《紫微斗數全書》卷二（維基文庫公開古籍文本） | `CLASSICAL_ZWDSS_QUANSHU_NANBEIDOU` | 1 | https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8%E5%85%A8%E6%9B%B8/%E5%8D%B7%E4%BA%8C |
| `EXT_ZWDSS_QUANSHU_JUAN3` | 《紫微斗數全書》 | 明·羅洪先序／清刻本《紫微斗數全書》卷三（維基文庫公開古籍文本） | `CLASSICAL_ZWDSS_QUANSHU_NANBEIDOU` | 2 | https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8%E5%85%A8%E6%9B%B8/%E5%8D%B7%E4%B8%89 |

## Provenance & Rights Posture

All classical Chinese passages were acquired verbatim from public-domain Ming/Qing archival texts hosted on Chinese Wikisource (CC-BY-SA 4.0 transcription/editorial wrapper) and Chinese Text Project (ctext.org). Neither source authentication nor rights clearance is claimed; all records remain strictly INERT / WITHHELD pending formal editorial and owner domain rulings.

- **School Separation Policy:** Passages from the 1607 Ming Daoist Canon *Wanli Xu Daozang* (`WANLI_XU_DAOZANG_SHIBA_FEIXING_1607`) belong to the classical 18-Flying-Star (*Shiba Feixing Ce Tian*) system whose placement rules differ from the Southern/Northern Dipper *Ziwei Doushu Quanshu* (`CLASSICAL_ZWDSS_QUANSHU_NANBEIDOU`). Every record carries explicit `schoolAttribution`, `conditions`, and `semanticExclusions` requiring owner domain reconciliation before any future runtime release.
- **Temporal/Limit Scope Honesty:** Passages from *Ziwei Doushu Quanshu* whose classical clauses govern limit/annual transits or general natal-year seats carry explicit temporal/scope conditions and are never misrepresented as unconditional natal static-seat readings.

## Acquired Candidate Cells (30)

| # | Cell | Previous Wave 19 Category | Source ID | Chapter / Section | Classical Passage (Verbatim) |
| ---: | --- | --- | --- | --- | --- |
| 1 | `benh_phu:tat_ach` | `SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE` | `EXT_ZWDSS_QUANSHU_JUAN2` | 卷二·安十二宮太歲殺祿訣（博士十二神） | 病符帶疾耗退祖，伏兵官府口舌纏，生年坐守十二殺，方敢斷人禍福源。 |
| 2 | `dia_vong:tat_ach` | `NO_SOURCE` | `EXT_ZWDSS_QUANSHU_JUAN3` | 卷三·論大小限星辰過十二宮遇十二支所忌訣 | 辰生人忌行辰年又忌行到辰限為天羅，又忌行到戌為地網，限遇此災晦疾厄之險，官非破財憂制連連矣。 |
| 3 | `hong_loan:no_boc` | `NO_SOURCE` | `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` | 卷一·六奴僕宮（參七妻妾宮） | 六奴僕宮：杖刃壽福祿哭貫紅祿主如仆畏懼。（七妻妾宮亦云：宜紅鸞天貴照臨，主有美貴之妻及奴婢。） |
| 4 | `kiep_sat:tai_bach` | `SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE` | `EXT_ZWDSS_QUANSHU_JUAN1` | 卷一·斗數骨髓賦 | 先富後貧，只為運限逢劫殺。 |
| 5 | `thien_dieu:no_boc` | `NO_SOURCE` | `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` | 卷一·六奴僕宮 | 六奴僕宮：姚異須婢得力。 |
| 6 | `thien_hinh:no_boc` | `NO_SOURCE` | `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` | 卷一·六奴僕宮 | 六奴僕宮：毛刑主凶惡意是然也。（歌訣亦云：若逢杖刃須得力，天刑毛頭奴僕無。） |
| 7 | `thien_hu:huynh_de` | `NO_SOURCE` | `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` | 卷一·三兄弟宮 | 三兄弟宮：天虛主喧爭多見刑。歌曰：兄弟宮中分貴賤，虛異刑姚不喜見。 |
| 8 | `thien_hu:phu_the` | `NO_SOURCE` | `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` | 卷一·七妻妾宮 | 七妻妾宮：虛主剋害，宜遲免損。 |
| 9 | `thien_hu:thien_di` | `NO_SOURCE` | `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` | 卷一·九遷移宮 | 九遷移宮：虛出祖外才益。歌曰：毛頭刑刃虛防盜，也作他鄉客鬼人。 |
| 10 | `thien_khong:tat_ach` | `NO_SOURCE` | `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` | 卷一·八疾厄宮 | 八疾厄宮：紫虛貴壽姚毛空，異疾纏身，目手足之災，肺經喘滿。 |
| 11 | `thien_la:tat_ach` | `NO_SOURCE` | `EXT_ZWDSS_QUANSHU_JUAN3` | 卷三·論大小限星辰過十二宮遇十二支所忌訣 | 辰生人忌行辰年又忌行到辰限為天羅，又忌行到戌為地網，限遇此災晦疾厄之險，官非破財憂制連連矣。 |
| 12 | `thien_ma:tat_ach` | `SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE` | `EXT_ZWDSS_QUANSHU_JUAN1` | 卷一·諸星問答論·問天馬星所主若何 | 刑殺同宮謂之負屍馬；火星同宮謂之戰馬；日月同宮謂雌雄馬；逢空亡謂之死馬、亡馬；居絕死謂之死馬；遇陀羅謂之折足馬。以上犯此數者，俱主災病，流年值之依此斷。 |
| 13 | `thien_phuc:dien_trach` | `NO_SOURCE` | `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` | 卷一·四田宅宮 | 四田宅宮：福庫福才，上奮發多惡剋父。 |
| 14 | `thien_phuc:no_boc` | `NO_SOURCE` | `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` | 卷一·六奴僕宮 | 六奴僕宮：杖刃壽福祿哭貫紅祿主如仆畏懼。 |
| 15 | `thien_phuc:phu_mau` | `NO_SOURCE` | `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` | 卷一·十二相貌宮（父母宮） | 十二相貌宮：福祿在高強宮，白手榮華富貴。 |
| 16 | `thien_phuc:phuc_duc` | `SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE` | `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` | 卷一·十一福德宮 | 十一福德宮：宜見福壽印吉星，更宜廟旺。福堅固。 |
| 17 | `thien_phuc:tat_ach` | `NO_SOURCE` | `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` | 卷一·八疾厄宮 | 八疾厄宮：姚異毛刑須帶疾，杖微福壽總無災。 |
| 18 | `thien_phuc:thien_di` | `NO_SOURCE` | `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` | 卷一·九遷移宮 | 九遷移宮歌曰：天貴遊行遇貴頻，印薇福祿可相親。 |
| 19 | `thien_quy:no_boc` | `NO_SOURCE` | `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` | 卷一·六奴僕宮 | 六奴僕宮：貴印不宜私進走。 |
| 20 | `thien_quy:phu_mau` | `NO_SOURCE` | `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` | 卷一·十二相貌宮（父母宮） | 十二相貌宮：見貴大吉。貴紅文美貌。 |
| 21 | `thien_quy:tat_ach` | `NO_SOURCE` | `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` | 卷一·八疾厄宮 | 八疾厄宮：刑刃見之多疾病，天貴文昌可解饒。 |
| 22 | `thien_quy:thien_di` | `NO_SOURCE` | `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` | 卷一·九遷移宮 | 九遷移宮：貴出入得貴人力。歌曰：天貴遊行遇貴頻，印薇福祿可相親。 |
| 23 | `thien_tho:dien_trach` | `NO_SOURCE` | `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` | 卷一·四田宅宮 | 四田宅宮：壽平。 |
| 24 | `thien_tho:huynh_de` | `NO_SOURCE` | `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` | 卷一·三兄弟宮 | 三兄弟宮：天壽荊萼聯芳得壽。 |
| 25 | `thien_tho:no_boc` | `NO_SOURCE` | `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` | 卷一·六奴僕宮 | 六奴僕宮：杖刃壽福祿哭貫紅祿主如仆畏懼。 |
| 26 | `thien_tho:phu_mau` | `NO_SOURCE` | `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` | 卷一·十二相貌宮（父母宮） | 十二相貌宮：壽古貌。 |
| 27 | `thien_tho:phuc_duc` | `NO_SOURCE` | `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` | 卷一·十一福德宮 | 十一福德宮：宜見福壽印吉星，更宜廟旺。紫壽紅一生衣食安康。 |
| 28 | `thien_tho:tai_bach` | `NO_SOURCE` | `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` | 卷一·二財帛宮 | 二財帛宮：紫微、紅鸞、天壽入廟旺臨財帛，俱富。 |
| 29 | `thien_tho:tat_ach` | `NO_SOURCE` | `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` | 卷一·八疾厄宮 | 八疾厄宮：姚異毛刑須帶疾，杖微福壽總無災。 |
| 30 | `thien_tho:thien_di` | `NO_SOURCE` | `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` | 卷一·九遷移宮 | 九遷移宮：壽出入外方吉利。 |

## Verification

```bash
node scripts/build-wave20-external-classical-acquisition.mjs
node docs/engineering/release-preparation/supporting-wave20-external-classical-acquisition/verify.mjs --check
node --test backend/test/supportingWave20ExternalAcquisition.test.mjs backend/test/supportingWave19Canonical948Census.test.mjs
```
