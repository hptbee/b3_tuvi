# Final research validation

From repository root:

```bash
node docs/knowledge/research/knowledge-first-batch-13/validate.mjs
node docs/knowledge/research/knowledge-first-batch-14/validate.mjs
node docs/knowledge/research/knowledge-first-batch-15/validate.mjs
node docs/knowledge/research/knowledge-first-batch-16/validate.mjs
node docs/knowledge/research/knowledge-first-batch-17/validate.mjs
node --test docs/knowledge/research/knowledge-first-batch-17/validate.test.mjs
npm run docs:links:test
npm run docs:links
git diff --check
git diff --cached --check
```

All five validators executed after final consolidation: PASS. Protected historical hash counts13→17:229,244,256,268,282. Each also validates prior committed snapshot, cumulative IDs/index, source references/evidence spans,18disposition continuity and closed approval scope. Batch17additionally reconciles all168cells,94comparison objects, claim metadata and architecture hashes.25tests passed:19inherited baseline,3Batch13integrity regressions and3Batch17consolidation tests. Earlier13–16checkpoint runs each passed their22test suite; documentation test and link checks passed at every checkpoint. No skipped check reported PASS.

No application code changed, so applicationCI, frontend tests and browserE2E were not run. No domain formula or new interpretation approved, no reachable chart fixtures invented. Validation does not establish historical correctness, print authentication, rights to public narration or prediction accuracy.

Baseline main96898fd mergesPR72. Five commits are sequential, one branch, no merge/deploy. Final Batch17SHA is the commit containing this file; use `git log --oneline 96898fd..HEAD`. Prior checkpoints5fea657,aa8ae81,0a2787a,75cbe4a remain independently reproducible through their own committed snapshots.
