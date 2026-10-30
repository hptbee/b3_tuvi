# Engineering handoff (Codex B): M3 Mệnh wave 2 existing-content reconciliation

For: Codex B (migration and P2 registration). From: Claude (claude-opus-5-5), AI domain research; not an owner decision. Read with [README.md](README.md) and the data files. Nothing here authorises release: every output stays `WITHHELD`, method `NONE`.

## 0. What you receive

| Input | Use |
| --- | --- |
| `migration-inventory.json` | One record per existing candidate (80) with `disposition`, pointers (SPECS, register, node origins, reconciliation report, Ref001), and `fixes[]` (F1–F4) as RFC 6902 patches |
| `gap-units.json` | 5 new units (Wave 1b layout) with relations and 24 ENGINE_CAST witnesses |
| `conventions.local.json` | 2 packet conventions (`M3W2D-SANHE-OWN`, `M3W2D-EX-QUATRAIN`), same registry format as P1/P2/wave1b |
| `witness-verification.json` | Evidence that the witnesses re-cast as expected (0 failures) |

The existing machinery is unchanged and is the only path: `backend/src/knowledge/semantics/interpretationV3/migration.js` (`loadMigrationInputs`, `buildMigration`), `contextualMigration.js` (`compileMigrationUnit`), and the reviewed source adapter → `createP2Integration` described in [M3_P2_INTEGRATION_HANDOFF](../../../engineering/M3_P2_INTEGRATION_HANDOFF.md).

## 1. Preconditions (fail closed)

1. Recompute the UTF-8/LF SHA-256 of every file in `migration-inventory.json` → `inputs`. Any difference: stop. The inventory was built at `85df3901`.
2. Resolve every `{path, pointer, assert}` in the inventory. A pointer that does not resolve, or an `assert` field that differs, is a stop.
3. Confirm the per-cell candidate sets: SPECS candidates with `palaceRole: "menh"` and `starId` tu_vi = 27, thien_dong = 33, thien_phu = 20, and equal to the inventory's lists.

## 2. MIGRATE_AS_IS (54 candidates)

For each record with `disposition: "MIGRATE_AS_IS"`:

1. Take the register row (`pointers.register`) and the SPECS candidate (`pointers.specs`) unchanged.
2. Run `compileMigrationUnit(row, candidate, inputs)` (it is what `buildMigration` already does).
3. Assert: `provenance.migration.disposition === "MIGRATED_UNRESOLVED"`, `blockers` is empty, and `unresolvedFields` equals `currentMigration.unresolvedFields` in the inventory. Any difference means the input moved: stop.
4. Anchor the identity in its host cell (`cellId`) **and** in every `crossCellAnchors[].otherCell` that names it. An anchor is a cell listing, never a second unit.

Do not add exclusions, brightness, Tứ Hóa or school choices. D-1, D-3 and D-8 stay unresolved fields (M-D4, M-D5).

## 3. MIGRATE_WITH_CONDITION_FIX (1 candidate: CSI-v2-tu_vi-menh-01, fix F4)

**Gate:** apply only after D-8 approves F4 (owner question OQ-3). Until then, migrate it as it is today and keep F4 as a pending overlay.

When approved:
1. Take in-memory copies of the SPECS document, `node-origins.json` and `migration-register.json`.
2. Apply `fixes[F4].specsPatch`, `nodeOriginsPatch` and `registerPatch` in that order with a strict RFC 6902 implementation. Every `test` op must pass; a failing `test` is a stop.
3. Compile the patched row and candidate with `compileMigrationUnit`. Expected: anchors host `pha_quan`, no co-hosts; condition `and(star_present pha_quan, same_palace[pha_quan, van_khuc])`; validation valid.
4. Register the identity in `menh:pha_quan` (primary) and `menh:tu_vi` (secondary anchor when Tử Vi shares the palace).
5. Mark wave 1a `P2M3:pha_quan:menh:04c` as satisfied by this identity. Never encode 04c separately.
6. Add the F4 fix witness (`fixes[F4].evidence.witness`, cast 1993-06-24 h14 female) as a parity test: current core DOES_NOT_APPLY, patched core MATCH.

The id stays `CSI-v2-tu_vi-menh-01` (ids are immutable). Never edit the committed SPECS, node-origins or register files. Ship the overlay as a reviewed, hash-pinned overlay input to the source adapter, so that the original archive record stays byte-identical (M-D15 lineage).

## 4. BLOCKED (25 candidates)

They stay blocked by the existing adapter (`SPEC_ONLY_NOT_EVALUABLE`). Do not compile them into executable units.

Four of them carry fixes. Store all four with the record now, so that unblocking never resurrects the defective tree. **F1 is gated like F4:** it introduces two unruled choices (the DSP-59 quorum and M3W2D-SANHE-OWN, tam_hop with Mệnh included), so it is stored as a pending overlay and applied only after D-8 approves it (`requiresDecision`). F2, F3 and F5 apply only stated text or a ruled gate and need no new decision.

| Fix | Candidate | Patch targets | Parity test (real cast) |
| --- | --- | --- | --- |
| F1 (gated, D-8) | CSI-v1-tu_vi-menh-13 | SPECS condition + nodeLocators; node-origins nodes (tam_hop leaves carry M3W2D-SANHE-OWN); register conventions and ownerDecisions | current UNRESOLVED → patched DOES_NOT_APPLY (`fixes[F1].evidence.witness`) |
| F2 | CSI-v1-tu_vi-menh-15 | SPECS condition + nodeLocators; node-origins nodes; register conventions | current MATCH → patched UNRESOLVED |
| F5 | CSI-v1-tu_vi-menh-17 | SPECS condition, nodeLocators and disputes (+DSP-58); node-origins nodes; register disputes | current UNRESOLVED → patched DOES_NOT_APPLY on a female chart (`fixes[F5].evidence.witness`) |
| F3 | CSI-v1-thien_phu-menh-16 | SPECS evidence (drop J2:237 and J2:249 primaries; J2:248 anchor), meaningSummary, nodeLocators; node-origins evidence | none (condition unchanged); assert the retired locators are owned by v2-02/-03 and v2-04 |

F1's tree uses nested `or` groups of at most 8 children (the evaluator's tree limit). Keep that shape.

## 5. RETIRE_AS_DUPLICATE

None. No whole candidate duplicates another identity. The two duplicate **locators** inside CSI-v1-thien_phu-menh-16 are retired by F3.

## 6. Gap units (5)

Encode them the way the wave 1a/1b units are encoded (source-bound handles through the reviewed adapter):

1. Load the convention registries in this order: `v3-domain-rulings-p1/conventions.json`, `v3-p2-ref001-star-specs/p2-conventions.json`, this packet's `conventions.local.json`. Refuse a convention id found in none of them.
2. Per unit, take `condition`, `exclusion`, `nodes` (an origin for every node), `alternatives` (convention alternatives, full rewritten trees), `notComputable`, `disputes`, `relations` and `locator` (line and `lfLineSha256`) as written. `readingAlternatives` are research readings (RU.READING_OPEN), **not** conventions. Record them; never count them as decisive conventions.
3. `tu_vi:21`'s co-host node carries the packet convention `M3W2D-SHEN-HOST` (a Thân-palace clause hosted in the Mệnh cell). Keep it a convention node; never treat Mệnh as the Thân palace.
4. `encodeStatus` mapping:
   - `READY_PENDING_DECISION` (`tu_vi:18a`, `thien_phu:16b`): encodable; results depend on the listed decisions.
   - `ENCODABLE_PENDING_RESEARCH` (`tu_vi:17b`): keep the `RU.READING_OPEN` placeholder.
   - `NEEDS_PREDICATE` (`tu_vi:17a`, `tu_vi:21`): keep the placeholder with `predicateNeed: body_palace` and `unresolvedReason: PREDICATE_UNSUPPORTED` until H-P2-1 lands. Do not invent the predicate.
5. Relations: 11 LIVE_PEER relations target existing SPECS candidate ids (`relations[].external.candidateId`) and are fail-closed (`relationStatus: UNRESOLVED`). The peer's literal condition is copied in `external.condition`; validate it equals the SPECS candidate's condition. The 16b ↔ CSI-v1-thien_phu-menh-16 relation is `SPLIT_FROM` (shown together).
6. Add all 24 witnesses to `backend/scripts/verifyP2Integration.mjs` declarations: ENGINE_CAST class, literal expected status from `expected`, decisive set from `decisive`, premises from `requiredFacts`, source locator and hash from the unit. Keep coverage PARTIAL where an axis is missing (for example, CONTESTED is unreachable for 18a; see README).

## 7. Cross-cell guards

1. **Reserved rows.** Five candidates are reserved for wave 2 cells that are not authored yet:
   - J2:274 ×2 → `menh:tham_lang` (plan row M3B1-tham_lang-08);
   - J2:355 → `menh:that_sat` (M3B1-that_sat-15);
   - J2:224 → `menh:liem_trinh` (M3B1-liem_trinh-22);
   - J2:338 → `menh:thien_luong` (M3B1-thien_luong-13).

   Add a build check: a unit in those cells whose primary locator equals the reserved candidate's must be `MIGRATION_PENDING` against that candidate id, or the build fails.
2. **Wave 1 MIGRATION_PENDING rows** already point at CSI-v1-tu_vi-menh-23, -25, CSI-v2-tu_vi-menh-01 and CSI-v1-thien_phu-menh-10: satisfy them with the migrated identity.
3. **In-scope pairs.** CSI-v1-tu_vi-menh-06, CSI-v1-thien_phu-menh-06 and CSI-v2-thien_phu-menh-03 anchor in both `menh:tu_vi` and `menh:thien_phu`.
4. **Inbound Wave 1 anchors.** List wave 1a `vu_khuc:16a` in `menh:thien_phu` and `pha_quan:07` in `menh:tu_vi` (anchors only).
5. **Shared locator.** J2:367 is CSI-v1-tu_vi-menh-25's `restating` locator and the primary of `pha_quan:07`. Register an AGREEMENT relation (Sửu/Mùi Bính/Mậu, both favourable). Never count the restating role as corroboration.

## 8. Things not to do

- Do not edit SPECS, star-specs, node-origins, the migration register, Wave 1 packets, decision records or the frozen manifest. Overlays only.
- Do not resolve brightness (D-1), Tứ Hóa (D-3), SCOPE-1 (D-8a), the packet conventions (D-8), or the owner questions OQ-1…OQ-4.
- Do not author units for the STAR_IDENTITY rows, the J2:142 Phu Thê clause or the vocational exceptions (README, "Identity clauses and routed clauses").
- Do not publish. Every unit is WITHHELD; rights and source authentication are UNRESOLVED.

## 9. Done means

- 54 candidates staged MIGRATED_UNRESOLVED with unchanged unresolved fields. 25 still BLOCKED, with the F1, F2, F3 and F5 overlays stored (F1 pending D-8). F4 pending D-8, or applied with its parity test.
- 5 gap units encoded with all 24 witnesses passing in `verifyP2Integration`.
- Cross-cell guards in the build. No two active units share a primary locator and clause hash (the 16b split is the only same-line pair, and it is declared).
