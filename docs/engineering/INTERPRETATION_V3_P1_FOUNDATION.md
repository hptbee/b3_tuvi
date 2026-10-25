# Interpretation V3 P1 — schema and validator foundation

Base: `ddd088d03ec8fc41db79381ec8ed670039d10f5b` (merged #199 and #200). Implements H-P1-1/2 of the [Codex handoff](INTERPRETATION_V3_CODEX_HANDOFF.md) against the merged [domain contract](../tuvi/INTERPRETATION_DOMAIN_CONTRACT.md). This is engineering structure, not a domain ruling, migration, evaluator, release grant or interpretation generator.

## Schemas and API

Draft-07 JSON Schemas, version **`b3.interpretation-v3/1`**:

- [InterpretationUnit](../../backend/src/knowledge/semantics/interpretationV3/schemas/interpretation-unit.v1.schema.json), `$id: urn:b3:interpretation-v3:interpretation-unit:1`: source-bound `STAR_IDENTITY`, `STAR_PLACEMENT`, `STAR_INTERACTION`, `FORMATION` only.
- [Synthesis](../../backend/src/knowledge/semantics/interpretationV3/schemas/synthesis.v1.schema.json), `$id: urn:b3:interpretation-v3:synthesis:1`: `PALACE_SYNTHESIS`, `CHART_SYNTHESIS`, `TEMPORAL`.
- [NatalFact](../../backend/src/knowledge/semantics/interpretationV3/schemas/natal-fact.v1.schema.json), `$id: urn:b3:interpretation-v3:natal-fact:1`: separate computed `NATAL_FACT` carrier with `chartRef` and `factStatus`. Its limited property vocabulary describes existing chart facts; no emitter or calculation is added.
- [Common definitions](../../backend/src/knowledge/semantics/interpretationV3/schemas/common.v1.schema.json), `$id: urn:b3:interpretation-v3:common:1`: shared locators, statuses, anchors, source references and recursive nodes.

Pure synchronous entry points in [validate.js](../../backend/src/knowledge/semantics/interpretationV3/validate.js):

```js
validateInterpretationUnit(unit, context = {})
validateSourceIntegrity(unit, materials)
validateSynthesis(synthesis, context = {})
validateNatalFact(fact, context = {})
// Every function returns { valid: boolean, errors: [{ path, code, message }] }.
```

Schemas are loaded and compiled once at module initialization. Validation does not mutate input, create files, read caller-selected paths, log input, access a model/network/database, cast a chart or evaluate applicability. Results and errors are frozen and sorted deterministically by JSON-pointer path, code and message. No coercion, defaults or additional-property removal is configured.

Ajv **8.20.0** is the sole new direct dependency (five installed packages including its dependencies), pinned in the backend manifest/lock. Existing validators are hand-written and do not execute published JSON Schemas; implementing another schema interpreter would duplicate a standard mechanism. Ajv executes the schemas in strict mode; custom code handles registry/cross-field/integrity invariants that portable schemas cannot express. Options follow [Ajv's reference](https://ajv.js.org/options.html). Existing descriptor-safe `snapshotData`, catalog identities, condition limits and structural-leaf validation are reused. There is no second resolver or Chart Engine. The new module is not imported by any public route.

## Explicit reviewed context, never inferred domain mappings

`context` contains only documented registry arrays. Unknown context keys, malformed/ambiguous identities and hostile object shapes fail closed. These are **trusted, caller-supplied reference records**, kept separate from the untrusted unit/synthesis. A caller-supplied registry is not independent proof of authenticity or approval. No registry is automatically created from the research corpus in P1.

- `sources`: `{sourceId, editionId, witnessFamily}`. Every bound source identity/family must match. Same-family restatements do not establish independence; corroborating witnesses must be independent of the primary family.
- `schools`: `{schoolId, schoolStatus}`; `schoolProfiles`: `{schoolId, profileId}`. Research-only school metadata does not activate a calculating profile. School-dependent nodes explicitly name their profile.
- `engines`: `{engineVersion, calendarConvention}`. A computed `chartRef` must name a registered engine/calendar, a `CALCULATING` school and its explicit Tứ Hóa/optional brightness profile. This validates identity, not the correctness of a calculation or approval of brightness for interpretation.
- `nodeOrigins`: `{ruleCode, origin, decisionRef?, alternativeRefs?}`. Every node's explicit origin must match its reviewed rule-code record. Non-source origins require a matching decision reference. Project conventions carry their exact recorded alternative references, including an explicitly empty list. P1 never assigns origins or alternatives to a real SPECS node; **R-P1-1** supplies those records.
- `unitIds`: known IDs for unit-to-unit references; `relations`: `{fromUnitId, type, targetUnitId, decisionRef}`. A relation must match the supplied reviewed list exactly. No valence/prose heuristic creates peers. **R-P1-2** supplies the real list.
- `decisions`: `{decisionRef, actorType: OWNER|RESEARCH_AI, chosenForm}`. A decided dispute must select a recorded alternative and match that explicit decision; OPEN disputes cannot assert a selection. Prose `chosenForm` remains prose, not an ID.
- For synthesis, `units` holds complete units, revalidated before citation; `applicability` holds `{unitId, result, chartRef}` for this chart. The validator does not compute these results. The synthesis and each supplied result must have identical chart context.
- `temporalContexts`: `{contextRef, kind, schoolId}` links a temporal synthesis to its explicit external period context. It supplies no ages, directions, calendar formulas or fortune meaning. Real temporal construction remains dependent on **D-7/H-P7-1**.
- Optional `materials`: `[{file, text}]` causes `validateInterpretationUnit` to perform source integrity checks as well. There is no silent successful skip when material is explicitly supplied but incomplete.

The [synthetic fixtures](../../backend/test/fixtures/interpretationV3Fixtures.mjs) demonstrate the API. Every `SYN.*` identifier is test data, never an actual source mapping, approval, expert attestation or release grant.

## Contract details and conservative boundaries

All eleven normative unit fields are mandatory. `condition` and `exclusion` can be null; placed/interaction/formation units require a condition. Identity units have one star and no palace or placement tree. Placement has exactly one host; interactions/formations have multiple stars and an explicit supported relation. Canonical star IDs are checked against the existing catalog; physical branch numbers never stand in for function-palace identities.

The contract's anchor sketch shows `branchId?`, but §3.1 explicitly says branch restrictions belong in a condition. This implementation follows the explicit rule: anchor `branchId` is rejected; the existing `branch{target, branchIds}` predicate carries the restriction. `governs` is never an occupancy anchor. Its existing identity-fact representation is retained in legacy storage pending the migration ruling; no prose is parsed.

Every recursive node embeds `origin`, `ruleCode` and its own nonempty `evidence[]`; paths such as `/condition/items/1` address that metadata directly. Rule codes preserve source-language text. Operators need evidence just like leaves. Existing logical/structural/chart predicates are described structurally; no predicate executes here. `solo_host`, `vo_chinh_dieu`, `meets_set`, `hoa_on`, `marker` and `period_palace` are not introduced. Unsupported concepts use an explicit unresolved-operand record with reason and blocker. `CONVENTION_OPEN` is included because §5.3's placeholder-mapping paragraph requires it, in addition to the preceding abbreviated reason-code list.

The statement preserves valence, atomic domains, textual source qualifiers, timing, `TRADITIONAL_SYMBOLIC` nature and editorial references. No numeric strength/confidence conversion is performed. Scoring keys, percentages/strength ratios and unknown shape extensions fail; source-strength wording remains textual. Semantic fidelity of that wording is an editorial/source-review responsibility.

Status has separate `sourceFidelity`, `editorialRelease`, `traditionalValidation`, `sourceAuthentication` and `rights`. `deterministicMatch` belongs only to per-chart applicability and is rejected inside a unit. RELEASED metadata needs AI fidelity pass, a matching provenance digest and a release reference; **this is a consistency check, not verification of the referenced grant**. Existing release governance remains the sole authority. Source authentication and rights stay `UNRESOLVED` in this foundation; a matching file hash never changes them. `traditionalValidation: NONE` is supported. The schema describes an expert-attestation object, but the validator returns `UNSUPPORTED_DOMAIN_MAPPING` until a separately reviewed human-record verification adapter exists. Neither an AI label nor a plausible human name is accepted as expert proof.

Syntheses cite valid units in every section. Section kind agrees with supplied applicability and valence; relevant favourable, adverse, contested and unresolved evidence cannot be silently omitted. General identity knowledge can appear as context, never as a palace conclusion. Cross-palace content requires an explicitly cited unit anchored to the named relation/function palace. There is no implicit opposite-palace inheritance, VCD borrowing, valence netting, score or overall-verdict field. `methodId: NONE` is the only currently accepted method; another method returns a D-4 dependency blocker. Gaps remain explicit data.

**Text limit:** structural validation can prove citations exist and agree with their states; it cannot prove arbitrary optional synthesis `text` faithfully restates each cited sentence or preserves every condition/caution. Contract §8.2 delegates sentence-level fidelity to editorial review. P1 generates no prose, builds no dossier and serves no synthesis. VCD borrowing and any other future meaning still require a separately source-defined unit/predicate; citations do not invent that rule.

Temporal non-context sections additionally require explicit `statement.timing: PERIOD_BOUND` on their cited units. Natal/UNSPECIFIED units may remain context only; a period anchor never promotes their meaning. PERIOD_BOUND is a structural prerequisite, not proof of temporal source fidelity or D-7 approval.

## Source integrity and resource bounds

Structural validation accepts a well-formed locator but does not claim the file was inspected. `validateSourceIntegrity` separately verifies every binding and node-evidence locator against supplied local text. File paths are safe relative knowledge paths, ranges are real/in order, and each span is at most 256 lines. Every referenced file must be present; absent files produce `SOURCE_MATERIAL_UNAVAILABLE`, never a verified result.

The existing project byte contracts, confirmed in `scripts/release/prepare-ai-review.mjs`, are:

- `LF_LINE_SHA256`: normalize CRLF to LF; hash the selected **single line plus one terminal LF**.
- `LF_SPAN_SHA256`: normalize CRLF to LF; hash inclusive selected lines joined by LF, **without adding a terminal LF**.

These differ even for the same one-line selection. No new hash method replaces historical hashes. Successful recomputation proves byte integrity only. It does not prove that a locator states the condition, that its source/edition is authentic, that witnesses are independent in history or that rights are cleared.

Input limits reuse the existing 64-node/eight-level/eight-child condition bounds. The data snapshot has 65,536 nodes, depth 32 and 1,024 keys per container; an additional two-MiB aggregate text/256-character key budget bounds processing/error construction. Ordinary validation strings are capped at 24,000 characters before narrower schema limits. The standalone source-integrity API accepts at most 32 file/text pairs, one MiB per string and four MiB of material text total; combined unit/context validation retains the smaller ordinary string limit. Use the separate integrity API for larger source files. Errors are capped at 256. Accessors, Proxies, cycles, classes, sparse arrays, symbols, unsafe keys and nonfinite numbers are rejected before schema evaluation.

## Stable error vocabulary

Paths are JSON pointers. Error messages are explanatory; callers should branch on these codes:

`INVALID_DATA`, `INVALID_REGISTRY`, `SCHEMA_VIOLATION`, `VALIDATION_ERROR_LIMIT`, `MISSING_PRIMARY_LOCATOR`, `INVALID_SOURCE_LOCATOR`, `INVALID_SOURCE_HASH`, `SOURCE_MATERIAL_UNAVAILABLE`, `INVALID_SOURCE_IDENTITY`, `INVALID_WITNESS_INDEPENDENCE`, `MISSING_NODE_ORIGIN`, `MISSING_NODE_EVIDENCE`, `UNKNOWN_PREDICATE`, `INVALID_CONDITION`, `TREE_LIMIT`, `INVALID_STAR_IDENTITY`, `INVALID_PALACE_ANCHOR`, `INVALID_SCHOOL_PROFILE`, `INVALID_RELATION_REFERENCE`, `INVALID_DISPUTE`, `INVALID_STATUS`, `INVALID_SYNTHESIS_REFERENCE`, `FORBIDDEN_NUMERIC_SCORING`, `UNSUPPORTED_DOMAIN_MAPPING`.

`UNSUPPORTED_DOMAIN_MAPPING` is a visible dependency, never an implicit approval or a guessed mapping.

## Verification and next work

[Contract tests](../../backend/test/interpretationV3Contract.test.mjs) use hand-authored synthetic data and literal single-line hash expectations. The deletion mutation sample rejects eleven missing unit fields plus three missing node-metadata fields: **14 selected mutations**, not complete mutation coverage. Existing runtime/release expectations are not replaced with permanent withholding assertions. Test runner and fixture-index registration are included.

The contract suite has **22 positive groups, 55 rejection groups and one selected-mutation group** (78 total); P0 adds seven tests. Together with the two registry guards and fifteen brightness regressions, the focused target contains **102 tests**, Windows Node 22.23.2. Final executed results are recorded in the PR. Reproduce from `backend`:

```sh
npm ci --ignore-scripts
node --test test/interpretationV3Contract.test.mjs test/interpretationV3PlacementAudit.test.mjs test/brightnessProfiles.test.mjs test/fixtureClasses.test.mjs test/runTestsPool.test.mjs
npm run test:ci
```

Root documentation checks are `npm run docs:links:test` and `npm run docs:links`. No browser E2E or frontend change is part of this schema/validator task.

Independent engineering review found and fixed four MEDIUM issues: V3-R001 (prose dispute choice treated as an ID), V3-R002 (packet provenance traversal), V3-R003 (same-family corroboration laundered through unrelated counter-evidence), V3-R004 (natal evidence promoted into temporal reading sections). Review also tightened explicit calculation profiles and natal-fact coordinates. Regression tests cover each. Actual final test/coverage and hosted CI results are recorded in the PR. This document does not certify an unexecuted check.

The old brightness regression pinned the entire engine file, so the requested H-P0-3 comment correction initially failed that guard. The test now pins the corrected whole file **and** verifies the original hash after replacing exactly the approved comment. The star-status hash and import-reachability checks remain intact; no executable-byte protection or coverage floor is weakened.

The full hardening guard also requires modules reusing internal semantic helpers to live in the internal `knowledge/semantics` namespace. The new V3 module and schemas are placed there; no served module imports them and no hardening allowlist is extended.

[P0 verification](quality/INTERPRETATION_V3_P0_VERIFICATION.md) keeps H-P0-1 **PARTIAL**: documented rule derivations match Reference 001, but full independent absolute/mirror source proof is absent. H-P0-2 and the H-P0-3 comment-only correction are complete within their documented evidence limits. Unsourced brightness display remains unchanged (D-6).

[Migration readiness](INTERPRETATION_V3_MIGRATION_READINESS.md) inventories all five legacy cohorts without writing a migrated record. H-P1-3 waits for **R-P1-1 and R-P1-3**; H-P1-4 follows reviewed migration; H-P1-5 additionally waits for **R-P1-2**. New P2 predicates/content, brightness activation, dossiers and temporal formulas remain separate reviewed work. No unfinished Claude branch is imported.

## Exact delivery files

- `backend/package.json`
- `backend/package-lock.json`
- `backend/scripts/runTests.mjs`
- `backend/src/engine/tuviRules.mjs` (one comment)
- `backend/src/knowledge/semantics/interpretationV3/validate.js`
- `backend/src/knowledge/semantics/interpretationV3/schemas/common.v1.schema.json`
- `backend/src/knowledge/semantics/interpretationV3/schemas/interpretation-unit.v1.schema.json`
- `backend/src/knowledge/semantics/interpretationV3/schemas/synthesis.v1.schema.json`
- `backend/src/knowledge/semantics/interpretationV3/schemas/natal-fact.v1.schema.json`
- `backend/test/brightnessProfiles.test.mjs`
- `backend/test/fixtures/interpretationV3Fixtures.mjs`
- `backend/test/interpretationV3Contract.test.mjs`
- `backend/test/interpretationV3PlacementAudit.test.mjs`
- `docs/engineering/TEST_FIXTURES.md`
- `docs/engineering/INTERPRETATION_V3_P1_FOUNDATION.md`
- `docs/engineering/INTERPRETATION_V3_MIGRATION_READINESS.md`
- `docs/engineering/quality/INTERPRETATION_V3_P0_VERIFICATION.md`
