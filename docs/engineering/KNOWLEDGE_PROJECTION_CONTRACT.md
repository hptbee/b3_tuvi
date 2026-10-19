# Knowledge projection contract

Default format `b3.research-projection/1`; opt-in V2 `b3.research-projection/2` adds only frozen Wave 3 formation evidence (§7); the opt-in V2 extension `b3.research-projection/2+supporting/1` adds frozen Wave 3 supporting-star, brightness and Tứ Hóa evidence (§8). Built by `backend/src/knowledge/projection/buildProjection.js`. Architecture and storage rationale: [KNOWLEDGE_RUNTIME_ARCHITECTURE.md](KNOWLEDGE_RUNTIME_ARCHITECTURE.md).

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


## 7. V2 Phase A — Wave 3 formation evidence

V1 remains the default, with the same input read set, payload semantics and artifact path. `buildResearchProjection({ version: 2 })` selects `PACKET_REGISTRY_V2`, which appends exactly one adapter: `wave3-formation-evidence@1` (`b3.wave3-formation-evidence/1`). Unsupported projection/adapter/declared input schema versions fail closed. V2 keeps the original records, cells, claims, counts and release policy unchanged and adds `formationEvidence` plus its input manifest. The common artifact reader/validator supports both formats; V1 cannot carry a disguised V2 evidence section.

### Explicit inputs and trust

Only these three paths are read by the adapter, relative to the repository:

- `docs/knowledge/research/knowledge-wave-3/formation/FORMATION_ADJUDICATION.json`
- `docs/knowledge/research/knowledge-wave-3/formation/OBSERVATION_TRIAGE.json`
- `docs/knowledge/research/knowledge-wave-3/formation/PREDICATE_SPECIFICATIONS.json`

The registry entry is fixed, rather than taken from packet data. Each file uses `createReader`, the trusted research root, `assertFrozen` and LF-normalised hashes. Input path, hash, packet identity, recorded baseline, status and locator conventions accompany the section. The existing working-tree/self-attested versus base-anchored trust distinction still applies; a recomputable digest is not authentication. Base anchoring rejects a planted working-tree manifest as authority for modified packet bytes.

There is no directory-wide Wave 2/3 ingestion. Wave 3.1, UI work and other source packets are not inputs. No new source registry, source profile or runtime rule is created.

### Descriptive projection

| Array | Retained fields and limitations |
| --- | --- |
| `formations` | Stable `combo_01`–`combo_63` identity, catalog name, title/runtime-predicate evidence classifications, source-support attribution and AI/dependency caveats, semantic clarity, separate profile comparisons, governing witness/locator/reference labels, W1 loci, semantic gaps, cross-domain dependencies, human-review requests, observation/proposal references and origin packet/entry |
| `observations` | Stable observation ID, formation, category, kind, priority, duplicate target, flags, evidence labels, original Wave 2 locator, exact research disposition and origin packet/entry |
| `proposals` | Proposal ID, primary formation ID, full original formation label, exact source-profile text, `PROPOSAL` status, `notRuntimeAuthorization: true`, explicit completeness or `null`, evidence labels, open questions, bounded note/profile/title/structural annotations and origin packet/entry |
| `overlaps` | Observation endpoints and exact research explanation; not merged or automatically deduplicated |

Three frozen proposal labels include parentheses after the primary ID. The adapter extracts only that explicit leading ID for the link and preserves the entire label as `formationLabel`; text such as “and combo_53 consequence clause” is not converted into another binding or formula.

Evidence labels (for example `WS3:304`, `T1 p.57`, an upstream `ref`) are **opaque documentary locators**, not paths the adapter follows or authenticated source passages. This adapter validates packet-origin references and the internal formation/observation/proposal graph; it does not claim to verify the original books, upstream textual pointers, historical authorship or source independence. Unresolved source disagreements and AI transcription caveats remain research metadata.

Predicate `conditions`, alternatives, operand structures, grades, reachability calculations and interpretive outcome wording are not imported. `bodyFieldsPresent` lists the source field names so omitted details remain discoverable; `executableConditions` is always `null`. Retained conflict annotations and dispositions are source-bound research commentary, not approved conclusions or executable grammar. Their exact source rows remain in the frozen packet.

### Validation and isolation

- Reject duplicate stable IDs and references, invalid formation identities, orphan/mismatched observation/proposal links, invalid duplicate/overlap endpoints, unknown evidence/triage classes, malformed or oversized metadata and mismatched source totals.
- Preserve sorting by stable ID and deterministic overlap order; recompute separate formation-section counts. Canonical record/cell metrics are not inflated by these supplementary rows.
- Revalidate the generated section's exact field allowlists, origin paths, input manifest, internal references, counts and proposal-only boundaries on artifact read/write. Forging executable/approval fields and recomputing the digest does not make an artifact valid.
- Section boundaries are fixed: `usage: research_only`, `publicApiExposure: none`, `runtimeEligible: false`, `sourceReview: not_executed`. These are engineering isolation constraints, not newly granted research approvals. No release-policy grant is added.
- `publicEligibleEntries` continues to return only its existing eligible record/claim categories; it never exposes formation evidence. No HTTP route consumes the projection. The existing fourteen internal claims and all public withholding remain unchanged.

### Commands

```sh
npm run knowledge:project --prefix backend -- --version 2 --trust-base <commit>
npm run knowledge:project:check --prefix backend -- --version 2 --trust-base <commit>
```

The V2 default output is the ignored `backend/data/knowledge/research-projection.v2.json`, separate from V1. Existing `--out`, `--repo-root`, deterministic checking, atomic writing and failure/drift preservation apply. No generated artifact is committed. A change of trust-base identifier changes the manifest/digest even when source content is identical.

Tests use the existing Node runner: focused synthetic adapter/security checks and live frozen-corpus/CLI integration. Fixture classes are recorded in [TEST_FIXTURES.md](TEST_FIXTURES.md). No frontend/browser testing is required for this backend-only slice. This phase does not begin Sprint 3, formally review sources, implement formulas or authorize interpretation.

## 8. V2 Phase B: supporting-evidence extension

`buildResearchProjection({ version: 2, withSupportingEvidence: true })` selects `PACKET_REGISTRY_V2_SUPPORTING`: the V2 registry plus exactly three adapters. The result has format `b3.research-projection/2+supporting/1`. It is everything a V2 build contains, byte for byte, plus `supportingEvidence`, `inputs.supportingEvidence` and three `packets.ingested` rows. The two Wave 2 cross-check files leave `recognizedNotIngested`.

The defaults don't change. `version: 1` and `version: 2` read the same files and produce the same bytes as before. `version: 3` is still `UNSUPPORTED_SCHEMA`, and so is the flag combined with `version: 1` or given a non-boolean value. A V1 or V2 artifact that carries any supporting field fails validation. Readers older than this extension reject its format identifier.

The CLI (`knowledgeProject.mjs`) has no flag for the extension, so only the API builds it (see [KNOWLEDGE_PROJECTION_V2_PHASE_B.md](KNOWLEDGE_PROJECTION_V2_PHASE_B.md)). `writeProjectionAtomic` refuses to write the extension format to any file named `research-projection.v<N>.json`, case-insensitively, which protects the V1 and V2 artifacts. The guard applies to the extension only: V1 and V2 writes behave exactly as before, including a V2 build written to a file named `…v1.json`.

### Inputs (fixed, frozen, LF-hashed)

| Packet type@version | Adapter | Primary input | Cross-check input |
| --- | --- | --- | --- |
| `wave3-supporting-star-evidence@1` | `b3.wave3-supporting-star-evidence/1` | `knowledge-wave-3/supporting/SUPPORTING_STAR_SEMANTICS.json` | `knowledge-wave-3/supporting/PROFILE_COMPATIBILITY.json` |
| `wave3-brightness-provenance@1` | `b3.wave3-brightness-provenance/1` | `knowledge-wave-3/supporting/BRIGHTNESS_PROVENANCE.json` | `knowledge-wave-2/BRIGHTNESS_SOURCE_MATRIX.json` |
| `wave3-tu-hoa-variants@1` | `b3.wave3-tu-hoa-variants/1` | `knowledge-wave-3/supporting/TU_HOA_VARIANT_MATRIX.json` | `knowledge-wave-2/TU_HOA_STEM_TABLE.json` |

Paths are relative to `docs/knowledge/research/`, and each entry is fixed in code. Every file goes through `createReader` and `assertFrozen`, which checks it against `scripts/research/frozen-research-manifest.json` or a base commit. A declared `schemaVersion`, `version` or `formatVersion` is `UNSUPPORTED_SCHEMA`.

`knowledge-wave-2/SUPPORTING_STAR_INVENTORY.json` stays recognized-not-ingested. The Wave 3 rows cite it only through `.md` locators, so it has no stable join key.

### Section shape

`supportingEvidence` has `{ stars, brightness, tuHoa }`. Each section carries:

- `adapterVersion`;
- `inputs[]`, each `{ path, sha256, role: primary | cross_check, metadata: { packet, status } }`;
- `limitations[]`, which holds the packet's own caveats about AI-only and family-dependent witnesses;
- `counts`;
- these boundary constants:

| Field | Value |
| --- | --- |
| `usage` | `research_only` |
| `publicApiExposure` | `none` |
| `runtimeEligible` | `false` |
| `formulaAuthorization` | `false` |
| `expertVerified` | `false` |
| `publicContent` | `false` |
| `sourceReview` | `not_executed` |
| `profileSelection` | `none` |

These constants are engineering isolation, not research approval. No release-policy grant is added.

Every source reference is projected as `{ witness, profile, locator, note }`. The recorded `excerpt`, a source quotation, is never copied.

**Quotation withholding.** Carried free-text fields can quote the sources too, so the build withholds those quotations. Every Han run of 4 or more characters in any recorded `excerpt` of the six inputs, plus the Wave 2 Tứ Hóa verse columns, contributes its 4-character windows. Any Han run in a carried free-text field that contains one of those windows is replaced by `[source quotation withheld]`.

The rewritten free-text fields are:

- limitations and legends;
- identity notes and alias text;
- placement `rule`, `runtimeMatch`, `witnessScope` and `note`;
- relation `relation`, `definition`, `sourceSupport` and `note`;
- `brightnessNote`, `schoolVariation` and `unresolved`;
- knob `witnessScope` and `consequence`;
- the brightness polarity rule, finding, method, comparison notes, row notes, omitted-row witnesses and open-question text;
- Tứ Hóa profile descriptions, flags, the Wave 2 agreement text, and layer text.

These **allow-listed** structured values are carried unchanged:

- `zh`, `vi` and `runtimeName`;
- knob IDs and `values`;
- brightness cells and branch sets;
- major-star names;
- Tứ Hóa `raw` and stars;
- stems and slots;
- locators and Wave 2 locators.

The live test checks the result directly: no Han run of 4+ characters from any frozen excerpt is a substring of the section. Withholding is done at build time. The validator holds no excerpts, so it cannot re-run it; a fresh build can.

The witness→profile pairs must match the packet's own labels:

| Witness | Profile |
| --- | --- |
| `W1` | `MING_W1_AI` |
| `WS1`, `WS2`, `WS3`, `W2` | `QING_QUANSHU` |
| `T1` | `T1_TANBIEN` |
| `IZM` | `IZTRO_MODERN` |
| `RT` | `RUNTIME` |
| `V1` | `V1_DEPENDENT` |

An unknown witness, or a mismatched pair, fails closed.

**`stars.supportingStars[]`** (sorted by stable `starId`)

| Field | Content and checks |
| --- | --- |
| `zh`, `vi`, `runtimeName`, `depth`, `kind`, `identityNote` | Verbatim |
| `pairWith` | Verbatim; must reference another record |
| `aliases[]` | `{ text, profile, sources }` |
| `placement[]` | `{ profile, rule, runtimeMatch, witnessScope, note, sources }`. A non-`ALL` profile must equal every source profile |
| `relations[]` | `{ relation, definition, basis, sourceBacked, sourceSupport, semanticClarity, witnessBasis, note, sources, executableConditions: null }`. `sourceBacked` must equal `basis !== DERIVED`; `witnessBasis` is recomputed from the sources |
| `brightnessNote`, `schoolVariation`, `unresolved`, `wave2Locators` | Kept |
| `interpretiveContent` | `unstructured_source_prose_not_projected`: counts and locators only for modifiers, adverse and exclusions; counts only for `majorInteractions` and `hostPalace` |

**Identity rule.** The hour-placed `tiankong_hour` and year-placed `tiankong_year` records stay separate, with their recorded labels. The adapter creates no runtime star ID, alias merge or 天空→地空 mapping, and an extra identity field is rejected.

`starId` must be one of the 31 IDs in `SUPPORTING_STAR_IDS`, the frozen roster; adding or renaming an identity needs a reviewed code change. `zh`, `vi` and `runtimeName` must each be distinct across records, so two records cannot share a label.

**`stars.profileKnobs[]`** (in packet order, unique `knob`)

| Field | Content and checks |
| --- | --- |
| `values` | Exactly `{ QUANSHU_PER_SCOPE, T1, IZTRO, RUNTIME }` |
| `status` | `SHARED`, `CONFLICT`, `PARTIAL`, `TEMPORAL_KEYING` or `NAME_ONLY`. A packet legend that declares any other status fails |
| `witnessScope`, `dependentAgent`, `sources` | Kept |
| `consequence` | Research commentary, not a conclusion |
| `legends` | Status, witness scope, mixing rules, runtime composition |

**`brightness`**

| Field | Content and checks |
| --- | --- |
| `polarityRule`, `provenanceLabel` | Kept |
| `majorTable` | Verdict, equal/total/differing cells and the T1 letter cells per major star. The equal + differing and per-star branch counts are checked |
| `supportingRows[]` | Each witness's original labels (`cells`, `polarityOverride`); the recorded runtime cells, conflict sets and verdict (`UNSOURCED_CONFLICTING`, `PARTIAL_T1`, `GENERIC_STATEMENT` or `UNSOURCED_PARTIAL`); `comparison[]`, which must reference the witnesses in order |
| `conflictSplitTotals` | Recomputed from the rows |
| `omittedRows[]` | Kept |
| `openQuestions[]` | Currently the 反背 question, with its `OPEN` disposition and findings. Its lists and table sets are named in `fieldsNotProjected` |

A witness whose `origin` is the Wave 2 matrix must exist there with identical cells and locator (`wave2Check: matches_wave2`); otherwise the build fails. `runtimeWave2Check` records whether the Wave 2 `RT` column agrees. It is recorded, not enforced.

**`tuHoa`**

| Field | Content and checks |
| --- | --- |
| `profiles[]` | The six fixed profiles in order, each with its source profile. No default is chosen |
| `stems[]` | 甲–癸 in order. Per profile: `raw` (original abbreviated value), four stars and the source. The cells, with `agreeAll` and `differFromRuntime` recomputed; flags; `wave2Comparison` (equal or differs for T1 stars, runtime stars and the Ming and Qing verse, plus the Wave 2 agreement text) |
| `differingCells`, `pairwiseDifferences`, `layers` | All 15 pairs, recomputed |
| `calculationVsMeaning` | Not projected |

A difference from Wave 2 is recorded rather than resolved. For example, Wave 3 spells 壬 T1 as Tả Phù, while Wave 2 keeps the printed Tả Phụ.

### Validation and failure codes

Ingest rejects the following with `INVALID_SUPPORTING_EVIDENCE`:

- unknown packet fields, at both row and source level;
- duplicate stable IDs, knobs, rows or witnesses;
- broken pair references;
- unknown classifications or statuses;
- profile mismatches;
- recorded comparisons that disagree with recomputation;
- missing or differing Wave 2 citations;
- invalid branches;
- oversized text.

The other codes:

| Code | Cause |
| --- | --- |
| `UNTRUSTED_FILE` | Modified bytes |
| `MISSING_FILE` | A missing input |
| `INVALID_JSON` | An input that is not valid JSON |
| `UNSAFE_PATH` | A changed registry entry |
| `UNSUPPORTED_SCHEMA` | A changed adapter version |
| `INVALID_REGISTRY` | A partial or misplaced registry |

`validateProjection` re-runs every section check on read and write. For the extension format only, it also checks:

- closed key sets for the root, `inputs` and `packets`, so a root `runtimeEligible` or `sourceVerified` is rejected;
- the input manifest against the section inputs;
- the three packet rows (type, version, entry and category);
- the format/section pairing.

Each of the following fails validation even after the digest is recomputed:

- a boundary constant other than the fixed value;
- an empty `limitations` list;
- a `starId` outside the allow-list, or a duplicate label;
- a witness/profile or Tứ Hóa profile mapping that differs from the fixed table;
- non-deterministic order;
- a count, comparison, `agreeAll`, `differFromRuntime`, differing-cell, pairwise or conflict-total value that differs from recomputation;
- a `wave2Check` that does not follow from `origin`;
- non-null `executableConditions`;
- a projected-prose representation;
- an unexpected field.

**Not detectable by the validator.** These are detected only by comparing with a fresh build:

- the build-time cross-check results `runtimeWave2Check` and `wave2Comparison` (it has no Wave 2 data);
- the wording of free-text fields, such as a profile description rewritten to "human verified";
- an input `sha256` changed consistently in both the section and the manifest.

`contentDigest` remains an unkeyed SHA-256. It detects accidental change, **not** authorship: anyone can recompute it.

`inputs.trust.mode: base_anchored` is a self-declared label inside the artifact, **not** proof of how the artifact was built. Only a fresh base-anchored build from repository inputs establishes it. `publicEligibleEntries` never returns supporting evidence, whatever the label says.

Tests:

- `backend/test/knowledgeProjectionV2Supporting.test.mjs`: synthetic fixtures. It covers 45 source mutations and 42 forged section artifacts, plus root, inputs, packets and category forgeries, and the documented undetectable forgeries (shown to differ from a fresh build).
- `backend/test/knowledgeProjectionV2Supporting.integration.test.mjs`: live frozen-packet fidelity (exact, or exact apart from withheld Han runs), the substring check for quotation leaks, V1/V2 isolation, the route/SQLite boundary and CLI isolation.

None of this verifies the books, authenticates locators or chooses a runtime profile.


## 9. Operational build, check and source-backed verification

The CLI has a small strict parser: unknown/positional arguments, duplicates (including repeated booleans), missing values, unsupported versions and incompatible flags fail before writing. Supported value options are `--version`, `--out`, `--repo-root`, `--trust-base`; switches are `--supporting`, `--check`, `--verify-existing`. Versions are literal `1` or `2`. `--supporting` requires explicit `--version 2`; `--check` and `--verify-existing` are mutually exclusive. No new CLI framework is used.

### Build and deterministic check

```sh
# V1 remains the default
npm run knowledge:project --prefix backend
npm run knowledge:project:check --prefix backend

# Existing V2 Formation behavior
npm run knowledge:project --prefix backend -- --version 2
npm run knowledge:project:check --prefix backend -- --version 2

# Explicit Phase B extension
npm run knowledge:project --prefix backend -- --version 2 --supporting
npm run knowledge:project:check --prefix backend -- --version 2 --supporting
```

Default ignored outputs remain separate:

| Selection | Format | File under `backend/data/knowledge/` |
| --- | --- | --- |
| default / `--version 1` | `b3.research-projection/1` | `research-projection.v1.json` |
| `--version 2` | `b3.research-projection/2` | `research-projection.v2.json` |
| `--version 2 --supporting` | `b3.research-projection/2+supporting/1` | `research-projection.v2-supporting.json` |

`--out <path>` is still supported. The supporting extension refuses conventional `research-projection.v<N>.json` names, case-insensitively, in CLI preflight and through the same guard in `writeProjectionAtomic`. Existing V1/V2 naming behavior remains compatible. Invalid arguments/output selections, failed builds or failed checks do not replace a previous valid artifact; atomic temp-file/fsync/rename behavior is retained.

`--check` rebuilds twice and compares complete canonical serialized content with an existing structurally valid artifact. An absent artifact is still permitted and reported as `absent`. Its previous default trust behavior remains: `--trust-base`, otherwise `RESEARCH_CI_BASE`, otherwise working-tree self-attestation. Therefore a successful ordinary check is not strict provenance verification.

### Strict existing-artifact verification

Choose a full commit SHA through an independently trusted review/release process. The examples deliberately do not derive it automatically from `HEAD` or from the artifact. Replace `<APPROVED_FULL_COMMIT_SHA>` with the operator-selected lowercase 40-character commit SHA:

```sh
# Build with the same explicit anchor that verification will use
npm run knowledge:project --prefix backend -- --version 2 --supporting --trust-base <APPROVED_FULL_COMMIT_SHA>

# Read-only verification; the artifact must already exist
npm run knowledge:project --prefix backend -- --version 2 --supporting --verify-existing --trust-base <APPROVED_FULL_COMMIT_SHA>

# Equivalent verification for the other formats
npm run knowledge:project --prefix backend -- --verify-existing --trust-base <APPROVED_FULL_COMMIT_SHA>
npm run knowledge:project --prefix backend -- --version 2 --verify-existing --trust-base <APPROVED_FULL_COMMIT_SHA>
```

`verifyExistingProjection` implements this operation and returns a separate receipt:

- Requires an explicit full SHA, not an environment-selected value, `HEAD`, a branch/tag, an abbreviation or a non-commit object. This syntax removes moving/ambiguous revision names; it does **not** certify approval of the commit.
- Requires an existing artifact that passes the existing structural validator and has the format selected by the caller's version/extension flags.
- Reads the selected commit from the specified repository, and requires current research CI configuration bytes (LF-normalised) to match that commit. The config controls input paths and pins, so it cannot silently redefine the selected trust boundary.
- Invokes the existing builder with the explicit base, independently of any serialized trust label. Frozen-file trust uses the existing research CI helpers. A planted working-tree freeze manifest cannot substitute new source hashes for that base.
- Validates two fresh builds and requires deterministic canonical content; compares the **whole** stored canonical serialization against the fresh result. Unsupported extra root/nested fields, altered evidence/provenance/profiles, forged release states and input-manifest differences cannot hide behind a recomputed checksum.
- Never writes/replaces the artifact. Failure is nonzero; success reports `status: source_consistent`, the selected format/base, the content checksum and `publicReleaseAuthorized: false`. This receipt is not injected into the artifact.

Exact comparison includes the original `inputs.trust.base` string. An artifact built with symbolic `HEAD` or another SHA will fail comparison even if its source content otherwise agrees; rebuild with the same explicit full SHA. There is no silent relabeling or migration.

### Threat model and limits

| Operation | Establishes | Does not establish |
| --- | --- | --- |
| Standalone structural validation | Schema/field/state/count/digest consistency | How an artifact was built or whether its wording/profile claims are true |
| Deterministic rebuild/check | Consistency with the current builder and source inputs | External trust in those sources or the environment-selected base |
| Strict source-backed verification | Complete content consistency with fresh builds using frozen-source trust/config relative to the explicit operator-selected commit | Cryptographic authenticity, commit approval, scholarly/expert verification, source independence or public-release permission |

The canonical index remains mutable navigation and is validated against the frozen records by the existing builder. Strict verification does not assert historical index equality with the selected base, nor that every working-tree file equals the base. A local Git commit may itself be attacker-created. The operator must independently trust the selected commit, executing code and input workspace; the tool does not create a trust authority or verify signatures. A forged artifact identical to a genuine fresh build is indistinguishable as to history—acceptance proves consistency only.

Redigested profile descriptions, build-time brightness cross-check labels and consistently modified input hashes can still pass standalone validation. The new verifier rejects them when they differ from the independently rebuilt source result. Merely changing a trust label is never accepted as evidence of origin. `publicEligibleEntries` remains compatible and exposes no supporting evidence; all research-only boundaries and existing withheld public permissions remain unchanged. No new route or meaning consumer is added.

### Operational hardening validation receipt

Baseline: `d6469efe7c72aacdb56e83fc6e05aeb42a0c4a9e` (PR #98 merged). Executed locally on Linux with Node 22:

- Nine focused projection test files passed, including V1/V2/Supporting regressions, existing CLI atomicity tests and both new operational/trust suites. The new CLI suite covers three build/check/verify modes and 22 invalid argument cases; trust tests include coherent redigested artifacts accepted structurally but rejected against fresh sources.
- `cd backend && npm run test:unit`, `npm run test:integration` and `npm run test:ci` passed. Coverage floors hold at 95.06% lines / 90.46% branches.
- Research CI regression suite (`node --test scripts/research/validate-research.test.mjs scripts/research/audit-integrity.test.mjs scripts/research/wave2-integrity.test.mjs`), current-state validator and frozen integrity check passed: 62 tests, 1,872 frozen files, 187 records, 182 comparisons, zero problems; zero frozen additions/changes.
- `npm run docs:links:test`, `npm run docs:links` and `git diff --check` passed.
- Archived baseline-code comparisons confirmed byte-identical canonical output for all three formats under both working-tree and explicit-base trust. Actual counts remain 187 records, 167 contextual cells, 14 claims, 63 formations and 31 supporting identities (where present); no new generic hardcoded count policy was added.
- All three live CLI formats were built to their distinct defaults, checked and strictly compared against the explicit baseline SHA. Generated artifacts remain ignored. This is a local consistency demonstration, not certification that the commit is externally trusted.
- One independent focused security review found no confirmed blockers. It executed the two new test suites and inspected trust/digest limits, CLI parsing, canonical comparison, atomic path safety, compatibility and release boundaries. Its requested documentation of the mutable index and trusted-code assumptions is included above.

Windows execution was not available. The known Windows/CRLF research fixture issue did not occur in these Linux runs; no hash or validator was changed to mask it. No frontend/browser checks were needed or run. No frozen research, release policy, meaning API, runtime table, profile, SQLite or public consumer changed. Hosted Actions status is unverified.
