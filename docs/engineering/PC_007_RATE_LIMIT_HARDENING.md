# PC-007: Bounded rate-limit storage and expiry

Entry checkpoint: PC-003 `479ae71e64072f2df892b513c3deb1094e86c1be`, after implementation, tests, independent review, fixes and commit. This branch is stacked on `codex/pc003-api-privacy-hardening`; its diff does not repeat PC-003.

## Existing implementation and measured gaps

Existing code already capped its Map at 4,096 keys, failed closed on ordinary overflow, preserved active budgets and used explicit proxy trust/token checks. Default capacity is unchanged. Two reproduced gaps justified changes:

- Capacity 2/window 1,000 ms: admit A at 0, B at 500, C at 1,000. At 1,500 B is expired but the next cleanup tick is 2,000. New client D was denied despite expired capacity. The new code admits D at 1,500 and preserves C.
- `limit=2**53` passed `Number.isInteger`, but `limit+1 === limit`: both an initial and overflow client were admitted with capacity 1. Unsafe integers now use the existing default fallback. This is an invalid operator/internal configuration case, not HTTP-controlled configuration.

Deterministic instrumentation with 4,096 live keys and 24 requests a second apart measured **98,304** baseline cleanup visits versus **24** after the change. This counts operations, not production throughput. A burst of 10,000 denials at one instant previously caused 0 extra visits; now it checks the first live entry 10,000 times, without full scans or storage growth. This tradeoff removes polling delay and periodic full live scans.

## Algorithm and invariant

Reuse Map insertion order. Each admitted key gets one fixed-window deadline; count updates do not reset/move live keys. Effective time is the maximum previously observed time. Fixed window length and nondecreasing effective time keep insertion order equal to expiry order. Cleanup removes the expired prefix and stops at the first live entry.

Across R non-preflight requests and A admissions, cleanup visits are at most **R+A**: each expired entry is removed once, with at most one live check per request. A single request may remove up to configured capacity after mass expiry. No request scans every live key. Storage remains bounded by configured capacity plus constant scalar state and a transient, non-stored overflow response bucket. No heap, queue, scheduler, external store or dependency is introduced.

The injected `buckets` seam must be an empty Map at construction and remain limiter-owned; production already creates an empty Map and existing in-repository injections were empty. Non-Map/prepopulated storage and non-function clocks fail explicitly. External mutation is unsupported because it could break expiry order. Clock samples must be nonnegative safe integer milliseconds; invalid samples throw before allocation/admission, and existing numerology error handling produces sanitized 500 JSON.

Valid configured budgets/windows/capacities are retained. Invalid numbers, including unsafe integers, retain fallback defaults: 120 requests, 60,000 ms and 4,096 keys. Rollback cannot mint quota or reorder deadlines. A large forward jump reclaims expired capacity; subsequent rollback conservatively retains the observed-time high-water mark until wall time catches up, potentially extending windows during clock correction. No globally synchronized clock guarantee is claimed.

## Compatibility and trust

Active budgets are never evicted for admission, new denied keys are never stored and staggered expiry restores capacity at its exact observed boundary. For normal nondecreasing clock samples, legacy overflow retry/reset hint cadence is retained separately from cleanup solely for compatibility. Rollback uses logical-time hints; it does not promise an exact wall-clock retry deadline. Existing active-window headers, `Retry-After`, `RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset`, exact 429 envelope and OPTIONS bypass remain compatible. Immediate reclamation of expired capacity is the intentional availability correction.

Proxy identity selection is unchanged: direct socket identity unless trust is explicitly enabled and a nonempty proxy token matches; then use the rightmost nonempty forwarded identity, at most 80 characters. Invalid/missing credentials, malformed values or an overlong selected identity fall back to the direct budget. Constant-time equal-length token comparison is retained. Leftmost user values are not trusted. Deployment must ensure the trusted proxy establishes/overwrites the selected hop and protects its credential.

PC-003's constant-template denial logger remains in use. Client keys/IPs, credentials, request bodies and arbitrary exception text are not logged or returned.

## Verification and review

[Storage unit tests](../../backend/test/numerologyRateStorage.test.mjs) cover capacity, 10,000 unique denials, active budgets, before/exact/after expiry, 100 saturation cycles, deterministic visit counts, 2,000 comparisons with an independent full-scan fixed-window model, rollback/forward jumps, invalid numeric/clock/storage configuration, unsafe-budget regression, proxy spoofing, large identities, missing sockets, OPTIONS, headers and exact body.

[HTTP capacity tests](../../backend/test/numerologyRateCapacity.integration.test.mjs) use the production limiter/router over loopback, injected clocks and synthetic proxy identities: profiles/calculate/meanings, saturation and staggered recovery, authenticated/invalid proxy headers, no-store, preflight, invalid-clock closure and log privacy. These pure routes need no SQLite. Existing production-app privacy/HTTP/numerology suites verify application wiring using temporary SQLite. No user database or production endpoint is used.

The existing limiter test now checks amortized visit bounds rather than timer-driven full scans. Fixtures are synthetic/engineering regressions, not domain/expert goldens. Run focused tests; backend `npm run test:unit`, `npm run test:integration`, `npm run test:ci`; documentation tests/checker; `git diff --check`. Exact executed results and the independent review outcome are recorded at the completed checkpoint/PR; incomplete checks are not PASS.

## Production boundary

This is a per-process in-memory limiter. Processes/replicas have independent budgets; restarts reset state. Shared proxy enforcement, real proxy trust/overwrite validation, deployment logging and owner sign-off remain separate operational gates. No multi-instance enforcement is claimed. No automatic merge/deployment, research/release changes, formula/calendar/placement or Fortune Time Context changes, interpretation/AI permissions, schema changes or frontend changes.

## Completed validation checkpoint

Node 22.23.3 verification passed: 26 new focused tests (23 storage + 3 HTTP), 74 full unit files, 27 full integration files and backend CI across all 101 files plus the existing syntax check. Coverage floor passed at 95.25% lines and 90.93% branches; the limiter has 100% line/branch coverage. One independent read-only security/code review ran the new files plus the existing limiter script: 27 tests passed, 0 failed/skipped/cancelled, no confirmed findings.

The first CI attempt failed on `ECONNRESET` in the unchanged HTTP oversized-chart-body request. Focused c8 executions on this branch and completed PC-003 parent both passed; one complete unchanged CI rerun then passed. The transient cause remains unverified; no test/assertion/connection handling was weakened and the failed attempt is retained in the PR report.

Research integrity against original main found 0 problems/policy changes: 2,038 frozen files, 187 records, 182 comparisons. Frozen check found 0 additions/changes. Documentation tests/checker passed (748 Markdown files); diff checks passed. No browser tests ran. These engineering results do not approve multi-process deployment, historical interpretations or public release.
