# Quotation remediation classification: rules and priorities (Agent C1)

**This is a rule-based AI classification, not legal advice and not human review.** Rights are `UNKNOWN` for every row. No text was replaced, shortened or rewritten. No T1, V1 or H1 text appears in this directory: rows carry ids, paths, ranges, hashes, lengths and locators only. Every row has `releaseAuthorized: "NO"`.

The unit throughout is the **occurrence**, as the v3 inventory defines it (`source-reproducibility-v3/quotation-rights/QUOTATION_INVENTORY.json`): 1,982 occurrences, 1,111 distinct by core hash, 1,229 distinct by exact NFC. Each matrix row is keyed by the inventory `id`, and `counts.mjs` checks the one-to-one coverage.

## 1. What each row records

| Requested fact | Row field | How it is derived |
| --- | --- | --- |
| Source | `source` | inventory |
| Existing attribution | `attribution` | inventory (STRUCTURED_FIELD, NAMED_IN_CONTEXT, SOURCE_NAMED_ELSEWHERE_IN_FILE, OTHER_SOURCE_NAMED_IN_CONTEXT, NONE) |
| Research purpose | `purpose` | inventory |
| Evidence dependency | `evidenceDependency[]`, `dependentChecks[]` | §3 |
| Distinct or duplicated | `duplication` (`distinct`, `groupSize`, `canonicalId`, `isCanonical`, `approvedSpanCopyOf`) | coreSha256 groups; approved-span containment (§2, R7) |
| Essential to its claim | `essentialToClaim` | §4 |
| Locator + hash would preserve the evidence | `locatorPlusHashPreserves` | §4 |
| Exact text needed for a variant comparison | `exactTextForCollation` | necessity is WORDING_COMPARED…, and no v1/v2 row already holds the hash |
| Shorter safe span | `shorterSpan` | a length bound only; no offsets were chosen (§4) |
| Character offsets missing | `sourceOffsets` | `MISSING`, or the v2 file and field that record an offset, with that file's own convention (§4) |
| In a frozen projection input | `inFrozenProjectionInput` | §3, D3 |
| Replacement breaks a prior research check | `replacementBreaksPriorCheck` plus `dependentChecks` | always true (D1 and V3_QR_COUNTS_RELOCATE apply to every row) |

The remaining row fields are `id`, `file`, `loc` (a JSON path or `L<n>`), `line`, `range`, `sha256`, `coreSha256`, `strategy`, `rule`, `strategyIfUnblocked` (R2 rows only), `priority`, `rank`, `blockers`, `states` and `releaseAuthorized`. Codex's migration tooling can use `file`, `loc`, `range` and `sha256` to find the bytes and assert they are unchanged before touching them.

## 2. Strategy ladder

The **first matching rule wins**. `counts.mjs` re-implements the ladder separately and recomputes every row's rule, strategy and priority.

| Rule | Condition (inventory fields unless stated) | Strategy | Rows |
| --- | --- | --- | --- |
| R1 | `necessity = TERMS_ONLY_NOT_A_PASSAGE` | RETAIN_PENDING_RIGHTS_REVIEW | 772 |
| R2 | file is a frozen projection input (D3), the formation-evidence supplement (D6), or a sprint-9c span or review `$.quotation` bound by `backend/test/sprint9cDiscovery.test.mjs` | ENGINEERING_BLOCKED | 140 |
| R3 | `necessity` is CODE_LITERAL_REVIEW_INDIVIDUALLY or LOCATOR_MISSING_TEXT_IS_THE_ONLY_ANCHOR, or there is no `sourceLocator` | HUMAN_EDITORIAL_REVIEW | 5 |
| R4 | `necessity = NOT_A_QUOTATION_PARAPHRASE_OR_LOCATOR_POSSIBLE` (project wording or a label that reproduces source wording) | HUMAN_EDITORIAL_REVIEW | 59 |
| R5 | a v1/v2 row already stores this occurrence's sha256 (`dependents` is non-empty) and the core occurs contiguously in the source | LOCATOR_AND_HASH_CANDIDATE | 73 |
| R6 | `necessity = WORDING_COMPARED_SHORTEN_TO_COMPARED_SEGMENT_OR_HASH_PLUS_DIFF` | REQUIRED_FOR_TEXTUAL_COLLATION | 152 |
| R7 | another occurrence with the same `coreSha256` is the group's canonical representative, **or** the core (at least 20 core characters) lies inside an approved `docs/knowledge/passages/*/span.txt` | CANONICAL_REFERENCE_CANDIDATE | 389 |
| R8 | `sourceLocator.contiguousInSource = false` | HUMAN_EDITORIAL_REVIEW | 59 |
| R9 | `necessity = LOCATOR_PLUS_HASH_WOULD_SERVE` | LOCATOR_AND_HASH_CANDIDATE | 146 |
| R10a | `necessity = SHORTEN_OR_LOCATOR_PLUS_HASH` and `nfcCodePoints > 40` | MINIMAL_EXCERPT_CANDIDATE | 67 |
| R10b | `necessity = SHORTEN_OR_LOCATOR_PLUS_HASH` (40 code points or fewer) | LOCATOR_AND_HASH_CANDIDATE | 120 |
| R11 | fallback | HUMAN_EDITORIAL_REVIEW | 0 |

**Totals by strategy** (unit: occurrences):

| Strategy | All | T1 | V1 | H1 | Files |
| --- | --- | --- | --- | --- | --- |
| RETAIN_PENDING_RIGHTS_REVIEW | 772 | 315 | 394 | 63 | 212 |
| LOCATOR_AND_HASH_CANDIDATE | 339 | 183 | 132 | 24 | 40 |
| MINIMAL_EXCERPT_CANDIDATE | 67 | 37 | 25 | 5 | 17 |
| CANONICAL_REFERENCE_CANDIDATE | 389 | 242 | 129 | 18 | 54 |
| REQUIRED_FOR_TEXTUAL_COLLATION | 152 | 62 | 72 | 18 | 8 |
| HUMAN_EDITORIAL_REVIEW | 123 | 70 | 44 | 9 | 32 |
| ENGINEERING_BLOCKED | 140 | 79 | 53 | 8 | 30 |
| **All** | **1,982** | **988** | **849** | **145** | |

### Why the rules are ordered this way

- **R1 comes first.** A name or term sequence is not a passage, so no remediation is proposed. That does not mean nothing would block a change: the engineering bindings still apply per row. 308 occurrences sit under D3, D6 or the S9C bindings (D3 211, D6 70, S9C 27; the three file sets are disjoint). Only 140 of them are ENGINEERING_BLOCKED; the other 168 are R1 RETAIN (D3 142, D6 14, S9C 12). Of the 27 `sprint9cDiscovery.test.mjs` rows, 15 are ENGINEERING_BLOCKED and 12 are RETAIN. These blockers are listed in each row's `blockers` and `dependentChecks`, so a later decision to act on a term row still sees them. Whether such sequences need any action is the rights review's question (C2), not a classification fact. R1 also catches 24 term-only v2 excerpts that have dependent v2 rows; those rows keep their hash either way.
- **R2 comes before every actionable strategy.** If any byte of the file changes, a check outside the research scope fails. Projection trust ignores `frozenOverrides`, a backend test binds the supplement by sha256, and the sprint-9c backend test binds both the span digest and the requirement that the quotation lies inside the span. Research tooling cannot act on these rows until a backend change is authorised. `strategyIfUnblocked` records what the rest of the ladder would give: LOCATOR_AND_HASH 83, HUMAN_EDITORIAL_REVIEW 40, CANONICAL_REFERENCE 16, MINIMAL_EXCERPT 1.
- **R3 and R4 cover rows a tool should not decide.** These are code literals, a text with no locator, and project wording that reuses source wording. Rewording project text is an editorial act, not a substitution.
- **R5 comes before R6.** The 72 `MAJOR_STAR_COMPARISON_MATRIX.json` `comparisonEvidence[].exactQuote` rows sit in a "matrix" file, so the inventory marks them WORDING_COMPARED. But v1 already stores their hash, and v2 `t1-batch-1` and `t1-batch-2` already record an offset of the quote in its cited line, under two different conventions (§4). They are the only 72 occurrences with any recorded source offset. Their comparison is cross-language agreement with a governing Qing text (`relationToGoverning`), not same-language wording collation, so locator + hash + offset preserves them. The one other R5 row is a v2 excerpt in `knowledge-wave-3/supporting/coverage-model.example.json`.
- **R6 comes before R7.** A comparison row needs its own compared text (or a hash plus a diff of at most 15 characters, the v2 convention), even when the same text is quoted elsewhere. R6 inherits the inventory's file-name-based comparison rule, so each R6 row carries HUMAN_REVIEW to confirm that wording, rather than meaning, is what is compared.
- **R7 comes before R8 to R10.** When a text is itemised more than once, one copy (the canonical representative) keeps the anchor, and every other copy can point to it by `QR-` id and locator.
  - The canonical representative is chosen by: has a v1/v2 dependent row, then STRUCTURED_SOURCE_FIELD, then contiguous in the source, then a locator in place, then attribution strength, then file, loc and range start.
  - 51 occurrences are copies of an approved claim span (`approvedSpanCopyOf`, 21 spans). Only 38 of them are R7; the other 13 matched an earlier rule (R1 7, R4 2, R6 2, R3 1, R2 1). For the 38 R7 rows the reference target is the span, not a research copy. 32 of the 51 are their group's canonical representative, and 24 of those are R7 (self-canonical, so the span is their only reference target).
  - Of the 389 R7 targets, 114 are canonical copies inside ENGINEERING_BLOCKED files. The reference still works, because the canonical text stays where it is.
- **R8.** The text is not one contiguous source passage: it is joined fragments, an ellipsis or an OCR divergence. A hash of the repo text matches no source span, so locator + hash cannot be re-verified. A human must set the boundaries.
- **R9 and R10.** These follow the inventory's necessity assessment. The 40-code-point split in R10 is the same threshold OPTIONS.md (b) uses for its prose scope. Below it, shortening gains little over locator + hash.

## 3. Evidence dependencies and checks

The inventory's `dependents` (127 rows: 72 v1, 55 v2) are matched by location. From those row ids I followed every later file that stores the same row:

| Row file | Rows matched | Binding | What a replacement does |
| --- | --- | --- | --- |
| `source-reproducibility-v1/SCRATCH_ROW_INVENTORY.json` | 72 | TEXT_RECOUNT | D7: `counts.mjs` reports "matrix quote changed" |
| `source-reproducibility-v2/SOURCE_REPRODUCIBILITY_MATRIX.json` | 72 | HASH_ONLY | survives |
| `source-reproducibility-v2/t1-batch-1` (rows 1–36), `t1-batch-2` (rows 37–72) | 36 + 36 | HASH_AND_SOURCE_OFFSET | survives; these are the only recorded source offsets (conventions differ, §4) |
| `source-reproducibility-v2/supporting-scratch/SUPPORTING_SCRATCH_ROWS.json` | 55 | TEXT_RECOUNT | D8: the excerpt-vs-`quoteSha256` comparison fails (with `null` it is skipped silently) |
| `source-reproducibility-v2/SUPPORTING_SCRATCH_INVENTORY.json` | 55 | HASH_ONLY | survives |
| `source-reproducibility-v3/qing-excerpts/EXCERPT_INDEX.json` | 55 | HASH_ONLY | survives (`counts.mjs:265` hashes v2 `quote`, which is null for T1/V1/H1) |
| `source-reproducibility-v3/source-review-update/COPYRIGHTED_ROW_REGISTRY.json` | 53 | HASH_ONLY | survives (`counts.mjs:74` compares with the v2 inventory). The 2 v2 quote rows absent here (`PRF:$.knobs[22].sources[1]`, `SEM:$.stars[7].relations[1].sources[0]`) are outside its MISSING_SOURCE scope. This is consistent, not a gap. |

Every v2 row hash and the v1 hash for each dependent were checked against the occurrence `sha256`: there were no mismatches. Other hash coincidences are not dependencies, and they are excluded:

- 16 `citedLinesSha256` values equal an occurrence hash because the quotation is the whole cited source line. They are checked against the scratch source, not against repo text.
- sprint-9c `sourceDigest` equals one occurrence. It is covered by the S9C checks below.

**Check vocabulary** (`dependentChecks`; unit: occurrences):

| Check | Rows | Breaks on replacement? |
| --- | --- | --- |
| D1_FROZEN_HISTORY (`validate-research.mjs`, frozen scope) | 1,982 | yes, unless `frozenOverrides` + `policyChanges` |
| V3_QR_COUNTS_RELOCATE (`quotation-rights/counts.mjs` check 2, run by the v3 validator's SELF_CHECKS) | 1,982 | yes |
| D3_PROJECTION_TRUST (`researchInputs.js` `assertFrozen`; 27 inputs hold occurrences) | 211 | yes; a backend change is needed |
| D6_BACKEND_SUPPLEMENT_BINDING (`formationIntegration.test.mjs`) | 70 | yes |
| S9C_BACKEND_TEST_SPAN_DIGEST / S9C_BACKEND_TEST_QUOTATION_IN_SPAN (`sprint9cDiscovery.test.mjs`, `crossReview.js` `spanContains`) | 3 / 24 | yes |
| D7_V1_RECOUNT | 72 | yes (frozen validator, not run by CI; a replay fails) |
| D8_V2_SUPPORTING_RECOUNT | 55 | yes (same) |
| D4_WAVE2_NONEMPTY (`wave2-integrity.mjs:69`) | 83 | only if the field is emptied |
| D5_AUDIT_NONEMPTY (`audit-integrity.mjs:139, 155, 190, 204`) | 141 | only if the field is emptied |
| V2_MATRIX_HASH, V2_T1_BATCH_HASH, V2_SUPPORTING_INVENTORY_HASH, V3_EXCERPT_INDEX_HASH, V3_COPYRIGHTED_ROW_REGISTRY_HASH | 72, 72, 55, 55, 53 | no (hash only) |

`wholeField` records whether the occurrence spans the whole trimmed field. In 148 rows it is the whole of a D4/D5-required field, so those rows carry `CI_NONEMPTY_PLACEHOLDER_REQUIRED`: a placeholder string, never `null`.

**Projection inputs.** These are the files listed in `KNOWLEDGE_RECORD_INDEX.json` `recordFiles` (32), the six supporting-adapter files and the three Wave 3 formation files. That makes 41 inputs, of which 27 hold occurrences (211 rows), matching OPTIONS.md D3.

## 4. Per-row assessments

- **`essentialToClaim`** (unit: occurrences):

  | Value | Rows | Meaning |
  | --- | --- | --- |
  | NOT_A_PASSAGE | 772 | |
  | ILLUSTRATIVE | 567 | analysis prose |
  | ANCHOR_ESSENTIAL_TEXT_NOT | 294 | a locator field; the anchor matters, not the wording |
  | WORDING_ESSENTIAL | 152 | |
  | HASH_ANCHOR_ESSENTIAL | 103 | a v1/v2 row holds the hash |
  | NOT_A_QUOTATION | 91 | |
  | CODE_LITERAL | 2 | |
  | TEXT_IS_ONLY_ANCHOR | 1 | |

- **`locatorPlusHashPreserves`:**

  | Value | Rows |
  | --- | --- |
  | YES | 1,064 |
  | YES_HASH_STORED | 115 |
  | PARTIAL_LOCATOR_AMBIGUOUS (`exactMatchesInSource > 1`) | 215 |
  | PARTIAL_LOCATOR_AMBIGUOUS_HASH_STORED | 12 |
  | NO_NOT_CONTIGUOUS | 441 |
  | NO_COMPARISON_NEEDS_DIFF | 133 |
  | NO_SOURCE_LOCATOR | 2 |

  Without source character offsets (1,910 rows), even YES needs the offsets to be recovered before a hash-only text can be re-verified (OPTIONS.md C-3).
- **`shorterSpan`:**

  | Value | Rows | Meaning |
  | --- | --- | --- |
  | NOT_APPLICABLE_TERMS | 772 | |
  | POSSIBLE_UP_TO_15 | 956 | a span of at most 15 NFC code points, the v2 diff convention (`source-reproducibility-v2/CONTRACT.md:47`) |
  | COMPARED_SEGMENT_OR_DIFF_UP_TO_15 | 210 | |
  | ALREADY_WITHIN_15 | 44 | |

  Choosing *which* span carries the argument is an editorial decision, so `offsets` is always null. This is a length bound, not a finding that any span is legally safe.
- **`sourceOffsets`:** MISSING 1,910; RECORDED 72 (the v1 T1 rows). The two recording files use different conventions, and neither is a plain character offset into the raw source line that can be used without stating its convention:
  - t1-batch-1 (rows 1–36) `quoteSpan.prefixChars`: the length of the **whitespace-stripped** cited-line text before the quote (its `meta.quoteSpanMeans`).
  - t1-batch-2 (rows 37–72) `normalisation.quoteOffsetInLine`: an offset in the **unstripped** cited line, recorded beside `lineLength`. t1-batch-2 does not state the unit or base.
  - Migration tooling must convert both to one stated convention before relying on them. The repo-side offsets (`range`, UTF-16 in the NFC string) are present for every row.

## 5. Blockers

Every row has three blockers:

- `OWNER_DECISION_OD01`
- `RIGHTS_UNKNOWN`
- `FROZEN_OVERRIDE_REQUIRED`

1,123 rows that are not in Markdown files also have `NON_MARKDOWN_EVIDENCE_POLICY` (`scripts/research/README.md:128-131`: non-Markdown evidence must use an addendum).

Other blockers (unit: occurrences):

| Blocker | Rows |
| --- | --- |
| SOURCE_OFFSETS_MISSING | 1,910 |
| ATTRIBUTION_NOT_IN_PLACE | 642 |
| LOCATOR_NOT_CONTIGUOUS | 441 |
| LOCATOR_NOT_IN_PLACE | 374 |
| HUMAN_REVIEW | 347 |
| LOCATOR_AMBIGUOUS | 256 |
| D3_PROJECTION_TRUST | 211 |
| CI_NONEMPTY_PLACEHOLDER_REQUIRED | 148 |
| D7_V1_RECOUNT | 72 |
| D6_BACKEND_SUPPLEMENT_BINDING | 70 |
| EDITORIAL_SPAN_SELECTION | 67 |
| CODE_BEHAVIOUR | 57 |
| D8_V2_SUPPORTING_RECOUNT | 55 |
| S9C_BACKEND_TEST_QUOTATION_IN_SPAN | 24 |
| S9C_BACKEND_TEST_SPAN_DIGEST | 3 |
| NO_SOURCE_LOCATOR | 2 |

Git history (D10) retains any earlier text whatever happens. It is noted in the header, not per row.

## 6. Priorities

Priority orders the work for migration tooling **once the owner has decided OD-01**. It is not a rights ranking.

| Priority | Rule | Rows | Content |
| --- | --- | --- | --- |
| P1 | Actionable strategy (LOCATOR_AND_HASH, MINIMAL_EXCERPT, CANONICAL_REFERENCE) on PROSE_OR_VERSE that is over 80 code points or not attributed in place | 80 | LOCATOR_AND_HASH 41, CANONICAL_REFERENCE 31, MINIMAL_EXCERPT 8; 35 files, 5,215 code points |
| P2 | Otherwise: actionable on non-term text over 40 code points, or any PROSE_OR_VERSE over 40 code points under review or collation | 475 | CANONICAL_REFERENCE 180, LOCATOR_AND_HASH 121, REQUIRED_FOR_TEXTUAL_COLLATION 68, MINIMAL_EXCERPT 59, HUMAN_EDITORIAL_REVIEW 47 |
| P3 | All other actionable, review or collation rows | 515 | LOCATOR_AND_HASH 177, CANONICAL_REFERENCE 178, REQUIRED_FOR_TEXTUAL_COLLATION 84, HUMAN_EDITORIAL_REVIEW 76 |
| P4 | Waiting on the rights review or a backend change | 912 | RETAIN_PENDING_RIGHTS_REVIEW 772, ENGINEERING_BLOCKED 140 |

`rank` (1 to 1,982) orders the rows by priority, then by `nfcCodePoints` descending, then by `id`. Ranks 1 to 4, 6 and 8 are `evidence-integration/vietnamese-reacquisition.json` V1 snippets (116 to 236 code points, all LOCATOR_AND_HASH).

## 7. Status vocabulary

Every row lists the states that hold, and they are never merged:

- **Always:** `EVIDENCE_AVAILABLE` (hash, range and locator are in the inventory), `OWNER_DECISION_NEEDED` and `RIGHTS_UNCERTAIN`.
- **Also, on rows carrying HUMAN_REVIEW:** `HUMAN_REVIEW_NEEDED`.
- **No row:** `ENGINEERING_READY`, because OD-01 and frozen-file authorisation come first.
- **`RELEASE_AUTHORIZED`:** NO everywhere.

## 8. Limits

- Every classification input (`purpose`, `textKind`, `attribution`, `necessity`, `locatorPresent`) is the inventory's rule-based AI assessment. The ladder adds structure, not judgement. A reviewer can disagree with a rule, and `counts.mjs` will show the effect.
- The REQUIRED_FOR_TEXTUAL_COLLATION boundary (R6) is file-name based and coarse.
- Canonical-reference targets assume the canonical copy stays. If the owner later removes it, the reference falls back to its locator and hash.
- Approved-span containment is by core characters (letters and digits). Punctuation differences are ignored.
- Fragment references in `audit-integrity.mjs` (`unknown reference fragment`) were not mapped to occurrences. A rewrite of a Markdown heading quoted as a fragment target would also need checking.
- I re-checked inventory inconsistencies only where the matrix depends on them: dependent-row hashes, the 27/211 projection figures, and the in-memory re-hash of every occurrence. All agree.
