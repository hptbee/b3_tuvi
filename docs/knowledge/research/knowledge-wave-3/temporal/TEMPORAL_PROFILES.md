# Temporal profiles

Each profile is listed on its own. A rule from one profile is never used to fill a gap in another. Row IDs (TC-nn, TI-nn) refer to [TEMPORAL_MATRIX.md](TEMPORAL_MATRIX.md).

Profile codes: **MING** = 全書 Ming print W1 (AI-read, not human-verified). **QING** = 全書 Qing transcription family (WS1/WS2/WS3, IZ3 = `juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt`, W2). These form one family. **T1** = Tân Biên. **V1** = Vũ Tài Lục (dependent). **IZTRO** = iztro pin 2f00e2ab0c80 (B3 modern packets). **RUNTIME** = B3 code (read-only).

## 1. Profile summary

| Capability | MING | QING | T1 | IZTRO | RUNTIME |
|---|---|---|---|---|---|
| Đại hạn first palace | 父母 (陽男陰女) / 兄弟 (陰男陽女) (TC-01) | same (TC-02) | Mệnh (method 1, preferred) or adjacent palace (method 2) (TC-04/05) | Mệnh (TC-08) | Mệnh label (TC-09) |
| Đại hạn direction | not written; inferred only from 前/後 | 順行 / 逆行 (TC-02) | dương nam/âm nữ forward | gender × birth-year **branch** parity | year-**stem** parity |
| 陰陽 basis | undefined | undefined | stem **or** branch, given as equivalent (TC-06) | branch | stem |
| Start age | none | none | Cục number, both methods | Cục number (nominal age) | Cục number (label) |
| Years per palace | 10, implied (TC-03) | 10, implied | 10 | 10 | 10 |
| Tiểu hạn | 辰/戌/未/丑 by triad; male 順, female 逆 (TC-10) | same (TC-11) | same, year-branch labelling (TC-12) | same, age 1 at anchor (TC-13) | blocked; modern opt-in |
| 童限 | ages 1–6 named; 十五命宮 unexplained (TC-14) | same | to age 12; adult limits from 13 (TC-15) | six-age fallback, excluded by B3 | — |
| 太歲 / lưu niên palace | year-branch palace (TC-18) | same | same (TC-20) | yearly palace | blocked |
| 流祿/羊/陀 | example 己丑 + interpretive tail (TC-22) | example, truncated (TC-23) | full ten-stem table (TC-26) | (not packeted) | blocked |
| 喪門 group | 太歲前二位 (TC-27, new Ming read) | same (TC-28) | +2 forward (TC-30) | — | blocked |
| 飛天三殺 | triads (TC-31, new Ming read) | same (TC-32) | absent | — | — |
| 斗君 / lưu nguyệt | anchor 流年太歲 palace (TC-36, new Ming read) | same (TC-37) | anchor tiểu hạn palace, 3 methods (TC-39) | — | — |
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
| 天傷 | 順數命前六位是天傷 (W1-K f77R c10; WS2 l.96) | 前 is glossed by 順數; the target is 奴僕 (Mệnh +5) |
| 擎羊 | 祿前安擎羊…癸祿在子丑宮安擎羊 (W1-K 76L) | 前 = +1 (子→丑) |
| 大限 | 命前一宮…是父母宮 | 父母 is Mệnh +1 in branch order (runtime `CUNG_CHUC` order agrees: Mệnh, Phụ Mẫu, … at menh+i) |

So 命前一宮 is unambiguous as a position: the palace one step forward, which the text itself names 父母. 命後一宮 is one step back, named 兄弟.

The count is not uniform. 命前六位 lands on 奴僕, which is the sixth palace counting Mệnh as the first (inclusive count). 命前一宮 lands on 父母, one step away (exclusive count). The 大限 sentence does not depend on this, because it names the palace. It matters for 喪門 (section 4).

### 2.3 Three readings of 從命前一宮起

| Reading | First decade | Where counting begins | Direction source | Who reads it this way |
|---|---|---|---|---|
| **A. Adjacent first decade** | 父母 / 兄弟 | the adjacent palace (age = start age at that palace) | QING 順行/逆行; MING only by implication | T1 method 2 (TC-05: Cục number written at Huynh Đệ, then Phu Thê, Tử Tức); V1 p.96 records it as a school distinct from Mệnh-start; B3 `modern-decadal/source-analysis.md` L32 and `modern-decadal/fixtures-analysis.md` L39 treat it so (classical first anchor = the palace of modern period 1) |
| **A′. Mệnh for the pre-decade years, adjacent palace for the first full decade** | 父母 / 兄弟 | age 1 at Mệnh, first full decade at the adjacent palace | as A | **Nobody.** Agent C hypothesis (IH) only. It would make the 童限 rule (age 1 = 命) and the 大限 rule fit together, but no witness states it |
| **B. 前/後 marks the direction only** | Mệnh | Mệnh | 前 = forward, 後 = backward | **Nobody.** IH only. Modern documentation paraphrases 全書 as "大限由命宮起" (source-analysis.md L32), but that is a modern attribution, not a located passage |

What decides between them:
- **起 with a named palace.** 是父母宮 names where the counting starts. Reading B has to treat 起 as "set off towards", which strains the grammar. Reading A takes it at face value.
- **Direction in MING.** Without 順行/逆行, MING gives the direction only through 前/後. Under A the reader must still infer that the sequence continues in the direction of the first step. Under B the direction is the whole content. This is the strongest textual point for B, and it is weak: an omitted 順行 in a short boxed 訣 is a common kind of abbreviation, and the QING text adds it without changing the anchor.
- **Start age.** No 全書 witness gives one, so none of the three readings can be turned into ages from the 全書 alone. T1 and IZTRO both use the Cục number, but that is their own convention.

**Assessment.** Reading A is the only one with support from a reader of the text (T1 method 2, V1's account, B3's own modern-decadal analysis). A′ and B are labelled IH and must not be recorded as 全書 rules. The classical rule fixes **which palace the first decade covers**. It does not fix **at what age counting starts**. Those are two separate gaps, and B3's existing decision (`juan2-limit-review.json`: INSUFFICIENT_FOR_FORMULA, missing start age, decade length and 陰陽 definition) still describes them correctly.

### 2.4 What the difference does to a chart (no ages assumed)

For the same chart, reading A and the Mệnh-start profile (T1 method 1, IZTRO, RUNTIME) differ by exactly one palace in every period, in the same direction. If both profiles use the same start age and step, every palace is reached ten years earlier under A, and the Mệnh palace moves from the first period to the twelfth. The palace sequence is the same; only the alignment of ages to palaces shifts.

A worked comparison with ages is **not** given, because the 全書 has no start age (`modern-decadal/fixtures-analysis.md:39` already forbids inventing one).

### 2.5 The 陰陽 basis is not predicate-affecting

The 全書 does not say whether 陽男 is set by the year stem or the year branch. T1 gives both bases (TC-06). IZTRO uses the branch and RUNTIME uses the stem. In a valid sexagenary year pillar the stem and branch always have the same parity (甲子, 乙丑, …), so the two bases always agree. The open question that remains is the **year boundary** (lunar new year or 立春), which is a calendar question, not a 陰陽 question. No source in this packet settles it.

## 3. Tiểu hạn and 童限

- Anchors and directions agree across MING, QING, T1 and IZTRO (TC-10..13). The 全書 does not say which age sits on the anchor. T1's year-branch labelling and IZTRO's "age 1 at the anchor" are the same convention in practice (IH), but neither is a 全書 statement.
- 童限: MING and QING give ages 1–6 and two unexplained clauses (餘年一派順流行, 十五命宮看端的). T1 runs to 12 and switches at 13. The two cannot both be the 全書 rule, and the handover age stays open (U-12).

## 4. Annual pointers

- **太歲** = palace of the current year branch (MING/QING by example; T1 explicitly).
- **喪門 group.** Wave 3 adds the Ming reading (W1 f79R c3–7, AI), identical to WS2. By section 2.2, 前 is forward. The count is open: with the inclusive count of 命前六位 it would be +1; with the exclusive count of 命前一宮 it is +2. The choice of word does not settle it, because W1 itself counts 命後六宮 inclusively (天使 at 疾厄 = −5) but 命後一宮 exclusively. (A first draft of this file argued from the verse 後二宮 that 宮 is exclusive; W1's 六宮 refutes that, see SELF_CRITIQUE.) T1 uses +2 and matches its natal 太歲 ring (Tang Môn +2, Bạch Hổ +8, Điếu Khách +10); the 全書 does not contain that ring. For the 全書 profile the direction is narrowed, the offset is not (U-07). B3's DO_NOT_IMPLEMENT for Tang Môn stays correct (HW3-C-04).
- **流祿/羊/陀.** Two 全書 examples and the natal ±1 offset. T1 has the full table. Still example-level for the 全書 (U-08).
- **飛天三殺.** Ming and Qing agree on the triads. They give no single palace per star.

## 5. Lưu nguyệt (斗君)

- MING (new, W1 f79R c8–10 and f79L c1–2, AI) and QING (WS2 l.145–149) agree: start 正月 at the flowing-year 太歲 palace, count back to the birth month, then count from 子 forward to the birth hour. The result is the 正月 palace of that year.
- T1 method 1 uses the same counting but starts from the **tiểu hạn** palace. The two profiles disagree only on the anchor.
- Months after 正月 are not spelled out in either 全書 witness. Forward movement is implied by 斗君過度 (IH; U-06).
- Wave 2 marked W1 frame 79 as untranscribed. That gap is now closed for 斗君, 四飛星, 天德/月德/解神 and 飛天三殺, at the AI-reading level only.

## 6. Transformations over time

No 全書 witness (Ming or Qing), T1 or V1 states a year-stem, decade-stem or palace-stem 四化 (TC-45..48). The 全書 reads the **natal** 化 when a limit reaches it (TI-21). Decade and annual mutagens exist only in IZTRO (TC-47). No new rule is proposed here.

## 7. Scope limits

- Death, lifespan and child-sex procedures (TI-12, TI-23 child-sex part, TI-26) are excluded from any use.
- 竹羅三限 (TC-17) is opaque and excluded.
- The per-branch year table (TI-19) has polarity reversals between Ming and Qing and is unreliable without a second Ming witness.
