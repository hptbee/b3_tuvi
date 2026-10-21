# Progress report: Semantic Engine Integration & Claim Adjudication (2026-10-22)

**Base:** `main` at `9d3e1e4` (#146–#149 merged). Delivered in a Draft PR from `claude/shadow-integration`; nothing here is on `main` until that PR merges. No claim eligibility, wording, `releasePermission`, `RECORD_GRANTS`, Tứ Hóa, calendar or public output changed, and no rule was activated.

## Before → after (fixed 1,152-chart cohort)

| Measure | Before | After |
| --- | --- | --- |
| Claims / charts with a claim / hits / claim-chart decisions | 14 / 647 / 770 / 16,128 | Unchanged (applicability output sha f6ba17c8…) |
| Shadow comparison, legacy vs semantic | — | 16,128 decisions: 16,128 PARITY (`parityBasis`: ADAPTED_PARITY 14,976; FORMULA_DELEGATED 1,152 for claim #1, which compares the runtime formula gate with itself, so it is not independent evidence). The other four classes are 0. |
| Claims the adapter translates exactly | 13 (inside a test only) | 13 ADAPTED as a versioned adapter; #1 is FORMULA_BOUND; 0 unsupported |
| Frozen differential witnesses | 0 | 2 positive and 2 negative per claim, plus 7 boundary negatives |
| Disputed-claim readings (61) | 51 exact, 4 bounded, 6 not representable | Unchanged. Cross-checked across the adjudication, the diagnostics report and Codex's domain evidence: AGREE on 73 comparisons |
| Relation records on the cohort | — | 123 co-firing pairs: 121 distinct-context, 2 unresolved, 0 active |
| Brightness dependencies | — | 4 readings, all on W2 Liêm/Tướng cells at Tí/Ngọ. Every cell is folded and unapproved, so all stay UNRESOLVED; WQC is never read |
| Owner decisions | 26 open | 26 open, now in a 15-entry generated queue in the priority order below |
| Traceability links checked | 471 | 1,059, 0 broken |
| Codex V1-H01 pilot validator defect | FAIL | Fixed; the default bundle result is identical (sha d7ef2115…) |

## What was built (all internal)
- **`claimConditionAdapter.js`:** translates stored legacy claim conditions into Semantic Engine V1 conditions, fail-closed.
- **`shadow.js`:** opt-in (`internal-shadow-evaluation/v1`) comparison of legacy and semantic results, returned separately from the legacy result and deep-frozen. Its output holds claim ids and reason codes only.
- **`shadowRelations.js`:** relation and brightness-dependency reports. Adds a `SOURCE_PROFILE_DISAGREEMENT` relation state that can never become active.
- **Hardening:** the V1-H01 fix, and fail-closed handling of cyclic or deep inputs in the brightness and diagnostics modules.
- **Reports with `--check`:** the shadow parity report, the decision queue, and the extended traceability checks. The new checks cover: scenario-to-adjudication mapping, edition/profile binding, decision-to-reading mapping, witness reproduction, no ambiguity stored as a boolean, and all statuses OPEN.

## Owner decision queue (priority order)
1. X-01 R-CO (co-host precedence)
2. X-02 R-ZONE (qualifier scope)
3. #2 aliases and co-host scope
4. #7 adverse tail
5. #9 co-host precedence
6. #12–#14 exclusions and gender scope
7. #1 wording and the no-sát clause
8. #14 brightness reading (Q-BR-05)
9. Source brightness profile registration (Q-BR-02/03/04)
10. The rest

See [DECISION_QUEUE.md](../../engineering/quality/decision-packets/DECISION_QUEUE.md). Every entry is OPEN.

## Domains
| Domain | Status |
| --- | --- |
| Chart calculation | Unchanged |
| Formation matching | Unchanged; claim–formation relations recorded as inactive |
| Internal interpretation | The shadow comparison proves the semantic engine reproduces all 16,128 legacy decisions; it is not wired into production |
| Semantic correctness | Unchanged: 7 claims need owner decisions; no reading is applied |
| Source validation | No profile approved; Source Review 0/19 |
| Time analysis | Unchanged |
| AI narration | Unchanged (gated) |
| Public release / safety | Unchanged. Public output is byte-identical with the shadow on; an import-graph guard covers the new modules |

## Next
1. Owner decides X-01 and X-02 from the queue.
2. For each decided claim, a PR that turns its chosen reading into an approved qualifier, with its witnesses as regression tests and the shadow parity report as the before/after evidence.
3. Codex: independent oracles for the shadow classes.
