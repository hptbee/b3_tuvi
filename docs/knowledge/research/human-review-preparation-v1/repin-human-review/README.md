# repin-human-review (R4): the 12 open re-pin cases

This folder prepares the 850734 re-pin entries that B1 left open for a human. It is AI preparation only:

- **no human review has taken place**, and no outcome is selected;
- no re-pin is applied and no frozen citation is changed;
- nothing is SOURCE_VERIFIED, and `RELEASE_AUTHORIZED` is NO.

Each case carries two states:

- `HUMAN_REVIEW_PENDING`, for its reviewer question;
- `OWNER_DECISION_PENDING`, for OD-1 (`source-reproducibility-v3/HUMAN_VERIFICATION_QUEUE.md:25`). OD-1 decides whether a re-pin is applied to the frozen records as overrides or kept as an addendum only.

## Scope

**Selection rule.** A case is included when its entry in `citation-readiness-v1/repin-adjudication/REPIN_ADJUDICATION.json` has `review.humanAdjudicationStillNecessary === true`. A second rule gives the same set: `flaggedInRepinMap` is true and `status` includes `HUMAN_REVIEW_NEEDED`.

**Result: 12 cases.** This equals the stored `counts.flaggedHumanAdjudicationStillNecessary` and the carried-over contract count. The other 25 flagged entries and the 100 unflagged ones are not redone.

| Group | Cases | Ambiguity | Linked |
| --- | --- | --- | --- |
| G1 Thạch Trung | R850734-002, -004, -020 | Claim scope; the locator is unique | SA-22 |
| G2 Nhật Lệ | R850734-013, -029 | A 4-character span that is not unique in the render (卷三 L380 competes), plus claim scope | SA-23 |
| G3 Thủy Trừng | R850734-014, -030 (span as in G2; 卷三 L386 competes); -035 (inherited span, claim scope only) | As stated per case | SA-24 (SA-11) |
| G4 Cự Nhật | R850734-009, -025 | Source attribution: Wikisource or 108s | — |
| G5 文曲 | R850734-052 | No unique line: 64 candidates | — |
| G6 de-ngo-hung-do | R850734-054 | Witness layer: stored 凶 or rendered 兇 | HQ-B-02, OD-3, TC-02, HQ-B2-02 |

OD-1 is linked to every case.

## Files

| File | Content |
| --- | --- |
| `REPIN_REVIEW_CASES.json` | One object per case, under stable ids (the R850734-NNN occurrence ids). Each object holds:<br>• the original citation: file, line, column, record, citation string, and whether it is a bare reference;<br>• the proposed locator, any competing locators, and context lines;<br>• the source revisions: old pin, the content revisions with their sha1 and sha256, and the render hash;<br>• spans by sha256 and length only;<br>• the recorded textual match and proof ids;<br>• the remaining ambiguity, with evidence for and against;<br>• one reviewer question with answer options, and the consequence of each option (`appliedNow: false`);<br>• links, states, `decisionOwner` (DOMAIN_REVIEWER for the reviewer question; OWNER only via OD-1), and `selectedOutcome: null`.<br>Top level: `spanIndexConvention` (0-based; B1 text is 1-based) and the OD-1 block with `consistencyWith` RP-04. |
| `REPIN_REVIEW_PACKET.md` | The compact reviewer packet: a summary table, then one block per group. |
| `counts.mjs` | A read-only self-check, described below. |

### What counts.mjs checks

It exits non-zero on any mismatch. Paths are resolved from `import.meta.url`.

**Default mode** recomputes the selection both ways and cross-checks:

- the ids;
- citation positions;
- proposed locators;
- triage labels, confidence, uniqueness and claim support;
- span sha256 values against REPIN_ADJUDICATION and REPIN_MAP;
- that each proof applies to its case;
- that the SA links point at their headings;
- states;
- that no outcome is selected;
- that each answer option has a consequence;
- that no passage of 4 or more characters from REPIN_MAP appears in this folder;
- LF line endings and a trailing newline.

**With `B3_SCRATCH=<scratch root holding sv2/D/net/>`** it also:

- re-hashes the four stored wikitexts;
- checks that each matched text is unique and sits on its proposed line;
- checks that 卷三 L380 and L386 are the only other folded hits for the 4-character spans;
- checks the 27/29/8 line counts for R850734-052;
- checks that the cited 兇 form is absent from stored 卷一, and that L45 holds the 凶 form.

## Limits

- **The stored wikitexts are not committed in the repository.** The scratch re-check used copies left by an earlier session at `<earlier session scratch>/sv2/D/net/`. Their sha256 values equal the recorded pins (below). Without them, only the default mode can be reproduced.
- **108s was not re-read**, by this packet or by B1. The G4 attribution question is open on the record's own fields:
  - `$.records[12]`'s researchFinding names 108s and not Wikisource;
  - only its additionalUrl names Wikisource.
- **The G5 semantic question is not in SA-01–24 and is not added here.** That question is whether any P4/P4b/P4c line states the formation.
- **Some text is redacted.** Where REPIN_MAP's `supports` or `spanSource` field contains a CJK run of 4 or more characters, the run is replaced with `[CJK term omitted; see REPIN_MAP]`. Section headings and page titles are kept as locators.
- **Observation, not fixed here.** The current LF sha256 of `citation-readiness-v1/repin-adjudication/counts.mjs` is `cad63306…`. B1's README records `e7dd95ce…` as its output hash. The B1 checks still pass in both modes; this packet does not investigate the change further.

## Evidence receipt

### Commands

No git commands were run and no network requests were made.

1. **Read the inputs.** Read-only Node one-liners read the inputs below and dumped the 12 review blocks to scratch (`<scratch>/r4/dump.txt`).
2. **Re-ran B1's check, both modes.**
   - `node citation-readiness-v1/repin-adjudication/counts.mjs` gave exit 0 and `errors: []`.
   - `B3_SCRATCH=<earlier session scratch> node …/counts.mjs` gave exit 0 with `spanChecks: 111`, `proofChecks: 10` and `errors: []`.
3. **Re-ran the REPIN_MAP check.** `node source-reproducibility-v3/repin-850734/counts.mjs` gave `errors: []`.
4. **Built the cases file.** `node <scratch>/r4/build.mjs <repo> REPIN_REVIEW_CASES.json` wrote it.
   - The generator was kept in scratch: sha256 `fa46bc83bdd57a207eb6443c7c2756d2e1523f357c442d91ca8965738a869d3d (after the Lead review fixes below)`.
   - It reported `cases: 12`.
5. **Ran this folder's check.**
   - `node counts.mjs` gave exit 0, with selection 12, cases 12 and `errors: []`.
   - `B3_SCRATCH=<earlier session scratch> node counts.mjs` gave exit 0 with `scratchChecks: 25` and `errors: []`.
6. **Ran negative controls** on mirror copies under `<scratch>/r4/neg/`:

   | Control | Change | Result |
   | --- | --- | --- |
   | n0 | unchanged | exit 0 |
   | n1 | one case dropped | exit 1 (ids mismatch) |
   | n2 | outcome selected | exit 1 |
   | n3 | proposed line altered | exit 1 |
   | n4 | a span text pasted into a .md file | exit 1 (passage text) |

### Inputs

All values are sha256 over LF content. Paths are relative to `docs/knowledge/research/` unless they are given in full.

| Input | sha256 |
| --- | --- |
| `human-review-preparation-v1/rights-policy/RIGHTS_POLICY.md` (R1; read for the RP-04 link) | `82e563d4f9f03482eae1618beaa41dadbda863ca2f0391d2e1ad4969db82c358` Drift: this is the version read; R1 later revised the file in its review round (RP-04 / OD-1 cross-reference). Current LF sha256: `25df679f77e36e82c2cdf8b61c4a2b3e4fb25878755205092d63be5c4063035f`. |
| `human-review-preparation-v1/CONTRACT.md` | `fcb8a3ce7a53858ce2b6647f2001e6853adfa19c3b929c7f470710307756f333` |
| `citation-readiness-v1/repin-adjudication/REPIN_ADJUDICATION.json` | `fcb956ef8438b1a2e1be207c9f2886ee15dd722354b09cce5dd251bd710cf410` |
| `citation-readiness-v1/repin-adjudication/ADJUDICATION.md` | `1583912d774dd7bbf2720b7b0a65fdd8e3c4e0f2d5890cf722d1e5583ebff72c` |
| `citation-readiness-v1/repin-adjudication/README.md` | `74ea74b45865abe1b9f092caa27ad1bd0e9279d5a27829aefffde7ca2cedacbf` |
| `citation-readiness-v1/repin-adjudication/counts.mjs` | `cad63306b8ac2eca0b81d6712d97234b8ba29f99026f3e4c085fe57386638137` |
| `source-reproducibility-v3/repin-850734/REPIN_MAP.json` | `6382fd1a520398aea48127045a9903750f8ec2d2b7b11edc39a6bc58c6019035` |
| `source-reproducibility-v3/repin-850734/README.md` | `48880447b5de7c4f06b13e80b1b0595ac2df18b8d3375dad3c107b01ccb6428e` |
| `source-reproducibility-v3/repin-850734/counts.mjs` | `680b09baa1464df6cd35f094b7d4498a6fbe6fe7dafe98e703e04d463025aaa4` |
| `source-reproducibility-v3/HUMAN_VERIFICATION_QUEUE.md` | `71ae50394f57c41cbe774df2402b3d55b545f95e53ac56c486684e31d17df8c7` |
| `source-reproducibility-v2/wikisource-revisions/REVISION_EVIDENCE.json` | `82475f7d7e0a2cf6c40dad3122e90a6da9adb502fafc99e76204305ffb113f26` |
| `source-reproducibility-v2/wikisource-revisions/TRANSCLUSION_850734.json` | `e77b081b02de488421642bfdef76f4f05c60f1e5b862bfccd06b5e0120c1ea15` |
| `citation-readiness-v1/semantic-adjudication/DECISION_TABLES.md` | `63a266bb1eeb7bf97be7ec7374f87b7c0dcd7c8633c847a2edbbad60bc759014` |
| `citation-readiness-v1/semantic-adjudication/ADJUDICATION_QUESTIONS.json` | `a5abc17aa9575acd151b2d05ec71e233f3f777d702d5169bf63029b50d18727c` |
| `citation-readiness-v1/textual-conflicts/CONFLICTS.md` | `7e48e7cb6d78d0786678bbe2f43b647adfc3729bcddfa12f6fcfa5c935cf608b` |
| `citation-readiness-v1/textual-conflicts/TEXTUAL_CONFLICTS.json` | `5d7820a58294e0352dcd273fb0b87fdb005f469247d6eb11335fb31b995007cd` |
| `citation-readiness-v1/CITATION_READINESS_MATRIX.json` | `14df8b277ceb7647be77417f3681e3d7e20c0f2ca7828659fe3ae3a6b49ae7b4` |
| `citation-readiness-v1/HUMAN_DECISION_PACKET.md` | `f7d1fc9edcf6e0f286231474fc0969d0705ad8554de4290fb9059cba31b80f7f` |
| `B3_S9_ADJUDICATION_EVIDENCE_21.json` (frozen; read only) | `92f101f0f675b2e0fdd7fa5242c2437ec2f6b84371e3976a6102bf1f713889cf` |
| `docs/archive/prompts/B3_S9_ADJUDICATION_EVIDENCE_21.md` (frozen; read only) | `2ffe580afec37bf6a6866ffcb6e49585d2e5c18cecc27699f64b1c2b9f48b1b6` |
| `knowledge-wave-2/FORMATION_EVIDENCE_DELTA.json` (frozen; read only) | `e0f928d1c75869e444f5150bfb893e61c19068e65a78cd930631e34025fd4790` |
| `sprint-9c-search-exhaustion.json` (frozen; read only) | `8808ad6d7da0c5f7c39e6aec62dda0189734195f8011b588082ea2c5cd0af63f` |
| `sprint-9c-url-verification.json` (frozen; read only) | `6d2c35fe527d5e358e7fa19a7fad46fa6f0d8d0d9086cdbbf3079b23d3ae2dac` |

**Scratch copies of the wikitexts** (raw bytes, not committed; these equal the recorded pins):

| File | sha256 |
| --- | --- |
| `rev7913704.wikitext` | `9beb8038a8b82154d15d81c8ff822423d4f0c7c006f536a86552adeaa594818a` |
| `rev1963110.wikitext` | `1e255c6ae99e6f89ae124ab342554ef1347fc8e68fb8908cba7290d1a38cbb72` |
| `rev2268626.wikitext` | `ed327a68253a89a6e8b2962932a16f75546826ffcdd2e9e4ac419ad0f389b03b` |
| `rev850734.wikitext` | `6eb372ff69b77069e4604194e0f484338db1a4e3a3512d3922ffd408eea040eb` |

### Lead review fixes

Applied after the Lead's review. No case, count or locator changed.

- **V1-07.** The R850734-002 competing-locator note said "spans 4-5", which is 1-based. It now says spanIndex 3-4 (卷一 L44 and L22). The packet table row and the 004/020 wording now use 0-based spanIndex (spanIndex 1 on L663), and a top-level `spanIndexConvention` states that B1's carried-over text counts from 1.
- **V3-07.** Each case has a `decisionOwner` field: the domain reviewer answers the reviewer question, and the owner acts only through the linked OD-1.
- **V3-03.** The OD-1 block notes that OD-1 and rights-policy RP-04 must be decided consistently (`consistencyWith`). The packet says the same.
- **Checks.** `counts.mjs` now also checks the `decisionOwner` field, the span-index convention and the RP-04 link. Both modes were re-run and gave exit 0, with `scratchChecks: 25` in scratch mode.

### Outputs

All values are sha256 over LF content. README.md is not listed because it holds this table.

| Output | sha256 |
| --- | --- |
| `REPIN_REVIEW_CASES.json` | `0aad81e68ba4212c099788613894618ec164388c540a2d61dc5f03b5ae9d6780` |
| `REPIN_REVIEW_PACKET.md` | `0b74de37b2b93f32b4e9f6a0af6b945006f74ae9e1f3d0d1ddb0aa95bdda5567` |
| `counts.mjs` | `e2058f96d21684e8a48839e69708cd6feebc99f8b7f5bfde488887015ea05e24` |
