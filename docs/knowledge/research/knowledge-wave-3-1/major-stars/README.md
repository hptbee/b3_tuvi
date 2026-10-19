# Wave 3.1 - Agent A: major-star semantic depth

**Checkpoint: CP-A-final, complete.** This packet follows `../integration/BASELINE_AND_CONTRACT.md`. It changes no canonical record and no runtime file, and it ran no git command. The canonical `comparedCellsIncludingDisputed` stays 41; this packet counts `packetComparedCells` separately.

| File | Content |
| --- | --- |
| [MAJOR_STAR_COMPARISON_MATRIX.md](MAJOR_STAR_COMPARISON_MATRIX.md) / [.json](MAJOR_STAR_COMPARISON_MATRIX.json) | 28 cells: governing W2 passage, comparison witnesses with exact quotes and layers, DIRECT_SOURCE_STATEMENT vs AI_INTERPRETATION, conditions, exceptions, profiles, conflicts, legacy comparison, the six status labels, unknowns |
| [CONDITIONAL_INTERPRETATION_SPECS.md](CONDITIONAL_INTERPRETATION_SPECS.md) / [.json](CONDITIONAL_INTERPRETATION_SPECS.json) | 26 profile-scoped PROPOSALS, with inert and held clauses, knobs and exclusions; no runtime authorization |
| [counts.mjs](counts.mjs) | read-only counts: `node docs/knowledge/research/knowledge-wave-3-1/major-stars/counts.mjs` |
| [HUMAN_REVIEW_REQUESTS.md](HUMAN_REVIEW_REQUESTS.md) | HW31-A-01 … HW31-A-11, each with exact frames or pages |
| [CODEX_PROPOSALS.md](CODEX_PROPOSALS.md) | CX31-A-01 … 06 |
| [SELF_CRITIQUE.md](SELF_CRITIQUE.md) | the checks run, the fixes made, the weak points, and the structural derivation |

## Counts (from counts.mjs)

- Cells investigated: **28** of the 126 under-compared cells.
- `packetComparedCells` by result: **AGREE 4**, **CONDITIONAL 13**, **CONFLICT 10**, **GENERIC_ONLY 1**, **NO_SOURCE 0**.
- Status labels, cells: RESEARCH_COMPLETE 28, SOURCE_VERIFIED 0, HUMAN_REVIEW_REQUIRED 18, ENGINEERING_READY 6, RUNTIME_CHANGE_AUTHORIZED 0, PUBLIC_RELEASE_ALLOWED 0.
- Status labels, specs: 26 specs, of which 18 are HUMAN_REVIEW_REQUIRED and 6 are ENGINEERING_READY.
- Brightness-dependent cells: 18.
- Evidence rows: 66 exact Qing-family quotes, 48 AI-only W1 rows, 13 T1 quoted verses, 57 T1-authored rows.

## Selection

The 28 cells are:

- 10 Mệnh cells: every one has a formation link and most have a brightness hard conflict.
- 6 Quan Lộc cells, 4 Tài Bạch, 2 Phúc Đức, 2 Thiên Di, 2 Phu Thê and 1 Tật Ách.
- 1 Nô Bộc control cell, which is GENERIC_ONLY.

Every cell has a W2 governing passage that had no comparison before. Mệnh and the 卷五 tail have Ming (AI) coverage; Ming 卷四 palace frames are untranscribed.

## Top findings

1. **陷 clauses with no 全書 referent.** 七殺 (WS3:511 无陷) and 武曲 (WS3:437 无失陷) have 陷地 verses in W2 that can fire only under T1 (= runtime) grades: 七殺 卯酉辰戌 and 武曲 巳亥. At 七殺 辰戌 the outcome flips (W2:352 財官格 vs T1 hãm).
2. **A layer conflict inside the 全書 on 廉殺 in 遷移.** W2:700 and 693 read it as favourable. The 卷五 verse (E:66 AI; IZ3:419) and the 七殺 Q&A (WS1:342) say death on the road, and T1 agrees with them. Because 殺破狼 always form one 三合, the adverse condition is always met if 會 includes 三方.
3. **天同戌 + 丁.** Ming 卷五 (AI) and T1 read 化忌, while the Qing copies read 為反背. A 丁 year makes 天同 化權, so the 化忌 reading has no natal referent.
4. **Text conflicts with T1 in 官祿/財帛.** Examples: 七殺 不宜文人 vs văn võ; 紫微貪狼 權貴 vs bình thường; 武貪 貪汙之官 vs commerce wealth.
5. **The strongest agreement.** In 武曲 Tài Bạch and in 廉貞/貪狼 Phu Thê, the T1-authored co-host lists match W2 item by item.
6. **Edition variants (AI).** 破軍 陷 寅申 vs 卯酉; 天相廉貞擎羊 夾 vs 来; the note 文曲 vs 文昌; a Ming 卷五 palace tail that is absent from the Qing copies read.
7. **Legacy texts.** 12 of the 28 cells only have `default` (basic meaning). The others flatten conditions (5), give generic support (7), are partly supported (2), are unsupported (1: Thái Dương Tài Bạch) or mix profiles (1: Thiên Đồng Phúc Đức).

## Cross-domain dependencies

**Agent B (source conflicts):**

- **Brightness.** B owns these grade disputes, which this packet only uses:
  - 太陰 寅 (HW31-A-11);
  - 太陽 申;
  - 七殺 卯辰酉戌;
  - 破軍 寅申 (HW31-A-01);
  - 貪狼 子卯午;
  - 巨門 辰戌 and 巳;
  - 天同 酉 (HW31-A-02).

  The profile-mixing question (HW31-A-10) needs B's position.
- **天空 / 空亡.** Many W2 modifiers read 「羊陀火鈴空劫」. 空 there is the 全書 hour star (= runtime Địa Không), and CIS-A-17's 空亡 identity is per clause (wave-3 knobs 9-12). B decides both.
- **Tứ Hóa.** CIS-A-09 depends on the 丁 row (wave-3 TU_HOA_VARIANT_MATRIX.md:52-55). If B changes any stem row, the 化忌 / 化權 reasoning must be rechecked.
- **Conflicts register.** The 遷移 layer conflict (HW31-A-09) and the 官祿 operand question (HW31-A-08) are candidates for B's register.

**Agent C (source review and the legacy meaning audit):**

- The legacy texts now live in `backend/src/data/meanings/legacy-stars.v1.json`, not in `migrate.js`. The matrix cites the JSON lines.
- The per-cell `legacyComparison` results are input for C. Whether the API serves `default` for a palace is C's question (CX31-A-05).
- No HW31-A item is a Source Review candidate.

## Open issues

- 11 human-review items. The paleographic ones are W1 frames in 冊2 47 R, 48 R, 49 R/L, 57 R/L, 63 L and 64 R, and T1 pp.66, 70 and 159.
- Coverage is 28 of 126 cells.
- The canonical index is untouched.
