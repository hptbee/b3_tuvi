# Published supporting-family preparation receipt

Date: 2026-11-09 UTC. Engineering scope only; no editorial review, publication,
source authentication, rights clearance or deployment is asserted.

## Scope and readiness

Recovered implementation base: `19a85045f92350e03509c79056281791de3756de`, branch
`phutinh/supporting-published-closure`. The existing private full-corpus APIs and
their return structures remain available. Four fixed published loaders prepare
only their pinned supporting families: Giải Thần (2 units), Thiên Không (1),
Thái Tuế / Tướng Quân (2), and Lưu Hà / Phá Toái (3).

The bounded loaders retain every descriptor file hash, including the complete P1
relations document, the existing regular-file/path/size boundaries, the same
`compileP2Placement`, `prepareV3P2Unit` and `createP2Integration` implementation.
They do not provide caller-selected descriptors. Before preparation they require
the exact fixed unit set and permitted source star/palace scope, zero relations
referencing any selected unit (including nested values or keys), and zero
disputes referencing a selected unit or touching its cell. A future dependency
requires a reviewed closure adapter; silently dropping peers is forbidden.

This change factors shared source reading and preparation, while retaining the
full-corpus registry for private consumers. The separate bounded registry is
intentional: these eight fixed units have no peer/dispute dependencies in the
hash-pinned complete relations document. Preparation still reports them as
`WITHHELD` with `interpretationAllowed: false`; these loaders grant no release
authority. Executor integration, runner registration and canonical artifact
changes are owned by the integration worker, outside this commit.

## Verification

Node: `/tmp/b3-node22-ci/node-v22.23.4-linux-x64/bin/node` (22.23.4).

```sh
node --test backend/test/v3PublishedSupportingClosure.test.mjs
```

Fresh recovery run: **6/6 PASS**, zero failures, in 111.003 seconds, process
exit 0. Log: `/tmp/phutinh-supporting-published-closure-recovery.log`. The
preceding recovered run also passed 6/6 in 66.521 seconds; the fresh run is the
verification used for this recovery. `git diff --check`, `npm run docs:links:test`
and `npm run docs:links` also passed (1,480 Markdown files scanned).

The tests compare bounded and full-corpus source data, prepared handles and
Rule E applicability against 5 / 7 / 9 / 30 chart/reference controls respectively.
Controls exercise ENGINE_CAST matching/nonmatching charts, missing metadata,
both existing Lưu Hà tables, and `NOT_EVALUABLE` / `UNRESOLVED` where applicable.
These are source-comparative and engineering regressions, not expert-certified
chart outcomes. Synthetic closure cases reject incoming/outgoing and nested or
unknown references, newly touching disputes, and changed unit scopes. All 47
per-family pin entries are checked for missing/changed bytes; every family also
rejects a symlink source.

## Cold constructor diagnostic and limits

A fresh Node process loaded a copy of the current `v3Execution.js` in `/tmp`,
with relative import paths resolved to the same modules and timing statements
around the two existing eager constructor calls. No chart or executor request
was evaluated and no pilot warmup occurred. Measured preparation:

| Operation | Milliseconds |
| --- | ---: |
| `ref001Handles(root)` | 302.95 |
| `waveRegistry(root)` | 11479.07 |
| Both calls inside constructor | 11782.02 |
| Complete constructor call | 11784.31 |

The reproducer is local diagnostic evidence at
`/tmp/b3-supporting-executor-constructor.mjs`; it contains no birth data. Separate
bounded-loader diagnostics observed approximately 200 / 45 / 135 / 135 ms,
with another test process running, so those timings are advisory.

The eager wave family alone exceeds the eight-second cold supporting-request
budget. Proposed minimal executor follow-up: prepare Ref001 and the complete
wave family independently on first selection of that family, cache success or
failure per executor, preserve all pins and complete relation closure, and
return closed results if preparation fails. The integration worker owns this
change and its regression checks. A cold first supporting HTTP request has
**not** passed on this worker. Pilot-warmed timing cannot establish that claim.

Independent review, full backend acceptance and actual cold HTTP verification
remain integration tasks. No frontend changes, Docker, hosted CI or deployment
checks were run for this scoped recovery. Docker/deployment remain deferred.
