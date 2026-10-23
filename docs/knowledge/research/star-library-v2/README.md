# Star library v2: successor packet for the 14 main stars

Successor of the frozen [star-library-v1](../star-library-v1/README.md) packet, which is an input only and is never edited. Schema `b3.star-library/2`, record ids `star-library-v2.<starId>`. Like V1, nothing here is `SOURCE_VERIFIED`, `HUMAN_VERIFIED`, `EXPERT_APPROVED`, rights-cleared or `RELEASE_AUTHORIZED`. Every record keeps the non-granting status vocabulary and `secondReview: pending`.

Release is not decided here. Each record carries a `publicContent` block and its `contentDigest`, and a star is published only when authorized humans approve that exact digest in the review ledger, outside this frozen tree (`docs/knowledge/releases/`). The contract, the reviewer instructions and the release conditions are in [STAR_KNOWLEDGE_V2.md](../../../tuvi/STAR_KNOWLEDGE_V2.md).

## Contents

| File | Content |
| --- | --- |
| `STAR_LIBRARY.json` | 14 records, assembled; do not edit by hand |
| `assemble-star-library.mjs` | Builds `STAR_LIBRARY.json` from V1 and the inputs (`--write`, `--check`) |
| `inputs/source-evidence.json` | Source re-verification (Worker A), `b3.star-library-v2-source-evidence/1`; see [SOURCES.md](SOURCES.md) |
| `inputs/editorial-vi.json` | Clean-room Vietnamese revision (Worker B), `b3.star-library-v2-editorial/<n>`; see [EDITORIAL.md](EDITORIAL.md) |
| `SOURCES.md`, `EDITORIAL.md` | The workers' method notes |
| `validate-star-library-v2.mjs` | Structure, locator hashes, rights, public-content, digest and release guards |
| `validate-star-library-v2.test.mjs` | Validator and assembly tests |

## Assembly

`assemble-star-library.mjs` is deterministic: the same V1 file and inputs give byte-identical output. It reads the inputs as they are on every run, so a new revision of either file (new text, a new per-record `editorialVersion`) is picked up by `--write` without code changes; a new key is an assembly error rather than being dropped. An absent input falls back to the V1 values and is reported. Mismatches between the two inputs are printed as `NOTE` lines.

| Record field | Source |
| --- | --- |
| `attributes.<key>` | V1 attribute with Worker A's `value`, `parse`, `confidence` and complete `evidence` (it replaces V1's list); A's audit (`witnessAgreement`, `addedVsV1`, `confidenceChange`, external witnesses, note) under `sourceCheck`. V1 `alternatives`, `otherVi` and `legacyEngineElement` are kept; `agreesWithLegacy` is recomputed. |
| `themes[]` | V1 theme (key, label, polarity, strength) with A's `confidence` and `evidence`; A's check under `sourceCheck`. Labels change only through an editorial `themeLabelsVi`. |
| `disputedReadings` | V1 disputes with A's changes: `amended` replaces state, affects, alternatives (when given) and evidence; `unchanged_with_note` adds the note; `new` adds a dispute; `withdrawn_as_source_dispute` moves it to `withdrawnDisputes` (it flags nothing). A change naming no V1 dispute is kept under `sourceNotes` and reported. |
| `excludedScopes`, `gaps` | V1 plus A's `excludedScopesAdded` and `gaps`; A's `externalExcludedScopes`, `transformationNote`, `spellingNote` and `corrections` (as `sourceCorrections`) are kept as provenance |
| `editorial` | B's `summaryVi`, `explainerVi`, `disputeNotes`, `withdrawnDisputes`, `changeLog`, method and author; `secondReview: pending` |
| `limitationsVi`, `editorialVersion` | B's record values, else V1 and `star-library-v1.editorial` |
| `sourceRevision` | sha256 of the canonical JSON of the record without its wording and derived fields, plus the whole-file hashes of the cited sources |
| `publicContent` | Derived: `paragraphs` = summaryVi, explainerVi…, limitationsVi; `facts` = element, dipper, transformation, governs and themes, each with `disputed` |
| `contentDigest` | sha256 of the canonical JSON of `publicContent` (keys sorted recursively, no whitespace, UTF-8) |

An attribute fact is `disputed` when a current disputed reading lists it in `affects` (Worker A's data). A theme fact is `disputed` when a current disputed reading lists `theme:<key>`, or when an editorial dispute note keyed `theme.<key>` names that dispute (recorded as `editorialAffects`). Notes are linked through their `basis`: `v1_disputedReadings` (`v1Index`), `a_source_evidence_disputes` (`aDisputeIndex`) or `v1_gaps`. A dispute with an editorial note of `noteKind` `textual_variant` or `conditional_exception` flags nothing (`editorialKind`). Editorial `withdrawnDisputes` must match a dispute Worker A withdrew. With the editorial revision applied, every theme label comes from `themeLabelsVi` and `governs.otherVi` from `otherVi`; the validator rejects a value carried over from V1. The dispute notes, change log and source audit stay in the packet; only `publicContent` can ever be served.

## What the validator enforces

- Structure: the 14 main stars in V1 order, record ids, V1 attribute vocabulary, 3–8 themes, confidence `MEDIUM` or `LOW` only, registered sources and unchanged source-file hashes, and recomputed line-range hashes for every locator.
- Rights: no 8-word overlap of any public text (paragraphs, theme labels, `termVi`, `otherVi`) with the legacy seed `backend/src/data/meanings/legacy-stars.v1.json` or with any cited source file; Han runs of at most 4 characters in Vietnamese text (and in every non-script file of the packet); NFC text.
- Release: the non-granting status vocabulary, `secondReview` `pending` or `ai_reviewed`, the record policy withholds each record, no forbidden claim strings, and no governance keys (`reviewerId`, `decision`, `gates`, …) anywhere in the packet.
- Public content: `publicContent` equals the deterministic derivation, fits the frontend adapter's limits (1–24 paragraphs, ≤ 4000 characters each, ≤ 24000 in total, no `<>`, no control characters), and `contentDigest` recomputes. `sourceRevision` recomputes.
- Assembly drift: `STAR_LIBRARY.json` equals a fresh assembly of V1 plus the committed inputs.

## What a pass does not establish

Passing `validate-star-library-v2.mjs` is not source verification, expert review, rights clearance or permission to publish. Release needs the four human gates of the review ledger for the record's current `contentDigest`.

Run from the repository root:

```sh
node docs/knowledge/research/star-library-v2/assemble-star-library.mjs --check
node docs/knowledge/research/star-library-v2/validate-star-library-v2.mjs
node --test docs/knowledge/research/star-library-v2/validate-star-library-v2.test.mjs
```
