# Lưu Hà calculation dependency guard — phase 2

Engineering prerequisite, 2026-11-09. Implements the technical identity requirement in OD-CALC-LH-01 §4; adds no source unit, source authority, owner decision, editorial review or release.

## Closed source-bound requirement

A future raw P2 record structurally consuming `luu_ha` in its host identity, conditions, exclusions or alternatives must explicitly declare:

```json
{"requiredCalculationIdentity":{"luuHaTable":"t1-tan-bien-8-31"}}
```

Only that key and adopted default table are accepted. The compiler checks the existing exact registry/source identity first. Unregistered insertion or omission changes the raw digest and fails registry validation. A newly registered Lưu Hà consumer without its explicit requirement also fails compilation. Unrelated records gain no dependency and retain exact compiled bytes.

The requirement becomes a private `CALCULATION_IDENTITY` dependency included in the existing `provenance.dependencyDigest`. Preparation recomputes and retains dependencies. No public schema or new evaluator is introduced. This is a technical calculation prerequisite, not an unresolved school convention.

## Applicability and Rule E

Before interpreting any leaf, a prepared unit with a missing, unidentified or mismatched table returns `NOT_EVALUABLE` with `CALCULATION_IDENTITY_UNAVAILABLE`. It cannot incorrectly become APPLIES or DOES_NOT_APPLY from star positions, including the seven stems where the tables coincide.

Only this new technical NE is projected to UNRESOLVED when another unit reads it as a Rule E peer. Its own row stays NE. Existing positive-plus-unknown Rule E remains CONTESTED; ordinary historical NE behavior is unchanged. An absent peer's Lưu Hà-dependent absence guard also requires the explicit T1 identity before it may prove DOES_NOT_APPLY. A blocked guard remains an unknown missing peer.

## Executed verification

Node v22.23.4, Linux, local only:

- New dependency tests: **3/3 PASS**, zero skipped, 2.664 s; `/tmp/phutinh-lh-dependency-final.log`. Covers explicit/missing/legacy/malformed requirements, nested alternative operands, source-registry injection rejection, dependency-digest tampering, actual positive/negative engine casts under known/unknown table references, conservative present/missing peer controls and unchanged ordinary NE behavior.
- Existing encoding/preparation/execution tests: **17/17 PASS**, zero skipped, 50.093 s; `/tmp/phutinh-lh-dependency-existing.log`.
- Exact complete compiler result parity against `f1c0346c`: **85 existing raw source records**, valid/refused and all five supporting units; `/tmp/phutinh-lh-compile-parity.log`. Comparison used an isolated copy of the baseline compiler, with all production inputs unchanged.
- `git diff --check`: PASS.

The integration test deliberately edits source registrations only in a temporary isolated runtime to construct synthetic guarded and connected-peer units. These are algorithm controls, not source-backed interpretations, genuine registrations, source authentication, or independent natal oracles. Real engine casts supply chart facts; expected technical gate behavior is not derived from a second chart engine.

The first test draft failed because its synthetic units retained unrelated original host anchors. The fixture was corrected to explicit synthetic anchors; no runtime guard was weakened. The failed log is retained at `/tmp/phutinh-lh-dependency-targeted.log`.

## Parent integration still required

This change does not edit parent-owned `v3Execution.js`. Its executor must consume the already-private actual producer sidecar before any future Lưu Hà record is served. The exact compatible wiring is:

1. Import `calculationIdentityFromProducer` from `../semantics/interpretationV3/calculationIdentity.js`.
2. Change `prepareChart=chart=>...` to `prepareChart=(chart,calculationIdentity)=>...`, appending `...calculationIdentityFromProducer(calculationIdentity)` inside the chart-reference object.
3. Add `calculationIdentity` to the existing fourth executor-options destructuring, and call `prepareChart(chart,calculationIdentity)`.

The helper copies only a recognized own data property and adds no default. The public producer already passes its actual sidecar; client request profiles cannot choose it. Missing external identity remains unidentified. Register/classify the new backend test, run independent code/security review, then validate the paired executor/public boundary. No full suite, hosted CI, Docker or deployment result is claimed.

Future source packets and review bundles must preserve the complete Lưu Hà/Phá Toái clauses and source scopes. This engineering guard alone does not authorize those interpretations or resolve any ambiguous formation label.

## Paired integration and independent review

The parent implemented the compatible public-executor sidecar wiring described
above after merging #508. The actual server cast now supplies the optional eighth
private chart-reference field. A missing, inherited or unknown external identity
stays absent; unrelated existing units retain their applicability. Public response
keys remain unchanged; no Lưu Hà source unit is registered by this change.

Paired actual-executor/public-boundary/dependency/classification tests: **7/7 PASS**,
zero skipped, 12.99 s (`/tmp/phutinh-lh-guard-paired.log`). M2 fixture regeneration
preserved all four observations and every other field; only the executor source
fingerprint changed (`/tmp/phutinh-lh-guard-m2.log`).

Independent review found one confirmed MEDIUM integration defect, LH-INT-01:
the four identity tests had been added only to `serialTests`, a scheduling list,
instead of the executed test registry. This included the two phase-1 entries.
They are now in `unitTests` exactly once; they assert no wall-clock budgets and
need no serial-only scheduling. A registry regression and the existing pool
registry guard prevent recurrence. Corrected dependency/pool/classification
checks: **6/6 PASS**, zero skipped (`/tmp/phutinh-lh-guard-registration-fix.log`).
The original reviewer failure is retained in `/tmp/phutinh-lh-runner-review-before.log`.
No validator was weakened or test removed. Independent core review also ran the
three original guard tests successfully and inspected existing 17/17 plus full
85-record compiler parity. Full suite acceptance remains pending.
