# Qing 全書 excerpts (Agent E, P1, HWF-09)

Owner decision 2 of this wave allows bounded excerpts from the pinned, sha1-checked Wikisource revisions:

- 7913704 = 卷一 = WS1
- 1963110 = 卷二 = WS2
- 2268626 = 卷三 = WS3

Each excerpt is the cited passage plus at most 2 lines of context on each side. Nothing else in the repository was changed.

A match against a committed excerpt shows only that the cited wikitext can be reproduced from repository files. It is not authenticity, corroboration, interpretation, expert approval, runtime authorization or release permission. Nothing is `SOURCE_VERIFIED`. **No T1, V1 or H1 text is committed.**

## Files

| File | Content |
| --- | --- |
| `excerpts/ws1-7913704.txt`, `excerpts/ws2-1963110.txt`, `excerpts/ws3-2268626.txt` | The needed line ranges, merged only where they overlap. Each range is preceded by `@@ rev=<id> lines=<a>-<b> sha1=<MediaWiki sha1>`, followed by lines a..b of the stored wikitext byte for byte, each ending in LF |
| [EXCERPT_INDEX.json](EXCERPT_INDEX.json) | One entry for each of the 274 v2 supporting rows (one row per line under `rows`). An excerpted row holds: the revision (oldid and sha1), the cited lines, the excerpt file and the file lines, `citedLinesSha256`, the v2 `quoteSha256`, the classification against the excerpt with its basis, `v2State` and `afterState`. Also included: revision bindings with per-range sha256, the rules, `sourceReviewRanges`, `flagsOver12Lines` and the `counts` |
| [LICENSE_AND_ATTRIBUTION.md](LICENSE_AND_ATTRIBUTION.md) | The URL for each revision, the attribution line, and the licence facts observed. No legal conclusion is drawn |
| [counts.mjs](counts.mjs) | A read-only recount, described below |

**Source Review range (Lead request).** At the request of the Lead, relayed from Agent F, WS2 L173–179 is committed as an extra range with 2 lines of context. It is not a supporting-row citation. SR-C-01 and SR-C-02 rest on the unpinned excerpt "WS2 limits L9-10" (v1 correction SC-06), and this range gives them a pinned replacement. It is recorded under `sourceReviewRanges` in EXCERPT_INDEX.json:

- id `SR-WS2-173-179`;
- excerpt file lines 128–134;
- `citedLinesSha256` `ed499990689854aa9630541fdbda3ba3cafe314950da346b08c8dc89bf76b17f`.

counts.mjs checks this range, its file-line mapping and its hash. Whether it actually closes SR-C-01/02 is for Agent F and the Lead to judge.

## What counts.mjs checks

`counts.mjs` writes nothing. It exits 1 on any disagreement. It checks the following:

1. It parses the headers of each excerpt file, then checks the revision and sha1 of each range against the v2 `REVISION_EVIDENCE.json`.
2. It checks that the file is LF-only and ends with a trailing newline.
3. It checks that no two ranges overlap.
4. It checks each range's sha256 against the index.
5. It checks that the committed ranges are exactly the union of the cited ranges, plus the Source Review range, padded by 2 lines.
6. It re-reads every cited line of every indexed row from the excerpt files, recomputes `citedLinesSha256`, and checks it against both the index and the v2 `scratch.citedLinesSha256`.
7. It re-runs each classification from the v2 quote or cell set:
   - **Quotes:** a substring test after the v2 normalisation, then SCRIPT folding, then the DISPUTED_PAIR rule.
   - **The 十二宮廟旺 chart:** cells are re-derived from it.
   - **The 禄权科忌图 grid:** cells are read vertically.
   - **WS1 and WS3 cell sets:** a grade-term test.
8. It recounts the before and after states.
9. It checks that no 16-character run of any T1/V1/H1 excerpt in the frozen Wave 3 packet occurs in this directory.

With `B3_SCRATCH=<session scratch root>`, it also re-hashes `sv2/D/net/rev<id>.wikitext` (sha256 and sha1) and compares every committed line with the corresponding line of the revision.

## Results

**Scope (recounted from the v2 rows).**

- Of the 274 rows, 176 are Qing. By witness: WS2 87, WQC 9 (both scratch WS2), WS1 39, WS1_TEXT 1, WS3 40.
- 124 Qing rows were `MISSING_SOURCE`: 93 for WS2 including WQC, and 31 for WS1. In addition, 46 rows were `SCRIPT_VARIANT`, 1 was `MATERIAL_TEXT_DIFFERENCE` and 1 was `HUMAN_REVIEW_REQUIRED`.
- 4 Qing rows were already `EXACT` and were not excerpted.
- The scope is therefore 172 rows. 169 were excerpted. The other 3 are section-level locators (see below).
- All 169 cited-line hashes equal the v2 scratch hashes. All 430 committed lines equal the revision lines in the scratch.

**Classification of the 169 rows against the committed excerpt.**

- **161 `EXACT`:**
  - 109 quotations;
  - 42 locator-only rows, whose cited lines are byte-identical (their prose claim is not checked);
  - 10 cell sets.
- **5 `SCRIPT_VARIANT`:** cell sets that write 廟 where the source prints 庙.
  - Three are WQC 廟旺 rows: 昌, 曲 and 禄 (`BRI:$.supportingRows[0|1|3].witnesses[2]`).
  - Two are WS3 rows (`[0|1].witnesses[3]`).
- **3 `HUMAN_REVIEW_REQUIRED`:** the cell values are not printed on the cited lines.
  - `BRI:$.supportingRows[1].witnesses[5]` gives 陷宮 for 午/戌. WS1 L367 prints 陷地 and only names 午戌之地.
  - `BRI:$.supportingRows[3].witnesses[3]` gives 12 branches. WS3 L589 prints 十二宫中皆入庙. Its afterState stays at the v2 `SCRIPT_VARIANT`.
  - `BRI:$.supportingRows[5].witnesses[1]` gives 辰戌丑未 無用. WS1 L593 prints 休向墓中藏.
  - In v2, the first two were `TERMS_FOUND`. This recount applies a stricter literal test.

**Before and after (all 274 rows).**

| State | Before (v2) | After |
| --- | --- | --- |
| EXACT | 6 | 167 |
| SCRIPT_VARIANT | 46 | 6 |
| MATERIAL_TEXT_DIFFERENCE | 1 | 0 |
| HUMAN_REVIEW_REQUIRED | 1 | 2 |
| MISSING_SOURCE | 220 | 99 |

- **173 of the 176 Qing rows are now reproducible from repository files.** Of these, 165 are `EXACT`, 6 are `SCRIPT_VARIANT` and 2 are `HUMAN_REVIEW_REQUIRED`.
- The 99 rows still `MISSING_SOURCE` are of two kinds:
  - 96 T1/V1/H1 rows (82 T1, 12 V1, 2 H1). These are hash-only by rule.
  - 3 Qing rows that stay `MISSING_SOURCE` with a stated reason.
- **The 3 Qing rows** are `SEM:$.meta.supersedes#WS2L36–219`, `SEM:$.stars[14].schoolVariation[0]#WS2L5–219` and `SEM:$.stars[29].identityNote#WS2L5–219`.
  - Each is a `SECTION_LEVEL_LOCATOR`: a prose claim citing 184 or 215 lines, which is a section rather than a bounded passage.
  - 125 of the 184 lines, and 130 of the 215 lines, are committed anyway, because other rows or the Source Review range cite them.
  - Owner option: commit the full range (about 3.4K characters) or re-cite the claims to specific lines.

**Notable changes.**

- `SEM:$.stars[8].relations[1].sources[0]` (WS3:546) moves from `HUMAN_REVIEW_REQUIRED` to `EXACT`. The WS3 wikitext itself prints 迭, as the quote does. The 迭/叠 `DISPUTED_PAIR` between WS3 and IZ3 is unchanged as a reading question.
- `SEM:$.stars[1].majorInteractions[0]#WS1:385` moves from `MATERIAL_TEXT_DIFFERENCE` to `EXACT`. Its cited line is now committed exactly.

**WQC.** The two WS2 charts are fixed-width text grids inside `<nowiki>`: the 禄权科忌图 at L489–513 and the 十二宮廟旺 chart at L517–565. Both can be excerpted as text lines. However, a cell is not one contiguous string, so counts.mjs re-derives each cell from the committed lines:

- the 廟旺 chart by grade column and three-line branch block;
- the 禄权科忌图 by reading each cell vertically, columns right to left and top to bottom.

The quotation 忌星得地 (`COV:$.rows[5].supportingPassage[0]`) is the vertical reading of the 卯 cell.

## Size and ranges over 12 lines

| File | Ranges | Lines committed / revision lines | Characters | Bytes |
| --- | --- | --- | --- | --- |
| ws1-7913704.txt | 15 | 113 / 874 | 5,460 | 13,574 |
| ws2-1963110.txt | 13 | 211 / 1,661 | 7,960 | 12,242 |
| ws3-2268626.txt | 19 | 106 / 671 | 3,930 | 8,276 |

The total is 17,350 characters.

Five ranges are flagged for exceeding 12 lines. The full reasons are in `flagsOver12Lines`.

- **WS1 417–450 (34 lines).** The cited range WS1:421–437 (17 lines) is needed in full. Six cited ranges overlap there: 419, 421–437, 423, 440, 444 and 448.
- **WS2 68–92 (25 lines).** Ten single-line or short cited ranges, L70 to L90 (the 祿存/羊陀/火鈴/四化/空劫 verses), are spaced 2 lines apart, so their context windows overlap.
- **WS2 137–157 (21 lines).** The cited range L139–155 (17 lines) is needed in full, together with L141, 147, 153 and 155.
- **WS2 162–181 (20 lines).** The cited ranges L164–171, 166, 168–171 and 170 overlap with the Source Review range L173–179.
- **WS2 487–567 (81 lines).** This covers the two charts: L489–513 and L517–565 (49 lines). The cell sets need every grid line, and the two context windows meet at L515.

## Evidence receipt

**Commands.** No git commands and no network requests were used.

- **Hash check.** `sha256sum` and a node sha1 check of the scratch revisions, run before use:
  - `sv2/D/net/rev7913704.wikitext`: sha256 `9beb8038a8b82154d15d81c8ff822423d4f0c7c006f536a86552adeaa594818a`, sha1 `b13e1db340af484c5d740ddd6f47d9dc0cdae206`.
  - `sv2/D/net/rev1963110.wikitext`: sha256 `1e255c6ae99e6f89ae124ab342554ef1347fc8e68fb8908cba7290d1a38cbb72`, sha1 `0e567caa9f0f1235b9b06a172d9b8b23a8b5b400`.
  - `sv2/D/net/rev2268626.wikitext`: sha256 `ed327a68253a89a6e8b2962932a16f75546826ffcdd2e9e4ac419ad0f389b03b`, sha1 `c66d7a54e31beb557e106c27f4a3d5d93cd7371f`.
  - All match REVISION_EVIDENCE.json. The w2src/dl copies are byte-identical.
- **Build.** `node <scratch>/sv3/E/build.mjs` (a scratch builder, not committed). It imports the classification functions from counts.mjs and writes only into this directory.
- **Recount.** `node docs/knowledge/research/source-reproducibility-v3/qing-excerpts/counts.mjs` gives OK and exit 0.
- **Recount with scratch.** `B3_SCRATCH=<session scratch> node …/counts.mjs` gives OK and exit 0. 430 scratch lines were compared.
- **Negative test.** One character was prepended to an excerpt context line, and counts.mjs exited 1 with "committed range contents differ". The file was then restored, and the recount gave OK.

**Inputs.**

| Input | sha256 |
| --- | --- |
| `source-reproducibility-v2/supporting-scratch/SUPPORTING_SCRATCH_ROWS.json` | `311db7ab354eb070aa2066ddcdb55fecd33cd942d883dc1f09663e0f333e3478` |
| `source-reproducibility-v2/wikisource-revisions/REVISION_EVIDENCE.json` | `82475f7d7e0a2cf6c40dad3122e90a6da9adb502fafc99e76204305ffb113f26` |

**Outputs.**

| Output | sha256 |
| --- | --- |
| `excerpts/ws1-7913704.txt` | `62ff11200fa1a5918f48ce6471afd4f6e5aa6bc2092cd2c00a80352ea09a483c` |
| `excerpts/ws2-1963110.txt` | `ad5a830da0e86e75769a90dd319244f05b7ae30aad849bdfe2588572dbed33a4` |
| `excerpts/ws3-2268626.txt` | `ad51856ef769ff199e38605c701ab28ffbfb29d06a5464d663bf69e11ede33f2` |
| `EXCERPT_INDEX.json` | `a85c081a53fb661f1702ff9c96845a255b0eae77b23c90449df05dba9ee5d299` |
| `counts.mjs` | `d593606dd807c49d95975a79316db1877b0112baf5ebd829f60262abf4c44e8b` |
| `LICENSE_AND_ATTRIBUTION.md` | `2f11f7c1a140284f59a6d1db4c411e12006c35f185520c8f64e0214c799d609e` |
