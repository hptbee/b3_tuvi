# Quotation rights: options for the owner (Agent C, P1)

**This is not legal advice, and length alone does not decide infringement.** This file sets out facts and options; the owner decides. No option below has been carried out. No T1, V1 or H1 text appears here; occurrences are referred to by ID (`QR-…`) from [QUOTATION_INVENTORY.json](QUOTATION_INVENTORY.json).

## 1. The facts the options rest on

All figures come from `QUOTATION_INVENTORY.json`, and `counts.mjs` reproduces them.

| | T1 (Tân Biên) | V1 (Vũ Tài Lục) | H1 (Hàm Số web excerpt) | All |
| --- | --- | --- | --- | --- |
| Itemised occurrences | 988 | 849 | 145 | 1,982 |
| Distinct texts (by coreSha256) | 585 | 446 | 86 | 1,111 |
| Distinct texts (by exact NFC sha256) | 658 | 484 | 92 | 1,229 |
| NFC code points, summed over occurrences | 41,076 | 31,622 | 5,407 | 78,105 |
| Words, summed over occurrences | 8,702 | 6,931 | 1,175 | 16,808 |
| Distinct source text reproduced (core characters) | 18,855 of 347,955 (5.42%) | 11,752 of 272,566 (4.31%) | 2,438 of 192,084 (1.27%) | |
| …of which prose or verse (not term lists, not shared formula wording) | 14,297 (4.11%) | 9,150 (3.36%) | 841 (0.44%) | |
| Occurrences over 15 NFC code points | 966 | 830 | 132 | 1,928 |

The occurrences sit in 254 files across 53 packets of `docs/knowledge/research/`, excluding this wave. "Core characters" means letters and digits only. "Distinct" counts by `coreSha256`, the hash of the letters and digits, lower-cased. Counted by exact NFC `sha256` instead, there are 1,229 distinct texts (T1 658, V1 484, H1 92). v2's 48 is a count by NFC sha256; on that subset both counts give 48. The H1 share is a share of the scratch web-excerpt page, not of the whole book.

**What the text is used for** (rule-based AI classification, not human review):

| Purpose | T1 | V1 | H1 | All |
| --- | --- | --- | --- | --- |
| LOCATOR_EVIDENCE (a quotation field anchoring a claim to a locator) | 222 | 160 | 28 | 410 |
| COMPARISON (comparison, collation, variant or matrix files) | 154 | 86 | 25 | 265 |
| ANALYSIS (quoted or reused in research prose) | 445 | 386 | 71 | 902 |
| PROJECT_WORDING (meaningVi, approved wording and similar fields that reuse source wording) | 49 | 139 | 4 | 192 |
| IDENTITY_LABEL (name, title and formula labels) | 47 | 32 | 7 | 86 |
| TEXT_FILE_CONTENT (.txt prompts, raw .html captures) | 29 | 32 | 9 | 70 |
| CODE_OR_TEST_LITERAL | 42 | 14 | 1 | 57 |

**What kind of text it is:**

| Text kind | Occurrences |
| --- | --- |
| PROSE_OR_VERSE | 1,034 (in 106 files) |
| SHARED_WITH_OTHER_SOURCE: the same wording is also in another of T1/V1/H1, typically a Sino-Vietnamese reading of a classical verse | 447 |
| TERM_OR_NAME_SEQUENCE: lists of star, branch, palace or formation names | 501 |

**Attribution.** 481 occurrences are structured fields that name the source. 859 more name it nearby. In 140 the source is named only elsewhere in the file, in 103 only another of T1/V1/H1 is named nearby, and 399 have no source name anywhere in the file. Most of the 399 are term lists, relays and code literals.

**Duplication.** 1,347 occurrences repeat a text that is also itemised somewhere else, 1,276 of them in another file. This includes 80 `RELAY_OF_ITEMISED_TEXT` copies.

**Largest single occurrences.**

- **T1:**
  - `QR-f8d88ce3c654` (batch-34 `claim-impact.json`) and `QR-088971f3bcb1` (batch-36 `claim-risk-matrix.json`): 291 code points and 66 words each. They are copies of the approved claim span `docs/knowledge/passages/tu-phu-dong-cung/span.txt`.
  - `QR-9e718544bab9` (wave-2 `INTERPRETATION_METHOD_COMPARISON.md` L140): 148 code points.
- **V1:** `QR-9bc623332fad`, `QR-c8ce43121503` and `QR-70e1fb5f1581` (evidence-integration `vietnamese-reacquisition.json` `$.V2.snippets`): 228 to 236 code points each.

**The OD-01 subset.** v2 counted 55 excerpt occurrences, 48 of them distinct. This inventory reproduces both counts exactly, and every one of the 55 v2 `quoteSha256` values is an occurrence here. The OD-01 subset is therefore about 3% of what the research tree holds.

## 2. Dependencies that any change to frozen text would touch

These are mechanisms in the repository today. Each one was read in the file and line cited.

| # | Mechanism | Where | Files with occurrences | Effect if a quotation is removed or replaced |
| --- | --- | --- | --- | --- |
| D1 | Frozen-history check, base-anchored | `scripts/research/validate-research.mjs` (frozen scope `docs/knowledge/research`); `research-ci.config.json` `frozenScope` | all 254 | Any byte change fails unless `frozenOverrides["<path>"] = {sha256, reason, authorizedBy}` is added and declared in `policyChanges` (README:62). `applyOverrides` (validate-research.mjs:218) accepts this for an existing file of any type. |
| D2 | Policy text on overrides | `scripts/research/README.md:128-131` | — | "A documentation-only Markdown correction needs an exact `frozenOverrides` hash…", and "Non-Markdown evidence must use an addendum." Redacting a JSON evidence file is therefore a policy question for the owner; the validator code does not decide it. |
| D3 | Backend projection trust | `backend/src/knowledge/projection/researchInputs.js:91-109` (`loadFrozenTrust`, `assertFrozen`) | 27 projection inputs: 4 Wave 3 supporting JSON, Wave 2 `BRIGHTNESS_SOURCE_MATRIX.json` and `TU_HOA_STEM_TABLE.json`, Wave 3 `FORMATION_ADJUDICATION.json`, and 20 `knowledge-first-batch-*/knowledge-records.json` (211 occurrences) | Trust comes from evidence snapshots plus the frozen manifest. **`frozenOverrides` is not applied**, so an edited input throws `UNTRUSTED_FILE`. Accepting one needs a `backend/` change, which is outside research scope. |
| D4 | Wave 2 integrity check (CI current-state job) | `scripts/research/wave2-integrity.mjs:69` | `knowledge-wave-2/FORMATION_EVIDENCE_DELTA.json` (129) | Every `governingPassages[].excerpt` must be non-empty text. `null` fails; a placeholder string passes. |
| D5 | Audit integrity check (CI current-state job) | `scripts/research/audit-integrity.mjs:139, 203-204` | `full-knowledge-audit/KNOWLEDGE_GAP_REGISTER.json` (71) and `formation-evidence-supplement.json` (70) | `currentEvidence` and `passages[].incipit` must be non-empty text. A placeholder passes. |
| D6 | Backend test binding | `backend/test/formationIntegration.test.mjs:15`, with the binding at `docs/knowledge/formation-engineering-integration.json` `bindings.supplement.sha256` | `formation-evidence-supplement.json` | Changing the file fails the test until the bound sha256 is updated. |
| D7 | v1 recount | `source-reproducibility-v1/counts.mjs:59, 102`, spawned by `validate-source-reproducibility.mjs:71` | `knowledge-wave-3-1/major-stars/MAJOR_STAR_COMPARISON_MATRIX.json` | 72 v1 T1 rows hash `exactQuote` and re-find it on scratch lines. A change reports "matrix quote changed". Frozen packets' validators are not run by CI (README "Why only new packets run their own validators"), but a replay would fail. |
| D8 | v2 supporting recount | `source-reproducibility-v2/supporting-scratch/counts.mjs:61, 90, 107-109` | 5 Wave 3 supporting JSON | 55 rows compare the packet excerpt with `quoteSha256`. A placeholder fails the comparison. With `null`, the check is skipped silently, and so is the scratch re-find. |
| D9 | v2 matrix | `source-reproducibility-v2/build-matrix.mjs` | none directly | Reads v1 hashes only. The 72 T1 rows (`EXACT`, `quoteHashMatches: true`) keep their hashes, but re-verifying them needs the quote boundaries, not just the line (see C-3). |
| D10 | Git history | the repository | all | Rewriting a frozen file leaves the earlier text in Git history and in already-merged PRs. Removing it from history would mean rewriting history, which this wave does not consider. |

In the inventory, each occurrence's `dependents` field lists the v1/v2 rows that carry its hash: 127 rows, 72 in v1 and 55 in v2.

## 3. Options

The four options are not exclusive. For example, the owner could combine (d) for T1 with (c) for V1/H1, or apply (b) only to the largest prose quotations.

### (a) Keep as research quotation with attribution

- **Files affected:** none of the 254 change. One possible step is an addendum, a new versioned packet, that records each source's attribution and the research purpose per `QR-` ID.
- **Facts for the decision:**
  - The text is already in Git history and merged PRs.
  - 1,340 occurrences are attributed in place, either structurally or nearby.
  - 399 name no source in their file. Most of these are term lists, relays and code literals.
  - The purposes are research: locator evidence, wording comparison, analysis.
  - The amount: up to 5.42% of the distinct T1 text-layer core, 4.31% of V1, and 1.27% of the H1 excerpt page.
  - All three `sources.json` entries say "Không chép nguyên văn." ("do not copy verbatim"). This was the standing note when these packets were written; see README "What the repository already says".
- **Effect on reproducibility:** none. All v1/v2 rows keep their text and hash.
- **Engineering effort:** none for the frozen files. Optionally, one addendum packet with README, `validate*.mjs` and `*.test.mjs`, as CI requires for new packets.

### (b) Shorten to the minimum needed

- **Files affected, by scope** (scope figures from the inventory):

  | Scope | Occurrences | Files |
  | --- | --- | --- |
  | Prose or verse in a quotation context, over 40 code points | 331 | 29 (16 JSON, 13 MD) |
  | All prose or verse | 1,034 | 106 |

- **Effect on reproducibility:**
  - Every shortened occurrence gets a new sha256.
  - The 127 v1/v2 rows keep their old hashes. After shortening, those hashes would no longer match any repo text, so they stay valid only against the scratch or re-acquired source.
  - D7 and D8 fail for shortened rows.
  - For comparison rows (265), shortening to the compared segment preserves what was compared. For locator rows (410), a shortened quote still anchors the locator.
- **Engineering effort:** the same frozen-file path as (c), D1 to D8. On top of that, a per-quote editorial decision on the minimum span. Shortening does not avoid D3: 211 occurrences sit in projection inputs.

### (c) Replace the text with locator + hash through a separately validated addendum (frozenOverrides)

- **What it would take** (from the scripts/research README contract, read-only here):
  1. **C-1, the addendum packet.** A new versioned packet at the research root with README, `validate*.mjs` and `*.test.mjs`, frozen with `freeze-research.mjs`. For each replaced occurrence it records the `QR-` ID, file, path, range, sha256 and the source locator.
  2. **C-2, the rewrites.** Rewrite each affected frozen file. Each needs a `frozenOverrides` entry `{sha256, reason, authorizedBy}`, plus one `policyChanges` entry for the key `frozenOverrides`. D2 means the owner must explicitly authorise non-Markdown evidence edits (README:62, "Separate authorization first").
  3. **C-3, the locator precision.** `sourceLocator` gives the scratch line and PDF page.
     - For 1,539 occurrences the whole text occurs exactly in the source (`contiguousInSource: true`), and the line is the first exact match. In 256 of these the text occurs more than once (`exactMatchesInSource` > 1), so the line is only the first of several candidates.
     - For 441 occurrences (`contiguousInSource: false`, basis `FIRST_OCCURRENCE_OF_FIRST_MATCHED_WINDOW`) the text is not one contiguous source passage. For 2 more there is no locator. In both cases the line is only a lead.
     - A hash-only replacement that later agents can re-verify against the re-acquired PDF (Agent D, `t1-acquisition`) also needs the exact character offsets in the source line. v1 rows record the line only.
  4. **C-4, the placeholders.** Use a non-empty placeholder string, for example `"[withheld: QR-… sha256:…]"`, not `null`, so that D4 and D5 still pass.
  5. **C-5, the downstream fixes.** Owner or engineering work outside this research scope: D3 (backend projection trust ignores overrides), D6 (backend test binding), and D7/D8 (frozen v1/v2 recounts that would report the change).
- **Scopes and size:**

  | Scope | Occurrences | Files | Projection inputs (D3) | Notes |
  | --- | --- | --- | --- | --- |
  | OD-01 files only: Wave 3 supporting JSON+MD, Wave 2 `SUPPORTING_STAR_INVENTORY.json`, `OPERAND_TERMINOLOGY_COLLATION.json`/`.md` | 259 (188 not term lists) | 12 (7 JSON, 5 MD) | 4 | Touches D3, D8 |
  | Quotation-context prose or verse over 40 code points | 331 | 29 | 3 | Touches D3 to D8 |
  | All non-term quotation contexts | 853 | 102 | 4 | Touches D3 to D8; includes 24 `.txt` prompt files |
  | All non-term occurrences | 1,481 | 192 | 22 | Touches D3 to D8 |
  | Everything itemised | 1,982 | 254 | 27 | Touches D3 to D8; includes code and test literals and raw `.html` captures |

- **Effect on reproducibility:**
  - Hash anchors survive. The 72 v1 T1 rows and the 55 v2 rows already store the quote hash.
  - After replacement, the repo no longer holds the text needed to re-find a quote on its cited line. Re-verification then needs the out-of-repo source plus exact offsets (C-3).
  - Rows that compare wording, the COMPARISON purpose, lose the comparison unless a ≤ 15-character normalised diff is kept, which is the v2 convention (`source-reproducibility-v2/CONTRACT.md:47`).
  - The text stays in Git history (D10).
- **Engineering effort:**
  - OD-01 scope: about 12 rewrites, 12 override entries, 1 policy change, an addendum with its validator and tests, plus the D3 backend change.
  - Larger scopes grow roughly with the file count: 29, 102, 192 or 254 override entries.

### (d) Obtain permission from the rights holder

- **Files affected:** none.
- **Facts for the decision** (identities as registered in `docs/knowledge/sources.json`; none of them names a rights holder):
  - **T1:**
    - `thai-thu-lang-tan-bien`: author "Vân Đằng Thái Thứ Lang (bút danh…)", `bibliographicStatus: conflicting_secondary`.
    - The working edition is the 277-page PDF re-typeset in InDesign in 2014. Its cover reads Sài Gòn 1956 and no printer is named.
    - A 2012 Hà Nội, NXB Thời đại edition (427 pages) is registered as a library record.
  - **V1:** `vu-tai-luc-toan-thu`. "Ngân Hà Thư Xã, 1973" appears only on a sales page and a circulating scan, and the year is explicitly not verified.
  - **H1:** `nguyen-phat-loc-ham-so`, author Nguyễn Phát Lộc. The text used is a web excerpt page (`tuvi.xemtuong.net`, per the v2 scratch identity). The registered URL is a secondary introduction page.
- **Effect on reproducibility:** none.
- **Effort:** non-engineering. A permission would need to cover the repository's actual use: committed research files, and Git history that is already published in merged PRs. Whether the repository is public was not checked.

## 4. Questions for the owner

1. Which option, or which combination per source (T1, V1, H1)?
2. If (b) or (c): which scope? OD-01 only, the 29-file prose set, or wider?
3. If (c): does the owner authorise non-Markdown evidence edits through `frozenOverrides`, given D2? Who makes the D3, D6 and D7/D8 changes outside the research tree?
4. Should the files outside this inventory (README "Outside this inventory": passages, reviews, claims, backend data) get the same review?
