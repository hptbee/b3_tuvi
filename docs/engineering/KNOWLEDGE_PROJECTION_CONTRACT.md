# Knowledge projection contract

Format `b3.research-projection/1`, built by `backend/src/knowledge/projection/buildProjection.js`. Architecture and storage rationale: [KNOWLEDGE_RUNTIME_ARCHITECTURE.md](KNOWLEDGE_RUNTIME_ARCHITECTURE.md).

**Ingestion success is not release approval.** Every projected record is research-only unless the release evaluator allows a use. With the current repository policy it allows none publicly.

## 1. Trusted inputs

Paths come from `scripts/research/research-ci.config.json`, the same config research CI uses.

| Input | Packet type and version | Trust rule |
| --- | --- | --- |
| `docs/knowledge/research/KNOWLEDGE_RECORD_INDEX.json` | `canonical-record-index` v1 (implicit: the index declares no `schemaVersion`; a declared one is rejected) | Must be the config's declared mutable navigation file. It is not frozen, so it is cross-checked against the frozen records it lists |
| each `recordFiles[]` entry | `knowledge-records.json`, `{ batchId, records[] }` (no `schemaVersion`; a declared one is rejected) | Repo-relative POSIX path under the research root, ending in `/knowledge-records.json`. Content must match a frozen hash (`historicalSnapshots` in batch `evidence.json` files, or the supplementary frozen manifest), raw or LF-normalised |
| `docs/knowledge/sources.json` | source and edition registry | Frozen hash |
| `docs/knowledge/interpretation-claims.json` | `interpretation-claims-registry` v3 | Frozen hash; must equal the research CI claims pin path |

Trust is computed by `trustFromWorkingTree` / `trustFromBase` and `bufferHashes` from `scripts/research/validate-research.mjs`. It is not reimplemented. `inputs.trust.mode` records which was used:

- `working_tree_self_attested` (default): detects accidental edits only. A planted `evidence.json` snapshot can vouch for an edited file, so such an artifact is never a basis for public use.
- `base_anchored` (`--trust-base <commit>` or `RESEARCH_CI_BASE`): hashes come from that commit, as in research CI.

The claims registry must also equal the research CI content pin (`claimPins.registry.sha256LF`). The config's `metricFloors` are enforced, and every non-empty `*/knowledge-records.json` under the research root must be listed in the index (both mirror research CI), so a mutable index cannot silently drop packets. No other file is read; the live test asserts the exact read set. Batch paths and record counts are never hardcoded.

### Fatal errors (no projection is produced)

| Code | Cause |
| --- | --- |
| `UNSAFE_PATH`, `PATH_OUTSIDE_ROOT` | Absolute, backslash, `..`, hidden or empty segment, outside the root, or a symlink escaping the root |
| `MISSING_FILE`, `INVALID_JSON` | Referenced file missing, or not valid JSON |
| `UNTRUSTED_FILE` | No frozen hash, or content changed |
| `UNTRUSTED_MANIFEST` | Unparseable `evidence.json`, wrong index or claims entry |
| `UNSUPPORTED_SCHEMA` | Index, record file or claims registry version not supported |
| `DUPLICATE_RECORD` | Same record ID in two files or twice in the index; duplicate claim |
| `INDEX_BELOW_FLOOR`, `UNINDEXED_RECORD_FILE` | Index metric below the research CI floor; a non-empty record file absent from the index |
| `INDEX_MISMATCH` | Index row missing or disagreeing with its record (file, subject, research status); a record not in the index; a cell ID not matching its records; `persistedRecords` or `contextualCells` not matching |
| `INVALID_INDEX`, `INVALID_RECORD_FILE`, `INVALID_CLAIMS`, `INVALID_SOURCES`, `INVALID_CONFIG`, `INVALID_REGISTRY` | Structural problems |

### Record-level rejection

The record is listed in `rejected[]` with reasons; other records are kept:

- `INVALID_RECORD_ID`, `UNSUPPORTED_SCHEMA:<v>`, `BROKEN_REFERENCE:recordFile|dossierRef|evidenceRef|<span path>`
- `UNKNOWN_STAR_ID`, `UNKNOWN_PALACE_ID`, `INVALID_SUBJECT`, `EMPTY_SUBJECT`
- `UNKNOWN_SOURCE`, `UNKNOWN_SOURCE_IDENTITY` (a null `sourceId` without `provisionalWitnessId`), `UNKNOWN_EDITION`, `EDITION_SOURCE_MISMATCH`, `NO_SOURCE_REFERENCES`
- `MISSING_STATUS:<f>`, `MISSING_VERIFICATION:<f>`, `MISSING_CLAIM_TYPE`, `MISSING_RESEARCH_STORAGE`
- `METADATA_TEXT_TOO_LONG`: any carried free-text metadata (`schoolScope`, `recordScope`, `terms`, source `section`/`sourceLayer`, dependencies, contradictions, refs) over 400 characters

These record rules are intentionally **stricter than research CI** (`checkRecords`): edition must belong to its source, and status/verification fields are required for every batch rather than from batch 5. The live test requires zero rejections, so a research addition that passes research CI but not these rules fails backend CI with an explicit reason.

## 2. Projected record (Layer B + C)

Every field comes from an existing record field. A field the record lacks stays `null` or is empty; nothing is inferred.

| Field | From | Notes |
| --- | --- | --- |
| `recordId`, `recordFile`, `batchId` | record, file | stable IDs |
| `subject.starId`, `subject.palaceId`, `subject.terms` | `subject` | IDs must exist in `starCatalog` / `palaceCatalog` (Thân is not a function palace) |
| `recordScope` | `recordScope` | e.g. `source_specific_method` |
| `schoolProfile.schoolId`, `.scopeStatement` | `schoolId`, `schoolScope` | kept per record; never merged |
| `sources[]` | `sourceReferences[]` | `sourceId`, `editionId`, `provisionalWitnessId`, `identity` (`registered` / `provisional_witness`), `section`, `page`, `language`, `sourceLayer`, `locatorKind` (`repository_span` / `web_locator` / `other` / `none`), `locator` (location keys copied as-is) |
| `sourceFamilyDependencies` | same | strings |
| `knowledge.type` | `claimType` | |
| `knowledge.{conditions,modifiers,exceptions,exclusions,uncertainties}` | same lists | `{ representation: "unstructured_source_prose", count }` only |
| `knowledge.structuredConditions` | — | always `null`: no research-defined condition grammar exists, and prose is not parsed |
| `relations.contradicts`, `.comparisonIds`, `.extendsRecordIds` | same | conflicts are retained, not resolved |
| `verification.research`, `.collection`, `.contextMapping`, `.comparison` | `status.*` | |
| `verification.layers` | `verificationStatus` | 4 provenance layers |
| `verification.releaseInput` | `researchStorage`, `status.sourceReview`, `status.runtimeApproval`, `status.publicRelease`, `verificationStatus.interpretationStatus` | the only inputs to the release evaluator |
| `release` | evaluator output | see §3 |
| `refs.dossierRef`, `.evidenceRef` | same | existence checked |

Interpretive prose (`meaningVi`, `predicate`, `conditions` text, `positiveBranches`, `adverseBranches`, `originalTerms`, quotations) is never copied.

Also deliberately **not projected** in format 1: `relationships` (co-hosted star references), `governingContext` (governing line span and dependencies), `rights`, `starIdentity` and `conditionCoverage`. They stay in the frozen records; a later format version can add them with existence checks for their spans.

The top level contains:

- `inputs` (paths and LF-normalised SHA-256 of every input)
- `packets.ingested` and `packets.recognizedNotIngested`
- `counts`
- `records` (sorted by `recordId`) and `rejected`
- `cells` (sorted by `cellId`), each listing its records, research states, school IDs, source IDs and `conflictKinds` (`research_status_conflicting`, `multiple_research_states`, `declared_contradiction`)
- `claims` (sorted by `claimId`): release state and identity only, never `approvedWording`
- `contentDigest`: SHA-256 of the canonical (key-sorted) JSON without the digest. There are no timestamps.

## 3. Release eligibility (Layer C)

Intended uses: `research_staging`, `internal_interpretation`, `public_interpretation`, `structural_match`.

**Records** (`evaluateRecordRelease`). The repository vocabulary is `RECORD_STATUS_POLICY`:

| Field | Known values |
| --- | --- |
| `researchStorage` | `accepted_for_bounded_research_with_uncertainty` |
| `sourceReview` | `not_executed` |
| `runtimeApproval` | `not_requested` |
| `publicRelease` | `withheld_closed` |
| `interpretationStatus` | `unreviewed`, `sourced`, `absolute_claim_needs_review` |

There are **no granting values** (`RECORD_GRANTS` is empty). The rules:

- `research_staging` requires a known `researchStorage`.
- `internal_interpretation` requires a granted `sourceReview` and `runtimeApproval`, plus `interpretationStatus = sourced`.
- `public_interpretation` additionally requires a granted `publicRelease`.
- A public grant while any internal gate fails is reported as `CONTRADICTORY_ELIGIBILITY` and denied.
- Any unknown value is reported as `UNKNOWN_STATUS:<field>=<value>` and denies everything except staging.
- `structural_match` is not applicable to records.

**Claims** (`evaluateClaimRelease`) mirror the static gates of `claimEligibility` in `eligibility.js`:

- `releasePermissionOf`: only `owner_released` releases.
- not a synthetic fixture, a source present, `formulaComparisonStatus = MATCH`, `approvedForInterpretation`, `interpretationStatus = sourced` and `sourceReviewStatus = AI_CROSS_REVIEWED`.
- The existing `verifyInterpretationBinding`.
- An unknown `releasePermission` denies internal and public use.
- `runtimeConditionsRequired: true`: per-chart conditions are still evaluated only by the runtime pipeline.

None of these grant release: record existence, `AI_ACCEPTED`, a located passage, an exact quote, profile alignment, AI cross-review, structural match permission, a successful parse, or passing tests.

## 4. Artifact rules (Layer D)

- `validateProjection`:
  - checks the format, `usage: research_only`, `publicApiExposure: none`, the digest, unique and ordered records, and the counts;
  - re-evaluates every record and claim release from its stored inputs, recomputes all counts, rejects duplicate claim IDs, and rejects a claim whose stored binding is `ok` while it is not `withheld` (the binding verifiers only bind withheld claims, so a build cannot produce that state).
  - `contentDigest` is an unkeyed SHA-256: it detects corruption and accidental edits, **not** authenticity. Anyone can recompute it.
- `writeProjectionAtomic` validates first, writes a same-directory temp file (`wx`, fsync), then renames. On failure it removes the temp file, and the previous artifact is untouched.
- `readProjectionArtifact` throws on an invalid artifact; it never returns a partial one.
- `publicEligibleEntries(projection)` is the only sanctioned filter for any future public consumer. It returns nothing unless the projection validates **and** its trust is `base_anchored`, and then requires both the stored flag and a fresh policy evaluation. A Sprint 3 consumer should build the projection itself from base-anchored inputs rather than load an artifact from disk. For the current corpus it returns nothing.

## 5. Commands

| Command | Effect |
| --- | --- |
| `npm run knowledge:project --prefix backend` | Build, validate and write `backend/data/knowledge/research-projection.v1.json` |
| `npm run knowledge:project:check --prefix backend` | Build twice and require identical bytes; if an artifact exists, validate it and require the same digest (exit 1 on drift or corruption) |
| `--out <file>`, `--repo-root <dir>` | Alternate output or input root (used by tests) |
| `--trust-base <commit>` | Base-anchored trust from that commit (default `RESEARCH_CI_BASE`, else working-tree self-attested) |

## 6. Extending

- **New canonical batches:** no code change (see the architecture doc, §7).
- **New packet type:** add `{ packetType, version, category, entry, ingest }` to `PACKET_REGISTRY`. The adapter must use `createReader` (path-safe), call `assertFrozen` for every frozen input, and fail closed on unknown versions. Add fixture tests for acceptance, rejection and leakage.
- **Bump `b3.research-projection/1`** when a field's meaning changes. Adding a field with existing semantics does not require a bump.
