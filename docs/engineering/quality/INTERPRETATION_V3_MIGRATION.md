# V3 P1 compatibility and lossless migration

Baseline: `1577830bb6c42d7671c57f447c11ad8f5929f086`, the merged PR #202 domain packet. This is an engineering migration, not source authentication, expert validation, publication approval or a new interpretation evaluator.

## Implementation plan and boundaries

1. Audit the merged packet and original records independently; measure node, relation, placeholder and tree recovery inventories.
2. Add an explicitly versioned V2 unit schema and reviewed validators while retaining the unversioned V1 contract and existing runtime bounds.
3. Join nodes by unit, condition/exclusion side and canonical path. Preserve operator precedence, source evidence, direct conventions and inherited conventions independently.
4. Archive all source documents and records before mapping. Compile only records whose atomic mapping is supplied; keep missing domain evidence explicit.
5. Compare the projected ASTs with the original encodings and the current resolver on valid engine-generated charts. Preserve the reviewed Reference Chart 001 results separately.
6. Run focused, full backend, documentation and research-integrity checks; obtain an independent review, fix confirmed findings, and open an engineering PR without merging.

No chart formulas, brightness/Tứ Hóa tables, classical prose, frozen packets, reviewer reports, release artifacts, ledgers, public routes or frontend files are changed. H-P1-4 evaluation, H-P1-5 peer handling and interpretation synthesis remain subsequent work.

## Reproduce

Use the locked backend dependencies (`npm ci --ignore-scripts` in `backend`). From the repository root:

```sh
node backend/scripts/migrateInterpretationV3.mjs
node backend/scripts/migrateInterpretationV3.mjs --check
node --test backend/test/interpretationV3ReviewedPacket.test.mjs backend/test/interpretationV3ReviewedContract.test.mjs backend/test/interpretationV3Migration.test.mjs backend/test/interpretationV3MigrationParity.test.mjs backend/test/interpretationV3MigrationTreeAudit.test.mjs
npm run test:ci --prefix backend
```

The first command writes the full versioned dataset to the gitignored `.b3/autodev/v3-migration/migration.v1.json`. It contains complete original documents, 348 per-record archives, exact source/register identifiers, mapped fields, staged V3 units and the full report. It cannot choose a public/release output directory. Original files remain unchanged. The complete corpus is reproduced from versioned inputs rather than committing another 16 MB copy of frozen research.

`--check` regenerates the dataset in memory and compares the committed [per-record reconciliation](V3_MIGRATION_RECONCILIATION.json), including its complete dataset SHA-256. `--write-report` refreshes only that engineering report after an intentional code/input change. JSON input manifests normalize CRLF to LF before hashing; source spans retain the established LF-span convention. These hashes prove byte/structure consistency, not historical authenticity or rights clearance.

## Compatibility changes

The additive unit version is `b3.interpretation-v3/2`. V1 schemas, identifiers, public entry points and synthetic-registry behavior remain supported. The normal validator dispatches only after a bounded descriptor-safe snapshot; the explicit V2 entry point rejects V1 input.

V2 adds `RESEARCH_UNRESOLVED` alongside the four prior origins. Its mandatory node reference is `{unit, side, path}`. Rule text is retained verbatim and never used as the join key. All 4,690 nodes retain their parameters, evidence, origins, multiple conventions and inherited convention boundaries. Of 271 distinct rule texts, 181 have several origin/convention sets; coarse rule-code lookup cannot represent these records.

The 129 placeholders map exactly to 91 `CONVENTION_OPEN`, 28 `FORMATION_UNDEFINED` and 10 `READING_OPEN`. Four reading-open markers also retain `PREDICATE_UNSUPPORTED`. Missing mappings fail closed. The engineering blocker reference identifies the reviewed packet; it does not invent an owner decision or select one convention from several.

V2 retains all 170 relation rows, including 95 null types, 22 unverified lint pairs and all 71 cell disputes. Relation IDs `REL-0001` onward preserve packet order and original orientation through the archived registry. No valence-based relation inference or peer execution occurs. External reviewed endpoints remain references and are listed in the report; no executable units are manufactured for them.

Reviewed registry pins bind canonical structural hashes of the merged conventions, relations, source map, each node-origin unit and each migration-register row. This rejects omitted alternatives, altered origins or jointly modified unit/registry metadata. New normative packets require an explicit compatibility review and pin revision. Unit validation uses a selected-unit origin/register slice, the complete conventions/relations and the source map, keeping registry resource use bounded.

V3-only AST bounds are 256 nodes per tree, depth 16 and 16 children per logical node; node evidence is bounded at 32 references. V1 and runtime condition limits remain unchanged. Synthetic tests verify a 255-node tree without truncation and rejection of excessive nodes, depth and fanout. These are structural boundary fixtures, not reconstructed source trees.

## Register reconciliation and information loss

All 348 rows are accounted for: 242 contextual candidates, 14 claims, 14 main-star records, 12 supporting-star records, 63 formations and three duplicate records.

- **158 MIGRATED_UNRESOLVED:** contextual V3 records validate structurally, but source qualifiers and applicable domain disputes/conventions remain unresolved.
- **187 BLOCKED_SOURCE_OR_DOMAIN:** 81 SPEC_ONLY contextual records, three other contextual records lacking the original full AST, and 103 non-contextual records requiring reviewed atomic mappings.
- **Three DUPLICATE_PROVENANCE:** full source records are archived without creating duplicate units.
- **Zero MIGRATED_VALIDATED:** no record is represented as free of open domain issues.

There are 242 structurally valid staged unit records, including the 84 blocked contextual records. Structural validity does not remove a blocker or make a unit executable. All are `WITHHELD`, `NOT_REVIEWED`, with no human attestation, source authentication or rights clearance. No staged dataset is imported by a runtime resolver or public route.

The other 103 records remain complete archives with their intended scopes and per-record blocker codes. General star records contain several themes, not one reviewed atomic statement with an aggregate valence/domain/qualifier; assigning one or inventing theme-level unit identities would change meaning. Claim and formation records also lack the reviewed per-node origins and atomic valence/domain mappings required by this adapter. Their existing formulas, prose, governs facts, confidence, disputes and historical publication metadata remain recoverable; none is guessed into an executable V3 unit.

Absent extracted source qualifiers are explicit nulls, with `statement.sourceStrength` recorded as unresolved. Existing summaries and all other source fields remain in the archive; prose is never parsed into applicability. `kinRole`, cát/hung polarity and domains follow the reviewed row mappings. DELAYED becomes PERIOD_BOUND with an onset note retaining the available original summary or literal DELAYED tag; no temporal anchor is invented. Research confidence remains provenance, never strength or a prediction score. Witness-family grouping conservatively uses the explicit source identity with independence UNKNOWN; it claims no independent corroboration. Historical `no_public_release` and `not_a_verified_life_event` flags become WITHHELD and TRADITIONAL_SYMBOLIC respectively, and remain verbatim in the archive rather than live limitations.

There is no detected archive-field loss: whole documents and every per-record object are retained and compared structurally during regeneration. This is a losslessness check, not an independent source-meaning oracle. Blocked conversion is reported rather than presented as successful atomic migration. Source integrity is checked for six contextual source files and all 804 per-unit reviewed evidence spans; non-contextual source claims are preserved, but their historical evidence has not been newly authenticated or independently reverified here.

## Tree recovery and Reference Chart 001

The [independent tree audit](V3_MIGRATION_TREE_RECOVERY.md) identifies 26 affected nodes: ten directly annotated fragments and 16 inherited operands across three units. Available SPECS, entry drafts and earlier trees already contain coarsening. No reviewed original full AST is available. The following remain blocked:

- `CSI-v1-thien_phu-thien_di-03`
- `CSI-v1-thien_phu-thien_di-04`
- `CSI-v2-thien_dong-tai_bach-02`

Recorded trees are preserved exactly. Raising a resource bound does not recover missing semantics.

Parity projects the staged AST back to its original operand grammar and reuses the existing evaluator and anchor invariant in tests only. All 242 candidates preserve behavior on Reference Chart 001 and six existing valid civil-input counterexamples, covering 1,694 candidate/chart pairs. The 161 current profile rows also agree with the production resolver in an explicit opt-in diagnostic (`enabled: true, asIfEnabled: true`) on Reference Chart 001; default public behavior remains unchanged. These are legacy behavior expectations, not source-correctness proofs or V3 evaluation results.

The packet's six contextual matches, decisive conventions, uncomputable alternatives and all 242 reported baseline results are preserved in the archive and engineering report. The Thiên Lương claim is separately archived among the 14 claims; it is not relabeled as a seventh contextual SPECS candidate. Other main-star placements without current contextual candidates stay coverage gaps, rather than fabricated readings.

## Review, evidence and domain handoff

Independent review confirmed four MEDIUM defects in the initial implementation: missing alternatives accepted, lint peer effects alterable through supplied registry metadata, source edition/hash rebinding accepted, and transformed historical flags retained as live limitations. All four were fixed and reproduced again by the independent reviewer. Fresh review found no remaining confirmed HIGH/MEDIUM findings; 117 focused tests passed in that review. No expert validation is claimed.

Backend full regression and hosted CI results are recorded in the PR description after execution. Browser tests are unnecessary for this offline backend change; no frontend behavior changes. Documentation link validation and frozen-research/release-ledger checks are required separately and do not grant publication.

Claude/domain-owner handoffs are the reviewed full ASTs for the three blocked units; atomic identities, valence/domains and qualifier mappings for general-star themes, claims and formations; and the still-open SCOPE-1/D-8a, CSI-D-027, brightness, Tứ Hóa, borrowing and relation/cell disputes. Existing encodings remain intact until those rulings are committed and reviewed. H-P1-4/H-P1-5 must honor blocked/unresolved dispositions and school dependencies rather than treating structural validity as applicability.
