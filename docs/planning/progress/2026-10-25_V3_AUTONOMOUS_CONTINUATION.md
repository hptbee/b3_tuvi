# V3 autonomous continuation: Sprint A engineering handoff

Owner instruction: 2026-10-25 autonomous takeover. Codex is interim domain and engineering maintainer while Claude is unavailable. Independent AI review uses separate agent contexts; no unavailable model, human reviewer, expert validation, owner decision or release authority is claimed.

This is an execution note under the [active roadmap](../TUVI_ACTIVE_ROADMAP.md), not another master roadmap. Phase scope remains in the [V3 roadmap](../TUVI_INTERPRETATION_ROADMAP_V3.md); normative meaning remains in the [domain contract](../../tuvi/INTERPRETATION_DOMAIN_CONTRACT.md) and frozen source packets.

## Reconciled baseline

Latest fetched main: `92168389fa22218b4f1dfbac1fbe1e5ecec287bf`. GitHub independently confirms #203 and #204 merged. Do not redo #199–#204. P0 placement/source independence remains PARTIAL; completing engineering checks does not authenticate the chart or its sources.

- #199/#201 provide Reference Chart 001 capture, placement/contract tests and the brightness-comment correction.
- #202 provides the P1 node origins, conventions, relations and migration rulings.
- #203 provides 119 P2 research units and 78 witnesses (72 synthetic mutations, six engine-cast).
- #204 accounts for all 348 source records;242 contextual staging units validate structurally,158 unresolved / 187 blocked / 3 duplicate archives, zero fully resolved migrations. These counts are not executable coverage or publication grants.

## Detailed implementation sequence

1. **Sprint A / H-P1-4 intrinsic applicability:** validate/pin units before preparing opaque execution handles; derive execution blockers from the reviewed row and node origins; build a bounded logical walker around the existing structural and school-aware leaf evaluators. Retain original evidence, active/masked unknowns and actual calculation context. Recompute every admissible convention experiment by unit/side/path; never read a stored expected result to compute applicability. Test literal decision ordering, resource boundaries and metadata attacks; compare P1, the39 available P2 SPECS rows and current legacy behavior. Deliver a focused PR.
2. **Sprint B / H-P1-5:** extend the intrinsic stage with reviewed peer relationships. Implement LIVE_PEER/SHOWN_TOGETHER/NONE and unresolved/lint handling without valence inference; preserve non-live peers as disclosures. This stage completes contract §7.1 row6 and the CONTESTED outcome. Deliver separately on an explicitly dependent branch if Sprint A remains unmerged; never auto-merge.
3. **Sprint C / H-P2:** introduce a reviewed P2 adapter for the other 80 authored/claim units. Keep35 READY / 17 pending-decision / 21 pending-research / 5 missing-predicate / 2 research-blocked classifications; implement only already defined predicates. Bind source spans and full alternatives, compare both P2 artifacts and all 78 classified witnesses. D-1/D-8a/RB-607 remain open. Do not copy P1 ATT-04 over the successor J2:797 reading.
4. **Sprint D:** first provide a usable local inspection tool over server-cast or verified reference facts, then an explicit development-only star inspector. Prepare/reuse the validated corpus rather than rebuilding it for each click. No production query bypass, client-trusted chart, research in production assets, logging/persistence of birth inputs, fabricated prose or release grant.
5. **P3–P7:** continue in roadmap dependency order after A–D acceptance. Any new domain rule needs a source-grounded specification before code and an independent review where available. Unknown synthesis methods remain NONE; uncertain predicates remain unresolved. Owner decisions stay with the product owner.

## Sprint A capabilities and limits

`applicability.js` is internal only. It accepts reviewed V2 units and private, bounded chart contexts; it does not create public routes. The chart context reuses the existing fact adapter, default school and calendar; it refuses a selected unapproved brightness profile. Its engine identity `b3-normalized-natal-v1` identifies the current normalized natal contract, not source authentication or an independent placement audit. Current school leaves retain the reviewed agreement-table behavior and unapproved brightness remains unresolved.

The V3 walker permits 256 nodes/tree, depth 16 and 16 children. Every leaf still runs through existing predicate validation; a malformed masked operand invalidates the tree. Counterfactuals are bounded at 512 experiments / 16,384 total variant nodes per prepared unit. Plans and immutable AST expressions are reused; facts/results are cached only within a private chart context. No birth inputs or computed chart contexts enter a global strong cache or logs.

Contract7.1 intrinsic ordering is explicit: missing required input; condition NO_MATCH; exclusion MATCH even over unresolved condition; unresolved condition/exclusion; otherwise positive. Unknown sex is a leaf-level unknown, not missing global input. Determining nodes cite evidence. Both active and masked unknowns preserve full operand/reason/blocker/supplemental reasons. Brightness/table alternatives that cannot run remain explicitly uncomputable and are not labelled established non-decisive.

The intrinsic API is intentionally **pre-peer**: `peers` is empty until Sprint B. A positive intrinsic result is not a complete relationship-resolved interpretation, and must not be served as a public conclusion. The report phase is `H-P1-4_INTRINSIC_PRE_PEER`.

## Executed evidence

- Reference Chart 001: 158 executable P1 rows agree with the reviewed result/decisive set. 84 rows preserve migration blockers as NOT_EVALUABLE. Intrinsic distribution:152 DOES_NOT_APPLY, 84 NOT_EVALUABLE, 4 APPLIES, 2 APPLIES_UNDER_CONVENTION.
- The 119 P2 rows are all accounted for. 80 await Sprint C encoding; 11 SPECS rows remain migration-blocked; two Tử Vi rows await Sprint B peer classification. P2 expected decisive sets are compared, and the frozen verification artifact is SHA-bound to the specification. The 78 witnesses remain classified and retained; this is not a claim that unencoded P2 witnesses have executed in V3.
- Fixed 1,152 civil-input cohort × 158 evaluable units = 182,016 decisions. Eight intentional differences from the legacy evaluator all implement contract §7.1: an exclusion MATCH wins over an unresolved condition. Exact unit/index differences are reproducible in the local checkpoint artifact; no birth input is logged/persisted. The comparison uses the current B3 calendar and engine, not an assertion of independent source truth.
- Five selected in-memory source mutations are detected: condition ordering, exclusion dominance, node bound, required migration blocker and unapproved profile. This selected sample is not exhaustive correctness coverage.
- Independent performance sample: 158 prepared units took 13.4s to prepare; two 1,896-evaluation batches took 896ms and 709ms. Bounded post-GC heap measurements were consistent with cache warming. These are local measurements, not production latency or long-term heap guarantees.

Reproduce the detailed [reference report](../../engineering/quality/V3_APPLICABILITY_REF001.json):

```sh
node backend/scripts/v3Applicability.mjs --check
node --test backend/test/interpretationV3Applicability.test.mjs backend/test/interpretationV3Alternatives.test.mjs backend/test/interpretationV3ApplicabilityParity.test.mjs backend/test/interpretationV3ApplicabilityMutation.test.mjs
npm run test:ci --prefix backend
```

The default CLI prints an engineering summary. `--write` refreshes only the versioned engineering report. No frozen research, release artifact or ledger is written. Unit/contract tests are appropriate; this phase has no browser-specific risk.

## Independent findings and remaining work

The independent reviewer confirmed five initial defects: removable migration blockers (HIGH); quorum alternatives losing unrelated sex/branch guards; omitted direct single-star opposite alternatives; lost unresolved operand metadata; and an overbroad recursive single-star fix that also changed a co-host gate (MEDIUM). All were fixed with exact reviewed-node regressions and synthetic structural witnesses. Final review and full CI outcomes are recorded in the PR; no self-review is presented as independent review.

The sex/co-host guard and direct-leaf fixes follow the existing registry's operand-scoped semantics. The old P1 research helper contains the same shortcuts; it remains frozen and is a comparison reference rather than a complete oracle. No classical source meaning or owner decision is rewritten to force parity.

Next eligible work is Sprint B, completing Rule E and relationship-resolved applicability before P2 encoding and preview work. Still-open owner decisions D-1..D-8/D-8a, missing full trees, RB-607, unsupported predicates and source disputes are not settled by this implementation. No public content is released.

Final local backend CI completed through its coverage gate: lines 97.2%, branches 92.55%. The contextual isolation suite passed 39/39. Focused applicability/alternative/mutation tests passed 20/20; the full cohort passed 2/2. Documentation links, base-anchored frozen research integrity, release ledger and diff whitespace guards passed. Hosted CI remains a separate PR gate.

