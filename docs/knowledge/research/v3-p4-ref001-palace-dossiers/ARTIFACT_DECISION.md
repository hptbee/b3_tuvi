# P4 generated artifact storage decision

Decision: commit a compact, reference-based schema `/2`; retain lossless generation and materialization of expanded schema `/1`. This changes storage, not research evidence, section semantics, applicability, owner decisions or runtime behavior.

## Evaluation

The original `b0e4b52` artifact has 59,357 lines and 1,979,152 bytes. Its largest fields repeat already-available data: sourceUnits (838,416 bytes before enclosing indentation), P3 interactions (374,291), dossiers including full P1 relation bodies (353,134), reconciliation (159,554), methods (86,025), and formation research (41,424). These are local measured serialization sizes, not interpretation scores.

A complete standalone snapshot is convenient for offline inspection, but here all source files already live in the same checkout and are frozen or authored in this packet. Repeating their full bodies increases review noise and makes later whole-chart research more likely to copy them again. The compact alternative is equally verifiable because every referenced file, JSON target and line range is pinned and the complete expansion has a deterministic digest.

The compact artifact is 15,521 lines and 544,812 bytes: approximately 72.5% fewer bytes and 74% fewer lines. It intentionally retains readable dossier identities, unit IDs, section citations, gaps, node paths and cross-palace metadata. It replaces copied unit bodies, source quotation bytes, P3 records, P1 relation bodies and local authored catalogs with explicit references. Further minification/dictionary compression is unnecessary for this decision and would reduce inspectability.

## Integrity and losslessness

1. All referenced paths must occur in `inputs` and their complete file bytes must match the recorded SHA-256. There is no network fetch or fallback to a different source.
2. JSON references use an own-property JSON pointer and a canonical target hash. Line references use inclusive LF-normalized bounds and exact quote hashes.
3. `expandedSha256` covers the complete reconstructed semantic document. It is an integrity check, not an authenticity claim or a substitute for Git/freeze trust.
4. The existing full P4 validator runs against the reconstructed data as well as the freshly built expanded projection. All original 25 regressions remain intact.
5. The codec regression checks exact byte equality with the previous expanded baseline: SHA-256 `07e4f8f224a3bdee6b60fcb650db46820d8c9f6fcf181df8c697447f722e1186`. No research field is removed from the expansion. Subprocess regressions also verify both CLI modes emit the entire JSON through pipes without stdout truncation.

The expanded representation remains reproducible:

```sh
# Rebuild expanded /1 from the source research inputs.
node docs/knowledge/research/v3-p4-ref001-palace-dossiers/build.mjs --expanded > /tmp/p4-from-sources.json
# Materialize the committed compact /2 artifact after checking all pins.
node docs/knowledge/research/v3-p4-ref001-palace-dossiers/build.mjs --materialize > /tmp/p4-from-references.json
cmp /tmp/p4-from-sources.json /tmp/p4-from-references.json
```

Default `node build.mjs` regenerates the compact JSON and readable Markdown. `--check` verifies both. Expanded files belong outside the research packet; committing another full copy would defeat the decision.

## Compatibility and freeze process

`build()` continues to return expanded `/1` in memory. `compact()` and `materialize()` are research serialization helpers, not backend builders or a runtime DTO. Consumers must distinguish the explicit schema versions and validate materialized data rather than interpreting a JSON-reference object as a source unit.

P4 is still an unmerged successor relative to its `0ae6b43` main baseline. This storage correction updates only that PR's new P4 files and their append-only integrity registration; no baseline-frozen P1/P2/P3 file or original manifest entry is changed. All four authored research files retain their previously reviewed hashes. Once P4 is merged and frozen, later semantic changes require a successor packet under repository policy.
