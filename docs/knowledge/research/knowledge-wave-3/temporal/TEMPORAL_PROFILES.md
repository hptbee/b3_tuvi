# Temporal profiles

Each profile is listed on its own. A rule from one profile is never used to fill a gap in another. Row IDs (TC-nn, TI-nn) refer to [TEMPORAL_MATRIX.md](TEMPORAL_MATRIX.md).

Profile codes: **MING** = 全書 Ming print W1 (AI-read, not human-verified). **QING** = 全書 Qing transcription family (WS1/WS2/WS3, IZ3 = `juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt`, W2). These form one family. **T1** = Tân Biên. **V1** = Vũ Tài Lục (dependent). **IZTRO** = iztro pin 2f00e2ab0c80 (B3 modern packets). **RUNTIME** = B3 code (read-only).

## 1. Profile summary

| Capability | MING | QING | T1 | IZTRO | RUNTIME |
|---|---|---|---|---|---|
| Đại hạn first palace | 父母 (陽男陰女) / 兄弟 (陰男陽女) (TC-01) | same (TC-02) | Mệnh (method 1, preferred) or adjacent palace (method 2) (TC-04/05) | Mệnh (TC-08) | Mệnh label (TC-09); opt-in `dai_han_modern` = IZTRO profile |
| Đại hạn direction | not written; inferred only from 前/後 | 順行 / 逆行 (TC-02) | dương nam/âm nữ forward | gender × birth-year **branch** parity | label: year-**stem** parity; `dai_han_modern`: branch parity (IZTRO) |
| 陰陽 basis | undefined | undefined | stem **or** branch, given as equivalent (TC-06) | branch | stem |
| Start age | none | none | Cục number, both methods | Cục number (nominal age) | Cục number (label) |
| Years per palace | 10, implied (TC-03) | 10, implied | 10 | 10 | 10 |
| Tiểu hạn | 辰/戌/未/丑 by triad; male 順, female 逆 (TC-10) | same (TC-11) | same, year-branch labelling (TC-12) | same, age 1 at anchor (TC-13) | blocked; modern opt-in |
| 童限 | ages 1–6 named; 十五命宮 unexplained (TC-14) | same | to age 12; adult limits from 13 (TC-15) | six-age fallback, excluded by B3 | — |
| 太歲 / lưu niên palace | year-branch palace (TC-18) | same | same (TC-20) | yearly palace | blocked |
| 流祿/羊/陀 | example 己丑 + interpretive tail (TC-22) | example, truncated (TC-23) | full ten-stem table (TC-26) | (not packeted) | blocked |
| 喪門 group | 太歲前二位 (TC-27, new Ming read) | same (TC-28) | +2 forward (TC-30) | — | blocked |
| 飛天三殺 | triads (TC-31, new Ming read) | same (TC-32) | absent | — | — |
| 斗君 / lưu nguyệt | 斗君 from the 流年太歲 palace (TC-36, Ming AI read) | same (TC-37) | two separate rules: Đẩu Quân §8.35 from the **natal** Thái Tuế palace (TC-52); lưu nguyệt hạn §10.4 from the tiểu hạn palace, 3 methods (TC-39) | — | Đẩu Quân from the natal Thái Tuế palace (`tuviRules.mjs` L224, = T1 §8.35) |
| 天德/月德/解神 | from 酉/子/戌 (TC-42, new Ming read) | same (TC-43) | — | — | placement only (decisions) |
| Lưu nhật / thời / lưu đại hạn | — | — | yes (TC-40/41) | — | — |
| Lưu / decade Tứ Hóa | none (birth stem only) | none | none (no lưu Hóa) | decade/year mutagens | blocked; modern opt-in |

## 2. The đại hạn starting palace

### 2.1 What the two 全書 witnesses say

- MING (W1 冊1 f80R c8–10, AI, inside a ruled box, rest of page blank): 陽男陰女從命前一宮起是父母宮／陰男陽女從命後一宮起是兄弟宮.
- QING (WS2 l.173–175): the same, with 順行 after the first clause and 逆行 after the second.

### 2.2 Internal meaning of 前 and 後 in 卷三

The same chapter uses 前 consistently for the branch-forward (順) direction:

| Rule | Text | Result |
|---|---|---|
| 天傷 | WS2 l.96: 顺数命前六位是天伤，命后六位是天使，天伤安在奴仆宫，天使安在疾厄宫. W1-K f77R c10 (AI): 順數命前六位是天傷逆數命後六宮是天使 (W1 adds 逆數 and reads 宮 for 位; its 奴僕/疾厄 continuation on f77L is untranscribed) | 前 is glossed by 順數; the target is 奴僕 (Mệnh +5), named only in WS2 |
| 擎羊 | 祿前安擎羊…癸祿在子丑宮安擎羊 (W1-K 76L) | 前 = +1 (子→丑) |
| 大限 | 命前一宮…是父母宮 | 父母 is Mệnh +1 in branch order (runtime `CUNG_CHUC` order agrees: Mệnh, Phụ Mẫu, … at menh+i) |

So 命前一宮 is unambiguous as a position: the palace one step forward, which the text itself names 父母. 命後一宮 is one step back, named 兄弟.

The count is not uniform. In WS2 l.96, 命前六位 lands on 奴僕 and 命后六位 on 疾厄, the sixth palace counting Mệnh as the first (inclusive count). 命前一宮 lands on 父母, one step away (exclusive count). The 大限 sentence does not depend on this, because it names the palace. It matters for 喪門 (section 4).

### 2.3 Three readings of 從命前一宮起

| Reading | First decade | Where counting begins | Direction source | Who reads it this way |
|---|---|---|---|---|
| **A. Adjacent first decade** | 父母 / 兄弟 | the adjacent palace (age = start age at that palace) | QING 順行/逆行; MING only by implication | T1 method 2 (TC-05: Cục number written at Huynh Đệ, then Phu Thê, Tử Tức); V1 p.96 records it as a school distinct from Mệnh-start. B3's own AI-written `modern-decadal/source-analysis.md` L32 and `fixtures-analysis.md` L39 read it the same way (classical first anchor = the palace of modern period index 1, zero-indexed, i.e. the second modern decade); they are not an independent reader |
| **A′. Mệnh for the pre-decade years, adjacent palace for the first full decade** | 父母 / 兄弟 | age 1 at Mệnh, first full decade at the adjacent palace | as A | **Nobody.** Agent C hypothesis (IH) only. It would make the 童限 rule (age 1 = 命) and the 大限 rule fit together, but no witness states it |
| **B. 前/後 marks the direction only** | Mệnh | Mệnh | 前 = forward, 後 = backward | **Nobody.** IH only. Modern documentation paraphrases 全書 as "大限由命宮起" (source-analysis.md L32), but that is a modern attribution, not a located passage |

What decides between them:
- **起 with a named palace.** 是父母宮 names where the counting starts. Reading B has to treat 起 as "set off towards", which strains the grammar. Reading A takes it at face value.
- **Direction in MING.** Without 順行/逆行, MING gives the direction only through 前/後. Under A the reader must still infer that the sequence continues in the direction of the first step. Under B the direction is the whole content. This is the strongest textual point for B, and it is weak: an omitted 順行 in a short boxed 訣 is a common kind of abbreviation, and the QING text adds it without changing the anchor.
- **Start age.** No 全書 witness gives one, so none of the three readings can be turned into ages from the 全書 alone. T1 and IZTRO both use the Cục number, but that is their own convention.

**Assessment.** Reading A is the only one with support from a human reader of the text (T1 method 2, V1's account). B3's modern-decadal analysis agrees but is AI-written, so it adds no independent weight. A′ and B are labelled IH and must not be recorded as 全書 rules. The classical rule fixes **which palace the first decade covers**. It does not fix **at what age counting starts**. Those are two separate gaps, and B3's existing decision (`juan2-limit-review.json`: INSUFFICIENT_FOR_FORMULA, missing start age, decade length and 陰陽 definition) still describes them correctly.

### 2.4 What the difference does to a chart (no ages assumed)

For the same chart, reading A and the Mệnh-start profile (T1 method 1, IZTRO, RUNTIME) differ by exactly one palace in every period, in the same direction. If both profiles use the same start age and step, every palace is reached ten years earlier under A, and the Mệnh palace moves from the first period to the twelfth. The palace sequence is the same; only the alignment of ages to palaces shifts.

A worked comparison with ages is **not** given, because the 全書 has no start age (`modern-decadal/fixtures-analysis.md:39` already forbids inventing one).

### 2.5 The stem/branch basis of 陰陽 does not matter; the year boundary does

The 全書 does not say whether 陽男 is set by the year stem or the year branch. T1 gives both bases (TC-06). IZTRO uses the branch and RUNTIME uses the stem. In a valid sexagenary year pillar the stem and branch always have the same parity (甲子, 乙丑, …), so the two bases always agree. The open question that remains is the **year boundary** (lunar new year or 立春), which is a calendar question, not a 陰陽 question. No source in this packet settles it. Because the 陰陽 of the year still depends on which year applies near the boundary, the operand is not fully defined, and criterion 3 for the đại hạn candidate stays NOT_MET (Phase 1 raised it; the critic's MAJOR 1 was accepted and the raise reverted).

## 3. Tiểu hạn and 童限

- Anchors and directions agree across MING, QING, T1 and IZTRO (TC-10..13). The 全書 does not say which age sits on the anchor. T1's year-branch labelling and IZTRO's "age 1 at the anchor" are the same convention in practice (IH), but neither is a 全書 statement.
- 童限: MING and QING give ages 1–6 and two unexplained clauses (餘年一派順流行, 十五命宮看端的). T1 runs to 12 and switches at 13. The two cannot both be the 全書 rule, and the handover age stays open (U-12).

## 4. Annual pointers

- **太歲** = palace of the current year branch (MING/QING by example; T1 explicitly).
- **喪門 group.** Wave 3 adds the Ming reading (W1 f79R c3–7, AI), identical to WS2. Reading 前 as forward here is an interpretive hypothesis carried over from the rules in section 2.2 that name their targets; it is not stated for 喪門, and B3 reviewers disagreed on it (wave-2 C26). The count is open too: with the inclusive count of 命前六位 it would be +1; with the exclusive count of 命前一宮 it is +2. The word used does not settle it either way. WS2 alone (命前六位, 命后六位 inclusive; 命前一宮 exclusive) fits a 位-inclusive / 宮-exclusive convention, which would give 喪門 +1 (前二位) but 吊客 −2 (verse 後二宮): an asymmetric pair. The only witness that breaks that convention is W1's 逆數命後六宮, which is an AI-only reading against WS2 命后六位 (HW3-C-04). So neither convention is established, and the AI reading is not treated as decisive. T1 uses +2 and matches its natal 太歲 ring (Tang Môn +2, Bạch Hổ +8, Điếu Khách +10); the 全書 does not contain that ring. For the 全書 profile neither the direction (IH only) nor the offset is settled (U-07). B3's DO_NOT_IMPLEMENT for Tang Môn stays correct (HW3-C-04).
- **流祿/羊/陀.** Two 全書 examples and the natal ±1 offset. T1 has the full table. Still example-level for the 全書 (U-08).
- **飛天三殺.** Ming and Qing agree on the triads. They give no single palace per star.

## 5. Lưu nguyệt (斗君)

- MING (new, W1 f79R c8–10 and f79L c1–2, AI) and QING (WS2 l.145–149) agree: start 正月 at the flowing-year 太歲 palace, count back to the birth month, then count from 子 forward to the birth hour. The result is the 正月 palace of that year.
- T1 has two separate rules, which must not be merged. §8.35 Đẩu Quân (p.16) uses the same counting from the **natal** Thái Tuế palace (birth year); the runtime places Đẩu Quân the same way (`tuviRules.mjs` L224; B knob 19). §10.4 lưu nguyệt hạn (p.23) is a monthly limit; its method 1 uses the same counting from the **tiểu hạn** palace. So three anchors exist: 全書 流年太歲, T1 §8.35 / runtime natal Thái Tuế, T1 §10.4 tiểu hạn. (Phase 1–2 wrongly called T1 §10.4 the T1 斗君.)
- Months after 正月 are not spelled out in either 全書 witness. Forward movement is implied by 斗君過度 (IH; U-06).
- Wave 2 marked W1 frame 79 as untranscribed. It now has an AI transcription for 斗君, 四飛星, 天德/月德/解神 and 飛天三殺; the gap moves to HUMAN_VERIFICATION_REQUIRED (HW3-C-02), it is not closed. Agent B's PROFILE_COMPATIBILITY knobs 18–20 record these rules as QING_WS2_ONLY because B did not have this file; the Ming side remains AI-only either way.

## 6. Transformations over time

No 全書 witness (Ming or Qing), T1 or V1 states a year-stem, decade-stem or palace-stem 四化 (TC-45..48). The 全書 reads the **natal** 化 when a limit reaches it (TI-21). Decade and annual mutagens exist only in IZTRO (TC-47). No new rule is proposed here.

## 7. Scope limits

- Death, lifespan, moral and child-sex procedures (TI-12, TI-26, TI-30) are excluded from any use.
- 竹羅三限 (TC-17) is opaque and excluded.
- The per-branch year table (TI-19 Ming, TI-31 Qing, kept apart) has polarity reversals between Ming and Qing and is unreliable without a second Ming witness.

## 8. Day/night birth and limit-scoped clauses (Agent A questions)

- **Day/night (TC-51).** No witness read says which hours count as day (晝生, 日生人) or night (夜生人, 夜時生). The 六陽時/六陰時 split (W1-I 33R; IZ3 L110) is a 陰陽 classification that puts 子 among the 陽 hours, so it is not a day/night split. The 子時 rule (上五刻 belongs to the previous night's 亥, 下五刻 to the new day; W1-I 33R c6–8; IZ3 L112) fixes the date boundary, not daylight. T1 says "sinh ban ngày / ban đêm" without hours and adds a lunar-day qualifier for Thái Âm (p.36). Every 合局 day/night condition (combo_09, 10, 61; the 日月同垣 qualifier of combo_38) is therefore not evaluable from sources; HW3-C-11.
- **Limit-scoped clauses (TI-32).** Where a formation says 限至, 二限行至, 限步到, 歲限行到 or 命歲, the condition is tested on the natal stars of the palace the pointer occupies. The pointer differs by profile: 全書 大限 starts at the adjacent palace with no ages and 小限 has no age on the anchor, so under the 全書 profile alone no year can be assigned; T1 method 1, IZTRO and the runtime label start the 大限 at Mệnh with Cục ages and put age 1 on the 小限 anchor. 歲限 itself is undefined (TC-50). Details per formation are in NATAL_TEMPORAL_INTERACTION §5.
