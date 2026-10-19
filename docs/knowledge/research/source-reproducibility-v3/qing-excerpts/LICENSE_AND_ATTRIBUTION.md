# Licence and attribution: Qing 全書 excerpts

This file records facts about where the excerpts come from and what licence information was observed. It is not legal advice and reaches no legal conclusion. The owner decides how the excerpts may be used.

## Source

All three excerpt files are copied from the stored wikitext (main slot) of pinned revisions on Chinese Wikisource (zh.wikisource.org). Each was fetched through the MediaWiki API by source-reproducibility-v2 Agent D, and its MediaWiki sha1 was checked (`../../source-reproducibility-v2/wikisource-revisions/REVISION_EVIDENCE.json`). Lines are copied byte for byte, wiki markup included. Nothing was converted, normalised or expanded.

| Excerpt file | Page | oldid | Revision timestamp | MediaWiki sha1 | Revision URL | Contributors (page history) |
| --- | --- | --- | --- | --- | --- | --- |
| `excerpts/ws1-7913704.txt` | 紫微斗數全書/卷一 | 7913704 | 2026-08-07T05:47:26Z | `b13e1db340af484c5d740ddd6f47d9dc0cdae206` | https://zh.wikisource.org/w/index.php?oldid=7913704 | https://zh.wikisource.org/w/index.php?title=%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8%E5%85%A8%E6%9B%B8/%E5%8D%B7%E4%B8%80&action=history |
| `excerpts/ws2-1963110.txt` | 紫微斗數全書/卷二 | 1963110 | 2020-09-04T14:06:27Z | `0e567caa9f0f1235b9b06a172d9b8b23a8b5b400` | https://zh.wikisource.org/w/index.php?oldid=1963110 | https://zh.wikisource.org/w/index.php?title=%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8%E5%85%A8%E6%9B%B8/%E5%8D%B7%E4%BA%8C&action=history |
| `excerpts/ws3-2268626.txt` | 紫微斗數全書/卷三 | 2268626 | 2023-03-15T10:18:42Z | `c66d7a54e31beb557e106c27f4a3d5d93cd7371f` | https://zh.wikisource.org/w/index.php?oldid=2268626 | https://zh.wikisource.org/w/index.php?title=%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8%E5%85%A8%E6%9B%B8/%E5%8D%B7%E4%B8%89&action=history |

**Attribution line** (for reuse of these excerpts): *紫微斗數全書, 卷一/卷二/卷三, from Chinese Wikisource (zh.wikisource.org), revisions 7913704, 1963110 and 2268626, by the Wikisource contributors listed in each page's history. Excerpted verbatim.*

## Licence status: facts observed

1. **The underlying text is old.**
   - 紫微斗數全書 is a classical Chinese astrology compilation, traditionally attributed to 陳希夷 (Chen Tuan, Song dynasty).
   - The Wikisource header template gives `times=清朝` (Qing dynasty) for 卷一 and 卷三, and leaves it blank for 卷二.
   - The 羅序 in 卷一 carries the date 嘉靖庚戌 (1550).
   - The print edition behind the transcription is not identified (v2 source registry).
2. **No licence template is present** in the three stored wikitexts. The only templates are `Header2`, `footer` and `YL`. The rendered pages, and any licence notice the `footer` template might add, were not observed in this wave.
3. **Wikisource terms.** Wikimedia projects, Wikisource included, typically offer the text contributed to their pages under the Creative Commons Attribution-ShareAlike licence (CC BY-SA, version 3.0 or 4.0 depending on when the edit was made). This covers the contributors' own work, such as transcription, punctuation, markup and section headings. Where an underlying work is in the public domain, Wikisource commonly marks it with a public-domain template. No such template was observed in these revisions.
4. **The amount copied is bounded.** Only the lines cited by the supporting rows are copied, with at most 2 lines of context on each side. The totals are:
   - **WS1:** 113 of 874 lines, 5,460 characters.
   - **WS2:** 211 of 1,661 lines, 7,960 characters. This includes the Source Review range L173–179 (SR-C-01/SR-C-02) and its context.
   - **WS3:** 106 of 671 lines, 3,930 characters.

   README.md lists every range longer than 12 lines and the reason for it.
5. **Purpose.** The excerpts are research reproducibility evidence: they let the repository re-check 169 supporting-row citations and one Source Review range (WS2 L173–179) without relying on session scratch files. They are not shipped to the runtime.
6. **Modern editions are excluded.** No T1 (Tân Biên), V1 (Vũ Tài Lục) or H1 (Hàm Số) text is committed here. `counts.mjs` checks that no 16-character run of any T1/V1/H1 excerpt in the frozen Wave 3 packet appears in this directory.

## Options for the owner (no recommendation implied)

- Keep the excerpts with the attribution line above, and treat them as CC BY-SA material for any reuse outside the repository.
- Observe the rendered page footers to see whether a public-domain or licence notice is shown, and record the result.
- Remove the excerpts and fall back to the hash-only evidence. The rows would then return to their v2 states.
