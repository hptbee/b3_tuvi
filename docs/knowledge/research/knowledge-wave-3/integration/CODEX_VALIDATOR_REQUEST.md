# Codex request: packet validator for knowledge-wave-3

**Status.** The repository owner told the Lead not to wait for Codex, so the Lead implemented checks 1–9 as `../validate-wave3.mjs`, with tests in `../validate-wave3.test.mjs`. Check 8 is implemented without the FINAL_ASSESSMENT figure comparison. Check 10 is not implemented, because no text sha256 is recorded for the new transcription. Codex review of the validator is requested.

## Why CI needs it

`scripts/research/validate-research.mjs` (`packetCommands`, L313–328) treats `docs/knowledge/research/knowledge-wave-3` as a new packet, because it contains JSON and MJS. CI therefore requires two files at the packet root:

- a non-test `validate*.mjs`;
- a `*.test.mjs`.

Without them CI reports `FAIL Research packet lacks validator`. It does not skip the packet. CI must not be weakened to get past this.

Wave 2 (PR #87) was merged without a packet validator. PR #88 (`30c439a`) then added `scripts/research/wave2-integrity.mjs`, which checks merged Wave 2 read-only from outside its frozen packet. It also added a guard that rejects new material inside historical research groups, and that guard requires a separate versioned addendum at the research root with its own validator and tests. Wave 3 is such a root packet, so it needs its own validator and tests.

## Requested read-only checks

The validator must not write files. Each check below lists the file it runs on and what it requires.

1. **Structure.**
   - Files: `README.md`, `formation/`, `supporting/`, `temporal/`, `integration/`.
   - Every file listed in each directory's README exists.
   - Every JSON file parses.
   - Every file is UTF-8 with LF line endings.
2. **Formation.**
   - File: `formation/FORMATION_ADJUDICATION.json`.
   - Exactly 63 unique `combinationId` values.
   - They equal the IDs in `knowledge-wave-2/FORMATION_EVIDENCE_DELTA.json` and in `combination-research.json`.
   - `evidenceClass.title` is one of the nine classes in `integration/BASELINE_AND_CONTRACT.md`.
3. **Triage.**
   - File: `formation/OBSERVATION_TRIAGE.json`.
   - Exactly 167 unique observation IDs.
   - Every observation ID referenced from the adjudication exists in the triage.
   - The stated counts by category and by priority equal the recomputed counts.
4. **Predicate specs.**
   - File: `formation/PREDICATE_SPECIFICATIONS.json`.
   - Every spec is labelled PROPOSAL.
   - Every spec references an existing `combinationId`.
   - No spec claims runtime authorization.
5. **Supporting stars.**
   - Files: the `supporting/*.json` files.
   - Every excerpt has a locator.
   - Every record carries a witness or profile tag.
   - `coverage-model.example.json` is flagged as an example only.
6. **Temporal.**
   - File: `temporal/TEMPORAL_MATRIX.json`.
   - Row counts by kind, profile and attestation equal the stated counts.
   - Every `wave2Row` reference exists in wave 2.
7. **Source Review.**
   - File: `temporal/SOURCE_REVIEW_CANDIDATES.json`.
   - The MET/PARTLY/NOT_MET/N_A tallies equal the per-criterion vectors.
   - No candidate is marked eligible unless all ten criteria allow it.
8. **Integration.**
   - Files: `integration/CROSS_DOMAIN_CONFLICT_REGISTER.json` and `integration/FINAL_ASSESSMENT.md`.
   - Every register item references existing track files.
   - Every scripted figure in FINAL_ASSESSMENT equals the output of the counts scripts (`formation/counts.mjs`, `supporting/counts.mjs`).
9. **Invariants.**
   - The packet contains no `expertVerified: true`.
   - No file outside the packet changed, apart from the docs indexes and the frozen manifest.
   - The 168-cell index metrics are unchanged: 187 / 167 / 1.
10. **Hashes.** The sha256 values of new W1 transcriptions (for example `temporal/w1_juan3_f79_C.txt`) equal the values recorded in the track docs, after LF normalization.

The tests should cover at least one failing fixture per check.

## Related test

One repository test fails locally on this branch: `validate-research.test.mjs`, "real base-anchored CLI rejects manifest-blessed in-place evidence that baseline accepted". The test clones HEAD and runs the `cb499ce` validator against it, so it lists every packet that has no validator. On a clone of `main` (`30c439a`) the same test fails locally for `knowledge-wave-2` alone; on this branch it fails for `knowledge-wave-2` and `knowledge-wave-3`. The wave-3 line goes away once this validator exists. **In GitHub CI on this branch the test fails for `knowledge-wave-3` only** (test 48). So on CI this failure is caused by this PR, and only the validator fixes it. The `knowledge-wave-2` line appears only in local runs.

## Integration

If Codex provides the validator on a branch, the Lead merges it into `claude/knowledge-wave-3-parallel` before the final freeze. The freeze is run with LF content (see wave-2 commit `ead4c02`). Until the validator exists, the PR stays Draft and blocked.
