# Supporting-Star release acceptance

Run from a clean checkout after installing the backend lockfile dependencies. Pass the last accepted revision to compare coverage and released unit digests before and after a batch.

```sh
node scripts/qa/supporting150-acceptance.mjs --compare=<previous-accepted-sha>
```

The command prints a JSON summary with both Git SHAs, the committed artifact hash, distinct released Supporting-Star cells, any removed cells or changed released digests, and the exit status of each existing check. Subprocess output is intentionally withheld from the summary. If a check fails, rerun its recorded command in the isolated checkout for diagnostics. A changed released digest requires separate review of the authorized correction history before accepting the batch.

The candidate and runtime suites include historical assertions tied to their named waves. If a later release changes their expected inventory, reconcile those assertions against the new canonical evidence. This command performs engineering acceptance. Editorial approval, source authentication, rights clearance, and Owner adoption still require their existing evidence.
