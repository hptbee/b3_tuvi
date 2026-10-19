# T1 verification report (Lead consolidation)

**Sources:**

- [t1-acquisition/](t1-acquisition/README.md) (Agent A)
- [t1-batch-1/](t1-batch-1/README.md) (Agent B, rows 1–36)
- [t1-batch-2/](t1-batch-2/README.md) (Agent C, rows 37–72)
- Reviewed by R1 (textual) and R2 (provenance). Both re-checked all 72 rows.

## Source identity and acquisition

| Item | Finding |
| --- | --- |
| Edition | `tan-bien-retypeset-277-cover-1956`: a 277-page InDesign CC 2014 rebuild, created 2014-11-03, with a cover reading Sài Gòn 1956. **No print edition has been authenticated against it.** |
| Local copy | The PDF sha256 is `941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458`. The pypdf 6.20.0 text layer has sha256 `7f1b3195cd2f96227dc881aa2f01046cf1f8ea3311cb4d7cec2ee35a39c1b024`. Both match their pins: the Lead checked them at CP0, and Agent A and R2 each checked them again. |
| Origin URL | One observation, on 2026-10-19 at 04:57Z, using HEAD and a 1-byte range request. The server answered `200` with no redirects, type `application/pdf` and `Content-Length` 2202452, which equals the local file. `Last-Modified` was 2022-11-14 and there was no ETag. |
| Acquisition state | `LOCAL_COPY_HASH_MATCH` + `URL_REACHABLE_NOT_REDOWNLOADED`. **This is not an independent re-acquisition.** The bytes the server sends were never hashed. Re-downloading the copyrighted PDF needs the owner's explicit permission, and it was not granted. |
| Page model | Each `=====PAGE n=====` marker gives the 1-based PDF page. On all 272 pages that carry a folio (pages 4–275), the `-N-` folio equals n. Pages 1–3 and 276–277 have no folio. |
| Extraction limits | The text layer contains 26 Cyrillic look-alike letters, between L3949 and L9655. Only row 54 has one inside a quote. **EXACT means a match against the pypdf text layer, not against the rendered glyphs.** |

## Results (72 rows)

| Measure | Value |
| --- | --- |
| EXACT: a literal substring at the cited line | **72 / 72**. Agents B and C found this, and R1 and R2 each re-derived it. |
| SCRIPT_VARIANT / MATERIAL_TEXT_DIFFERENCE / LOCATOR_ERROR | 0 / 0 / 0 |
| Quote sha256 matches the V1 inventory | 72 / 72 |
| Cited page agrees with the page model | 71 / 72. The exception is row 54, `phuc_duc:that_sat#ev6` (V1 SC-04). T1:5126 falls after the PAGE 137 marker, so the note's "p.136" is wrong; the line locator is right. |
| Flagged for human review | **19**: 11 in batch 1 and 8 in batch 2 |

### Why rows were flagged for human review

**Boundary and context labels.** These are AI judgements; no human has reviewed them.

| Label | Rows |
| --- | ---: |
| None | 32 |
| Minor tail omitted | 13 |
| Qualifier in the next line | 5 |
| Qualifier omitted | 5 |
| Condition omitted | 5 |
| Line-break truncation | 3 |
| Condition in the following lines | 2 |
| Gloss continues across a page break | 2 |
| Severity omitted | 2 (rows 55 and 57: the bullet goes on to predict death away from home) |
| Sentence cut before its predicate | 1 |
| Cut mid-clause | 1 |
| Heading only | 1 |

**Anomalies inside T1 itself.** Each needs a human, because the text layer alone cannot decide it:

- **Row 5.** The verse line L2311 reads Tý, but the gloss reads Tỵ.
- **Rows 18–19.** §8.5 lists Tý twice, with different readings, and never lists Tỵ.
- **Rows 1, 16, 17 and 21.** These copy misprints faithfully.

### What this does not establish

- That the source is authentic.
- That the 1956 cover corresponds to a real print.
- That any interpretation is correct.
- Corroboration by an independent witness. T1 is a single witness.
- Human or expert verification.

**Nothing here is SOURCE_VERIFIED.**

## Copyright

The packet stores only hashes, line numbers, short normalised diffs, and bibliographic metadata. R1 and R2 each ran their own window scans, and neither found a T1 run of 16 or more characters in any v2 file.

E found a separate, pre-existing issue: the **frozen** Wave 3 supporting packet holds 55 T1/V1 excerpts longer than 15 characters (48 of them distinct). They are relayed in its Markdown files and in two Wave 2 files. That packet is frozen, so this addendum does not edit it. The question is left to the owner (HUMAN_VERIFICATION_QUEUE OD-01).
