# Phase 13 R39 / R60 — dependency graph and R61 disposition

**Status:** R60 evidence/tool complete for the inspected checkpoint; R61 remains blocked, not implemented. This does not activate Docker, amend its COPY declarations, admit sources, change the release artifact, or satisfy a merge/publication gate.

The graph is tied to accepted main `0f96d3ff79fc2c26bf278a2ceb37cdaecead7dbc` and inspected PR #1207 commit `811f4448a78a145419306e9aa1d34a11c6ddeada`, tree `f6c44e3f388ac1cf8b00d722fa7e7cc54c2daaf3`. The historical builder trace recorded 471 distinct successful reads, 207 covered by runtime COPY declarations, 264 omitted. The current independent reconciliation verifies all 264 exact Git blobs and raw byte hashes, unchanged source registry/rights matrix, and the omitted status against the actual runtime stage COPY declarations. The prior actual executor construction/warm trace at the inspected commit observed 114 of the 264 paths among 263 distinct executor construction/warm reads; 150 were not observed in that scope.

The summary is [SUMMARY.json](SUMMARY.json). It contains no raw source, unpublished prose, transcript, per-path evidence, or private reviewer identity. The per-path JSON/CSV graph is maintained separately as private evidence. The graph rechecks existing real read evidence, not a new exhaustive closure trace; its literal-reference edges are historical metadata, not proof of complete call chains. All 264 paths were read by the canonical builder. **Not observed by this executor trace does not mean removable.** A WITHHELD marker occurs in 38 paths (a subset, not 38 additional paths), and a record's publication status cannot authorize distribution of its inputs.

## Partition and minimum next evidence

| Classification | Paths | Executor observed | Executor not observed | Explicit unresolved | No inspected positive rights | WITHHELD marker subset |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Candidate/release batch | 125 | 13 | 112 | 125 | 0 | 35 |
| Source/unit/relation | 87 | 86 | 1 | 35 | 52 | 1 |
| Governance | 27 | 0 | 27 | 0 | 27 | 0 |
| Source text | 11 | 8 | 3 | 0 | 11 | 0 |
| Research/source metadata | 6 | 3 | 3 | 2 | 4 | 0 |
| Planning | 3 | 0 | 3 | 0 | 3 | 0 |
| Explicitly private proposals | 2 | 2 | 0 | 2 | 0 | 2 |
| Controlled general-basis inputs | 2 | 2 | 0 | 0 | 2 | 0 |
| Review | 1 | 0 | 1 | 0 | 1 | 0 |
| **Total** | **264** | **114** | **150** | **164** | **100** | **38** |

The original source-text grouping of 13 comprises 2 iztro QA pinned digital-family paths, 1 modern Tân Biên working-text path, 8 W1/NAJ AI-transcription paths, and 2 already-released project general-basis inputs. The last 2 are classified separately above. Existing records on these groups are not a redistribution/authentication grant. No new legal determination or outside source fetch was made.

- Mixed candidate and relation packets require a separately reviewed, per-field admitted projection, retaining complete source-checked peer/negative semantics. Do not distribute authored or withheld records wholesale.
- Governance, planning and review inputs require a separately accepted trust contract and independent trusted anchor binding the accepted base, policy, artifact and relevant input digests; the package cannot self-authorize.
- Source text and research metadata require exact source/edition admission evidence and a human-recorded rights/authentication basis or a separately verified permitted replacement. The existing rights matrix remains releaseAuthorized:NO; editorial approval of prose is not authorization to distribute raw source.
- Explicitly private proposals must stay private. Even a typed projection requires explicit field-level rights/admission and proof of contention/peer parity.
- R61's smallest computationally plausible candidate is the supporting general-basis input. Prior private evidence reconstructed its exact 79 records / 117,754 bytes, then proved actual builder and executor parity under byte injection, including actual negative controls. But the existing pinned-file loader still physically requires the original file. This is not an authorized path reduction. The other general-basis input has curated provenance/theme differences and no accepted exact reconstruction rule. Both require independently governed admission and an accepted trust anchor before a real loader replacement.

**R61 actual removals and new admissions: 0/264.** No group has the required positive admission and independent trust path at the inspected commit. Before counting any reduction, actual loader execution must omit the original physical path, verify the admitted projection against an independent accepted anchor, preserve canonical artifact and exact public behavior including negatives/withheld semantics, and fail closed on stale, missing, replaced or invalid inputs. No capsule/prototype parity changes the count. See the existing [release governance](../../../tuvi/RELEASE_GOVERNANCE_V2.md) source/authentication/rights separation. Owner-approved domain, editorial and QA authority does not itself clear source rights.

## Reproduce the graph privately

Use Python 3.10+ and full Git history. The three input paths point to the retained **private** historical inventory, executor intersection, and executor trace respectively. Do not commit them or the per-path outputs. The private output directory must not exist and must be outside every Git worktree; its parent must exist. A stale dependency byte, Git blob, rights matrix, trace intersection, or COPY declaration fails the tool rather than applying an admission heuristic.

From repository root, with the authorized evidence materialized outside the checkout:

```sh
python3 scripts/verification/r39-dependency-graph.py \
  --repo . \
  --inventory "$PRIVATE_INVENTORY" \
  --intersection "$PRIVATE_INTERSECTION" \
  --trace "$PRIVATE_EXECUTOR_TRACE" \
  --private-out "$PRIVATE_GRAPH_OUTPUT"
PYTHONDONTWRITEBYTECODE=1 python3 scripts/verification/r39-dependency-graph.test.py
```

The tool writes `dependency-graph.private.json` (structured path/consumer/purpose/source family/rights/evidence/test/disposition rows) and `dependency-graph.private.csv`. Only its aggregate `summary.json` is intended for repo review. The actual output graph SHA-256 was `a3a12f6c4d639c1bf58773facdbe2de951d2358e031faeec5653722b075442e5`; CSV SHA-256 `1568f6a89a7605fa1c04c431c3050fbe4ff033a123bd21c78fd89ffbcb9be6fa`; summary SHA-256 `8a0ef9e6369cb2866a3c6d8512a052cea8cc3efa85eb60f37d2d3c46a70bc4c7`. The final utility run reproduced identical graph/summary bytes, its four focused boundary tests passed, and a changed digest in the real intersection evidence was rejected (exit 1, no graph emitted).

## Actual focused local regressions

Linux, Node v22.24.0 at the inspected #1207 source commit (no Docker engine). These are intentionally narrow scopes, not a full-suite PASS or image/deployment result:

- `node --test --test-name-pattern='every registered V3 (wave cohort|identity)|every supporting contextual receipt' backend/test/starRuntimePackaging.test.mjs`: actual 1/3 PASS, exit 1; wave-cohort COPY closure fails on six missing paths; admitted-only derivation fails with `V3_SOURCE_OR_DEFINITION_INVALID`; the scoped supporting-context pin inventory passes. Private log SHA-256 `b65b8880f1f2d072e0bfbd36bda77598115c147c4a425332dc93ddeb84f37c83`.
- `node --test --test-name-pattern='default public endpoint serves only|declared production image data supports' backend/test/v3PublicGateway.test.mjs`: actual 1/2 PASS, exit 1; default real HTTP public release-only/private-path isolation passes, the Git-less simulated production-image declaration test fails on an omitted required authority record. Private log SHA-256 `d8a97c7fcd77a976f413351e97e9b6bf023b6c1ea7408d34382bde4d433f19da`.
- Docker build/deployment **NOT_RUN — DEFERRED**. The observed static and Git-less failures remain actual failures. Do not erase them, conflate them with the deferred engine, or broaden a COPY allowlist to make them pass.

No registered release, runtime evaluator, source gate, rights record, authority pin or deployment configuration was changed by this diagnostic tool and evidence.
