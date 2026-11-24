# Supporting-Star release acceptance

Run from a clean checkout after installing the backend lockfile dependencies. Pass the last accepted revision to compare coverage and released unit digests before and after a batch.

```sh
node scripts/qa/supporting150-acceptance.mjs --compare=<previous-accepted-sha>
```

The command prints a JSON summary with both Git SHAs, the committed artifact hash, distinct released Supporting-Star cells, any removed cells or changed released digests, and the exit status of each existing check. Subprocess output is intentionally withheld from the summary. If a check fails, rerun its recorded command in the isolated checkout for diagnostics. A changed released digest requires separate review of the authorized correction history before accepting the batch.

The candidate and runtime suites include historical assertions tied to their named waves. If a later release changes their expected inventory, reconcile those assertions against the new canonical evidence. This command performs engineering acceptance. Editorial approval, source authentication, rights clearance, and Owner adoption still require their existing evidence.

The inventory audit checks candidate and ownership identities and enumerates the decision-stage cell ceilings. The witness replay checks 518 controls and returns exit 1 for evidence disagreements. At baseline `9093435b`, 15 Q1–Q4 negative controls disagreed with the frozen unit-level live label. A versioned [per-control evidence file](../../docs/engineering/release-preparation/supporting-150-expansion-anti3/q1-q4-live-control-expectations.v1.json) records the live result for those 15 controls, bound to the original batch bytes and published authority pins. Fourteen lack the host star and one lacks Kình Dương, a required co-host for Thiên Sứ in Tật Ách. Both return `NO_MATCH` after active SUP-ZONE permits the placement check. A host-present control with unresolved source evidence still returns `UNRESOLVED`. The replay compares exact negative reasons and continues to check all historical outcomes. All 40 Q units remain prepared and withheld from public routes.

Regenerate the evidence for comparison with `node scripts/release/supporting-q-live-expectations.mjs`. Any future authority or frozen batch pin change requires an explicit follow-forward evidence update.

Anti 1 can use the canonical comparison and HTTP suites when accepting an authorized batch. The current artifact has 35 registered Supporting-Star units across 33 cells. Lộc Tồn × Điền Trạch `:1` and `:2` share a cell, `:1` is withheld, `:2` is released, `:3` is excluded and `:4` remains an unpublished sibling. The Owner-path check derives the candidate and decision worklist from the pinned inventory and live authority. Run `node scripts/qa/supporting-150-owner-path.mjs --summary` for the three conditional ceilings and omit `--summary` for per-candidate source, predicate, witness and registry gates. The two locator cells at the 43-cell stage also require SUPSET decisions. Later stages include extended decisions beyond their milestone labels.

For per-unit engineering diagnostics, use the existing preflight's [candidate release QA mode](../release/SUPPORTING-CANDIDATE-QA.md). Its exit 2 means the inspected prepared candidates are blocked from promotion, even when technical validation passes.
