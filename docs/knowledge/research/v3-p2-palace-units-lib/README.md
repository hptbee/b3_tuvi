# P2 palace-family packet helpers (research tooling)

**Scope.** Research tooling only (`scope: RESEARCH_ONLY`, `releaseAuthority: NONE`); AI domain research tooling by Claude (`claude-opus-5-5`); no human, expert or owner decision and no release.

- `lib.mjs`: palace-parametric tree constructors, provenance records and `buildPacket` for the P2 palace-family packets (`v3-p2-phuc-duc-units`, `v3-p2-dien-trach-units`), registered by `backend/scripts/registerPalaceUnits.mjs` (compiler wave 5).
- `tools/search-witnesses.mjs <packet-dir> [--write]`: deterministic engine-cast witness search; each role's expected result is fixed before the search and a mismatch fails. Evidence class `ENGINE_CAST_NOT_INDEPENDENT_GOLDEN`.
