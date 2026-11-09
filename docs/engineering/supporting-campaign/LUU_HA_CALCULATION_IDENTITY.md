# Lưu Hà calculation identity — phase 1

This is engineering metadata, not a source interpretation, owner decision,
editorial approval or publication. [OD-CALC-LH-01 §4](../../planning/OD_CALC_LH_01_DECISION_RECORD.md#4-effects)
already requires future Lưu Hà consumers to carry the table that placed the star.
The current 62 canonical V3 definitions have no structured `luu_ha` reference.
They and their release decisions are unchanged by this phase.

## Identity and trust boundary

The engine already returns the actual `tuviInfo.luuHaTable`. A producer may use
`t1-tan-bien-8-31` or the retained compatibility table `b3-legacy-initial`.
Both share `schoolId`; seven stems also share the same placement. Neither a
school name nor matching positions proves which table was used.

The small internal calculation-identity helper reads the actual producer's own
data property, copies only a recognized table ID, and never defaults missing or
unknown metadata. Accessor and proxy inputs cannot execute to create an identity.
It holds no chart state and retains no names, dates, source passages or reviews.
Only trusted server engine results belong at this helper boundary. A client
chart or claimed profile is not producer evidence.

`normalizedChartCastOf` retains the producer identity beside the normalized
chart. `normalizedChartOf` remains a compatibility projection of exactly the
same normalized shape. No engine formula, school choice, normalized version or
public chart key changes. In particular, identity cannot be reconstructed after
the normalizer strips it; an untagged external chart remains unidentified.

## Additive private reference extension

The seven existing required calculation-reference keys remain required and valid.
A reference may additionally contain the recognized `luuHaTable` string. This is
an additive extension to the private common `/2` chart-reference schema; arbitrary
extra keys, invalid table names and missing old keys still fail validation.
No table is silently added to an old seven-key reference.

A trusted cast helper includes the actual eighth value. Private preview responses
and their paired strict adapters accept seven or eight keys. Their client request
profile remains the existing six-key `LOCAL_PROFILE`: it cannot select a table.
Older strict preview clients may fail closed on the new optional response field;
update the paired local client and backend together. Public V3 `/2` responses
remain unchanged and never expose this internal calculation sidecar.

This metadata changes the calculation reference even for the seven stems where
both tables produce identical normalized facts. It does not validate a calendar,
authenticate a source or grant interpretation applicability.

## Phase 2 prerequisite remains

A future Lưu Hà unit must explicitly bind its required table and refuse missing,
legacy or mismatched identity before source/Rule E evaluation. This phase alone
adds no such unit or guard. Use a distinct technical calculation dependency,
not `CONVENTION_OPEN`: the default table decision is already adopted. Preserve
existing unknown-peer behavior when a profile-blocked unit participates in Rule E;
never let an unavailable peer become proof of absence. No unrelated existing unit
must lose eligibility merely because an old reference has no Lưu Hà identity.

## Verification

The focused metadata tests reuse ten independently recorded dates and the frozen
T1/legacy table literals. All three differing stems retain their expected branches;
all seven coincident charts remain normalized-identical while their table
references differ. These date replays are ENGINE_CAST, not full independent natal
oracles. Missing, inherited, getter, proxy and unknown metadata cannot become T1.
Old seven-key references remain unidentified, and optional-field schema checks
remain closed. Client tests preserve all 53 existing preview adapter cases and
add the two explicit identity-boundary cases.

The first metadata run passed two tests and failed one because its test used a
`$defs` pointer against the existing draft-07 `definitions` schema. Correcting the
test reference produced 3/3 PASS without changing the schema's other constraints.
Public-producer and preview integration results are recorded after actual execution.
No full suite, hosted CI, Docker, deployment or editorial approval is inferred.


Current focused checks: metadata 4/4 PASS, including the actual public caster
projection and ignored client table claims; client adapters 55/55 PASS (53 existing
cases plus 2 new identity-boundary cases). Public interpreter boundary tests 2/2
PASS: actual engine metadata reaches the private executor options, client table
claims are ignored, the public `/2` shape contains no sidecar, and calendar
uncertainty still closes before executor construction. The executor currently
ignores this new option; phase 2 must consume and enforce it before any Lưu Hà
interpretation can depend on the table. No profile guard is claimed here.
The authenticated preview regression also adds rejection expectations for both
client-supplied table names; its full corpus/HTTP case is not rerun in this
focused metadata pass.
