# Frontend — b3_tuvi

React 19, React Router and Vite. `src/App.jsx` owns routing, submitted chart input and request lifecycle; `src/apiBase.js` selects `VITE_API_BASE_URL`. Product code calls backend APIs; backend imports in tests do not make frontend code an independent calculation oracle.

## Local development and validation

```bash
npm ci
npm run dev
```

Run `npm run lint`, `npm run test:ci` and `npm run build` for the frontend CI scope. Browser E2E requires a specific browser-only risk; follow the [test strategy](../docs/engineering/quality/TEST_STRATEGY.md).

## Product and implementation entry points

- [Current status](../docs/planning/CURRENT_STATUS.md): sole current capability/release status owner; plans in [MASTER_ROADMAP](../docs/planning/MASTER_ROADMAP.md).
- [System architecture](../docs/architecture/ARCHITECTURAL_OVERVIEW.md): server/client boundaries.
- `src/components/TuViChart.jsx`: chart explorer, focused and continuous reading modes; Star Meaning and Star Explorer presentation.
- `src/tuvi/starKnowledge.js`: validated, fail-closed transport. An absent endpoint means withheld; a frontend integration does not create a public backend API.
- `src/numerology/`: separate numerology flow; [implementation status](../docs/numerology/IMPLEMENTATION_STATUS.md).

## Historical reports

Completed frontend [V4](../docs/archive/sprints/frontend/FRONTEND_V4_REPORT.md), [V5](../docs/archive/sprints/frontend/FRONTEND_V5_REPORT.md), [V6](../docs/archive/sprints/frontend/FRONTEND_V6_REPORT.md) and [Calendar V4](../docs/archive/sprints/frontend/FRONTEND_CALENDAR_V4_REPORT.md) reports are archived with original evidence. [Star Meaning](STAR_MEANING_UI_V1_REPORT.md), [Star Explorer](STAR_KNOWLEDGE_EXPLORER_V2_REPORT.md) and [API integration](STAR_KNOWLEDGE_API_INTEGRATION_V1_REPORT.md) remain at stable paths for handoff consumers; their dated results are historical.

[Star Knowledge V3 HTTP integration report](../docs/archive/sprints/frontend/STAR_KNOWLEDGE_V3_REPORT.md) records the real endpoint wiring, isolated HTTP/browser checks and independent review. Publication remains server-controlled.

[Frontend V9 report](../docs/archive/sprints/frontend/FRONTEND_V9_REPORT.md) documents the palace/star reading hierarchy and release-safety regressions.

[Frontend UX Simplification V1 report](../docs/archive/sprints/frontend/FRONTEND_UX_SIMPLIFICATION_V1_REPORT.md) records the default chart/palace/star flow, optional tools, independent review and preserved print/export behavior.
