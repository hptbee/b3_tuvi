# Star Knowledge Library V1

**Status:** research packet plus an unmounted read model. Nothing is released. Every entry is `withheld`, no public route serves it, and no v1 record can ever become releasable (see "Release"). This document was the contract proposal and the first handoff for the Star Meaning UI (Codex).

**Superseded for the public API by [Star Knowledge V2](STAR_KNOWLEDGE_V2.md):** the successor packet `star-library-v2`, per-record human review gates bound to a content digest, and the mounted routes `GET /api/stars` and `GET /api/stars/:starId`. V1 stays frozen as an input of V2 and is never served.

## What exists

| Part | Path | Role |
| --- | --- | --- |
| Records | `docs/knowledge/research/star-library-v1/STAR_LIBRARY.json` | 14 general educational entries, one per main star |
| Validator | `docs/knowledge/research/star-library-v1/validate-star-library.mjs` | Structure, line-range hashes, rights and release guards |
| Read model | `backend/src/knowledge/stars/starLibrary.js` | `loadStarLibrary`, `starRecordRelease`, `publicStarEntry`, `publicStarIndex` |
| Tests | `backend/test/starLibrary.test.mjs`, packet `validate-star-library.test.mjs` | Withholding, DTO allowlist and leak scan, validator rejections, no-import guard |

The packet is separate from the canonical record index (`KNOWLEDGE_RECORD_INDEX.json`) and from the 14 interpretation claims. It adds no claim, binding, grant or source registration.

## Record model (`b3.star-library/1`)

Each record is `star-library-v1.<starId>` for the 14 `chinh_tinh` stars of the engine catalog, in the order of the Juan2 per-star blocks (`tu_vi`, `thien_co`, … `pha_quan`), which is not the engine catalog order:

- `entryScope: star_general`, `contentKind: general_educational`, `personalized: false`. Palace, gender, birth-year, period and named-formation readings are out of scope; where a source line contains them, they are listed in `excludedScopes` with a locator.
- `attributes`: `element` (one or two of Kim/Mộc/Thủy/Hỏa/Thổ, compared with the engine's legacy element), `dipper` (`nam_dau`, `bac_dau`, `nam_bac_dau`, `trung_thien_nam_bac_dau`; the validator also accepts `unspecified`, unused today), `transformation` (hóa khí; `null` for Thất Sát) and `governs` (palace function ids, possibly empty, plus `otherVi` for a non-palace role). Each carries `parse`, `confidence` and line-range `evidence`.
- `themes`: 3–6 keyed themes with a Vietnamese label, `polarity` (`neutral`, `favourable`, `cautionary`) and evidence.
- `editorial`: `summaryVi` written from the structured facts without the source text in view (`method: independent_wording_from_structured_facts`), `secondReview: pending`, `wordingSha256`, and `revision` where a reviewer corrected short phrases with the source in view.
- `limitationsVi`, `disputedReadings` (state, alternatives, evidence and `affects`: the attribute keys the dispute concerns), `gaps`.
- `status`: the existing non-granting research vocabulary (`accepted_for_bounded_research_with_uncertainty`, `not_executed`, `not_requested`, `withheld_closed`, `unreviewed`).

Evidence locators are `{ source, startLine, endLine, lfSha256 }`, where `source` is a key of `sourceFiles` (path, registered `sourceId`, `editionId` or `null`, whole-file hash). The hash method is the canonical one: UTF-8 lines joined by LF, no trailing newline, one-based inclusive.

**Confidence.** Only `MEDIUM` and `LOW` are allowed. No witness is print-authenticated, and the two witnesses used (卷二 and the 諸星問答論 page) come from the same iztro transcription family, so they are not independent. Ambiguous parses and themes that rest on unresolved disputes are `LOW`.

## Release

`starRecordRelease` allows public use only when both gates pass:

1. the existing record policy, `evaluateRecordRelease` in `projection/releasePolicy.js` (source review, runtime approval, `interpretationStatus: sourced`, public grant; `RECORD_GRANTS` is empty);
2. a human second review of the AI-written text (`editorial.secondReview: human_reviewed`).

The v1 validator pins every record to the non-granting status values and to `secondReview` `pending` or `ai_reviewed`, and the packet is frozen. **A v1 record can therefore never be released.** Releasing star content needs a successor packet (or a reviewed status overlay) plus an owner policy decision that adds granting values; neither exists.

## Proposed public contract (not mounted)

> Historical proposal. The implemented contract is in [STAR_KNOWLEDGE_V2.md](STAR_KNOWLEDGE_V2.md) (same envelope, `contentVersion: "star-library-v2"`, facts with per-theme `disputed`, 404 `STAR_NOT_FOUND` for unknown ids).

**Route proposal:** `GET /api/stars` (index) and `GET /api/stars/:starId` (entry). Not under `/api/meanings`, which is a 403 catch-all. Adding either route needs the owner's route-list decision (roadmap E-02 / OD-CHART) and updates to `PUBLIC_API_CONTRACT_V1.md` and `publicApiContract.test.mjs`. The backend image (`deploy/backend.Dockerfile`) does not copy `docs/`, so a route would also need the packet shipped with the image (or a build step), and `.github/scripts/ci-scope.mjs` would need to treat the packet as runtime knowledge.

**Entry DTO.** The backend emits the envelope that the merged Star Meaning UI already validates (`frontend/src/tuvi/starKnowledge.js`, `b3.public-star-knowledge/1`, from #167), so there is one contract:

```json
{ "schema": "b3.public-star-knowledge/1", "starId": "tu_vi", "displayName": "Tử Vi", "scope": "general",
  "publication": { "state": "withheld", "audience": "public" } }
```

- `displayName` comes from the engine star catalog, not from the packet.
- `publication.state`: `withheld` (today, for all 14), `released`, or `unsupported` for an id outside the 14 (then `starId` and `displayName` are `null`; a route should answer 404).
- When `released`, the envelope adds an allowlisted `content` and `contentVersion: "star-library-v1"`:

```json
{ "content": {
    "paragraphs": ["summaryVi", "limitation 1", "limitation 2", "limitation 3"],
    "facts": {
      "element": { "valuesVi": ["Thổ"], "disputed": false },
      "dipper": { "value": "trung_thien_nam_bac_dau", "disputed": false },
      "transformation": { "termVi": "Đế tọa", "disputed": false },
      "governs": { "palaceIds": ["quan_loc"], "otherVi": null, "disputed": false },
      "themes": [{ "key": "…", "labelVi": "…", "polarity": "neutral" }] } } }
```

- `content.paragraphs` is what the current UI adapter renders. `content.facts` is an additive extension it ignores today; a later UI change may show it.
- `disputed: true` means the packet records conflicting readings for that attribute; show it as "các nguồn ghi khác nhau", never as a settled fact.
- The DTO never carries locators, record ids, file paths, review states, confidence or dispute evidence. `backend/test/starLibrary.test.mjs` scans all 14 released shapes with the key, claim-id, `experimental`, `internalProse` and repository-path rules of `publicApiContract.test.mjs`, plus library-specific keys, and runs every withheld and released shape through the UI's `normalizeStarKnowledge` (withheld → `WITHHELD`, released → `available` with identical paragraphs).
- A test guard fails if any file in `backend/src` other than the module itself imports the V1 read model `knowledge/stars/starLibrary.js`. (V2 adds `knowledge/stars/starReleaseV2.js`, imported only by `routes/starRoutes.js`; see [STAR_KNOWLEDGE_V2.md](STAR_KNOWLEDGE_V2.md).)

## Handoff for the Star Meaning UI (Codex)

- The merged adapter (#167) already matches the envelope: no frontend change is needed for the withheld state, which is what every star returns today. Keep the client transport disabled until a route exists.
- Answers to the open points in `frontend/STAR_MEANING_UI_V1_REPORT.md`: identifier namespace = the 14 catalog `starId`s; release enum = `withheld` / `released` / `unsupported` (no `not_found` is emitted by the read model; a route would use HTTP 404 for unknown ids); version policy = `contentVersion` equals the packet id (`star-library-v1`); paragraphs are plain Vietnamese text without HTML. The endpoint name is still a proposal pending the owner's route decision.
- If a later UI shows `content.facts`: `transformation.termVi` can be `null` (Thất Sát) and `governs.palaceIds` can be empty (Tham Lang, Cự Môn, Thiên Lương, Thất Sát); show "không ghi" or `governs.otherVi` rather than hiding the row, and respect every `disputed` flag. `dipper` label map: `nam_dau` → Nam đẩu, `bac_dau` → Bắc đẩu, `nam_bac_dau` → Nam và Bắc đẩu, `trung_thien_nam_bac_dau` → Trung thiên, được ghi thuộc cả Nam lẫn Bắc đẩu, `unspecified` → không ghi.
- Never fall back to `/api/meanings` (403) or to the legacy seed.

## What it does not establish

Passing validation is not source verification, expert review, rights clearance or permission to publish. The Vietnamese summaries are AI-written, were corrected after an AI domain review, and await a human second reviewer. Classical texts describe most temperament qualities for the star in cung Mệnh or where Thân resides; the entries say so and are not personal readings.
