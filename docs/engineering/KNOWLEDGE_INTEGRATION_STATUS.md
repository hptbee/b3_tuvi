# Knowledge integration status

> **Note — 2026-10-20:** the figures below are measured at their stated base (PR #91). Later merges change no release grant: #97 (Sprint 3A public meaning API v2, legacy-labelled), #98/#99 (projection freeze and CLI verification), #104 (internal conditional foundation), #105 (internal time context), #112 (internal editorial adjudication) and #113 (marker fix). **Current** Tử Vi capability and release counts belong to [CURRENT_STATUS.md](../planning/CURRENT_STATUS.md), while the [MASTER_ROADMAP.md](../planning/MASTER_ROADMAP.md) owns current work priorities. [TUVI_ACTIVE_ROADMAP.md](../planning/TUVI_ACTIVE_ROADMAP.md) is archived as an October snapshot. The measurements below remain historical V2 Phase A observations at their stated SHA; they do **not** measure current V3 (23/30 released; seven withheld) or supporting-star knowledge (0/12 released) as of main `f961e5fd`, 2026-11-04.

V2 Phase A base: `origin/main` 8dee5df (PR #91 merged). Figures come from `npm run knowledge:project:check --prefix backend` and the backend tests at the time of this change. Re-run the command for current values.

## Research projection

| Measure | Value |
| --- | --- |
| Canonical records in the index / ingested / rejected | 187 / 187 / 0 |
| Record files (all frozen) | 32 |
| Index cells / contextual cells in index / cells in projection | 168 / 167 / 167 |
| Cells with retained conflicts (conflicting status, mixed states or declared contradiction) | 23 |
| Records citing only registered sources / with a provisional witness | 182 / 5 |
| Records staged for research | 187 |
| Records eligible for internal interpretation | **0** (no record has source review or runtime approval) |
| Records eligible for public interpretation | **0** |
| Records with unknown status values | 0 |
| Interpretation claims (registry v3) | 14 |
| Claims within their existing internal-only ceiling (runtime conditions still apply) | 14 |
| Claims eligible for public interpretation | **0** (all `releasePermission: withheld`) |
| Trust mode of a default local build | `working_tree_self_attested` (`--trust-base` gives `base_anchored`; content identical) |
| Unresolved source/profile conflicts | Retained in the projection (`cells[].conflictKinds`, `records[].relations.contradicts`). The 20 research dispositions are unchanged and are not ingested |

## Packets

| Packet | Status |
| --- | --- |
| Canonical record index v1 (`KNOWLEDGE_RECORD_INDEX.json` + `knowledge-records.json`) | Ingested |
| Interpretation claims registry v3 | Release state only (no wording) |
| Wave 2 structured supplementary evidence (`FORMATION_EVIDENCE_DELTA`, `SUPPORTING_STAR_INVENTORY`, `OPERAND_TERMINOLOGY_COLLATION`, `BRIGHTNESS_SOURCE_MATRIX`, `TU_HOA_STEM_TABLE`, `GAP_CLOSURE_DELTA`) | Recognized, not ingested: needs an adapter |
| Wave 2 source transcriptions (`w1-transcriptions/`) | Recognized, not ingested |
| Wave 2 proposals (supporting-star coverage contract, temporal research) and engineering handoff | Recognized, not ingested (not data for runtime) |
| Frozen Wave 3 formation evidence | Opt-in V2: 63 formation identities, 167 observations, 45 research-only proposals, 6 overlap annotations; original predicates not imported |
| Wave 3.1 and unfinished parallel work | Not read |
| Dispositions (`evidence-integration/dispositions.json`), passages, formation research | Not ingested; governed by research CI |

## V2 formation evidence boundaries

V1 remains the default and does not read Wave 3 files. Opt-in `--version 2` reads exactly the three frozen formation files described in [the projection contract](KNOWLEDGE_PROJECTION_CONTRACT.md#7-v2-phase-a--wave-3-formation-evidence). The supplementary counts do not change canonical record/cell coverage or the fourteen internal claims. All 45 proposals retain proposal-only status; source profiles and unresolved annotations remain separate. No predicate body, runtime grant or public API consumer is introduced.

## Legacy meanings

| Measure | Value |
| --- | --- |
| Star records migrated to `legacy-stars.v1.json` | 19 (14 major, Lộc Tồn, 4 Hóa) |
| Palace records migrated to `legacy-palaces.v1.json` | 13 (12 function palaces + Thân) |
| Seeded DB parity with the pre-refactor seed | identical row digest |
| Remaining hardcoded meaning content in code | none in seed or migration logic. Fixed fallback sentences remain in `meaningRoutes.js`. Withheld-text placeholders remain in `combinationPublic.js` (PR #88) |
| Status of legacy text | `legacy_unverified`, no historical source references, not expert-verified |

## Unchanged by this change

- Natal placement, brightness, Tứ Hóa tables and formation formulas.
- The default school profile `vn-tam-hop-default`.
- The 14 withheld claims and the 20 unresolved dispositions.
- Unverified formation interpretation (withheld).
- T034 and other temporal interpretation (blocked).
- PR #88 public catalog protection.
- Frozen research files, CI policy and the research index builder.

## Future adapters and work

1. **Sprint 3:** any public use of research goes through `publicEligibleEntries()`, after a recorded release-policy decision.
2. **Adapters for Wave 2 artifacts:** a formation-evidence adapter (against the formation catalog), a supporting-star inventory adapter (needs the coverage-contract decision, Wave 2 H-S1), and brightness/Tứ Hóa variant tables (need profile decisions, H-B3/H-T1).
3. **Structured conditions:** requires a research-defined condition grammar. Until then, conditions stay prose counts.
4. **Naming decisions:** Thiên Diêu/Thiên Riêu, and the Thiên Lương / Tham Lang element versus colour question.

## V2 Phase A verification

Executed locally on Node 22 against the PR #91 baseline:

- Focused V2 synthetic adapter/security and live-corpus/CLI integration checks passed, alongside existing V1 unit/live regressions. A separate comparison with the baseline builder confirmed byte-identical default V1 serialization.
- Backend `npm run test:ci` passed, including unit/integration tests and coverage floors (94.67% lines / 89.89% branches). No release decision follows from coverage.
- V2 build and `--check` with the explicit baseline commit produced identical content and a current artifact; the default V1 check remained separate. Generated files are ignored.
- Research validator passed: 1,819 frozen files, 187 canonical records, 182 comparisons, zero problems. Frozen snapshot check reported zero additions/changes. All 62 focused research validator/integrity tests passed.
- Documentation link tests/checker and `git diff --check` passed.
- One independent, read-only engineering review found no confirmed blockers after checking input trust, graph/reference integrity, redigested escalation attempts, V1 compatibility, scope and implementation residue. It also ran the focused V2 unit/integration and V1 unit checks successfully. Source-book authentication and opaque upstream locator verification were outside this engineering review.

No frontend/browser checks were needed or run for this backend-only adapter. No hosted Actions status is claimed.
