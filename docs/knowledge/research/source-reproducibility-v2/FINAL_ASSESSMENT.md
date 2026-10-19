# Final assessment: source reproducibility v2

All figures below come from `build-matrix.mjs`, the per-worker JSON files and `supporting-scratch/counts.mjs`. The packet validator re-checks them. A match counts as **textual reproducibility only**. It does not establish authenticity, independent corroboration, a correct interpretation, expert approval, runtime authorization or public release. Nothing in this packet is SOURCE_VERIFIED.

## Before and after: the 111 V1 scratch rows

| | V1 (before) | v2 (after) |
| --- | --- | --- |
| Rows assessed | 111 | 111 (0 unmatched) |
| Reproducible from a repository copy | 33 (11 exact, 22 variant) | 33, unchanged (`REPO_COPY` axis) |
| Rows depending on a source nobody re-checked | **78** (72 T1, 6 WS1) | **0 re-checked independently**. Instead: 72 T1 rows checked against the pinned local copy, whose hash matches and whose origin URL is reachable but was not re-downloaded; 6 WS1 rows checked against re-fetched revisions whose sha1 matches |
| EXACT against the source copy | — | **78** (72 T1 + 6 WS1) |
| SCRIPT_VARIANT / MATERIAL / LOCATOR_ERROR against the source copy | — | 0 / 0 / 0 |
| Page or locator errors | SC-04 (page), SC-05 (locator) | SC-04 confirmed (row 54: p.137, not 136); SC-05 confirmed, with 6 further places it affects |
| Flagged for human review (T1 boundary or context) | — | 19 |
| Sources re-observed independently | 0 | **4 Wikisource revisions** (7913704, 1963110, 2268626, 850734), each matching its MediaWiki sha1. No source was re-acquired for T1. |
| Rows remaining scratch-only | 78 | **72 T1 rows** are still scratch-only, with no repository copy. The local copy matches its pin, but the PDF has not been re-downloaded (OD-02). **6 WS1 rows** can now be re-fetched from pinned revisions, but are not in the repository. |

## Wave 3 supporting scratch (HWSR-09)

**274 rows inventoried**:

| Kind | Rows |
| --- | ---: |
| Quotes | 167 |
| Cell sets | 51 |
| Prose locators | 48 |
| Markdown-only locators | 8 |

States, measured against repository copies:

| State | Rows |
| --- | ---: |
| MISSING_SOURCE (no repository copy) | 220 |
| SCRIPT_VARIANT | 46 |
| EXACT | 6 |
| MATERIAL_TEXT_DIFFERENCE | 1 |
| HUMAN_REVIEW_REQUIRED (叠/迭) | 1 |

Here MISSING_SOURCE means "no repository copy", not "no source": 166 of the 167 quoted excerpts are in scratch.

Key findings:

- **The Qing WS2 placement chapter has no repository copy.**
- **11 of the 22 QING_WS2_ONLY rows** now have Ming AI text in the repository, 9 of them through Wave 3.1 frames 75–76R.
- **2 T1 rows reproduce** from a retained repository span.

## New source findings

- **SC-07 is confirmed.** `全覽?oldid=850734` is a page made only of transclusions and pins no text. It is cited 136 times across 60 files. The affected Sprint 9C spans were relocated in 卷一 7913704: 4 are EXACT and 1 is SCRIPT_VARIANT (兇/凶).
- **諸兇 vs 諸吉.** The repository's iztro Q&A excerpt reverses the meaning of WS1 L222. This affects citations including Wave 3.1 TV-06.
- **叠/迭** is a disputed pair; the two characters are different words.
- **T1 is a 2014 InDesign rebuild** with a 1956 cover. No print edition has been authenticated against it.
- **A pre-existing copyright exposure.** The frozen Wave 3 supporting packet contains 55 T1/V1 excerpts longer than 15 characters (OD-01).

## Source Review and conflicts

- **Source Review stays at 0 of 19 candidates eligible.** No score changed.
  - SR-C-03 and SR-C-08 now rest on pinned revisions that can be re-fetched. Their governing Qing rows are still not committed to the repository.
- **R10 stays OPEN.** So do CR-02 to CR-05.
  - The cross-agent disagreements X1–X5 are recorded in CROSS_SOURCE_CONFLICT_REGISTER.md.

## Remaining human decisions

- **Owner decisions:** OD-01 to OD-04 (copyright, re-downloading T1, the Sprint 9 re-pin, and the de-ngo-hung-do status).
- **Textual questions:** HV-01 to HV-06.
- **Adjudication questions:** HWF-01 to HWF-13.

See HUMAN_VERIFICATION_QUEUE.md.

## Unchanged

The following were not changed:

- runtime code, backend and frontend;
- projection adapters, release policy, SQLite and placement;
- brightness and Tứ Hóa tables;
- the canonical index (187 records / 167 contextual cells / 1 locator-only cell / 41 compared cells);
- claims and dispositions;
- every earlier frozen packet.
