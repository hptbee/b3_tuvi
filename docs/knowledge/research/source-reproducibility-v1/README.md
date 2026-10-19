# Source reproducibility v1 (Agent C)

**Checkpoint: CP1 + fix round 1 (after review of c44fdbe), complete.** This packet follows [CONTRACT.md](CONTRACT.md). It edits no frozen packet, canonical record, claim, runtime file or validator. It ran no git command and made no network request. Nothing here is SOURCE_VERIFIED, and no AI reading is called human-verified.

## The question

Wave 3.1 `major-stars/` has 252 quote rows. 111 of them cite WS1, WS3 or T1 files that exist only in the session scratch area (`knowledge-wave-3-1/major-stars/README.md:16`). Which of them can be reproduced, and how?

## Result (from counts.mjs)

| | Before | After |
| --- | --- | --- |
| Scratch-only rows | 111 | 78 |
| REPRODUCIBLE_IN_REPO_EXACT | 0 | 11 (all WS1 諸星問答論 rows, literal substrings of the retained iztro Q&A excerpts) |
| REPRODUCIBLE_IN_REPO_VARIANT | 0 | 22 (21 WS3 rows via IZ3; 1 WS1 row via the iztro Q&A). 21 are script-only; 1 is textual (EC-01: the repo reads 狼 where the quote reads 狠). For variants only the passage is reproduced, not the literal quote |
| SCRATCH_ONLY_HASHED | 111 (unhashed in the packet) | 78 (72 T1, 6 WS1). Every scratch file exists and its sha256 is recorded |
| SOURCE_REVISION_PINNED / UNRECOVERABLE / LOCATOR_ERROR | — | 0 / 0 / 0 |

If the scratch area disappears:

- the 33 in-repo rows survive;
- the 72 T1 rows are **not** recoverable from the repo. The PDF exists only in scratch; the repo holds only its sha256 (`docs/knowledge/sources.json:285`). Recovery means re-downloading a copyrighted PDF from a third-party URL that was not re-checked (`REACQUIRE_PDF_FROM_URL_NOT_REOBSERVED`). Only then can [regenerate-t1-text-layer.py](regenerate-t1-text-layer.py) rebuild the text layer; byte identity was shown in this session from the scratch PDF (pypdf 6.20.0);
- the 6 WS1 rows depend on Wikisource 卷一 oldid 7913704 (`REFETCH_WIKISOURCE_REVISION_NOT_REOBSERVED`). The repo asserts that this oldid matches the scratch hash, but the binding was never re-observed (HWSR-01).

So 78 rows depend on an external source that was not re-observed; counts.mjs reports them that way, with the caveat, instead of "unrecoverable: 0".

A repo match means a second digital copy of the same Qing family carries the text. It is reproducibility, not corroboration.

## Files

| File | Content |
| --- | --- |
| [SCRATCH_ROW_INVENTORY.json](SCRATCH_ROW_INVENTORY.json) | Each of the 111 rows: id, witness, edition, locator, quote, scratch existence and sha256, cited-line check, T1 page, in-repo match with differences, state, recovery path. T1 quotes are withheld (hash only) |
| [SOURCE_REFERENCE_REGISTRY.json](SOURCE_REFERENCE_REGISTRY.json) | 13 sources: identity, edition, revision or URL, sha256, origin, and relation to the in-repo copies |
| [CHARACTER_PAIR_CLASSES.json](CHARACTER_PAIR_CLASSES.json) | Class of every character difference used (SCRIPT / TEXTUAL) |
| [EDITION_LOCATOR_COMPARISONS.json](EDITION_LOCATOR_COMPARISONS.json) | EC-01 … EC-09: same-family disagreements and the Ming checks that decide them |
| [SOURCE_CORRECTIONS.json](SOURCE_CORRECTIONS.json) | SC-01 … SC-07 (the frozen files are not edited) |
| [SOURCE_REVIEW_BLOCKERS.json](SOURCE_REVIEW_BLOCKERS.json) | The 5 reassessed candidates, each with its practical blockers and the reproducibility of its governing text |
| [R10_REEXAMINATION.json](R10_REEXAMINATION.json) | R10 evidence re-check; outcome OPEN |
| [HUMAN_VERIFICATION_REQUESTS.json](HUMAN_VERIFICATION_REQUESTS.json) | HWSR-01 … HWSR-09 |
| [counts.mjs](counts.mjs) | Read-only recount. It re-derives every in-repo match from the repo files and recomputes the repo hashes. With `B3_SCRATCH=<scratch root>` it also re-checks the scratch hashes, cited lines and T1 pages. It exits 1 on any disagreement |
| [regenerate-t1-text-layer.py](regenerate-t1-text-layer.py) | Rebuilds the T1 text layer from the PDF and checks both hashes. It writes nothing unless given an output path outside the repo |
| [SELF_CRITIQUE.md](SELF_CRITIQUE.md) | Adversarial pass and the fixes it led to |

Run: `node docs/knowledge/research/source-reproducibility-v1/counts.mjs` (exit 0, `problems: []`). With the scratch area present, the run re-checked all 111 rows.

## Corrections

- **SC-01 (HIGH).** The major-stars README says these rows "cannot be reproduced from the repo alone". For 33 of the 111 the passage can be: 11 literal, 21 script-only, 1 textual difference. For the 22 variants the passage is reproduced, not the literal quote.
- **SC-05 (HIGH).** SR-C-03 cites the Ming 壬 row as "W1-K L10". File line 10 is blank; the row is at `w1_juan3_K.txt:54` (f76L c10).
- **SC-07 (HIGH, unconfirmed).** The current Wikisource 全覽 page only transcludes the chapter pages. If revision 850734 does the same, every citation of `全覽?oldid=850734` pins no text: B3_S9_ADJUDICATION_EVIDENCE_21.json, knowledge-wave-2 FORMATION_EVIDENCE_DELTA.json / CLASSICAL_FORMATION_SOURCE_MAP.md / FORMATION_REASSESSMENT.md / VALIDATION.md, five sprint-9c decisions and their reviews (HWSR-02).
- **SC-04 (MEDIUM).** For phuc_duc:that_sat, row 6, T1:5126 is on p.137, not p.136.
- **SC-06 (MEDIUM).** "WS2 limits L9-10" is `fortune/ziwei-quanshu-juan2-limits.txt`, an excerpt with no oldid.
- **SC-02 / SC-03 (LOW).** Two faithful quotes reproduce Qing slips without a note: 貪狠 for 貪狼, and 幅德 for 福德. IZ3 shares the 幅德 slip, which shows that WS3 and IZ3 are not independent.

Primary locators: all 111 quotes occur literally on their cited scratch line. T1 page notes: 70 agree, 1 has no page (menh:vu_khuc#ev4), 1 is wrong (SC-04).

## Source Review

0 of 19 candidates are eligible; this is unchanged. For all 5 reassessed candidates, c7 (no profile decision) and c9 (no independent designs) remain NOT_MET. Two candidates also have a governing Qing text that exists only in scratch:

- SR-C-03 (WS2:82);
- SR-C-08 (WS1:843, which also reads 辰戍 for 辰戌).

See SOURCE_REVIEW_BLOCKERS.json for the per-candidate list.

## R10

**Kept OPEN.** Every locator either side uses is in the repo. The check confirms both positions at their own unit:

- C: three of the four disputed attributes have an unconditioned source statement. TA-07 ("Thái Âm là mặt trăng") cites W2:74, which does not mention the moon; that locator was inherited from the audit, not re-examined there, and does not support the attribute;
- A: each entry omits an adverse brightness branch that the same passages contain.

The question is the unit of judgement (HW31-C-06), and the sources cannot decide it. One new observation: QA:duong L13-15 does condition some temperament statements on brightness, but not the four disputed attributes.

## Human verification requests

| Id | Ask |
| --- | --- |
| HWSR-01 | Re-observe the Wikisource oldids 7913704 / 2268626 / 1963110 against the scratch hashes |
| HWSR-02 | Inspect 全覽 oldid 850734 (SC-07) |
| HWSR-03 | Owner: retain bounded 卷一 excerpts under the iztro pin (the 6 WS1 rows, SR-C-08) |
| HWSR-04 | Owner: retain the 四化訣 lines (SR-C-03) |
| HWSR-05 | Read T1 printed pages 137, 70, 66, 159 and 191 against the page rule |
| HWSR-06 | Ming 貪狼 (f53L c9) and 福德 (f57R c7) |
| HWSR-07 | Ming 挨次 (f76L c7) and 定貴局 辰戌 |
| HWSR-08 | Standard owner: R10 unit of judgement |
| HWSR-09 | Scope: give the Wave 3 supporting packet's scratch rows the same inventory |

## Unresolved

- The WS1/WS3/WS2 revid-to-bytes binding is unverified (no network in this session).
- The Wave 3 `supporting/` scratch rows are not inventoried (HWSR-09).
- The character-pair classes are AI judgements.
- The W1 cross-checks are AI-only.
