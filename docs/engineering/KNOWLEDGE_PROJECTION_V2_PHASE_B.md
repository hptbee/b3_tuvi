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
| Quotation withholding in carried free text | Notes, rules, flags, descriptions and similar fields can quote the sources. Every Han run that shares a 4-character window with a frozen excerpt (or a Wave 2 Tứ Hóa verse) is replaced by `[source quotation withheld]`. Identity labels, original values, cells, branch sets and locators are an explicit allow-list (contract §8). On the live corpus, 64 runs are withheld. |
| Fixed identity roster | `starId` must be in `SUPPORTING_STAR_IDS` (31 IDs), and `zh`/`vi`/`runtimeName` must be distinct across records, so the two 天空 records cannot be relabelled or merged. |
| Canonical adapters, hash before parse | The builder rejects a registry row whose `ingest` differs from the canonical supporting adapter. Supporting packets are hash-checked before `JSON.parse`. The formation and V1 adapters are unchanged. |
| Internal recorded comparisons are recomputed | This covers Tứ Hóa cells, `agreeAll`, `differFromRuntime`, differing cells, all 15 profile pairs, brightness conflict totals and relation `witnessBasis`. A mismatch is a failure. |
| `writeProjectionAtomic` naming guard | The extension format is refused for any file named `research-projection.v<N>.json`, case-insensitively, so it can never replace the V1 or V2 artifact. The guard covers the extension only: existing V1/V2 writes behave as before, for example V2 to `…v1.json`. |
| Closed root for the extension | For `2+supporting/1` only, unknown root, `inputs` and `packets` keys are rejected, and the packet rows' category is checked. Existing formats keep their acceptance. |

## Evidence

| Check | Result |
| --- | --- |
| V1 and V2 bytes | I rebuilt the original V1/V2 code in a scratch copy by reversing these edits. Its output was identical byte for byte to the new code, under both working-tree and `HEAD` base-anchored trust, with the same read sets. The original validator rejects the extension format. |
| Live corpus | 187 records, 167 cells and 14 claims, equal to V1. The formation section equals V2. The extension holds 31 supporting stars, 25 profile knobs, 8 brightness rows (27 Wave 2 cross-checks), 14 major stars and 10 Tứ Hóa stems (4 differing cells, 15 pairs). |
| Leakage | Substring check: none of the 300 distinct Han runs of 4+ characters from the frozen excerpts appears anywhere in the section, and none of the interpretive prose does. The earlier claim was weaker: it matched only whole JSON string values, and five free-text fields copied quotes. |
| Boundaries | No module outside `knowledge/projection` imports the projection. The projection does not import SQLite, and the `tuvi.sqlite` hash is unchanged. |
| Negative tests | 45 source mutations and 42 forged, redigested section artifacts are rejected, plus 5 root, inputs, packets and category forgeries and trust, version, path, registry, adapter-substitution and naming cases. Four documented, validator-undetectable forgeries are shown to validate yet differ from a fresh build. |

## Operational support and remaining limit

- Both Phase B test files are registered in the backend unit/integration runner and classified in `TEST_FIXTURES.md`.
- The CLI now supports `--version 2 --supporting`, with its own `research-projection.v2-supporting.json` default. Plain V1 and V2 defaults remain unchanged. `--check` is a deterministic rebuild/drift check; it may use working-tree self-attestation.
- For strict read-only source consistency, use `--version 2 --supporting --verify-existing --trust-base <FULL_COMMIT_SHA>`. The explicit operator-selected full SHA is required; no `HEAD`, abbreviated revision or environment fallback is accepted in this mode. See [operational verification](KNOWLEDGE_PROJECTION_CONTRACT.md#9-operational-build-check-and-source-backed-verification).
- **Runtime values are not re-derived.** The `RUNTIME` columns remain values recorded by research. The adapter does not read `starStatus.json` or `tuHoaMap.json`; this task does not change that boundary.

## Provenance limits

- **Labels, not authentication.**
  - Witness and profile labels, locators (`W1 w1_juan3_K.txt:52 (AI)`, `WS2 L78`, `T1 L438 (p.14)`) and Wave 2 `origin` claims are documentary references. The adapter validates their shape, their profile consistency and the Wave 2 brightness citations.
  - It does not open the cited books or transcriptions, and does not establish authorship or source independence.
  - W1 values are AI-only readings. WS1, WS2, WS3 and W2 form one Qing family.
- **The digest is not authentication.** `contentDigest` is unkeyed SHA-256 and anyone can recompute it.
- **What the validator cannot see.** It cannot detect a forged `runtimeWave2Check` or `wave2Comparison`, edited free-text wording, or an input hash changed consistently in both places. These are found only by comparing with a fresh build from the frozen inputs.
- **Withholding is build-time and conservative.** It may withhold a short generic phrase that coincides with an excerpt window, and it does not catch quotations shorter than 4 Han characters.
- **The trust label is not proof.** `inputs.trust.mode: base_anchored` is a self-declared label, not proof of the build. A test relabels an artifact, redigests it and it still validates. Only a fresh base-anchored build from repository inputs establishes the mode, and `publicEligibleEntries` never returns supporting evidence.
- **Nothing is approved.**
  - Nothing here is `SOURCE_VERIFIED`, expert-verified, runtime-eligible, a formula authorization or public content.
  - Disagreements stay open as recorded:
    - the 庚/壬/辛 Tứ Hóa variants;
    - the brightness conflicts;
    - the 反背 list;
    - the 天空/地空 name difference.
  - Public release stays disabled, and `releasePolicy.js` is unchanged.


## Operational security hardening

The offline verifier validates the stored artifact, checks its selected format, pins the research CI configuration to the chosen commit with LF-normalised comparison, rebuilds twice with frozen-source trust against that explicit commit, validates both rebuilt artifacts and compares the complete canonical serialized content. It never rewrites the artifact, and its receipt is separate from the historical projection format.

A `source_consistent` receipt means consistency with **current validated navigation and frozen inputs relative to the selected local Git commit**. The mutable canonical index is cross-checked by the existing builder; this does not assert that the index equals the version at the base. The operator must independently establish trust in the commit, repository inputs and executing code. Local Git object existence, an artifact's `base_anchored` label and checksum agreement are not authentication, expert source verification or public-release permission.

Adversarial tests now exercise the previously documented validator-undetectable redigested forgeries: false profile attribution, brightness provenance checks and consistent edited manifest hashes. Standalone validation still accepts those internally coherent descriptions; strict source-backed comparison rejects them. No standalone validator guarantee has been overstated or release-policy grant added. V1, V2 Formation and Phase B bytes are unchanged for identical inputs/trust mode.
