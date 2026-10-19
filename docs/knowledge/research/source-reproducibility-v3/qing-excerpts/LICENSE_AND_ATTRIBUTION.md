# Licence and attribution: Qing 全書 excerpts

This file records facts about where the excerpts come from and what licence information was observed. It is not legal advice and reaches no legal conclusion. The owner decides how the excerpts may be used.

## Source

Both excerpt files are copied from the stored wikitext (main slot) of pinned revisions on Chinese Wikisource (zh.wikisource.org). Each was fetched through the MediaWiki API by source-reproducibility-v2 Agent D, and its MediaWiki sha1 was checked (`../../source-reproducibility-v2/wikisource-revisions/REVISION_EVIDENCE.json`). Lines are copied byte for byte, wiki markup included. Nothing was converted, normalised or expanded.

| Excerpt file | Page | oldid | Revision timestamp | MediaWiki sha1 | Revision URL | Contributors (page history) |
| --- | --- | --- | --- | --- | --- | --- |
| `excerpts/ws1-7913704.txt` | 紫微斗數全書/卷一 | 7913704 | 2026-08-07T05:47:26Z | `b13e1db340af484c5d740ddd6f47d9dc0cdae206` | https://zh.wikisource.org/w/index.php?oldid=7913704 | https://zh.wikisource.org/w/index.php?title=%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8%E5%85%A8%E6%9B%B8/%E5%8D%B7%E4%B8%80&action=history |
| `excerpts/ws2-1963110.txt` | 紫微斗數全書/卷二 | 1963110 | 2020-09-04T14:06:27Z | `0e567caa9f0f1235b9b06a172d9b8b23a8b5b400` | https://zh.wikisource.org/w/index.php?oldid=1963110 | https://zh.wikisource.org/w/index.php?title=%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8%E5%85%A8%E6%9B%B8/%E5%8D%B7%E4%BA%8C&action=history |
| none (no WS3 row needs an excerpt; file removed) | 紫微斗數全書/卷三 | 2268626 | 2023-03-15T10:18:42Z | `c66d7a54e31beb557e106c27f4a3d5d93cd7371f` | https://zh.wikisource.org/w/index.php?oldid=2268626 | https://zh.wikisource.org/w/index.php?title=%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8%E5%85%A8%E6%9B%B8/%E5%8D%B7%E4%B8%89&action=history |

**Attribution line** (for reuse of these excerpts): *紫微斗數全書, 卷一/卷二, from Chinese Wikisource (zh.wikisource.org), revisions 7913704 and 1963110, by the Wikisource contributors listed in each page's history. Excerpted verbatim.*

## Licence status: facts observed

1. **The underlying text is old.**
   - 紫微斗數全書 is a classical Chinese astrology compilation, traditionally attributed to 陳希夷 (Chen Tuan, Song dynasty).
   - The Wikisource header template gives `times=清朝` (Qing dynasty) for 卷一 and 卷三, and leaves it blank for 卷二.
   - The 羅序 in 卷一 carries the date 嘉靖庚戌 (1550).
   - The print edition behind the transcription is not identified (v2 source registry).
2. **No licence template is present** in the three stored wikitexts. The only templates are `Header2`, `footer` and `YL`. The rendered pages, and any licence notice the `footer` template might add, were not observed in this wave.
3. **Wikisource terms (general Wikimedia background, not observed for these revisions).** The Wikimedia Foundation Terms of Use (https://foundation.wikimedia.org/wiki/Policy:Terms_of_Use) generally license text contributions to Wikimedia projects under the Creative Commons Attribution-ShareAlike licence. That is CC BY-SA 4.0 for current contributions; older edits were made under 3.0. This would cover the contributors' own work, such as transcription, punctuation, markup and section headings. Where an underlying work is in the public domain, Wikisource commonly marks it with a public-domain template. **None of this was observed on these specific revisions:** no licence or public-domain template appears in their wikitext, and the rendered pages were not viewed.
4. **The amount copied is bounded.** Only the lines cited by the in-scope supporting rows (no repo copy) and the Source Review range are copied, with no context lines. The owner bound allows at most 2. The totals below count wikitext characters only, without the `@@` headers or LFs; whole-file counts are in README.md.
   - **WS1:** 33 of 874 lines, 1,749 characters. This includes the Source Review line L843 (SR-C-08).
   - **WS2:** 133 of 1,661 lines, 5,986 characters. This includes the Source Review range L173–179 (SR-C-01/SR-C-02).
   - **WS3:** none.

   README.md lists every range longer than 12 lines and the reason for it.
5. **Purpose.** The excerpts are research reproducibility evidence: they let the repository re-check 121 supporting-row citations and two Source Review ranges (WS2 L173–179 and WS1 L843) without relying on session scratch files. They are not shipped to the runtime.
6. **Modern editions are excluded.** No T1 (Tân Biên), V1 (Vũ Tài Lục) or H1 (Hàm Số) text is committed here. `counts.mjs` checks that no 16-character run of any T1/V1/H1 excerpt in the frozen Wave 3 packet appears in this directory.

## Options for the owner (no recommendation implied)

- Keep the excerpts with the attribution line above, and treat them as CC BY-SA material for any reuse outside the repository.
- Observe the rendered page footers to see whether a public-domain or licence notice is shown, and record the result.
- Remove the excerpts and fall back to the hash-only evidence. The rows would then return to their v2 states.
