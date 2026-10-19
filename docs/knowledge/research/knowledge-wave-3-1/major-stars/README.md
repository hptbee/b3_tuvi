# Wave 3.1 - Agent A: major-star semantic depth

**Checkpoint: CP4 (audit fix round), complete.** This packet follows `../integration/BASELINE_AND_CONTRACT.md`. It changes no canonical record and no runtime file, and it ran no git command. The canonical `comparedCellsIncludingDisputed` stays 41; this packet counts `packetComparedCells` separately.

| File | Content |
| --- | --- |
| [MAJOR_STAR_COMPARISON_MATRIX.md](MAJOR_STAR_COMPARISON_MATRIX.md) / [.json](MAJOR_STAR_COMPARISON_MATRIX.json) | 28 cells: governing W2 passage, comparison witnesses with exact quotes and layers, DIRECT_SOURCE_STATEMENT vs AI_INTERPRETATION, conditions, exceptions, profiles, conflicts, legacy comparison, the six status labels, unknowns |
| [CONDITIONAL_INTERPRETATION_SPECS.md](CONDITIONAL_INTERPRETATION_SPECS.md) / [.json](CONDITIONAL_INTERPRETATION_SPECS.json) | 26 profile-scoped PROPOSALS, with held clauses, knobs and exclusions; no runtime authorization |
| [counts.mjs](counts.mjs) | read-only counts: `node docs/knowledge/research/knowledge-wave-3-1/major-stars/counts.mjs` |
| [HUMAN_REVIEW_REQUESTS.md](HUMAN_REVIEW_REQUESTS.md) | HW31-A-01 … HW31-A-11, each with exact frames or pages |
| [CODEX_PROPOSALS.md](CODEX_PROPOSALS.md) | CX31-A-01 … 06 |
| [SELF_CRITIQUE.md](SELF_CRITIQUE.md) | the checks run, the CP2 response to each critique finding, the weak points, and the structural derivation |

## Source availability

111 of the 252 quote rows (all unique) cite files that exist only in the session scratch area, not in the repo. Wave 3 handled the same situation the same way (`knowledge-wave-3/supporting/README.md:17`). These files are:

- WS1, the Wikisource Qing 卷一 (`w2src/ws1/紫微斗數全書_卷一.txt`);
- WS3, the Wikisource Qing 卷三 (`w2src/ws1/紫微斗數全書_卷三.txt`);
- T1, the Tân Biên 1956 pypdf text layer (`vn/tb/tb_pypdf.txt`).

Those rows cannot be reproduced from the repo alone. The other quote rows can: W2, IZ3, the wave-2 W1 transcriptions and `backend/src/data/meanings/legacy-stars.v1.json` are all in the repo.

## Counts (from counts.mjs)

- Cells investigated: **28** of the 126 under-compared cells.
- `packetComparedCells` by result: **AGREE 4**, **CONDITIONAL 16**, **CONFLICT 8**, **GENERIC_ONLY 0**, **NO_SOURCE 0**. None of the 4 AGREE cells has independent corroboration.
- Status labels, cells: RESEARCH_COMPLETE 28, SOURCE_VERIFIED 0, HUMAN_REVIEW_REQUIRED 19, ENGINEERING_READY 0, RUNTIME_CHANGE_AUTHORIZED 0, PUBLIC_RELEASE_ALLOWED 0.
- Status labels, specs: 26 specs, of which 19 are HUMAN_REVIEW_REQUIRED and none is ENGINEERING_READY. CIS-A-25 was withdrawn in CP4 because its 加 (同宮 vs 會) knob is still open.
- Brightness-dependent cells: 19.
- Evidence rows: 196 (76 exact Qing-family quotes, 48 AI-only W1 rows, 14 T1 quoted verses, 58 T1-authored rows). Counting the 28 governing and 28 legacy quotes, there are 252 quote rows and 240 unique quotes (path + line + text).

## Selection

The 28 cells are:

- 10 Mệnh cells: every one has a formation link and most have a brightness hard conflict.
- 6 Quan Lộc cells, 4 Tài Bạch, 2 Phúc Đức, 2 Thiên Di, 2 Phu Thê and 1 Tật Ách.
- 1 Nô Bộc cell, planned as a GENERIC_ONLY control and reclassified CONDITIONAL in CP2 (WS1:311).

Every cell has a W2 governing passage that had no comparison before. Mệnh and the 卷五 tail have Ming (AI) coverage; Ming 卷四 palace frames are untranscribed.

## Top findings

1. **The referent of 陷 is unresolved inside the 全書 (revised in CP2).** For 七殺 (WS3:511 无陷) and 武曲 (WS3:437 无失陷), the grade rows give no 陷. But W2 has its own 落閑 list (W2:58 七殺 辰亥; W2:60 武曲 申), and other passages use 陷 for 七殺 (W2:349, WS1:342, WS3:515 note, IZ3:99). So the W2 陷地 verses are **held**, not inert. T1 (= runtime) grades target different branches (七殺 卯酉辰戌; 武曲 巳亥). 辰 is contradictory inside W2 itself (W2:58 閑宮, W2:349 陷地, W2:352 入廟).
2. **The 全書 layers differ in the modifiers required for a fatal 遷移 reading of 廉殺.** The W2 palace layer needs 羊陀 + 三方兇殺 (W2:693); otherwise it reads 廉殺 as 在外生財 / 廣招財 (W2:700, 693). The 同位垣 verse needs only 廉 破 殺 會 遷移 (IZ3:419; E:66 AI), and the 七殺 Q&A needs 囚耗 會 (WS1:342). 殺破狼 always form one 三合, so if 會 includes 三方, the verse condition is met even without 羊陀. T1 is adverse without a modifier.
3. **天同戌 + 丁.** Ming 卷五 (AI) and T1 read 化忌. The Qing family has both readings: 為反背 in 卷三 (WS3:360, IZ3:305) and 天同在戌化忌，丁生人遇吉 in the W2 化忌 prose (W2:546). A 丁 year stem makes 天同 化權, so 化忌 has no 丁 year-stem referent. It could still come from 庚 or from decadal or annual stems.
4. **Text conflicts with T1 in 官祿/財帛.** Examples: 七殺 不宜文人 vs văn võ; 紫微貪狼 權貴 vs bình thường. 武貪 貪汙之官 vs commerce wealth was downgraded to a divergence on different axes.
5. **Agreement without independence.** In 武曲 Tài Bạch and in 廉貞/貪狼 Phu Thê, the T1 co-host lists match W2 item by item. This looks derived from a 全書 palace text, so all 4 AGREE cells are marked independentCorroboration = false.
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

  The 陷 referent and profile-mixing question (HW31-A-10: grade row, the W2 落閑 list or T1) needs B's position.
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
