# Codex phuontun handoff — future P7 only

No P5 runtime/preview changes are included. P4/P5 research dependencies are available; P5 engineering completion and DTO readiness remain Codex phuontun's scope. Research preparation can proceed independently. Do not import this research packet into production bundles or automatically load candidate records as runtime units.

## H-P7-1 — temporal identity and context

Minimum implementable subset without choosing D-7: propose and validate typed anchors/context/dossier **structure**, retaining current authorized local workflow and existing calculation gates. Reuse the committed chart and its revision; no second chart/state manager. The revision should be an opaque digest of committed chart/conventions, not plaintext birth data or a logged date. No route/public exposure is authorized here.

Proposed future context fields:

```text
contextId, natalChartId, natalRevision, natalConventionDigest,
periodKind (dai_han | tieu_han | luu_thai_tue | annual_star),
calculationProfileId, sourceProfileId, profileEvidenceDigest,
periodIdentity { nominalAge?, startAge?, endAge?, viewingLunarYear?, yearBranch?, yearStem? },
boundaries { ageConvention, yearBoundary, timezone, natalLeapConvention, dateBoundary },
physicalBranch, natalPalaceId, natalFunctionId,
calculationStatus, evidenceStatus, conventionReasons[], sourceRefs[], gaps[],
interpretationStatus, publication: WITHHELD
```

These are domain amendment proposals, not final DTO names. Distinguish natal palace identity, period pointer, annual star instance and transformation carrier. Same star/branch under different temporal layers is not the same instance. Context identity changes when viewing period, profile or calculation convention changes; a UI must reject stale/mismatched responses. Do not reuse natal `starId` alone to key an annual instance. Future carrier records need `originLayer`, `drivingStemKind` (birth/viewing/decade), table/profile identity and natal physical source-star membership.

Current [domain contract](../../../tuvi/INTERPRETATION_DOMAIN_CONTRACT.md) §1/§8 treats TEMPORAL as a synthesis. **Proposed amendment P7-A1:** add a separately defined temporal clause-unit representation (or explicit source-clause references in a TEMPORAL synthesis). This packet uses `TEMPORAL_RESEARCH_CANDIDATE`, deliberately not schema-valid executable IUs. **P7-A2:** typed temporal predicate operands with source-bound profile and context; extend implementation only after schema review. **P7-A3:** context/profile provenance must accompany every successful and unsuccessful result; no shared default school. These proposals do not resolve D-7 or alter frozen definitions.

Unknown required **facts/context** → NOT_EVALUABLE at future IU-preparation boundary. Undefined **source semantics** → UNRESOLVED. Runtime calculation status BLOCKED/NOT_APPLIED and research predicate readiness are distinct from applicability. Translate no native status by guess: preserve reason and provenance and use the final contract §7 truth/exclusion table. In particular an exclusion MATCH may override an unresolved condition; no source clause is EXCLUDED merely because it is adverse. Do not erase CONTESTED, EXCLUDED or DOES_NOT_APPLY sections.

## H-P7-2 — profile-bound calculation reuse

| Calculation | Baseline code / profile | Future action |
|---|---|---|
| Classical major | `classicalMajor.js`, `quanshu-classical-major-v1` | Reuse literal adjacent start, binding and leap refusal; preserve CLASSICAL_IMPLIED age/step/nominal fields. Never fallback to modern. |
| Modern major | `modernMajor.js`, `iztro-pinned-menh-cuc-decadal` | Existing local Mệnh-start projection; preserve separate `...-stem` and `...-mutagen` opt-ins. Those links provide no interpretation or classical annual authority. |
| Modern minor | `modernMinor.js`, `iztro-pinned-age1-sex-triad` | Reuse sex/triad/age arithmetic; retain classical/T1 age evidence separately. No childhood inference. |
| Lưu Thái Tuế | `temporalStructure.js`, `quanshu-ming-qing-year-branch-palace-v1` | Reuse local pointer and year-identity gates; generic `luu_nien` remains distinct. No rotating function labels. |
| Derived nominal age | `derivedAge.js`, `timeContext.js` explicit convention | Reuse validated lunar years and Tết convention. Bare civil year is insufficient; uncertain calendar year closes affected results. |
| T1 annual stars | P7-C-T1-ANNUAL; T1-ANNUAL p268–269 | Calculation specification ready, **runtime absent**. Future work requires named opt-in profile, exact table/triad tests and owner scope; no natal-table shortcut. |
| Annual transformations / monthly / childhood handover | source gaps | No implementation recommendation until the identified source/profile gaps are closed. |

The stable `timeContext.js` boundary carries implemented siblings; do not interpret generic blocked placeholders as absence of all temporal capabilities. Compatibility requires natal facts certified for the requested profile; e.g. a T1/modern day15 split chart cannot silently become a literal Quanshu chart. Current runtime's day1–14 gate is a scoped safeguard, not proof of all leap-profile equivalence.

## Temporal clauses, dossiers and preview

P7-T01 and T05: **predicate-ready domain proposals**, still owner-decision blocked, unimplemented, unregistered for editorial/publication review. T01 is mixed emphasis only; T05 is source-neutral movement/change. Neither determines a year verdict. T02 has unresolved rosters/brightness/annual operands; T03 membership/half-year semantics; T04 natal Hóa carrier/contact/attachment. Keep these blockers, source text and alternatives visible in an internal dossier; never use undefined placeholders as true/false.

A future source-scoped evaluator must read immutable natal facts through explicit temporal operands and only apply clauses which themselves contain period semantics. Do not call all P2 units on the active palace. P3 formation geometry stays structural until its source conditions and temporal clause are verified. R-P7 relations do not supersede P1 peer effects or create contradictions from valence. P4/P5 citations may contextualize only source-defined cross-layer links; `method: NONE` remains.

Future temporal dossier validation should bind every clause/node to source hash, profile, original/alternative reading and expected unknown handling; distinguish natal context, calculated positions, applicable/disputed clauses, unresolved semantics, unavailable operands and excluded clauses. Empty sections stay empty. Internal preview must use the existing verified local/server authorization boundary and avoid research content in production output. No URL/client flag or generic endpoint bypass; no birth-data logging or persistence.

Acceptance fixture basis: [FIXTURE_EVIDENCE.md](FIXTURE_EVIDENCE.md). Keep Ref001 primary; preserve its unchanged natal chart while selecting periods. The hand-counted major/minor cells and independent UTC7 Tết dates are acceptance inputs; [ENGINE_CAST receipt](evidence/runtime-observed.json) is comparative evidence only. Add future focused runtime tests after implementation, never regenerate expected cells from that runtime.

Minimum engineering independent of unapproved decisions is anchor/context/schema preparation and regression of existing authorized local calculations. **Research ready:** source register/profile comparisons/D7 evidence. **Calculation ready:** named scoped formulas in profile records. **Predicate ready:** T01/T05 semantics only. **Runtime dependent:** schema/temporal clause evaluator/dossier/preview. **Source blocked:** T02/03/04 semantics, Quanshu annual table, annual Hóa/month/child handover. **Owner blocked:** interpretation profile D-7; D-1/D-3 where invoked; all public temporal output WITHHELD.
