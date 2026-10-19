# Citation remediation infrastructure and controlled migration design

This is an engineering plan and executable read-only diagnostic, not approval to replace evidence or redistribute source text. Baseline `426a6807d437c83a10627d968e2e9b2df018c525` includes PR #101. No quotation replacement is implemented. Existing claims, frozen packets, source registry, formulas and release permissions remain unchanged.

## Operator commands

Run from the repository root with Node 22; no additional packages, services or source downloads are needed.

```sh
node scripts/research/citation-remediation/plan.mjs --dry-run
node scripts/research/citation-remediation/plan.mjs --dry-run --source T1
node scripts/research/citation-remediation/plan.mjs --dry-run --packet knowledge-wave-3/supporting
node scripts/research/citation-remediation/plan.mjs --dry-run --file docs/knowledge/research/knowledge-wave-3/supporting/SUPPORTING_STAR_SEMANTICS.json
node scripts/research/citation-remediation/plan.mjs --dry-run --strategy locator_hash --out proposal.json
```

Default execution writes nothing and prints summary metadata only. `--dry-run` is optional because there is no write/migration mode. `--out` accepts a plain JSON filename and creates only `.b3/generated/citation-remediation/<filename>`, already ignored by the project. It refuses existing files and directory symlinks. Choose a new filename for a later report. Input validation completes before output creation. `--repo-root` selects a repository for isolated tests; `--inventory` selects a repository-relative V3-format inventory under `docs/knowledge/research`. Neither changes the diagnostic trust level.

Source filters accept `T1`, `V1`, `H1`; packet and file filters use exact inventory values. The whole inventory is checked before filtering. Unsupported strategies, unknown/duplicate options, missing values, malformed JSON, unsafe paths, stale references and inconsistent input cause a nonzero exit. Empty filter results are valid and report zero selected rows. Remaining migration blockers are valid diagnostic output, not a command failure or authorization.

Strategies are `locator_hash`, `bounded_excerpt`, `canonical_reference`, `human_review`. The default suggests a canonical-reference proposal for normalized-core duplicates, a bounded-excerpt proposal for other comparison rows, and locator/hash for other rows. Suggestions do not select replacement text, an excerpt length, a canonical authority or a human decision. An explicit strategy never removes blockers. No protected files, manifests or production artifacts are written.

## Plan contract and trust boundary

The generated `b3.citation-remediation-plan/1` is a disposable diagnostic, not a new research registry. It contains no quotation bodies. Each row includes:

- V3 stable ID and precise occurrence path, line and NFC UTF-16 range; quotation and LF file SHA-256.
- Source ID and the inventory's pinned scratch text-layer hash. Source revision is explicitly unknown rather than inferred from a scratch path.
- Existing classification and source-locator lead, proposed strategy, complete core-duplicate and exact-NFC-duplicate ID lists.
- Verified earlier hash-row dependents, literal engineering-reference diagnostics and dynamic file-hash bindings.
- Reconstruction limits, frozen scope/manifest/override declarations, owner and human-review requirements, validator/projection impacts and readiness blockers.

V3 stores only eight example duplicate IDs per occurrence. The planner validates those examples and counts, then recomputes complete groups. A normalized-core match can differ in punctuation or capitalization; it is separate from an exact NFC hash match. `canonicalEvidenceReference` remains null. Neither makes sources independent.

All rows have `sourceVerified: false`, `transformationAuthorized: false`, `publicReleaseAuthorized: false`, and `independentlyReconstructed: false`. The planner does not load external source bodies or use an ambient scratch directory. A contiguous **core** match is not proof of an exact original passage or character offsets. Source locators are inventory leads, not newly verified citations. Missing offsets, multiple matches, noncontiguous runs and unavailable sources remain visible. Rights require an owner decision even for a bounded excerpt; length alone gives no permission.

Readiness vocabulary: `READY_FOR_PROPOSAL`, `AMBIGUOUS_LOCATOR`, `MISSING_SOURCE_OFFSETS`, `COPYRIGHT_DECISION_REQUIRED`, `SCHEMA_CHANGE_REQUIRED`, `PROJECTION_TRUST_BLOCKED`, `HUMAN_REVIEW_REQUIRED`. The current V3 input contract lacks source offsets, so this implementation never emits `READY_FOR_PROPOSAL`. It preserves all applicable blockers and selects a primary readiness (projection trust first, then ambiguity, then missing offsets). These are migration diagnostics, not source-review/release states.

Inputs are **working-tree diagnostics only**. Matching hashes detect inconsistency against the inventory; they do not authenticate an attacker-controlled inventory or manifest. A serialized override declaration is reported but never approved or applied. Paths are constrained to repository roots, external symlink targets are rejected, and generated output refuses symlinked directories. Executing code and the workspace must be trusted; these preflights do not secure a hostile concurrently modified filesystem. The literal dependency scan is incomplete static analysis, explicitly marked as such. It scans backend tests, research scripts and historical research validators without executing them. Direct file/hash matches and the formation integration's dynamic bindings are recorded; indirect consumers still require human review.

## Measured migration readiness

The full baseline dry-run revalidated every occurrence hash and range, its containing LF file hash, source identity, stable ID, duplicate examples, classifications and all 127 earlier hash-row dependencies.

| Measure | Result |
| --- | ---: |
| Occurrences / files / packets (V3 inventory) | 1,982 / 254 / 53 |
| T1 / V1 / H1 occurrences | 988 / 849 / 145 |
| Earlier dependent rows, distinct | 127 (72 v1, 55 v2) |
| Affected declared projection inputs / occurrences | 27 / 211 |
| Multiple source-core positions | 256 |
| Noncontiguous source-core runs / no locator | 441 / 2 |
| Missing exact source character offsets | 1,982 |
| JSON occurrences requiring typed-reference compatibility review | 996 |
| Occurrences with formation integration hash binding | 70 |
| Suggested canonical-reference / bounded-excerpt / locator-hash proposals | 1,347 / 104 / 531 |
| Ready for proposal | 0 |

Primary readiness counts are 211 `PROJECTION_TRUST_BLOCKED`, 232 `AMBIGUOUS_LOCATOR`, 1,539 `MISSING_SOURCE_OFFSETS`. The 256 ambiguous rows include 24 projection-blocked rows; blocker dimensions overlap. Every row also requires rights and human review. Strategy counts describe suggested investigations, not accepted transformations or legal conclusions.

The 27 projection inputs comprise 20 indexed `knowledge-records.json` files (batches 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 14, 15, 19, 22, 23, 24, 25, 26, 27, 31), six supporting/cross-check JSON files and Wave 3 `FORMATION_ADJUDICATION.json`. The generated plan supplies each exact file and occurrence. The six are Wave 3 `SUPPORTING_STAR_SEMANTICS`, `PROFILE_COMPATIBILITY`, `BRIGHTNESS_PROVENANCE`, `TU_HOA_VARIANT_MATRIX`, plus Wave 2 `BRIGHTNESS_SOURCE_MATRIX` and `TU_HOA_STEM_TABLE`.

## Dependency impact matrix

Locations identify current symbols/contracts rather than authorizing edits. Classifications can overlap because compatibility and owner decisions are separate.

| Dependency | Exact location / constraint | Classification | Required future action |
| --- | --- | --- | --- |
| Frozen history and overrides | `scripts/research/validate-research.mjs`: `resolvePolicy`, `checkOverrides`, `applyOverrides`, `checkHistoricalExtensions`; `research-ci.config.json`: `frozenScope`, `frozenOverrides`, `policyChanges`; `frozen-research-manifest.json` and base `historicalSnapshots` | REQUIRES_POLICY_DECISION | Current declarations are reviewable text, not authenticated approval. Obtain separate authorization; preserve original pins. Non-Markdown evidence currently requires an addendum. |
| Policy on evidence edits | [Research CI instructions](../../scripts/research/README.md), “Non-Markdown evidence must use an addendum” | REQUIRES_POLICY_DECISION | A bulk JSON replacement needs an explicit policy decision, not a generic override label. |
| Projection source trust | `backend/src/knowledge/projection/researchInputs.js`: `loadFrozenTrust`, `assertFrozen`; `buildProjection.js`: `loadConfig`, `loadSources` | BLOCKED | Projection uses base snapshots/manifest, not CI's applied overrides. Do not import working-tree overrides. Design reviewed anchored replacement acceptance separately. |
| Source-backed verifier | `backend/src/knowledge/projection/verifyProjection.js`: `verifyExistingProjection`, explicit base and exact config equality | REQUIRES_VERSIONING | Replacement inputs/config need an independently selected approved successor base plus fresh artifacts. Rewriting digest/trust fields cannot make old artifacts current. |
| Projection adapters and quote filtering | `adapters.js`: canonical-record ingestion; `wave3Formation.js`: `ingestWave3Formation`; `wave3Supporting.js`: `quoteWindows`, `quoteRedactor`, `sourceKeys`, supporting cross-checks | REQUIRES_VERSIONING | Source excerpts affect input hashes, cross-check equality and quote-window filtering even when not copied to output. Review source contract and redaction behavior, not only serialization shape. |
| Artifact compatibility | `projectionArtifact.js`: `digestOf`, `serializeProjection`, `validateProjection`; existing V1/V2/Supporting formats | REQUIRES_VERSIONING | Existing files must remain byte-identical for identical inputs. Changed source bytes produce new artifacts/digests. Typed evidence changes require explicit adapter/schema version decisions. |
| Nonempty evidence | `scripts/research/wave2-integrity.mjs`: `validateWave2Data`, `governingPassages[].excerpt`; `audit-integrity.mjs`: `validateAuditData`, `currentEvidence`, `passages[].incipit` | REQUIRES_VERSIONING | Null fails; a nonempty placeholder may pass structural checks but is not historical evidence. Add typed references with explicit validation rather than silently feeding placeholder text. |
| Dynamic backend file-hash binding | `backend/test/formationIntegration.test.mjs`: digest of each `bindings` file; `docs/knowledge/formation-engineering-integration.json`: `bindings.supplement.sha256` | REQUIRES_POLICY_DECISION | 70 inventoried occurrences sit in the bound supplement. Replacement requires reviewed successor binding; do not alter current fixture pins. |
| Earlier exact quotation hashes | `source-reproducibility-v1/counts.mjs`: `quoteSha256` vs matrix `exactQuote`; `source-reproducibility-v2/supporting-scratch/counts.mjs`: excerpt hashes and scratch re-find; v2 `build-matrix.mjs` | REQUIRES_VERSIONING | Preserve all 127 old row identities and hashes. Version future recounts; null must not silently skip reconstruction. Historical validators remain checkpoint-bound. |
| Inventory and locator fidelity | V3 `quotation-rights/counts.mjs`: `jsonStrings`, `verify`, duplicate grouping; V3 `repin-850734/REPIN_MAP.json` and source revision receipts | REQUIRES_SOURCE_REVIEW | Preserve exact occurrence ranges and distinguish inventory core matches from exact source offsets. Quanshu re-pin evidence does not repair T1/V1/H1 offsets. |
| Rights/source identity | `docs/knowledge/sources.json`; V3 quotation rights options; source-layer pins and edition uncertainty | REQUIRES_POLICY_DECISION; REQUIRES_SOURCE_REVIEW | Decide licensed use, scope, attribution and exact edition. A hash, AI agreement or text match grants none of these. |
| Release and public consumers | `backend/src/knowledge/projection/releasePolicy.js`; existing claims and source bindings | REQUIRES_POLICY_DECISION | Keep public release withheld; citation changes never transfer approval to new wording or formats. |
| Git and published copies | Git blobs, merged PRs, clones and caches | REQUIRES_POLICY_DECISION | Editing the current tree does not erase history. Any takedown/history rewrite is separately authorized operational work, outside this PR. |
| Planner/report generation | `scripts/research/citation-remediation/` and ignored `.b3/generated/citation-remediation/` | SAFE_TO_ADAPT | Extend diagnostic tests/outputs without changing frozen evidence or claiming authorization. |
| Large inventory Git reads | `scripts/research/validate-research.mjs`: `makeGit.show`; historical CLI regression fixture in `validate-research.test.mjs` | SAFE_TO_ADAPT | V3's 2,491,502-byte inventory exceeds the default 1 MiB buffer. Raise only the bounded blob-read capacity, retain complete-byte comparisons and fail-closed errors. |

## Proposed compatibility model — not implemented migration behavior

1. **Preserve history first.** Keep original evidence and hash pins immutable. An append-only, separately reviewed engineering/research addendum should map each QR ID and occurrence range to the old file hash, old NFC quotation hash, intended strategy, source identity/revision, exact offsets and proposed replacement hash. Canonical references must target stable evidence identities, not “first duplicate.” A shortened excerpt needs its own range/hash, and a wording comparison must retain the specifically compared distinction lawfully. The planner creates no such replacement evidence.
2. **Authorization is external to the map.** Record the owner's exact approved scope and rights decision, review reference, policy decision and expected successor hashes. An `authorizedBy` string or matching SHA alone is insufficient. Current policy favors addenda for non-Markdown evidence. If actual in-place redaction is necessary, approve that exception separately, with a rollback and retained historical mapping. No production override acceptance is added here.
3. **Anchored trust for a future successor.** The trusted base must independently anchor the exact approved transition declaration, old hash and permitted replacement hash/path. A newly self-attested declaration in the same unreviewed working tree cannot authorize its own replacement. CI and projection would need a common reviewed acceptance contract; until that exists, `assertFrozen` must continue rejecting replacements. Strict verification must retain explicit caller-selected bases, config pinning, full deterministic comparison and failure on undeclared transitions. Merging a declaration is not scholarly verification or public approval.
4. **Version evidence representations explicitly.** A future typed reference could carry `kind`, stable evidence ID, source identity/revision, locator/range and old quotation hash, while optional lawful excerpt data has a distinct type. Legacy validators must reject that object or explicit withholding state until a version-aware validator handles it. Do not use `[withheld: ...]` as an indistinguishable nonempty quotation. Research states and historical decisions remain attached to their original evidence, with abstention when reconstruction is unavailable.
5. **Version projections only when their contract changes.** Current formats and bytes remain unchanged. A mere approved source-byte change can rebuild an existing-format artifact if all existing schemas and semantics still hold, with a new digest and exact input manifest. Introducing typed evidence or changing quote filtering/provenance semantics needs an explicit adapter/format version transition and parity tests. Do not relabel old artifacts or copy new approval onto old formats.
6. **Reconstruct only from accessible lawful evidence.** Preserve LF whole-file hashes separately from NFC quotation hashes and UTF-16 occurrence offsets. A source copy must match the pinned layer/revision; independently inspect exact offsets, ambiguity and contextual exceptions. Unavailable source text, missing offsets or a comparison reduced to a hash requires abstention/human review. No expert verification is invented.
7. **Stage and verify later.** After separate authorization: bounded pilot, complete dependency closure, historical snapshot replay at its own commit, version-aware validators, negative trust tests, all projection formats and strict verification, followed by an independently reviewed migration PR. Confirm artifact consumers and rollback before any broader operation. This PR does not begin the pilot or bulk migration.

## Validation and independent review

The synthetic fixture contains invented English markers only; source hashes/IDs are metadata, not copied source bodies. Tests cover deterministic output, tracked-file immutability, missing/stale files/pointers/ranges/hashes, duplicates, invalid sources, ambiguity, absent offsets/source copies, hash-pinned dependencies, projection/frozen inputs, forged local override/trust labels, strict unknown fields, traversal, invalid options and exclusive output/symlink protection.

```sh
node --test scripts/research/citation-remediation/planner.test.mjs scripts/research/citation-remediation/plan.integration.test.mjs
node --test backend/test/knowledgeProjection.test.mjs backend/test/knowledgeProjectionLive.test.mjs backend/test/knowledgeProjectionV2.test.mjs backend/test/knowledgeProjectionV2.integration.test.mjs backend/test/knowledgeProjectionV2Supporting.test.mjs backend/test/knowledgeProjectionV2Supporting.integration.test.mjs backend/test/knowledgeProjectCli.integration.test.mjs backend/test/knowledgeProjectionTrust.test.mjs backend/test/knowledgeProjectOperations.integration.test.mjs
node --test scripts/research/validate-research.test.mjs scripts/research/audit-integrity.test.mjs scripts/research/wave2-integrity.test.mjs
RESEARCH_CI_BASE=426a6807d437c83a10627d968e2e9b2df018c525 node scripts/research/validate-research.mjs
node scripts/research/freeze-research.mjs --check
npm run docs:links:test
npm run docs:links
git diff --check
```

Validation receipt (Linux, Node 22):

| Check | Actual result |
| --- | --- |
| Planner unit/integration suite | 22 passed, zero failures/skips; includes before/after SHA-256 comparison of every tracked file |
| Existing projection tests | Nine test files passed; V1, V2 Formation, Supporting, deterministic CLI and strict verification retained |
| Research regression suite | 63 passed after the bounded Git I/O correction below |
| Base-anchored current-state integrity | 1,935 frozen files, 187 records, 182 comparisons; zero problems, no policy changes |
| Frozen manifest check | Zero additions and zero changed existing entries |
| Backend integration / full backend CI | Passed; CI coverage floors hold at 95.06% lines / 90.46% branches |
| Documentation link tests/checker | Passed (687 Markdown files) |
| Whitespace and protected-path diff checks | Passed; no backend, frontend or research-data changes |

Additional executed commands: `node docs/knowledge/research/source-reproducibility-v3/quotation-rights/counts.mjs`, and from `backend/`, `npm run test:integration` and `npm run test:ci`. Node 22 was selected using `npm exec --yes --cache /workspace/.npm-cache --package=node@22 -- ...` or its installed Node binary. No source scratch bodies were supplied to the V3 recount.

The initial clone needed its `origin/main` reference fetched. Once present, untouched main reproduced two pre-existing research regressions (`ENOBUFS`, tests 16/48) when comparing the 2.49 MB inventory through a default 1 MiB Git child-output buffer. This PR raises only `makeGit.show`'s bounded capacity to 16 MiB, adds a synthetic complete-blob regression, and makes the identical I/O-only substitution in test 48's disposable historical-code fixture. A uniqueness assertion guards that substitution; its old policy logic and before/after bypass assertions remain unchanged. The research suite then passes all 63 tests. No frozen file/hash or historical validator is rewritten, and this is distinct from the known Windows CRLF issue.

One separate security reviewer inspected the implementation and imported helpers and independently ran the 22 planner tests (all passed, no skips). No blocker or major issue was found. The reviewer required explicit documentation of working-tree trust, unverified source-locator leads, incomplete literal dependency scanning and the trusted-workspace assumption; those limits appear above. A narrow follow-up reviewed the I/O fix and independently passed its two focused regressions, confirming no trust weakening. CI adds the two planner test files to the existing research job without changing any existing check.

No backend production module is changed. Projection regression tests cover all existing formats and strict source-backed verification, including standalone-valid redigested forgeries being rejected. Because projections reuse the research Git reader, the full backend CI was also executed. No browser/frontend tests or source acquisitions are involved. Windows was not executed locally; do not infer a Windows pass from Linux results.
