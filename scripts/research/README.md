# Knowledge Research CI

Read-only citation migration diagnostics are available through
`node scripts/research/citation-remediation/plan.mjs --dry-run`.
See the [engineering plan and trust/compatibility limits](../../docs/engineering/CITATION_REMEDIATION_PLAN.md).
This command neither replaces quotations nor authorizes frozen overrides.

The `research` job in [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml) runs on every pull request and every push to `main` (and manual dispatch), unconditionally, never path-filtered:
1. `node --test scripts/research/validate-research.test.mjs scripts/research/audit-integrity.test.mjs scripts/research/wave2-integrity.test.mjs`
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

- `freeze-research.mjs` pins the bytes Git will store, not the raw working-copy bytes: it asks `git hash-object --path` for the clean-filtered blob id and pins the raw or CRLF-to-LF content that reproduces it, refusing to pin otherwise. `--check` also verifies every index-tracked pin against the committed blob (`Frozen pin does not match committed (index) blob`, counted as `pinBlobMismatch`), so a CRLF hash of an LF blob fails before CI. Write mode exits 1 without writing the manifest if a new pin would not match. It never rewrites an existing entry.
- The validator code, `.github/scripts/browser-test-scope.mjs` and the workflow are not self-protecting; review is the control.
  - Recommended: branch protection on `main` and a CODEOWNERS entry for `scripts/research/**`, `.github/**` and `docs/knowledge/interpretation-*`. These are repository settings and were not changed here.
- `policyChanges` and `frozenOverrides` are declarations visible in the diff and the step summary. They are not cryptographic authorization.

Tests (`node --test scripts/research/validate-research.test.mjs scripts/research/audit-integrity.test.mjs scripts/research/wave2-integrity.test.mjs` plus audit integrity cases) cover:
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

## Trust and packet hardening

All recognized trust settings, including `researchRoot`, `sourceRegistry` and
`frozenManifest`, participate in the base-policy comparison. Unknown policy keys
fail validation. Declarations describe reviewable changes; `authorizedBy` is a
statement in a file, not authenticated owner approval. Code/workflow review and
repository protection remain necessary. No maintainer or protection settings are
created by these checks.

CI requires a retrievable comparison base, policy and manifest. Missing or shallow
history, missing event SHAs and Git read failures fail closed. A local checkout
without a base can explicitly opt into `RESEARCH_CI_LOCAL_UNTRUSTED=1`; its output
is non-authoritative and this option cannot enable fallback in GitHub Actions.
Initial policy bootstrapping is not accepted by the CI orchestrator.

New packet discovery includes new subdirectories inside existing research groups.
A new scope containing JSON/MJS anywhere below it, or named `knowledge-first-batch-*`,
requires a non-empty `README.md`, a root `validate*.mjs` entry and root `*.test.mjs`
tests. Validators and tests both execute and either nonzero result fails the job.
Ordinary Markdown navigation folders need no packet validator. Frozen historical
packets imported unchanged from reachable main retain their snapshot exemption;
the complete path set and bytes must match, while current integrity checks remain
mandatory. Batch37's existing README, validator and tests satisfy the new contract.

The current-state job also runs `audit-integrity.mjs` read-only over PR83's 94-gap
register and 39-formation supplement. Its tests corrupt in-memory copies. Compatibility
with provisional V1 and existing numeric bibliographic suffixes is explicit: a
page/line/section suffix checks the containing file, not the source's historical
meaning. Existing hashes still protect the exact artifact bytes.

## Extending an existing historical packet

A new manifest entry does not authorize new material inside a historical research
group. New JSON, MJS, nested data, Markdown notes and renamed payloads are rejected
there by the base-anchored extension guard. Use a separate versioned addendum at the
research root with its own scope, validator and tests. This preserves old checkpoint
semantics instead of rerunning their validators against a newer index.

A documentation-only Markdown correction needs an exact `frozenOverrides` hash,
reason and explicit review declaration under the existing protected policy contract.
This is not authenticated approval, and it grants no source or interpretation
permission. Non-Markdown evidence must use an addendum. Existing frozen files
continue to use the original hash/override protections. See
[the follow-up assessment](../../docs/engineering/quality/RESEARCH_CATALOG_FOLLOWUP.md).


Merged Wave 2 is also checked read-only by `wave2-integrity.mjs` outside its frozen
packet. JSON/link/identity/count checks do not approve source semantics. The static
maturity report is checked against the frozen Batch37 index snapshot, so later
canonical coverage growth does not invalidate historical reporting. The current
canonical index still undergoes its separate deterministic rebuild and floor checks.
No packet code is executed by this checker.
