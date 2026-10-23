# Star library v2: successor packet for the 14 main stars

Successor of the frozen [star-library-v1](../star-library-v1/README.md) packet, which is an input only and is never edited. Schema `b3.star-library/2`, record ids `star-library-v2.<starId>`. Like V1, nothing here is `SOURCE_VERIFIED`, `HUMAN_VERIFIED`, `EXPERT_APPROVED`, rights-cleared or `RELEASE_AUTHORIZED`. Every record keeps the non-granting status vocabulary and `secondReview: pending`.

Release is not decided here. Each record carries a `publicContent` block and its `contentDigest`, and a star is published only when authorized humans approve that exact digest in the review ledger, outside this frozen tree (`docs/knowledge/releases/`). The contract, the reviewer instructions and the release conditions are in [STAR_KNOWLEDGE_V2.md](../../../tuvi/STAR_KNOWLEDGE_V2.md).

## Contents

| File | Content |
| --- | --- |
| `STAR_LIBRARY.json` | 14 records, assembled; do not edit by hand |
| `assemble-star-library.mjs` | Builds `STAR_LIBRARY.json` from V1 and the inputs (`--write`, `--check`) |
| `inputs/source-evidence.json` | Source verification (Worker A), `b3.star-source-evidence/1`; optional |
| `inputs/editorial-vi.json` | Revised Vietnamese text (Worker B, clean-room), `b3.star-editorial-vi/1`; optional |
| `validate-star-library-v2.mjs` | Structure, locator hashes, rights, public-content, digest and release guards |
| `validate-star-library-v2.test.mjs` | Validator tests |

## Assembly

`assemble-star-library.mjs` is deterministic: the same V1 file and inputs give byte-identical output. An absent input falls back to the V1 values and is reported (`source evidence: absent: V1 evidence used for all 14 records`).

| Record field | Source |
| --- | --- |
| `attributes`, `themes` (evidence, polarity, confidence), `disputedReadings`, `excludedScopes`, `gaps`, `sourceIndependence` | Source-evidence input when it has the field for that star (whole-field replacement; attributes per key), else V1 |
| `editorial.summaryVi`, `editorial.explainerVi`, `limitationsVi`, theme labels, `transformation.termVi`, `governs.otherVi` | Editorial input when it has the star, else V1 (`explainerVi` is then empty) |
| `editorialVersion` | The editorial input's `editorialVersion`, else `star-library-v1.editorial` |
| `sourceRevision` | sha256 of the canonical JSON of the record's evidence projection (attributes without wording, themes without labels, disputes, exclusions, gaps, independence, and the whole-file hashes of the cited sources) |
| `publicContent` | Derived: `paragraphs` = summaryVi, explainerVi…, limitationsVi; `facts` = element, dipper, transformation, governs and themes, each with `disputed` |
| `contentDigest` | sha256 of the canonical JSON of `publicContent` (keys sorted recursively, no whitespace, UTF-8) |

`disputed` is true when a disputed reading lists the attribute key, or `theme:<key>` for a theme, in `affects`.

### Input contracts

`inputs/source-evidence.json`:

```json
{ "schema": "b3.star-source-evidence/1",
  "sourceFiles": { "<KEY>": { "path": "…", "sourceId": "…", "editionId": null, "witness": "…", "fileLfSha256": "…" } },
  "records": [ { "starId": "tu_vi", "attributes": { "element": { "values": ["Thổ"], "parse": "unambiguous", "confidence": "MEDIUM", "evidence": [ … ] } },
                 "themes": [ … ], "disputedReadings": [ … ], "excludedScopes": [ … ], "gaps": [ … ], "sourceIndependence": { … } } ],
  "notes": "optional" }
```

New `sourceFiles` keys are added; a V1 key may not be redefined. Every record field is optional.

`inputs/editorial-vi.json`:

```json
{ "schema": "b3.star-editorial-vi/1", "editorialVersion": "star-library-v2.editorial-1",
  "method": "independent_wording_from_structured_facts", "sourceTextVisibleToAuthor": false, "author": "ai_editorial_agent",
  "records": [ { "starId": "tu_vi", "summaryVi": "…", "explainerVi": ["…"], "limitationsVi": ["…"],
                 "themeLabelsVi": { "<themeKey>": "…" }, "transformationTermVi": "…", "governsOtherVi": "…", "revision": "optional note" } ] }
```

Unknown keys are assembly errors. A theme key added by the source input needs a label from the editorial input.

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
