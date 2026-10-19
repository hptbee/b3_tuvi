# Source Review update and copyrighted-row registry (Agent F, v3, P1)

This directory follows [CONTRACT.md](../CONTRACT.md). It edits no frozen packet, canonical record, claim, disposition or runtime file. Agent F ran no git command and made no network request. Nothing here is SOURCE_VERIFIED. A text match is textual reproducibility only. It is not authenticity, corroboration, interpretation, expert approval, runtime authorization or release permission.

## Results

| Question | Result |
| --- | --- |
| Source Review candidates eligible | **0 of 19** (BLOCKED, unchanged) |
| Criterion scores changed | **0** |
| Candidates with any criterion MET | 0 |
| c7 / c9 NOT_MET | 19 / 19 |
| Copyrighted supporting rows in MISSING_SOURCE (recount) | **96**: 82 T1 (81 `T1` and 1 `T1_TEXT`), 12 V1, 2 H1. This matches the v2 figures. |
| T1 quotes found at their cited line in the v2 text layer `7f1b3195…` | **52 of 52** (also 52 of 52 as raw NFC substrings) |
| V1 quotes found at their cited line | 1 of 1 |
| Local copies of V1 and H1 | Both exist in the session scratch area. Their text-layer sha256 equals the v2 value, and their containers equal the hashes recorded in the repository. None is in the repository. |

## Task 1: the 19 candidates ([CANDIDATE_REASSESSMENT.json](CANDIDATE_REASSESSMENT.json))

The current scores are read from the frozen Wave 3 `finalScores`. For the 5 Wave 3.1 dossiers they also equal `wave31Score`, which `counts.mjs` re-checks. The standard is the ten criteria in `knowledge-first-batch-36/SOURCE_REVIEW_PREFLIGHT.md` L13–22, scored under W3-C strict rules S1–S6.

The v2 evidence was weighed one item at a time, and none of it raises a score.

- **The 78 rows that are now EXACT.** These are Wave 3.1 major-stars quote rows. The six WS1 rows cite WS1:47, 50 (twice), 53, 166 and 590. None of them is a governing row of the 19 candidates. Every Qing governing line the frozen packets cite is listed per candidate in `agentEExcerpts.governingQingLines`, 25 lines in all. The WS1 lines among them are 35, 39, 40, 542, 557, 834, 835 and 843. combo_48 has WS1:35 and :835, from `knowledge-wave-2/FORMATION_EVIDENCE_DELTA.json:7717`. The T1 rows show that the modern T1 profile reproduces; they do not settle any 全書 reading. Rule S5 applies.
- **The 4 re-observed Wikisource revisions.** They strengthen provenance, but no score moves:
  - c1 stays PARTLY: the pin exists, but acceptance is pending.
  - c2 is limited by variants, rival passages or AI-only readings. Where the text is stored does not change that.
  - c8 MET also needs the NAJ reuse terms.
- **SR-C-03 (WS2:82) and SR-C-08 (WS1:843).** The v1 blocker "scratch-only" becomes "re-fetchable, not in the repository".
- **Agent E's excerpts (resolved).** The excerpts are in `qing-excerpts/`. Owner decision 2 answers HWF-09. This update is built against `EXCERPT_INDEX.json` sha256 `f9a2f776…6443`, the final trimmed index that commits cited lines only. `counts.mjs` re-derives every committed/not-committed flag from the current index and fails if E changes it again. Of the 25 lines, 10 are committed. What closes:
  - **SR-C-01 (dai_han_anchor).** WS2 173–175 is committed under `SR-WS2-173-179` (卷二 1963110). The candidate no longer depends on the unpinned repo copy. SC-06 is not this candidate's correction.
  - **SR-C-02 (NC-01).** SC-06 applies to SR-C-02 only. It closes for reproducibility: WS2 177–179 is committed under the same entry. EC-07 concerns the old repo copy only.
  - **SR-C-03 (tuhoa_nham).** The v1 reproducibility blocker closes: WS2:76 (the heading) and WS2:82 (the 壬 row) are committed.
  - **SR-C-08 (combo_41).** The v1 scratch blocker closes: WS1:843 (定貴局) is committed as `SR-WS1-843` (卷一 7913704, excerpt file line 48). The 戍/戌 slip (EC-05) stays recorded. WS3:539 is also cited in the source identity, and it is not committed.
  - **Score effect.** The closures touch c2 and c8, but no score rises. c2 is still limited by ratification, variants, rival passages or AI-only readings. c8 MET still needs the NAJ reuse terms. Every WS3 line is uncommitted after the trim.
- **Criteria 7 and 9.** Reproducibility cannot meet either criterion. c7 needs a panel decision and c9 needs an independent human designer.

For each candidate, `practicalBlockers` names a role and an act. The roles are:

| Role | Who |
| --- | --- |
| `OWNER` | The project owner |
| `PANEL` | The formal Source Review panel |
| `DESIGNER` | An independent human example designer |
| `READER_MING` | A human reader of the NAJ print image |
| `READER_QING` | A human reader of classical Chinese |
| `LEAD` | The integration lead |

Every candidate carries at least these blockers:

- c7: a `PANEL` decision;
- c9: a `DESIGNER` design;
- c8: `OWNER` records the NAJ reuse terms.

Candidate-specific acts reference the open IDs: HW-01, HW-02, HW-04, HW-10, HW3-A-04, HW3-A-05, HW3-B-02, HW3-C-06, HW31-B-01/02, HW31-C-08, HWF-10 to HWF-13, TC-50 and TC-51.

## Task 2: the copyrighted rows ([COPYRIGHTED_ROW_REGISTRY.json](COPYRIGHTED_ROW_REGISTRY.json))

The registry is hash-only. It stores no T1, V1 or H1 text. Each row holds:

- `rowId`, `source`, `locator` and `kind`;
- `quoteSha256`: the NFC sha256, which equals the v2 inventory for all 53 quotes;
- `textLayerCheck`: the cited-lines sha256 and `quoteAtCitedLine`;
- `localCopy`;
- `classification`, with two axes:
  - `repoAxis` is MISSING_SOURCE for all 96 rows;
  - `localCopyAxis` is EXACT for 79 rows, HUMAN_REVIEW_REQUIRED for 6 cell sets and null for 11 locator-only rows.

Cell sets carry the v2 token check; they are not re-derived here. The cited-lines hash recomputes to the v2 value for all 89 rows that cite lines. Multi-range rows hash every range in cited order.

The T1 text layer has CRLF bytes, and its pin `7f1b3195…` is a hash of those raw scratch bytes. The contract's LF convention applies to committed files. Agent F did not re-download the T1 PDF; that work belongs to `t1-reacquisition/`.

## Evidence receipt

**Commands** (run from the repo root):

```
node <scratch>/sv3/F/build-registry.mjs
node <scratch>/sv3/F/build-candidates.mjs
node docs/knowledge/research/source-reproducibility-v3/source-review-update/counts.mjs                # exit 0, problems []
B3_SCRATCH=<scratch> node docs/knowledge/research/source-reproducibility-v3/source-review-update/counts.mjs   # exit 0, 89 rows rechecked
sha256sum <inputs and outputs>
```

Here `<scratch>` is the session scratchpad. The builders are scratch only: `build-registry.mjs` `348b03c8…d9cf` and `build-candidates.mjs` `afe7d266…7785`.

**Inputs** (sha256 of the LF content; the full values are in each JSON `inputs` block):

| Input | sha256 |
| --- | --- |
| source-reproducibility-v3/qing-excerpts/EXCERPT_INDEX.json (Agent E, final) | `f9a2f776…6443` |
| knowledge-wave-2/FORMATION_EVIDENCE_DELTA.json | full value in the JSON `inputs` block |
| knowledge-wave-3/temporal/SOURCE_REVIEW_CANDIDATES.json | `da04f42a…b164f` |
| knowledge-wave-3-1/source-review/SOURCE_REVIEW_DOSSIERS.json | `5fc0fd51…e739b` |
| source-reproducibility-v1/SOURCE_REVIEW_BLOCKERS.json | `9686f80e…d73d70` |
| source-reproducibility-v2/FINAL_ASSESSMENT.md | `906f1ae2…5783f` |
| source-reproducibility-v2/conflict-reassessment/CONFLICT_REASSESSMENT.json | `3e5e57ad…ea2f` |
| source-reproducibility-v2/SUPPORTING_SCRATCH_INVENTORY.json | `bd8700e4…a930a` |
| source-reproducibility-v2/supporting-scratch/SUPPORTING_SCRATCH_ROWS.json | `311db7ab…3478` |
| knowledge-first-batch-36/SOURCE_REVIEW_PREFLIGHT.md | `3b417745…27ca` |
| source-reproducibility-v3/CONTRACT.md | `69166501…aa8` |
| scratch T1 layer sv2/t1/tb_pypdf_regenerated.txt | `7f1b3195…b024` |
| scratch V1 layer vn/vtl/vtl.u.txt | `afb95d13…2d52` (vtl.pdf `38ca2325…641b`) |
| scratch H1 layer vn/hs.nfc.txt | `52c2ebd1…a0ff` (hs.html `341752de…8a85`) |

**Outputs.** The Lead recomputes these hashes at commit. Any edit changes them.

| File | sha256 |
| --- | --- |
| CANDIDATE_REASSESSMENT.json | `b7e2c87c…181c` |
| COPYRIGHTED_ROW_REGISTRY.json | `27789e54…9891` |
| counts.mjs | `0da8cef3…954e` |

`counts.mjs` is read-only. It checks:

- the input hashes;
- that the scores equal the frozen values;
- the eligibility logic;
- the stored counts;
- the inventory recount;
- the quote hashes, re-derived from the frozen packet in memory;
- that no T1/V1/H1 run of 16 or more characters appears in this directory;
- with `B3_SCRATCH` set, the cited-line hashes and quote positions.
