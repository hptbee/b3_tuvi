# Contextual publication V1: releasing contextual star interpretations

**Status:** canonical. Implemented. **Nothing is released**: the AI reviewer registry is empty, the contextual AI ledger holds no decision, and all 161 candidates are `WITHHELD`. The public endpoint is mounted and returns `none_released` for every chart.

**Policy:** [RELEASE_GOVERNANCE_V2](RELEASE_GOVERNANCE_V2.md) (`b3-release-policy/3`), applied unchanged to a new library, `contextual-stars-v2`, under the [interpretation and editorial policy](INTERPRETATION_EDITORIAL_POLICY.md). This document adds no gate and removes none. It defines:
- the release unit;
- how the V2 evaluator reads it;
- the derived artifact;
- the chart-scoped public endpoint.

**Plan and history:** [CONTEXTUAL_PUBLICATION_V1_PLAN](../planning/CONTEXTUAL_PUBLICATION_V1_PLAN.md). **Frontend handoff:** [CONTEXTUAL_PUBLICATION_CODEX_HANDOFF](../engineering/CONTEXTUAL_PUBLICATION_CODEX_HANDOFF.md). **API contract:** [PUBLIC_API_CONTRACT_V1 §14](../engineering/PUBLIC_API_CONTRACT_V1.md).

## 1. What is never done

- No review is fabricated. The repository holds no AI profile, no decision and no report for this library. The tests use in-memory `fixture-` data only, and no test writes the repository.
- No candidate is enabled in the profile. Every committed entry stays `enabled: false`. Publication is a separate state, the artifact's `released`, and only a passing V2 evaluation sets it.
- Nothing public carries a trace, reason code, candidate, entry or claim id, locator, source or edition id, attribution, reviewer, model, digest, rights status or birth data.
- A conflict is never resolved in public by silently picking one side (§4.3).

## 2. The release unit

One unit per profile entry. A unit binds two things under one `contentDigest`:
- the entry: its condition and exclusion trees, labels, qualifiers, locators and disputes;
- its Vietnamese editorial entry in `docs/knowledge/research/contextual-stars-v2/inputs/editorial-vi.json`.

| Field | Definition |
| --- | --- |
| `candidateId` | The entry id, which is also the `editorialRef` and the editorial key (`CSI-v1-…` / `CSI-v2-…`) |
| `entrySha256` | sha256 of the canonical JSON of the profile entry **without** `enabled` |
| `editorialSha256` | sha256 of the canonical JSON of the whole editorial entry. This covers the paragraphs, `conditionNote`, `cautionNote`, `conflictNote`, `attribution`, the labels and the audit fixes. |
| `publicContent` | Exactly what is served: `{ starId, palace, polarity, paragraphs, conditionVi, cautionVi }` (§2.1) |
| `contentDigest` | sha256 of the canonical JSON of `{ schema: "b3.contextual-release-unit/1", candidateId, entrySha256, editorialSha256, publicContent }` |

Canonical JSON is the one in `starContent.js`: keys sorted recursively, no whitespace, UTF-8.

**Consequence.** A change to the text, a note, the attribution, a tree, a label, a locator or a dispute changes the digest. Any of these voids an earlier AI approval (`AI_DIGEST_MISMATCH`), and the candidate is withheld until it is reviewed again.

### 2.1 Public content

| Key | Source | Rule |
| --- | --- | --- |
| `starId` | entry `starId` | A public catalog star id |
| `palace` | entry `palaceRole` | A public function-palace id |
| `polarity` | entry `polarity` | `favourable`, `unfavourable`, `mixed` or `neutral` (from `TRADITIONAL_FAVOURABLE`, `TRADITIONAL_UNFAVOURABLE`, `MIXED`, `TRADITIONAL_NEUTRAL`) |
| `paragraphs` | editorial `paragraphs` | 1 to 8 strings, each at most 4,096 characters, no `<>` or control characters |
| `conditionVi` | editorial `conditionNote` | Required, with the same limits. It states the conditions under which the reading applies. |
| `cautionVi` | editorial `cautionNote` | `null` or a string, with the same limits. It carries the unfavourable counter-readings and the B3 handling, so Rule E is served together with the reading. |

The paragraphs and both notes count together towards the 24,000-character total. The attribution and the `conflictNote` are reviewed through the digest but not served. The attribution is a source citation. The `conflictNote` has no reviewed public role yet (CONTEXTUAL_DTO_PROPOSAL §3).

### 2.2 Derivation

`deriveContextualPacket(profileText, editorialText)` (`backend/src/knowledge/contextualRelease/contextualReleasePolicy.js`) builds the release packet in memory. It is never committed. An entry gets **no unit**, and so is withheld (`RECORD_MISSING`), when any of these holds; the build reports the case as a derivation problem:
- its `editorialRef` is not its own id;
- no editorial entry exists;
- the editorial labels disagree with the entry (`classification`, `polarity`, `publicationRestriction` code, `claimRef`);
- its board verdict is `REJECTED` or `ABSTAIN_INSUFFICIENT_EVIDENCE`.

A missing profile or editorial file withholds every candidate (`PACKET_MISSING`), and so does a malformed one (`PACKET_MALFORMED`). Today all 161 entries derive, with no derivation problem.

## 3. AI verification ledger (release policy V2, reused as is)

The contextual base (`createContextualBase`) supplies only packet reading and record integrity. These check:
- the exact record keys;
- that `recordId` is `contextual-stars-v2.<candidateId>`;
- the public content shape;
- that the digest re-derives from the bound parts.

Everything else is `createAiReleaseEvaluator` of `aiReleasePolicy.js`, unchanged:
- the ledger schema and its entries;
- the AI reviewer registry and owner chain;
- rubric `b3-ai-editorial-rubric/1` and report schema `b3.ai-review-report/1`;
- one review per digest, timestamps and provenance evidence;
- the statuses and every reason code of RELEASE_GOVERNANCE_V2 §9.4.

| File | Role |
| --- | --- |
| `docs/knowledge/releases/contextual-stars-v2/ai-release-ledger.json` | `b3.ai-release-ledger/1`, 161 entries, each with `aiVerification: []` and both statuses `UNRESOLVED`. In the shared schema the record key `starId` holds the **candidate id**. `contentDigest` is the unit digest, `sourceRevision` the `entrySha256` and `editorialVersion` the `editorialSha256`. |
| `docs/knowledge/releases/contextual-stars-v2/ai-reviews/<candidateId>-<digest12>.json` | One immutable report per reviewed digest. None exists. |
| `docs/knowledge/releases/ai-reviewers.json` | The shared registry. It is empty. |

**Regression (Rule G)** runs on every served string: the paragraphs, `conditionVi` and `cautionVi`. The checks are those of RELEASE_GOVERNANCE_V2 §9.3: `REGRESSION_PREDICTION`, including the faithful-longevity exception and the reader-addressed triple, then `REGRESSION_RAW_ID` and `REGRESSION_MARKUP`. All 161 committed units have no hit.

**Tools.** Both take the flag `--library contextual`:
- `scripts/release/prepare-ai-review.mjs --library contextual --star <candidateId>` writes the Git-ignored bundle `.b3/ai-review/contextual/<candidateId>.json`. The bundle holds the exact public content and digest, and the full unit: the entry without `enabled`, and the editorial. It also holds every cited source line, checked against the locator's `lfLineSha256`, the serving rules (§4), the rubric and the report template.
- `scripts/release/record-ai-review.mjs --library contextual <report.json>` validates the report against the current unit digest and the registered profile. It copies the report and appends one decision. It refuses anything invalid.

**Append-only check.** `scripts/release/check-star-ledger.mjs` covers the contextual ledger and its `ai-reviews/` with the same base-anchored rules. It derives the units from the head profile and editorial.

## 4. Serving: chart-scoped, MATCH only

### 4.1 Artifact

`backend/src/knowledge/contextualRelease/contextual-release.v1.json`, written by `node backend/scripts/buildContextualRelease.mjs --write`:

```json
{ "schema": "b3.contextual-release/1", "policy": "b3-release-policy/3", "libraryId": "contextual-stars-v2",
  "contentVersion": "contextual-stars-v2",
  "derivedFrom": { "profileSha256", "editorialSha256", "aiLedgerSha256", "aiReviewersSha256", "reviewersSha256", "reportsSha256" },
  "candidates": [ { "candidateId", "publication": "withheld" }
                | { "candidateId", "publication": "released", "contentDigest", "entrySha256", "editorialSha256", "publicContent", "provenance" } ] }
```

`provenance` is one of the two shapes of RELEASE_GOVERNANCE_V2 §9.2: `unverified` with the fixed `noteVi`, or `authenticated`. The rights status is never written.

`--check` fails when any of these holds:
- the artifact is stale;
- the ledger is out of sync;
- a derivation problem exists;
- an input is reached through a symlink;
- a timestamp is in the future.

`--check` runs in CI (`ci.yml`, backend job). A change to any `derivedFrom` input makes the artifact stale. That includes registering an AI profile, so a registration change runs both `buildStarRelease.mjs --write` and `buildContextualRelease.mjs --write`.

### 4.2 Runtime

`backend/src/knowledge/contextualRelease/contextualReleaseRuntime.js` reads the artifact and the committed, validated profile (`DEFAULT_CONTEXTUAL_PROFILE`), and nothing else. A released item is served only when all of these hold:
1. its keys are exact, its provenance is one of the two shapes and its `publicContent` passes the shape check;
2. the committed profile holds its entry, and `entrySha256(entry)` equals the item's;
3. `starId`, `palace` and `polarity` agree with that entry;
4. the unit digest re-derives.

Anything else is withheld:
- an invalid artifact, a wrong schema, policy, library or version, or an extra key withhold everything;
- a duplicated candidate withholds that candidate.

**Imports.** The runtime imports the entry evaluator (`contextualProfile.js`), its leaves, the condition engine and the snapshot helper. It never imports the resolver, the quality linter, the preview, the profile generator or any release evaluator. Two tests pin this:
- `backendHardening.test.mjs` pins the exact import lines;
- `contextualResolver.test.mjs` walks the import graph from the server, `app.js` and every route.

### 4.3 What a chart returns

For each released candidate X, on the server-cast, normalized chart:

1. **X must MATCH.** Its condition is MATCH and its exclusion is not MATCH. `UNRESOLVED` is never served, and neither is `EXCLUDED` or `NO_MATCH`.
2. **Anchor.** `star_present(X.palace, X.star)` must be MATCH.
3. **No silent side-picking.** Take every other entry Y of the same palace and star, released or not, evaluated as if enabled from the whole committed profile. Y is *related* to X when:
   - Y shares X's non-null `mutualExclusionGroup`;
   - or X and Y have opposite valence (FAVOURABLE against UNFAVOURABLE);
   - or either declares a dispute `against` the other;
   - or they share a non-null `scope`.

   If any related Y is MATCH or UNRESOLVED, X is not served. The one exception: X has an integer `precedence` strictly lower than every such Y's. This is the public form of the resolver's `REPORT_BOTH_WITH_CONFLICT` rule: no content when both sides apply or may apply.

The served list is sorted by function-palace order, then by star id. On the test cohort with every candidate fixture-approved, 209 matching candidates are served and 19 are withheld by a related peer. A differential test checks every candidate on every cohort chart against the internal resolver's as-if-enabled results.

### 4.4 Endpoint

`POST /api/contextual-interpretations`. The body is the same birth input as `POST /api/charts/generate`, checked by the same validator. The server casts the chart itself; a client-supplied chart is ignored.

```json
{ "schema": "b3.public-contextual/1", "availability": "none_released" | "released",
  "interpretations": [ { "starId", "palace", "polarity", "paragraphs", "conditionVi", "cautionVi",
                          "provenance": { "sourceAuthentication": "unverified", "noteVi": "…" } } ] }
```

While nothing is released the response is the constant `none_released` body with an empty list, and no chart is cast. Full status matrix: [PUBLIC_API_CONTRACT_V1 §14](../engineering/PUBLIC_API_CONTRACT_V1.md).

## 5. Workflow (release policy V2, revision 3: no ruleset precondition, OD-P2-01)

0. A registered AI reviewer profile (default Claude Opus, tier `default`; RELEASE_GOVERNANCE_V2 "Revision 3") is added in its own change, as an owner record or a delegated registration under OD-P2-02. A branch ruleset is still recommended, but it is no longer a precondition. In that change, run `buildStarRelease.mjs --write` **and** `buildContextualRelease.mjs --write`. Registration alone releases nothing.
1. `node scripts/release/prepare-ai-review.mjs --library contextual --star <candidateId>`.
2. The registered AI reviewer (default Claude Opus; Fable on escalation) reviews the bundle in a separate session and returns a `b3.ai-review-report/1` report with `provenanceEvidence`. It adds `escalationReason` when an escalation-tier profile reviewed it.
3. `node scripts/release/record-ai-review.mjs --library contextual <report.json>`, in its own pull request that names the review session.
4. `node backend/scripts/buildContextualRelease.mjs --write`, then `--check`, then commit. A candidate that passes is released automatically (OD-REL-02), and both commands print a `WARNING … is RELEASED` line for it.
5. The frontend renders it only after the Codex handoff is merged.

## 6. Files

| Part | Location |
| --- | --- |
| Unit, digest and public shape (pure) | `backend/src/knowledge/contextualRelease/contextualContent.js` |
| Derivation and V2 evaluator (build time) | `backend/src/knowledge/contextualRelease/contextualReleasePolicy.js` |
| Artifact | `backend/src/knowledge/contextualRelease/contextual-release.v1.json` |
| Runtime | `backend/src/knowledge/contextualRelease/contextualReleaseRuntime.js` |
| Route | `backend/src/routes/contextualRoutes.js`, mounted in `backend/src/app.js` (test seam `contextualRelease`) |
| Build | `backend/scripts/buildContextualRelease.mjs` (report, `--write`, `--check`, `--sync-ledger`) |
| Ledger | `docs/knowledge/releases/contextual-stars-v2/ai-release-ledger.json` |
| Tests | `backend/test/contextualRelease.test.mjs`, `backend/test/contextualRoutes.integration.test.mjs`, the contextual cases in `scripts/release/ai-review-tools.test.mjs` and `check-star-ledger.test.mjs`, and the updated guards in `backendHardening.test.mjs` and `contextualResolver.test.mjs` |

## 7. Known limits

- **Disputes against claims.** A dispute whose `against` is a claim or a `DE-P` id has no public peer: claims are never served. Such a dispute is left to the reviewer (`disputes_and_gaps`). The served text must state the disagreement, or the review fails.
- **The editorial file is research input.** It is not in the runtime image (`.dockerignore`). Only the artifact copies the released text, so the image never holds unreleased text.
- **The committed profile is validated at import.** An invalid profile throws at server start; it does not fail closed. The profile is generated, and `buildContextualProfile.mjs --check` and its tests keep it valid in CI.
- **Coarse peer rule.** An UNRESOLVED opposite-valence peer withholds a matching candidate. On real charts this can withhold readings whose counter-reading depends on brightness (always UNRESOLVED, decision v1-018). Relaxing this is an owner decision.
