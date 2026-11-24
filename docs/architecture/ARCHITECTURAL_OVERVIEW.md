# System architecture — b3_tuvi

This is the system map. [CURRENT_STATUS](../planning/CURRENT_STATUS.md) owns current Tử Vi status and release gates; [canonical sources](../engineering/meta/CANONICAL_SOURCES.md) assigns the other documentation owners.

## Request and data flow

1. React 19 / Vite renders the form and chart views. `frontend/src/App.jsx` manages routing, submitted input and request cancellation; `apiBase.js` selects the API base.
2. `POST /api/charts/generate` enters Express through `backend/src/app.js`, then `routes/chartRoutes.js`. `engine/chartInput.js` validates the payload against `calendar/b3Range.js`.
3. Calendar V4 `calendar/b3Calendar.js` applies `b3-vietnamese-utc7/v1`, supported civil dates 1960-01-01 through 2199-12-31. It uses the unchanged legacy converter plus a generated override table. See [calendar conventions](../tuvi/ENGINE_CALENDAR_CONVENTIONS.md); the product UTC+7 convention is distinct from historical civil-time evidence.
4. `engine/tuviRules.mjs` calculates placements; `normalizeChart.js`, `starCatalog.js` and `palaceCatalog.js` build stable identities. `chartQuery.js` / `palaceRelation.js` provide structural relationships. [Chart domain model](CHART_DOMAIN_MODEL.md) owns the normalized schema.
5. The response includes `lunarInfo`, `tuviInfo`, `normalizedChart` and additive public `calendar` metadata. The chart UI provides explorer, focused and continuous reading views. The API does not persist birth input.

## Runtime and research boundaries

- Formula V1 (`backend/src/data/formulaV1.mjs`, called by `combinationMatch.js`) is the runtime structural matcher. `rulesV2.json` / `ruleEngine.js` are historical research machinery, not the default matcher. The [Sprint 9 specification](../archive/sprints/tuvi/sprint-9/SPRINT_9_FINAL_FORMULA_SPEC.md) remains at its pinned path.
- The internal interpretation pipeline evaluates source-bound claims. Public `/analyze` and `/ask` use an allowlist DTO (`backend/src/interpretation/publicAnalysis.js`); internal claim identities, source details and prose are withheld. [Public security contract](../engineering/PUBLIC_API_SECURITY.md) defines this projection boundary.
- Internal semantic evaluation (`backend/src/knowledge/semantics/`) and opt-in classical Đại hạn (`backend/src/time/classicalMajor.js`) do not become public diagnostic or fortune routes. Modern placement-only time profiles have separate contracts.
- `docs/knowledge/` holds source identities, passages, decisions and review evidence. Some JSON is runtime-loaded; other artifacts remain research-only. [Path-sensitive files](../engineering/meta/PATH_SENSITIVE_FILES.md) describes consumers. Software tests do not grant research or public approval.
- Public star and contextual V3 knowledge endpoints serve digest-bound, authority-verified `RELEASED` artifacts across the [Four-layer architecture contract](../tuvi/FOUR_LAYER_ARCHITECTURE_CONTRACT.md) (14/14 main-star general records, 79/79 supporting-star general records, V3 major-star contextual cells, and V3 `SUPCTX` `AUTHORITY_V2` S1–S3 cells; live counts tracked in [CURRENT_STATUS](../planning/CURRENT_STATUS.md)). Publication follows [Release governance V2](../tuvi/RELEASE_GOVERNANCE_V2.md) (registered AI editorial verification plus regression validation). Frontend contracts/handoffs retain their stable paths.
- `backend/src/ai/narrator.js` returns `text: null`. Structured JSON is not authorization to generate public interpretation.

## Storage and privacy

SQLite (`backend/src/db/sqlite.js`, `repositories.js`) contains legacy seeded star/palace data and historical schema. Chart generation does not insert birth inputs. Historical rows are not deleted by chart generation. Public meanings routes return 403 `INTERPRETATION_WITHHELD`, independent of SQLite seeding. Combination routes read JSON, not the SQLite seed table.

Research projection is generated, gitignored and research-only; see [projection contract](../engineering/KNOWLEDGE_PROJECTION_CONTRACT.md). Public logs use constant route templates; birth inputs must not be logged or persisted.

## Engineering entry points

[Public API contract](../engineering/PUBLIC_API_CONTRACT_V1.md) retains its stable path. Use [CURRENT_STATUS](../planning/CURRENT_STATUS.md) for current merged availability and [THREE_ANTI_KNOWLEDGE_ACTIVATION](../planning/THREE_ANTI_KNOWLEDGE_ACTIVATION.md) for active Anti 1 / Anti 2 / Anti 3 workflow coordination. [Backend guide](../../backend/README.md) and [frontend guide](../../frontend/README.md) cover local commands; [test strategy](../engineering/quality/TEST_STRATEGY.md), [CI routing](../engineering/CI_OPTIMIZATION.md) and [deployment guide](../engineering/DEPLOYMENT.md) own their respective procedures. Container packaging is not evidence of a production deployment.
