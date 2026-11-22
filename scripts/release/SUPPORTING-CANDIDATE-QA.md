# Supporting candidate release QA

Run from a clean checkout. Pass each candidate package explicitly so the report can identify conflicts across packages. The command reads candidate files, the active authority and the canonical V3 artifact. It makes no changes to the repository.

```sh
batch_dir=docs/engineering/release-preparation/supporting-150-expansion-anti3/batches
args=()
for batch in "$batch_dir"/batch-q*/batch.v1.json; do args+=(--input "$batch"); done
node scripts/release/preflight-supporting-batches.mjs --release-qa "${args[@]}"
```

Exit 1 means a technical failure, including an unavailable or stale canonical artifact. Exit 2 means the packages passed technical preflight and remain withheld. This candidate command never grants permission to publish. The JSON includes the checked-out SHA, working-tree status, package errors, conflicts and per-unit checks with next actions. A dirty checkout can differ from the named commit.

Source and editorial byte checks establish reproducibility of the supplied evidence. The editorial field and paragraph digests are checked independently of approval records. The report distinguishes active authority from offline witness structure and retains unresolved applicability blockers. Independent editorial review, authorized publication, runtime authorization and public chart serving each need separate evidence from the canonical release process.
