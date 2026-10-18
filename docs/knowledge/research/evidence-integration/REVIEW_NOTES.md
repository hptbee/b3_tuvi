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

## Checkpoint 2

**Independent review.** A separate reviewer agent (Claude, not the author; an AI, not a human expert) inspected the uncommitted diff, ran the validator and tests, and probed the validator with in-memory mutations. It confirmed that no claim, decision, span, registry, index, backend or frontend file changed.

**Findings:** 3 blocking and 7 minor. All were checked and fixed.

| # | Finding | Fix |
| --- | --- | --- |
| B1 | The claim check omitted the 退宮/退官卸職 tail variant in both Quan Lộc Cơ–Cự claims (already listed by Batch 34). It also labelled the other claims "none found" though they were never re-read. | 冊2 f.20 column 2 read in this run (W1-R34, single AI read: 退官). Six claims now carry notes; 7 are marked "agreement reported, not re-verified"; the Tân Biên claim is marked W1 not applicable. Predicates are unaffected. |
| B2 | B4D10 cited an unverified T1 p.150 quotation and claimed `LIKELY_ORIGIN_IDENTIFIED` | The quotation is marked "reported by PR #81, not re-verified". The outcome is now structurally constrained / requires further evidence. |
| B3 | "Same digitization" was re-stated as verified in README, roadmap, audit and policy | All now say "by AI visual comparison" |
| M4 | EI37-S04 printed 酉 without its uncertainty and inferred transmission history | Reads 居酉〔巳?〕地 with the AI-only note. `historicalTransmissionNarrowedThisRun: false` restored on all 20 observations. The cropping cause is attributed to the integrator. |
| M5 | Ledger contradicted where the uncertain flags appear | reworded |
| M6 | EI37-S02 used W1 as its source though the new evidence is V1; EI37-S06 labelling diverged from Batch 6 B6C01 | S02 now references V1 (W1 basis = B6C07/S147); S06 is aligned with B6C01 |
| M7 | S03 folio inconsistency; the Tướng note lacked the blind reader's page-turn caveat | fixed |
| M8 | "Byte-identical" dispositions (the file is re-serialised); earlier outcome labels dropped; all evidenceRefs pointed to one file | "value-identical"; earlier labels kept alongside `NO_NEW_EVIDENCE`; specific evidence files for the 6 touched dispositions |
| M9 | Validator gaps (truncated or swapped retained text, bogus disposition IDs, human-verified status, empty arrays, span hashes, per-claim predicate flags, re-review list, outcome vocabulary, resolution wording, hard-coded counts, no canonical mutation test) | All checked. Retained text is now anchored to the start of its expected line. Counts are computed. Mutation tests were expanded. |
| M10 | Documentation counts and links | REVIEW_NOTES gained this section; the unchecked "14,344" figure was removed; "6 gain observations (5 narrowing, 1 dependent-witness)" |

**After the fixes:**
- `validate-checkpoint2.mjs` and `validate-checkpoint1.mjs` pass.
- Packet tests: 13/13 pass.
- Docs link check and `git diff --check`: see the commit.

## Checkpoint 3

**Independent review.** A separate reviewer agent (Claude, not the author; an AI, not a human) attacked the CI change. It worked on scratch copies and a scratch clone, simulating pull_request events over real commits.

**Findings:** 4 blocking and 8 minor. All were fixed, by redesigning the validator around the base commit as trust root.

| # | Finding | Fix |
| --- | --- | --- |
| B1 | A new `evidence.json` could bless a modified frozen file (union taken from the working tree) | Snapshots and the manifest are read from the base commit with git. Reproduced end-to-end on the real tree: now FAILS. |
| B2 | A manifest *addition* could bless a modified file; the base check was skipped on some events | Additions for pre-existing paths must equal base content (reproduced: now FAILS). The base comes from the event's merge-base for every event type; `git show` errors fail closed. |
| B3 | Old snapshots covering backend/AutoDev files would block product work | Only `frozenScope` is enforced (`docs/knowledge/decisions` added to the scope explicitly) |
| B4 | Broken link to `FINAL_VALIDATION.md` | File created |
| M5 | `refreshToolRef` read from the mutable index | Pinned as `reuse.refreshIndex`; a mismatch fails |
| M6 | Config was an unprotected trust root | Policy is read from base. Loosening requires `policyChanges`; every change goes to the step summary. CODEOWNERS and branch protection are recommended in the CI README (repository settings, not changed). |
| M7 | Two-dot diff gave false positives on stale PRs | Diff against the merge-base |
| M8 | Changed-packet validators are checkpoint-bound | Only packets new at base are executed; packets are frozen at merge (documented) |
| M9 | Unfrozen files were unenforced; `--check` always exited 0 | Base in-scope files must be frozen; `freeze-research.mjs --check` exits 1 when anything is unfrozen and runs in CI |
| M10 | Unparseable `evidence.json` was skipped; `git show` stderr was noisy | Reported as a problem; `stdio: 'pipe'` |
| M11 | Tests did not exercise the trust root, `changedPaths`, failure propagation, or decision and span changes | 23 tests, with a fake git for base-anchored attacks |
| M12 | README overstated the guarantees | Rewritten, with a Limits section |
