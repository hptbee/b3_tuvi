# Knowledge Projection V2 Phase B: supporting evidence

**Status:** engineering slice, research-only. The field-level contract is in [KNOWLEDGE_PROJECTION_CONTRACT.md §8](KNOWLEDGE_PROJECTION_CONTRACT.md#8-v2-phase-b-supporting-evidence-extension).

**Inputs:** only the merged, frozen Wave 2 and Wave 3 packets.

**Scope:** this slice changes no runtime table, default profile, release policy, public route, SQLite file, claim or canonical record.

## Design

| Decision | Why |
| --- | --- |
| New adapter module `backend/src/knowledge/projection/wave3Supporting.js`, built on the `wave3Formation.js` pattern | Fixed registry entries, `createReader`, `assertFrozen` and LF hashes, exact field allowlists, and a re-runnable `assert*` for each section. No shared framework was added, and existing adapters are untouched. |
| Opt-in **extension of V2** (`withSupportingEvidence: true`, format `b3.research-projection/2+supporting/1`), not projection version 3 | The existing V2 tests require `version: 3` to stay `UNSUPPORTED_SCHEMA`. The extension keeps every existing behaviour, and readers that predate it reject the new identifier. |
| Three packets (`wave3-supporting-star-evidence@1`, `wave3-brightness-provenance@1`, `wave3-tu-hoa-variants@1`), each with its own adapter version | Each can be versioned and rejected on its own. |
| Wave 2 `BRIGHTNESS_SOURCE_MATRIX.json` and `TU_HOA_STEM_TABLE.json` are read as cross-check inputs | Brightness: a value the packet says it copied from Wave 2 must match Wave 2, or the build fails. Tứ Hóa: agreement is recorded per stem, not enforced. |
| `SUPPORTING_STAR_INVENTORY.json` is not read | No stable join key exists. The Wave 3 `wave2` fields cite the `.md` dossier, not JSON IDs. |
| Quotations and interpretive wording are excluded | The `excerpt` field, the modifier/adverse/exclusion text, `hostPalace`, `majorInteractions` and `calculationVsMeaning` are not copied; only counts and locators are kept. Relation `definition` is descriptive data with `executableConditions: null`. |
| Internal recorded comparisons are recomputed | This covers Tứ Hóa cells, `agreeAll`, `differFromRuntime`, differing cells, all 15 profile pairs, brightness conflict totals and relation `witnessBasis`. A mismatch is a failure. |
| `writeProjectionAtomic` naming guard | A file named `research-projection.v<N>.json` accepts only format N, so an extension or newer build can never replace the V1 or V2 artifact. |

## Evidence

| Check | Result |
| --- | --- |
| V1 and V2 bytes | I rebuilt the original V1/V2 code in a scratch copy by reversing these edits. Its output was identical byte for byte to the new code, under both working-tree and `HEAD` base-anchored trust, with the same read sets. The original validator rejects the extension format. |
| Live corpus | 187 records, 167 cells and 14 claims, equal to V1. The formation section equals V2. The extension holds 31 supporting stars, 25 profile knobs, 8 brightness rows (27 Wave 2 cross-checks), 14 major stars and 10 Tứ Hóa stems (4 differing cells, 15 pairs). |
| Leakage | None of the 342 excerpts and none of the interpretive prose appears in the extension. |
| Boundaries | No module outside `knowledge/projection` imports the projection. The projection does not import SQLite, and the `tuvi.sqlite` hash is unchanged. |
| Negative tests | 41 source mutations and 38 forged, redigested artifacts are rejected, together with trust, version, path, registry and naming cases. |

## Blockers

1. **Test registration.** `backend/scripts/runTests.mjs` and `docs/engineering/TEST_FIXTURES.md` are outside this track's ownership.
   - Until the Lead adds the two new test files to both, `fixtureClasses.test.mjs` fails: every backend test must be classified exactly once. That failure is the only one in `npm run test:unit`.
   - Suggested classification for `TEST_FIXTURES.md`, under **Synthetic test case**:
     - `knowledgeProjectionV2Supporting.test.mjs`: synthetic supporting-packet structure, identity, profile, cross-check, trust and forged-artifact negatives.
     - `knowledgeProjectionV2Supporting.integration.test.mjs`: exact live frozen-packet fidelity, V1/V2 isolation and route/SQLite/CLI boundaries; not independent historical or expert verification.
   - In `runTests.mjs`, add the first file to `unitTests` and the second to `integrationTests`.
2. **CLI flag.** `backend/scripts/knowledgeProject.mjs` is not owned by this track, so the CLI cannot build the extension. Only the API can.
   - If the CLI should build it, the Lead needs a `--supporting` flag that passes `withSupportingEvidence: true` and defaults `--out` to `research-projection.v2-supporting.json`.
   - Until then the naming guard stops a misdirected write. A plain V2 `--check` against an extension artifact reports drift.
3. **Runtime values are not re-derived.** The `RUNTIME` columns are values recorded by research. The adapter does not read `starStatus.json` or `tuHoaMap.json`, so a later runtime-table change would not be detected here.

## Provenance limits

- **Labels, not authentication.**
  - Witness and profile labels, locators (`W1 w1_juan3_K.txt:52 (AI)`, `WS2 L78`, `T1 L438 (p.14)`) and Wave 2 `origin` claims are documentary references. The adapter validates their shape, their profile consistency and the Wave 2 brightness citations.
  - It does not open the cited books or transcriptions, and does not establish authorship or source independence.
  - W1 values are AI-only readings. WS1, WS2, WS3 and W2 form one Qing family.
- **The digest is not authentication.** `contentDigest` is unkeyed SHA-256 and anyone can recompute it.
- **The trust label is not proof.** `inputs.trust.mode: base_anchored` is a self-declared label, not proof of the build. A test relabels an artifact, redigests it and it still validates. Only a fresh base-anchored build from repository inputs establishes the mode, and `publicEligibleEntries` never returns supporting evidence.
- **Nothing is approved.**
  - Nothing here is `SOURCE_VERIFIED`, expert-verified, runtime-eligible, a formula authorization or public content.
  - Disagreements stay open as recorded:
    - the 庚/壬/辛 Tứ Hóa variants;
    - the brightness conflicts;
    - the 反背 list;
    - the 天空/地空 name difference.
  - Public release stays disabled, and `releasePolicy.js` is unchanged.
