# Wave 3 — Agent B: supporting stars and school profiles

Research only. No application code, runtime data, catalog, formula, index, claim, disposition, validator or earlier packet is changed. All witness labels follow [BASELINE_AND_CONTRACT.md](../integration/BASELINE_AND_CONTRACT.md).

- W1 readings are AI-only.
- Qing copies (WS1/WS2/WS3/W2) are one family. Where only the Qing Wikisource 卷二 states a rule, it is tagged `QING_WS2_ONLY`.
- "全書" without qualification means that both the Ming and the Qing editions support the claim.
- `expertVerified` is never set and no golden case is declared.

## Checkpoint status

| Item | State |
| --- | --- |
| Last completed unit | CP2 fix round: independent-critique fixes (MAJOR-1/2, MINOR 1–6, NITs), the 反背 analysis for Agent A, final cross-domain positions |
| Remaining work | none for this track. Open items are the HW3-B requests and the Codex items |
| Validation | Every JSON file parses (node). Every excerpt in the JSON was checked by script against the cited line of its witness file (0 failures). `node docs/knowledge/research/knowledge-wave-3/supporting/counts.mjs` re-derives what it can from repo files and exits non-zero if a derived value disagrees with a stored one (0 mismatches). Files are UTF-8 with LF |
| Evidence paths | wave-2 `w1-transcriptions/` (W1); Qing WS1/WS3/WS2 and the T1/V1/H1 text copies in the session scratch area (as in wave 2); W2 `docs/knowledge/research/juan2-palace/foundational-single-star-packet/derived-juan2.txt`; iztro `docs/knowledge/research/fortune/modern-minor/review-context.txt` and `fortune/modern-decadal-mutagen/source-span.txt`; runtime files read-only |

## Files

| File | Content |
| --- | --- |
| [SUPPORTING_STAR_SEMANTICS.md](SUPPORTING_STAR_SEMANTICS.md) / [.json](SUPPORTING_STAR_SEMANTICS.json) | 30 star identities and 1 operand class (空亡). For each: identity, aliases, placement per profile with witness scope, relation operators with witness basis, host palace, brightness pointer, modifiers, adverse conditions, exclusions, major-star interactions, school variation, open questions |
| [BRIGHTNESS_PROVENANCE.md](BRIGHTNESS_PROVENANCE.md) / [.json](BRIGHTNESS_PROVENANCE.json) | runtime = T1 for the 14 majors (168/168); provenance-label audit; three-way conflict split for the 8 supporting rows; graded stars without runtime marks; §5 the 太陽/太陰 反背 lists (for combo_30) |
| [TU_HOA_VARIANT_MATRIX.md](TU_HOA_VARIANT_MATRIX.md) / [.json](TU_HOA_VARIANT_MATRIX.json) | 10 × 4 × 6 profile columns; natal vs temporal; calculation vs meaning |
| [PROFILE_COMPATIBILITY.md](PROFILE_COMPATIBILITY.md) / [.json](PROFILE_COMPATIBILITY.json) | 25 knobs with status and 全書 witness scope; what the runtime is made of; mixing rules |
| [COVERAGE_MODEL.md](COVERAGE_MODEL.md) + [coverage-model.example.json](coverage-model.example.json) | proposed unit and completeness measures; 6 illustrative rows (example, not an index) |
| [HUMAN_REVIEW_REQUESTS.md](HUMAN_REVIEW_REQUESTS.md) | HW3-B-01 … HW3-B-12 |
| [CODEX_PROPOSALS.md](CODEX_PROPOSALS.md) | CP-B1 … CP-B9 |
| [SELF_CRITIQUE.md](SELF_CRITIQUE.md) | adversarial pass; §D is the response to the independent critique |
| [counts.mjs](counts.mjs) | read-only recount and re-derivation; writes nothing |

## Counts (counts.mjs)

| Measure | Value |
| --- | --- |
| Star identity records | 30 (17 full depth, 13 brief) + 1 operand class |
| Relation definitions, each with a governing locator | 59. By semantic clarity: 41 DEFINED, 15 PARTIAL, 3 UNDEFINED. By witness: 23 rest only on AI Ming readings, 13 include them, 23 have none |
| Placement statements | 64. By witness: 16 Ming + Qing, 15 Qing WS2 only, 2 Ming not transcribed; 9 T1, 9 iztro, 9 runtime; 4 pointers to the Tứ Hóa matrix |
| 14-star runtime brightness = T1 | 168/168 |
| Supporting runtime brightness cells in conflict | 17 hard conflicts with a 全書 or T1 grade; 3 in conflict only with a text claim (無用); 13 in conflict only with V1/H1; plus 4 marks at impossible branches |
| Tứ Hóa cells differing by profile | 4 of 40 (庚科, 庚忌, 辛權, 壬科) |
| Profile knobs | 25 (8 SHARED, 11 CONFLICT, 2 PARTIAL, 1 NAME_ONLY, 3 TEMPORAL_KEYING) |
| HW3-B requests | 12 |

## Main findings

1. **A 全書 placement chapter for supporting stars exists, and wave 2 did not apply it.** It is in two witnesses:
   - Qing WS2 L36–219;
   - Ming 卷三 (`w1_juan3_K.txt`, AI).

   Coverage differs by star:
   - **Both editions:** 天空/地劫, the 火鈴 starts, 截路, 旬空, the 羊陀 rule, and the 傷使 verse.
   - **Qing WS2 only:** 昌曲, 輔弼, 魁鉞, 天馬, the 祿存 list, 長生, and the 博士 ring, among others.
2. **In the 全書 (both editions), 天空 is the hour-placed star.** It sits at the runtime/T1 Địa Không position. The runtime Thiên Không (Thái Tuế + 1) is a T1/iztro star only.
3. **Runtime 14-star brightness = T1 §3 (168/168).** The "Toàn Thư" label fits neither the 全書 nor V1, and it does not cover the 8 extra rows. Of those rows:
   - The hard conflicts with 全書/T1 grades are in Xương, Khúc and Kỵ.
   - The Hóa Lộc/Quyền rows conflict only with text claims or with V1/H1.
4. **WS2 L52 prints the 丙丁 魁鉞 pair as 亥/戌.** Every other table gives 亥/酉, and the Ming note F:30 implies 亥/酉. This is probably a Qing copy error. It is recorded as printed.
5. **The runtime is a profile composite** (PROFILE_COMPATIBILITY §3).
6. **反背 (for combo_30).** Two conflicting Ming notes exist.
   - L1 (骨髓賦 note) equals the T1/runtime hãm sets.
   - L2 (太微賦 note) equals the Qing-chart non-positive grades for 太陽 and the WS1 陷地 list for 太陰.
   - The question is open (HW3-B-12).

## Final positions for cross-domain items

| Item | Position | Witnesses / basis |
| --- | --- | --- |
| 四殺 roster | **AGREED** for the 卷五 notes: 四殺 = 羊陀火鈴, with 劫空 outside it. **QUALIFIED** elsewhere: T1 is inconsistent, and formulaV1 SAT (7 members) matches no witness | W1 D (AI) = WS3:302 (one commentary family); W1 E:64; T1 p.62/p.89 vs p.59 |
| 天空 identity | **AGREED** (placement): 全書 天空 = the hour star = runtime Địa Không ≠ runtime Thiên Không. The Ming half awaits HW3-B-02 | W1 K:60–63 (AI); WS2 L86–90; W2:505–511; IZM 2504 (地空); T1 L308–309, L525 |
| 空亡 per clause | **QUALIFIED**: map per clause only. 馬遇空亡 = 截路 正/傍 (Ming note); G:17 keeps 空亡 apart from 地劫天空; WS3:7 = the class {天空, 截空, 旬空}; 命坐空亡 is OPEN | W1 C:76, G:17 (AI); WS3:7; W2:516, 536 |
| 刑 / 忌 / 祿 per clause | **QUALIFIED**: 刑 = 擎羊 in 紫微居午無刑忌; 刑囚夾印 has two glosses (OPEN, Agent A). 忌 = 化忌 or 陀羅 化氣 by clause. 祿 = 祿存 or 化祿 by clause. 祿馬交馳 = 同宮 in the 全書 vs đối in T1 | WS3:299; WS1:835 / W1 C:115; WS1:448; W1 C:86 (AI); WS1:419; T1 L1345–1347 |
| Khôi/Việt 庚 | **QUALIFIED (Qing only)**: 丑/未 = WS2 = iztro = runtime; T1 寅/午. Ming unread (HW3-B-01) | WS2 L52; IZM 2506; T1 L356 |
| Khôi/Việt 丙丁 | **QUALIFIED**: WS2 as printed 亥/戌, probably corrupt; Ming note, T1, iztro and runtime 亥/酉 | WS2 L52; F:30 (AI); T1 L357; IZM 2510 |
| 左右同宮 | **QUALIFIED**: under the month rule (Qing WS2 L46 = T1 = runtime), only 丑 (month 10) and 未 (month 4). The Ming note (AI) matches if 十[?] = month 10; the Qing note is garbled (combo_36) | E:170 (AI); WS3:582; derived |
| 魁鉞 flank | **QUALIFIED**: 命 辰 (壬癸) or 戌 (丙丁) under the T1/iztro/runtime table and the Ming note F:30 (AI). Under WS2 as printed, only 辰. Relevant to combo_35 and any 夾貴 test | E:159 (AI); WS3:570; F:30 (AI); derived |
| Hỏa/Linh direction | **OPEN**: no 全書 witness read states it. T1/runtime count in opposite directions by âm/dương; the iztro doc counts both forward. Starts are AGREED (Ming + Qing; T1 text 亥卯未 is the outlier) | K:49–50 (AI); WS2 L74; T1 L312–329; IZM 2527 |
| Tứ Hóa 庚 / 壬 | **OPEN** (庚): Ming 日武同相 (AI only) vs Qing/T1/iztro/runtime 日武陰同 (HW-01). **QUALIFIED** (壬): both 全書 editions read 府 (天府化科); T1/iztro/runtime read 左輔 | K:54 (AI); WS2 L80, L82; T1 L444, L446; IZM 2532–2533 |
| 反背 (combo_30) | **OPEN**: L1 = T1/runtime hãm sets; L2 = the Qing chart (太陽) and WS1 (太陰); L3 is their overlap, and as joint placements only 日戌月辰 can occur. Both lists are Ming notes (AI); the Qing text has the verses only (HW3-B-12) | G:137, C:83, D:138 (AI); WS3:402; BRIGHTNESS_PROVENANCE §5 |

## Cross-domain dependencies

**Agent A (formations):**
- the 四殺 roster;
- the 空/天空/空亡 identities;
- combo_63: T1 counts both Thiên and Địa Không (T1 L1761–1762, L4445–4446); the 全書 VCD + 天空 clause is adverse (G:78);
- combo_31 半天折翅: the Ming notes say 劫空 both in 命 (G:40, B:15);
- combo_57: the 卷五 example contradicts the book's own placement example;
- the two 刑 glosses, and 忌/祿 per clause;
- combo_19: 交馳 geometry;
- combo_26: 馬 + 空亡;
- combo_35: the 魁鉞 flank and 坐貴向貴 (after MAJOR-1);
- combo_36: 左右同宮;
- combo_13/14: the Hỏa/Linh direction knob;
- combo_30: 反背 (BRIGHTNESS_PROVENANCE §5).

**Agent C (temporal and Source Review):**
- Only natal Tứ Hóa is classical. 流祿/流羊/流陀 is a 祿存 transform, not 四化.
- The 全書 keys the 喪門 group, 斗君 and 天德/月德 to the flowing year (Qing WS2 L139–155 + Ming frame 79, AI, `temporal/w1_juan3_f79_C.txt`). The runtime places 天德/月德 both natally (tuviRules.mjs:237–238) and by the viewed year (timeEngine.js:37–38; thienDuc.js:43–49); only the annual placement follows the 全書 rule.
- Limit clauses: G:44, WS2 L96/WS3:107 (傷使夾), WS3:546, E:162.
- Source Review inputs: HW3-B-02, HW3-B-06, HW3-B-12 and HW-01.

## Open questions

- The Ming placement verses at frames 75 and 78 (HW3-B-01, HW3-B-03).
- Which of 寅/午 is 魁 for 辛.
- The 全書 Hỏa/Linh counting direction.
- The meaning of 魁鉞同行 and of 卯酉劫空臨.
- The referent of 命坐空亡.
- The 天空 mapping policy (HW3-B-09).
- Which 反背 list governs combo_30 (HW3-B-12).
