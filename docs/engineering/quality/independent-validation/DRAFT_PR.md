# Draft: Independent engine validation and bounded mutation checks

Target repository: `https://github.com/hptbee/b3_tuvi`
Base: `main`
Head: `codex/independent-engine-validation`
State: Draft; prepared locally, not pushed or opened.

Existing eligibility checks largely lock aggregate counts. This adds literal independent expectations for all 14 claims over 1,152 real charts, selected published calendar cases, 1,600 seeded structural/purity examples, and a bounded mutation experiment. The initial detector sample killed 9/10 mutations; a new real-chart conjunction test now kills the remaining selected mutation. Source-context gaps are recorded for Claude without changing narrowed approved predicates.

No production formulas, claim registries, source/research decisions, supported input range, public releases or grants change. The calendar source is a scoped Hong Kong comparator; no expert chart verification is claimed.

Validation: backend unit/integration/coverage CI passes (95.38% lines, 91.36% branches); frontend 413 tests, lint and build pass; documentation checks pass; base-anchored research integrity and frozen-manifest checks pass; research regression tests report 84 passed, zero failed and one existing Windows symlink skip. Independent read-only review closed three harness/classification findings and found no remaining blocker. Browser E2E has no specific risk justification for these changes. Hosted CI has not run for this local branch.

See [full report](../INDEPENDENT_VALIDATION_REPORT.md), [plan](../INDEPENDENT_VALIDATION_PLAN.md), [eligibility evidence](eligibility.json), [initial mutation sample](mutation-initial.json), [final mutation sample](mutation-final.json) and [execution coverage](coverage.json).

Delivery blocker: automatic approval review rejected the external push, citing export of repository source/evidence and insufficient authorization/destination trust. Await explicit approval to push this branch to the named repository and open this Draft PR. Do not merge or deploy.
