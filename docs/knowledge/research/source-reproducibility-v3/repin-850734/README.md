# Re-pin of the 全覽 oldid 850734 citations (Agent A, P0)

This is a controlled locator correction addendum. Revision 全覽 850734 is a transclusion list (`{{../卷一}} {{../卷二}} {{../卷三}}`, v2 `TRANSCLUSION_850734.json`), so it pins no text. For each citation of that revision, this packet records which content revision and line actually hold the cited text. **No frozen file was edited. `REPIN_MAP.json` is the correction.**

A text match is a locator correction. It is not authenticity, corroboration, interpretation, expert approval, runtime authorization or release permission. Nothing is `SOURCE_VERIFIED`.

## Results

**Scope.** The scan covered every file under the repo root (LF-normalized UTF-8) for `850734`. It excluded `.git`, `node_modules`, the v2 and v3 packets, and local state that is not repo content: `.b3/` and `.claude/worktrees/` (gitignored), and `.serena/` (untracked).

**Counts.** There are **137 occurrences in 61 files**; 27 of them are the literal `全覽?oldid=850734` URL.

- v2 reported 136 occurrences in 60 files, scanning only `docs/`, `backend/test` and `backend/src`.
- The extra occurrence is `scripts/research/frozen-research-manifest.json:304`. It is a manifest key naming the v2 `TRANSCLUSION_850734.json` file, not a citation.
- The other 136 occurrences agree with v2.

| Class | All | B3_S9 canonical records | Prose (.md) |
| --- | --- | --- | --- |
| `REPIN_EXACT` | 78 | 5 | 6 |
| `REPIN_SCRIPT_VARIANT` | 24 | 3 | 4 |
| `REPIN_AMBIGUOUS` | 1 | 0 | 0 |
| `NO_TEXT_TO_REPIN` | 34 | 4 | 14 |
| `NOT_FOUND` | 0 | 0 | 0 |
| **Total** | **137** | **12** | **24** |

The remaining 101 occurrences break down by kind as follows:

| Kind | Occurrences |
| --- | --- |
| Sprint 9C prompts | 48 |
| Sprint 9C reviews | 20 |
| Sprint 9C decisions | 10 |
| Other structured research JSON | 22 |
| Test | 1 |

`humanReviewRequired` is set on 37 entries.

**B3_S9.** `B3_S9_ADJUDICATION_EVIDENCE_21.json` has 12 occurrences, not 11: 11 in `records[]` and 1 in `supplementalWarnings[0]` (Thủy Trừng Quế Ngạc). Its prose mirror, `docs/archive/prompts/B3_S9_ADJUDICATION_EVIDENCE_21.md`, has 13.

**New locator.** Every re-pinnable span resolves to **卷一 oldid 7913704**. No cited span lands in 卷二 1963110. 卷三 2268626 appears only as a secondary match after script folding, never as the primary locator.

**Main findings**

- **Simplified-script part of 卷一.** Several spans quoted in traditional script only match the simplified-script part of 卷一:
  - 論石中隱玉格 命在子午逢巨門是也 matches L661 (論/论, 隱/隐, 門/门);
  - 得三方科祿照 matches L663 (祿/禄);
  - 論文星朝命格 matches L657 (論/论);
  - 巨日同宮官封三代 matches L557 (宮/宫).

  This is the same render-conversion effect v2 found for 兇/凶.
- **de-ngo-hung-do (兇/凶, 卷一 L45).** It is `REPIN_SCRIPT_VARIANT` in all 17 occurrences that carry its span: 15 in Sprint 9C decisions, reviews and prompts, plus FED:7341 and url-verification:406.
- **url-verification:406.** The note says the transcription "uses 帝遇兇徒, not 帝遇凶徒". That holds for the zh-hant render, which shows 帝遇兇徒, but not for the stored wikitext at 卷一 7913704 L45, which reads 帝遇凶徒. `REPIN_MAP.json` records this distinction.
- **Spans that also match 卷三 after folding.** Four spans have one literal match but also match a 卷三 line after script and punctuation folding:
  - 七殺廉貞同位，路上埋屍 (卷三 L515);
  - 馬遇空亡，終身奔走 (卷三 L603);
  - 太陽居午 (卷三 L380);
  - 太陰居子 (卷三 L386).

  These stay `REPIN_EXACT` at 卷一 but are flagged for human review.
- **The one AMBIGUOUS entry.** `sprint-9c-search-exhaustion.json:19` claims the whole book contains 文曲, which has 64 line hits.
- **Cự Nhật Đồng Cung.** Attributing 巨日同宮官封三代 to Wikisource is an inference from `additionalUrl` alone.
- **NO_TEXT_TO_REPIN entries.** These are:
  - bare page references;
  - the v1 meta-references to SC-07;
  - the three non-Wikisource prompt headers: anh-tinh-nhap-mieu, ban-khong-chiet-xi and nhat-nguyet-tang-huy;
  - the test assertion;
  - the manifest key.

  For these, the guidance is to cite 卷一 7913704, 卷二 1963110 or 卷三 2268626 directly.

## Method

The full rules are in `REPIN_MAP.json` → `method`.

- **Literal match.** A span that is a substring of exactly one wikitext line is `REPIN_EXACT`. A span found on several lines is `REPIN_AMBIGUOUS`.
- **Folded match.** This is used only when there is no literal match. Both sides are folded with the declared script-pair table, and ，。、；：！？ and whitespace are stripped. One hit gives `REPIN_SCRIPT_VARIANT`, with the pairs listed; several hits give `REPIN_AMBIGUOUS`.
- **Entry class.** An entry takes its worst span class.

Span sources, recorded in each entry's `spanSource`:

- prompts: the `SPAN:` block of that prompt;
- reviews: the `quotation` field;
- decisions: the sourceDigest-bound span, where sha256(span) = `sourceDigest` (asserted);
- B3_S9 and prose: the Wikisource-attributed quotes in the same record or block;
- FED:7341 and FED:9604: inherited from the linked decision, with `humanReviewRequired` set.

Each entry records:

- `occurrenceId` (`R850734-NNN`, ordered by file, line and column) and `stableKey` (`file:line:col`);
- `jsonPath` for JSON files;
- the old locator and the new locator (revision, 卷, line);
- for every span, `textSha256`, `matchedSha256`, and the revision's MediaWiki sha1 and wikitext sha256.

## Evidence receipt

**Commands**

- `python -I scan.py` and `python -I build.py`, run in `<scratch>/sv3/A/`. They scanned the repo, checked each revision's sha1 and sha256 against v2 `REVISION_EVIDENCE.json`, located the spans and wrote `REPIN_MAP.json`.
- `node counts.mjs` printed `errors: []`.
- `B3_SCRATCH=<scratch> node counts.mjs` checked 110 spans and printed `errors: []`. This run covers the EXACT and SCRIPT_VARIANT spans and verifies each wikitext's sha256 and sha1.
- Negative control: a copy of the map with L44 changed to L43 failed with 19 errors and exit 1.
- No network requests were made and no git commands were run.

**Inputs (sha256, LF)**

| Input | sha256 |
| --- | --- |
| v3 `CONTRACT.md` | `6916650181ebd10e3328b1fcd85d1bcf7fbfbc42a65761e96743a51291672aa8` |
| v2 `wikisource-revisions/README.md` | `772403958e6afe3fd5a79ae5e03dd8747567987b9ccc0e523ea1dfe0b6d385f9` |
| v2 `REVISION_EVIDENCE.json` | `82475f7d7e0a2cf6c40dad3122e90a6da9adb502fafc99e76204305ffb113f26` |
| v2 `TRANSCLUSION_850734.json` | `e77b081b02de488421642bfdef76f4f05c60f1e5b862bfccd06b5e0120c1ea15` |
| `<scratch>/sv2/D/net/rev7913704.wikitext` (sha1 `b13e1db3…`) | `9beb8038a8b82154d15d81c8ff822423d4f0c7c006f536a86552adeaa594818a` |
| `rev1963110.wikitext` (sha1 `0e567caa…`) | `1e255c6ae99e6f89ae124ab342554ef1347fc8e68fb8908cba7290d1a38cbb72` |
| `rev2268626.wikitext` (sha1 `c66d7a54…`) | `ed327a68253a89a6e8b2962932a16f75546826ffcdd2e9e4ac419ad0f389b03b` |
| `rev850734.wikitext` | `6eb372ff69b77069e4604194e0f484338db1a4e3a3512d3922ffd408eea040eb` |
| The 61 cited files | listed in `REPIN_MAP.json` → `files[]` (`sha256LF`) |
| Scratch scripts | `build.py` `b6422a0560a76f5e1d9d1a87e1657d8450c3c2093c3faafa5c55a5df9da5503c`, `scan.py` `33d622f2ab93c28055d422045194bf6c5a0320698f90ca38d28eda6de3cc961c` |

**Outputs (sha256)**

| Output | sha256 |
| --- | --- |
| `REPIN_MAP.json` | `6382fd1a520398aea48127045a9903750f8ec2d2b7b11edc39a6bc58c6019035` |
| `counts.mjs` | `680b09baa1464df6cd35f094b7d4498a6fbe6fe7dafe98e703e04d463025aaa4` |

## Limits

- The script-pair table is a small hand list, not a full converter. It covers every character in the cited spans that differs from the wikitext.
- Choosing which quotes a prose or B3_S9 record "supports" was an AI judgment and has not been checked by a human. Paraphrases were not treated as spans; for example, 文昌文曲 and 月生滄海 are not spans.
- Classification uses only the three pinned revisions. Whether the 卷三 folded witnesses are independent is left to human review.
