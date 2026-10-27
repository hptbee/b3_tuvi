# Issue #236 recommendation and future engineering handoff

Keep #236 OPEN as an unresolved source-authority/product-convention issue. The current engine is demonstrably incompatible with T1 p.16 §8.31 for three stems. There is not yet enough evidence to call that a universal formula defect or an authenticated competing school. Recommend preserving current output during research; if the owner wants T1 compatibility, explicit profile separation is safer for chart continuity than an unversioned silent replacement. This is a proposal under existing ESC-A1-03, not a new owner ruling, school selection or implementation authorization.

## Existing decision package, now with stronger evidence

Reuse `vietnamese-editorial-adjudication-v1/escalations/ESCALATION_RULINGS.json`, ESC-A1-03 (hash in input-pins.json); do not duplicate or revise canonical decisions. The new support is the trace to the root implementation, rechecked p.16 table/example, exact modern web snapshots, V1 p.58 context, bounded fixed-revision classical searches and ten independent-source stem controls.

| Option | Evidence / trade-off | Engineering effect if separately authorized |
|---|---|---|
| Retain current default pending authority | Preserves historical B3 output; original authority remains unknown | No runtime change; keep the discrepancy explicit; do not relabel as historically authenticated |
| Explicit T1 profile, retain legacy compatibility | T1 literal table and example are clear; matching modern pages may be dependent | Add a real validated selector, named source/edition metadata, and explicit legacy provenance. Do not call legacy a proved school. Missing/unsupported profile must not silently blend tables |
| Correct default to the T1 table | Strong source-specific support, but does not prove universal correctness | Requires explicit convention/default decision, versioned calculation identity, migration policy and regression updates. Move only Đinh Thân→Thìn, Canh Mão→Thân, Tân Thìn→Mão |
| Recover a distinct authority before classification | Could distinguish an intentional legacy rule from transcription error | Require exact source/edition/page and correct birth-year-stem Zi Wei identity; reassess only by a successor packet. Do not presume a reachable witness from a named combination |

No option is activated here. No D-1..D-8a decision is resolved. The existing absence of an executable Lưu Hà profile must be visible: `schoolProfile` currently changes `chuMenhBy` and `vanTinhNham`, not Lưu Hà. A newly passed descriptive key would have no effect today.

## Predicate / placement contract for a future T1 profile

Required operand: independently valid natal birth-year stem, integer 0..9, under an explicit year-boundary/calendar convention. Source node: T1 p.16 §8.31; exact source span/hash is `T1` in sources.json. Lookup in ordered sequence `[9,10,7,4,5,6,8,3,11,2]`, zero-based Tý. Result: one natal `luu_ha` placement on that branch; palace function follows the chart mapping, not a hardcoded Mệnh/palace anchor. No supporting source for extra sex, hour, brightness, tọa/chiếu or exclusion conditions. Unknown/invalid year stem or unknown profile must be rejected/unevaluable, not assigned a default branch. No interpretation eligibility or temporal placement follows merely from this natal rule or the word “Lưu”.

## Downstream impact and regressions

A switch affects all charts whose effective birth-year stem is Đinh, Canh or Tân: 3 of 10 stem categories, **not a measured 30% of users**. Lưu Hà moves branch and function palace. Other natal placements should remain identical for the same input/conventions. Revisions/hashes, caches and saved chart recalculations need an explicit migration and provenance policy; avoid stale V3 results after a convention change. Do not edit saved birth inputs or silently recompute previously persisted charts.

Sprint N's pinned semantic-impact record has zero exact structured P2/P3 endpoints for `luu_ha`; this is bounded evidence at that baseline, **not proof of no semantic impact**. Aliases, source prose, named sets, relational predicates, P4/P5 evidence and future temporal consumers require impact enumeration at implementation time. The V1 Thanh Long comment demonstrates why the absence of exact structured endpoints cannot justify dropping relation checks. Do not activate that commentary as an interpretation from this research.

Required engineering tests, if authorized:

1. Both complete ten-stem tables independently specified; explicit three changed cells and seven unchanged controls. Reference Chart 001 alone is insufficient.
2. The three real constructed inputs in README, plus independent lunar-new-year versus Lập Xuân/year-boundary controls. Verify calendar and input identity before placement comparison.
3. Unknown/missing/invalid operands and unsupported profile IDs; no fallback to branch zero, guessed stem or hybrid source table.
4. Both sexes, all hours and differing day/month/palace layouts must not change the year-stem-only lookup. Keep star identity `luu_ha` distinct from any temporal 流 marker.
5. Exactly one Lưu Hà instance, raw/normalized branch indexing, branch→function mapping, and no change to other star placements.
6. Profile-dependent chart revision/cache identity, stale-result rejection and saved chart migration behavior. Revalidate downstream source conditions/relations and release gates; never copy these research fixtures as hardcoded runtime outcomes.
7. Preserve the original ENGINE_CAST observations as historical evidence; add new captures with new pins. A future correction should make the T1-profile expectations match without rewriting frozen Sprint N/O captures.

This packet supplies source/table and reproducibility evidence to Codex phuontun. It changes no engine, DTO, frontend, released reading, profile registration or public ledger.
