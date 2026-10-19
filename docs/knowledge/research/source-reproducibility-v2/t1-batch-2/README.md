# T1 batch 2 (rows 37–72), Agent C

This batch checks T1 rows 37–72 against the regenerated T1 text layer. It follows `../CONTRACT.md`.

A text match is not authenticity, corroboration, interpretation, expert approval, runtime authorization or release permission. This packet makes no release decisions.

> **AI judgements, not reviewed by a human.** Every boundaryIssue label, contextNote and gloss in this packet is an AI judgement by Agent C. That includes the paraphrases of omitted clauses and the readings of slips. No human has reviewed any of them. `humanReviewRequired` marks where review is advised; it is not a review result.
>
> **What EXACT means.** EXACT is a literal match against the pypdf 6.20.0 text layer (sha256 `7f1b3195…`), not against the rendered or printed page. Row 54's Cyrillic glyph shows that the two can differ.

## Files

- `ROW_MAPPING.json` maps rowIndex (37–72) to rowId and matrixRef. Row order: `SCRATCH_ROW_INVENTORY.json` → `rows`, filtered to `witness === "T1"`, in file order, numbered from 1.
- `T1_BATCH_2_VERIFICATION.json` has one record per row with these fields: rowId, rowIndex, citedLine, citedPage, foundLine, pageFromLayer, classification, normalisation, quoteHashMatches, boundaryIssue, contextNote, humanReviewRequired. It adds pageEvidence, otherLinesWithSameQuote, sectionHeadingLine and quoteSha256. It also contains `summary` and `pageAnomalies`.

## Counts

| Measure | Result |
| --- | --- |
| Rows | 36 (rowIndex 37–72, from `tai_bach:thai_am#ev0` to `no_boc:tham_lang#ev1`) |
| Classification | EXACT 36. No SCRIPT_VARIANT, MATERIAL_TEXT_DIFFERENCE or LOCATOR_ERROR. |
| Literal substring at the cited line | 36/36, with no normalisation needed |
| quoteSha256 (sha256 of the NFC quote) matches the inventory | 36/36 |
| Cited page (matrix note `p.N`) agrees with the `-N-` folio | 35/36. The exception is row 54 (SC-04). |
| Boundary issues | NONE 7, MINOR_TAIL_OMITTED 13, QUALIFIER_OMITTED 5, CONDITION_OMITTED 5, SEVERITY_OMITTED 2, LINE_BREAK_TRUNCATION 3, HEADING_ONLY 1 |
| humanReviewRequired | 8 (rows 38, 41, 43, 53, 54, 55, 57, 67) |

**Boundary issue labels:**
- **QUALIFIER_OMITTED:** a clause omitted on the same line or the next line, starting with "nhưng" or a comma, that softens or qualifies the quoted reading.
  - Rows 38, 43, 53 and 67 do not disclose it in their matrix note, so they are flagged for review.
  - Row 61 discloses it in its note.
- **CONDITION_OMITTED:** a conditional, remedy or reason clause is omitted.
  - Row 41 is flagged because its omitted Kỵ/Tuần/Triệt condition changes the reading of the condition being compared.
- **SEVERITY_OMITTED:** the omitted continuation is harsher than the quoted text.
  - Rows 55 and 57 (L6659–6660 and L6522–6523): after the quoted text, the bullet predicts death away from home, with the body temporarily buried until relatives come for it.
- **LINE_BREAK_TRUNCATION:** the quote ends at a PDF line break in the middle of a phrase (rows 45, 50 and 65).

## SC-04 recheck (in batch: row 54, `phuc_duc:that_sat#ev6`)

**Confirmed.** T1:5126 comes after the pypdf PAGE marker for page 137 (format `=====PAGE N=====`, written by the text-layer generator and not T1 text) at L5120 and the printed folio `-137-` at L5121. The previous folio, `-136-`, is at L5080. So the page is 137, and the matrix note's p.136 is wrong. The line locator T1:5126 is correct, and the quote is a literal match.

## Other anomalies

1. **Rows 53 and 56: the quote is not unique in T1.** The same string also occurs at L4936 (section 6.1.2 Liêm Trinh) and at L6626 (section 10.11 Thiên Tướng). Both cited lines sit under the correct Thất Sát headings (L5116 and L6644). A bare substring search would therefore be ambiguous; the line locator settles it.
2. **Row 54: a glyph artifact.** Both the quote and the line contain U+0422 CYRILLIC CAPITAL TE in place of a Latin T. The literal match is therefore a match against the pypdf text layer, not against the printed glyph. Normalising U+0422 to T also matches.
3. **Faithfully copied slips.** Rows 47, 58 and 59 quote misspellings in the source text layer ("tai" for "tại", "phái" for "phát", "bít" for "bất", "gập" for "gặp"). These are not quote errors.
4. **Folio coverage.** PAGE markers 1, 2, 3, 276 and 277 have no `-N-` folio. All are outside this batch. Within PDF pages 132–211, every PAGE marker is followed by a matching folio within 1–2 lines, and the PDF page number equals the printed folio.
5. **Row 64 sits at a page edge.** It is the last text line before the pypdf PAGE marker for page 209 (L7719), so its cited p.208 is correct.
6. **Row 72 is a heading.** Its quote is a section heading, and the substance is the group table that follows it.

## Evidence receipt

**Commands.** No git commands were run. The scripts are in `<scratch>/sv2/C/`, where `<scratch>` is the session scratchpad defined in CONTRACT.md.

```
python -I <scratch>/sv2/C/probe.py    # literal check, all 36 rows
python -I <scratch>/sv2/C/ctx.py      # L-1/L/L+1 context, folio and PAGE marker, hit lines (output kept in scratch only)
python -I <scratch>/sv2/C/anom.py     # folio/PAGE consistency, section headings, non-Latin glyphs
python -I <scratch>/sv2/C/build.py    # writes both JSON files; asserts the text-layer sha256
                                      # build.py also runs the copyright guard over all three outputs
```

**Inputs (sha256):**

| Input | sha256 |
| --- | --- |
| `docs/knowledge/research/source-reproducibility-v1/SCRATCH_ROW_INVENTORY.json` | `72a795a9478a345675af0901d350977224e25b50024e101c1b37414baa37b5f7` |
| `docs/knowledge/research/knowledge-wave-3-1/major-stars/MAJOR_STAR_COMPARISON_MATRIX.json` | `ab09e187796990ca0c5c3a12ab51ac1cfdd0aa20361dbea41bd76638188f1bee` |
| `<scratch>/sv2/t1/tb_pypdf_regenerated.txt` (10414 physical lines: 10413 CRLF-terminated, the last unterminated; 277 PAGE markers, 272 folios) | `7f1b3195cd2f96227dc881aa2f01046cf1f8ea3311cb4d7cec2ee35a39c1b024` |

**Outputs:** `ROW_MAPPING.json`, `T1_BATCH_2_VERIFICATION.json` and `README.md`, all in this directory.

**Copyright guard.** Every 16-character window of `ROW_MAPPING.json`, `T1_BATCH_2_VERIFICATION.json` and this README was searched in the full T1 text layer, after NFC and whitespace normalisation on both sides. Windows containing `=` were excluded; these are generator page markers, not T1 text.
- Result: 0 hits in each file.
- No T1 passage longer than 15 characters is stored.
