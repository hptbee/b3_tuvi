# Final assessment: source reproducibility v3

## How to read this

**Source of every figure.** Each number below comes from a worker's JSON file and its `counts.mjs`. The packet validator re-runs those scripts.

**What a match means.** A match shows that a quote can be reproduced from its source text, and nothing more. It does not establish authenticity, independent corroboration, a correct interpretation, expert approval, runtime authorization or permission to publish. Nothing in this packet is SOURCE_VERIFIED.

**Rights analysis.** The rights sections are not legal advice; they record facts and options. The owner decides.

**Owner decisions in force.** These were given in chat and are recorded in CONTRACT.md:

1. Re-download T1 independently.
2. Commit bounded Qing excerpts. This answers HWF-09.
3. Deliver one addendum and one Draft PR.

## P0: the 136 citations pinned to `全覽?oldid=850734` (Agent A)

A controlled re-pin map, [repin-850734/REPIN_MAP.json](repin-850734/REPIN_MAP.json), now gives an evidence-backed new locator for every occurrence. **No frozen file was edited.**

| Classification | Occurrences |
| --- | ---: |
| REPIN_EXACT (卷一 rev 7913704, at a cited line) | 78 |
| REPIN_SCRIPT_VARIANT (de-ngo-hung-do 兇/凶 ×17; simplified-line pairs) | 24 |
| REPIN_AMBIGUOUS (文曲, 64 matching lines) | 1 |
| NO_TEXT_TO_REPIN (a bare page reference) | 34 |
| NOT_FOUND | 0 |

- **Coverage.** There are 137 hits in 61 files. One of them is a manifest key that names a v2 file, not a citation, so the real total is 136 citations in 60 files.
- **Where the spans land.** Every span that could be re-pinned is in 卷一; none is in 卷二.
- **Review needed.** 37 entries need a human to confirm them. The choice of which quote each record supports was made by AI and has not been reviewed.
- **Next step.** Applying the map to the frozen records is an owner decision (OD-1).

## P0: 諸兇 vs 諸吉, and the de-ngo-hung-do status (Agent B)

- **諸兇/諸吉 (WS1 L222).** This is a MATERIAL_TEXT_DIFFERENCE between two copy families. It is not a transcription error by B3.
  - The pinned iztro pages read 兇/凶. They were fetched again, and their hashes match. The repo excerpt copies the zh_TW page faithfully.
  - Wikisource rev 7913704 reads 吉.
  - The grammar favours 凶. That is labelled researcher inference, not a decision.
  - TV-06 depends on the reading directly, and TV-09 is affected in the same way. Neither classification changes.
  - 7 citations missed by v2 are now listed.
- **de-ngo-hung-do is consistent.** The reviewers' "CONFLICT" is the formula-comparison label. The cross-review comparator replays to AI_ACCEPTED: 63 of 63 Sprint 9 and 9C decisions replay identically, and R1 independently replayed all 39 9C decisions. **v2's OD-04 conflated two vocabularies.** Closing OD-04 is left to the owner (HQ-B-02).
- **Similar inconsistencies elsewhere:** none found.

## P1: quotation scope and usage (Agent C)

**The quoting is far wider than v2's OD-01 suggested:**

| Measure | Value |
| --- | --- |
| T1/V1/H1 quoted occurrences in research packets | **1,982** (1,111 distinct), in 254 files and 53 packets |
| Occurrences by source | T1 988, V1 849, H1 145 |
| Share of each source's text reproduced | about 5.42% of the T1 text layer, 4.31% of V1, 1.27% of the H1 web excerpt |
| v2 OD-01 reconciliation | the same 55 occurrences and 48 distinct texts; Markdown relays count 80 here against v2's 61 |
| v1/v2 rows that depend on this text by hash | 127 |

**Policy as written.** Each T1/V1 entry in `sources.json` says "Không chép nguyên văn" ("do not copy verbatim"), and none grants reuse.

**Options.** These are facts only, in [quotation-rights/OPTIONS.md](quotation-rights/OPTIONS.md):

- (a) keep the quotes, with attribution;
- (b) shorten them;
- (c) replace each quote with a locator and hash through a validated addendum;
- (d) seek permission.

Option (c) is blocked outside research:

- the projection's trust check ignores `frozenOverrides`;
- a backend test pins a file's sha256;
- two CI checks require non-empty replacement text;
- removed text stays in Git history.

## P1: deeper source verification

- **T1 (Agent D).** The status is **INDEPENDENTLY_REACQUIRED_HASH_MATCH**. One permitted download returned HTTP 200 with 2,202,452 bytes, and its sha256 `941b1045…` equals the pin. The text layer `7f1b3195…` reproduces, and the 72 T1 rows hold by identity.
  - *Limits:* this was one download from a third-party host, on the same machine and network. The edition is an InDesign rebuild from 2014 whose cover says 1956. It remains unauthenticated (`originalEditionAuthenticated=false`); the owner has accepted it as a working text (`authenticated: true`).
- **Supporting rows (Agent E).** Bounded Qing excerpts are committed, within the scope the owner approved. That scope covers only the 124 Qing rows that had no copy in the repo.
  - 121 rows are excerpted. Against the committed excerpt they classify as 116 EXACT, 3 SCRIPT_VARIANT and 2 HUMAN_REVIEW_REQUIRED.
  - **Supporting rows with no repo copy fell from 220 to 99.** The remaining 99 are the 96 T1/V1/H1 rows, which are never committed, and 3 section-level locators.
  - The excerpts are the cited lines only, with no context lines and no merging. They total 1,749 characters of WS1 wikitext and 5,986 of WS2. WS3 needed nothing.
  - The 52 rows that already had a repo copy keep their v2 state. Extending excerpts to them is an owner option (OD-4).
- **Source Review (Agent F).** **0 of 19 candidates are eligible, and no score was raised.**
  - The blockers that came from scratch-only sources are now closed for SR-C-01/02 (WS2 173–179), SR-C-03 (WS2:76/82) and SR-C-08 (WS1:843). 10 of the 25 governing lines are committed.
  - Each candidate's remaining blockers name who must act: c7 needs a panel decision, c9 needs an independent human designer, and the owner must record the NAJ image reuse terms.
  - The 96 copyrighted supporting rows are kept in a hash-only registry. 79 of them match the local copy EXACT, and none is in the repo.

## Unchanged

The following were not changed:

- runtime, backend and frontend code;
- the projection, release policy and SQLite;
- placement rules, the brightness and Tứ Hóa tables;
- the canonical index (187 / 167 / 1 / 41);
- claims and dispositions;
- every earlier frozen packet.
