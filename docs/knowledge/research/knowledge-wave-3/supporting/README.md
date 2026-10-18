# Wave 3 — Agent B: supporting stars and school profiles

Research only. No application code, runtime data, catalog, formula, index, claim, disposition, validator or earlier packet is changed. All witness labels follow [BASELINE_AND_CONTRACT.md](../integration/BASELINE_AND_CONTRACT.md).

- W1 readings are AI-only. Qing copies (WS1/WS2/WS3/W2) are one family.
- `expertVerified` is never set and no golden case is declared.

## Checkpoint status

| Item | State |
| --- | --- |
| Last completed unit | CP4: self-critique fixes applied, counts re-run |
| Remaining work | none for this track. Open items are the HW3-B requests and the Codex items |
| Validation | Every JSON file parses (node). All 217 excerpts in the semantics JSON, and every excerpt in the other JSON files, were checked by script against the cited line of their witness file (0 failures). `node docs/knowledge/research/knowledge-wave-3/supporting/counts.mjs` reproduces the counts below. Files are UTF-8 with LF |
| Evidence paths | wave-2 `w1-transcriptions/` (W1); Qing WS1/WS3/WS2 and the T1/V1/H1 text copies in the session scratch area (as in wave 2); W2 `docs/knowledge/research/juan2-palace/foundational-single-star-packet/derived-juan2.txt`; iztro `docs/knowledge/research/fortune/modern-minor/review-context.txt` and `fortune/modern-decadal-mutagen/source-span.txt`; runtime files read-only |

## Files

| File | Content |
| --- | --- |
| [SUPPORTING_STAR_SEMANTICS.md](SUPPORTING_STAR_SEMANTICS.md) / [.json](SUPPORTING_STAR_SEMANTICS.json) | 30 star identities and 1 operand class (空亡). For each: identity, aliases and collisions, placement per profile vs runtime, relation operators with definitions, host palace, brightness pointer, modifiers, adverse conditions, exclusions, major-star interactions, school variation, open questions |
| [BRIGHTNESS_PROVENANCE.md](BRIGHTNESS_PROVENANCE.md) / [.json](BRIGHTNESS_PROVENANCE.json) | runtime = T1 for the 14 majors (168/168, independent re-parse); provenance-label audit; cell-by-cell audit of the 8 supporting rows; graded stars without runtime marks |
| [TU_HOA_VARIANT_MATRIX.md](TU_HOA_VARIANT_MATRIX.md) / [.json](TU_HOA_VARIANT_MATRIX.json) | 10 × 4 × 6 profile columns; natal vs temporal; calculation vs meaning |
| [PROFILE_COMPATIBILITY.md](PROFILE_COMPATIBILITY.md) / [.json](PROFILE_COMPATIBILITY.json) | 24 knobs across 全書, T1, iztro and runtime: SHARED, CONFLICT, PARTIAL or TEMPORAL_KEYING; what the runtime is made of; mixing rules |
| [COVERAGE_MODEL.md](COVERAGE_MODEL.md) + [coverage-model.example.json](coverage-model.example.json) | proposed unit and completeness measures; 5 illustrative rows (example, not an index) |
| [HUMAN_REVIEW_REQUESTS.md](HUMAN_REVIEW_REQUESTS.md) | HW3-B-01 … HW3-B-11 |
| [CODEX_PROPOSALS.md](CODEX_PROPOSALS.md) | CP-B1 … CP-B9, each marked new or extending an earlier item |
| [SELF_CRITIQUE.md](SELF_CRITIQUE.md) | adversarial pass, fixes, limits |
| [counts.mjs](counts.mjs) | read-only recount; writes nothing |

## Counts (counts.mjs)

| Measure | Value |
| --- | --- |
| Star identity records | 30 (17 full depth, 13 brief) + 1 operand class |
| Relation definitions, each with a governing locator | 59 (41 DEFINED, 15 PARTIAL, 3 UNDEFINED by semantic clarity) |
| Placement statements | 61 |
| 14-star runtime brightness = T1 | 168/168 |
| Supporting runtime brightness cells in conflict with ≥ 1 witness | 34, plus 4 marks at impossible branches (Lộc Tồn) |
| Tứ Hóa cells differing by profile | 4 of 40 (庚科, 庚忌, 辛權, 壬科) |
| Profile knobs | 24 (8 SHARED, 11 CONFLICT, 2 PARTIAL, 3 TEMPORAL_KEYING) |
| HW3-B requests | 11 |

## Main findings

1. **The 全書 has a placement chapter for supporting stars, and wave 2 did not apply it.** The chapter is WS2 L36–219, with the Ming 卷三 transcription `w1_juan3_K.txt`. The wave-2 statements that no 全書 rule exists for 天空/地劫, 火鈴, 昌曲, 魁鉞 and 旬空 are superseded. The wave-2 files themselves are not edited.
2. **In the 全書, 天空 is the hour-placed star (亥, counting backward).** That is the runtime/T1 Địa Không position; the iztro doc calls the same verse's star 地空. The runtime Thiên Không (Thái Tuế + 1) is a T1/iztro star with no 全書 placement.
3. **Runtime 14-star brightness = T1 §3 in 168 of 168 cells.** The "Toàn Thư" label fits neither the Chinese 全書 nor V1, and it does not cover the 8 extra rows. All four Hóa rows and the Xương/Khúc rows match no witness.
4. **Tứ Hóa.** Only 4 cells differ between profiles. The runtime equals iztro in all 40. 庚 (Ming only, AI) and 壬 (全書 天府 vs 左輔) remain open under HW-01.
5. **The runtime is a profile composite** (PROFILE_COMPATIBILITY §3). Two placement choices that were documented only against T1 are 全書-attested: Khôi/Việt 庚 = 丑/未, and the Hỏa start for 亥卯未 = 酉.

## Cross-domain dependencies

**Agent A (formations) should take from this track:**

- **四殺.** The 卷五 notes gloss 四殺 = 羊陀火鈴 twice and keep 劫空 outside it (WS3:302; wave-2 collation). The T1 rosters are inconsistent, and formulaV1 SAT has 7 members (PROFILE_COMPATIBILITY knob 24).
- **空.**
  - 全書 天空 = hour star = runtime Địa Không (`tiankong_hour`).
  - Thiên Không (Thái Tuế + 1) is T1/iztro only (`tiankong_year`).
  - 空亡 is a class word mapped per clause: 截路 (正/傍) for 馬遇空亡 (C:76); distinct from 地劫天空 in G:17; the class {天空, 截空, 旬空} in WS3:7.
  - Do not map bare 空 or 空亡 globally.
- **combo_63 天空/地空.** T1 names both Thiên and Địa Không for Tam Không (T1 L1761–1762, L4445–4446). The 全書 has no Tam Không and only the hour 天空, and its VCD + 天空 clause is adverse (G:78). The formulaV1/T1 mismatch was already recorded in wave 2.
- **combo_31 半天折翅.** The Ming notes define it as 劫空 both in 命 (亥 with a 子 hour, 巳 with a 午 hour) (G:40, B:15; HW3-B-08).
- **combo_57 劫空夾命.** The 卷五 example contradicts the same book's placement example. A flank is possible only for 命 at 亥 or 巳.
- **刑.** 刑 = 擎羊 in 紫微居午無刑忌 (WS3:299). 刑囚夾印 has two glosses (天刑 + 廉貞 同臨, or a 羊貞 flank; combo_48); see records `qingyang` and `tianxing`.
- **忌.** 忌 = 化忌 or 陀羅 化氣 depending on the clause; 化忌 is 計都. The 夾敗 rule requires 化忌 in 命 (A:31).
- **祿.**
  - 祿存 vs 化祿 per clause.
  - 祿馬交馳 = same palace in the 全書 (C:86; WS1:419), but the opposite palace in T1 (combo_19).
  - The 祿存 exception to 羊陀夾敗 (A:31–32; combo_58).
- **Pair geometry** for combo_35 and combo_36 (左右同宮 only at 丑 month 10 / 未 month 4; the Ming note is correct and the Qing note garbled), combo_26 (馬 + 空亡), and combo_13/14 (the Hỏa/Linh direction knob).

**Agent C (temporal and Source Review) should take from this track:**

- **Temporal Tứ Hóa.** Only the natal birth-year stem is classical. Decadal and annual 四化 are iztro-only. 流祿/流羊/流陀 is a 祿存 transform, not 四化 (TU_HOA_VARIANT_MATRIX §4).
- **Flowing-year keying.** The 全書 keys 喪門/白虎/吊客/官符, 斗君 and 天德/月德 to the flowing-year 太歲; the runtime places them natally (PROFILE_COMPATIBILITY knobs 17–19).
- **Limit clauses found here:** 項羽 … 大小二限俱逢天空 (G:44); 傷使夾 of the 歲限, where natally the 夾地 is always 遷移 (WS2 L96, WS3:107); 擎羊對守在酉 … 歲迭羊陀庚命凶 (WS3:546); 魁鉞重逢 (E:162).
- **Source Review inputs:** HW3-B-02 (天空), HW3-B-06 (祿權科忌 chart 酉) and HW-01 (庚/壬).

## Open questions

- The Ming placement verses at frames 75 and 78 (HW3-B-01, HW3-B-03).
- Which of 寅/午 is 魁 for 辛 in the 全書.
- The 全書 Hỏa/Linh counting direction, which no witness read states.
- The meaning of 魁鉞同行 and of 卯酉劫空臨.
- The referent of 命坐空亡 (生不逢時).
- A mapping policy for 全書 天空 (HW3-B-09).
