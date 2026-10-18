# Review notes

## Checkpoint 1

**Independent review.** A separate reviewer agent (Claude, not the author of this packet) read all Checkpoint 1 files and cross-checked them against the following:
- Batch 6 `scan-collation.json`, Batch 34 `PRINT_VERIFICATION.md` and Batch 36 `edition-proposal.json` / `VERIFIED_INTAKE.md`;
- the PR #78 and PR #81 packets;
- `sources.json` and the engine sources.

It also ran both scripts and mutated the validator inputs in memory. It is an AI reviewer, not a human expert.

**Findings:** 3 blocking and 12 minor. All were checked against the sources and fixed.

| # | Finding | Fix |
| --- | --- | --- |
| B1 | README overstated agreement among the AI passes (酉/巳 crop alternative, 使/便, disputed 卷 label, 太/大 and 胥 uncertain) | README and matrix rows now state exact agreement and disagreement |
| B2 | `REVIEW_NOTES.md` was linked but missing | this file |
| B3 | The validator passed 7 in-memory corruptions | Each item below is now checked; [mutation tests](validate-checkpoint1.test.mjs) cover these cases. Writing those tests exposed one further weakness (a loose prefix match), which was replaced by exact coverage. |
| | | Quote audit: requires exact coverage of every unfound quotation |
| | | Supersessions: `{path, quote}` targets checked verbatim; the target must be a file |
| | | T1: compared to the registry `contentSha256` exactly |
| | | Regions: URL and bytes checked as well as hash |
| | | Mirror rule: checked against the engine source text |
| | | Batch 6/34/36 inputs: pinned |
| | | H1: the unreproducible boolean is no longer asserted |
| M4 | Corrections first made in PR #81 were presented as new | `firstCorrectedIn` added; the evidence-gain file separates what is new in this run |
| M5 | EI-SUP-02 cited the wrong PR #78 file | now PR #78 README and QUAN_743_ANALYSIS |
| M6 | EI-SUP-03 quotation not verbatim | verbatim, plus the NEW_INDEPENDENT_EVIDENCE label |
| M7 | The H1 section-identity claim cannot be reproduced from the repository | Downgraded; the repository-checkable substitute is used instead |
| M8 | V2 page entry was null in the JSON | recorded as 99–100 and validated |
| M9 | B8D17 mapping ignored the six-name 火 list | B8D17 row added; the 天府/天機 cohost row is labelled record-level |
| M10 | S1 tail, S2 and n153 were under-credited | split and added |
| M11 | Integrator notes were mixed into the blind reader's uncertainties | moved to `integratorNotes` |
| M12 | Title-leaf credits were misattributed | Batch 6's 葉梓行 and 恭閱 recorded |
| M13 | n129 hash missing; cover-slip comparison was imprecise; "南陽堂" label; only 3 of 5 reproduced hashes cited | all corrected |
| M14 | Structural sourcing was overstated (the mirror rule is not in the verse; the verse comes from the iztro lineage) | corrected |
| M15 | "Same digitization" was listed as verified | now "observed (AI visual comparison)" |

**Mechanical checks after the fixes:**
- `validate-checkpoint1.mjs` passes.
- Mutation tests: 8/8 pass.
- `structural-derivation.mjs` output is unchanged.
- Docs link check and `git diff --check`: see the commit.
- No file outside this packet changed.
