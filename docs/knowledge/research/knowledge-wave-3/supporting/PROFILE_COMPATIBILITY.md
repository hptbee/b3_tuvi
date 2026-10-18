# Profile compatibility

Data: [PROFILE_COMPATIBILITY.json](PROFILE_COMPATIBILITY.json). This file answers which source profiles can be mixed, where they conflict, and what the runtime is made of. Here a profile means a coherent bundle of placement, brightness, Tứ Hóa and reading rules from one source family. This is a research observation. No profile is chosen.

Profiles compared:

- **全書** (Ming W1, AI-only, and the Qing family WS1/WS2/WS3/W2, which is one family);
- **T1** Tân Biên;
- **iztro**, the modern doc and code;
- **runtime**.

V1 depends on other sources and is cited only where it adds a rule.

## 1. Summary

- **25 knobs compared.** 8 are SHARED, so the profiles can be mixed on them without changing any result found here. 11 are CONFLICT, 2 PARTIAL, 1 NAME_ONLY (same position, different name) and 3 TEMPORAL_KEYING.
- **Each knob also carries the witness scope of its 全書 value.** Many 全書 values rest on the Qing WS2 alone (QING_WS2_ONLY): every case where the Ming verse is untranscribed.
- **The runtime is a composite** (§3). It takes:
  - from T1: the major-star brightness, the Hỏa/Linh direction and the Thiên Không star;
  - from iztro: the Tứ Hóa table;
  - from the Qing WS2 and iztro, against T1: the Khôi/Việt 庚 choice (Qing-only);
  - from the Ming and Qing editions and iztro, against the T1 text layer: the Hỏa start for 亥卯未;
  - from T1 and iztro, against WS2 as printed: the Khôi/Việt 丙丁 pair;
  - Vietnamese natal keying for the Thái Tuế group and 斗君, which the 全書 keys to the flowing year.
- **The biggest practical risk** is evaluating a 全書-sourced clause with runtime values on a CONFLICT knob. Four examples:
  - 天空 → Thiên Không instead of Địa Không;
  - 祿馬交馳 as opposite palaces instead of the same palace;
  - 馬遇空亡 as Tuần/Triệt instead of 截路;
  - 壬 化科 as 左輔 instead of 天府.

## 2. Knobs

| # | Knob | 全書-family value (read with scope) | Witness scope | T1 | iztro (modern) | Runtime | Status | Consequence | Sources | Dependent agent |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 文昌/文曲 placement (hour) | 戌 逆 / 辰 順 | QING_WS2_ONLY | same | same | same | SHARED | none | WS2 L38 「子时戌上起文昌」; IZM fortune/modern-minor/review-context.txt:2503 「戌上逆時覓文昌」 |  |
| 2 | 左輔/右弼 placement (month) | 辰 順 / 戌 逆 | QING_WS2_ONLY | same | same | same | SHARED | none | WS2 L46 「左辅正月起于辰」 |  |
| 3 | 天魁/天鉞, 庚 stem | 丑/未 (Qing WS2; Ming not transcribed) | QING_WS2_ONLY | Ngọ/Dần | 丑/未 | Sửu/Mùi | CONFLICT | T1 is the outlier. Formations with 魁鉞 (combo_35, combo_59) give different results for 庚 births under T1. The runtime choice now has a Qing-only basis (WS2 L52, one Wikisource witness); the Ming verse is untranscribed (HW3-B-01). | WS2 L52 「甲戊庚牛羊」; T1 L356 (p.11) 「Canh, Tân Ngọ Dần」; IZM fortune/modern-minor/review-context.txt:2506 「甲戊庚之年丑未」 |  |
| 4 | 天魁/天鉞, 丙丁 stem | WS2 as printed 亥/戌 (猪狗); Ming note F:30 (AI) presupposes 亥/酉 | MIXED (WS2 printed 亥戌; Ming note F:30 implies 亥酉) | Hợi/Dậu | 亥/酉 | Hợi/Dậu | CONFLICT | WS2 L52 is the outlier and probably corrupt (狗 for 雞). Under WS2 as printed the 丙丁 魁鉞 flank at 戌 cannot occur. Not emended; HW3-B-01. | WS2 L52 「丙丁猪狗位」; W1 w1_gusui_F.txt:30 (AI) 「假如丙丁壬癸生人在辰戌安命魁鉞加夾」; T1 L357 (p.11) 「Bính, Đinh Hợi Dậu」; IZM fortune/modern-minor/review-context.txt:2510 「丙丁之年亥酉」 | A |
| 5 | 天魁/天鉞, 辛: which branch is 魁 | {寅, 午} pair only (verse 六辛逢虎馬) | QING_WS2_ONLY | Khôi Ngọ, Việt Dần | 午寅 | Khôi Ngọ | PARTIAL | Only matters where a reading distinguishes 魁 from 鉞 (WS1:396 魁临命钺守身). | WS2 L52 「六辛逢虎马」; IZM fortune/modern-minor/review-context.txt:2508 「辛年午寅」 |  |
| 6 | 天馬, 祿存, 擎羊/陀羅 placement | triad / stem / 祿±1 | MIXED (羊陀 rule Ming + Qing; 天馬 and the 祿存 stem list Qing WS2 only; Ming 祿存 one example) | same | same | same | SHARED | none | WS2 L58 「寅午戍人马居申」; WS2 L64 「甲生禄存在寅宫」 |  |
| 7 | 火星/鈴星 start, 亥卯未 years | 酉 / 戌 (W1 and WS2) | QUANSHU_MING_AND_QING | Dần / Tuất (text layer) | 酉 / 戌 | Dậu / Tuất | CONFLICT | T1 text layer is the outlier (HW-09 image check). Runtime = 全書 = iztro. | W1 w1_juan3_K.txt:50 (AI) 「亥卯未人酉戌房」; WS2 L74 「亥卯未人酉戌房」; T1 L329 (p.11) 「Hợi, Mão, Mùi Dần Tuất」 |  |
| 8 | 火星/鈴星 counting direction | not stated | NO_QUANSHU | dương nam/âm nữ: Hỏa thuận, Linh nghịch; reversed otherwise | doc example: both forward | T1 rule (isThuan) | CONFLICT | Hỏa/Linh positions differ between the T1 rule and the iztro doc for every chart where the two rules diverge; 全書 cannot arbitrate. Affects combo_13/14 (火貪/鈴貪), combo_21, combo_27, 火鈴夾 and every 四殺 test. | T1 L312–313 (p.10) 「đếm theo chiều thuận」; IZM fortune/modern-minor/review-context.txt:2527 「順數至卯時，即火星在巳，鈴星在丑」 |  |
| 9 | hour-placed 空 (亥 逆): name | 天空 | QUANSHU_MING_AND_QING | Địa Không | 地空 | Địa Không | NAME_ONLY | Same position, different name. A 全書 clause naming 天空 maps to runtime Địa Không, not runtime Thiên Không. | W1 w1_juan3_K.txt:61 (AI) 「逆回便是天空鄉」; IZM fortune/modern-minor/review-context.txt:2504 「逆回便是地空亡」 | A |
| 10 | year-placed 天空 (Thái Tuế + 1) | absent from the placement chapter | NO_QUANSHU | Thiên Không | 天空 | Thiên Không | PARTIAL | Tam Không and every Thiên Không reading are T1/iztro-profile only. | T1 L525 (p.16) 「An Thiên Không ở cung đằng trước cung đã an Thái Tuế.」; IZM fortune/modern-minor/review-context.txt:2572 「生年支順數的前一位就是。」 | A |
| 11 | 截路空亡 (Triệt) pairs | same pairs; Ming note splits 正/傍 for 甲 | QUANSHU_MING_AND_QING (正/傍 split MING_W1_AI_ONLY) | same pairs, án ngữ | same pairs | same pairs, both marked | SHARED | Pairs agree; only the 正/傍 sub-identity (W1 AI) is unmodelled (wave-2 H-S4). | WS2 L166 「甲己申酉宫」; W1 w1_dingju_C.txt:76 (AI) 「傍空在酉」 |  |
| 12 | 旬中空亡 (Tuần) | by 旬 | QUANSHU_MING_AND_QING | same | — | same | SHARED | none | WS2 L170 「甲子旬中空戌亥」 |  |
| 13 | 天傷/天使 | fixed 奴僕 / 疾厄 | MIXED (verse Ming + Qing; the fixed 奴僕/疾厄 sentence Qing WS2 only) | fixed | fixed | fixed | SHARED | The âm nam/dương nữ swap listed as a variant in docs/tuvi/TU_VI_SCHOOL_VARIANTS.md has no basis in the witnesses read. | WS2 L96 「天伤安在奴仆宫」; IZM fortune/modern-minor/review-context.txt:2616 「天傷在仆役宮，天使在疾厄宮。」 |  |
| 14 | 長生 ring direction | 男命順, 女命逆 (by sex only; WS2) | QING_WS2_ONLY | dương nam/âm nữ thuận | 陽男陰女順 | isThuan (= T1) | CONFLICT | Differs for âm nam (WS2 順, runtime 逆) and âm nữ (WS2 逆, runtime 順): half of all charts get a mirrored ring. Ming frame 78 not transcribed (HW3-B-03). Not used by any formation in the catalog (inventory: none). | WS2 L130 「男命顺数、女命逆数」; T1 L296 (p.10) 「Sau khi an Tràng Sinh dương nam, âm nữ, theo chiều thuận」; IZM fortune/modern-minor/review-context.txt:2623 「陽男陰女順行」; RT engine/tuviRules.mjs:135 「isThuan ? tsStart[cucId] + i」 |  |
| 15 | 博士 ring direction | 陽男陰女順 (WS2) | QING_WS2_ONLY | same | same | same | SHARED | none | WS2 L102 「阳男阴女顺推轮」 |  |
| 16 | 台輔/封誥 | 午 / 寅 起子, both 順 by hour | QING_WS2_ONLY | same (two equivalent methods) | 封誥 逆 (doc) | = Văn Khúc ± 2 (順) | CONFLICT | iztro doc is the outlier for 封誥. | WS2 L128 「由寅起宫子顺数至本生时安之」; IZM fortune/modern-minor/review-context.txt:2537 「封誥寅宮起子逆到時」 |  |
| 17 | 天刑/天姚, 龍池/鳳閣, 紅鸞/天喜, 天哭/天虛, 三台/八座, 解神 | stated | MIXED (解神 and the end of the 紅鸞天喜 verse: QING_WS2 + MING_W1_AI (AI, temporal/w1_juan3_f79_C.txt); the others QING_WS2_ONLY) | same | same | same | SHARED | none found | WS2 L109 「天刑星从酉上起正月」; WS2 L155 「解神从戌上起子，逆数至当生年太岁上是也」 |  |
| 18 | 喪門/白虎/吊客/官符 | offsets from the 流年 太歲 | QING_WS2 + MING_W1_AI (AI, temporal/w1_juan3_f79_C.txt) | natal Thái Tuế ring | 流年歲前十二神 (different ring) | natal ring | TEMPORAL_KEYING | A 全書 reading of these four is a 流年 reading; a natal runtime position does not satisfy it. | WS2 L141 「流年太岁前二位是丧门」; W1 temporal/w1_juan3_f79_C.txt:11 (AI) 「流年太歲前二位是喪門」 | C |
| 19 | 斗君 | from the 流年 太歲 palace | QING_WS2 + MING_W1_AI (AI, temporal/w1_juan3_f79_C.txt) | from the (natal) Thái Tuế palace | — | natal Thái Tuế | TEMPORAL_KEYING | see wave-2 H-TM2 | WS2 L147 「于流年太岁宫起正月逆至本生月」; W1 temporal/w1_juan3_f79_C.txt:16 (AI) 「於流年太歲宮起正月逆至本生月」; T1 L521 (p.16) 「Bắt đầu từ cung đã an Thái Tuế kể là tháng Giêng」 | C |
| 20 | 天德/月德 | 流年 (天德 from 酉, 月德 from 子, counted to the flowing-year 太歲) | QING_WS2 + MING_W1_AI (AI, temporal/w1_juan3_f79_C.txt) | — | — | both: natal stars by birth-year branch (tuviRules.mjs:237–238; Thiên Đức from Dậu, Nguyệt Đức from Tỵ) AND an annual branch placement by the viewed year (timeEngine.js:37–38 via thienDuc.js:43–49; Thiên Đức from Dậu, Nguyệt Đức from Tí = the 全書 rule; interpretation blocked) | TEMPORAL_KEYING | The runtime annual placement follows the 全書 rule (2026-10-14 fortune decisions; not repeated). The natal Nguyệt Đức (Tỵ start) differs from the 全書 月德 start (子) and is a Vietnamese natal convention; a 全書 reading is satisfied only by the annual placement. | WS2 L153 「月德星从子上起子，顺数至流年太岁上是也」; W1 temporal/w1_juan3_f79_C.txt:25 (AI) 「月德星從子上起子順數至流年太歲上是也」; RT engine/tuviRules.mjs:237 「addGood(fixChi(6 + chiYearIndex - 1), "Nguyệt Đức")」 | C |
| 21 | Tứ Hóa table | Ming: 庚 科同 忌相, 壬 科府; Qing: 壬 科府 | QUANSHU_MING_AND_QING (they differ at 庚) | 辛 權 Lương (text layer) | = runtime | iztro default | CONFLICT | see TU_HOA_VARIANT_MATRIX.json (4 cells) |  | C |
| 22 | Brightness (14 majors) | Ming chart, Ming verse tables, Qing chart, Qing lists (disagree among themselves) | QUANSHU_MING_AND_QING (they differ) | §3 | — | = T1 §3 | CONFLICT | RT inherits 16 hard conflicts with the Qing chart; see BRIGHTNESS_PROVENANCE.json. |  |  |
| 23 | 祿馬交馳 geometry | 同宮 (W1 note; WS1) | QUANSHU_MING_AND_QING (W1 C:86 note; WS1:419) | xung chiếu (đồng cung = Chiết Tiễn Mã) | — | see formulaV1 combo_19 | CONFLICT | combo_19 (Agent A). | W1 w1_dingju_C.txt:86 (AI) 「謂之祿馬交馳」; T1 L1347 (p.42) 「Lộc, Mã giao trì」 | A |
| 24 | 馬 + 空亡 | 截路空亡 (正/傍) — W1 note, W2 | MIXED (截路 named in W2:516; 正/傍 MING_W1_AI_ONLY) | Tuần/Triệt án ngữ (Tử Mã) | — | formulaV1 ma_lac variants | CONFLICT | combo_26 (Agent A). | W1 w1_dingju_C.txt:76 (AI) 「正截路空亡在申」; T1 L1360 (p.42) 「Tuần, Triệt án ngữ (Tử Mã」 | A |
| 25 | 四殺 roster | 羊陀火鈴 (卷五 notes, twice) | QUANSHU_MING_AND_QING (卷五 notes, W1 = WS3 family) | Kình Đà Hỏa Linh (p.62, p.89) vs Kình Đà Không Kiếp (p.59) | — | formulaV1 SAT has 7 members | CONFLICT | wave-2 collation §四殺; Agent A. | WS3:302 「四杀羊陀火铃也」 | A |

## 3. What the runtime is made of

- Brightness 14 majors: T1.
- Brightness 8 supporting rows: no single source (BRIGHTNESS_PROVENANCE).
- Tứ Hóa: iztro default (= Qing 全書 except 壬; = T1 except T1 辛 typo).
- Khôi/Việt 庚: Qing WS2 = iztro, not T1 (Ming unread). Hỏa/Linh 亥卯未 start: Ming + Qing = iztro, not the T1 text layer. Khôi/Việt 丙丁: T1 = iztro, not WS2 as printed.
- Hỏa/Linh direction, Tràng Sinh direction: T1 (= iztro for Tràng Sinh).
- Thiên Không (year), Địa Không name, Tam Không usage: T1/iztro.
- Natal Thái Tuế ring and Đẩu Quân: Vietnamese natal convention; the 全書 keys them to 流年. Thiên Đức/Nguyệt Đức: placed both natally (tuviRules.mjs:237–238, Nguyệt Đức from Tỵ) and by the viewed year (timeEngine.js:37–38, thienDuc.js:43–49, Nguyệt Đức from Tí = the 全書 rule; interpretation blocked).

## 4. Mixing rules (proposal)

1. A reading carries the profile of its governing passage. Evaluate it with that profile's value for every knob it touches; do not take a 全書 clause and a T1 knob value together.
2. Knobs marked SHARED can be combined across profiles without changing any result found here.
3. Where a knob is CONFLICT, a record must name the profile whose value it uses, and a cross-profile comparison must say so explicitly.
4. TEMPORAL_KEYING items never satisfy a natal condition (wave-2 coverage contract rule 2).
5. AI-only W1 values (庚 化科/化忌; the Ming 左右同宮 month list; the 正/傍 split) are candidate values, not usable values, until HW review.
