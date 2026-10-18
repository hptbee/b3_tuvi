# Temporal interpretation research

Đại hạn, tiểu hạn, lưu niên, lưu tinh, lưu Tứ Hóa and natal–temporal interaction, separated into calculation and interpretation and labelled by layer.

W1 = Ming print NAJ 子060-0001 (AI transcriptions in [w1-transcriptions/](w1-transcriptions/), not human-verified). WS1/WS3/IZ3/W2 and Wikisource 卷二 rev 1963110 are Qing 全書 transcriptions of one family. T1 is a separate Vietnamese profile, V1 a dependent translation, H1 a relay of T1. Outcome statements are historical text claims.

**Not new (coordinator note).** The 全書 rule that the đại hạn starts from the palace next to Mệnh (陽男陰女 父母宮, 陰男陽女 兄弟宮) was already recorded in B3 from the Wikisource 卷二 text ([fortune/ziwei-quanshu-juan2-limits.txt](../fortune/ziwei-quanshu-juan2-limits.txt)), together with its conflict with the Mệnh-start convention (fortune/modern-decadal/source-analysis.md). What this wave adds is the Ming-print attestation (W1 冊1 frame 80 R, AI reading), which lacks the Qing 順行/逆行 words, and the surrounding 卷三/卷五 calculation and interpretation rules.


Read-only research. No repository file was changed. Prior B3 decisions are cited, not repeated: `fortune/juan2-limit-review.json` (INSUFFICIENT_FOR_FORMULA), `fortune/juan2-annual-star-review.json` (DO_NOT_IMPLEMENT for Lưu Lộc and Tang Môn), the Thiên Đức and Nguyệt Đức BRANCH_PLACEMENT_ONLY decisions, the modern-* iztro packets, and `full-knowledge-audit/TEMPORAL_KNOWLEDGE_AUDIT.md`.

## 0. Witnesses used

| Code | What it is | Locator style |
|---|---|---|
| W1-K | Ming print NAJ 子060-0001, 卷三 (冊1), single-pass AI read (`dl/w1_juan3_K.txt`) | frame + column, e.g. 80R c8 |
| W1-I / W1-J | same print, 卷五 (冊2 frames 29–45R), single-pass AI read | frame + column |
| W1-G | same print, 太微賦 (`dl/w1_gusui_G.txt`) | file line |
| WS2 | Wikisource Qing 全書 卷二 (`Wikisource 卷二 rev 1963110`; B3's committed excerpts `fortune/ziwei-quanshu-juan2-*.txt` come from it) | file line |
| WS3 / IZ3 | Wikisource 卷三 rev 2268626 / iztro-pinned copy of the same text (same family; IZ3 used only to confirm WS3 readings) | file line |
| WS1 | Wikisource 卷一 (太微賦, 斗數發微論, 諸星問答論) | file line |
| W2 | B3 derived 卷二 palace and star text (入限吉凶訣, 斗君 lines; same Qing family as WS2) | file line |
| T1 | Tân Biên (Vietnamese authored profile) | page |
| V1 | Vũ Tài Lục (dependent Vietnamese translation and commentary) | page |
| iztro | modern packets under `fortune/modern-*` (pin 2f00e2ab0c80) | packet file |

Family rule: W1 is the Ming print. WS1, WS2, WS3, IZ3 and W2 are one Qing transcription family. V1 depends on 全書 and does not count as an independent witness. T1 is a separate Vietnamese profile.

Layers: **HR** = historical rule (stated in a 全書 witness). **SMC** = source-specific modern convention (T1 or V1). **SW** = software implementation (iztro / B3 runtime). **IH** = interpretive hypothesis (my inference). **UN** = unavailable.

---

## 1. CALCULATION rules

### 1.1 Đại hạn (大限)

| # | Witness, locator | Excerpt | Layer | What it does NOT say |
|---|---|---|---|---|
| C1 | W1-K 80R c8–10 (卷三 ○安大限訣) | 陽男陰女從命前一宮起是父母宮／陰男陽女從命後一宮起是兄弟宮 | HR | No 順行/逆行 words in W1. No start age, no years per palace, no definition of 陽/陰 (stem or branch). |
| C2 | WS2 l.173–175 (卷二 安大限訣); traditional-character form as already excerpted in B3 fortune/ziwei-quanshu-juan2-limits.txt L6–7 | 陽男陰女從命前一宮起順行 是父母宮。陰男陽女從命後一宮起逆行 是兄弟宮 (WS2 itself is in simplified characters) | HR | **Variant:** WS2 adds 順行/逆行. W1 lacks them. Start age and step are still missing. |
| C3 | WS3 l.106 heading 論大限十年禍福何如; W1-I 34R c3 (same) | 論大限十年禍福何如 | HR | Gives a ten-year span only through the title and the 上五年/下五年 rule (C30). Gives no starting age. |
| C4 | T1 p.20 §10.1 | "Bắt đầu ghi số Cục ở cung an Mệnh, đoạn dương nam, âm nữ theo chiều thuận" | SMC | Does not define dương/âm. |
| C5 | T1 p.21 §10.1 (second method) | "âm nam, dương nữ theo chiều nghịch, ghi số Cục ở cung Huynh Đệ" | SMC | T1 names this the second method and says the first is "chính xác hơn". The second method matches the 全書 anchor. |
| C6 | V1 p.96 | "Một phái khởi đại hạn bắt đầu từ Mệnh cung đi." … "Phái nào đúng ? Không thể lấy gì mà quyết đoán" | SMC | V1 attributes the adjacent-palace rule to "Tử Vi đẩu số của La Hồng Tiên". V1 does not settle the question. |
| C7 | iztro modern-decadal/source-analysis.md | the first decadal palace is Mệnh; start = Cục (虚岁); 10 years; direction = gender × birth-year **branch** parity; 12 periods | SW | Not attested in any 全書 witness. |
| C8 | B3 `engine/tuviRules.mjs:111` | `daiHan = cucId + i*10` from Mệnh; direction from year-**stem** parity | SW | A natal label only. `timeEngine.js` marks it `natal_label_is_not_a_reviewed_fortune_formula`. |

### 1.2 Tiểu hạn (小限) and Đồng hạn (童限)

| # | Witness, locator | Excerpt | Layer | Does NOT say |
|---|---|---|---|---|
| C9 | W1-K 80L c1–3 | 〔不論陰陽男俱順數／不論陰陽女俱逆數〕寅午戌人起辰宮　申子辰人起戌宮 … 亥卯未人起丑宮 | HR | Which age falls on the start palace; whether the step is per age or per year. |
| C10 | WS2 l.177–179 | same as C9; one variant: 申子辰人**自**戌宮 (W1 起) | HR | same gaps |
| C11 | T1 p.22 §10.3 | "Con trai sinh năm Tý, vậy phải khởi Tý từ cung Tuất" | SMC | T1 labels palaces with **year branches**, starting from the birth branch. This is equivalent to "age 1 at the anchor" under nominal age (IH). |
| C12 | iztro modern-minor README | four triad anchors, age 1 at the anchor, male forward, female reverse, ages 1–120 | SW | Not historical. Its anchors and directions agree with C9 and C10. |
| C13 | W1-K 80L c4–6 (安童限訣); WS2 l.181–183 | 一命二財三疾厄　四妻五福六官祿　餘年一派順流行　十五命宮看端的 | HR | Lists six ages only. "餘年…順流行" and "十五命宮" are not explained. Nothing says when the adult 大限 takes over. |
| C14 | T1 p.239 §21.3 | "Khi trẻ đã 13 tuổi, phải định hạn theo như người lớn" | SMC | T1's age table runs to 12 (7 Nô, 8 Di, 9 Tử, 10 Huynh, 11 Phụ, 12 Điền). This **conflicts** with the 全書 "十五命宮" clue. |
| C15 | iztro (modern-decadal analysis item 6) | childhood fallback = a six-age 童限 sequence | SW | B3 excludes this from approval. |
| C16 | W1-K 81L c1–4 (定男女竹羅三限) | 只把三方四正七殺破軍佳作竹羅三限 | HR (uninterpreted) | The method is opaque in a single-pass read (佳/住 is uncertain). Do not use. |

### 1.3 Lưu niên / 太歲

| # | Witness, locator | Excerpt | Layer | Does NOT say |
|---|---|---|---|---|
| C17 | W1-I 35L c6–8; WS3 l.117–118 | 太歲在命宮行者禍福尤緊如命在子宮　太歲到子 | HR | The 太歲 palace is the palace of the current year's branch (implicit; shown by example). There is no separate "lưu niên Mệnh" rotation. |
| C18 | W1-J 38R c10 ff.; WS3 l.149 ff. | 子年太歲併小限到子宮入廟化吉 | HR | Treats 太歲 and 小限 as **separate** pointers that can coincide. |
| C19 | T1 p.268 §4.1 | "Tiểu hạn năm nào, tất có Lưu Thái Tuế tại cung có tên của năm đó" | SMC | Agrees with C17. |
| C20 | B3 runtime `luu_nien: blocked` | — | SW | — |

### 1.4 Lưu tinh

| # | Witness, locator | Excerpt | Layer | Does NOT say |
|---|---|---|---|---|
| C21 | W1-K 82R c4–8 | 論流年太歲假如己丑年流祿在午流羊在未流陀在巳如甲子生人 … 又七殺重逢必遭毒禍此乃參試之驗訣也 | HR | No general stem table. The 甲子-born person in a 己丑 year getting 祿 at 午 shows the rule is keyed to the **current year's stem**, not the birth stem (IH, from one example). |
| C22 | WS2 l.217–219 | 假如己丑流年流禄在午、流羊在未、流陀在巳 … 小限又行在亥，小限擎羊。 | HR | **Variant:** WS2 is truncated. It lacks W1's 七殺重逢 / 驗訣 sentence. B3's DO_NOT_IMPLEMENT ("example, not a rule") still applies to the text alone. |
| C23 | W1-I 36R c6–8; WS3 l.124 (論羊陀迭併) | 庚生人命在卯宮 … 流年亦庚祿居申流羊在酉流陀在未 | HR | A second example: 庚 → 祿申, 羊 = 祿+1, 陀 = 祿−1. Here birth stem = year stem, so this example cannot show which stem drives the rule. |
| C24 | W1-K 76L c2–3 (natal rule) | 祿前安擎羊祿後安陀羅假如癸祿在子丑宮安擎羊亥宮安陀羅 | HR | The natal offset. That the 流 stars reuse it is shown only by C21 and C23 (IH). |
| C25 | T1 p.268–269 §4.3 | "Lưu Kình Dương tại cung đằng trước cung có Lưu Lộc Tồn" (full ten-stem table keyed to the year examined) | SMC | T1 has the complete table, and it agrees with both 全書 examples. |
| C26 | WS2 l.141; WS2 l.143 (verse) | 流年太歲前二位是喪門，後二位是吊客，喪門對照安白虎 | HR | Does not say whether 前 is the 順 direction. B3 reviewers disagreed on this. |
| C27 | T1 p.268 §4.1 | "Lưu Tang Môn sau đó hai cung theo chiều thuận" (example: Mùi → Dậu, Bạch Hổ Mão) | SMC | Resolves the direction as +2 forward **for the T1 profile only**. It does not certify what 全書 meant by 前. T1 has no lưu Điếu Khách or Quan Phù. |
| C28 | WS2 l.159–162 (飛天三殺: 奏書 將軍 直符) | 寅午戌年飛入亥卯未宮 … 此是流年三殺星 | HR | Gives a target triad, not a single palace. Absent from T1. V1 p.59 says Vietnamese practice does not use it. |
| C29 | T1 p.268–269 §4.2, §4.4 (lưu Khốc, Hư, Mã) | "Bắt đầu từ cung Ngọ, kể là năm Tý, đếm theo chiều nghịch" | SMC | Not in the 全書 witnesses read. |
| C30 | WS1 l.369–371 (問流年昌曲) | 命逢流年昌曲，為科名科甲 | HR (interpretation only) | **No placement rule** for 流昌/流曲 in any witness read. T1 "Lưu Niên Văn Tinh" (p.16 §8.33) is a **natal** star placed by birth stem, not a lưu star. Equating the two would be an IH. |
| C31 | WS1 l.57 vs W1-G l.224 (太微賦) | WS1 羊陀憑太歲以引行 / W1 羊鈴憑太歲以引行 | HR | **Variant 陀 vs 鈴.** A doctrinal phrase, not a placement rule. |

### 1.5 Lưu nguyệt (斗君)

| # | Witness, locator | Excerpt | Layer | Does NOT say |
|---|---|---|---|---|
| C32 | WS2 l.145–149 (安斗君訣 即月將星) | 於流年太歲宮起正月逆至本生月，又從本生月起子順數至本生時安斗君 | HR | Months after 正月 are not spelled out. W2 l.575 ff. 斗君過度 implies month-by-month movement (IH). W1 卷三 frame 79 (安斗君訣) was **not transcribed**, so W1 is unavailable for it. |
| C33 | WS2 l.1317 | 斗君，正月初一日管事 … 依月限斷之 | HR | — |
| C34 | T1 p.23 §10.4 | "Bắt đầu từ cung đã ghi được lưu niên tiểu hạn kể là tháng Giêng" (three methods; T1 prefers method 1) | SMC | **Conflicts** with C32: T1 starts from the **tiểu hạn** palace, 全書 from the **流年太歲** palace. T1 natal Đẩu Quân (p.16 §8.35) starts from the natal Thái Tuế (birth year). That is a third anchor. |
| C35 | T1 p.23–24 §10.5–10.6 (lưu nhật, lưu thời) | — | SMC | 全書 mentions only "月值惡殺日值惡殺" (WS3 l.107), with no placement. |
| C36 | T1 p.21–22 §10.2 lưu đại hạn | "chuyển số ghi liên tiếp sang cung xung chiếu" | SMC | Unknown in the 全書 witnesses read and in iztro (UN). |

### 1.6 Lưu Tứ Hóa and decade stem

| # | Witness | Finding | Layer |
|---|---|---|---|
| C37 | W1-K 76L c7 ff.; WS2 l.76 | 四化 is keyed by birth stem: W1 〔論生年干挨次而化〕, WS2 论生年干 挟火而化 (header variant 挨次/挟火). No witness gives a year-stem or decade-stem 四化. | HR (natal only) |
| C38 | T1 §4 sao lưu động (p.267) | lists "Thái Tuế, Tang Môn, Bạch Hổ, Thiên Khốc, Thiên Hư, Lộc Tồn, Kình Dương, Đà La và Thiên Mã". **No lưu Hóa.** | SMC (absence) |
| C39 | iztro T030 (decade stem by 五虎遁 on the physical palace), T032 (decade mutagen), T034 (minor stem, gate incomplete) | software only | SW |
| C40 | V1 | nothing on lưu Hóa | UN |

---

## 2. INTERPRETATION rules (what stars or conditions mean inside a hạn)

| # | Topic | Witness, locator | Excerpt | Layer | Does NOT say |
|---|---|---|---|---|---|
| I1 | Đại hạn auspicious/inauspicious | W1-I 34R c4–7; WS3 l.107 | 無擎羊陀羅火鈴空刼者主十年安靜人財全美 | HR | Gives no probability or timeline. "官災死亡立見" requires 大限 + 流年惡殺 + 小限凶殺 together. |
| I2 | Branch classes | W1-I 34R c8–34L c2 | 行至寅申巳亥子午宮遇紫微天府…主人財興旺 | HR | Pairs 寅申巳亥子午 with good stars and 辰戌丑未卯酉 with bad stars. It does not say the branches alone decide. |
| I3 | Hạn exclusions (夾) | W1-I 34L c3–7; WS3 | 怕行天傷天使夾地 … 天傷在子天使在寅歲限在丑宮乃併夾也 | HR | — |
| I4 | Rescue | W1-I 34L c7–8 | 若逃得過須看壽星紫微天同天梁貪狼坐命可解 | HR | A **natal** 命 star rescues a **temporal** danger. The direction runs natal → temporal only. |
| I5 | Five-layer synthesis | WS3 l.107 | 加湊大小歲月日時五者參詳吉凶推斷 | HR | No priority order and no weights. |
| I6 | 太歲 with 奏書 etc. | W1-I 34L c9–35R c4 | 太歲行至奏書將軍直符天使天傷羊陀火鈴空刼忌星 | HR | 奏書/將軍/直符 here are the 飛天三殺 (C28), not 博士-cycle stars (IH; ambiguous names). |
| I7 | 二限 and 太歲 combination | W1-I 35R c6–10; WS3 l.110 | 須詳大限獨守吉凶何如小限獨守吉凶何如太歲獨守 | HR | Lists the pairwise checks. **Gives no hierarchy.** |
| I8 | Priority | T1 p.249 §2.1 | "Trong khoảng đại hạn mười năm tốt đẹp, xem tiểu hạn một năm xấu cũng không đáng lo ngại" | SMC | The đại > tiểu > nguyệt hierarchy is T1-only. 全書 I7 lacks it. WS1 l.190 says only 二限相因，吉凶同斷. |
| I9 | Natal vs temporal | WS1 l.135 (斗數發微論) | 行限逢乎弱地未必為災，立命會在強宮必能降福 | HR | Natal strength moderates temporal outcomes. Does not quantify. |
| I10 | Natal vs temporal | WS3 l.633 (論諸星同垣 note) | 必太歲二限有凶，又且本生人所忌方凶 | HR | Harm requires a temporal 凶 **plus** a native-specific taboo. |
| I11 | Moral override | W1-I 35L c9–36R c4; WS3 l.121 | 陰隲延壽生百福雖然倒限不遭傷 | HR | Religious/moral claim; cannot be modelled. |
| I12 | 羊陀迭併 | W1-I 36R c5–8 | 命在卯宮原有酉宮擎羊冲合流年又遇流羊流陀謂之羊陀迭併 | HR | Natal 擎羊 + annual 流羊/流陀 = 迭併. Natal and temporal layers are explicitly combined. |
| I13 | 七殺重逢 | W1-I 36R c10–36L c4 | 流年又遇流羊流陀冲照謂之七殺重逢 | HR | **Variant:** W1 has the defining 謂之. WS3 l.127 reads 冲照凶，七杀重逢 with no 謂之. IZ3 l.454/WS3 l.523: 流年羊刃到命，即七殺重逢. |
| I14 | Year-branch taboo verse (所忌訣) | W1-I 36L c7–W1-J 38R c2; WS3 l.130–141 | 人生子命忌寅申 … 未遇猪鷄墓患殷 | HR | See the variants in §3. |
| I15 | Same, T1 form | T1 p.253 §2.3 table "Tuổi / Năm Hạn / Năm Xung" | "Mùi — Dậu, Hợi — Rất đáng lo ngại nếu có nhập Hạn" | SMC | Same rule family. T1 adds "cung An Thân" for Thìn, Tỵ, Tuất. The pypdf column layout is flattened, so cell boundaries are uncertain. |
| I16 | Element vs hạn palace | W1-J 38R c3–7; WS3 l.143 | 金人遇坎命須傷　木命逢離有禍殃 | HR | Does not say which element ("金人": nạp âm or 局?). Gives trigrams, not branches. |
| I17 | Same, T1 | T1 p.249 §2.3 | "Kim Mệnh: hạn đến cung Tý, thuộc quẻ Khảm" | SMC | T1 glosses 艮 as Dần and 震巽 as Mão. These glosses are T1's own. |
| I18 | Per-branch year table | W1-J 38R c8–45R c4; WS3 l.149–194 | 子年太歲併小限到子宮入廟化吉 | HR | 化吉/化凶 means "turns auspicious/inauspicious", **not** Tứ Hóa. The stem lists (癸庚己生人) are **birth** stems. |
| I19 | Per-star 入限訣 | W2 l.143–346 (e.g. 紫微入限吉兇訣); V1 p.96 ff. translates them | 紫微垣內吉星臨，二限相逢福祿興 | HR (Qing family) / dependent | W1 equivalent (卷三 frames 89L–115) not transcribed. |
| I20 | Natal Hóa in hạn | WS1 l.423, l.435; WS2 化忌入限吉凶訣 l.1300 ff. | 小限逢之一年不足，大限十年悔吝 | HR | This is the **natal** 化忌 met in a hạn. It is not an annual Hóa. |
| I21 | 斗君 monthly | W2 l.575, l.662; WS2 l.1317 | 鬥君遇吉其月發財 | HR | Palace-specific monthly readings. |
| I22 | Hạn-star Nam/Bắc and child sex | WS1 l.138 (斗數發微論) | 南斗主限必生男，北斗加臨先得女 | HR | T1 p.267 repeats it for tiểu hạn and adds Tuần/Triệt reversal (SMC). |
| I23 | T1 hạn method | T1 p.248 §1.1–1.2 | "cung nhập hạn sinh Chính diệu nhập hạn, Chính diệu nhập hạn lại sinh Bản Mệnh" | SMC | A five-element chain unique to T1. |
| I24 | T1 per-star hạn notes | T1 p.254 ff. §3.2.1–3.2.x | e.g. Hóa Lộc "nhập Hạn cần gặp Lộc Tồn chiếu hơn là đồng cung" (p.266) | SMC | Uses natal Hóa (C38). |
| I25 | Death and timing chains | T1 p.269–270 §5.1 | "Hạn ngày nào xấu xa nhất phải kết luận là chết vào ngày đó" | SMC | **Must not be used.** It is a prediction procedure. |

Natal-vs-temporal direction: every rule above lets **natal** conditions modify temporal readings (I4, I9, I10, I12, I14 keyed to birth branch, I18 keyed to birth stem). No passage derives natal character from a temporal passage. The cross-layer rules are I12 and I13 (natal 擎羊 or 七殺 + 流羊/流陀).

---

## 3. W1 (Ming) vs WS3/WS2 (Qing) variants in temporal passages

| Passage | W1 | WS3 / WS2 | Note |
|---|---|---|---|
| 安大限訣 | no 順行/逆行 (80R) | 順行 … 逆行 (WS2) | Direction is explicit only in the Qing text. |
| 安小限訣 | 申子辰人**起**戌宮 | **自**戌宮 | trivial |
| 安流祿 | longer; ends 又七殺重逢必遭毒禍此乃參試之驗訣也 | truncated at 小限擎羊 | W1 adds an interpretive tail. |
| 論命先貧後富 | 却是限步逢凶大小二限 | 是限步逢大小二限 | — |
| 論大限 | 有吉星[衆/衰]者; 商賈得盈; 羊陀命尚且無用; 命中無故; 常人招橫事; 仕官 | 有吉众者; 得益; 羊陀**守**命; 命中**无救**; 遭横事; 仕宦 | W1 "無故" is probably a misprint or misread for 救 (IH). |
| 論二限太歲 | 禍福尤緊 … 可斷壽夭榮枯; 太限 (sic) | 祸福所定 … 可断吉凶 | W1 frames the conclusion as lifespan. |
| 論行限分南北斗 | identical | identical (WS3 has a stray "?") | **Stable across editions.** |
| 論流年太歲 (title) | …**逢**吉凶星殺; 遇凶則凶 | …吉凶星杀; 逢凶则凶 | — |
| 論陰隲 | 延過壽主不死; 還是; 作善降祥 | 延过寿去不死; 乃是; 降福 | — |
| 論羊陀迭併 | 庚生人 | 庚年生人 | — |
| 論七殺重逢 | …冲照**謂之**七殺重逢 | …冲照凶，七杀重逢 | W1 is a definition; WS3 punctuation blurs it. |
| 所忌訣 title | 大小**二**限…十二支**人**所忌訣 + note 〔遇此主災悔官非孝服…〕 | no 二/人, no note | — |
| 所忌訣 未 | 忌逢**酉亥**歲限 | **酉戌** (WS3 and IZ3) | **T1 agrees with W1 (Dậu, Hợi).** |
| 所忌訣 酉 | 酉人陀[及?] | 陀刃 | W1 reading uncertain. |
| 所忌訣 辰 | 主災殃水厄之險 | 灾晦疾厄之险 | — |
| 所忌訣 closing verse | 猪犬生人莫遇**陀** | 莫遇**蛇** | T1 Tuất row lists Tỵ, which agrees with WS3 (IH). |
| 立命行限宮歌 | 木命**逢**離 | 落离 | — |
| 太微賦 | 羊**鈴**憑太歲以引行 | 羊**陀** | — |
| Year table 子 入廟 | 七殺破軍…癸庚己人**發禍** | **发福** | Opposite meaning. |
| 子 不入廟 | 丙戊**壬**生人 | 丙戊生人 | — |
| 丑 不入廟 | 天機在丑守命戊人; 武曲星壬癸生人 | 太阴在丑…戊; 天机丙辛癸 | Star identity swapped. |
| 丑 所值 | 吉: 紫微天相破軍天機天梁天府七殺廉貞; 凶 …忌宿太陽**火星** | 吉 list differs (adds 太阴 禄存 昌曲 辅弼); 凶 …**擎羊** | Substantial. |
| 寅 不入廟 | [子?]生人不喜寅申歲限 | **甲子**生人 | WS3 resolves the W1 doubt. |
| 卯 所值 吉 | **太陽**天梁… | **太阴**天梁… | WS3 also lists 太阴 among the 凶 stars, so it contradicts itself. W1 resolves this. |
| 巳 入廟 | 太陰天機…**發財** | **破财** | Opposite meaning. |
| 巳 不入廟 | **廉貞**貪狼癸丙; 太陰**乙生人** | **巨门**贪狼; 太阴**破军** | Substantial. |
| 午 不入廟 | 貪狼在午丙壬癸 | 贪狼在丙午壬癸 | WS3 is garbled. |
| 酉 不入廟 | 廉貞甲庚丙 | 甲庚丙**辛** | — |
| 亥 入廟 | 紫微…壬癸戊生人 (outcome missing) | …吉庆 | W1 omits the outcome. |

Conclusion: the core calculation sentences (小限 anchors, 南北斗, 流祿 example) are stable. The per-branch year table (I18) has at least three outright polarity reversals (發禍/發福, 發財/破財, and the 太陽/太陰 swap). It is not reliable without a second Ming witness.

---

## 4. T1 p.254 Nam/Bắc Đẩu timing vs 全書 論行限分南北斗

- 全書 (W1-I 35L c1–4 = WS3 l.112–115): 陽男陰女南斗為福 / 陰男陽女北斗為福 / 北斗諸星吉凶大限斷上五年應小限斷上半年應 / 南斗…下五年…下半年.
- T1 p.254 §3.1: Nam Đẩu "hợp với Dương Nam, Âm Nữ"; Bắc Đẩu "hợp với Âm Nam, Dương Nữ"; Nam Đẩu strong in the last 5 years or last half-year; Bắc Đẩu strong in the first 5 years or first half-year.

**Verdict: the same rule.** Polarity and timing match exactly. T1 is a faithful profile restatement with these additions:
1. a "sáng sủa tốt đẹp" (bright) qualifier on the polarity rule;
2. "bất cứ ở vị trí nào dù tốt hay xấu" and "khoảng đầu rất ôn hòa" (the off-half is mild), which 全書 does not say;
3. Tuần/Triệt treated as Bắc Đẩu (T1 only);
4. a typo, "tiểu hạn mười năm" for one year.

The rule cannot be applied mechanically because **star membership differs**. W1-K 82L–83L (= WS2 l.228 ff.) marks 紫微, 太陽, 太陰, 文昌 and 輔弼 as 南北斗, and gives no 斗 for 魁鉞. T1 p.33–39 assigns Thái Dương to Nam, Thái Âm to Bắc, Văn Xương to Bắc, Văn Khúc to Nam, Tả Hữu to Bắc, and Khôi Việt to Nam. 全書 has 文曲 as 北斗, the opposite of T1's Nam. Timing for dual-membership stars is undefined in 全書 (UN).

---

## 5. Classical vs iztro packets (B3 runtime basis)

| Capability | iztro packet | Classical 全書 | Relation |
|---|---|---|---|
| Đại hạn anchor | Mệnh | 父母 (陽男陰女) / 兄弟 (陰男陽女) — W1-K and WS2 | **CONFLICT.** T1 method 1 = iztro; T1 method 2 = 全書. V1 records the dispute. |
| Đại hạn direction basis | birth-year branch × sex | 陽/陰 undefined | GAP. Runtime natal labels use the stem; equal for real sexagenary years. |
| Start age | Cục number (虚岁) | not stated in 安大限訣 | GAP (T1 agrees with iztro). |
| Ten-year span | 10 | implied by 論大限十年 and 上五年/下五年 | AGREE (implicit). |
| Tiểu hạn anchors and direction | 辰/戌/未/丑; male forward, female reverse | identical (W1-K 80L, WS2) | AGREE. |
| Tiểu hạn age at anchor | age 1 | not stated | GAP; T1 year-branch labelling is equivalent (IH). |
| 童限 | six-age fallback, excluded by B3 | six ages + unexplained continuation and 十五命宮 | partial agreement; T1 runs 12 ages and switches at 13 (conflict). |
| Decade stem (T030) | 五虎遁 on the physical palace | none | software-only. |
| Decade Tứ Hóa (T032) | decade-stem mutagen on natal stars | none; 全書 四化 is birth-stem only | software-only, no historical basis found. |
| Minor stem (T034) | natal palace stem | none | software-only. |
| 太歲 / lưu niên palace | yearly = year branch | 太歲 = year-branch palace (C17) | AGREE in concept; B3 runtime blocks it. |
| Lưu Lộc, Kình, Đà | iztro has yearly stars (not packeted in B3) | two worked examples (己, 庚) + natal ±1 offset; W1 adds an interpretive tail | Example-level HR; T1 supplies the full table (SMC). |
| Tang Môn etc. | not packeted | 前二位 / 後二位 | T1 fixes 前 = +2 forward; Tang Môn stays DO_NOT_IMPLEMENT for 全書. |
| Lưu nguyệt (斗君) | not packeted | 流年太歲宮起正月, counting back to the birth month and forward to the birth hour | **New HR found (WS2 l.145–149)**; conflicts with T1's tiểu-hạn anchor. |
| Lưu Xương / 流昌 | — | mentioned (WS1 l.369–371, l.419), never placed | UN. |
| Lưu đại hạn | none | none | T1-only. |

---

## 6. Biggest contradictions and open items

1. **Đại hạn anchor** (Mệnh vs 父母/兄弟): both Ming and Qing 全書 put the first hạn in the adjacent palace. iztro, B3 natal labels and T1's preferred method use Mệnh. The two schools are ten years apart.
2. **Lưu nguyệt anchor**: 全書 斗君 starts at the 流年太歲 palace, T1 starts at the tiểu hạn palace, and T1's natal Đẩu Quân starts at the birth-year 太歲.
3. **Hạn priority**: T1 ranks đại > tiểu > nguyệt. 全書 lists pairwise checks with no ranking (I7) and says 二限相因，吉凶同斷 (WS1 l.190).
4. **Nam/Bắc Đẩu membership** differs between 全書 and T1 (太陽, 太陰, 文昌/文曲, 輔弼), which changes the timing rule's output.
5. **Year-table polarity reversals** between W1 and WS3 (§3).
6. **Lưu Tứ Hóa**: no historical witness. It exists only as iztro software (decade stem → mutagen), and T1 excludes Hóa from its lưu-star list.
7. **W1 卷三 frame 79** (安斗君訣, 四飛星, 天德月德) and the W1 卷三 入限訣 frames (89L–115) are not yet transcribed. The Ming wording of the 斗君 rule and the per-star 入限 verses is unavailable.
8. Excluded from use: death, lifespan and child-sex prediction procedures (I11, I22, I25); 竹羅三限 (C16).
