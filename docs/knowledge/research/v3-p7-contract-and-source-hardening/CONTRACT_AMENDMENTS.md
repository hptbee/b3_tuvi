# G2 — P7-A1/A2/A3 proposed contract

Status PROPOSED_NOT_ADOPTED. Normative **within this research proposal only**: [temporal-proposal.schema.json](temporal-proposal.schema.json), cross-record checks in [validate.mjs](validate.mjs) and the constraints below. The canonical [V3 contract](../../../tuvi/INTERPRETATION_DOMAIN_CONTRACT.md) §§5–14 and production validators remain unchanged. A schema-valid example does not adopt a contract, select a school or create an executable interpretation.

## P7-A1 — clause identity versus synthesis

Propose a distinct future temporal clause-unit concept, with stable source-bound unit identity, immutable content digest and **per-context** applicability. Keep the existing `TEMPORAL` synthesis as a citation aggregate with `method: NONE`; a synthesis cannot invent a temporal meaning. Adoption must explicitly define the new clause representation and migration/validation path. No existing natal P2/P3 unit is relabelled.

The research envelope is deliberately `CLAUSE_UNIT_PROPOSAL` / `TEMPORAL_CLAUSE_PROPOSAL`, execution NONE. Only T01/T05 are admitted to this cohort. Fields include prior candidate ID/text reference, context ID, source/calculation profiles, period kind, binding span IDs, attributed statement, complete condition/exclusion trees, counterfactuals and independent publication state. Schema roots are a CONTEXT_PROPOSAL, CLAUSE_UNIT_PROPOSAL or RESULT_CONTRACT_EXAMPLE; mixing their fields is invalid. Applicability never resides in a clause unit.

T01 maps source MIXED_EMPHASIS to canonical valence MIXED plus claimKind EMPHASIS_ONLY. T05 maps NEUTRAL_MOVEMENT to NEUTRAL plus MOVEMENT_DOMAIN_ONLY. This normalizes vocabulary without changing claim scope. Source wording/gloss/full context remain pinned in #223; publication text has not undergone registered editorial review.

## P7-A2 — typed source-bound predicates

Propose explicitly typed operands rather than free-form dotted runtime paths. Every operand binds context ID, origin layer, calculation profile and source profile. Types in this cohort are NATAL_MENH_BRANCH, PERIOD_POINTER_BRANCH, ANNUAL_STAR_BRANCH, NATAL_SELECTED_BRANCH and NATAL_FUNCTION_ID. Branches are physical, zero-based Tý0…Hợi11. Function IDs are the twelve natal functions, never yearly relabelled functions.

Every tree node requires path, origin and nonempty verifiable evidence IDs. Retain all five canonical origins: SOURCE_STATED, SCHOOL_RULE, PROJECT_CONVENTION, EDITORIAL_SPLIT, RESEARCH_UNRESOLVED. This cohort defines all/same_branch/annual_star_at/function_mapping/none_stated/unresolved. It is not an incomplete replacement for the full existing V3 tree language: broader future operators must reuse the canonical semantics through a separately reviewed schema extension.

T01's ordered equality operands are the selected source-profile year pointer and natal Mệnh. T05 requires an **annual** source-defined Mã instance at the selected natal physical branch and a validated natal function mapping. A natal Mã or a Tiểu hạn pointer cannot substitute. Missing context/facts are preparation-unavailable; undefined source meanings remain explicit unresolved nodes. Unsupported source rosters/grades are never booleans inferred from categories.

Counterfactuals preserve §7.2. T05's function-mapping node remains PROJECT_CONVENTION. No source alternative is invented: record alternativeMissing and side-aware NEUTRALIZE. As a condition/all child it neutralizes to MATCH; decisiveness still requires future re-evaluation of admissible alternatives on actual contexts. There is no new claim that the mapping convention is decisive. Exclusion-side NEUTRALIZE, OR/NOT cases and masking keep their existing canonical rules when integrated.

## P7-A3 — context, profile and calculation provenance

A context binds natal chart ID/revision/convention digest; separate calculation/source profiles and evidence digest; period identity/kind; explicit nominal age or viewing lunar year/branch; boundaries; physical branch; natal selected branch/function; source-bound star instances; native calculation/evidence status, reasons and gaps. Opaque IDs must come from trusted committed-chart identity and convention metadata; production adapters must not expose or log plaintext birth inputs. Example hashes identify non-personal fixtures, not an approved production identity algorithm.

Nominal age is required by age-driven major/minor calculations, **not inherently by T01's year-pointer predicate**. A nullable unknown year/branch may be schema-valid while preparation returns NOT_EVALUABLE. A bare civil year cannot establish the lunar year near Tết. Calendar boundaries and natal leap provenance remain explicit; ambiguous year/natal facts close only affected capabilities.

Star-instance identity includes layer and context. `starId` alone is insufficient. `drivingStem` distinguishes BIRTH/VIEWING/DECADE, stem index and source table; a carrier identifies its natal physical source instance, source-specific star/branch/table and source profile. These fields provide typed capacity, **not** an annual/decadal transformation rule. A future transformation binding must additionally verify table/driver/carrier references and source authority; none is admitted in T01/T05. T05 Mã uses VIEWING_YEAR_BRANCH, with drivingStem/carrier null. Its calculation profile is explicitly PROPOSED-T1-ANNUAL and runtime NOT_IMPLEMENTED, never a fictional supported endpoint.

## Status precedence, Rule E and publication

The exact eight-row precedence contract is [status-contract.authored.json](status-contract.authored.json), cited to canonical §7.1. Missing required facts precede evaluation; condition NO_MATCH remains DOES_NOT_APPLY; exclusion MATCH beats an unresolved condition; unknown exclusions withhold; live declared peers precede convention-positive results. Unknown sex on a sex-gated leaf remains UNRESOLVED under DSP-58, not an unconditional missing-input failure. Unresolved leaves and masked unresolved leaves remain distinct.

Rule E uses declared `peerEffect` and overlapping function anchors, including different-star peers. Do not infer contradiction from valence or silently filter a declared cross-layer peer merely because context IDs differ. Any required temporal overlap mapping must be explicit in the future relation binding; if unknown, preserve/disclose that uncertainty. Inactive peers remain disclosed. No synthetic peer relationship is authored here.

Calculation/evidence status, applicability, source fidelity, traditional validation and publication permission are independent axes. The result schema admits all seven canonical applicability statuses, while committed examples intentionally remain NOT_EVALUABLE with contract/runtime/D7 blockers. A hypothetical APPLIES result still has publication WITHHELD. `NOT_REVIEWED`, NOT_PERFORMED and traditionalValidation NONE are deliberate: independent research review is not registered release review. No schema label, selected profile or successful test changes that.
