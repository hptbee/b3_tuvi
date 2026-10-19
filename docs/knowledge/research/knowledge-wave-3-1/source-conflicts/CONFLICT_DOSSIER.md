# Conflict dossier (Wave 3.1, Agent B)

Data: [CONFLICT_DOSSIER.json](CONFLICT_DOSSIER.json). New Ming transcription: [w1_frames_75_76R_B.txt](w1_frames_75_76R_B.txt).

**Scope.** This file adds only what Wave 3 did not have. Each topic says whether its finding is NEW or a CONFIRMATION. Wave-3 evidence is cited by path:line, not repeated.

**Evidence rules.** Every W1 (Ming) reading is an AI transcription. The Wave 3.1 image re-reads come from the same model family as Wave 2, so they do not count as independent corroboration. `SOURCE_VERIFIED` is NO everywhere. Structural results use the placement model of `knowledge-wave-3/formation/counts.mjs`. Frame 75 R of the Ming print now gives that model a Ming witness as well (T08).

**Counting.** packetComparedCells = 0 (no 168-grid cell compared here). The canonical metric stays 41.

## Summary

| ID | Topic | New or confirmation | Cause | Disposition | RC | SV | HR | ER | RCA | PRA |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| T01 | combo_30 unsatisfiable default | CONFIRMATION of W3 §8 + NEW (三方四正 count, Moon proof, 古文曰 provenance, L2 link; page look AI-indicated only) | defect: CONFIRMED_IMPLEMENTATION_DEFECT (SOURCE_FAITHFUL); meaning: SOURCE_PROFILE_DIFFERENCE | UNSATISFIABLE_AS_ENCODED | YES | NO | YES | scoped YES | NO | NO |
| T02 | combo_48 unsatisfiable default | NEW (loose-reading census; overlap with combo_58) | defect: CONFIRMED_IMPLEMENTATION_DEFECT (SOURCE_FAITHFUL); meaning: UNRESOLVED | DEFAULT_UNSATISFIABLE | YES | NO | YES | scoped YES | NO | NO |
| T03 | combo_41 帶劍 / 帶箭 | CONFIRMATION + Mã–Kình census | UNRESOLVED | UNRESOLVED | YES | NO | YES | NO | NO | NO |
| T04 | combo_49 四殺 | CONFIRMATION + collocation census | SOURCE_PROFILE_DIFFERENCE | 四殺 = 羊陀火鈴, without 空劫 | YES | NO | YES | NO | NO | NO |
| T05 | combo_53 | CONFIRMATION | SOURCE_PROFILE_DIFFERENCE | consequence clause of combo_25 | YES | NO | YES | NO | NO | NO |
| T06 | combo_20 / combo_50 | NEW (陷地 aggravator never met at the seat) | SOURCE_PROFILE_DIFFERENCE (internal) | UNRESOLVED_WITHIN_SOURCE, narrowed | YES | NO | YES | NO | NO | NO |
| T07 | Tứ Hóa 庚 / 壬 | NEW (the clean Ming 卷五 戌 化凶 list contradicts the Ming 四化訣 on 庚) | 庚 UNRESOLVED; 壬 SOURCE_PROFILE_DIFFERENCE | 庚 narrowed; 壬 unchanged | YES | NO | YES | NO | NO | NO |
| T08 | 天空 / 地空 | CONFIRMATION + Ming witness for the placement verse | SOURCE_PROFILE_DIFFERENCE | naming difference | YES | NO | YES | NO | NO | NO |
| T09 | Brightness (B4D03, B4D08, B10D18, Xương/Khúc, Hóa Kỵ) | B10D18 NEW link; the rest CONFIRMATION | SOURCE_PROFILE_DIFFERENCE / UNRESOLVED | all OPEN; B10D18 narrowed | YES | NO | YES | NO | NO | NO |
| T10 | Ming frames 75 R/L, 76 R | NEW Ming verse witness; the 丙丁 亥/酉 result confirms the W3 inference | SOURCE_PROFILE_DIFFERENCE | witness scope widened (AI) | YES | NO | YES | NO | NO | NO |

Column key: RC = RESEARCH_COMPLETE, SV = SOURCE_VERIFIED, HR = HUMAN_REVIEW_REQUIRED, ER = ENGINEERING_READY, RCA = RUNTIME_CHANGE_AUTHORIZED, PRA = PUBLIC_RELEASE_ALLOWED. "Scoped YES" (same scope for T01 and T02) means: ready to flag or label the unsatisfiable default, add a reachability regression, and correct its limitation or sourceRef text. It is **not** ready for any replacement predicate.

**Defect class.** CONFIRMED_IMPLEMENTATION_DEFECT means structural certainty that an implemented default can never match. It does not claim a B3 transcription error. Subtype SOURCE_FAITHFUL: the implementation reproduces a cited source whose own rule is impossible (definitions in the JSON `meta.causeDefinitions`).

Impact ranking (field `priority`): T01, T02, T07 and T10 are priority 1. T03, T04, T05 and T06 are priority 2. T08 and T09 are priority 3.

## T01 combo_30 Nhật Nguyệt Tàng Huy: what the profile means vs the defect

**Governing evidence.**

- The retained span `sprint-9c/passages/nhat-nguyet-tang-huy.txt:1` reads 同宮或同宮可見巨門.
- An AI-mediated fetch of the live page (jollen.tw/97, 2026-10-19) indicates the same garbled clause. The wording is not byte-verified; HW3-A-12 (human page check) stays **open**.
- According to that fetch, the page's procedure checks whether 巨門 sits in the *same* palace.
- According to that fetch, the page also quotes a 古文曰: 太陽居亥子丑為陷地，太陰居巳午未為陷地，若又見巨門.
- The 全書 definition is different: 日月反背又逢巨暗 (W1 C:53, AI; WS1:855).

**Textual facts.**

- The retained span carries the garble. The AI-mediated fetch indicates that the live page does too, which would make it a source garble rather than a B3 capture error. This is pending HW3-A-12; it is not an answer to it.
- The page operationalises 見 as 同宮 (AI-indicated, pending the same check).
- Wave 3 already recorded the garble, the 同宮或對宮 → Sun Hợi result and the impossible Moon clause (W3 HIGH_IMPACT_CONFLICTS.md:97). They are confirmed here.
- The 古文曰 sentence occurs in no witness read (WS1, WS2, WS3, W1 transcriptions).
- The article's branch sets 日 亥子丑 / 月 巳午未 are subsets of the Ming 太微賦註解 反背 list L2 (W1 C:83, AI). Each set includes exactly the branch where L2 departs from T1/runtime (日 丑, 月 未).

**Structural deductions.** Reachability is counted over 144 cells (12 Tử Vi positions × 12 Mệnh branches).

- Thái Âm and Cự Môn are always two palaces apart (Cự = Âm + 2). They are never in the same, opposite, trine or adjacent palace, so the Moon alternative fails under every Mệnh-centred reading.
- Sun–Cự relations:
  - Sun at Hợi: Cự opposite (Tử Vi Dần).
  - Sun at Tý: Cự in trine (Tử Vi Mão).
  - Sun at Sửu: never related.
- Cell counts by reading:

  | Reading | Cells of 144 |
  | --- | --- |
  | As encoded | 0 |
  | 同宮或對宮 | 1 |
  | 同宮或三方四正 | 2 |
  | 古文曰, chart-wide | 2 of 12 Tử Vi positions, Sun only |

**Separation.**

- **Profile meaning.** A modern article's rule: a luminary sits in Mệnh at a fallen branch and "sees" Cự Môn. This is a SOURCE_PROFILE_DIFFERENCE against the 全書 rule 反背 + 巨暗, which is chart-wide. The governing 反背 list stays open (HW3-B-12).
- **Defect.** The default can never fire. This is a structural certainty. formulaV1 encodes the retained span faithfully; the span is impossible as written.
- Classification: CONFIRMED_IMPLEMENTATION_DEFECT, subtype SOURCE_FAITHFUL: a default that never matches is shipped as the default.

**More evidence?** The defect needs none. The modern intent could be clarified only by another author's text.

**Disposition.** No reading revives the Moon clause. A widened Sun-only reading is reachable. It may not be substituted without a profile decision (HW31-B-04).

## T02 combo_48 Hình Tù Giáp Ấn

**Governing evidence.**

- The Wave 3.1 image re-read of 冊1 f56 L col 7 sees 羊**貞**夾之 clearly (W1 C:111). A 陀 misreading is not supported.
- The 定貴局 note reads 天刑廉貞同臨身命 (C:42).

**Textual facts.** These are unchanged from W3 §5.

**Structural deductions.**

- Liêm − Tướng is always even, so Liêm is never adjacent to Tướng.
- Liêm and Tướng share a palace only at Ngọ or Tý.
- Kình falls beside a Liêm–Tướng palace only in Đinh or Kỷ years (palace Ngọ) or Quý years (palace Tý). In all three cases Lộc Tồn is in that palace and Kình/Đà flank it. With the Mệnh anchor, the loose reading "Liêm with Tướng, Kình beside" is therefore Lộc Tồn + Liêm + Tướng in Mệnh with the combo_58 flank. The combo_48 default also anchors Quan Lộc (`formulaV1.mjs:1036-1043`), while combo_58 is Mệnh-only (`formulaV1.mjs:1200`), so the overlap holds for the Mệnh anchor only.
- A wider loose reading (Kình beside Tướng, Liêm anywhere in Tướng's tam phương tứ chính) gives 12 combinations.

**Classification.**

- Default: CONFIRMED_IMPLEMENTATION_DEFECT (SOURCE_FAITHFUL). It is faithful to T1, whose own definition is impossible.
- Meaning: UNRESOLVED.

**Disposition.** DEFAULT_UNSATISFIABLE. These alternatives are reachable:

- PS-A-35 (天刑 + 廉貞 in one palace);
- the 108s same-palace form;
- the loose reading, which for the Mệnh anchor duplicates combo_58 on those charts (HW31-B-05).

## T03 combo_41 馬頭帶劍 / 馬頭帶箭 (confirmation)

**Re-reads.** Both agree with W3:

- C:39: 謂馬有刄是也不是居午格. The note splits 8/3 across its sub-columns. The neighbouring 祿馬佩印 note overflows the same way, so the reading order holds.
- C:108: 帶箭 鎮御.

**Mã–Kình census.** Over the 60 valid years, Mã and Kình fall:

| Relation | Years |
| --- | --- |
| Same palace | 0 |
| Opposite | 0 |
| Trine | 18 |
| Adjacent | 12 |
| Other | 30 |

**刄 as 天刑.** If 刄 meant 天刑 (placed by month), 馬 with 刄 would be reachable. No text supports that referent.

**Classification.** UNRESOLVED. W3 already settled the adjudication. HW31-B-08 covers the layout check.

## T04 combo_49 四殺 (confirmation)

**Rosters.** 四殺 = 羊陀火鈴 in the Ming glosses (D:23, E:64; AI) and the Qing glosses (WS3:302, WS1:247).

**Collocation census.** 四殺 and 空劫 appear as separate list items in every locus read:

- F:107, F:117, G:30 and D:101 (AI);
- WS1:247 and WS1:436.

**formulaV1.** SAT has seven members (`formulaV1.mjs:10`). The default adds a 空劫 group.

**Classification.** SOURCE_PROFILE_DIFFERENCE. The quantifier, the relation and 陷 stay with HW3-A-06.

## T05 combo_53 Cát Xứ Tàng Hung (confirmation)

- The image re-read of C:75 shows 却被忌來沖破 legibly.
- 吉處藏凶 is the outcome clause of combo_25's rule (WS1:22; W1 G:201). It is not a formation.
- combo_53 stays DISABLED. HW3-A-07 is unchanged.

## T06 combo_20 / combo_50

**New deduction.**

- 七殺廉貞同位 occurs only at Sửu or Mùi.
- At both seats, every table read grades Liêm 利/利益 (全書), đắc (T1, H1) or bình thường (V1), and Sát 廟 (全書), đắc (T1, H1) or bình thường (V1). None grades either star 陷. The W2 閑宮 list (`juan2-palace/foundational-single-star-packet/derived-juan2.txt:56-60`; W2:229 couples 落陷 with 閑宮), treated as a possible weak grade, does not place either star at 丑/未 (七殺 閑 is 辰亥; 廉貞 is absent). Generic 陷 senses for 七殺 (W2:349, WS1:342, IZ3:99, the WS3:515 note) name no 丑/未 branch as far as read.
  - Sources: wave-2 `BRIGHTNESS_SOURCE_MATRIX.md:342-350, 668-676`.
- So the aggravator in the 路上埋屍 note, 若陷地加化忌尤凶 (WS3:515; W1 E:100, AI), can never be met by a branch grade (陷 or 閑) of the two stars at their joint seat.
- 化忌 on Liêm needs a Bính year.

**Effect on HW3-A-02.** The finding supports reading (c), in which both verses apply and other stars set the polarity. It does not decide that reading.

**Classification.** SOURCE_PROFILE_DIFFERENCE, internal to the 全書, narrowed.

## T07 Tứ Hóa 庚 and 壬

**Re-read.** 冊1 f76 L col 10 reads 庚日武同相為首 unambiguously. This is the fourth AI read by one model family, so it adds no independence.

**New internal evidence.** The 卷五 「太歲併小限…不入廟化凶」 lists of the Ming print (W1 J, AI) and the Qing 卷三 (WS3:169–277) are enriched in 化忌 pairs:

- **The 戌 list** (冊2 f44 R cols 4–8; J:177–181; re-read): 貪狼癸, 天同庚, 天機戊, 巨門丁, 太陽甲, 廉貞丙, 武曲壬.
  - All seven pairs are 化忌 pairs under the Qing table.
  - Under the Ming 四化訣, 天同 is never a 化忌 target. 天同庚 therefore has no explanation from the Ming table.
- **All twelve lists together:** 39 of 95 expanded star–stem pairs are 化忌 pairs under the Qing table, and 35 of 95 under the Ming table. The chance share would be 5.7%. Both tables fit far above chance, so the lists as a whole do not discriminate; only the 戌 list does.
- **天同 with 庚** is adverse 5 times: J:61, 96, 135, 152 and 178. Only J:178 is a single clean pair. The other four group 庚 with a stem that is not 天同 化忌 under either table (丁 at J:61, 96, 135; 甲 at J:152), so they are weak evidence.
- **天相 with 庚** is adverse once (J:165). That entry sits in the 酉 list, which also contains the non-化忌 pair 天府甲庚壬.

**Conclusion.** The Ming print is internally inconsistent on 庚. On the evidence of the single clean 戌 list, its 卷五 compiler used a table in which 庚 化忌 = 天同, which is the Qing reading. Its 四化訣 as printed says 天相.

**壬.** No clean test exists: 天府壬 is favourable at 未 (J:132) and adverse at 酉 (J:164).

**Classification.**

- 庚: UNRESOLVED, narrowed.
- 壬: SOURCE_PROFILE_DIFFERENCE, unchanged.

The runtime table is unchanged. HW-01 is unchanged; HW31-B-03 is added.

## T08 天空 / 地空 (confirmation)

- The re-read of f77 R col 5 gives 逆回便是天空鄉. The glyph is 回, not 向; both mean the same counting direction.
- The Ming 安南北斗諸星 verse (75 R, new transcription) matches WS2 L33–34. The placement algebra used in every structural deduction therefore has a Ming (AI) witness as well as the Qing.
- Classification: SOURCE_PROFILE_DIFFERENCE (naming). HW3-B-02 and HW3-B-09 are unchanged.

## T09 Brightness

**B10D18 (new link).** The Ming 太微賦註解 反背 list L2 gives 月 卯辰巳午未 (W1 C:83, AI). This is exactly the WS1:307 Q&A 陷地 set. The 未-negative side of B10D18 therefore has a Ming list layer, though not a grade table. The article of T01 also asserts 太陰 巳午未 陷地; it is modern and dependent.

**Re-read of 冊1 f89 R (confirmation).** These cells agree with wave 2:

- 梁 申 落陷 (B4D03 Ming side);
- 機 酉 廟, and 機 absent from every 未 cell (B4D08);
- 月 未 得地 (B10D18 chart side).

**Văn Xương / Văn Khúc and Hóa Kỵ.** The W3 verdicts stand (BRIGHTNESS_PROVENANCE §3).

**Classification.**

- B4D03 and B4D08: SOURCE_PROFILE_DIFFERENCE (全書 vs T1).
- B10D18: UNRESOLVED (a layer difference inside the 全書).
- Xương/Khúc and Hóa Kỵ: unsourced runtime rows. This is not a structural defect.

All five stay OPEN. HW31-B-07 is added.

## T10 Ming frames 75 R/L and 76 R (new transcription)

**What is new and what is confirmed.** The new item is a Ming verse witness. The 丙丁 = 亥/酉 result itself confirms a Wave 3 inference (W3 PROFILE_COMPATIBILITY knob 4; CP-B3; Ming note F:30), now with the verse. Wave 3 scoped knobs 1, 2, 3 and 5 as QING_WS2_ONLY and knobs 4 and 6 as MIXED.

**What the AI read finds.** The Ming print contains these verses, all of which Wave 3 recorded as QING_WS2_ONLY or MIXED:

- the 安南北斗諸星 verse;
- 昌曲 by hour;
- 輔弼 by month;
- 魁鉞;
- the 天馬 triad;
- the 祿存 stem list;
- 羊陀.

All values equal WS2 except:

| Item | Ming (AI) | Qing WS2 | Consequence |
| --- | --- | --- | --- |
| 丙丁 魁鉞 | 猪鷄 (亥/酉) | 猪狗 (亥/戌) | The Ming agrees with the runtime, T1 and iztro. WS2 is probably a Qing-family variant. Narrows X-07. |
| 辛 魁鉞 | 馬虎 | 虎馬 | If 魁 is listed first, the Ming gives 魁午 (= runtime). The verse does not state the convention. |
| 右弼 | 逆至生月 | 逆至正月 | The Ming states the rule. The Qing reading is probably a slip. |
| 昌曲 verse | three hemistichs; an ink block (墨釘) fills 75 R col 6 | fourth hemistich 順到生時是本鄉 (WS2 L38) | The Ming verse has no visible 文曲 direction line; 順 appears only in the prose note (75 R c9). The placement value is unchanged. |

The transcription file lists the wording-only differences (此定/此是; 從宮/從戌宮; 如人生子時; 多/俱不利).

**庚 魁鉞.** The Ming reads 甲戊庚牛羊 (丑/未). The runtime choice is no longer Qing-only. T1 Ngọ/Dần stays a separate profile (X-06).

**Classification.** SOURCE_PROFILE_DIFFERENCE, with no defect. The witness scope widens to MING_W1_AI + QING_WS2, pending HW31-B-01 and HW31-B-02.

## Inputs from Agent A (CP2)

Source: `../major-stars/` (commit a604c83). Cited, not copied. Machine-readable in the JSON `crossTrackInputs`.

| Input | Position | Note | Affects |
| --- | --- | --- | --- |
| Brightness positions A depends on: 太陰寅, 太陽申, 七殺, 破軍寅申, 貪狼, 巨門, 天同酉 | QUALIFY | B fixes no default table. The per-profile grades are the wave-2 matrix (`knowledge-wave-2/BRIGHTNESS_SOURCE_MATRIX.md`). A Wave 3.1 AI re-read agrees with the wave-2 W1C cells on several points: 太陰寅 落陷 and 破軍寅 得地 (冊1 f88 L); 太陽申 得地, no 破軍 at 申, no 七殺 at 未, 巨門未 平和, 貪狼 申 平和 / 酉 利益 / 亥 落陷, and 天同酉 平和 (f89 R). It is the same model family, so not independent. 太陰寅 stays four-way disputed (A `HUMAN_REVIEW_REQUESTS.md` HW31-A-11). | T09 |
| W2 陷地 verses for 七殺 and 武曲 are inert under 全書 grades (A `CONDITIONAL_INTERPRETATION_SPECS.md` CIS-A-01, CIS-A-03) | QUALIFY (revised in CP3 from AGREE) | "Inert" is not established. W2 has its own 閑宮 list (七殺 辰亥, 武曲 申; W2:56-60), and W2:229 couples 落陷 with 閑宮. W2:349, WS1:342, IZ3:99 and the WS3:515 note give 七殺 a 陷 sense (wave-2 `BRIGHTNESS_SOURCE_MATRIX.md:270`, `:691`). The finding holds only with 閑宮 as a 全書-internal candidate referent, i.e. a weak grade. T06 was re-checked against 閑宮 and still holds, because neither star is 閑 at 丑/未. Profile mixing is a policy question (A HW31-A-10). | T06, T09 | T06, T09 |
| 天同戌 + 丁: 化忌 (Ming D:90, AI; T1) vs 為反背 (WS3:360; WS1:597) | QUALIFY | Already recorded as wave-2 `TU_HOA_RESEARCH.md:188` (F6). F6 also lists W2:546 「天同在戌化忌」, so the Qing family itself carries both wordings: this is not a clean Ming-vs-Qing split. Under every table read, 丁 gives 天同 化權 and 巨門 化忌, and 天同/巨門 share a palace only at 丑/未. The 化忌 wording is therefore not computable under any table, and T07's 庚 question does not touch it. Status: transcription or lexical item, UNRESOLVED; the human check is A HW31-A-02(b). | T07 |
| 廉殺 in 遷移: W2:700/693 favourable vs IZ3:419, W1 E:66 (AI), WS1:342 adverse | QUALIFY | Recorded as a candidate within T06's scope. It rests on the same invariant (廉殺 同宮 only at 丑/未) and the same note family (WS3:515 …會耗於遷移亦然). B adds only that no table grades Liêm or Sát 陷 at 丑/未, so a 陷-keyed rider cannot settle it. The adjudication stays A's (HW31-A-09). | T06 |
