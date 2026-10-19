# Self-critique (Agent C, CP1)

This is an adversarial pass over my own work, done after the first build. "Fixed" means the packet was changed and counts.mjs re-run (exit 0).

## Confirmed and fixed

| # | Finding | Fix |
| --- | --- | --- |
| F1 | `counts.mjs` reported Source Review `blocked` as the length of my own list, which is a tautology. | It now reads `SOURCE_REVIEW_DOSSIERS.json`. It counts `status === 'BLOCKED'`, takes `tallies.eligible`, and fails if any dossier is missing from SOURCE_REVIEW_BLOCKERS.json. |
| F2 | `ifScratchIsLost` reported 78 rows as "revision or artifact pinned". 6 of them rest on a Wikisource binding that was asserted but never re-observed. | Split into three counts: `regenerableFromHashPinnedPdf` 72, `wikisourceRevisionAssertedNotReobserved` 6, `unrecoverable` 0 (superseded by M1 below). |
| F3 | A recount that never fails proves nothing. | Mutation test. I corrupted one IZ3 line range, one `variantClass` and one quote hash in the inventory, and counts.mjs reported all three and exited 1. I then rebuilt the inventory, and the recount exits 0. |
| F4 | The first T1 search used a 28-character grep prefix. It could miss a T1 passage that a span file reflows across lines. | I re-ran the search with whitespace removed, over 194 `.txt` files under `docs/knowledge/passages` and `docs/knowledge/research`. It found 0 hits, so the T1 rows stay SCRATCH_ONLY_HASHED. |
| F5 | EXACT is defined after removing punctuation and whitespace, which could hide a punctuation variant. | I checked all 11 EXACT rows: each is a literal substring of its repo line (`literalSubstring: true`). |
| F6 | One page error, SC-04, could mean the page rule is wrong (PDF index vs printed folio). | Checked L5121: the page that starts at marker 137 begins with the printed folio `-137-`. The other 71 notes agree with the markers. |

## Fix round 1 (reviewer findings on c44fdbe)

| Id | Finding | Fix |
| --- | --- | --- |
| M1 | I called the T1 rows regenerable, but the PDF exists only in scratch and the repo holds only its hash. | recoveryPath and stateIfScratchLost now read REACQUIRE_PDF_FROM_URL_NOT_REOBSERVED. The WS1 rows read REFETCH_WIKISOURCE_REVISION_NOT_REOBSERVED. counts.mjs reports `dependOnUnreobservedExternalSource: 78` with a caveat instead of `unrecoverable: 0`. |
| m1 | The scratch-hash check kept only the last row per source. | Every row is now compared with the registry. |
| m2 | Some invariants had no assertion. | counts.mjs now fails on each of these: a T1 row with IN_REPO_COPY or an in-repo match; a noteAgrees that disagrees with the page re-parsed from the matrix note; SC-07 losing CANDIDATE_NOT_CONFIRMED; SOURCE_VERIFIED as any JSON value; an in-repo line span wider than the match, more than two lines, or (for EXACT) more than one line. All of these were mutation-tested: each corruption was reported and the restored data exits 0. |
| m3 | The page check claimed 71 agree. | The page check now reports 70 agree / 1 no page in note (menh:vu_khuc#ev4) / 1 wrong (SC-04). |
| m4 | SC-01 blurred passage with quote. | SC-01 now gives 11 literal / 21 script-only / 1 textual, and says that only the passage is reproduced for variants. |
| m5 | The regeneration script could write copyrighted text into the repo. | It refuses any output path under the repository root (exit 2; tested). |
| m6 | TA-07 cites W2:74, which does not mention the moon. | This is recorded as `locatorSupportsAttribute: false` (inherited, not re-examined). R10 stays OPEN. |
| NIT | WS1 turns simplified at L363, not L530. SC-07 listed too few citing files. | Both fixed. |

## Weak points that stay open

- **Circular pair classes.** I wrote CHARACTER_PAIR_CLASSES.json after seeing the pairs. Its 43 entries are common simplified/traditional correspondences, plus 僕/仆 and one textual pair (狠/狼). I reviewed each one by hand, but this is an AI judgement and has no dictionary check. A wrong SCRIPT label would hide a textual variant. The worst case is limited to the 22 VARIANT rows.
- **Revision binding.** `wsfetch.mjs` asked Wikisource for the *current* revision. The revid was printed only to the console. The wave-2 builder recorded 7913704 / 2268626 together with these hashes. If 卷一 or 卷三 changed between Batch 1 (2026-10-17) and the fetch, the recorded oldid is wrong. HWSR-01 is the only way to settle this. I made no network request.
- **T1 regeneration depends on the environment and on re-acquisition.** Byte identity was shown with pypdf 6.20.0 and Python 3.10.0 on Windows, from the scratch PDF. Another pypdf version may extract differently. Once scratch is gone, the PDF must be re-downloaded from a third-party URL that was not re-checked.
- **The W1 cross-checks are AI-only** (EC-01, 02, 05, 06). They support a judgement that a Qing reading is a slip. They are not human verification.
- **The Hamming-window match** assumes a 1:1 character correspondence. A real insertion or deletion would make a row fall to "no repo match", so the error is conservative: it can under-count reproducibility, never over-count it. The shortest matched quote has 5 characters (故化氣曰耗), and it is a literal match.
- **R10.** I could be biased toward "both are right". The new observation (QA:duong L13-15 has brightness-conditioned temperament statements) slightly weakens C's general stance. It does not reach the four disputed attributes, so the outcome stays OPEN rather than leaning to either side.
- **SC-07 is HIGH but unconfirmed.** I saw only the current 全覽 wikitext, not revision 850734.
- **Scope.** The Wave 3 `supporting/` scratch rows were not inventoried. The HWSR-09 figures (36 WS1 and 35 WS3 locator mentions) are grep counts, not row counts.

## Checks run

- Every JSON file parses.
- No file in the packet contains a CR.
- No `SOURCE_VERIFIED: true`, `humanVerified: true` or `expertVerified: true` appears.
- `node docs/knowledge/research/source-reproducibility-v1/counts.mjs` exits 0. Run with `B3_SCRATCH=<scratch root>`, it re-checked all 111 rows, with 0 problems.
- `python -I regenerate-t1-text-layer.py <tanbien.pdf>` printed OK for both the PDF hash and the text-layer hash.
- I wrote no file named `validate*.mjs` or `*.test.mjs`. I did not touch CONTRACT.md. I edited no frozen file.
