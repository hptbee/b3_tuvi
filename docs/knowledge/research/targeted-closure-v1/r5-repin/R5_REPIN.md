# R5: proposed re-pin addendum for the twelve open 850734 cases

AI research only. **Outcome: `NO_NEW_EVIDENCE`.** The A6 outcomes (`vietnamese-editorial-adjudication-v1/a6-citations/`) stand. R5 re-formats them into an append-only, machine-readable **proposal** and re-checks A6's hashes. Nothing is applied: no frozen file, span, digest, test, runtime or `RECORD_GRANTS` changes. No human or expert review has taken place; every case keeps `HUMAN_REVIEW_PENDING`, and OD-1 and RP-04 stay `OWNER_DECISION_PENDING`. No passage text appears; spans are sha256 and length only.

Machine form: [PROPOSED_REPIN_ADDENDUM.json](PROPOSED_REPIN_ADDENDUM.json). Each case records the unchanged frozen citation (file:line, column, LF sha256 of the citing file, citation-string sha256), the old pin (全覽 oldid 850734, pins no text), the proposed locator per span with its chapter revision (revid, MediaWiki sha1, wikitext sha256 as recorded in `REPIN_MAP.contentRevisions`), the matched-window and line sha256, **all competing locators retained**, the A6 record ids, and a status.

## Status per case

| Case | Proposed locator (stored revision) | Retained alternatives | Status |
| --- | --- | --- | --- |
| R850734-002 | 卷一 L661 (spans 0-1), L657, L44, L22, L39, L40 | 卷二 L843 (not a script variant); 卷三 L515, L603 | SAFE_TO_RECORD |
| R850734-004 | 卷一 L661, L663 (span 1 is a partial clause) | none | SAFE_TO_RECORD |
| R850734-020 | 卷一 L661, L663 (same) | none | SAFE_TO_RECORD |
| R850734-013 | 卷一 L39 | 卷三 L380 (1 pair) | SAFE_TO_RECORD |
| R850734-029 | 卷一 L39 | 卷三 L380 | SAFE_TO_RECORD |
| R850734-014 | 卷一 L40 | 卷三 L386 (1 pair) | SAFE_TO_RECORD |
| R850734-030 | 卷一 L40 | 卷三 L386 | SAFE_TO_RECORD |
| R850734-035 | 卷一 L40, code points 0-23 (the Sprint 9C sourceDigest equals the whole line hash) | none | SAFE_TO_RECORD |
| R850734-009 | 卷一 L557; attribution `UNKNOWN` | 108s vs Wikisource, both retained | SAFE_TO_RECORD (locator only) |
| R850734-025 | 卷一 L557; attribution `UNKNOWN` | same | SAFE_TO_RECORD (locator only) |
| R850734-052 | **Chapter level**: 卷一 7913704, 卷二 1963110, 卷三 2268626, no line | all 64 candidate lines (27/29/8); 卷一 L365 is the most relevant but is not selected | SAFE_TO_RECORD (chapter level) |
| R850734-054 | 卷一 L45 (stored layer); render variant recorded as a display variant | the digest question | **REQUIRES_POLICY_DECISION** |

Vocabulary: `SAFE_TO_RECORD` = `SAFE_TO_RECORD_AS_RESEARCH_PROPOSAL` means only "may be recorded as an append-only research proposal; nothing applied". It edits nothing existing and is not a verification, approval or grant. `REQUIRES_POLICY_DECISION` means the row cannot be recorded or acted on without an owner/policy decision.

**Hash note.** For script-variant spans, `matchedWindowSha256` is computed over the punctuation- and whitespace-stripped line, so the window length can differ from the span length (for example 004/020 span 0: span 16 versus window 15). It is not a hash of the span text; `spanSha256` is. Counts: 11 SAFE, 1 REQUIRES_POLICY_DECISION.

**Why 054 is held.** A6 found that the Sprint 9C `sourceDigest` bound to this record (`de-ngo-hung-do.json:13`) equals the hash of stored L45 only after the variant glyph is substituted, so it is a render-layer digest. The stored-layer locator can be recorded safely, but correcting or re-binding the digest touches a frozen decision file and a test-bound value (TC-02, TXV-07, HQ-B2-02). That is a policy decision, not an addendum row.

**Items outside the addendum even for SAFE cases** (listed per case in `policyItemsNotCovered`):

- SA-22, SA-23, SA-24: editorial claim scope and Vietnamese wording.
- ESC-A6-01: combo_15 grade rule versus L663.
- 009/025: any assignment of attribution (108s versus Wikisource). Recording `UNKNOWN` is not a decision; choosing is.
- 052: choosing any single line is a guess.

## Independent recomputation (committed data only)

The stored wikitexts live in scratch and are not committed, so R5 could not re-hash line text. It recomputed everything that the committed tree supports (`counts.mjs`, exit 0):

1. **12/12** LF sha256 of the frozen citing files equal A6's `fileSha256LF`.
2. **12/12** citation strings: the sha256 of the URL string (URL citations) or of the bare digits `850734` (bare references; A6's convention) equals A6's `citationStringSha256`, and the string sits on the cited line.
3. **20/20** span-text sha256 (from the committed REPIN_MAP span text) equal the addendum, and lengths agree. This covers all 19 located span instances plus the 052 presence term.
4. **19/19** proposed locators equal REPIN_MAP's `newLocator` (revision and line).
5. **Digests.** The 035 sourceDigest equals the span hash and the L40 line hash; the 054 sourceDigest differs from the stored L45 line hash (the A6 G6 finding).

**Not reproduced.** The 052 candidate-list hash `0f907e20…` could not be reproduced under about 100 plausible serializations of the committed 64 candidates. The list of 64 lines itself is committed and is retained; the hash is not relied on. A6's hashes over scratch wikitext (line hashes, window hashes) are carried as recorded, not re-derived.

## What an owner or policy decision must say before any frozen record or test digest changes

Nothing in this addendum requires one. A decision is needed only to go further, and it must state all of these explicitly:

1. **OD-1 (re-pin map application).** Choose the addendum as the citation resolution path, or choose to alter frozen records. If the addendum only, say who accepts the proposed rows and whether `HUMAN_REVIEW_PENDING` may be cleared for them and by what record.
2. **RP-04 (how frozen files may change).** Pick one: addendum only; addendum plus Markdown overrides; addendum plus all overrides; or defer. OD-1 and RP-04 must be consistent. Overrides on Markdown follow the existing policy (exact `frozenOverrides` hash, reason, review declaration; `scripts/research/README.md:128-137`). Overrides on non-Markdown evidence (canonical B3_S9 JSON, FORMATION_EVIDENCE_DELTA, sprint-9c decisions) are an exception to "Non-Markdown evidence must use an addendum" and must be named as such, with the freeze-manifest consequence.
3. **054 and the digest.** The decision must say which layer the `sourceDigest` is to bind (stored or render), whether the decision file and its test (TC-02) may change, and who owns TXV-07 / HQ-B2-02. Without that, the digest stays as is.
4. **Attribution (009/025).** The decision must name who determines the attribution and on what evidence (108s was not re-read by A6). Until then it stays `UNKNOWN`.
5. **Line choice for 052.** Either accept chapter level permanently or require a human to select the single occurrence.
6. **Scope items.** SA-22/23/24 and ESC-A6-01 need their own decisions; they are not implied by locator acceptance.
7. **What a decision does not do.** It does not grant release, verification, a Source Review gate, or a `RECORD_GRANTS` change; those need their own authenticated approvals.

## Not decided here

OD-1, RP-04, SA-22/23/24, SA-11, TXV-07, HQ-B2-02, TC-02, ESC-A6-01, the reviewer answers, and any rights question.
