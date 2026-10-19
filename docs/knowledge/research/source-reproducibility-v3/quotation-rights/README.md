# Quotation rights: scope and usage review (Agent C, P1)

This directory reviews where T1, V1 and H1 text is quoted in the committed research packets. **This is not legal advice, and length alone does not decide infringement.** It records the facts (purpose, amount, attribution, necessity, duplication) and the options; the owner decides (OD-01).

- **No T1, V1 or H1 text is stored here.** Every occurrence is identified by file, JSON path or line, range, sha256 and lengths.
- **No frozen file was edited, and no git command was run.**
- A text match is a reproducibility fact only. It is not authenticity, corroboration, interpretation, expert approval, runtime authorization or release permission. Nothing here is `SOURCE_VERIFIED`.

## Files

| File | Content |
| --- | --- |
| [QUOTATION_INVENTORY.json](QUOTATION_INVENTORY.json) | Header: method, vocabulary, source text-layer identities, totals, `bySource` / `byPacket` / `byFile` aggregates, the v2 reconciliation, and counts of excluded short, title-only and ASCII-only runs. Then `occurrences`: 1,982 rows, one per line. |
| [OPTIONS.md](OPTIONS.md) | Facts and options (a) to (d), dependencies D1 to D10, scopes, effort, and questions for the owner |
| [counts.mjs](counts.mjs) | Read-only rescan and check (see "Checks") |

## What an occurrence records

- **Identity.**
  - `id`: `QR-` + sha256(`file|loc|range|source`), first 12 hex digits.
  - `file` and `packet`.
  - `loc`: a JSON path, or `L<n>` for a line.
  - `line`, `isJsonKey`, `fieldKey`.
  - `range`: UTF-16 offsets inside the NFC string at that location.
- **Source:** `T1`, `V1` or `H1`; `alsoMatches` lists other sources matching at the same place.
- **Detection:**
  - `STRUCTURED_SOURCE_FIELD`: a quotation-like field whose object names the source. The whole field is the occurrence, the same convention as v2's `quoteSha256`.
  - `TEXT_RUN`: a run in which every 12-core-character window is in the source text layer.
  - `RELAY_OF_ITEMISED_TEXT`: a further exact copy of an itemised text.
- **Lengths:** `nfcCodePoints`, `coreChars` (letters and digits only), `words`.
- **Hashes:** `sha256` of the NFC occurrence and `coreSha256`. `matchedCoreCharsInSource` and `shareOfSourceCore` give the amount.
- **`sourceLocator`:**
  - `contiguousInSource` is true when the whole occurrence core occurs exactly in the source core, found by exact search: 1,539 occurrences. 441 are false and 2 have no locator.
  - `exactMatchesInSource` counts the exact matches. It is above 1 for 256 occurrences.
  - `scratchLine` and `pdfPage` give the first exact match (`basis: FIRST_EXACT_MATCH_OF_WHOLE_CORE`). With no exact match, they give the first source occurrence of the first matched window (`FIRST_OCCURRENCE_OF_FIRST_MATCHED_WINDOW`), which is a lead only.
  - No character offsets are recorded.
- **Rule-based assessments** (AI, not human review):
  - `purpose`: LOCATOR_EVIDENCE, COMPARISON, ANALYSIS, PROJECT_WORDING, IDENTITY_LABEL, TEXT_FILE_CONTENT or CODE_OR_TEST_LITERAL;
  - `textKind`: PROSE_OR_VERSE, SHARED_WITH_OTHER_SOURCE or TERM_OR_NAME_SEQUENCE;
  - `quoteContext`, `attribution`, `locatorPresent`, `necessity`, `packetEvidenceLayer`.
- **Links:**
  - `duplicates`: the same text elsewhere.
  - `dependents`: v1/v2 rows that store this occurrence's hash.

## Results

**Scope.**

- 1,823 files under `docs/knowledge/research/` were scanned, excluding this wave (`source-reproducibility-v3/`).
- 254 files in 53 packets hold itemised occurrences.
- `source-reproducibility-v1` and `source-reproducibility-v2` hold none, apart from one 17-character name sequence in the v2 supporting-scratch README.

| Source | Occurrences | Distinct | Code points | Words | Distinct source core reproduced | …prose or verse only |
| --- | --- | --- | --- | --- | --- | --- |
| T1 | 988 | 585 | 41,076 | 8,702 | 18,855 / 347,955 (5.42%) | 14,297 (4.11%) |
| V1 | 849 | 446 | 31,622 | 6,931 | 11,752 / 272,566 (4.31%) | 9,150 (3.36%) |
| H1 | 145 | 86 | 5,407 | 1,175 | 2,438 / 192,084 (1.27%, of the web excerpt) | 841 (0.44%) |
| **All** | **1,982** | **1,111** | **78,105** | **16,808** | | |

"Distinct" counts by `coreSha256`, the hash of the letters and digits, lower-cased. Counted by exact NFC `sha256` instead, there are 1,229 distinct texts (T1 658, V1 484, H1 92). v2's 48 is a count by NFC sha256; on that subset both counts give 48. Both counts are in `totals`, and `distinctTextsExactNfc` is in each aggregate.

**Largest packets** (by core characters summed over occurrences):

| Packet | Occurrences | Core chars | Prose/verse occurrences |
| --- | --- | --- | --- |
| knowledge-wave-2 | 539 | 18,076 | 332 |
| full-knowledge-audit | 263 | 7,113 | 154 |
| knowledge-wave-3-1/major-stars | 176 | 6,199 | 155 |
| evidence-integration | 173 | 5,363 | 129 |
| vietnamese-source-verification | 141 | 4,308 | 104 |
| knowledge-wave-3/supporting | 116 | 3,464 | 64 |
| sprint-9c/reviews | 83 | 1,419 | 13 |

**Largest files:**

| File | Occurrences | Core chars |
| --- | --- | --- |
| `knowledge-wave-2/FORMATION_EVIDENCE_DELTA.json` | 129 | 4,735 |
| `evidence-integration/vietnamese-quote-audit.json` | 119 | 3,345 |
| `knowledge-wave-3-1/major-stars/MAJOR_STAR_COMPARISON_MATRIX.json` | 101 | 3,255 |
| `…/MAJOR_STAR_COMPARISON_MATRIX.md` | 72 | 2,873 |
| `full-knowledge-audit/FORMATION_AUDIT.md` | 98 | 2,624 |

The largest single occurrences are listed in OPTIONS.md §1. Every packet and file has its own `largest` list in the inventory.

**Purpose and necessity.**

- **Purpose:** LOCATOR_EVIDENCE 410, COMPARISON 265, ANALYSIS 902, PROJECT_WORDING 192, IDENTITY_LABEL 86, TEXT_FILE_CONTENT 70, CODE_OR_TEST_LITERAL 57.
- **Necessity** (rule-based):

  | Assessment | Occurrences |
  | --- | --- |
  | TERMS_ONLY_NOT_A_PASSAGE | 772 |
  | SHORTEN_OR_LOCATOR_PLUS_HASH | 567 |
  | LOCATOR_PLUS_HASH_WOULD_SERVE | 324 |
  | WORDING_COMPARED_SHORTEN_TO_COMPARED_SEGMENT_OR_HASH_PLUS_DIFF | 225 |
  | NOT_A_QUOTATION_PARAPHRASE_OR_LOCATOR_POSSIBLE | 91 |
  | CODE_LITERAL_REVIEW_INDIVIDUALLY | 2 |
  | LOCATOR_MISSING_TEXT_IS_THE_ONLY_ANCHOR | 1 |

**Not itemised, but counted in the inventory:**

- 4,976 runs of 12 to 19 core characters outside a quotation context: T1 2,480, V1 1,593, H1 903. These are mostly names.
- 134 runs that consist only of a source title or author name.
- 380 runs that contain only ASCII (H1 web chrome, code).
- 16 T1/V1-attributed `excerpt` fields in `knowledge-wave-3/temporal/TEMPORAL_MATRIX.json` that begin "(paraphrase)", listed in `structuralFieldsExcluded`. These are the project's own paraphrases, not source text.

### Reconciliation with v2 (OD-01)

v2 reported 55 T1/V1 `excerpt` occurrences in the frozen `knowledge-wave-3/supporting/` JSON, 48 distinct and all over 15 NFC code points (`supporting-scratch/README.md:239`, `HUMAN_VERIFICATION_QUEUE.md:14`).

**This inventory:**

- 55 occurrences, 48 distinct, all 55 over 15 code points.
- All 55 v2 `quoteSha256` values are occurrences here.
- Every v1 T1 row hash (72) is also an occurrence. These are the `MAJOR_STAR_COMPARISON_MATRIX.json` `exactQuote` fields.
- Together, 127 v1/v2 rows depend on text held in these frozen files (`dependents`).

**Relays of the 48 excerpts.** I used v2's method: 16-code-point prefix hits.

| File | Hits | v2 figure |
| --- | --- | --- |
| Wave 2 `SUPPORTING_STAR_INVENTORY.json` | 20 hits, 11 distinct excerpts | 11 distinct (agrees) |
| `OPERAND_TERMINOLOGY_COLLATION.json` | 3 | 3 (agrees) |
| `OPERAND_TERMINOLOGY_COLLATION.md` | 3 | 3 (agrees) |
| The 4 Wave 3 supporting Markdown files together | 80 | 61 (differs) |

The Markdown difference breaks down as SUPPORTING_STAR_SEMANTICS.md 57, PROFILE_COMPATIBILITY.md 12, BRIGHTNESS_PROVENANCE.md 10 and TU_HOA_VARIANT_MATRIX.md 1. v2 does not record its exact counting rule, so I could not find the cause of the difference.

**OD-01 scope:** 55 of the 1,982 occurrences. The same kind of text is also quoted in Wave 2, the full-knowledge audit, Wave 3.1, evidence-integration, vietnamese-source-verification, sprint 9c and many batch packets.

## What the repository already says about T1/V1/H1 use

Quoted exactly. These are repository policy texts, not source text.

- **`docs/knowledge/sources.json`.** These entries have no license, permission or usage field. The owner's notes concern identity and edition, not reuse rights.
  - T1:
    - `thai-thu-lang-tan-bien` `copyrightNotes` (line 55): "Không chép nguyên văn."
    - `verificationNotes` (line 54) begins "Chủ dự án chấp nhận PDF 277 trang tuvithuchanh.com làm bản đối chiếu đang dùng (2026-10-12)."
    - The edition `tan-bien-retypeset-277-cover-1956` has `authenticationScope: "digital_file_accepted_as_working_text"` (line 283). This is an identity scope, not a reuse grant.
  - V1: `vu-tai-luc-toan-thu` `copyrightNotes` (line 38): "Không chép nguyên văn. Bản scan trên mạng không được dùng làm ấn bản đã kiểm."
  - H1: `nguyen-phat-loc-ham-so` `copyrightNotes` (line 80): "Không chép nguyên văn."
- **`source-reproducibility-v2/CONTRACT.md:47`:** "No copyrighted T1 text goes into the repository. Store only quote hashes, locators and short normalised diffs. A diff must not reproduce a T1 passage of more than 15 characters." (Markdown emphasis removed.) The rule postdates the packets inventoried here.
- **`source-reproducibility-v3/CONTRACT.md:14`:** "T1, V1 and H1 text is never committed." (Markdown emphasis removed.)
- **`source-reproducibility-v1/SOURCE_REFERENCE_REGISTRY.json:182`** (T1 `rights`): "Copyrighted modern book. sources.json copyrightNotes: Không chép nguyên văn. No T1 text is added by this packet."
- **`B3_TUVI_S9C_VERIFIED_SOURCES_19.json:343`** `quotePolicy`: "Short exact anchored quotations only, preserve the original source reference and URL; do not copy entire copyrighted articles."
- **`docs/engineering/KNOWLEDGE_PROJECTION_CONTRACT.md:239`:** "The recorded `excerpt`, a source quotation, is never copied." Line 241 describes withholding of Han runs only, so Vietnamese T1/V1/H1 wording is outside that mechanism.
- **`scripts/research/README.md`:**
  - :62: an authorised change to a frozen file needs "Separate authorization first. Then add `frozenOverrides[…]`…".
  - :68: "`policyChanges` and `frozenOverrides` are declarations visible in the diff and the step summary. They are not cryptographic authorization."
  - :128-131: "A documentation-only Markdown correction needs an exact `frozenOverrides` hash… Non-Markdown evidence must use an addendum."
- **Per-packet `rights` statements.** Many batch packets carry statements such as "No bulk text or quotation retained…" (batch-2 `comparisons.json:32`) or "Original bounded note and precise locator; no quotation or full body retained; permissions unknown" (batch-3 `comparisons.json:27`). In batches 2, 3 and 4 the itemised occurrences are almost all name sequences in `knowledge-records.json` and dossiers: 1, 0 and 0 prose or verse occurrences, and none in a quotation context. These statements and the inventory are not in conflict there.
- **Packets with many prose quotations.**
  - `evidence-integration/comparison-supplements.json:28` says "…modern Vietnamese works quoted in bounded excerpts only".
  - `vietnamese-source-verification/VALIDATION.md:42` says "Quotes are short."
  - The inventory finds 129 and 104 prose or verse occurrences in those packets, the longest 236 and 186 code points.
- **Archived prompts.** `docs/archive/prompts/B3_TUVI_SOURCE_DISCOVERY_39.md:141-144` has a "Phạm vi và bản quyền" section about modern websites. `docs/archive/prompts/CURSOR_PROMPT.md:17` says not to add copyrighted full-book bytes to git.

## Outside this inventory

I ran one awareness scan with the raw detector: runs of 20 or more core characters, unfiltered and not clustered. The results are counts only and are not itemised. Like the packets above, these paths are inside `frozenScope` or are canonical or backend files. Several are bound by sha256 pins, so changing them would be a claim or approval change, which is not only a research edit.

| Path | Runs of 20+ core characters | Files |
| --- | --- | --- |
| `docs/knowledge/passages/*/span.txt` (approved claim spans) | 83 (T1 62, V1 9, H1 12) | 23 |
| `docs/knowledge/reviews/` | 230 (T1 159, V1 27, H1 44) | 81 |
| `docs/knowledge/interpretation-claims.json` | 13 | 1 |
| `scripts/research/research-ci.config.json` `claimPins` | 13 | 1 |
| `pilotClaims.json`, `combination-source-matrix.json` and others in `docs/knowledge/` | 38 | 4 |
| `backend/src/data` (`combinations.json`, `formulaV1.mjs`, legacy meanings) | 33 | 4 |
| `docs/archive/` | 17 | — |
| `docs/engineering/` | 1 | 1 |
| `frontend/src` (constants) | 7 | 2 |
| `docs/knowledge/decisions`, `docs/knowledge/interpretation-decisions` | 0 | — |

## Checks (counts.mjs)

`node docs/knowledge/research/source-reproducibility-v3/quotation-rights/counts.mjs` writes nothing. It exits 1 on any disagreement.

1. Recounts totals and the per-source, per-packet and per-file aggregates, and the duplicate counts, from the rows. It also recomputes each row's `id` and `dependents`, and checks that the 127 v1/v2 quote rows all map to occurrences.
2. Re-locates every occurrence in the repo by path or line and range. It re-hashes the text and re-measures code points, core characters and words. It re-hashes every listed file (LF).
3. **Structural completeness.** Every quotation-like JSON field in the research tree whose object names T1/V1/H1 must be itemised, or be listed as a paraphrase exclusion.
4. **Relay completeness.** Every further exact occurrence of an itemised text of 20 or more core characters must be itemised in that place.
5. **Leak check.** No itemised text, as a 16-code-point window or a 20-core window, may appear in this directory. Source titles and author names are blanked first.
6. **Full re-detection,** with `B3_SCRATCH=<session scratch root>`. It checks the three text-layer hashes, re-runs the detector over the whole research tree, and requires the stored inventory (header aggregates and all rows) to equal the fresh result.

Check 1 also recomputes `reconciliationWithV2` from the rows and the committed v2 rows.

Without the scratch text layers, short runs below the threshold cannot be re-derived. Checks 1 to 5 still run. Changes to the source-dependent fields (`shareOfSourceCore`, `sourceLocator`, `alsoMatches`, `matchedCoreCharsInSource`, the coverage figures, and the `sources` hashes and sizes) are caught only with `B3_SCRATCH` set, by check 6.

**Mutation test** (in memory, scratch `mutate.mjs`). Each mutation was detected:

| Mutation | Problems reported |
| --- | --- |
| Drop a structured row | 9 |
| Drop a relay row | 6 |
| Wrong hash | 4 |
| Wrong total | 1 |
| Wrong range | 2 |

## Limits

- **The detector is lexical.** A run is a sequence of 12-character windows found anywhere in the source layer, not necessarily contiguously. `contiguousInSource` records which, by exact search.
  - Paraphrases, translations and OCR-damaged quotations below the window size are not detected.
  - Generic phrasing of 12 or more letters can match by chance, which is why the 20-character threshold applies outside quotation contexts.
- **Classification is rule-based.** `purpose`, `textKind`, `attribution`, `locatorPresent` and `necessity` come from keys, file names and nearby text.
  - `locatorPresent` is permissive: JSON context includes the parent objects.
  - SHARED_WITH_OTHER_SOURCE and PROSE_OR_VERSE both include Sino-Vietnamese readings of classical verse that the modern books quote. The packets' own `evidenceLayer` (for example `T1_QUOTED_VERSE` vs `T1_AUTHORED`) is copied into `packetEvidenceLayer` where present.
- **Coverage is an estimate.** `distinctSourceCoreCharsReproduced` maps each window to its first occurrence in the source.
- **H1 shares are shares of the scratch web-excerpt page.**
- **The source text layers live in the session scratch only.** V1 and H1 have no source-registry entry. If the scratch is lost, check 6 cannot run until the layers are re-acquired.
- **Overlap within a string.** Different sources overlapping in one string are merged into one occurrence. A relay can overlap a longer run, so the summed totals count some characters twice; the distinct-coverage figures do not.

## Evidence receipt

**Commands.** No git command was run.

```
node <scratch>/sv3/C/scan.mjs [root]          # exploratory candidate scan; also the out-of-tree awareness counts
node <scratch>/sv3/C/build2.mjs               # only writer of QUOTATION_INVENTORY.json (imports detect() from counts.mjs)
node docs/knowledge/research/source-reproducibility-v3/quotation-rights/counts.mjs                 # exit 0, problems []
B3_SCRATCH=<scratch> node docs/knowledge/research/source-reproducibility-v3/quotation-rights/counts.mjs   # exit 0, 1982 re-detected
node <scratch>/sv3/C/mutate.mjs               # 5 in-memory mutations, all detected
node <scratch>/sv3/C/recon.mjs                # v2 relay reconciliation (prefix hits)
sha256sum <inputs>                            # LF-normalised for repo files
```

`<scratch>` = `C:/Users/NCPC/AppData/Local/Temp/claude/D--Project-b3-tuvi/291a8a8d-767b-4a38-b536-843048b9d2f3/scratchpad`. Node v22.23.2.

**Scratch inputs.** Measurement only; never copied into the repo.

| sha256 | File |
| --- | --- |
| `7f1b3195cd2f96227dc881aa2f01046cf1f8ea3311cb4d7cec2ee35a39c1b024` | `<scratch>/sv2/t1/tb_pypdf_regenerated.txt` (T1, 10,414 lines) |
| `afb95d13d6b87a8f01878c00f188eb62c544ba71d0d45e369dc12d3855512d52` | `<scratch>/vn/vtl/vtl.u.txt` (V1) |
| `52c2ebd1532669aae9c0c32436afa932ff6c50d960241f34c070497f2b0ca0ff` | `<scratch>/vn/hs.nfc.txt` (H1) |

**Scratch scripts.** Not committed.

| sha256 | File |
| --- | --- |
| `5685cf0e7331895c1efaa2e8fb0ab9adb31ced9cfebd97f9cb548e2d9555859f` | `build2.mjs` |
| `1104ad056359aa365b6acd8a3d784d7ebaea115ce40c5c62029d01dcfb737e50` | `scan.mjs` |
| `3a065c903baf9fb5c95208a0ca9d9a66ce20915c3ee81c86f19c17f01db21ec6` | `mutate.mjs` |
| `3b995f63066b69dd6742b93d98fb27d07fe1467833b315ba96a7913405ea317a` | `recon.mjs` |

**Repo inputs** (sha256 of LF content):

| sha256 | File |
| --- | --- |
| `6916650181ebd10e3328b1fcd85d1bcf7fbfbc42a65761e96743a51291672aa8` | `docs/knowledge/research/source-reproducibility-v3/CONTRACT.md` |
| `57fbd35bbf8378d49a7b71a48aa10c4ece892d01212a63e3cde686b17c38c65b` | `docs/knowledge/research/source-reproducibility-v2/supporting-scratch/README.md` |
| `0eee7a9c49cf3f75cb26960bf9ce1b076322adc318b3086e3a13609120e4f3c5` | `docs/knowledge/research/source-reproducibility-v2/HUMAN_VERIFICATION_QUEUE.md` |
| `6fff0f5ef924d50a3e38e82d7983bb1c53d31066c7f26d56c35efb8be35f8467` | `docs/knowledge/research/source-reproducibility-v2/CONTRACT.md` |
| `311db7ab354eb070aa2066ddcdb55fecd33cd942d883dc1f09663e0f333e3478` | `docs/knowledge/research/source-reproducibility-v2/supporting-scratch/SUPPORTING_SCRATCH_ROWS.json` |
| `6b7cd63ddaece04a0baf29934f9b3380526198b339694302a438eb6068eebebc` | `docs/knowledge/research/source-reproducibility-v2/supporting-scratch/counts.mjs` |
| `72a795a9478a345675af0901d350977224e25b50024e101c1b37414baa37b5f7` | `docs/knowledge/research/source-reproducibility-v1/SCRATCH_ROW_INVENTORY.json` |
| `5a6e4caf83f3863b270b93d2c26a86639121de05b31153c91684ef9bc89e72ff` | `docs/knowledge/research/source-reproducibility-v1/counts.mjs` |
| `15749672a8a7781db4ae6c8ccbdf06f58fe0b78f268e71f5eaa396c62b503671` | `docs/knowledge/sources.json` |
| `bdca53d5401df88d51eabc2d7507bd8399355edfdae8ff5e03872fb2a123e0f2` | `scripts/research/README.md` |
| `245a82fd9b48bf93bb6e80fc1c185284a050eca0c27f934e6a25299a4ba2100b` | `scripts/research/research-ci.config.json` |
| `d1bb80e17e9ab68d13a956ef3dfce0ac7d7a4a628ee8590332bea617e254b02f` | `scripts/research/validate-research.mjs` |
| `4c9fba17052003277a900b52e3d9aa4da0087b23eef7bd024341d3c07033e3a2` | `scripts/research/wave2-integrity.mjs` |
| `976e801b9a9f7d4b43c3f8133a35c8c4c6824c44d874b7a093319bdd1b941c9b` | `scripts/research/audit-integrity.mjs` |
| `39d242a927e3d4066a50f6076b8749e6ca0870e978346478a31ddef5dd9dcffb` | `backend/src/knowledge/projection/researchInputs.js` |
| `b3d8b6e3d6287249c5b7f9a64a29a49e994ae3fa5421cef97df9284f10fb47b0` | `backend/src/knowledge/projection/wave3Supporting.js` |
| `b3d68689e7251fb65dbacd2650c22ceeeeee90f2fd51ec48f4d77e8ad5fb0c29` | `backend/test/formationIntegration.test.mjs` |
| `8fd056548c734249407002f55d2bc3dea5ea4459ffd0c141186d22014ce1705d` | `docs/knowledge/formation-engineering-integration.json` |
| `eccc9b66629f622454c724c226a0523528875d8bb5ddabc63a0a60ac83daa5a8` | `docs/engineering/KNOWLEDGE_PROJECTION_CONTRACT.md` |

The scanned research files are hashed one by one in `QUOTATION_INVENTORY.json` `byFile[*].fileSha256Lf`.

**Outputs** (sha256 of LF content):

| sha256 | File |
| --- | --- |
| `e8de1b2132a29da22d80958b465deb66768618c0e250c029b9766811807b9e71` | `QUOTATION_INVENTORY.json` |
| `677babc909d01e515a9b2340a59f5fb624af6f819129835b540d74c912100dfa` | `counts.mjs` |
| `fb9aa0c11d89fa5bfdecf816329e20933a9eaac4b5f553c78e798623ea99ba6f` | `OPTIONS.md` |
