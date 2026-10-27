# Temporal calculation context V1 — technical boundary

Version: `b3.temporal-context/1`. Calculation contract established in Sprint M / H-P7-1; Sprint P authorizes the private inspection consumer described below. This
additive private contract leaves the [domain contract](INTERPRETATION_DOMAIN_CONTRACT.md)
unchanged. P7-A1 clause identity and P7-A2 temporal predicate adoption remain proposed;
only the narrow P7-A3 calculation-context boundary is implemented here. Merge adopts
this technical version; it does not choose D-7 or authorize temporal meanings.

## Trusted input and identity

`prepareTemporalNatal({input, chartDigest, profile})` accepts exactly the five
committed birth-input fields and the existing explicit local calculation profile.
It reuses server casting, verifies the recomputed normalized-chart digest and returns
an opaque process-local capability. A client chart, a supplied digest without matching
recast input, or a copied capability cannot substitute. The temporary chart is held
only by a WeakMap for the caller-owned capability lifetime; nothing is persisted or
logged. No additional natal calculations or chart-selection manager exists.

`buildTemporalContext(capability, request)` requires the strict
[`b3.temporal-context-request/1` schema](../../backend/src/knowledge/semantics/interpretationV3/temporal-context.v1.schema.json).
There are no source/profile defaults. Context identity hashes canonical sorted-key
JSON containing the contract version, verified natal revision, natal convention digest,
entire explicit request and profile-evidence digest. The latter binds the selected
source/calculation pair, existing algorithm/pin, source references, evidence qualifications
and limitations, plus the reviewed exact source-evidence pin set. Each build verifies
the selected profile/source files afresh against SHA-256 of UTF-8 text with CRLF
normalized to LF. Missing or changed evidence yields `BLOCKED_SOURCE`, no position
and a different unverified evidence/context identity; a prior successful dossier
fails validation. The pin manifest is engineering metadata, not source authentication.
Period identity additionally binds the context and requested view.
Repeated equivalent inputs give identical IDs; changed chart, age/year/date, kind,
profile or convention produces a different identity, including unavailable contexts.
IDs contain only prefixed SHA-256 digests, no plaintext birth fields. These deterministic
hashes are private integrity identifiers, not anonymization credentials or public tokens.

## Four admitted calculation bindings

| Source profile | Calculation profile | Layer |
| --- | --- | --- |
| P7-C-CLASSICAL | quanshu-classical-major-v1 | DAI_HAN_POINTER |
| P7-C-IZTRO | iztro-pinned-menh-cuc-decadal | DAI_HAN_POINTER |
| P7-C-MINOR-IZTRO | iztro-pinned-age1-sex-triad | TIEU_HAN_POINTER |
| P7-C-TAISUI | quanshu-ming-qing-year-branch-palace-v1 | LUU_THAI_TUE_POINTER |

All delegate through the existing `createFortuneTimeContext`, including its calendar,
nominal-age derivation, source binding checks, leap and uncertainty gates. Native
selected-capability status/reasons survive; the aggregate time-context status never
replaces a valid selected result. The source profile is separate from the natal
calculation school and the runtime algorithm profile. Arithmetic agreement never
aliases T1 to iztro/Quanshu. Classical adjacent start and modern Mệnh start remain distinct.
Modern stem/mutagen extensions are not admitted by this version.

T1 major/minor, classical minor, annual star placement, generic `luu_nien`, monthly
periods and annual/decadal Hóa are unsupported here. An unsupported pair produces
`UNSUPPORTED_PROFILE`, evidence `BLOCKED`, no position and `NOT_EVALUABLE` context
availability. It is never a false condition. A malformed research envelope is rejected.

## Dossier fields and validation

The frozen output contains:

- `schemaVersion`, `contextId`, natal chart ID/revision/convention digest/profile.
- Separate source/calculation profiles and `profileEvidenceDigest`.
- Period kind, pointer origin layer, period ID, requested view, nominal age and derived
  lunar-year/stem/branch identity where actually established.
- Requested conventions, timezone, natal calendar/leap qualification and unchanged
  natal function mapping. Physical branches use explicit zero-based Tý indexing;
  engine palace IDs retain their existing one-based string identity.
- Calculation/native status, evidence status, availability and reason codes.
- Source references, existing capability source IDs/pins, input/derivation field
  provenance, required operands and source/owner limitations.
- An empty `annualStarInstances` array; a pointer never becomes an annual star or
  a natal placement. No annual natal-function rotation is performed.

`validateTemporalContext(candidate, capability, currentRequest)` snapshots bounded plain
JSON and compares the complete object with a fresh authoritative derivation. Unknown,
missing, modified, stale-chart/request, source/profile or release fields fail validation.
No caller-authored flag can certify a context. Input accessors/proxies are rejected
without invocation. The calculation builder remains headless. The separately authorized Sprint P consumer wraps it through the existing authenticated local preview worker; no public consumer exists.

Major/minor periods require nominal age or the existing explicit dated lunar-year age
derivation. Missing age yields context availability `NOT_EVALUABLE`, evidence
`UNRESOLVED`; it does not produce `DOES_NOT_APPLY`. A year pointer does not require age.
A bare civil year cannot fix the lunar year near Tết. Existing uncertain calendar dates
remain `UNRESOLVED`; unsupported conventions and leap-profile conflicts keep their
native refusal reasons. Undefined source meanings are not evaluated by this layer;
future clause semantics must preserve canonical §7 distinctions and Rule E.

This version identifies the requested age/date and resulting pointer, not a new decade
range calculator. Existing period-range functions remain available separately; no
formula is copied to fill omitted fields in the existing time-context DTO.

## Interpretation and publication boundary

Every result, including successful calculations, has `interpretation: null`,
`interpretationStatus: UNAVAILABLE`, `publicRelease: WITHHELD`, `method: NONE`.
No applicability field, interpretation text, score, ranking or synthesis verdict exists.
The context and its natal capability are not V3 executable IU/chart handles. Research
T01/T05 proposals remain unexecutable. Existing natal placements, five natal relations,
P2/P3/P4/P5, previous local protocols and the P6 publication gateway keep their behavior. Sprint P adds only the authorized private inspection consumer.

D-7 remains OPEN. Classical implied evidence is not human image verification; software
pins are not classical authority. Source authentication, rights, D-1/D-3 where invoked,
future clause contract/review and publication authorization remain separate requirements.

## Sprint P — authenticated private inspection consumer

[Private temporal inspector handoff](../engineering/INTERPRETATION_P_PRIVATE_TEMPORAL_INSPECTOR.md)
documents the authorized `v3-temporal-preview/1` envelope through the existing loopback
worker, token/proxy and chart-selection owner. The underlying context schema, digest
recipe, source bindings and calculations remain unchanged. A read-only source-metadata
accessor supplies presentation contract fingerprints, never executable units or approvals.

The UI explicitly selects one of the four supported calculation profiles. Its period
nonce and complete request are bound to the committed chart revision; edits and late
responses cannot display a prior selection. Nominal-age or dated inputs remain explicit.
The civil-date range starts1960; an early supported civil1960 date may legitimately
carry lunar-year1959 in the output. No calendar or placement formula is implemented
on the client. Metadata/status checks do not select a school or grant publication.

This private calculation-inspection authorization supersedes Sprint M's no-consumer
implementation scope. It does not adopt P7-A1/A2, D-7, T01/T05 meanings, new annual
calculations, a public endpoint or any temporal publication decision. Interpretation
stays null, publicReleaseWITHHELD and methodNONE.
