# Chính tinh campaign tracker

> **Current main checkpoint — 2026-11-13, `main` at `8bb26890320da7fd7cf233428b1127339a704995`.** This is a documentation-only status reconciliation against the committed V3 release artifact, [generated coverage matrix](COVERAGE_MATRIX.md), current runtime pins and merged PR records. It is **not** a fresh test run, editorial decision, owner adoption or deployment verification. Older campaign checkpoints remain available in [Git history](https://github.com/hptbee/b3_tuvi/commits/main/docs/planning/chinhtinh-campaign/TRACKER.md).

## Integration and publication

| Item | Verified state on the cited `main` commit |
| --- | --- |
| Integration | [#438](https://github.com/hptbee/b3_tuvi/pull/438) MERGED; [#530](https://github.com/hptbee/b3_tuvi/pull/530) MERGED (supersedes closed-unmerged [#506](https://github.com/hptbee/b3_tuvi/pull/506)) |
| Follow-up | [#562](https://github.com/hptbee/b3_tuvi/pull/562) MERGED (Thiên Tướng successor revisions/trine-disclosure lint); it does not by itself activate a public reading |
| V3 artifact | **127 candidates: 115 RELEASED, 12 WITHHELD** |
| Artifact coverage | **87/168 distinct major-star × palace cells (51.8%)**, **12/14 Mệnh stars** |
| Runtime-served (derived) | **106/115 released units, 79/168 cells (47.0%)**, **12/14 Mệnh stars**; **not an executed HTTP or deployment PASS** |
| Inactive releases | **9 RELEASED records across 8 cells** cite AUTHORITY_V2 decisions; `V3_DOMAIN_AUTHORITY_V2_BASE=null`, so these remain unserved |
| Accepted authority | `V3_DOMAIN_AUTHORITY_BASE=57eee2073cd44fc8c19cfb8aad15f92f2804af3f` (v1); v2 lane remains off |
| Source research | 167/168 cells have located source in the committed ledger snapshot; research status does not authorize publication |
| Target | 80% requires **135/168 cells**: **48** more artifact-covered cells, or **56** more runtime-served cells from the current derived baseline |

The counters above refer to different denominators. Artifact RELEASED does not mean runtime-served, and runtime authorization does not mean a chart, HTTP endpoint, React presentation or deployment was successfully checked.

## Unreleased cell classifications (artifact view)

| Best current class | Cells |
| --- | ---: |
| `BLOCKED_D1` (brightness / D-1–D-6) | 29 |
| `BLOCKED_D3` (Tứ Hóa) | 7 |
| `BLOCKED_H5` (section scope) | 2 |
| `BLOCKED_OTHER_DOMAIN` (mixed/undefined conditions, scope, identity, cohost etc.) | 34 |
| `SOURCE_LIMITED` | 5 |
| `NO_SOURCE` | 4 |
| `SOURCE_READY_NEEDS_IMPLEMENTATION` / `READY_TO_RELEASE` / `NEEDS_EDITORIAL_REVIEW` | 0 |
| **Total unreleased cells** | **81** |

These classes come from [COVERAGE_MATRIX.md](COVERAGE_MATRIX.md), which is **generated** by `scripts/planning/build-chinhtinh-coverage.mjs`; do not hand-edit the matrix. The previous claim of 63 immediately SOURCE_READY cells was superseded by merged [#492](https://github.com/hptbee/b3_tuvi/pull/492). Owner decisions and source/predicate review are still necessary; a research forecast is not a release.

The [#560](https://github.com/hptbee/b3_tuvi/pull/560) palace D-1 safety gate is merged. Its v2 brightness record does **not** authorize general P2 palace brightness; `PALACE_BRIGHTNESS_NOT_DECIDED` remains fail-closed. Do not convert the 29 D-1-blocked cells to ready solely because a D-1 record exists.

## QA and generated documentation

**Needs regeneration:** [RELEASE_AUDIT.md](RELEASE_AUDIT.md) still reports an earlier checkpoint (**106 RELEASED / 11 WITHHELD**), so its findings are **historical, not a PASS for current `main`**. The current artifact is **115 RELEASED / 12 WITHHELD**. Regenerate only with the canonical audit script from a clean, Git-capable checkout with `origin/main` updated; preserve any observed FAIL/NOT_RUN. Do not manually replace its generated metrics.

```bash
node scripts/buildV3Release.mjs --check
node scripts/check-star-ledger.mjs
node scripts/planning/build-chinhtinh-coverage.mjs --check
node scripts/qa/audit-released.mjs --write
node scripts/qa/audit-released.mjs --check
npm run qa:parallel -- --jobs auto
node scripts/check-doc-links.mjs
```

Order the audit write/check around other readers safely. Confirm the exact executed HEAD; committed status alone is not proof of complete full-suite, hosted CI, browser E2E or deployment PASS.

## Priorities

1. **P0 — Verification:** Re-run and commit the generated release audit on the actual final commit; verify artifact/ledger parity, WITHHELD non-disclosure, chart → HTTP → React witnesses and the existing QA inventory.
2. **P0 — Authority review:** Independently assess AUTHORITY_V2 activation and its nine unserved released records. Do not set the pin or expand adoption scope as part of documentation maintenance.
3. **P1 — Coverage:** Work through 29 D-1-only and 34 other-domain blocked cells with exact source/predicate/owner gates. The matrix's potential unlock counts are **conditional**, not releasable inventory.
4. **P1 — Editorial backlog:** Re-review revised/rejected/WITHHELD units on exact digests; do not conflate AI editorial approval with owner authority or source authentication.

See [CURRENT_STATUS](../CURRENT_STATUS.md) for the canonical current status and [MASTER_ROADMAP](../MASTER_ROADMAP.md) for active priorities. No automatic approval, merge, domain adoption, or release is implied.
