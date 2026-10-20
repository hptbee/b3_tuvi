# Rights-aware Vietnamese product integration (worker A12)

**This is not legal advice.** It is an AI-prepared, conservative engineering and editorial recommendation. It reaches no legal conclusion, grants no permission and changes no human gate. Rights holders of T1, V1 and H1 stay `UNKNOWN`. No T1, V1 or H1 text appears here. Machine-readable form: [DECISIONS.json](DECISIONS.json).

## 1. Safe now / blocked

| Item | Status (LOW-RISK WORKING PRACTICE: not cleared; release gates unchanged) | What may be done now | Record |
| --- | --- | --- | --- |
| Cite T1, V1, H1 by source id, edition id, locator, sha256 of LF content, length | LOW-RISK WORKING PRACTICE | Use in new research and reviewer-facing files; not a clearance, publicRelease unchanged | A12-REC-12 |
| Variants of at most 4 characters between witnesses | LOW-RISK WORKING PRACTICE | State the variant, not the sentence | A12-REC-12 |
| Vietnamese explanation written independently from the underlying claim and structured data | PREPARE-ONLY (needs a second reviewer; the line to close paraphrase is a legal question) | Draft internally; not placed in product, API or chart output | A12-REC-04 |
| RP-01 as a working rule (no new T1/V1/H1 text) | LOW-RISK WORKING PRACTICE (owner confirmation pending) | Apply to every new file | RP-01 |
| iztro as software under MIT, notice kept | LOW-RISK WORKING PRACTICE (not cleared) | Keep the MIT notice; do not use its transcription page | A12-REC-07 |
| Wikisource / NAJ attribution notice files (new files only) | SAFE TO PREPARE in a separate PR | Draft notices; do not edit excerpts or frozen files | A12-REC-05, 06 |
| Internal locator+hash migration plan for the 80 P1 rows | SAFE TO PREPARE (internal, opt-in) | Plan only; no frozen file edited | RP-14 |
| Close paraphrase of V1 or H1 sentences | BLOCKED | Treat as a copy | A12-REC-04 |
| V1 project-wording rows (139) in any new file or output | BLOCKED until independent rewording (RP-08) | Rewrite by a human editor | RP-08 |
| Retaining T1/V1/H1 passages in new product text | BLOCKED (REQUIRES_RIGHTS_CLEARANCE) | None | RP-02, RP-09, RP-10 |
| H1 anything beyond locator+hash | BLOCKED (written consent term) | None | A12-REC-03 |
| Any NAJ image, any T1 PNG crop in the product | BLOCKED / not recommended | Use hash, page, bounding box | A12-REC-06, 08 |
| Editing frozen research files, D3/D6/S9C rows (308) | BLOCKED (REQUIRES_POLICY_CHANGE) | None | RP-04, RP-05 |
| Rewriting Git history, changing repository visibility or licence | BLOCKED (owner and legal) | None | RP-11, RP-12 |
| Contacting rights holders | NOT DONE; owner decision | None | RP-09 |
| Any claim of legal clearance, `RELEASE_AUTHORIZED`, c8 MET | NOT CLAIMED | None | |

## 2. Recommended default per source

| Source | Layer used | Default | Never in product |
| --- | --- | --- | --- |
| T1 | T1-PDF2014 text layer (working text); ED2012 and IA2017 identify holders only | Locator, hash, length, 4-character variants; consolidate then locator+hash for the existing 389 + 339 candidate rows; minimal excerpt only where wording is itself the evidence | T1 sentences, the 3 PNG crops |
| V1 | V1-PDF | As T1, plus independent rewriting of the 139 project-wording rows | V1 commentary sentences or close paraphrase |
| H1 | H1-WEB, H1-WORK | Locator + hash for all 145 occurrences; use as a lead to the classical claim | Any H1 sentence, example or close paraphrase |
| Qing 全書 (Wikisource) | revisions 7913704, 1963110, 2268626 | Excerpts stay in `qing-excerpts/` with a CC BY-SA 4.0 / GFDL notice; product cites revision id and line | Adapting Wikisource wording into product text |
| NAJ | 子060-0001 | Credit 国立公文書館所蔵, mark modifications, URL + hash, no images | NAJ images in the repo or product, for now |
| iztro | software | MIT with notice kept | The documentation transcription page |

## 3. Paraphrase versus close paraphrase

Three tiers (A12-REC-04). Safe by practice: ids, locators, digests, 4-character variants. Lower risk: independent explanation that starts from the claim or structured data and differs in structure, order, examples and rhythm. Higher risk, handled as a copy: close paraphrase (the source's sentence sequence or distinctive phrasing restated with synonyms, or a translation of a translated passage). Test: if the sentence cannot be written without the source sentence in view, it is close paraphrase. The line between independent and close is a legal question; this packet only fixes a conservative working test and recommends a second reviewer.

## 4. Attribution practice

- **Wikisource (R-3):** terms observed are CC BY-SA 4.0 (older edits possibly 3.0) and GFDL. Attribution by page URL and history URL. Modified or added content triggers share-alike. Practical rule: keep excerpts verbatim and isolated; do not blend into project text; attribution line stays with them; a notice file names the licence and revisions (the existing line does not state the licence). Reach of share-alike on the repository is a legal question.
- **NAJ (R-5):** reuse with attribution requested, modification marking, no claim that modified data is NAJ's. Credit string 国立公文書館所蔵. Catalogue metadata CC0. Recording is an owner addendum.
- **iztro (R-4):** MIT for the software; keep the notice. The transcription page carries both MIT and an all-rights-reserved footer; do not show it until reconciled.
- **T1, V1, H1:** attribution is a courtesy and a pointer, not a licence.

## 5. Images

No NAJ image is copied; add none without a product need. The 3 committed T1 PNG crops are page images from a PDF whose host's right to distribute is unknown: not for product use; recommend a separate approved change that replaces them with page, bounding box, crop hash and own-words description (A12-REC-08).

## 6. Public Git repository (RP-11, RP-12)

The repository is public and has no licence. History, forks and caches persist: removing files from the tree does not recall copies. Recommended order: stop growth (RP-01), add a notice that third-party material is not licensed by the repository, obtain legal advice (RP-10), and only then decide on a history rewrite or visibility change. A licence on the repository cannot cover third-party material and is an owner decision.

## 7. Verification is not reuse

A hash match, locator match or owner-authenticated working text shows what a witness says. It does not show that the text may be reproduced. Attribution does not authorise reuse for T1, V1, H1. Public accessibility is not permission (A12-REC-10).

## 8. Implementation order (no legal clearance needed)

1. Confirm RP-01 as the working rule.
2. Write product copy independently from structured data (A5 terminology).
3. Cite by id, locator, hash, length.
4. Variants limited to 4 characters.
5. Separate PR: notice files for Wikisource, NAJ, iztro MIT and the repository note.
6. Internal opt-in plan for locator+hash migration on the 80 P1 rows (35 files, none engineering-bound; 723 of the 795 plannable rows lack offsets, so engineering offsets work comes first).
7. Hold everything in the "BLOCKED" rows above until the owner decides RP-02 to RP-04 and legal advice (RP-10) arrives.

## 9. Dispositions (17)

All 17 are `humanGateUnchanged: true` and all 17 are `RIGHTS_OR_POLICY_BLOCKER` (RP-08 also carries AI_RECOMMENDED_FOR_VN_PROFILE for the rewrite method). State tallies are in DECISIONS.json. Counts cited here (1,982 occurrences; T1 988, V1 849, H1 145; 642 without attribution in place; 80 P1; 140 engineering-blocked; 8 over 150 code points) are recomputed by [counts.mjs](counts.mjs) from `REMEDIATION_MATRIX.json`; figures taken from the R1 packet (795, 880, 723, 308, 35 files) are inherited, not recomputed.
