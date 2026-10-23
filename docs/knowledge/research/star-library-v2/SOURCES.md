# Star library v2: sources, lineage and changes from V1

Worker A's source section for the `star-library-v2` packet. The data is in [inputs/source-evidence.json](inputs/source-evidence.json) (`b3.star-library-v2-source-evidence/1`), which the assembly script reads. V1 ([README](../star-library-v1/README.md)) was used as input, not as authority, and was not edited.

This file is research only. It grants nothing, and no value in it is human-verified, expert-approved, rights-cleared or releasable. Confidence stays at `MEDIUM` at most (see "Confidence").

## Witnesses

| Id | What it is | Where | Lineage | Independence from W2/IZQA |
| --- | --- | --- | --- | --- |
| W2 | iztro transcription of 卷二: star table L66–80, per-star 命宮 blocks L126–386 | [derived-juan2.txt](../juan2-palace/foundational-single-star-packet/derived-juan2.txt) (the same bytes also sit in four other `juan2-palace` packets) | Qing 全書 text, iztro digital copy | — (base) |
| IZQA | iztro Q&A layer (諸星問答) excerpts, batches 9–12 | `knowledge-first-batch-{9..12}/qa-*-excerpt.txt` | Same iztro copy of the same Qing text | **None.** Same transcription family. The two 破軍 files are byte-identical and count once. |
| WS2 | Wikisource 卷二, revid 1963110 | Online only ([oldid 1963110](https://zh.wikisource.org/w/index.php?oldid=1963110)); metadata in [REVISION_EVIDENCE.json](../source-reproducibility-v2/wikisource-revisions/REVISION_EVIDENCE.json) | Separate digital copy of the same Qing text | **None.** It shares W2's distinctive readings (see below). |
| WS1 | Wikisource 卷一, revid 7913704 (Q&A section) | Online only ([oldid 7913704](https://zh.wikisource.org/w/index.php?oldid=7913704)) | Separate digital copy of the same Qing Q&A text | **None.** The first sentences of 11 star entries equal IZQA. It is used only to fill the Thiên Cơ and Thiên Lương coverage gap. |
| W1-K | Ming print NAJ 內閣文庫 子060-0001, 卷之三 star table (frames 82L–83L) | [w1_juan3_K.txt](../knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt) L120–136, L141 | Different edition (Ming), read from page images | **Independent transmission, same work.** AI-only transcription, not human-verified. |
| W1-I | Same Ming print, 卷之五, section on star and number grades (frame 29L) | [w1_juan5a_I.txt](../knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt) L37 | Same Ming edition as W1-K | Independent of W2; corroborates W1-K within one edition only |
| DZ | Wikisource 紫微斗數, 萬曆 續道藏 edition | [oldid 11135824](https://zh.wikisource.org/zh-hant/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8) | Different work (eighteen flying-star system) | Not applicable: no 14-main-star table or entries |
| T1 | Tân Biên (Thái Thứ Lang) | Registered (`thai-thu-lang-tan-bien`); no text committed | Authored Vietnamese profile | Not usable here: no committed text, and it is not a witness of the Chinese text |

The online pages were read on 2026-10-23 through WebFetch, with an AI page reader answering targeted questions. No file was downloaded or saved, and only short anchors were kept. Treat the online readings as leads until a bounded excerpt is committed and hashed. A web search found no ctext.org text of the 全書 table or Q&A.

W1 and WS1 are registered the way earlier packets register them: W1 under `ziwei-quanshu-tradition` with `editionId: null` (no edition entry exists for NAJ 子060-0001); WS1 and WS2 by revision id and MediaWiki sha1.

## Lineage evidence

The repo already distinguishes the Qing digital copies (`DIFFERENT_COPY_FAMILY`: Wikisource versus iztro) from the Ming print (`DIFFERENT_EDITION`), in [TEXTUAL_CONFLICTS.json](../citation-readiness-v1/textual-conflicts/TEXTUAL_CONFLICTS.json). The star table confirms it:

| Row | W2 table | WS2 table | W1-K (Ming) |
| --- | --- | --- | --- |
| Thất Sát | 降星 (L79) | 降星 | 將星 (L135) |
| Tả Phụ / Hữu Bật | 善住雨令 星 (L83) | 善住雨令 星 | 善佐帝令 星 (L141) |
| Liêm Trinh spelling | 廉真 (L71) | 廉真 | 廉貞 (L125) |

W2 and WS2 share all three readings; the Ming print has none of them. So W2 and WS2 descend from one Qing text, and W1 is the only independent transmission in reach. W1 is still the same work. Its agreement shows that a reading belongs to the 全書 itself rather than to the iztro copy. It does not show that separate authors agree, and since W1 is an AI reading, it is not print authentication.

## Confidence

- **Ceiling:** `MEDIUM`. No witness is a human-checked print collation.
- **Per attribute, not per record.** V1 lowered every attribute of a star when any one of them was disputed. This file rates each attribute on its own evidence:
  - `MEDIUM` when the parse is unambiguous and every source alternative contains the recorded value;
  - `LOW` when the parse is ambiguous or a source alternative contradicts the recorded value.
- **The legacy engine element is app data, not a source alternative.**
- **Themes** keep the V1 rating, except three that restate a table term the Ming table now confirms.

## V1 audit

- **Hashes.** All 440 V1 locators were recomputed with the V1 convention (124 distinct ranges, 13 source files); none differ. All 31 anchors in V1 alternative evidence occur on their cited lines.
- **Locators.** Every attribute, theme, dispute and exclusion was re-read against its lines. No locator points to the wrong line.
- **Corrections.** The table below lists the corrections (ids `SKV2-A-01`…`19`).
- **Ming table.** The Ming W1 table agrees with the W2 table on element, dipper, hóa khí and governed palace for all 14 stars. The exceptions are Thất Sát (將 for 降) and Thiên Tướng, where the Ming hóa khí glyph is blotted and marked uncertain.

## Changes per star

| Star | Corrections | Confidence | New witness use | Disputes |
| --- | --- | --- | --- | --- |
| Tử Vi | A-01: W2 L127 does not state the blessing theme, only the subduing of malefic stars. A-02: W2 L127's 孤君 is conditioned on brightness and support; the general form rests on IZQA L3. | unchanged | W1-K L120, W1-I L37 for all four attributes | — |
| Thiên Cơ | A-03 | `benevolent_star` LOW→MEDIUM | W1-K L121 for all four attributes. WS1 (external) is the Q&A entry with no committed excerpt; it confirms 木, 南斗, 化善 and, in its verse, the Huynh Đệ governance. | 入廟 scope kept; WS1 has kindness and adaptability without condition but no haste |
| Thái Dương | A-04 | dipper LOW→MEDIUM | W1-K L123 | — |
| Vũ Khúc | A-05: "thất thường" over-reads the source's "has joy and anger" (flag for editorial) | unchanged | W1-K L128 | governance dispute kept; Ming supports the table reading |
| Thiên Đồng | A-06; A-07: the "harmed by malefics" side cites palace- and stem-conditioned lines, so it is a conditional exception, not a rival general reading | dipper, transformation, governs LOW→MEDIUM | W1-K L124. The Ming table also reads 水金, so the dual element is the work's own table reading. | element kept; resilience reframed |
| Liêm Trinh | A-08; A-09: theme label softens IZQA L3 (flag for editorial) | element, dipper LOW→MEDIUM | W1-K L125. The Ming table equals the W2 table, so the table-versus-block conflicts are internal to the work. | kept, Ming locator added |
| Thiên Phủ | A-10; A-11: V1 cited the corrupt W2 L83 (雨令 星) for the title reading of 令星; cite W1-K L141 (佐帝令 星) instead | element, dipper LOW→MEDIUM | W1-K L129, L141; W1-I L37 | kept, Ming locators added |
| Thái Âm | A-12; A-13: the cautionary theme drops the harsher half of W2 L254 (flag for editorial) | element, dipper LOW→MEDIUM | W1-K L130 | kept |
| Tham Lang | A-14 | dipper LOW→MEDIUM | W1-K L131 (the same unpunctuated 化桃花殺 string) | kept |
| Cự Môn | — | unchanged | W1-K L132 (水 only, as W2) | kept |
| Thiên Tướng | — | unchanged | W1-K L133. The Ming 印 glyph is uncertain, so the Ming witness does not confirm the hóa khí character. | kept |
| Thiên Lương | A-15; A-16: the Qing Q&A layer (WS1 entry 12) makes the star the master of Phụ Mẫu, which V1 missed because no Q&A excerpt is committed | `shelter_protection`, `longevity` LOW→MEDIUM | W1-K L134; WS1 (external) | **new**: governed palace none (both tables) vs Phụ Mẫu (Q&A) |
| Thất Sát | A-17: the element "dispute" was against legacy app data, not a source, so it is withdrawn. A-18: 降星 is a Qing-family table reading; the Ming table, W2 block and IZQA give 將. A-19. | element, dipper, governs LOW→MEDIUM | W1-K L135 | element dispute withdrawn; 降/將 recast as a textual variant |
| Phá Quân | — | unchanged | W1-K L136 | — |

There are 17 confidence changes, all LOW→MEDIUM; none goes above MEDIUM. 163 locators were added (W1, plus IZQA and W2 lines that V1 had not cited for attributes).

**Excluded scopes added:**

- W2 formation verses L116, L120, L122 and L124: Tử Vi, Thái Dương, Vũ Khúc, Thiên Phủ and Thiên Tướng;
- W2 L63 for Vũ Khúc;
- the WS1 Thiên Lương Phụ Mẫu sentence, as an external palace-specific item.

## Gaps

- No committed IZQA excerpt for Thiên Cơ or Thiên Lương. The Q&A entries exist in the Qing text (WS1 entries 2 and 12) but were read only online. A bounded, hashed excerpt would make them checkable, and is the only way the new Thiên Lương dispute can carry a locator on its Q&A side.
- W1 transcribes the Ming star table but not the Ming per-star prose or Q&A. The Ming witness therefore supports attributes, not themes.
- W1 is AI-only. Human image checks of W1-K L133 (印) and L135 (將) would settle the two Ming readings that matter here.
- No genuinely independent, print-authenticated witness exists in the repository. That is why the ceiling stays MEDIUM.
- The Trung thiên classification of Thái Dương and Thái Âm, common in Vietnamese practice, has no committed witness.
