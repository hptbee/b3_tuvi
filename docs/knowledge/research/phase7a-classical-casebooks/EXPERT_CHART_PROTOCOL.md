# Expert Chart Protocol (Wave 9B)

- **Status:** `INERT` | **`expertVerified`:** `false` | **`sourceAuthentication`:** `UNRESOLVED` | **`rights`:** `UNRESOLVED`
- **Target Guard:** [`TEST_FIXTURES.md`](../../../engineering/TEST_FIXTURES.md#L94-L96) section `## Expert-verified golden case` MUST remain **empty** until an actual qualified human practitioner reviews, signs off, and freezes a per-palace chart record outside AI authorship.

## Strict Classification Rules

1. **AI agents MUST NEVER** populate `## Expert-verified golden case`, mark `expertVerified: true`, or describe an `ENGINE_CAST` fixture as an expert-verified golden chart.
2. All **23** `STRATIFIED_WITNESSES` in `backend/test/stratifiedWitnessCorpus.test.mjs` and **`REFERENCE_CHART_001`** are strictly classified as `ENGINE_CAST` / `BASELINE` regression witnesses (`expertVerified: false`).
3. Every printed classical example chart remains `sourceAuthentication: "UNRESOLVED"` and `rights: "UNRESOLVED"` until independent archival verification and rights clearance occur.
