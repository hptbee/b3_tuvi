# T1 batch 1 (rows 1–36): Agent B

Scope: the first 36 rows of `source-reproducibility-v1/SCRATCH_ROW_INVENTORY.json` → `rows` with `witness === "T1"`, kept in file order (see `ROW_MAPPING.json`). Each quote was read from the frozen `knowledge-wave-3-1/major-stars/MAJOR_STAR_COMPARISON_MATRIX.json` (`cellId` → `comparisonEvidence[i].exactQuote`) and checked against the regenerated T1 text layer.

A text match against a local copy that still matches its pin is **not** authenticity, corroboration, interpretation, expert approval, runtime authorization or release permission. No release decisions are made here.

**What EXACT means here.** The quote is a literal substring of the cited line in the pypdf 6.20.0 text layer (sha256 `7f1b3195…`). The rendered PDF page was not inspected.

**AI judgement status.** The following were all written by Agent B, an AI, and **no human has reviewed them**:
- the `boundaryIssue` labels;
- every `contextNote`;
- `meaningFlippedByBoundary`;
- every gloss reading or expected form, including the Hán forms 懶, 背 and 反為佳, which are AI interpretation.

The classification, hashes and page/folio fields are mechanical.

## Files

| File | Content |
| --- | --- |
| `ROW_MAPPING.json` | rowIndex 1–36 → rowId, citedLine |
| `T1_BATCH_1_VERIFICATION.json` | one record per row, plus a `summary` block |

In `quoteSpan`, `prefixChars` and `suffixChars` are the lengths of the cited-line text before and after the quote, with whitespace stripped. `quoteChars` is the length of the quote.

`citedLineSha256` is the sha256 of the UTF-8 cited line after splitting the text layer on CRLF (or LF), with no trailing CR or LF. Trailing spaces are kept. This matches Agent A's CRLF-split convention. An earlier version hashed the line with its trailing CR (reviewer R2, MINOR 8). That has been corrected and all 36 values were recomputed.

## Counts

| Classification | Rows |
| --- | --- |
| EXACT | 36 |
| SCRIPT_VARIANT | 0 |
| MATERIAL_TEXT_DIFFERENCE | 0 |
| LOCATOR_ERROR | 0 |

- **quoteSha256** (sha256 of the NFC quote) matches the inventory for 36 of 36 rows.
- **Page:** the page from the text layer equals the inventory `pdfPage`/`printedPage` and the `-n-` folio in that page block for 36 of 36 rows. The layer has no page whose folio differs from its marker. Five pages carry no folio, and none of them is cited here.
- **Normalisation:** none needed. Every quote is a literal substring of its cited line, and both the quote and the line are already NFC. An NFC, whitespace-collapsed match was also run as a cross-check, and it agrees.
- **Boundary findings (AI judgement):**

  | Label | Rows |
  | --- | --- |
  | NONE | 25 |
  | QUALIFIER_IN_NEXT_LINE | 5 (rows 2, 20, 22, 24, 29) |
  | CONDITION_IN_FOLLOWING_LINES | 2 (rows 10, 13) |
  | GLOSS_ACROSS_PAGE_BREAK | 2 (rows 12, 17) |
  | SENTENCE_CUT_BEFORE_PREDICATE | 1 (row 6) |
  | CUT_MID_CLAUSE | 1 (row 25) |

  No cut is judged to flip the meaning of its quote.
- **humanReviewRequired:** 11 rows (1, 5, 10, 13, 16, 17, 18, 19, 22, 24, 29). Batch 2's triage rule applies: rows 22, 24 and 29 omit qualifiers on L5969, L5965 and L6109–6110 that the matrix note does not disclose.

## Anomalies (source-internal; no row is a locator problem)

- **Row 5 (L2311):** the verse heading reads Tý, Hợi, but the gloss on L2312 and on L2318 reads Tỵ, Hợi. The matrix note is confirmed.
- **Rows 18 and 19 (L5973, L5976):** T1 §8.5 lists Tý twice with different readings and never lists Tỵ. L2408 has Nhật hãm at Hợi, Tý, so one of the two entries probably carries a Tý/Tỵ confusion. The text layer cannot settle which.
- **Row 13 (L3492):** the next bullet (L3494–3496) says that hãm at Mão/Dậu turns favourable for Ất and Tân births, so the negative reading is conditional.
- **Rows 1, 16 and 17 (verse lines):** the spellings `lấn`, `định nhân`, `phản bội` and `phải vi giai` are reproduced literally. The adjacent glosses support the expected readings lãn, Đinh, bối and phản. The Hán forms are AI interpretation.
- **Row 21 (L5925):** this is an ordinary prose bullet in Quan lộc §8.2, not a verse. The spelling `hiến đạt` (expected hiển) is reproduced literally. It is not flagged, because the misspelling sits in modern prose with an unambiguous reading and touches no branch, birth-year condition or exception.
- **Row 6:** the literal string recurs at L2318 (PDF p.67), so the locator is unique only by line number. The matrix note gives no page.
- **Row 10:** the gloss limits the "thief" reading to particular birth-year and branch pairings. The quote alone reads as unconditional.
- **Row 25:** the quote ends at `là hạng`. The pejorative predicate is on L6047, which the matrix note documents.

None of Agent B's files makes a "pen name, per secondary pages" claim, so there is nothing to source or drop here.

## Copyright control

Records hold only line numbers, hashes (quote and cited line), character counts and short tokens. `check.py` computes the longest run each output file shares with the normalised text layer. For both JSON outputs and this README, it found no run longer than 15 characters (result 0).

## Evidence receipt

The scripts are in `<scratch>/sv2/B/`, where `<scratch>` = `C:\Users\NCPC\AppData\Local\Temp\claude\D--Project-b3-tuvi\291a8a8d-767b-4a38-b536-843048b9d2f3\scratchpad`. Python 3.10.0 was used. No git commands and no network access were used.

```
bash  <scratch>/sv2/B/run.sh
  python analyze.py <scratch>/sv2/t1/tb_pypdf_regenerated.txt <scratch>/sv2/B/analysis.json
  python build.py   <scratch>/sv2 docs/knowledge/research/source-reproducibility-v2/t1-batch-1
python <scratch>/sv2/B/check.py <text layer> t1-batch-1/*.json t1-batch-1/README.md
```

Inputs (sha256):

| Input | sha256 |
| --- | --- |
| `<scratch>/sv2/t1/tb_pypdf_regenerated.txt` | `7f1b3195cd2f96227dc881aa2f01046cf1f8ea3311cb4d7cec2ee35a39c1b024` (equals the CP0 pin) |
| `source-reproducibility-v1/SCRATCH_ROW_INVENTORY.json` | `72a795a9478a345675af0901d350977224e25b50024e101c1b37414baa37b5f7` |
| `knowledge-wave-3-1/major-stars/MAJOR_STAR_COMPARISON_MATRIX.json` | `ab09e187796990ca0c5c3a12ab51ac1cfdd0aa20361dbea41bd76638188f1bee` |
| `analyze.py` | `9296ec9381c0029174d34cd3b07d1fb751d7cfe3816e1ae37f46894041976f0b` |

The AI-authored boundary and context annotations are in `<scratch>/sv2/B/annot.json`, revised after reviewer R1.

### OUTPUT_HASHES

| File | sha256 |
| --- | --- |
| `build.py` | `4f111389d82d1bf56082b737c255adcab24ef517756229381aafa8cb65c88670` |
| `annot.json` | `29efd1ee136ba7744625bbfa0dc6aaac51f020ebc0ea8bf09e8456bc587feb48` |
| `check.py` | `b53c7de711bd1b8785018d9a510bef98ce789b9628dcf435b565d725c08d69f8` |
| `ROW_MAPPING.json` | `e66c2246fd1aa5e83f22102cc5b5f00008fe76baee7681951d1a176eea0a6b90` |
| `T1_BATCH_1_VERIFICATION.json` | `931e51f8dfa117540527542b7a1f0b430e4e89559fb65bdafe5248a64558f8f6` |
