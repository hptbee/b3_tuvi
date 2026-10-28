# Source and annual-instance contract proposal

Status **PROPOSED_NOT_ADOPTED**. This packet narrows the inherited research identifier `P7-C-T1-ANNUAL` to annual Thiên Mã only for this handoff; it does not modify the broader frozen #223 annual-star specification or production profiles. The proposed source profile is `tan-bien-annual-ma-working-edition-v1`, bound to `U-T05-ANNUAL-MA`/inherited `T1-ANNUAL`. [Machine profile](source-profile.authored.json) and [source record](t05-source.authored.json) are non-executable authored research data. All record hashes use raw UTF-8 file bytes including final LF.

## Source lookup and adapter policy

`SOURCE_STATED`: p269 §4.4's exact four triads map the viewing-year branch to a physical annual-Mã branch. Tý0 encoding is a declared project representation. All twelve input branches are supported; the only outputs are Dần2, Tỵ5, Thân8 and Hợi11. `maByViewingYearBranch` is an expanded witness table, never a runtime capability claim.

`ADAPTER_POLICY`/`PROJECT_CONVENTION`: resolve viewing **lunar** year from an explicitly supplied validated identity, or from supported calendar conversion with Tết boundary, UTC+07:00 convention and uncertainty metadata. These are not sourced to Tân Biên §4.4. A bare civil year/date in an uncertain transition cannot supply a precise operand. Source arithmetic has no month/hour/sex/age operand. Natal leap/23h rules remain part of the certified natal chart/convention; no new annual 23h convention is inferred. Do not silently broaden current adapter range or bypass uncertainty windows.

A future interface must distinguish VALIDATED_YEAR_IDENTITY from DATE_CONVERTED year provenance and retain date precision, timezone, calendar/profile revision, start/end boundaries, boundary convention and uncertainty. Disagreement between explicit year identity and dated conversion must be rejected pending resolution. Invalid branch indices or names cannot be normalized by modulo or assumed one-based conversion.

## Instance and chart bindings

### Explicit future adoption mapping

The current Sprint R preparation tuple in `temporalClauseReadiness.js` is distinct from this research proposal:

| Field | Current Sprint R preparation | New research proposal |
| --- | --- | --- |
| `sourceProfileId` | `P7-C-T1-ANNUAL` | `tan-bien-annual-ma-working-edition-v1` |
| `calculationProfileId` | `PROPOSED-T1-ANNUAL` | `P7-C-T1-ANNUAL` |
| `starId` | `luu_thien_ma` | `thien_ma`, with `originLayer: ANNUAL` and a context-bound annual instance |

All three new field assignments are proposal choices requiring explicit future canonical contract/version adoption and reviewed binding/migration rules. `P7-C-T1-ANNUAL` changes from the source-profile slot to the calculation-profile slot; string equality across those slots does not establish compatibility. There are no automatic aliases, production renames or permissions conferred by this contract proposal or the engineering handoff. Existing Sprint R behavior and literal source/fixture JSON remain unchanged. Adoption must validate the complete source/calculation/star/layer/context tuple rather than replacing a star name alone.

Required identity material comprises contextId, natalChartId, natalRevision, natalConventionDigest, periodId, viewingLunarYear, viewingYearBranch, sourceProfileId, calculationProfileId, origin ANNUAL, starId thien_ma and physicalBranch. Serialization/hash details require separately reviewed canonical adoption; this is a required-material list, not a production identity algorithm. A context may additionally select a natal physical branch and function. Opaque trusted identities must not expose personal birth inputs.

`starId` alone cannot distinguish a natal Mã from this annual Mã. A future instance must bind origin ANNUAL, placementDriver VIEWING_YEAR_BRANCH, exact profile and period; drivingStem/carrier are null for this lookup. Same star at the same physical branch in another year/context is a distinct instance. Reusing the natal Mã instance, a Tiểu hạn pointer or an annual transformation carrier fails the contract. No annual Tứ Hóa capability is implied.

Map the output physical branch through the certified **natal** branch→function table from that exact natal revision/convention. The mapping is `PROJECT_CONVENTION`, with retained source/example support for interpreting the natal domain. It must be a complete unambiguous mapping, with selected branch/function agreement; annual function rotation and prose parsing are forbidden. Wrong natal revision/convention or wrong source/calculation/period/instance identity rejects the context; missing mapping prevents interpretation preparation even if placement arithmetic succeeds.

## Missingness, predicates and authorization

Missing/uncertain viewing-year facts, absent annual instance or missing certified natal mapping cause preparation NOT_EVALUABLE. A source meaning not defined by evidence remains an explicit UNRESOLVED leaf. Keep canonical applicability/status precedence and Rule E semantics; missing data are not NO_MATCH. The predicate is annual source-profile instance at selected natal physical branch **AND** validated same-context natal function mapping. No undefined favourable contact roster is inferred from categories. Existing P7 function-mapping PROJECT_CONVENTION counterfactual semantics remain: alternativeMissing, side-aware NEUTRALIZE and future admissible-alternative re-evaluation; no invented source alternative.

A conditional arithmetic result does not authorize a temporal IU. D-7 scope and separate exact source-profile authorization, canonical temporal contract adoption, runtime support, independent regression, Rule E/counterfactual integration and registered editorial/release checks remain necessary. Research review is not registered editorial review. Method NONE, publication WITHHELD, runtime executable false, editorial ready false; D-1/D-3 and existing source disputes remain independent.
