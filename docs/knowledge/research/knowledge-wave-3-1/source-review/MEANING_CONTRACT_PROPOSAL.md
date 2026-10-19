# Source-backed meaning contract: schema proposal (Track C, Phase 1)

This is a schema-level proposal only. It drafts no public text, replaces no content and authorizes nothing. Codex owns any implementation. The status values are: ENGINEERING_READY NO, RUNTIME_CHANGE_AUTHORIZED NO, PUBLIC_RELEASE_ALLOWED NO.

It was aligned with the tree after origin/main c687009 (PR #91, #92) and revised in Phase 2. The proposal adds only what the current code lacks, and it adds no release gate.

## 1. What already exists (not re-proposed)

| Concern | Existing mechanism | Locator |
| --- | --- | --- |
| Versioned legacy store with a header | `schemaVersion`, `contentVersion`, `contentOrigin`, `provenance`, `verification`, `release` | `backend/src/data/meanings/legacy-stars.v1.json:2-19` |
| No invented attribution | The header must keep `historicalSourceReferences: none_established`, `legacy_unverified`, `expertVerified: false`, `sourceReview: not_executed` and `legacy_public_reference` | `backend/src/db/legacyMeaningContent.js:36-46` |
| Strict star/palace schema; palace keys are catalog ids | `exactKeys`, `getPalaceById(...).kind === 'function'` | `backend/src/db/legacyMeaningContent.js:48-78` |
| Deterministic, idempotent seed; content version recorded | `seedLegacyMeanings`, `schema_meta.legacy_meanings_content` | `backend/src/db/legacyMeaningSeed.js:45-65` |
| Fail-closed release evaluation for research records and claims | `evaluateRecordRelease`, `evaluateClaimRelease`; unknown status → deny; no grants for records | `backend/src/knowledge/projection/releasePolicy.js:18-31, 40-79, 88-122` |
| Normalisation that keeps provenance, school and profile, and never copies prose or infers conditions from it | Layer B | `backend/src/knowledge/projection/normalizeRecord.js:1-4` |
| Explicit packet registry; new packets need an adapter and a test | `PACKET_REGISTRY`, `PACKET_REGISTRY_V2` | `backend/src/knowledge/projection/packetRegistry.js:1-30` |
| Profile-compatible, review-gated meaning lookup (numerology) | `getMeaning(..., { profileId, profileVersion, locale })` → `meaningStatus: withheld` with a reason | `backend/src/numerology/content.js:74-79` |

The proposal reuses these mechanisms. It adds no new release vocabulary, because `RECORD_GRANTS` stays empty until the owner records a policy decision (`releasePolicy.js:26-31`).

## 2. Gaps the audit found that the current code does not cover

| # | Gap | Evidence |
| --- | --- | --- |
| G1 | Provenance and verification exist only per file. No entry or statement records whether a source supports it, contradicts it or is silent (LEGACY_MEANING_AUDIT, after Phase 2: 31 LEGACY_UNATTRIBUTED, 29 INSUFFICIENT_EVIDENCE and 7 HUMAN_REVIEW_REQUIRED among 178 current statements; 0 CONTRADICTED after the uniform rules R1–R4). | `legacy-stars.v1.json:5-15` |
| G2 | Entries cannot express conditions. 40 statements are SOURCE_SUPPORTED_WITH_CONDITIONS, but the omitted conditions (brightness, co-host, sát, sex, palace scope) have no field. | `legacyMeaningContent.js:20` (STAR_KEYS) |
| G3 | The default text is served as a palace reading ("Tại cung X: …") for 139 of 168 cells, although a palace-specific canonical record exists for 138 of them. | `backend/src/routes/meaningRoutes.js:45-48` |
| G4 | The API response is `{text}` only. Header metadata (contentVersion, verification, channel) never reaches the client. | `meaningRoutes.js:42, 47` |
| G5 | The 6 statements in `rules` (brightness descriptions and one outcome clause) are SCHOOL_SPECIFIC, INSUFFICIENT_EVIDENCE, HUMAN_REVIEW_REQUIRED or WITH_CONDITIONS, and have no profile identity. They are stored but not served. | `legacy-stars.v1.json:36, 73`; audit TV-23, TV-24, TD-15–TD-18 |
| G6 | Content kind is not recorded. Trait, relative, health and career statements are served inside the user's chart (`TuViChart.jsx:41-43`), while the research corpus withholds personalised interpretation. | audit `publicVsPersonal` |
| G7 | The projection does not know the legacy store, so nothing links a legacy cell to its canonical records or claims. | `packetRegistry.js:10-30` |

## 3. Proposed schema additions

All fields are additive and optional for `contentVersion` 1. A new `schemaVersion` would make them required.

### 3.1 Per entry (inside `palaceMeanings.<id>` or a parallel `entryMeta.<id>`)

| Field | Type / values | Purpose |
| --- | --- | --- |
| `entryScope` | `star_general` \| `star_in_palace` | Closes G3. `default` is `star_general` and must never be framed as `star_in_palace`. |
| `contentKind` | `STAR_SYMBOLISM` \| `TRAIT_DESCRIPTION` \| `LIFE_OUTCOME` \| `CAREER_MAPPING` \| `RELATIVE_DESCRIPTION` \| `HEALTH` \| `BRIGHTNESS_RULE` (one value per statement) | Closes G6. It is descriptive metadata only: it creates no release gate and no release dimension. Release stays with the existing evaluators (§4); the owner may use the field when deciding HW31-C-01. |
| `statements[]` | `{ statementId, span: [start, end] (character offsets into the existing text), auditRef }` | Closes G1 without copying or rewriting text. `auditRef` points to `LEGACY_MEANING_AUDIT.json` (`statementId`). |
| `sourceSupport` | the seven audit classes | Closes G1. It is data from research and is never set by the seed. |
| `conditionsOmitted` | boolean, plus `conditionRefs[]` | Closes G2. A ref names a structured predicate id from an accepted specification. No prose is parsed (same rule as `normalizeRecord.js:3-4`). Until a ref exists, `conditionsOmitted: true` is the only allowed value for SOURCE_SUPPORTED_WITH_CONDITIONS. |
| `researchRefs[]` | `{ cellId: "<palaceId>:<starId>", recordIds[], claimIds[] }` | Closes G7. Resolved against the projection, never against the canonical index directly. |
| `reviewStatus` | `legacy_unverified` (only value now) \| `research_classified` \| `human_reviewed` | Per-entry state, distinct from the file header. `human_reviewed` requires the HW31-C decision id. |

### 3.2 Profile scoping (closes G5)

| Field | Values |
| --- | --- |
| `profileScope` | `null` (profile-independent symbolism) or `{ profileId, brightnessTable, tuHoaRow }`. Example: the Thái Dương `rules` match T1 only (BRIGHTNESS_SOURCE_MATRIX.md:204). |
| `unreachableUnder` | A list of profile ids under which the entry's condition cannot occur. Example: Tử Vi "Hãm Địa" under T1/H1/V1, while the 全書 has the weak grade 閑宮 at 子辰亥 (audit TV-24, HW31-C-12). |

### 3.3 Response envelope (closes G4; additive, backward-compatible)

The response keeps `text` and adds `meta: { contentVersion, schemaVersion, verificationStatus, releaseChannel, entryScope, palaceSpecific: boolean }`. No condition or interpretation is added to the response.

## 4. Release (no new gate)

- **Legacy channel.** `legacy_public_reference` is a compatibility policy (`legacy-stars.v1.json:16-19`), not a research grant. The proposal does not change it. Whether LEGACY_UNATTRIBUTED and INSUFFICIENT_EVIDENCE statements, or the TRAIT, RELATIVE and HEALTH kinds, may stay on that channel in a personal-chart context is an owner decision (HW31-C-01).
- **Research-derived entries.** Any future entry built from research must pass the existing `evaluateRecordRelease` / `evaluateClaimRelease` for `public_interpretation` (`releasePolicy.js:40-122`). No separate evaluator is proposed. While `RECORD_GRANTS` is empty, every such entry is denied, which is the intended fail-closed result.
- **Never mixed.** An entry is either `legacy_unverified` or research-derived. Text from one channel is never merged into the other. This mirrors `CONTRADICTORY_ELIGIBILITY` (`releasePolicy.js:67, 106`).
- `expertVerified` stays false. SOURCE_VERIFIED is not used for any W1 reading.

## 5. Out of scope

- No replacement text, summaries or rewording of any legacy entry.
- No change to engines, brightness, `formulaV1`, `rulesV2`, the SQLite schema, the routes or the seed.
- No new release-permission values.
