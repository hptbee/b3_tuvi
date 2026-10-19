# Qing 全書 excerpts (Agent E, P1, HWF-09)

Owner decision 2 of this wave allows bounded excerpts from the pinned, sha1-checked Wikisource revisions:

- 7913704 = 卷一 = WS1
- 1963110 = 卷二 = WS2
- 2268626 = 卷三 = WS3

An excerpt may hold the cited passage and at most 2 lines of context on each side. **Only Qing supporting rows with no repo copy** (v2 `MISSING_SOURCE`) are in scope.

**This version** applies the fixes from reviewers R1 and R2:

- context is reduced to 0 lines;
- ranges are never merged;
- the scope is trimmed to rows without a repo copy.

Nothing outside this directory was changed.

A match against a committed excerpt shows only that the cited wikitext can be reproduced from repository files. It is not authenticity, corroboration, interpretation, expert approval, runtime authorization or release permission. Nothing is `SOURCE_VERIFIED`. **No T1, V1 or H1 text is committed.**

## Files

| File | Content |
| --- | --- |
| `excerpts/ws1-7913704.txt`, `excerpts/ws2-1963110.txt` | One range for each distinct cited range. Identical ranges and ranges wholly contained in another are dropped. Ranges are never merged: overlapping ranges would each keep their own header, but none occur. Each range starts with `@@ rev=<id> lines=<a>-<b> sha1=<MediaWiki sha1>` and is followed by lines a..b of the stored wikitext, byte for byte, each ending in LF |
| — (no WS3 file) | No WS3 row is `MISSING_SOURCE`, so no WS3 excerpt is needed. `ws3-2268626.txt` was deleted. The WS3 revision binding stays in the index with `excerptFile: null` |
| [EXCERPT_INDEX.json](EXCERPT_INDEX.json) | One entry for each of the 274 v2 supporting rows, one row per line under `rows`. An excerpted row holds the revision and sha1, the cited lines, the excerpt file and file lines, `citedLinesSha256`, the v2 `quoteSha256`, the classification with its basis, `v2State` and `afterState`. A row that was not excerpted states its reason. The file also holds the revision bindings with per-range sha256, the rules, `sourceReviewRanges`, `flagsOver12Lines` and the `counts` |
| [LICENSE_AND_ATTRIBUTION.md](LICENSE_AND_ATTRIBUTION.md) | Revision URLs, the attribution line and the licence facts observed. It draws no legal conclusion |
| [counts.mjs](counts.mjs) | Read-only recount, described below |

**Source Review range (requested by the Lead, relayed from Agent F).** WS2 L173–179 is committed as an extra range. It is not a supporting-row citation and has no context lines. It covers both candidates:

- **SR-C-01** rests on the unpinned "WS2 limits L6-7", which is WS2 173–175.
- **SR-C-02** rests on "WS2 limits L9-10" (v1 correction SC-06), which is WS2 177–179.

The range is recorded under `sourceReviewRanges` as id `SR-WS2-173-179`. It sits at excerpt file lines 78–84, with `citedLinesSha256` `ed499990689854aa9630541fdbda3ba3cafe314950da346b08c8dc89bf76b17f`. Whether it closes SR-C-01/02 is for Agent F and the Lead to judge.

A second Source Review range was added at the Lead's request: **WS1 L843**, the governing Qing line for **SR-C-08** (combo_41; 定貴局). It is recorded as `SR-WS1-843`, has no context lines, and sits at excerpt file line 48. Its `citedLinesSha256` is `7000b003e5a5d4a9a361ab2c29d6e6e2b3a30086b50d87596a906fb59c7df295`.

## What counts.mjs checks

counts.mjs writes nothing and exits 1 on any disagreement. It checks:

1. **Excerpt files.**
   - Each file is LF-only and ends with a trailing newline.
   - Each header's revision and sha1 match `REVISION_EVIDENCE.json`.
   - Each range's sha256 matches the index.
   - A file is present exactly when ranges are needed for it.
2. **Range set.** The committed ranges are exactly the minimal set: every distinct cited range of the in-scope rows, plus the Source Review range, with contained ranges dropped and no merging.
3. **Cited lines.** For every excerpted row it locates the cited lines in the range that wholly contains them. It then recomputes `citedLinesSha256`, compared against both the index and the v2 `scratch.citedLinesSha256`.
4. **Classifications.** It re-runs each classification:
   - **Quotes:** after v2 normalisation, a substring test, then SCRIPT folding, then the DISPUTED_PAIR rule.
   - **The 廟旺 chart:** the cells are re-derived.
   - **The 禄权科忌图:** each cell is read vertically.
   - **WS1 cell sets:** grade-term presence.
5. **Scope.** No out-of-scope row is excerpted. Every Qing row that was left out carries an `OUT_OF_OWNER_SCOPE` or `SECTION_LEVEL_LOCATOR` reason.
6. **Counts.** It recounts the before and after states and the file sizes.
7. **Modern editions.** No 16-character run of any T1/V1/H1 excerpt in the frozen Wave 3 packet occurs in this directory.

With `B3_SCRATCH=<session scratch root>` set, it also re-hashes `sv2/D/net/rev<id>.wikitext` (sha256 and sha1) and compares every committed line with the revision.

## Results

**Scope (recounted from the v2 rows).**

- **Qing rows.** 176 of the 274 rows are Qing: WS2 87, WQC 9, WS1 39, WS1_TEXT 1 and WS3 40.
- **In scope.** 124 Qing rows are `MISSING_SOURCE`: 93 from WS2 (WQC included) and 31 from WS1.
- **Excerpted.** 121 of the 124 were excerpted. The other 3 are section-level locators: `SEM:$.meta.supersedes#WS2L36–219`, `SEM:$.stars[14].schoolVariation[0]#WS2L5–219` and `SEM:$.stars[29].identityNote#WS2L5–219`.
  - Each cites 184 or 215 lines, which is a whole section rather than a bounded passage.
  - They stay `MISSING_SOURCE`, although 57/184 and 59/215 of their lines are committed for other rows.
  - Owner option: commit the full range, or re-cite the claims to specific lines.
- **Hashes.** All 121 cited-line hashes equal the v2 scratch hashes. All 166 committed lines equal the revision lines.

**Left out by scope (owner option).** 52 Qing rows already have a v2 repo copy:

- 46 `SCRIPT_VARIANT` (WS3 37, WS1 6, WS2 3);
- 1 `MATERIAL_TEXT_DIFFERENCE` (WS1);
- 1 `HUMAN_REVIEW_REQUIRED` (WS3:546, the 迭/叠 `DISPUTED_PAIR`);
- 4 `EXACT`.

They are indexed as `OUT_OF_OWNER_SCOPE` and keep their v2 states. An earlier draft also excerpted the 48 non-EXACT ones, which was beyond the owner's decision. R2 had that removed: it accounted for 136 lines, including all of WS3. Without it:

- the WS3:546 and WS1:385 rows keep `HUMAN_REVIEW_REQUIRED` and `MATERIAL_TEXT_DIFFERENCE`;
- `BRI:$.supportingRows[3].witnesses[3]` keeps v2 `SCRIPT_VARIANT`, so R1's item 2 no longer applies.

The owner may extend the scope to these rows.

**Classification of the 121 rows against the committed excerpt.**

- **116 `EXACT`:**
  - 79 quotations;
  - 30 locator-only rows, whose cited lines are byte-identical (their prose claim is not checked);
  - 7 cell sets.
- **3 `SCRIPT_VARIANT`:** the WQC 廟旺 cell sets for 昌, 曲 and 禄 (`BRI:$.supportingRows[0|1|3].witnesses[2]`). They write the grade 廟 where the chart prints 庙.
- **2 `HUMAN_REVIEW_REQUIRED`:**
  - `BRI:$.supportingRows[1].witnesses[5]` gives 陷宮 for 午/戌. WS1 L367 prints 陷地 and 午戌之地.
  - `BRI:$.supportingRows[5].witnesses[1]` gives 辰戌丑未 無用. WS1 L593 prints 休向墓中藏.
  - The cell values interpret the line. Rule: an excerpted row's afterState is its classification against the excerpt.

**Before and after (all 274 rows).**

| State | Before (v2) | After |
| --- | --- | --- |
| EXACT | 6 | 122 |
| SCRIPT_VARIANT | 46 | 49 |
| MATERIAL_TEXT_DIFFERENCE | 1 | 1 |
| HUMAN_REVIEW_REQUIRED | 1 | 3 |
| MISSING_SOURCE | 220 | 99 |

`MISSING_SOURCE` falls from 220 to 99. The 99 remaining are:

- 96 T1/V1/H1 rows (82 T1, 12 V1, 2 H1), which are hash-only by rule;
- the 3 section-level Qing rows.

All 121 excerpted rows are now reproducible from repository files.

**WQC.** The two WS2 charts are fixed-width text grids inside `<nowiki>`: the 禄权科忌图 at L489–513 and the 十二宮廟旺 chart at L517–565. Both can be excerpted as text lines. A cell, however, is not one contiguous string, so counts.mjs re-derives cells from the committed lines:

- for the 廟旺 chart, by grade column and three-line branch block;
- for the 禄权科忌图, by vertical reading, with columns taken right to left and read top to bottom.

The quotation 忌星得地 (`COV:$.rows[5].supportingPassage[0]`) is the vertical reading of the 卯 cell.

## Size and ranges over 12 lines

Two character counts are given:

- **chars (whole file):** every Unicode character, including the `@@` headers and the LFs;
- **chars (wikitext only, no LF):** only the committed wikitext characters.

| File | Ranges | Lines committed / revision lines | chars (whole file) | chars (wikitext only, no LF) | Bytes |
| --- | --- | --- | --- | --- | --- |
| ws1-7913704.txt | 17 | 33 / 874 | 3,055 | 1,749 | 6,465 |
| ws2-1963110.txt | 27 | 133 / 1,661 | 8,112 | 5,986 | 11,364 |
| ws3-2268626.txt | — | 0 / 671 (file removed) | 0 | 0 | 0 |

That totals 11,167 characters for the whole files and 7,735 for the wikitext alone.

Four ranges exceed 12 lines. Each is a single cited range that its rows cite as one unit, so it cannot be split. They are listed under `flagsOver12Lines`:

- **WS1 421–437 (17 lines).** Cited only by `TUH:$.calculationVsMeaning.meaning#WS1:421–437`, a locator-only row. Its prose claim is not checked here; only the lines are reproduced.
- **WS2 139–155 (17 lines).** Cited only by `README.md:L100#WS2L139–155`, a locator-only Markdown row. Its prose claim is not checked here.
- **WS2 489–513 (25 lines).** The 禄权科忌图 grid. Four cell sets and one grid-cell quotation need every grid line.
- **WS2 517–565 (49 lines).** The 十二宮廟旺 chart. Five cell sets need every grid line.

## Evidence receipt

**Commands.** No git commands and no network requests were used.

- **Hash check of the scratch revisions** (`sha256sum` plus a node sha1 check) before use:
  - `sv2/D/net/rev7913704.wikitext`: sha256 `9beb8038a8b82154d15d81c8ff822423d4f0c7c006f536a86552adeaa594818a`, sha1 `b13e1db340af484c5d740ddd6f47d9dc0cdae206`.
  - `rev1963110.wikitext`: sha256 `1e255c6ae99e6f89ae124ab342554ef1347fc8e68fb8908cba7290d1a38cbb72`, sha1 `0e567caa9f0f1235b9b06a172d9b8b23a8b5b400`.
  - `rev2268626.wikitext`: sha256 `ed327a68253a89a6e8b2962932a16f75546826ffcdd2e9e4ac419ad0f389b03b`, sha1 `c66d7a54e31beb557e106c27f4a3d5d93cd7371f`.
  - All match REVISION_EVIDENCE.json.
- **Build.** `node <scratch>/sv3/E/build.mjs` is a scratch builder and is not committed. It imports the range, scope and classification functions from counts.mjs and writes only into this directory.
- **Recount.** `node docs/knowledge/research/source-reproducibility-v3/qing-excerpts/counts.mjs` gives OK, exit 0.
- **Recount against scratch.** `B3_SCRATCH=<session scratch> node …/counts.mjs` gives OK, exit 0, with 166 scratch lines compared.
- **Negative test.** Altering one character of a committed line makes counts.mjs exit 1 ("committed range contents differ"). After the file is restored, it reports OK.

**Inputs**

| Input | sha256 |
| --- | --- |
| `source-reproducibility-v2/supporting-scratch/SUPPORTING_SCRATCH_ROWS.json` | `311db7ab354eb070aa2066ddcdb55fecd33cd942d883dc1f09663e0f333e3478` |
| `source-reproducibility-v2/wikisource-revisions/REVISION_EVIDENCE.json` | `82475f7d7e0a2cf6c40dad3122e90a6da9adb502fafc99e76204305ffb113f26` |

**Outputs**

| Output | sha256 |
| --- | --- |
| `excerpts/ws1-7913704.txt` | `82af8a3840e2b0dab93b8faff58ac9ce40afe64691bfdcf6887ca624dd1fe7f3` |
| `excerpts/ws2-1963110.txt` | `e280c5e4089e833561182123adb2e20ed7dfb1c70f7069d5db40f58b47d87875` |
| `EXCERPT_INDEX.json` | `f9a2f776180bd9abf2b9acd6e15af31fcf12c22ef33c370151aad72c65a16443` |
| `counts.mjs` | `4da933eb95b5f82207db7ce84d5f59f196e6b2552e57167558b029ef23f544ae` |
| `LICENSE_AND_ATTRIBUTION.md` | `6456a01482f38b4d846476cd5da90b22899bd55c3981e8542358679bccfe0aff` |
