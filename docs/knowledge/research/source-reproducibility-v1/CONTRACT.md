# Parallel source verification and Projection V2 Phase B: shared contract (Lead)

## Baseline

| Item | Value |
| --- | --- |
| Base | `origin/main` = `3ff5e4e`. It includes Wave 3.1 (PR #94) and Projection V2 formation (PR #92). |
| Branch | `claude/source-verification-projection-v2b`, created with `--no-track`, no upstream |
| Canonical index | 187 records; 167/168 contextual cells; 1 locator-only cell; 41 compared cells |
| Claims | 14 internal claims, withheld from public release |

The owner's standing instruction is to use one checkout and create no worktrees.

## Ownership

| Track | Owner | Writes only to |
| --- | --- | --- |
| Agent C: source reproducibility | research | `docs/knowledge/research/source-reproducibility-v1/` (this packet, except `CONTRACT.md` and the packet-root validator, which the Lead owns) |
| Agent D: Projection V2 Phase B | engineering, assigned by the owner for this task | new files in `backend/src/knowledge/projection/`, minimal registration edits in `packetRegistry.js` / `buildProjection.js` / `projectionArtifact.js` only where needed, new files in `backend/test/`, and `docs/engineering/KNOWLEDGE_PROJECTION_CONTRACT.md` |

**Agents run no git commands.** The Lead commits each track and checks what it touches.

**Neither agent may modify:**

- `releasePolicy.js`;
- the public API routes;
- SQLite or migrations;
- runtime brightness or Tứ Hóa tables;
- formulaV1;
- the canonical index or records;
- claims;
- any frozen packet;
- CI or workflow files;
- `scripts/research/*`.

## Invariants

Projected evidence stays at:

- `research_only`;
- `publicApiExposure: none`;
- not runtime eligible;
- not a formula authorization;
- not expert verification;
- not public content.

**Nothing claims SOURCE_VERIFIED.** An AI-only Ming reading is never human verification, and a second AI read is not independent.

**Disagreements stay open** when the evidence can't resolve them. That includes R10.

Every file is UTF-8 with LF line endings.
