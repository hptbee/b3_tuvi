# Backend API — b3_tuvi

Node.js / Express, ES modules, Node 22+ (`node:sqlite`). Chart generation is stateless: birth inputs are not stored. SQLite supports historical schema and legacy seeded data; public meanings remain withheld regardless of seed state.

## Local development

```bash
npm ci
npm run dev
```

Optional legacy seed: `npm run db:seed`. Combination matching reads JSON and needs no SQLite seed. `npm run knowledge:project:check` checks the research-only projection.

## Navigation

- [System architecture](../docs/architecture/ARCHITECTURAL_OVERVIEW.md): request flow, storage and module boundaries.
- [Current status](../docs/planning/CURRENT_STATUS.md): current capabilities and independent release gates; plans in [MASTER_ROADMAP](../docs/planning/MASTER_ROADMAP.md).
- [Public API contract](../docs/engineering/PUBLIC_API_CONTRACT_V1.md) and [security](../docs/engineering/PUBLIC_API_SECURITY.md): stable contract paths; concurrent API owner reconciles older status text.
- [Calendar conventions](../docs/tuvi/ENGINE_CALENDAR_CONVENTIONS.md): Calendar V4 product range and UTC+7 convention.
- [Test strategy](../docs/engineering/quality/TEST_STRATEGY.md): unit first, then focused integration. `npm run test:unit`, `npm run test:integration`, `npm run test:ci` (coverage floors).

## Route boundaries

`POST /api/charts/generate` calculates without storing input. `/api/combinations` serves structural matching with interpretation withheld. `/api/interpretations/analyze` and `/ask` project public structural data; internal claim/source/prose fields do not leave the server. All `/api/meanings/*` routes return 403 `INTERPRETATION_WITHHELD`. Merged #173 mounts `GET /api/stars` and `GET /api/stars/:starId`; all 14 known stars return withheld envelopes.

`src/app.js` owns route mounting and middleware; `src/engine/` owns placements, `src/calendar/` product calendar conversion, `src/knowledge/` research/runtime gates, `src/time/` placement profiles and internal time context. Do not expose internal diagnostic runners for test convenience.
