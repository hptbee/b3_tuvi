# Explicit Claude handoff — independent shadow validation

Verified baseline: `9d3e1e4ec6c7974bc4b013929f0c3fbb84b7f54b`. This file is the requested repository handoff; receipt by another chat is not assumed. No runtime, source-binding, interpretation rule or approval record was edited. Synthetic approval examples below are not decisions.

## SHADOW-D01 — enabled scenario validation recurses before the resource guard

- Severity: medium; confidence: high, independently reproduced by both agents. Scope: internal diagnostics and scenario authoring, not a demonstrated HTTP endpoint.
- Input: load any valid scenario; replace its first reading's condition with valid JSON containing 10,000 nested `{"op":"not","item":...}` nodes, ending in `{"op":"host_stars","target":"menh","stars":["tu_vi"],"mode":"includes"}`. Call `runClaimDiagnostics(id, {}, {enabled:true, scenarios:{[id]:doc}})`.
- Actual: `RangeError: Maximum call stack size exceeded` in the scenario validator's recursive `treeOps` preflight, before the semantic compiler's bounded copy/depth checks.
- Expected/oracle: malformed or oversized diagnostic trees receive bounded structured rejection or unresolved output. This is the documented bounded engineering contract, not a source interpretation.
- Required owner fix: bound/safely copy the scenario tree before recursive operator discovery. Preserve the disabled gate, no-import boundary and compiler limits; add a regression for deeply nested JSON and, separately, non-JSON cycles/accessors if supported by the API contract.
- Reproduction: `node backend/test/fixtures/semanticShadowFindings.mjs`, finding D01. It uses a child with a five-second timeout/one-MiB output bound; a child/tool failure is `INCOMPLETE`, not a defect PASS or a killed mutant.

## SHADOW-D02 — brightness approval getter is invoked

- Severity: low robustness; confidence: high, independently reproduced. Parent severity reflects the in-process JavaScript-only input and absent public transport. No public exploit is established.
- Input: an in-memory synthetic `rt-engine-convention` profile with otherwise complete approval/hash/version; define an enumerable `approval.reviewers` getter that increments a counter and throws. Query `lookupBrightness({profileId:'rt-engine-convention',starId:'tu_vi',branch:1},{profiles:{'rt-engine-convention':profile}})`.
- Actual: getter executes and its Error escapes; expected: malformed profile/approval stays unresolved without executing caller accessors. Other condition/qualifier interfaces already use safe data copying, which makes this inconsistency visible.
- Oracle: synthetic plain-data/fail-closed boundary. The getter is not representable in JSON; this does not show a remote approval bypass.
- Required owner fix: descriptor-safe validation or a bounded plain-data snapshot before profile/approval reads, with a documented API error policy. Preserve exact source edition/hash checks and no fallback.

## SHADOW-D03 — sparse reviewer array satisfies approval shape

- Severity: medium; confidence: high, independently reproduced. Internal approval-shape defect, not evidence of a real approval or public activation.
- Input: `const reviewers=['ONLY-ONE']; reviewers.length=2;` in an otherwise structurally valid synthetic approved relation and a synthetic approved, hash-pinned runtime brightness profile. Relation fields and firings are fully specified in the executable fixture; claims `a` and `b` share Mệnh and the synthetic profile.
- Actual: relation validation returns `{ok:true,errors:[]}`, diagnostic `activeEffect` becomes `CONTRADICTION`, and the brightness lookup returns `ENGINE_CONVENTION`, grade `B`. A sparse hole is skipped by `every` and contributes `undefined` to distinctness checks.
- Expected/oracle: two present, distinct, nonempty reviewer identifiers are required. Reject sparse arrays; relation must have no active effect and brightness must stay unresolved.
- Required owner fix: enforce dense arrays and validate every indexed item before reviewer count/distinctness. Keep this separate from any actual decision authenticity process.
- Unresolved/exposure assumptions: holes require JavaScript caller objects. JSON round-trip produces `null`; both current validators reject that control. No HTTP exploit or production claim activation is shown.

[Machine reproductions](desired-contract-findings.json) retain all three desired-contract **FAIL** outcomes. The explicit CLI exits **1**. It is intentionally outside the registered green regression suite; it does not assert that unsafe behavior is correct. Do not call overall robustness PASS while these findings remain open.

## S-PUB-01 — clarify source-isolation scope

The literal request “no source details in public DTOs” fails for the existing documented calculation provenance: eight formation `sourceProfile` fields plus two time capability `sourceId` fields on the fixed input `15/2/1994 h0 g1`. Run `node backend/test/fixtures/semanticShadowPublicFindings.mjs` (exit 1); exact paths/values are in [public-source-findings.json](public-source-findings.json).

[PUBLIC_API_SECURITY](../../PUBLIC_API_SECURITY.md) explicitly permits structural formation identities and time source/profile metadata. This is a requirement-scope discrepancy with high observational confidence, not a confirmed interpretation or diagnostics leak. The new HTTP test preserves that contract while rejecting unexpected semantic sources, claim links, locators and diagnostic output. Owner clarification is required before stripping public calculation metadata; no API-contract change is made here.

## Differential and scenario adoption

Run `node backend/test/semanticShadowDifferential.test.mjs` (optional `--report` regenerates evidence). Independently literal current contracts match all 16,128 legacy decisions; thirteen translated stored condition trees match 14,976 semantic decisions. Claim #1 is formula/year-stem bound: its 1,152 absent semantic mappings are `EXPECTED_UNRESOLVED`, not false or fabricated parity.

All 61 independent packet selection counts agree. Actual diagnostics are checked per chart: 51 exact readings, four brightness-bounded, six unrepresentable. In particular `13G-male+B-host` independently counts 30 and `14P-T+male` counts 29; both remain unresolved in all 1,152 diagnostics because owner-sex is not a semantic operand. Four #14 brightness readings retain 18/18/15/15 unresolved chart cases; matching one total by coincidence does not resolve its source semantics. [Differential evidence](differential-evidence.json) includes all counts and exact positive/negative/unresolved witnesses. Zero-count alternatives have `positive:null`, not invented positives.

No source profile is approved. A future shadow adapter must compare against these literal expectations, preserve non-condition gates and default output, keep missing mappings unresolved, and preserve 647 eligible charts/770 hits/fourteen withheld claims/zero public release. There is no pipeline adapter on this baseline and no new open Claude PR at initial discovery; its direct integration cannot be claimed tested. Review an exact future PR SHA when published, without silently repurposing these diagnostic results as adapter coverage.
