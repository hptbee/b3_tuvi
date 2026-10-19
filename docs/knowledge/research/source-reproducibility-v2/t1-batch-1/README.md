# T1 batch 1 (rows 1–36): Agent B

Scope: the first 36 rows of `source-reproducibility-v1/SCRATCH_ROW_INVENTORY.json` → `rows` with `witness === "T1"`, kept in file order (see `ROW_MAPPING.json`). Each quote was read from the frozen `knowledge-wave-3-1/major-stars/MAJOR_STAR_COMPARISON_MATRIX.json` (`cellId` → `comparisonEvidence[i].exactQuote`) and checked against the regenerated T1 text layer.

A text match against a local copy that still matches its pin is **not** authenticity, corroboration, interpretation, expert approval, runtime authorization or release permission. No release decisions are made here.

## Files

| File | Content |
| --- | --- |
| `ROW_MAPPING.json` | rowIndex 1–36 → rowId, citedLine |
| `T1_BATCH_1_VERIFICATION.json` | one record per row, plus a `summary` block |

## Counts

| Classification | Rows |
| --- | --- |
| EXACT | 36 |
| SCRIPT_VARIANT | 0 |
| MATERIAL_TEXT_DIFFERENCE | 0 |
| LOCATOR_ERROR | 0 |

- **quoteSha256** (sha256 of the NFC quote) matches the inventory for 36 of 36 rows.
- **Page:** the page from the text layer equals the inventory `pdfPage`/`printedPage` and the `-n-` folio in that page block for 36 of 36 rows. The layer has no page whose folio differs from its marker; 5 pages carry no folio, none of them cited here.
- **Normalisation:** none needed. Every quote is a literal substring of its cited line, and both the quote and the line are already NFC. An NFC, whitespace-collapsed match was also run as a cross-check, and it agrees.
- **Boundary findings:**
  - NONE: 26
  - QUALIFIER_IN_NEXT_LINE: 5 (rows 2, 20, 22, 24, 29)
  - GLOSS_ACROSS_PAGE_BREAK: 2 (rows 12, 17)
  - SENTENCE_CUT_BEFORE_PREDICATE: 1 (row 6)
  - CONDITION_IN_FOLLOWING_LINES: 1 (row 10)
  - CUT_MID_CLAUSE: 1 (row 25)

  No cut flips the meaning of its quote.
- **humanReviewRequired:** 7 rows (1, 5, 10, 16, 17, 18, 19).

## Anomalies (source-internal; no row is a locator problem)

- **Row 5 (L2311):** the verse heading reads Tý, Hợi, but the gloss on L2312 and on L2318 reads Tỵ, Hợi. The matrix note is confirmed.
- **Rows 18 and 19 (L5973, L5976):** T1 §8.5 lists Tý twice with different readings and never lists Tỵ. Because T1 elsewhere treats Tý as hãm, one of the two entries probably carries a Tý/Tỵ confusion. The text layer cannot settle which.
- **Rows 1, 16, 17, 21:** the verse spellings `lấn`, `định nhân`, `phản bội`, `phải vi giai` and `hiến đạt` are reproduced literally. The adjacent glosses support the expected readings (lãn, Đinh, bối, phản, hiển).
- **Row 6:** the literal string recurs at L2318 (PDF p.67), so the locator is unique only by line number. The matrix note gives no page.
- **Row 10:** the gloss limits the "thief" reading to particular birth-year and branch pairings. The quote alone reads as unconditional.
- **Row 25:** the quote ends at `là hạng`. The pejorative predicate is on L6047, which the matrix note documents.

## Copyright control

Records hold line numbers, hashes (quote and cited line), character offsets and short tokens only. `check.py` computes the longest run shared between each output file and the normalised text layer. For both JSON outputs and this README, it found no run longer than 15 characters (result 0).

## Evidence receipt

The scripts are in `<scratch>/sv2/B/`, where `<scratch>` = `C:\Users\NCPC\AppData\Local\Temp\claude\D--Project-b3-tuvi\291a8a8d-767b-4a38-b536-843048b9d2f3\scratchpad`. Python 3.10.0. No git commands and no network access were used.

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
| `analyze.py` | `6f26d44b00c28795b2c362ab2398e668346c4735cbb9fe89808ab33832af3946` |

The manual boundary and context annotations are in `<scratch>/sv2/B/annot.json`. The sha256 values of `build.py`, `annot.json` and the outputs are listed in `OUTPUT_HASHES` below.

### OUTPUT_HASHES

| File | sha256 |
| --- | --- |
| `build.py` | `ffca060de8b044e06b74ef95312c8fb23fb589d40e0b6fabd2a24cbbaf80de80` |
| `annot.json` | `5d30218a6cadcfe8c111b8d9afa912f354ddf2725c3a64aa0af79605751397a5` |
| `check.py` | `b53c7de711bd1b8785018d9a510bef98ce789b9628dcf435b565d725c08d69f8` |
| `ROW_MAPPING.json` | `9aeb379aecd427f6e8064daa346eb16d97bcbe12173beb0f6a5f55b93d850fad` |
| `T1_BATCH_1_VERIFICATION.json` | `435601b85de9736f7d2ed78fc5f5b98d10e134811145ad518ed3693b81d9939f` |
