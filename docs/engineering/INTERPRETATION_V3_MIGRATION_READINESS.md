# Interpretation V3 — migration readiness, no migration

Base: `ddd088d03ec8fc41db79381ec8ed670039d10f5b`. This report prepares H-P1-3; it does not implement it. The [domain contract](../tuvi/INTERPRETATION_DOMAIN_CONTRACT.md) §14 owns mappings, and Claude owns R-P1-1/2/3. The [P1 schemas/validators](INTERPRETATION_V3_P1_FOUNDATION.md) accept only explicit reviewed metadata; no real records, rulings, ledgers, reports, runtime artifacts or frozen packets are rewritten.

## Inventory and retention rule

Inspected source cohorts:

- **161 contextual entries:** `backend/src/knowledge/semantics/profiles/b3-contextual-stars.v2.json`, joined to the frozen `contextual-stars-v2/SPECS.json`, editorial inputs, locators and review/ruling history.
- **14 internal claims:** `docs/knowledge/interpretation-claims.json`, with interpretation decision/binding files and conditional contracts.
- **14 main-star records:** `docs/knowledge/research/star-library-v2/STAR_LIBRARY.json`, plus the actual selected revision and predecessor/correction history used by the existing builder. The released Tử Vi revision must not be silently replaced by the original frozen record.
- **12 supporting-star records:** `docs/knowledge/research/supporting-stars-v1/SUPPORTING_STARS.json`, including their source families, disputed readings and complete section/fact content.
- **63 formation definitions:** `backend/src/data/combinations.json` and the same 63 `FORMULAS` entries in `backend/src/data/formulaV1.mjs`, plus research/formula/source comparison records. The two 63-item collections are distinct representations, not 126 independent meanings.

Original files remain the authoritative historical record. “Excluded from the V3 runtime” never means delete from history. A later reviewed migration must retain a provenance/field manifest linking every input record, original digest/method and original field to its target or archive location. Every unmapped field blocks completeness; it is never silently dropped.

Categories below are engineering readiness categories: **direct candidate** (shape/identity already known), **domain ruling** (Claude must decide), **historical metadata** (preserve outside the IU), **runtime-excluded** (forbidden in the new runtime but still archived), and **no settled mapping** (preserve and block). They are not executable per-unit migration decisions.

## Contextual profile: all entry/root fields accounted for

- **Direct candidates:** `entryId` → stable `unitId`; `starId` and `palaceRole` → star/function-palace anchors; `valence` → statement valence; `editorialRef` → editorial reference; `sourceEdition` → source/edition IDs. Locator `file`, `line`, `lfLineSha256`, `role` can become `{file,startLine,endLine,hash,hashMethod:LF_LINE_SHA256}` after recomputation. Preserve `entry` and `lineChars` as locator-history metadata; neither authenticates a source.
- **Domain ruling:** `condition`, `exclusion` retain the existing AST's operands, but **every operator and leaf** needs its own origin/evidence join by `entryId` and node path from SPECS. `nodeLocators.rule`, convention alternatives and supporting/exclusion locators must travel with that join. No origin is assigned from operand name, enabled state, board verdict or a generic default. R-P1-1 resolves residual rule codes and admissible alternatives.
- **Domain ruling:** `sourceProfile`, `schoolProfile` require explicit registered identity/profile bindings, not inheritance of engine defaults. `polarity` and SPECS `statement.domain`/`sourceStrength` require R-P1-3's per-unit reconciliation to the V3 atomic domains and textual qualifier. Apply only the compound-domain mappings explicitly enumerated in §14; an unlisted value is an error. `KIN_COUNT` never becomes CHILDREN by heuristic.
- **Domain ruling:** `disputes`, `mutualExclusionGroup` and `precedence` cannot automatically become V3 `contradicts`/`qualifies` relations. `disputes[].against` and evidence indices, COVERAGE_MATRIX dispute IDs, SPECS `conflictDisputes` and DSP `affects` are inputs to R-P1-2, not a relation-inference algorithm. Preserve codes, scopes, aliases and null precedence exactly until reviewed.
- **Historical metadata:** `scope` is currently a unique source-clause code, not the V3 layer enum; retain it as the original scope while §14 identifies this cohort as STAR_PLACEMENT. `classification`, `publicationRestriction`, `claimRef`, `boardVerdict`, `sensitivity`, `qualifiers`, `unresolvedBehaviour`, `rollback`, `enabled` remain traceable historical/operational metadata. The old topic restriction flag is history under OD-INTERP-02, not a new withholding gate. `enabled` and verdicts are not release authority.
- **Runtime-excluded:** `confidence` is retained in the archive/manifest only; it is not copied as a rating, probability, source strength or synthesis weight.
- **Root/history:** preserve `profileId`, `version`, `status`, `authority`, `researchRef`, `schoolTablesRef`, `generatedFrom` (including specs hash and generator identity), `verdictProvenance` (including its confidence), and `retiredEntryIds`. Retired/rollback identities must never be silently resurrected during renaming.

Bare legacy `{op:'unresolved',operand:'formation'}` is insufficient to choose a V3 reason. Quorum/zone conventions need `CONVENTION_OPEN`; genuinely undefined formations/sets need `FORMATION_UNDEFINED`. The rule code and reviewed ruling decide, not a string substitution. Old evidence indices must still resolve after the manifest is built; reordering sources without rebinding them is a loss/corruption risk.

## Internal claims: all observed union fields accounted for

- **Direct candidates:** `claimId`, `sourceId`, `editionId`, `schoolId` and `relatedPalaces` identify candidate units/bindings/anchors. `section` remains a locator hint until a primary verified line/span binding is supplied. Existing `conditionIds`/`conditionTree` are retained as referenced structures; source-bound node metadata must be supplied before they satisfy V3.
- **Domain ruling:** `yearStem`, `formulaCatalogId`, `sourceProfile`, `formulaComparisonStatus`, `interpretationKind`, `claimType`, and the actual bound conditions decide whether the unit is a placement, interaction, formation or a differently split source clause. Do not infer scope from a name or treat formula MATCH as source fidelity/applicability approval.
- **Editorial/source history:** retain `approvedWording` verbatim with `interpretationDecisionRef`, `limitations` and `compatibilityNote`; candidate editorial refs must keep source strength, adverse clauses and caveats. No rewrite is performed here.
- **Status/history:** preserve `sourceReviewStatus`, `approvedForInterpretation`, `interpretationStatus`, `releasePermission`, `expertVerified`, and optional `bookVerified`. Internal eligibility and AI review flags do not become general approval, expert validation, source authentication or rights. `releasePermission` must be reconciled with the existing digest-bound release system; copying a label does not issue a grant.
- **Root/history:** preserve the claims document's `version` and `note`, each referenced binding/decision file, and its original digest/version. No field is deleted because it lacks a direct V3 status-axis counterpart.

## Main-star records: identity knowledge is not a placement conclusion

The union contains `recordId`, `starId`, `nameHan`, `nameVi`, `sourceSpellings`, `spellingNote`, `attributes`, `themes`, `editorial`, `limitationsVi`, `disputedReadings`, `excludedScopes`, `externalExcludedScopes`, `gaps`, `sourceCorrections`, `status`, `personalized`, `transformationNote`, `contentKind`, `entryScope`, `editorialVersion`, `sourceRevision`, `derivedFrom`, `contentDigest`, `publicContent` and `withdrawnDisputes`.

- **Direct candidates:** stable `recordId`/`starId`, existing source IDs/locators, editorial references and original spellings/names. Whole records map to the STAR_IDENTITY cohort only as §14 states; individual sentences whose evidence is palace-specific keep that attribution and may require splitting under R-P1-3.
- **No settled IU-field mapping:** `attributes` (including element, dipper, transformation and **governs**) and `publicContent.facts` are general identity facts. The contract distinguishes governs from occupies but does not add a normative `facts` field to its IU shape. Retain their complete value/dispute/evidence structure; request a reviewed identity-fact representation instead of stuffing governs into an occupancy anchor or silently discarding it.
- **Domain ruling:** `themes` carry polarity, source evidence/checks, traditional `strength` and research `confidence`. Preserve source qualifier text, but do not convert a theme's label/strength/confidence to numerical certainty or assume its domain. `disputedReadings`, `withdrawnDisputes`, exclusions, corrections and gaps need per-unit traceability/review before any split.
- **Historical metadata:** preserve all naming, spelling, transformation, content-kind/scope, predecessor/revision and status fields above, plus every editorial author/model/method, second review, change log, dispute note, text-visibility flag and wording hash. AI authorship stays labelled AI.
- **Runtime-excluded but retained:** research confidence/ratings and any audit `evidenceScore`; obsolete status vocabulary; editorial working notes not part of served content. Complete `publicContent.paragraphs`/facts and their original digest remain retained. The currently selected Tử Vi R2 content/review chain and earlier frozen versions are separate historical objects; neither replaces the other in the archive.

## Supporting-star records: preserve structured cautions and disagreements

The union contains `recordId`, `starId`, `nameHan`, `nameVi`, `sourceSpellings`, `aliases`, `identity`, `classification`, `sourceFamilies`, `attributes`, `notRecorded`, `themes`, `conditions`, `disputedReadings`, `excludedScopes`, `gaps`, `editorial`, `status`, `sourceRevision`, `editorialVersion`, `contentDigest` and `publicContent`.

- **Direct candidates:** stable record/star identity, aliases/spellings and registered source-family/evidence references. Preserve identity's attested/ambiguous status and note; an uncertain alias must not silently become a canonical chart ID.
- **Domain ruling:** classification values/groups/traditional groups, parse notes, dispute flags and evidence; attribute values; each theme's polarity, conditional marker, condition note, sensitive kind, traditional strength and evidence; `conditions` (kind, summary, polarity, evidence); disputed alternatives/affected fields; exclusions, not-recorded fields and gaps. None can be inferred from a UI theme label.
- **Historical metadata:** all classification confidence, notes and parse provenance; original source families; editorial overview/favourable/unfavourable/conditions/disputes/limitations sections, author/method/visibility/version/revision; all review/status axes and selected-revision/digest metadata. Preserve whole adverse paragraphs, qualifications, cautions and exact section order.
- **Runtime-excluded but retained:** theme/classification confidence and numeric research scoring, never prediction strength. `publicContent.sections` and structured facts remain complete archived content; they are not flattened into an unqualified identity summary.

## Formations: preserve both catalog and actual executable definitions

Catalog fields are `name`, `type`, `description`, `logic_conditions`, `interpretations`, `tags`, `verification_status`. Preserve every nested required/excluded star list, position/palace label, formula text, interpretation context/content and tag. Legacy prose is not a release grant or a clean source-bound unit.

`FORMULAS` union fields are `id`, `catalogIndex`, `combination`, `defaultProfile`, `displayIdentity`, `engineeringState`, `expertVerified`, `formulaVersion`, `grade`, `identityStatus`, `limitation`, `modifiers`, `namedPublicEligible`, `notASynonymOf`, `publicEligible`, `rulesV2Disposition`, `sourceRef`, `variants`. Variant fields are `profile`, `publicEligible`, `rule`, `sourceRef`, `unsupported`.

- **Direct candidates:** stable catalog/formula IDs, version and source-reference linkage, once a located primary passage supports identity.
- **Domain ruling:** formation names/identity, structural conditions, modifiers, grade conventions, default/alternate profiles, conflicts, unsupported operands and missing passages. `formulaComparison: CONFLICT` or unlocated identity stays a dispute/missing-evidence blocker; structural matcher success must not become APPLIES. No real formation is converted in this PR.
- **Historical metadata:** keep catalog ordering/index, all old prose/tags, display identity, `notASynonymOf`, rulesV2 disposition, engineering/status/limitation fields, every alternative rule and its provenance. Keep R-GRADE/project conventions explicitly attributed rather than calling them classical source rules.
- **Runtime-excluded but retained:** public/named eligibility booleans do not authorize interpretation release; `expertVerified` is not a human attestation; grade or research evidence measurements never become a score/weight. Existing matcher behavior and structural public DTOs remain unchanged.

## Proposed later tooling, dependencies and exit criteria

H-P1-3 should be a separate dry-run-first adapter that reads the existing formats and reviewed Claude packets, outputs candidate units plus a **field manifest**, and refuses writes when anything is unmapped. The manifest should record source file/record identity, original content digest **and its original digest method**, source-field path, target-field/archive path, evidence class, ruling refs and pending blockers. Keep original source files byte-for-byte under their existing retention rules. A target digest must be recomputed under its new versioned content contract; never reuse an old hash for changed structure or inherit an old release decision onto new content.

Per-record completeness is a **set comparison of all input field paths** against mapped, archived and explicitly blocked paths. It is not a percentage inferred from the five cohort counts. Preserve nested qualifiers, locator evidence indices, editorial caveats, rights/authentication states, rule-code alternatives, supersession/retirement and selected revisions. Fail if an original path disappears without an explicit archive/target disposition. This is tooling design only; no migration tool or candidate dataset is produced here.

Dependency gates:

1. **R-P1-1 Node Origins** and **R-P1-3 Per-Unit Domain Decisions** must be reviewed and merged before actual migration. Their absence is an explicit blocker, not an invitation to fill defaults.
2. **R-P1-2 Reviewed Unit Relations** must merge before generalized Rule E / H-P1-5. Do not infer relations from polarity, wording, current peer grouping or shared palace alone.
3. H-P1-4 applicability/convention-decisiveness follows reviewed migration and independently derived witnesses. The P1 validator only checks supplied per-chart result metadata.
4. Identity-fact representation, owner-authentication/rights and human-expert attestation adapters, chosen synthesis method D-4 and temporal semantics D-7 need their own reviewed contracts. Brightness activation D-1 and display D-6 remain separate; this PR changes neither.

Readiness result: **PASS for engineering inventory/design; BLOCKED for actual migration by the named domain dependencies.** All original records and fields remain available. No confidence, score, provenance or evidence is silently deleted, converted into strength, or published.
