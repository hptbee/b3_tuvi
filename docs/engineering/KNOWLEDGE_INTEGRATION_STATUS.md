# Knowledge integration status

Base: `origin/main` 30c439a (after PRs #87 and #88). Figures come from `npm run knowledge:project:check --prefix backend` and the backend tests at the time of this change. Re-run the command for current values.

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
| Unfinished Wave 3 branches | Not read |
| Dispositions (`evidence-integration/dispositions.json`), passages, formation research | Not ingested; governed by research CI |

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
