# Tứ Hóa variant matrix (10 stems × 4, six profile columns)

Data: [TU_HOA_VARIANT_MATRIX.json](TU_HOA_VARIANT_MATRIX.json). This matrix builds on wave-2 [TU_HOA_RESEARCH.md](../../knowledge-wave-2/TU_HOA_RESEARCH.md) and does not replace it. Interpretation rules (§E there) are not repeated. No runtime switch is proposed and no profile is chosen.

## 1. Profiles and their independence

| Column | Witness | Independence |
| --- | --- | --- |
| MING_W1_AI | Ming print 冊1 f76L c7–10, f77R c1–3; verse 安祿權科忌四星變化訣 〔論生年干挨次而化〕 | The only Ming witness. AI-read three times by one model family; **not human-verified** (HW-01) |
| QING_WS2 | Wikisource 卷二 rev 1963110, L76–84; heading 论生年干 挟火而化 | One Qing family. It agrees with or differs from W1 as a second edition |
| T1_TANBIEN | Tân Biên §8.23, p.13–14 (pypdf text layer) | Separate Vietnamese profile |
| IZTRO_DOC | iztro doc page, self-labelled 南派四化 | Modern |
| IZTRO_CODE | iztro `heavenlyStems` mutagen arrays | **The same profile as IZTRO_DOC**, not a second witness |
| RUNTIME | `backend/src/data/tuHoaMap.json` | Comparison only |

No other sourced profile was found. V1, H1 and DZ give no stem table (wave-2 §0). The 2026-10-14 fortune reviews did not add one.

**Result.** 4 of the 40 cells differ between profiles: **庚科, 庚忌, 辛權, 壬科**. The runtime column equals the iztro default in all 40 cells. Compared with the runtime:

- the Ming column differs in 3 cells (庚科 天同, 庚忌 天相, 壬科 天府);
- the Qing column differs in 1 cell (壬科 天府);
- T1 differs in 1 cell (辛權 Thiên Lương, a probable text-layer typo).

**Focus stems**

- **庚.** Ming 日武同相 vs Qing 日武陰同. The Ming reading rests on the AI transcription alone. Two indirect clues pull in different directions, and neither decides:
  - WS1:286 「不宜六庚生人居酉地」.
  - The Ming note W1-G:13 「同梁化吉甲庚」. 甲 transforms neither 天同 nor 天梁, so 化吉 there is probably the generic outcome word.
- **壬.** Both 全書 editions read 府 (天府化科). T1, iztro and the runtime read 左輔. As a hypothesis only: 府 and 輔 are homophones (fǔ), so confusion by ear or in copying is possible in either direction. No witness says so, and this is not evidence for either reading.
- **辛.** Only T1 differs (權 = Thiên Lương). The T1 page image is unchecked (HW-09).

**Glyph uncertainty kept.** In W1 the 己 row's stem prints as [己/巳]. 弼 (戊) is printed without 左/右 in both 全書 editions.

## 2. Full matrix (10 stems × 4)

Cells that differ from at least one other profile are in **bold**. Star names are the runtime spellings.

| Stem | Slot | MING_W1_AI | QING_WS2 | T1_TANBIEN | IZTRO_DOC | IZTRO_CODE | RUNTIME |
|---|---|---|---|---|---|---|---|
| 甲 Giáp | 祿 | Liêm Trinh | Liêm Trinh | Liêm Trinh | Liêm Trinh | Liêm Trinh | Liêm Trinh |
| 甲 Giáp | 權 | Phá Quân | Phá Quân | Phá Quân | Phá Quân | Phá Quân | Phá Quân |
| 甲 Giáp | 科 | Vũ Khúc | Vũ Khúc | Vũ Khúc | Vũ Khúc | Vũ Khúc | Vũ Khúc |
| 甲 Giáp | 忌 | Thái Dương | Thái Dương | Thái Dương | Thái Dương | Thái Dương | Thái Dương |
| 乙 Ất | 祿 | Thiên Cơ | Thiên Cơ | Thiên Cơ | Thiên Cơ | Thiên Cơ | Thiên Cơ |
| 乙 Ất | 權 | Thiên Lương | Thiên Lương | Thiên Lương | Thiên Lương | Thiên Lương | Thiên Lương |
| 乙 Ất | 科 | Tử Vi | Tử Vi | Tử Vi | Tử Vi | Tử Vi | Tử Vi |
| 乙 Ất | 忌 | Thái Âm | Thái Âm | Thái Âm | Thái Âm | Thái Âm | Thái Âm |
| 丙 Bính | 祿 | Thiên Đồng | Thiên Đồng | Thiên Đồng | Thiên Đồng | Thiên Đồng | Thiên Đồng |
| 丙 Bính | 權 | Thiên Cơ | Thiên Cơ | Thiên Cơ | Thiên Cơ | Thiên Cơ | Thiên Cơ |
| 丙 Bính | 科 | Văn Xương | Văn Xương | Văn Xương | Văn Xương | Văn Xương | Văn Xương |
| 丙 Bính | 忌 | Liêm Trinh | Liêm Trinh | Liêm Trinh | Liêm Trinh | Liêm Trinh | Liêm Trinh |
| 丁 Đinh | 祿 | Thái Âm | Thái Âm | Thái Âm | Thái Âm | Thái Âm | Thái Âm |
| 丁 Đinh | 權 | Thiên Đồng | Thiên Đồng | Thiên Đồng | Thiên Đồng | Thiên Đồng | Thiên Đồng |
| 丁 Đinh | 科 | Thiên Cơ | Thiên Cơ | Thiên Cơ | Thiên Cơ | Thiên Cơ | Thiên Cơ |
| 丁 Đinh | 忌 | Cự Môn | Cự Môn | Cự Môn | Cự Môn | Cự Môn | Cự Môn |
| 戊 Mậu | 祿 | Tham Lang | Tham Lang | Tham Lang | Tham Lang | Tham Lang | Tham Lang |
| 戊 Mậu | 權 | Thái Âm | Thái Âm | Thái Âm | Thái Âm | Thái Âm | Thái Âm |
| 戊 Mậu | 科 | Hữu Bật | Hữu Bật | Hữu Bật | Hữu Bật | Hữu Bật | Hữu Bật |
| 戊 Mậu | 忌 | Thiên Cơ | Thiên Cơ | Thiên Cơ | Thiên Cơ | Thiên Cơ | Thiên Cơ |
| 己 Kỷ | 祿 | Vũ Khúc | Vũ Khúc | Vũ Khúc | Vũ Khúc | Vũ Khúc | Vũ Khúc |
| 己 Kỷ | 權 | Tham Lang | Tham Lang | Tham Lang | Tham Lang | Tham Lang | Tham Lang |
| 己 Kỷ | 科 | Thiên Lương | Thiên Lương | Thiên Lương | Thiên Lương | Thiên Lương | Thiên Lương |
| 己 Kỷ | 忌 | Văn Khúc | Văn Khúc | Văn Khúc | Văn Khúc | Văn Khúc | Văn Khúc |
| 庚 Canh | 祿 | Thái Dương | Thái Dương | Thái Dương | Thái Dương | Thái Dương | Thái Dương |
| 庚 Canh | 權 | Vũ Khúc | Vũ Khúc | Vũ Khúc | Vũ Khúc | Vũ Khúc | Vũ Khúc |
| 庚 Canh | 科 | **Thiên Đồng** | **Thái Âm** | **Thái Âm** | **Thái Âm** | **Thái Âm** | **Thái Âm** |
| 庚 Canh | 忌 | **Thiên Tướng** | **Thiên Đồng** | **Thiên Đồng** | **Thiên Đồng** | **Thiên Đồng** | **Thiên Đồng** |
| 辛 Tân | 祿 | Cự Môn | Cự Môn | Cự Môn | Cự Môn | Cự Môn | Cự Môn |
| 辛 Tân | 權 | **Thái Dương** | **Thái Dương** | **Thiên Lương** | **Thái Dương** | **Thái Dương** | **Thái Dương** |
| 辛 Tân | 科 | Văn Khúc | Văn Khúc | Văn Khúc | Văn Khúc | Văn Khúc | Văn Khúc |
| 辛 Tân | 忌 | Văn Xương | Văn Xương | Văn Xương | Văn Xương | Văn Xương | Văn Xương |
| 壬 Nhâm | 祿 | Thiên Lương | Thiên Lương | Thiên Lương | Thiên Lương | Thiên Lương | Thiên Lương |
| 壬 Nhâm | 權 | Tử Vi | Tử Vi | Tử Vi | Tử Vi | Tử Vi | Tử Vi |
| 壬 Nhâm | 科 | **Thiên Phủ** | **Thiên Phủ** | **Tả Phù** | **Tả Phù** | **Tả Phù** | **Tả Phù** |
| 壬 Nhâm | 忌 | Vũ Khúc | Vũ Khúc | Vũ Khúc | Vũ Khúc | Vũ Khúc | Vũ Khúc |
| 癸 Quý | 祿 | Phá Quân | Phá Quân | Phá Quân | Phá Quân | Phá Quân | Phá Quân |
| 癸 Quý | 權 | Cự Môn | Cự Môn | Cự Môn | Cự Môn | Cự Môn | Cự Môn |
| 癸 Quý | 科 | Thái Âm | Thái Âm | Thái Âm | Thái Âm | Thái Âm | Thái Âm |
| 癸 Quý | 忌 | Tham Lang | Tham Lang | Tham Lang | Tham Lang | Tham Lang | Tham Lang |

**Row sources**

| Stem | W1 raw (AI) | WS2 raw | iztro doc raw | Locators | Flags |
|---|---|---|---|---|---|
| 甲 | 廉破武陽 | 廉破武陽 | 廉破武陽 | W1 w1_juan3_K.txt:52 (AI); WS2 L78; T1 L438 (p.14); IZM fortune/modern-minor/review-context.txt:2529; IZC fortune/modern-decadal-mutagen/source-span.txt:35 |  |
| 乙 | 機梁紫月 | 機梁紫月 | 機梁紫陰 | W1 w1_juan3_K.txt:52 (AI); WS2 L78; T1 L439 (p.14); IZM fortune/modern-minor/review-context.txt:2529; IZC fortune/modern-decadal-mutagen/source-span.txt:41 |  |
| 丙 | 同機昌廉 | 同機昌廉 | 同機昌廉 | W1 w1_juan3_K.txt:52 (AI); WS2 L78; T1 L440 (p.14); IZM fortune/modern-minor/review-context.txt:2530; IZC fortune/modern-decadal-mutagen/source-span.txt:47 |  |
| 丁 | 月同機巨 | 月同機巨 | 陰同機巨 | W1 w1_juan3_K.txt:53 (AI); WS2 L78; T1 L441 (p.14); IZM fortune/modern-minor/review-context.txt:2530; IZC fortune/modern-decadal-mutagen/source-span.txt:53 |  |
| 戊 | 貪月弼機 | 貪月弼機 | 貪陰右機 | W1 w1_juan3_K.txt:53 (AI); WS2 L80; T1 L442 (p.14); IZM fortune/modern-minor/review-context.txt:2531; IZC fortune/modern-decadal-mutagen/source-span.txt:58 | W1 and WS2 print 弼 without 左/右; 弼 is the short form of 右弼 (左輔 is 輔). Expansion is light inference; T1, iztro and runtime say 右弼/Hữu Bật. |
| 己 | 武貪梁曲 | 武貪梁曲 | 武貪梁曲 | W1 w1_juan3_K.txt:53 (AI); WS2 L80; T1 L443 (p.14); IZM fortune/modern-minor/review-context.txt:2531; IZC fortune/modern-decadal-mutagen/source-span.txt:63 | MING_W1_AI: the stem glyph is printed [己/巳] (indistinguishable in this print); the row is read as 己 by verse order. Star cells are not affected. |
| 庚 | 日武同相 | 日武陰同 | 陽武陰同 | W1 w1_juan3_K.txt:54 (AI); WS2 L80; T1 L444 (p.14); IZM fortune/modern-minor/review-context.txt:2532; IZC fortune/modern-decadal-mutagen/source-span.txt:69 | MING_W1_AI only: 日武同相 → 天同化科, 天相化忌. AI-read three times by one model family; not human-verified (HW-01). WS2 (Qing) reads 日武阴同 = T1 = iztro = runtime. Indirect, weak: WS1:286 不宜六庚生人居酉地 (天同) and the Ming note W1-G:13 同梁化吉 for 甲庚 births; neither decides, because 甲 transforms neither 天同 nor 天梁 in any table, so 化吉 there is probably the generic outcome word (wave-2 lexical warning). |
| 辛 | 巨陽曲昌 | 巨陽曲昌 | 巨陽曲昌 | W1 w1_juan3_K.txt:54 (AI); WS2 L80; T1 L445 (p.14); IZM fortune/modern-minor/review-context.txt:2532; IZC fortune/modern-decadal-mutagen/source-span.txt:75 | T1 text layer has Thiên Lương for 權 (every other profile 太陽). Probable T1 typo; page image unchecked (HW-09). |
| 壬 | 梁紫府武 | 梁紫府武 | 梁紫左武 | W1 w1_juan3_K.txt:54 (AI); WS2 L82; T1 L446 (p.14); IZM fortune/modern-minor/review-context.txt:2533; IZC fortune/modern-decadal-mutagen/source-span.txt:81 | Ming and Qing 全書 both read 府 (天府化科); T1, iztro and runtime have 左輔 (Tả Phụ / Tả Phù). Hypothesis only, not evidence: 府 fǔ and 輔 fǔ are homophones in Mandarin, so an aural or copying confusion in either direction is possible; no witness read says so. |
| 癸 | 破巨陰貪 | 破巨陰貪 | 破巨陰貪 | W1 w1_juan3_K.txt:57 (AI); WS2 L82; T1 L447 (p.14); IZM fortune/modern-minor/review-context.txt:2533; IZC fortune/modern-decadal-mutagen/source-span.txt:87 |  |

## 3. Differences

| Pair | Cells that differ |
|---|---|
| MING_W1_AI vs QING_WS2 | 庚科, 庚忌 |
| MING_W1_AI vs T1_TANBIEN | 庚科, 庚忌, 辛權, 壬科 |
| MING_W1_AI vs RUNTIME | 庚科, 庚忌, 壬科 |
| QING_WS2 vs T1_TANBIEN | 辛權, 壬科 |
| QING_WS2 vs RUNTIME | 壬科 |
| IZTRO_DOC vs MING_W1_AI | 庚科, 庚忌, 壬科 |
| IZTRO_DOC vs QING_WS2 | 壬科 |
| IZTRO_DOC vs T1_TANBIEN | 辛權 |
| IZTRO_DOC vs RUNTIME | none |
| IZTRO_CODE vs MING_W1_AI | 庚科, 庚忌, 壬科 |
| IZTRO_CODE vs QING_WS2 | 壬科 |
| IZTRO_CODE vs T1_TANBIEN | 辛權 |
| IZTRO_CODE vs IZTRO_DOC | none |
| IZTRO_CODE vs RUNTIME | none |
| RUNTIME vs T1_TANBIEN | 辛權 |

## 4. Natal vs temporal transformations

| Layer | Status | Sources |
|---|---|---|
| natal, birth-year stem | all profiles | W1 w1_juan3_K.txt:51 (AI) 「論生年干挨次而化」; WS2 L76 「论生年干」; T1 L432 (p.13) 「Theo hàng Can của năm sinh an Tứ Hóa theo thứ tự: Lộc, Quyền, Khoa,」 |
| decadal (大限 palace stem) 四化 | iztro modern only; runtime keeps it in the separate modern profile (wave-2 TU_HOA §B1; decision ACCEPTED_SOURCE_SCOPED_PROJECTION). No classical or T1 witness. | IZC fortune/modern-decadal-mutagen/source-span.txt:1552 「mutagen: getMutagensByHeavenlyStem(heavenlyStemOfDecade)」 |
| annual / age (流年 stem) 四化 | iztro only; runtime tu_hoa_han blocked. No classical or T1 witness (wave-2 TU_HOA §C). | IZC fortune/modern-decadal-mutagen/source-span.txt:1562 「mutagen: getMutagensByHeavenlyStem(heavenlyStemOfAge)」 |
| 流祿 / 流羊 / 流陀 by 流年 stem | 全書 (Ming and Qing). A 祿存 transform, NOT 四化; worked example only (the 2026-10-14 fortune review judged it an example, not a rule). | W1 w1_juan3_K.txt:107 (AI) 「流祿在午流羊在未」; WS2 L217 「安流禄流羊流陀诀 论流年太岁」 |
| 飛化 / 宮干四化 / 自化 | no witness read (wave-2 TU_HOA §D) |  |

## 5. Calculation mapping vs interpretive meaning

- **Calculation.** The matrix above. Mechanism in every profile: the transformation attaches to the palace that holds the listed star (K:58; T1 L448–449; RT tuviRules.mjs:250–257).
- **Meaning.** Interpretation of 化祿/權/科/忌 (W1 K:149, 152; W2:520–552; WS1:421–437; T1 §3.23–3.26) is written per transformation, not per stem, so it does not depend on the table — except clauses that presuppose a stem cell: 天同戌 化忌 丁人 and 巨門辰 化忌 辛人 (not computable under any table; wave-2 TU_HOA F6/F7), and 太陽在戌化科 (no table gives 太陽 化科; F3).
- **Consequence of a table change.** Changing the table changes which star is transformed for 庚 (W1) and 壬 (全書), and therefore every formation or reading that tests 化科/化忌 on those hosts (combo_16, combo_18, combo_43 for 化科; combo_22/combo_24/combo_45/combo_50 for 化忌; formulaV1 Hình Kỵ Giáp Ấn note "never assigns Hóa Kỵ to Thiên Tướng", which holds for every profile except W1 庚).
