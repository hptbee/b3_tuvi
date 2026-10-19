# Knowledge-to-runtime architecture

Status: Sprint 1 (data foundation) and Sprint 2 (knowledge projection) are implemented. Sprint 3 (public API redesign) has not started. The projection contract is in [KNOWLEDGE_PROJECTION_CONTRACT.md](KNOWLEDGE_PROJECTION_CONTRACT.md); current counts are in [KNOWLEDGE_INTEGRATION_STATUS.md](KNOWLEDGE_INTEGRATION_STATUS.md).

## 1. Layers

```mermaid
flowchart LR
  A["A. Research source<br/>knowledge-records.json, passages,<br/>sources.json, claims registry<br/>(frozen by research CI)"]
  V["Validation<br/>path safety, frozen hash,<br/>index ↔ record consistency,<br/>source/edition registry"]
  B["B. Normalized knowledge<br/>normalizeRecord.js<br/>(provenance, profile, conflicts;<br/>no prose)"]
  C["C. Release eligibility<br/>releasePolicy.js<br/>(fail-closed, per intended use)"]
  D["D. Runtime projection<br/>research-projection.v1.json<br/>(research_only, digest)"]
  R["Runtime consumer<br/>none in Sprint 2;<br/>publicEligibleEntries() is the only gate"]
  L["Legacy meanings<br/>legacy-*.v1.json → SQLite<br/>→ GET /api/meanings/*"]
  A --> V --> B --> C --> D -.-> R
  L --> R2["Existing public meaning API<br/>(unchanged behaviour)"]
```

| Layer | Where | Implemented now | Reserved for later |
| --- | --- | --- | --- |
| A. Research source | `docs/knowledge/research/**`, `docs/knowledge/sources.json`, `docs/knowledge/interpretation-claims.json` | Read-only; integrity from the existing frozen-hash mechanism | — |
| B. Normalized knowledge | `backend/src/knowledge/projection/normalizeRecord.js` | Subject IDs, sources and locators, school/profile, relations, verification layers, prose counts only | Structured conditions need a research-defined grammar; none is inferred from prose |
| C. Release eligibility | `backend/src/knowledge/projection/releasePolicy.js` | Four intended uses; only existing repo vocabulary; unknown values denied | Any granting value requires a recorded policy decision |
| D. Runtime projection | `backend/data/knowledge/research-projection.v1.json` (gitignored), built by `npm run knowledge:project --prefix backend` | Deterministic, validated, atomic, `--check` mode | Public consumers (Sprint 3) must go through `publicEligibleEntries()` |
| Legacy meanings | `backend/src/data/meanings/legacy-*.v1.json` → SQLite `stars`/`palaces` | Versioned JSON, validated, transactional idempotent seed | Replacing legacy prose with released research is a Sprint 3+ product decision |

Legacy reference text and research knowledge are separate lines. Neither feeds the other.

## 2. Data-source audit (S1.1)

Consumers were found by searching code, `package.json` scripts, tests, CI and docs. "Authoritative" means the owner of that behaviour; "derived" means it is computed from another source.

| Source | Owner / role | Runtime consumers | Research consumers | Authoritative or derived | Status |
| --- | --- | --- | --- | --- | --- |
| `data/starStatus.json` | Engine brightness table (T1 §3 profile per wave-2 research) | `tuviRules.mjs` | test `sourcePalaceInterpretation` | Authoritative for runtime brightness | Unchanged. The provenance label in `tuviRules.mjs` still says "Toàn Thư" (see §5) |
| `tuviRing.json`, `phuRing.json`, `tsArray.json`, `bsArray.json`, `locMap.json`, `khoiMap.json`, `vietMap.json`, `NAP_AM_MAP.json` | Placement tables | `tuviRules.mjs` | `placement.tables` test | Authoritative | Unchanged |
| `tuHoaMap.json` | Year-stem Tứ Hóa | `tuviRules.mjs`, `normalizeChart.js`, `time/modernMajor.js`, mutagen binding | tests | Authoritative | Unchanged |
| `combinations.json`, `formulaV1.mjs`, `rulesV2.json` | Formation catalog and formulas | `combinationRoutes.js`, `combinationMatch.js`, `combinationPublic.js`, pipeline | coverage report, tests | Authoritative | Unchanged. PR #88 public prose withholding is intact |
| `scripts/seedCombinations.js` | Seeds `combinations` table | `npm run db:combinations` | — | Derived from `combinations.json` | Unchanged |
| `scripts/migrate.js` (before) | DB init + 19 star and 13 palace texts + seed | `npm run db:seed` | — | Was the only authoritative legacy content | Content moved to `data/meanings/`; now a thin CLI |
| `scripts/seed.js` (before) | Second seed with divergent texts (Tử Vi had 12 palace texts) | none: not in npm scripts, tests, CI or docs except an archived report | — | Not authoritative. Running it after `db:seed` blanked element, group, rules, `life_aspect` and `keywords` | Deleted (owner decision: no legacy entry points). The old text remains in git history at 30c439a |
| `data/stars.json` (3 stars), `data/palaces.json` | Sample stubs | none (no import anywhere) | — | Not authoritative | Deleted (archived reports describe it as a stub) |
| `engine/constants.js` `STAR_COLORS`, `CUNG_CHUC` | UI colour and chart palace labels in clockwise order; the catalog's star list | Engine (`tuviRules.mjs` assigns `cungName` from `CUNG_CHUC`), catalog, frontend copy | — | Authoritative for the star list and label order | Unchanged; a test asserts `CUNG_CHUC` and `palaceCatalog` hold the same 12 labels |
| `engine/starCatalog.js` | `starId`, category, element | `normalizeChart`, `validateKnowledge`, legacy content validator, projection | — | Derived: star list from `STAR_COLORS`, element from legacy content | Hand-copied element map removed |
| `engine/palaceCatalog.js` (new) | `palaceId`, chart label, canonical name, Thân overlay | `normalizeChart`, pipeline, `validateKnowledge`, meaning route, legacy content, projection | research IDs match | Authoritative for palace identity | Replaces 4 duplicates |
| SQLite `stars`, `palaces` | Legacy meaning store | `routes/meaningRoutes.js` | — | Derived from `data/meanings/` | Schema unchanged (version 1) |
| SQLite `combinations`, `horoscopes` | Catalog cache, saved charts | combination and chart routes | — | — | Untouched |
| `KNOWLEDGE_RECORD_INDEX.json` + `knowledge-records.json` | Canonical research records | none before; now the projection builder (research-only) | research CI | Authoritative (records frozen; the index is rebuilt by its pinned tool) | Ingested read-only |
| `interpretation-claims.json` | 14 internal claims, release withheld | pipeline, `eligibility.js`, internal slice | research CI pins | Authoritative | Read-only; release state projected without wording |
| Wave 2 JSON (`FORMATION_EVIDENCE_DELTA`, `SUPPORTING_STAR_INVENTORY`, …) | Supplementary research | none | Wave 2 integrity CI | Authoritative as research only | Recognized but not ingested (no adapter) |

## 3. Identity (S1.2)

- **Stars.** The existing `starCatalog.js` (IDs from `STAR_COLORS` names) is kept. Research `subject.starId` values are all catalog IDs (tested). Spelling aliases stay in the single `starNames.js` map. Only Hỏa tinh/Linh tinh and Tả Phụ→Tả Phù are aliases.
  - Thiên Diêu/Thiên Riêu: the engine emits Thiên Diêu; Riêu is not normalized, pending a naming decision.
  - Thiên Không and Địa Không remain distinct stars.
  - Tràng/Trường Sinh and Hỉ/Hỷ Thần: not aliased, because the engine uses one spelling and the only other spelling found is in frontend test fixtures.
- **Palaces.** `palaceCatalog.js` defines 12 function palaces (`menh` … `huynh_de`, the same IDs used in research records) and Thân as an `overlay` entry that is never a function palace.
  - Branch position (Tí…Hợi, box index 1–12) is a separate dimension and is not part of palace identity.
  - Lookup is case-insensitive over the canonical name (e.g. "Phụ Mẫu") and the chart label (e.g. "PHỤ MẪU"). No other aliases were added.
- **Unresolved differences** (documented, not changed):
  - The frontend `structuredAnalysisContract.js` keeps its own ID→label map in lower-case style ("Phụ mẫu"), and `frontend/src/engine/constants.js` is a copy of the backend constants. The frontend is a separate package; "single registry" applies within the backend.
  - The legacy DB column `group_name` uses `hoa_tinh` for the four Hóa; the catalog category uses `tu_hoa`. Both are kept for compatibility.

## 4. Legacy seed migration (S1.3–S1.5)

- **Content.**
  - `legacy-stars.v1.json` and `legacy-palaces.v1.json` were extracted programmatically from the arrays in `migrate.js` (git blob `c7d7f37f`), so no text was retyped.
  - Header fields: `schemaVersion`, `contentVersion`, `contentOrigin: legacy_application_seed`, `provenance.historicalSourceReferences: none_established` and `verification.status: legacy_unverified`, with `expertVerified: false`. The validator rejects any other value for these.
  - Palace keys are stored as `palaceId`. Seeding maps them back to the legacy keys ("Phụ Mẫu"), so stored rows are unchanged.
- **Seeder.**
  - `seedLegacyMeanings()` validates first, then upserts inside one `BEGIN IMMEDIATE` transaction and rolls back on any error.
  - Unchanged rows are skipped, so repeat runs touch nothing.
  - It never deletes. Rows not in the seed (user-added stars or palaces, horoscopes, combinations) are not touched.
  - It records `schema_meta.legacy_meanings_content = {"stars":1,"palaces":1}`. This is an additive key/value; the schema version stays `1`, and an unsupported schema version is still refused.
- **Command.** `npm run db:seed --prefix backend` is unchanged. `SQLITE_PATH` still selects the file.
- **Existing databases.** No migration is needed. Seeding an existing DB refreshes seeded rows to v1 content and leaves everything else.
  - A DB previously damaged by the old `seed.js` (blank element, group, rules, `life_aspect`, `keywords`) is repaired by `db:seed`.
  - Local edits to the 19 seeded star rows or 13 palace rows are overwritten, as before.
- **Parity evidence.**
  - Fresh-DB and existing-DB seeds produce the same canonical row digest (`58a4d727…`) as the original `migrate.js`.
  - 1,919 star/palace meaning responses equal the pre-refactor route (`backend/test/meaningRouteCompat.integration.test.mjs`).
  - Chart generation and natal engine tests pass unchanged.
- **Route change.** `meaningRoutes.js` now derives its palace-key table from `palaceCatalog`, using the same capitalise-then-map rule, so the output is identical for every input. Palace-meaning lookup uses an own-property check, so `__proto__`-style inputs keep the old fallback text (found in review). The star-name suffix stripping is unchanged.

## 5. Cross-cutting data-quality findings

| Finding | Evidence | Classification | Action |
| --- | --- | --- | --- |
| Palace function IDs duplicated in 4 backend places plus a route map | `normalizeChart.js`, `pipeline.js`, `validateKnowledge.js`, `meaningRoutes.js` (at 30c439a) | CONFIRMED_ENGINEERING_DUPLICATION | Fixed: `palaceCatalog.js` |
| Star element copied from `migrate.js` into `starCatalog.js` | `SEEDED_ELEMENT` (at 30c439a) | CONFIRMED_ENGINEERING_DUPLICATION | Fixed: derived from `legacy-stars.v1.json` |
| Three divergent legacy seeds (`migrate.js`, `seed.js`, `stars.json`/`palaces.json`); `seed.js` blanked columns | audit in §2 | CONFIRMED_ENGINEERING_DUPLICATION; the blanking is a CONFIRMED_RUNTIME_DATA_BUG risk if run | Fixed: one content source; `seed.js` and the stubs deleted |
| Thiên Lương: UI colour Mộc vs seeded element Thổ | `constants.js:28` colour; `legacy-stars.v1.json` element | PRESENTATION_INCONSISTENCY / RESEARCH_UNRESOLVED | Not changed: the colour is not an element claim; choosing a historical element needs authorization |
| Tham Lang: seeded element "Mộc", text "thuộc Mộc (Thủy)", colour Thủy | legacy content, `constants.js:27` | SOURCE_PROFILE_VARIANT / PRESENTATION_INCONSISTENCY | Not changed |
| Hóa group `hoa_tinh` (DB) vs `tu_hoa` (catalog) | legacy content, `starCatalog.js` | LEGACY_COMPATIBILITY_REQUIRED | Kept; documented |
| Runtime brightness labelled "Toàn Thư" but equal to T1 §3 | `tuviRules.mjs` comment; Wave 2 H-B1 | Outdated runtime provenance label (RESEARCH_UNRESOLVED for the table choice) | Not changed (no brightness change in this scope) |
| Frontend fixtures use "Tràng Sinh" and "Tý"; engine emits "Trường Sinh" and "Tí" | `PalaceBox.test.jsx`, `TuViChart.test.jsx` | PRESENTATION_INCONSISTENCY (test-only) | Reported |
| Wave 2 inventory says aliases live in `starCatalog.js`; they are in `starNames.js` | `SUPPORTING_STAR_INVENTORY.json` `meta.spellingVariants` | Stale research note (frozen file) | Reported only; frozen research is not edited |
| Root ad-hoc scripts (`check_db.mjs`, `checkMinor.js`, `debug_chart.mjs`, `test.js`, `test_user_chart.mjs`) | no references | Unused | Reported; out of scope |
| Legacy meanings vs research | legacy texts have no source; research records are all `publicRelease: withheld_closed` | Semantic mismatch by design | Kept separate; legacy remains the public lookup under the existing policy |
| Most minor stars return "Chưa có dữ liệu hồ sơ" | only 19 stars seeded | Remaining content gap | Unchanged fallback |
| Engine element data now sourced from content labelled `legacy_unverified` | `starCatalog.js` reads `legacy-stars.v1.json` | LEGACY_COMPATIBILITY_REQUIRED | Values pinned by `legacyMeaningContent.test.mjs` to the pre-refactor map, so a content edit cannot silently change chart output |

## 6. Storage decision (Sprint 2)

The projection is a **versioned generated JSON file, rebuilt on demand and gitignored** (`backend/data/knowledge/`). It is not committed, and it is not stored in SQLite.

| Option | Assessment |
| --- | --- |
| Committed JSON | Diffable, but every research batch would then require a backend regeneration commit, coupling research PRs to engineering CI. About 800 KB of churn per batch. |
| SQLite | Would duplicate the corpus next to public meanings with no consumer, and would need a migration. Rejected for Sprint 2. |
| Generated JSON (chosen) | Deterministic from frozen inputs with recorded input digests. `knowledge:project:check` rebuilds twice and compares with an artifact if present. Tests build it from the live corpus on every run, so a malformed research addition fails backend CI, while a well-formed one passes with no code change. |

Rebuild: `npm run knowledge:project --prefix backend`. Verify: `npm run knowledge:project:check --prefix backend`. Building never touches SQLite.

**Trust.** Without a base commit, frozen-hash trust comes from the working tree: it catches accidental edits but is self-attested (a planted `evidence.json` can vouch for an edited file), and the artifact is labelled `working_tree_self_attested`. With `--trust-base <commit>` (or `RESEARCH_CI_BASE`) trust is taken from that commit exactly as research CI does (`base_anchored`). The public gate refuses any artifact that is not base-anchored. Research CI remains the authority on research integrity.

## 7. Adding future research (Wave 3+)

1. A new batch whose records follow the existing record contract enters `KNOWLEDGE_RECORD_INDEX.json` through the existing pinned refresh tool and freeze procedure. The projection picks it up with no code change (tested with an additive fixture batch).
2. Any other artifact type (formation evidence, supporting-star inventories, transcriptions, proposals) is not read. Supporting it requires a new entry in `packetRegistry.js` with a validated adapter, a version, and tests, plus a documented contract.
3. Granting runtime or public permission requires a recorded policy decision that adds granting vocabulary to `releasePolicy.js` with documentation and tests. Data can never grant it.
4. `RECOGNIZED_UNADAPTED` in `packetRegistry.js` lists Wave 2 artifacts only (a test checks that they exist). Wave 3 artifacts should be added there, or given adapters, when Wave 3 merges; until then they are simply not read.
