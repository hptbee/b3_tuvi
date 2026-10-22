# Classical Đại hạn V1: source research

Worker D, sprint "Calendar V4 + Classical Đại hạn V1" ([plan §2.5](../../planning/CALENDAR_V4_DAIHAN_PLAN.md)). Machine-readable twin: [classical-dai-han-spec.json](classical-dai-han-spec.json). Research only: no code, no file under `docs/knowledge/research` and no frontend file was changed. Nothing was downloaded. Pages and IIIF images were read in a browser, and hashes were computed in memory.

## 1. Result in brief

- **Placement is classically determined for the 紫微斗數全書 profile.** The rule is: the first Đại hạn sits **one palace from Mệnh** (Phụ Mẫu for 陽男/陰女, Huynh Đệ for 陰男/陽女). It moves forward for 陽男/陰女 and backward for 陰男/陽女, ten nominal years per palace, starting at **nominal age = Cục number** (水二 2, 木三 3, 金四 4, 土五 5, 火六 6).
- **Start age: no rule sentence, but classically implied.** No 全書 witness says "N局 N歲起" in words, so the claim `NO_START_AGE_IN_QUANSHU` holds only in that narrow sense. The Ming print W1 has an example-chart section (卷六). In two of its charts the 大限 **entry** age is printed, and it equals Cục + 10k (43 for a 木三 chart, 75 for a 土五 chart). Nine charts mark the 大限 palace at the age of death, and all nine are consistent with a start age equal to the Cục number. The five W1 verses for placing 紫微 also attach "N歲" to each Cục number.
- **The classical anchor differs from the modern rule.** iztro, the B3 natal `daiHan` label and `dai_han_modern` all start at Mệnh. Under the classical rule the palace for any age is **one step further along the direction of travel**. Of the nine W1 example charts, 8 fit the classical rule and 0 fit the modern one. One chart is an anomaly.
- **Minimum set:** natal Mệnh, natal Cục, year polarity, sex, direction, anchor, ten-year step, start age, nominal-age convention and a leap-month natal gate. All of them are implementable (DIRECT_CLASSICAL or CLASSICAL_IMPLIED, with no unresolved in-profile variant). One caveat on the evidence: the start age and the age convention rest on W1 example charts that I read once by AI and that no human has verified (§8).

## 2. Sources and independence

| Id | Source | Pin | Independence |
| --- | --- | --- | --- |
| W1 | 紫微斗數全書, Ming print, NAJ 內閣文庫 子060-0001. 冊1 viewer `img/4468520`, 冊2 viewer `img/4469314` | IIIF frames listed per locator; accessed 2026-10-22 | A photographed print, independent of every transcription. The verse frames 冊1 84–86, the 安身命例 frame 73 and all 冊2 卷六 charts are new AI readings made for this work and not in the repository |
| WS1 / WS2 | Wikisource 紫微斗數全書 卷一 / 卷二 (Qing three-volume recension) | rev 7913704 (sha1 `b13e1db3…`), rev 1963110 (sha1 `0e567caa…`); both current on 2026-10-22 | The repository pins the same revisions ([qing excerpts](../../knowledge/research/source-reproducibility-v3/qing-excerpts/README.md)), so they are not independent of WS. The WS2 lines cited here (10–29, 102, 181–183, 282–420, 1237–1287) are not in the repository |
| IZ3 | 卷三 transcription hosted by iztro.com ([derived-juan3.txt](../../knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt)) | repository file | Qing family, hosted by the iztro project |
| J2 | [ziwei-quanshu-juan2-limits.txt](../../knowledge/research/fortune/ziwei-quanshu-juan2-limits.txt) | repository excerpt of WS2 | Same text as WS2 L173–179 |
| DZ | Wikisource 紫微斗數 (萬曆 續道藏, attributed 陳摶) | rev 11135824 (sha1 `39f9407b…`, 2026-10-19); every cited line is identical in parent rev 8061095 | A different work with a different star set. Not a 全書 witness; no repository copy of these lines |
| T1 | Modern Vietnamese book (TEMPORAL_MATRIX TC-04/05) | via repository | Modern |
| IZTRO | [modern-decadal packet](../../knowledge/research/fortune/modern-decadal/README.md) | repository | Modern software |

Wikisource has only the Qing three-volume recension. The W1 卷六 example charts have no Qing witness available here.

## 3. What each source says (locators; Han runs at most 4 characters)

Line hashes follow the convention in the spec (`conventions.lineSha256`). As a check, WS2 L175 hashed in the browser gives the same value (`64e9f2b9…`) as the repository copy `ws2-1963110.txt` L80 hashed with Node.

### 3.1 Direct statements

| Topic | Locator | Content |
| --- | --- | --- |
| Anchor | W1 冊1 frame 80 R cols 8–10 (re-viewed). Repository transcription [w1_juan3_K.txt](../../knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt) L78–79 | Boxed 安大限訣: 陽男陰女 from 命前一宮, glossed 是父母宮; 陰男陽女 from 命後一宮, glossed 兄弟宮. **No direction words** |
| Anchor and direction | WS2 L175 = J2 L7 = repository ws2 excerpt L80 | Same text plus 順行 for 陽男陰女 and 逆行 for 陰男陽女 |
| Mệnh | WS2 L7; W1 冊1 frame 73 L | Month counted forward from 寅, hour counted backward to Mệnh |
| Cục | WS2 L11–12, L20, L22–29; W1 冊1 frame 73 L | Mệnh stem from the year stem (寅-start rule), then 納音 of the Mệnh stem-branch. Worked example: 甲 year with Mệnh 寅 gives 丙寅 爐中火, so 火局 |
| Leap month (natal) | WS2 L10; W1 冊1 frame 73 L cols 5–6 (viewed) | A leap-month birth places Mệnh/Thân by the following month, and "every leap month follows this example". There is no day-15 split |
| Ten years, one palace (other work) | DZ L253, L255 | 起大限例: 陽男陰女 from 命宮 forward, 十年…一宮. For 陰男陽女 it reads "from 申宮", probably a corruption |
| Stem polarity (other work) | DZ L261, L263 | Lists 甲 丙 戊 庚 壬 (with 壬 misprinted as 王) as 陰 and 乙 丁 己 辛 癸 as 陽: the reverse of the usual table |

### 3.2 Classical usage that implies a rule

| Topic | Locator | Content |
| --- | --- | --- |
| Ten-year period | IZ3 L125 and W1 [w1_juan5a_I.txt](../../knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt) L116 (heading 論大限 … 十年); IZ3 L146–147 = W1-I L152–153 (上五年 / 下五年); WS2 L1237, L1251, L1287 (大限十年) | A 大限 lasts ten years |
| No limit at birth | IZ3 L102 = W1-I L79 | A newborn has 二限未行: the limits have not begun |
| Child limit | W1-K L86–88; WS2 L181–183; WS1 L195 | 安童限訣: ages 1 命, 2 財, 3 疾厄, 4 妻, 5 福, 6 官祿, then 十五命宮. The handover to the adult limits is not explained |
| Cục numbers tied to 歲 | W1 冊1 frames 85 L (水), 85 R (木), 84 L (金), 86 L (土), 86 R (火), viewed; WS2 L282, 311, 341, 371, 403 | The first line of each 紫微 placement verse: W1 reads 二歲行, 三歲遊, 四歲花, 戊土五歲, 六歲奇. WS2 reads 三岁起 for wood and 五龙 (no 岁) for earth. Inside each verse the operative number is days per palace (WS2 L283: 安二日). **No verse mentions 大限** |
| Worked examples | W1 冊2 卷六 charts (§4) | 大限 entry ages and 大限 palaces at the age of death |

### 3.3 Modern practice

- iztro `getHoroscope`: the first period at Mệnh, start age = Cục, direction by sex and year-branch yin/yang, ten years each ([source-span.txt](../../knowledge/research/fortune/modern-decadal/source-span.txt) L4–5). The same rule is implemented as `dai_han_modern` (`backend/src/time/modernMajor.js` L24–30) and as the natal label (`backend/src/engine/tuviRules.mjs` L111, `cucId + i*10` from Mệnh).
- T1 gives both methods: method 1 starts at Mệnh, which T1 calls the common one; method 2 starts at the adjacent palace with the Cục age, which matches the 全書.
- Decade stem and decade Tứ Hóa: iztro only (U-02).

## 4. The W1 example charts (卷六)

The W1 目錄 (冊1 frame 4 L) names 卷六 as the 古今…命圖 section, a set of example charts. I read nine charts with a 大限 statement or marker. Branches come from the standard 4×4 ring, and I checked each against the 祿存, 擎羊 and 天空 positions. For every chart, Mệnh (from birth month and hour) and Cục (from 納音) recomputed from the chart's own birth data agree with the printed 命垣 and 局.

| W1 冊2 frame | Title | Polarity | Cục | Mệnh | Nominal age | Printed 大限 palace | Literal rule | Modern rule |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 103 R | 石崇 | 陽男 | 3 | 辰 | 43 (text: 大限 enters at 四十三歲) | 酉 | 酉 | 申 |
| 103 L | 范丹 | 陽男 | 5 | 子 | 75 (text: 七十五歲 大限 enters) | 申 | 申 | 未 |
| 100 R | 司馬遷 | 陽男 | 2 | 未 | 26 (text: 大限 at 地網) | 戌 | 戌 | 酉 |
| 100 L | title unclear | 陽男 | 6 | 酉 | 53 (text: 大限 at 天傷) | 寅 | 寅 | 丑 |
| 102 R | 張溫 | 陰男 | 5 | 辰 | 31 | 丑 | 丑 | 寅 |
| 102 L | 杭寬 | 陰男 | 2 | 酉 | 51 (text: 大限 at 擎羊/天使) | 辰 | 辰 | 巳 |
| 105 R | 和尚 | 陰男 | 4 | 酉 | 43 | 巳 | 巳 | 午 |
| 118 L | 呂太后 | 陽女 | 6 | 寅 | 68 | 未 | 未 | 申 |
| 101 R | 項濟川 | 陰男 | 6 | 酉 | 61 (text: 大限 at 天傷) | 寅 | 卯 | 辰 |

What the table shows:

- **Anchor and direction.** 8 of 9 fit the literal 全書 rule and none fits the Mệnh-anchored modern rule. The examples cover forward (陽男) and backward (陰男, 陽女) cases. 項濟川 fits neither rule. It fits only "forward from Mệnh, start 6", which contradicts its own 陰男 label, so I record it as an anomaly for human review.
- **Start age.** 石崇 (木三) and 范丹 (土五) print an *entry* age, and each equals Cục + 10k exactly. With the literal anchor, any other start age would move these entry years. All nine charts, the anomaly included, are consistent with start = Cục under some anchor.
- **Age convention.** In 8 of 9 charts the printed death age is the lunar-year difference plus 1, i.e. 虛歲. In 范丹 the printed death year (甲子) disagrees with the printed age 77; the chart's own 大限 75 and 小限 77 agree with each other. Where a 小限 is marked (frames 103 R, 103 L, 102 L, 118 L) it sits where "age 1 at the 安小限訣 start palace" puts it, which also fits nominal age.
- **Polarity.** Every 陽/陰 label matches the standard stem table (甲丙壬 陽; 乙己辛癸 陰). This contradicts the DZ table.

These historical charts are source witnesses only. The golden tests use the symbolic charts in §7.

## 5. Component status (questions 1–8)

| # | Component | Status | Implementable | Basis |
| --- | --- | --- | --- | --- |
| 1 | Start age = Cục number | CLASSICAL_IMPLIED | yes | W1 卷六 entry ages and nine-chart consistency, plus the N歲 verse wording. No rule sentence |
| 2 | Start palace: Phụ Mẫu (forward) or Huynh Đệ (backward), **not Mệnh** | DIRECT_CLASSICAL | yes | W1 frame 80 R, WS2 L175, 8 of 9 examples. The Mệnh anchor belongs to other profiles |
| 3 | Direction: 陽男/陰女 forward, 陰男/陽女 backward | DIRECT_CLASSICAL | yes | WS2 L175 (Qing). The Ming text has no direction words; the Ming examples agree |
| 3a | Yin/yang: birth-year stem 甲 丙 戊 庚 壬 陽. The branch gives the same parity | CLASSICAL_IMPLIED | yes | W1 example labels. Stem and branch parity are identical in the 60-cycle. The DZ inversion belongs to another work |
| 4 | Ten years per palace, one palace per period, 12 periods | CLASSICAL_IMPLIED | yes | 全書 ten-year phrases and the examples. DZ states it directly (another work) |
| 5 | Age convention 虛歲 (tuổi mụ), counted by lunar year | CLASSICAL_IMPLIED | yes, as an input contract | W1 death ages; 童限 counted from 1. Deriving the age from a date is a separate capability |
| 6 | Natal dependencies: Mệnh, Cục (from 納音 of the Mệnh stem-branch), year stem, sex | DIRECT_CLASSICAL | yes, from the B3 natal chart | WS2 L7–29; W1 frame 73 L |
| 7 | Leap month | DIRECT_CLASSICAL (natal) | yes, as a gate | The 全書 places Mệnh by the next month for **all** leap-month days. B3 natal (`tuviRules.mjs` L22–25) and iztro split at day 15, so they differ for leap days 1–14. Refuse those births. The 大限 itself has no leap rule |
| 8 | School variants | see §6 | — | — |
| — | Ages below Cục; 童限 handover | UNRESOLVED | no (gate only) | IZ3 L102; W1-K L88. Return `before_first_period` |
| — | Decade stem and decade Tứ Hóa | MODERN_PRACTICE_ONLY | no | iztro only |

## 6. Variants and disagreements

| Variant | Where | Status for this profile |
| --- | --- | --- |
| First period at Mệnh | iztro; B3 natal label; `dai_han_modern`; T1 method 1 | Other profile (modern). Excluded by the 全書 gloss and by the examples |
| First period at Mệnh (陽男陰女), "from 申" (陰男陽女) | DZ L255 | Other work; 申 is probably corrupt |
| Adjacent-palace start with the Cục age | T1 method 2 | Agrees (modern restatement) |
| Inverted stem polarity | DZ L263 | Other work; contradicted by the W1 labels |
| Year branch instead of year stem for polarity | iztro | Equivalent |
| Leap month split at day 15 | B3 natal, iztro `fixLeap` | Other profile; gated |
| Age increment at the birthday | iztro `ageDivide` option | Other profile; input is nominal age |
| 童限 handover at 13 (T1) versus 十五命宮 (全書) | W1-K L88 | Unresolved; outside placement |
| Earth verse 五龍 (WS2) versus 五歲 (W1); wood verse 起 versus 遊 | WS2 L311/L371; W1 frames 85 R / 86 L | Textual; not rule-bearing |
| 項濟川 chart | W1 冊2 frame 101 R | Anomaly; needs a human decision |

## 7. Rule, minimum set and worked examples

Inputs: Mệnh branch `M` (0 = Tý … 11 = Hợi), Cục `C`, birth-year stem polarity, sex, nominal age `a`.

```
yang = yearStemIndex % 2 == 0        (甲 = 0; same as yearBranchIndex % 2 == 0)
d    = (yang == male) ? +1 : -1
k    = floor((a - C) / 10)           a < C  -> before_first_period
                                     k > 11 -> after_last_period
palace = mod(M + d*(k+1), 12)        modern: mod(M + d*k, 12)
range  = [C + 10k, C + 10k + 9]
gate: natal leap month and lunar day < 15 -> refuse (natal_leap_convention_conflict)
```

The minimum set for a placement is natal Mệnh, natal Cục, year polarity, sex, direction, anchor, ten-year step, start age, nominal-age input and the leap gate. **All are implementable.** E can reuse the `modernMajor` structure with `k+1` in place of `k` and add the leap gate.

Five symbolic charts follow. Each Cục is consistent with its Mệnh and year stem through 納音, so each chart can actually occur.

| Id | Mệnh | Year stem | Cục | Sex | Direction / anchor | Queries (nominal age → palace, k) | Modern, for contrast |
| --- | --- | --- | --- | --- | --- | --- | --- |
| CDH-EX1 | Thìn | Giáp (陽) | Mộc 3 (戊辰) | male | forward / Tỵ | 2 → before; 3 → Tỵ, 0; 43 → Dậu, 4 (43–52); 122 → Thìn, 11; 123 → after | 43 → Thân |
| CDH-EX2 | Dậu | Ất (陰) | Thủy 2 (乙酉) | male | backward / Thân | 1 → before; 2 → Thân, 0; 51 → Thìn, 4 (42–51); 52 → Mão, 5 | 51 → Tỵ; 52 → Thìn |
| CDH-EX3 | Dần | Giáp (陽) | Hỏa 6 (丙寅) | female | backward / Sửu | 5 → before; 6 → Sửu, 0; 68 → Mùi, 6 (66–75); 125 → Dần, 11 | 68 → Thân |
| CDH-EX4 | Mão | Đinh (陰) | Kim 4 (癸卯) | female | forward / Thìn | 3 → before; 13 → Thìn, 0; 14 → Tỵ, 1; 60 → Dậu, 5 (54–63) | 60 → Thân |
| CDH-EX5 | Hợi | Canh (陽) | Thổ 5 (丁亥) | male | forward / Tý (wraps) | 75 → Mùi, 7 (75–84); 124 → Hợi, 11; 125 → after. Born in a leap month on lunar day 1–14: refuse | 75 → Ngọ |

The full period lists are in the spec (`workedExamples`).

## 8. Re-test of `NO_START_AGE_IN_QUANSHU` and recommended follow-ups

- **Claim tested:** that no 全書 witness gives the 大限 start age (TSV-24; TEMPORAL_MATRIX U-04).
- **Finding:** true as "no rule sentence", false as "no classical source". I re-read the W1 卷之三 安大限訣 box (frame 80 R), WS1, WS2 (all `大限`, `局` and numeral-plus-歲 lines), IZ3/WS3 and J2. None of them has a sentence of the form "N局 N歲起". The start age instead follows from the W1 卷六 example charts (§4) and is supported by the N歲 wording of the W1 verses.
- **Proposed reason code:** `NO_START_AGE_RULE_SENTENCE_START_AGE_FROM_W1_EXAMPLES`.

**Human checks needed before the capability leaves internal opt-in:**
1. W1 冊2 frame 103 R and 103 L commentary: the entry ages 43 and 75.
2. The 大限 markers in frames 100 R, 100 L, 102 R, 102 L, 105 R and 118 L.
3. A decision on the anomaly in frame 101 R.

**Follow-ups outside my scope (not edited here):**
- TSV-24 in [TEMPORAL_SOURCE_VALIDATION_V2](../TEMPORAL_SOURCE_VALIDATION_V2.md) and [TIME_ANALYSIS_STATUS](../TIME_ANALYSIS_STATUS.md) §3.1 should now cite this note. §3.1 asks for "a located passage or named edition giving start age and years per palace" and an owner decision on the stem or branch definition of yin/yang. The examples supply the start age and step, and the parity identity removes the need for the yin/yang decision.
- The TEMPORAL_MATRIX rows U-04 and U-05 are superseded in the same way. That file is frozen research, so it stays unchanged.

Model: claude-opus-5-5.
