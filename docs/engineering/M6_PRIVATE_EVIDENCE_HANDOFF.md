# M6 private evidence foundation

Baseline: `6bd3732816feb342af75a1274b1e5d8a4c6d039a` (merged #314). This is an
unwired engineering prototype. No public route, existing preview consumer,
source rule, evaluator, owner decision, review registration, ledger or release
artifact changes. D-2, D-4 and D-5 remain open. Every M6 interpretation is null,
method is NONE and publication is WITHHELD.

## Architecture and fixed scope

`backend/src/knowledge/semantics/m6Evidence/` organizes existing private evidence.
It calls the existing P5 builder, which calls P4/P3/P2 once per aggregation.
There is no additional applicability evaluator or precedence algorithm. The full
existing P5 evidence is retained once under `evidence`; the M6 palace, whole-chart
and citation indexes reference it. Source passages are not duplicated into a new
research corpus. P4/P5 behavior and transports are unchanged.

Scope is the pinned original **119 P2 identities**, **25 P3 projections** (existing
P2 identities, never additional units), **eight P3 source-scoped formations** and
**five natal-relation units**. This is not current full M3 coverage. The merged
[M3 Wave 1](M3_WAVE1_INTEGRATION_HANDOFF.md) and
[Wave 2](M3_WAVE2_INTEGRATION_HANDOFF.md) registries remain separate dependencies.
Their cross-wave peer/reconciliation contract is not adopted here. No missing
peer is declared absent or disjoint. The existing P5 peer context is preserved
exactly; M6 marks the larger integration incomplete.

The [M5/P3 adapter](M5_P3_ADAPTER_HANDOFF.md) remains private and unwired. M6 does
not import it, alias definitions by formation name or manufacture its results.
`compatibility.m5: MISSING_TRUSTED_INPUT` is an explicit missing dependency.
Existing P3 formation evidence retains its source-specific definition, structural
geometry, legacy recognition, conditions/exclusions, disputes and D-2 hold as
projected by P4/P5. Missing full P3 traces/anchor bindings or M5 qualifiers cannot
be reconstructed from that projection; the future approved source-bound seam
must provide them. Shared Rule E is untouched.

## Operations and trust

| Operation | Boundary |
| --- | --- |
| `loadM6Evidence()` | No arguments. Fixed module-relative repository root and existing pinned P2/P5 source loaders; opaque source capability |
| `prepareM6Chart(committed)` | Exact `{input, chartDigest, profile}`; integer day/month/year/hour/gender, exact LOCAL_PROFILE, canonical engine recast and committed digest equality; opaque chart capability |
| `aggregateM6Evidence(source, chart)` | Exactly the registered capabilities; one existing P5 evaluation; opaque immutable evaluation provenance |
| `projectM6Evidence(evaluation)` | Frozen, bounded, deterministic `b3.private-m6-evidence/1` DTO |
| `validateM6Evidence(candidate, evaluation)` | Descriptor-safe bounded snapshot, schema and complete equality with a projection of the minted evaluation; a new hash does not legitimize forged evidence |

Capabilities are module-private WeakMap keys. Caller-supplied chart boxes,
provenance, source roots, source clauses, definitions, peer subsets, conventions
and result DTOs cannot acquire authority. No arbitrary claim or sentence API
exists. A capability clone is not a capability. No chart/evidence cache is added;
callers control lifetime by dropping capabilities and projected results.

The JSON schema types the new wrapper, context, status buckets, VCD and citation
axes. Inherited P5 evidence/source spans remain opaque structured objects in the
shape schema; their trust comes from the pinned loader and minted reference,
not standalone AJV acceptance. Schema validation alone cannot establish trust.

Source identity includes LF-normalized registry digests (P2/reviewed/P3/P4/P5/
natal), a conservative software fingerprint and the registered P2 unit digest. The software
fingerprint covers all backend/src JS/MJS/JSON files, backend package/lock files
and the two imported P4/P5 research helpers. It binds active natal predicates,
calendar/engine code, source adapters and M6 itself. Unrelated backend edits also
invalidate this identity intentionally; that is safer than missing a dependency.
These are **load-time snapshots**, not live-disk freshness, code signing or installed-package
attestations. Use a fresh process when deploying intentional code changes. Intentional source/deployment updates require fresh
runtime capabilities. Engine profile/calendar convention identity is separate
from source corpus revision. The result digest covers the complete M6 content.

The canonical chart digest includes committed inputs and normalized calculation
facts. M6 retains the digest/profile/calendar metadata, not raw birth inputs or
name. Digests are private correlation identifiers, not anonymization guarantees.
No input is logged or persisted. Birth inputs are used transiently to recast.

Existing P5 uses a prepared-request UUID. M6 copies its output and replaces only
`calculationRevision` metadata equal to that UUID, and the top-level P5 synthesis
ID, with the committed canonical chart revision. It does not change source text,
IDs, conditions, exclusions, applicability or peer semantics. Repeated evaluation
and fresh prepared contexts of the same committed chart produce equal bytes.

## Evidence dimensions and attribution

The 12 function palaces follow `PALACE_FUNCTION_ORDER`; branch location is a
separate calculated dimension. Thân is an overlay, never a thirteenth palace.
Each registered unit belongs once to its original function palace even on a
chart where its host star is elsewhere. Source coverage is not inferred from
current occupants. Empty local unit sets have NO_UNIT and null interpretation.

Exact buckets preserve APPLIES, APPLIES_UNDER_CONVENTION, CONTESTED, UNRESOLVED,
NOT_EVALUABLE, DOES_NOT_APPLY and EXCLUDED. All original condition knowledge,
masked operands, alternatives, source text, exclusions and disputes stay in the
inherited evidence library. No polarity netting, winner selection or score is
introduced. Conflicts are existing declared relations, disputes and contested
results; opposite valences alone do not establish a contradiction.

Citations bind unit ID, exact source-span metadata/digests, source-unit digest,
chart/source revisions, condition/exclusion and result pointers, formation
context, peer evidence, convention dependencies and dispute references. Missing
source clauses remain MISSING_CLAUSE; the inherited gloss is not promoted.
Source unit digests identify the original rule, not its truth or approval.

Every citation is EVIDENCE_REFERENCE_ONLY, `sentenceEligible: false`,
`reviewedInterpretation: NOT_ESTABLISHED`, publication WITHHELD. No text field,
narrator, template, approval input or source-backed sentence marker exists.
A structural match can never make a generated claim eligible. Future narrative
work needs a successor contract with separately verified claim-level entailment,
complete condition/exclusion/peer scope and actual digest-bound review/release
authority. These references do not certify arbitrary text.

The whole-chart index references palace evidence, Mệnh/Thân facts, natal units,
source-rule domains, cross-palace operand links, declared relations, disputes,
missing meanings and unresolved prerequisites. Available domains mean authored
source-rule topics only, not available/released readings. Source-bound rule,
evaluated applicability, calculated fact, reviewed interpretation and released
interpretation remain different classes. No review, authentication, rights or
publication authority is obtained by aggregation.

## VCD readiness and owner dependencies

VCD means the canonical palace has no chính tinh; supporting units stay local.
Opposite-palace geometry is explicitly PROJECT_CONVENTION navigation/calculation,
not a rule that stars govern the empty palace. Source-defined cross-palace
operands remain the inherited source-backed links. No local unit is relocated.

The existing `P2:tu_tuc:section:borrow` preserves J2:602 **如本宮無星曜專看對宮有何星宿主有幾子**.
Only its Tử Tức palace cites it as SOURCE_STATED borrowing context. Its section-wide
star anchor is undefined, so the existing evaluator returns NOT_EVALUABLE. The
first M6 test mistakenly expected DOES_NOT_APPLY from the occupied palace; that
assumption was corrected against the pinned specification. No runtime result or
source meaning changed. The quoted phrase is not generalized into a no-chính-tinh
predicate or adopted borrowing convention.

All empty palaces keep UNRESOLVED_D5 and empty borrowedUnitIds/borrowedMainStarIds.
The opposite operand UNKNOWN state is reserved in the contract; incomplete charts
cannot acquire a canonical capability, so no real missing-opposite natal fixture
is claimed. Synthetic partial-chart refusal tests cover that boundary.

Reuse [D-4/D-5 options](../knowledge/research/v3-domain-rulings-p1/OWNER_DECISION_OPTIONS.md#d-4-palace-and-whole-chart-synthesis-method):
no option is selected. Owner adoption and source-scoped scope/meaning rules remain
necessary before synthesis or borrowing. M6 adds no fate score or overall verdict.

## Bounds and integration steps

Input: 128 nodes, depth6, 16 keys/container, 256 characters/string or key and4KiB.
Evidence: 262144 nodes, depth48, 2048 keys/container, 24000 characters/string or
key and8MiB serialized UTF-8. Overflow rejects without truncating evidence.
Snapshots reject getters/proxies, pollution keys, cycles, sparse arrays,
non-finite numbers and unsupported values. Incremental escaped-string byte
accounting rejects oversized data before full container serialization. The byte
budget is not a heap ceiling; bounded snapshot traversal and canonical hashing
allocate additional temporary objects.

The source loader and evidence builders are synchronous private preparation.
They are not wired into a public request path. Future consumers must measure and
isolate CPU/source loading in the existing worker architecture; this prototype
does not prove worker timeout, concurrent heap or deployment latency budgets.
No production limits or caches are changed.

Next integration steps:

1. Review Claude's complete cross-wave context and source identity/reconciliation
   contract before extending the original119-unit library. Do not concatenate
   independently evaluated batches or silently activate migrated duplicates.
2. Bind an approved formation input by definition/source/chart/convention identity,
   full required peers, unknown anchors and breaking evidence; retain D-2 holds.
3. Extend the pinned P4/P5 evidence seam through a separately reviewed successor,
   preserving old consumers and exact status/provenance accounting.
4. Resolve D-4/D-5 scope through owner decisions and corresponding source evidence.
   Build per-claim evidence/entailment and review/release gates before any prose.
5. Profile the combined authorized private consumer before transport/UI work.
   Public APIs need a separate versioned minimal projection, authorization and
   privacy review; this raw private DTO is never a public response.

## Validation and limitations

Focused tests are registered serially beside the P4/P5 tests in the existing
backend runner. During execution #315 appeared with an M5-only registration and
a fixture-catalog note at different locations. Its two shared-file patches were
checked for clean application against these M6 additions; its runtime/tests/docs
are not imported or modified. Codex 1 retains full integration QA ownership. New tests classify raw source comparisons and canonical chart
regressions separately from synthetic metadata/resource attacks. No expert natal
golden, full F-01, source authentication or independent domain decision is claimed.

Measurements, exact commands, tested SHA, independent review outcomes and remaining
validation blockers are recorded in the [M6 verification report](quality/m6-private-evidence/VERIFICATION.md).
No hosted CI is dispatched (quota exhausted); hosted status remains NOT_RUN /
PENDING_QUOTA. No browser E2E or duplicate full backend suite is run.
