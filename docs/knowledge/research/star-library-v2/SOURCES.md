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
| W1-K | Ming print NAJ 內閣文庫 子060-0001, 卷之三 star table (frames 82L–83L) | [w1_juan3_K.txt](../knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt) L120–136, L141 | Different edition (Ming), read from page images | **Independent transmission of the same work, provisionally.** AI-only transcription, not human-verified; independence rests on the image checks below. |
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

W2 and WS2 share all three readings; the Ming print has none of them. So W2 and WS2 descend from one Qing text, and W1 is the only candidate independent transmission in reach. W1 is still the same work. Its agreement shows that a reading belongs to the 全書 itself rather than to the iztro copy. It does not show that separate authors agree, and since W1 is an AI reading, it is not print authentication.

**W1's independence is provisional. It rests on human image checks that have not been done.** All three W1 readings in the table move toward the form a reader would expect (廉貞, 將星, 佐帝). An AI transcriber could produce them by normalising rather than by reading the print. W1-K L118 points the other way: there W1 reads 土入金鄉, where W2 has the expected 木鄉. That argues against blanket normalisation, but it is unchecked too.

Until a human reads the following cells on the NAJ images, W1 is not established as independent:

| Check | Line | Question |
| --- | --- | --- |
| 1 | W1-K L118 (W2 L64) | 金鄉 or 木鄉 |
| 2 | W1-K L125 (W2 L71) | 廉貞 or 廉真 |
| 3 | W1-K L133 (W2 L77) | the blotted 天相 hóa khí glyph |
| 4 | W1-K L135 (W2 L79) | 將星 or 降星 |
| 5 | W1-K L141 (W2 L83) | 佐帝 or 住雨 |

The same holds for every conclusion whose only new support is W1:

- the citation change in SKV2-A-11;
- the W1 part of SKV2-A-18 (the W2 block and IZQA 上將 support 將 without W1);
- the dipper raises for Thái Dương and Thái Âm;
- the theme raises for Thiên Cơ and Thiên Lương.

The list is in `confidencePolicy.w1HumanImageChecks`, with locators.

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
- **Corrections.** The table below lists the corrections (ids `SKV2-A-01`…`21`). A-20 and A-21 come from content-review findings H1 and L1, applied in revision 2 of the evidence file.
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
| Thiên Phủ | A-10. A-11: V1 cited the corrupt W2 L83 (雨令 星) for the title reading of 令星; cite W1-K L141 (佐帝令 星) instead, subject to image check 5. A-20: the governs evidence now includes IZQA L5. | element, dipper LOW→MEDIUM | W1-K L129, L141; W1-I L37 | Governance kept. **Two palaces** = the table in both editions (W2 L73, W1-K L129) plus the IZQA commentary layer (L5, which also names 衣祿, not a palace). **Tài Bạch only** = the per-star block (W2 L237) plus the main Q&A answer (IZQA L3). |
| Thái Âm | A-12; A-13: the cautionary theme drops the harsher half of W2 L254 (flag for editorial) | element, dipper LOW→MEDIUM | W1-K L130 | kept |
| Tham Lang | A-14 | dipper LOW→MEDIUM | W1-K L131 (the same unpunctuated 化桃花殺 string) | kept |
| Cự Môn | — | unchanged | W1-K L132 (水 only, as W2) | kept |
| Thiên Tướng | — | unchanged | W1-K L133. The Ming 印 glyph is uncertain, so the Ming witness does not confirm the hóa khí character. | kept |
| Thiên Lương | A-15; A-16: the Qing Q&A layer (WS1 entry 12) ties the star to Phụ Mẫu, which V1 missed because no Q&A excerpt is committed | `shelter_protection`, `longevity` LOW→MEDIUM | W1-K L134; WS1 (external) | **new**: governed palace none (both tables) vs Phụ Mẫu (Q&A), with open questions OQ-A-01 and OQ-A-02 below |
| Thất Sát | A-17: the element "dispute" was against legacy app data, not a source, so it is withdrawn. A-18: 降星 is a Qing-family table reading; the Ming table, W2 block and IZQA give 將. A-19. | element, dipper, governs LOW→MEDIUM | W1-K L135 | element dispute withdrawn; 降/將 recast as a textual variant |
| Phá Quân | A-21: governs set to LOW (see below) | governs MEDIUM→LOW | W1-K L136 | none; the 妻子 parse stays a V1 alternative |

There are 18 confidence changes: 17 LOW→MEDIUM and one MEDIUM→LOW (Phá Quân governs). None goes above MEDIUM. 165 locators were added (W1, plus IZQA and W2 lines that V1 had not cited for attributes).

**Phá Quân governs: LOW rather than a dispute.** The block (W2 L367) writes 主妻子, which can be read as wife and children (three palaces) or as wife only (two palaces). The two-palace reading does not contain Tử Tức. Under the per-attribute policy that makes the attribute LOW.

The three-palace value stays recorded, because:

- the table, IZQA L3 and the Ming table all name the three palaces explicitly;
- classical 妻子 usually means wife and children.

LOW was chosen over a dispute record so that a parse question about one compound does not become a public "disputed" flag.

## Open questions (Thiên Lương, WS1 entry 12)

Both questions rest on an AI-assisted online read of an unpunctuated, uncommitted text. Neither adds a sourced value.

- **OQ-A-01: is 父母之主 a palace governance ("chủ cung Phụ Mẫu") or a kinship role ("chủ về cha mẹ")?**
  - *Palace reading:* the verse writes 父母宮主 with 宮, and the table pattern X主 names palaces elsewhere.
  - *Kinship reading:* the same Q&A text gives Thái Dương and Thái Âm the kinship titles 父星 and 母星, and 父母 without 宮 can mean the parents themselves.
  - *Segmentation caveat:* the answer sentence runs on into 命, and the cut can fall after 主 or after 命.
  - *Status:* open. The new dispute's Q&A alternative is worded "Phụ Mẫu, either as governed palace or as a kinship role".
- **OQ-A-02: is the Q&A phrase that pairs 蔭 with 福壽 (or with 壽, in the 希夷 layer) an unrecorded hóa khí alternative, or a gloss on 蔭?**
  - *Status:* recorded as a lead only. Both table editions give 化蔭 alone.

**Excluded scopes added:**

- W2 formation verses L116, L120, L122 and L124: Tử Vi, Thái Dương, Vũ Khúc, Thiên Phủ and Thiên Tướng;
- W2 L63 for Vũ Khúc;
- the WS1 Thiên Lương Phụ Mẫu sentence, as an external palace-specific item.

## Gaps

- No committed IZQA excerpt for Thiên Cơ or Thiên Lương. The Q&A entries exist in the Qing text (WS1 entries 2 and 12) but were read only online. A bounded, hashed excerpt would make them checkable, and is the only way the new Thiên Lương dispute can carry a locator on its Q&A side.
- W1 transcribes the Ming star table but not the Ming per-star prose or Q&A. The Ming witness therefore supports attributes, not themes.
- W1 is AI-only. W1's independence rests on the five human image checks listed under "Lineage evidence" (W1-K L118, L125, L133, L135 and L141).
- No genuinely independent, print-authenticated witness exists in the repository. That is why the ceiling stays MEDIUM.
- The Trung thiên classification of Thái Dương and Thái Âm, common in Vietnamese practice, has no committed witness.
