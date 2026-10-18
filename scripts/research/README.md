# Knowledge Research CI

The `research` job in [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml) runs on every push and pull request:
1. `node --test scripts/research/validate-research.test.mjs`
2. `node scripts/research/validate-research.mjs`
3. `node scripts/research/freeze-research.mjs --check`

It has no path filter, needs no `npm ci` and no browser, and takes about 10–20 seconds.

## Trust root: the base commit

The check compares the change against its **base**:
- **pull request:** the merge-base of the PR base and head;
- **push:** `before`, or the merge-base with the default branch for a new branch;
- **manual dispatch:** the merge-base with `origin/main`;
- **local run:** `RESEARCH_CI_BASE=<sha>`.

Everything that decides what is "frozen" is read **from the base commit with git**, not from the working tree. That covers the `historicalSnapshots` of every batch `evidence.json`, the frozen manifest, and this directory's [`research-ci.config.json`](research-ci.config.json).

A change therefore cannot legitimise itself:

| Attempt | Result |
| --- | --- |
| Add a new `evidence.json` whose snapshots bless a modified file | Ignored: snapshots are read from base only |
| Add a manifest entry with a modified file's new hash | Rejected: an addition for a path that existed at base must equal its base content |
| Rewrite or remove a manifest entry | Rejected |
| Loosen the policy (extra mutable paths, smaller scope, lower floors, repointed tools or disposition pointer, new overrides, changed claim pins) | Rejected unless declared in `policyChanges` with a reason and an authorization. The base value stays in force otherwise. |
| Repoint the canonical index to a permissive refresh tool | Rejected: `refreshToolRef` must equal the pinned `reuse.refreshIndex` |
| Leave a pre-existing in-scope file unfrozen | Rejected |

Every policy change, declared or not, is written to the job's step summary so a reviewer sees it.

## What is enforced

| Check | Fails on |
| --- | --- |
| Frozen history (scope: `frozenScope` in the config) | A modified or deleted research packet, claim registry, decision, passage, source registry or provenance file. Old snapshot entries outside the scope (for example backend or AutoDev files) are not enforced. |
| Canonical index | Stale index; rollback to an older snapshot; a non-empty record file missing from the index; metrics below the floors |
| Records | Duplicate IDs; missing evidence, dossier or record files; unknown source or edition IDs; broken span hashes (Batch 18 `checkEmbeddedSpans`); status-contract violations from Batch 5 onward (Batch 7 `validateStatuses`; Batches 2–4 predate the contract) |
| Comparisons | Endpoints pointing to unknown records or comparisons |
| Dispositions | Violations of the latest carry-forward against its predecessor (Batch 7 `validateDispositions`); any resolution claim |
| Approved claims | Registry, decision or span differing from the pins; changed approval, release, expert, source, edition or wording; changed count or identity |
| New research packets | A failing `validate*.mjs` or `*.test.mjs` in a packet that did not exist at base |

**Why only new packets run their own validators.** A packet is frozen once merged, so later changes to it fail the frozen-history check anyway. Packet validators are often checkpoint-bound (they assert the canonical state of their own checkpoint), so running them after later batches would fail by design.

**Why historical batch validators are not run against `main`.** Each `knowledge-first-batch-N/validate.mjs` asserts that the live canonical index equals its own snapshot and that nothing outside its batch changed since a fixed baseline. It passes at its own checkpoint commit and fails on any later `main` by design; such a failure says nothing about the historical snapshot. CI protects the same artifacts by hash instead. To replay one at its own commit in a temporary LF worktree (optional, manual):

```bash
node scripts/research/replay-checkpoint.mjs docs/knowledge/research/knowledge-first-batch-36
```

**Browser E2E.** Research-only changes do not trigger it: `requiresBrowser` only selects `frontend/e2e`, Playwright and frontend package changes. Code-only changes still run the core research checks (cheap) but no packet validators.

## Making a legitimate change

| Change | What to do |
| --- | --- |
| New research packet | Add the files, run its validators, then `node scripts/research/freeze-research.mjs` to append them to the manifest in the same change. The tool never rewrites existing entries. |
| New records or index refresh | Use the packet's refresh tool. Repointing `reuse.refreshIndex`, or raising floors, goes in the config; repointing needs a `policyChanges` entry. |
| New disposition carry-forward | Point `latestDispositions` at the new file and add a `policyChanges` entry. |
| Authorised change to a frozen file (for example a `sources.json` edition registration) or an approved claim | Separate authorization first. Then add `frozenOverrides["<path>"] = { sha256, reason, authorizedBy }` and/or new `claimPins`, plus the matching `policyChanges` entries. |

## Limits

- The validator code, `.github/scripts/browser-test-scope.mjs` and the workflow are not self-protecting; review is the control.
  - Recommended: branch protection on `main` and a CODEOWNERS entry for `scripts/research/**`, `.github/**` and `docs/knowledge/interpretation-*`. These are repository settings and were not changed here.
- `policyChanges` and `frozenOverrides` are declarations visible in the diff and the step summary. They are not cryptographic authorization.

Tests (`node --test scripts/research/validate-research.test.mjs`, 24 cases) cover:
- the real tree against the real base;
- base-only trust (new `evidence.json` attack); unparseable base evidence; manifest additions, rewrites and removals; scope enforcement and coverage;
- historical modification, deletion and CRLF tolerance;
- policy loosening (undeclared and declared) and overrides;
- change-range resolution for pull_request, push (new branch, deletion), dispatch and invalid SHAs;
- stale index, rollback and refresh-tool pin;
- records, comparisons, claims, decisions and spans;
- research-only versus code-only selection; packet tests running with their validator; failure propagation.

### Pushes that integrate main

A merge push can import research packets absent from the feature branch's previous HEAD.
Their checkpoint-bound validators must not run against a newer canonical index. Research CI
recognizes them as historical only when every file, including the complete path set, exactly
matches the reachable merge-base with `origin/main`. Added, removed or modified files retain
normal packet execution. The JSON summary lists `historicalPacketsFromMain` and the exact
`historicalMainSnapshot`; these are not reported as executed tests. Base-anchored hashes,
canonical-index checks, claim pins and all other integrity gates continue to run.
