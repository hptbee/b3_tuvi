# M3 Mệnh wave 2: existing-content reconciliation (Tử Vi, Thiên Đồng, Thiên Phủ)

**Date:** 2026-10-30. **Baseline:** `main` `85df3901`. **Follows:** the merged plan [v3-m3-menh-batch-1](../v3-m3-menh-batch-1/README.md) (lanes MIGRATE_EXISTING for `menh:tu_vi` and `menh:thien_dong`, GAP_FILL_EXISTING for `menh:thien_phu`) and the Wave 1 packets [1a](../v3-m3-menh-wave1a-units/README.md) and [1b](../v3-m3-menh-wave1b-units/README.md). Serves [MASTER_ROADMAP M3](../../../planning/MASTER_ROADMAP.md#m3--per-cell-p2-coverage-pri-1-critical-path-for-user-value).

**Author:** Claude (claude-opus-5-5), AI domain research. This is **not** a human, expert or owner decision and **not** a release.
- `method: NONE`, `releaseAuthority: NONE`, `scope: RESEARCH_ONLY`.
- Every gap unit is `publication: WITHHELD`, with `sourceFidelity: NOT_REVIEWED` and `traditionalValidation: NONE`.
- No runtime, frozen, SPECS, Ref001, Wave 1, decision, ledger or inventory file is changed. Fixes to existing candidates are **proposed overlays**, not edits.

These three cells were already encoded: 80 contextual SPECS candidates (27 + 33 + 20; the 20 Thiên Phủ ones are also the 20 Ref001 units, same identities). This packet does not re-author them. For each cell it maps every located Mệnh clause to what already encodes it, gives each existing candidate one governed disposition, and authors new units only where nothing encodes the claim.

## Files

| File | Kind | Contents |
| --- | --- | --- |
| [migration-inventory.json](migration-inventory.json) | generated data | The governed inventory: inputs with file hashes; 56 plan clauses (literal text, line and clause SHA-256, coverage, encodings, star-identity pointers); 80 candidate records (pointers into SPECS, the migration register, node origins, the H-P1-3 reconciliation report and Ref001; evidence hashes recomputed; disposition and reasons; D-1 seat-label and D-3 per-profile notes); five fixes as JSON Patch overlays with `test` ops; cross-cell anchors; duplicates; disputes; blocker index; owner questions |
| [gap-units.json](gap-units.json) | authored data | 5 new units in the Wave 1 layout, with node origins, alternatives, reading alternatives, exclusion rule, Rule E relations and 24 ENGINE_CAST witnesses |
| [conventions.local.json](conventions.local.json) | authored | Three unruled packet conventions (D-8): `M3W2D-SANHE-OWN`, `M3W2D-EX-QUATRAIN`, `M3W2D-SHEN-HOST` |
| [witness-verification.json](witness-verification.json) | evidence | Re-cast of all 24 witnesses with the production engine (Wave 1b evaluator semantics): 24 of 24 as expected, 0 failures, bound to `gap-units.json` by SHA-256 |
| [SOURCE_EVIDENCE.md](SOURCE_EVIDENCE.md) | evidence | J2/J3 pin, every line hash used, records, disputes, cross-entry lines |
| [ENGINEERING_HANDOFF.md](ENGINEERING_HANDOFF.md) | handoff | Exact migration steps for Codex B |
| [validate-reconciliation.mjs](validate-reconciliation.mjs), [validate-reconciliation.test.mjs](validate-reconciliation.test.mjs) | research CI | Static validator (no engine): input and line hashes, every pointer and assert, candidate sets per cell, plan-row coverage, dispositions against the H-P1-3 report, fixes applied to in-memory copies (test ops, tree limits, node-origin coverage), gap-unit literal clauses, origins, conventions, witness rules, duplicate guard, verification binding, the Markdown anchor rule. 19 tamper tests (wrong data must fail) |
| [SONNET_BUILD_SPEC.md](SONNET_BUILD_SPEC.md) | build spec | Remaining mechanical tasks: the authored/derived split and a builder, the engine witness tool, more tamper tests |

The two JSON data files were produced by read-only scratch scripts outside the repository: engine casts, pointer resolution and hashes are recomputed from the committed inputs, never typed. The committed builder and witness tool are specified in [SONNET_BUILD_SPEC.md](SONNET_BUILD_SPEC.md).

Reproduce from the repository root (`inventory.authored.json` holds the authored decisions; `build-inventory.mjs` derives the rest of `migration-inventory.json`; `tools/verify-witnesses.mjs` re-casts the witnesses with the production engine and needs the backend dependencies, `npm ci` in `backend/`):

```text
node docs/knowledge/research/v3-m3-menh-wave2-existing-reconciliation/build-inventory.mjs --check
node docs/knowledge/research/v3-m3-menh-wave2-existing-reconciliation/tools/verify-witnesses.mjs
node docs/knowledge/research/v3-m3-menh-wave2-existing-reconciliation/validate-reconciliation.mjs
node --test docs/knowledge/research/v3-m3-menh-wave2-existing-reconciliation/validate-reconciliation.test.mjs
```

## Method

1. **Clause inventory.** The plan rows (`menh-batch.authored.json`: 22, 17 and 17 rows) are the located clauses. Each row's line hash and clause hash are recomputed from the pinned J2 (`b824c61e…`; the single-star and family copies are byte-identical) and must equal the plan.
2. **Mapping.** For every row, every SPECS candidate whose primary evidence is on that line was read against the literal clause: is each stated operand a node, and does any node add an unstated condition? Rows were also searched for in `star-library-v2` (STAR_IDENTITY themes), the Ref001 units, and the Wave 1a/1b units, and every candidate's evidence lines in all roles.
3. **Candidates off the row.** Ten candidates of these cells are co-host rows in another star's entry (J2:184, 224, 274 ×2, 316, 338, 355, 367, 372, 406) and eight are J3 lines. Each is mapped to the other cell's plan row and Wave 1 unit, if any.
4. **Dispositions.** The starting point is the existing H-P1-3 staging migration (`docs/engineering/quality/V3_MIGRATION_RECONCILIATION.json`): 55 of the 80 already compile MIGRATED_UNRESOLVED, and 25 are BLOCKED (SPEC_ONLY_NOT_EVALUABLE). A literal mismatch adds a fix; a whole-record duplicate would be retired (none found).
5. **Gap units.** Only rows with no encoding in any role became units, with the Wave 1 review rules: literal clause and hash; an origin on every node; D-8 for unruled conventions; D-1 seat-label alternative (none needed: no gap unit has a brightness leaf); D-3 per-profile results (none needed: no Tứ Hóa leaf); unreachable conditions recorded; EX-1/EX-4 arm rule stated (`exclusionRule`); specific `placeholderFor`; adverse clauses kept.
6. **Witnesses (gap units only).** Requirements first (`requiredFacts`), then real casts: a deterministic seeded pool of 60,000 birth inputs on the production engine, calendar certainty COMPUTED only (no BOUNDARY_UNCERTAIN chart is used anywhere), no star moved. Each unit has at least one POSITIVE and two NEGATIVE witnesses, plus UNRESOLVED, EXCLUDED and CONTESTED ones where reachable. Expected results are the contract §7.1 result of the authored trees on the cast chart, explained per witness in `why`; they are engine-reproduced, not independent goldens (F-01 open).

## Counts

| Cell | Lane | Clauses | Existing candidates | Migrate as is | Migrate with fix | Retire | Blocked (of which fix recorded) | New gap units |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `menh:tu_vi` | MIGRATE_EXISTING | 22 | 27 | 20 | 1 (F4) | 0 | 6 (3: F1, F2, F5) | 4 |
| `menh:thien_dong` | MIGRATE_EXISTING | 17 | 33 | 18 | 0 | 0 | 15 (0) | 0 |
| `menh:thien_phu` | GAP_FILL_EXISTING | 17 | 20 | 16 | 0 | 0 | 4 (1: F3) | 1 |
| **Total** | | **56** | **80** | **54** | **1** | **0** | **25 (4)** | **5** |

Clause coverage: 44 ENCODED, 2 ENCODED_WITH_CONDITION_GAP, 2 PARTIAL_NEW_UNIT, 2 GAP_NEW_UNIT, 3 STAR_IDENTITY, 2 STAR_IDENTITY_PARTIAL_GAP, 1 OUT_OF_CELL_ROUTED. Each clause also lists the fixes that touch its candidates (`conditionFixes`, derived): tu_vi-03 F1, tu_vi-07 F2, tu_vi-18 F5 (condition gap on -17), thien_phu-16 F3.

Every candidate record has its own `reasons` entry saying what was compared: the primary locator, the plan row text, the condition and exclusion leaves, and the verdict of the comparison.

## Gap units

| Unit | J2 | Anchor | Valence | Domains | encodeStatus | Positive witness | P / N / other | Blockers |
| --- | ---: | --- | --- | --- | --- | --- | --- | --- |
| `tu_vi:17a` | 136 | 命身相遇福財 | FAVOURABLE | FORTUNE, WEALTH | NEEDS_PREDICATE | UNRESOLVED (命身同宮 chart) | 1 / 2 / 2 | H-P2-1 body_palace; RU.READING_OPEN; D-8a (SCOPE-1); DSP-58 |
| `tu_vi:17b` | 136 | 若逢相佐宮中 | FAVOURABLE | STATUS, WEALTH | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 2 / 1 | RU.READING_OPEN (相佐); DSP-58 |
| `tu_vi:18a` | 137 | 紫微守命最為 | FAVOURABLE | FORTUNE | READY_PENDING_DECISION | APPLIES | 1 / 2 / 3 | D-8a (SCOPE-1); D-8 (M3W2D-EX-QUATRAIN); DSP-59; DSP-64; DSP-58 |
| `tu_vi:21` | 141 | 紫微女命守身 | FAVOURABLE | STATUS, FORTUNE | NEEDS_PREDICATE | UNRESOLVED (命身同宮 chart) | 1 / 2 / 1 | H-P2-1 body_palace; RU.UNDEFINED_SET (吉星); D-8 (M3W2D-SHEN-HOST); DSP-58 |
| `thien_phu:16b` | 248 | 更得紫微三合 | FAVOURABLE | STATUS | READY_PENDING_DECISION | APPLIES | 2 / 2 / 1 | D-8 (M3W2D-SANHE-OWN); DSP-58 |

Unit ids are `M3W2:menh:<star>:<row>`. Witness results: the 17a and 21 positives are 命身同宮 charts (Mệnh and Thân in one palace), the only charts on which these Thân clauses certainly belong to the Mệnh cell; they are UNRESOLVED today and would APPLY once body_palace lands, while their Thân-elsewhere charts are UNRESOLVED witnesses that would become DOES_NOT_APPLY. 17b positive UNRESOLVED (XIANG_ZUO_ANY and XIANG_ZUOYOU_ANY APPLY, XIANG_ZUO_BOTH does not); 18a APPLIES on a male solo Tử Vi chart with no Kình/Đà/Hỏa/Linh in the zone, UNRESOLVED {SCOPE-1} with a co-host, UNRESOLVED {DSP-59, EX-1, EX-2} with one sát, EXCLUDED {DSP-59, DSP-64, EX-1} with two or more; 16b APPLIES with Tử Vi in a partner palace, APPLIES_UNDER_CONVENTION {M3W2D-SANHE-OWN} for Tử Phủ in Mệnh, CONTESTED with its live peer CSI-v1-thien_phu-menh-03.

**Unreachable or never-found conditions (recorded):**
- `tu_vi:18a` CONTESTED with CSI-v1-tu_vi-menh-04 (Ngọ, Bính/Mậu) is unreachable: Bính and Mậu put Lộc Tồn at Tị and Kình Dương at Ngọ, inside Mệnh, so the EX-1 arm is never NO_MATCH there.
- `thien_phu:16b`: a solo Thiên Phủ never has Tử Vi in its tam hợp; only Tử Phủ (Dần/Thân, same palace), Phủ–Vũ (Tí/Ngọ) and Phủ–Liêm (Thìn/Tuất) reach it.
- `tu_vi:17a`, `tu_vi:21`: the body_palace placeholder can never resolve until H-P2-1 adds the predicate; each has a 命身同宮 positive and a Thân-elsewhere UNRESOLVED witness recorded for that work.
- `tu_vi:21`: the text names the Thân palace (身宮). Its co-host node targets Mệnh only because the plan hosts the verse in the Mệnh cell; that node is the packet convention M3W2D-SHEN-HOST (D-8), not SOURCE_STATED.

**命身 reading rule (one rule for the packet, OQ-5).** 命身宮 (a location) is encoded on the Mệnh-suffices reading (CSI-v1-thien_phu-menh-16 after F3, `thien_phu:16b`). 命身相遇 (a meeting) is encoded on the both-palaces reading (`tu_vi:17a`, body_palace placeholder). Each unit records the other reading as an RU.READING_OPEN alternative: 17a MENH_OR_THAN, 16b MENH_AND_THAN.

**Rule E.** 41 opposite-valence relations to existing candidates of the same cell, plus the 16b split relation. 11 are LIVE_PEER (unruled, fail-closed): 17a with -02, -04, v2-01; 17b with -02, -11, -12, -20, v2-01; 18a with -04; 21 with -12; 16b with thien_phu -03. 18a's relation with -16 is ENCODED_AS_EXCLUSION. The rule: opposite valence, overlapping register domains and co-live on at least one pool chart; MIXED valence is not treated as opposite.

## Per-cell tables

Anchors are at most six characters; the literal clauses and hashes are in the JSON. "Current migration" is the H-P1-3 staging result. Decisions / blockers lists the migration blocker, the register's owner decisions and any D-1/D-3 note.

### menh:tu_vi clauses

| Plan row | J2 | Anchor | Coverage | Existing encodings | New unit |
| --- | ---: | --- | --- | --- | --- |
| tu_vi-01 | 127 | 紫微土，南北 | STAR_IDENTITY | attributes.element, attributes.dipper, attributes.governs, themes.sovereign_dignity | — |
| tu_vi-02 | 127 | 紫微面紫色或 | STAR_IDENTITY_PARTIAL_GAP | themes.loyal_mature_upright, themes.bestows_blessing_dispels_harm | — |
| tu_vi-03 | 127 | 若與府相左右 | ENCODED_WITH_CONDITION_GAP | v1-tu_vi-menh-13 | — |
| tu_vi-04 | 127 | 與祿存同奇特 | ENCODED | v1-tu_vi-menh-10, v1-tu_vi-menh-12 | — |
| tu_vi-05 | 127 | 與破軍同為胥 | ENCODED | v1-tu_vi-menh-11 | — |
| tu_vi-06 | 127 | 與羊陀火鈴沖 | ENCODED | v1-tu_vi-menh-14 | — |
| tu_vi-07 | 127 | 女命會吉清秀 | ENCODED_WITH_CONDITION_GAP | v1-tu_vi-menh-15 | — |
| tu_vi-08 | 128 | 子宮喜丁己庚 | ENCODED | v1-tu_vi-menh-01 | — |
| tu_vi-09 | 128 | 子宮喜丁己庚 | ENCODED | v1-tu_vi-menh-02 | — |
| tu_vi-10 | 129 | 午宮入廟喜甲 | ENCODED | v1-tu_vi-menh-03 | — |
| tu_vi-11 | 129 | 午宮入廟喜甲 | ENCODED | v1-tu_vi-menh-04 | — |
| tu_vi-12 | 130 | 卯酉宮貪狼同 | ENCODED | v1-tu_vi-menh-05 | — |
| tu_vi-13 | 131 | 寅申宮旺地與 | ENCODED | v1-tu_vi-menh-06 | — |
| tu_vi-14 | 132 | 巳亥宮旺地與 | ENCODED | v1-tu_vi-menh-07 | — |
| tu_vi-15 | 133 | 辰戌宮得地與 | ENCODED | v1-tu_vi-menh-08 | — |
| tu_vi-16 | 134 | 丑未宮入廟與 | ENCODED | v1-tu_vi-menh-09 | — |
| tu_vi-17 | 136 | 紫微天中第一 | GAP_NEW_UNIT | — | `tu_vi:17a`, `tu_vi:17b` |
| tu_vi-18 | 137 | 紫微守命最為 | PARTIAL_NEW_UNIT (+ condition gap, F5) | v1-tu_vi-menh-16, v1-tu_vi-menh-17 | `tu_vi:18a` |
| tu_vi-19 | 138 | 紫微辰戌遇破 | ENCODED | v1-tu_vi-menh-18, v1-tu_vi-menh-19 | — |
| tu_vi-20 | 139 | 火鈴羊陀來相 | ENCODED | v1-tu_vi-menh-20 | — |
| tu_vi-21 | 141 | 紫微女命守身 | GAP_NEW_UNIT | — | `tu_vi:21` |
| tu_vi-22 | 142 | 紫微女命守夫 | OUT_OF_CELL_ROUTED | — | route phu_the:tu_vi |

### menh:tu_vi candidates

| Candidate | Primary | Current migration | Disposition | Fix | Decisions / blockers | Cross-cell |
| --- | --- | --- | --- | --- | --- | --- |
| v1-tu_vi-menh-01 | J2:128 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | D-8 | — |
| v1-tu_vi-menh-02 | J2:128 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | — | — |
| v1-tu_vi-menh-03 | J2:129 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | D-8 | — |
| v1-tu_vi-menh-04 | J2:129 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | — | — |
| v1-tu_vi-menh-05 | J2:130 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | D-8 | — |
| v1-tu_vi-menh-06 | J2:131 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | D-8 | menh:thien_phu (in-scope pair) |
| v1-tu_vi-menh-07 | J2:132 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | D-8 | — |
| v1-tu_vi-menh-08 | J2:133 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | D-8 | — |
| v1-tu_vi-menh-09 | J2:134 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | D-8 | — |
| v1-tu_vi-menh-10 | J2:127 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | D-8 | — |
| v1-tu_vi-menh-11 | J2:127 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | D-8 | — |
| v1-tu_vi-menh-12 | J2:127 | BLOCKED | BLOCKED | — | SPEC_ONLY_NOT_EVALUABLE, D-1 | — |
| v1-tu_vi-menh-13 | J2:127 | BLOCKED | BLOCKED | F1 | SPEC_ONLY_NOT_EVALUABLE, D-8 (F1 gate) | — |
| v1-tu_vi-menh-14 | J2:127 | BLOCKED | BLOCKED | — | SPEC_ONLY_NOT_EVALUABLE, D-8 | — |
| v1-tu_vi-menh-15 | J2:127 | BLOCKED | BLOCKED | F2 | SPEC_ONLY_NOT_EVALUABLE | — |
| v1-tu_vi-menh-16 | J2:137 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | D-8 | — |
| v1-tu_vi-menh-17 | J2:137 | BLOCKED | BLOCKED | F5 | SPEC_ONLY_NOT_EVALUABLE | — |
| v1-tu_vi-menh-18 | J2:138 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | D-8 | — |
| v1-tu_vi-menh-19 | J2:138 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | — | — |
| v1-tu_vi-menh-20 | J2:139 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | D-8 | — |
| v1-tu_vi-menh-21 | J2:274 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | D-8 | menh:tham_lang (reserve) |
| v1-tu_vi-menh-22 | J2:274 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | D-8 | menh:tham_lang (reserve) |
| v1-tu_vi-menh-23 | J2:316 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | D-8 | menh:thien_tuong (wave 1b MIGRATION_PENDING) |
| v1-tu_vi-menh-24 | J2:355 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | D-8 | menh:that_sat (reserve) |
| v1-tu_vi-menh-25 | J2:372 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | D-8 | menh:pha_quan (wave 1a MIGRATION_PENDING) |
| v1-tu_vi-menh-26 | J2:406 | BLOCKED | BLOCKED | — | SPEC_ONLY_NOT_EVALUABLE, D-8 | supporting-star cell (Văn Khúc) |
| v2-tu_vi-menh-01 | J2:367 | MIGRATED_UNRESOLVED | MIGRATE_WITH_CONDITION_FIX | F4 | D-8 | menh:pha_quan (wave 1a MIGRATION_PENDING) |

### menh:thien_dong clauses

| Plan row | J2 | Anchor | Coverage | Existing encodings | New unit |
| --- | ---: | --- | --- | --- | --- |
| thien_dong-01 | 201 | 天同水，南鬥 | STAR_IDENTITY | attributes.element, attributes.governs, themes.blessing_good_fortune | — |
| thien_dong-02 | 201 | 天同入廟肥滿 | ENCODED | v2-thien_dong-menh-01 (+ theme kind_upright, dual scope) | — |
| thien_dong-03 | 201 | 與天梁左右嘉 | ENCODED | v2-thien_dong-menh-02, -03, -04 | — |
| thien_dong-04 | 201 | 若在亥地庚生 | ENCODED | v2-thien_dong-menh-05, -06 | — |
| thien_dong-05 | 201 | 女命會吉星作 | ENCODED | v2-thien_dong-menh-07, -08 | — |
| thien_dong-06 | 202 | 子宮旺地午宮 | ENCODED | v2-thien_dong-menh-09 | — |
| thien_dong-07 | 203 | 卯酉宮和平， | ENCODED | v2-thien_dong-menh-10 | — |
| thien_dong-08 | 204 | 寅宮利申宮旺 | ENCODED | v2-thien_dong-menh-11 | — |
| thien_dong-09 | 205 | 巳亥宮入廟， | ENCODED | v2-thien_dong-menh-12 | — |
| thien_dong-10 | 206 | 辰戌宮和平， | ENCODED | v2-thien_dong-menh-13 | — |
| thien_dong-11 | 206 | 辰戌宮和平， | ENCODED | v2-thien_dong-menh-14 | — |
| thien_dong-12 | 207 | 丑未宮不得地 | ENCODED | v2-thien_dong-menh-15 | — |
| thien_dong-13 | 209 | 天同坐命性溫 | ENCODED | v2-thien_dong-menh-16, -17, -18 | — |
| thien_dong-14 | 210 | 天同若與吉星 | ENCODED | v2-thien_dong-menh-19 | — |
| thien_dong-15 | 211 | 天同守命落閑 | ENCODED | v2-thien_dong-menh-20, -21 | — |
| thien_dong-16 | 213 | 天同守命婦人 | ENCODED | v2-thien_dong-menh-22, -33 | — |
| thien_dong-17 | 214 | 天同若與太陰 | ENCODED | v2-thien_dong-menh-23 | — |

### menh:thien_dong candidates

| Candidate | Primary | Current migration | Disposition | Fix | Decisions / blockers | Cross-cell |
| --- | --- | --- | --- | --- | --- | --- |
| v2-thien_dong-menh-01 | J2:201 | BLOCKED | BLOCKED | — | SPEC_ONLY_NOT_EVALUABLE, D-1 | — |
| v2-thien_dong-menh-02 | J2:201 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | D-1, D-8 | — |
| v2-thien_dong-menh-03 | J2:201 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | D-1, D-8 | — |
| v2-thien_dong-menh-04 | J2:201 | BLOCKED | BLOCKED | — | SPEC_ONLY_NOT_EVALUABLE, D-1, D-8 | — |
| v2-thien_dong-menh-05 | J2:201 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | — (B19D19) | — |
| v2-thien_dong-menh-06 | J2:201 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | D-3, D-8 | — |
| v2-thien_dong-menh-07 | J2:201 | BLOCKED | BLOCKED | — | SPEC_ONLY_NOT_EVALUABLE | — |
| v2-thien_dong-menh-08 | J2:201 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | D-8 | — |
| v2-thien_dong-menh-09 | J2:202 | BLOCKED | BLOCKED | — | SPEC_ONLY_NOT_EVALUABLE, D-1 (DSP-40 seat), D-8 | — |
| v2-thien_dong-menh-10 | J2:203 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | D-1, D-8 | — |
| v2-thien_dong-menh-11 | J2:204 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | D-1, D-8 | — |
| v2-thien_dong-menh-12 | J2:205 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | D-1, D-8 | — |
| v2-thien_dong-menh-13 | J2:206 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | D-1, D-8 | — |
| v2-thien_dong-menh-14 | J2:206 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | — | — |
| v2-thien_dong-menh-15 | J2:207 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | D-1, D-8 | — |
| v2-thien_dong-menh-16 | J2:209 | BLOCKED | BLOCKED | — | SPEC_ONLY_NOT_EVALUABLE | — |
| v2-thien_dong-menh-17 | J2:209 | BLOCKED | BLOCKED | — | SPEC_ONLY_NOT_EVALUABLE | — |
| v2-thien_dong-menh-18 | J2:209 | BLOCKED | BLOCKED | — | SPEC_ONLY_NOT_EVALUABLE, D-1 | — |
| v2-thien_dong-menh-19 | J2:210 | BLOCKED | BLOCKED | — | SPEC_ONLY_NOT_EVALUABLE | — |
| v2-thien_dong-menh-20 | J2:211 | BLOCKED | BLOCKED | — | SPEC_ONLY_NOT_EVALUABLE, D-1, D-8 | — |
| v2-thien_dong-menh-21 | J2:211 | BLOCKED | BLOCKED | — | SPEC_ONLY_NOT_EVALUABLE, D-1, D-8 | — |
| v2-thien_dong-menh-22 | J2:213 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | — | — |
| v2-thien_dong-menh-23 | J2:214 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | D-8 | — |
| v2-thien_dong-menh-24 | J2:338 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | D-1 (DSP-40 seat), D-8 | menh:thien_luong (reserve) |
| v2-thien_dong-menh-25 | J3:302 | BLOCKED | BLOCKED | — | SPEC_ONLY_NOT_EVALUABLE | J3, outside the plan |
| v2-thien_dong-menh-26 | J3:303 | BLOCKED | BLOCKED | — | SPEC_ONLY_NOT_EVALUABLE, D-8 | J3 (DSP-44) |
| v2-thien_dong-menh-27 | J3:304 | BLOCKED | BLOCKED | — | SPEC_ONLY_NOT_EVALUABLE, D-1, D-8 | J3 |
| v2-thien_dong-menh-28 | J3:305 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | — | J3 (DSP-43) |
| v2-thien_dong-menh-29 | J3:305 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | — | J3 (DSP-43, DSP-57) |
| v2-thien_dong-menh-30 | J3:306 | BLOCKED | BLOCKED | — | SPEC_ONLY_NOT_EVALUABLE | J3 |
| v2-thien_dong-menh-31 | J3:313 | BLOCKED | BLOCKED | — | SPEC_ONLY_NOT_EVALUABLE | J3 Thiên Cơ section |
| v2-thien_dong-menh-32 | J3:313 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | D-3, D-8 | J3 Thiên Cơ section |
| v2-thien_dong-menh-33 | J2:213 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | D-8 | — |

### menh:thien_phu clauses

| Plan row | J2 | Anchor | Coverage | Existing encodings | New unit |
| --- | ---: | --- | --- | --- | --- |
| thien_phu-01 | 237 | 天府土，南鬥 | STAR_IDENTITY | attributes.element, attributes.governs | — |
| thien_phu-02 | 237 | 為人面方圓， | STAR_IDENTITY_PARTIAL_GAP | themes.gentle_learned_adaptable, themes.resolves_calamity | — |
| thien_phu-03 | 237 | 喜紫微昌曲左 | ENCODED | v1-thien_phu-menh-14 | — |
| thien_phu-04 | 237 | 羊陀火鈴會合 | ENCODED | v2-thien_phu-menh-01 (+ theme cunning_when_afflicted, dual scope) | — |
| thien_phu-05 | 237 | 命坐寅午戌亥 | ENCODED | v1-thien_phu-menh-01 | — |
| thien_phu-06 | 237 | 若居巳酉丑宮 | ENCODED | v1-thien_phu-menh-02, -03 | — |
| thien_phu-07 | 237 | 女命清白機巧 | ENCODED | v2-thien_phu-menh-02, -03 | — |
| thien_phu-08 | 238 | 子午宮與武曲 | ENCODED | v1-thien_phu-menh-04 | — |
| thien_phu-09 | 239 | 卯宮入廟，酉 | ENCODED | v1-thien_phu-menh-05 | — |
| thien_phu-10 | 240 | 寅宮入廟，申 | ENCODED | v1-thien_phu-menh-06 | — |
| thien_phu-11 | 241 | 巳亥宮得地， | ENCODED | v1-thien_phu-menh-07 | — |
| thien_phu-12 | 242 | 辰戌宮入廟， | ENCODED | v1-thien_phu-menh-08 | — |
| thien_phu-13 | 243 | 丑未宮入廟加 | ENCODED | v1-thien_phu-menh-09 | — |
| thien_phu-14 | 245 | 天府之星守命 | ENCODED | v1-thien_phu-menh-15 | — |
| thien_phu-15 | 246 | 火鈴羊陀三方 | ENCODED | v1-thien_phu-menh-12, -13 | — |
| thien_phu-16 | 248 | 女人天府命身 | PARTIAL_NEW_UNIT | v1-thien_phu-menh-16 (narrowed by F3) | `thien_phu:16b` |
| thien_phu-17 | 249 | 火鈴羊陀來沖 | ENCODED | v2-thien_phu-menh-04 | — |

### menh:thien_phu candidates

All 20 are also Ref001 units with the same id (`star-specs.json` `/units/89`–`/units/108`, `source: SPECS`): one identity, not a second encoding.

| Candidate | Primary | Current migration | Disposition | Fix | Decisions / blockers | Cross-cell |
| --- | --- | --- | --- | --- | --- | --- |
| v1-thien_phu-menh-01 | J2:237 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | D-8 | — |
| v1-thien_phu-menh-02 | J2:237 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | D-8 | — |
| v1-thien_phu-menh-03 | J2:237 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | — (MX-05 vs -08) | — |
| v1-thien_phu-menh-04 | J2:238 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | D-8 | — |
| v1-thien_phu-menh-05 | J2:239 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | D-8 | — |
| v1-thien_phu-menh-06 | J2:240 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | D-8 | menh:tu_vi (in-scope pair) |
| v1-thien_phu-menh-07 | J2:241 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | D-8 | — |
| v1-thien_phu-menh-08 | J2:242 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | D-8 | — |
| v1-thien_phu-menh-09 | J2:243 | BLOCKED | BLOCKED | — | SPEC_ONLY_NOT_EVALUABLE, D-8 | — |
| v1-thien_phu-menh-10 | J2:184 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | D-8 | menh:vu_khuc (wave 1a MIGRATION_PENDING) |
| v1-thien_phu-menh-11 | J2:224 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | D-8 | menh:liem_trinh (reserve) |
| v1-thien_phu-menh-12 | J2:246 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | D-8 | — |
| v1-thien_phu-menh-13 | J2:246 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | D-8 | — |
| v1-thien_phu-menh-14 | J2:237 | BLOCKED | BLOCKED | — | SPEC_ONLY_NOT_EVALUABLE, D-1, D-8 | — |
| v1-thien_phu-menh-15 | J2:245 | BLOCKED | BLOCKED | — | SPEC_ONLY_NOT_EVALUABLE, D-3, D-8 | — |
| v1-thien_phu-menh-16 | J2:237+248+249 | BLOCKED | BLOCKED | F3 | SPEC_ONLY_NOT_EVALUABLE | — |
| v2-thien_phu-menh-01 | J2:237 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | D-8 | — |
| v2-thien_phu-menh-02 | J2:237 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | D-8 | — |
| v2-thien_phu-menh-03 | J2:237 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | D-8 | menh:tu_vi (in-scope pair) |
| v2-thien_phu-menh-04 | J2:249 | MIGRATED_UNRESOLVED | MIGRATE_AS_IS | — | D-8 | — |

## Fixes to existing candidates (proposed overlays, not edits)

| Fix | Candidate | What is wrong against the literal clause | Effect (8,975 pool charts with Tử Vi, Thiên Phủ or Phá Quân in Mệnh) | Disposition after |
| --- | --- | --- | --- | --- |
| F1 | CSI-v1-tu_vi-menh-13 (J2:127 三合嘉會) | The eight named stars (Phủ, Tướng, Tả, Hữu, Nhật, Nguyệt, Xương, Khúc) and the stated 三合 zone have no node; a bare placeholder stands for all of it, although the candidate's own classificationReason rules the DSP-59 quorum in. The fix uses two unruled choices: the DSP-59 quorum and M3W2D-SANHE-OWN (tam_hop includes Mệnh), the same choice that is D-8 for 16b | 862 charts move UNRESOLVED → DOES_NOT_APPLY (none of the eight in the tam hợp); 2,488 stay UNRESOLVED (極急 open) | still BLOCKED (SPEC_ONLY); applying F1 needs D-8 |
| F2 | CSI-v1-tu_vi-menh-15 (J2:127 女命會吉) | 會吉 is stated (and named in the summary and reason) but has no node: the tree MATCHes every female Tử Vi-in-Mệnh chart | 1,729 charts move MATCH → UNRESOLVED (fail closed) | still BLOCKED (SPEC_ONLY) |
| F3 | CSI-v1-thien_phu-menh-16 (J2:248) | Duplicate primary locators J2:237 and J2:249 (owned by the split candidates v2-02/-03 and v2-04); its J2:237 anchor 六親相背 is not in that line; its summary claims the 紫微三合照 verdict with no node | none (condition unchanged); each line now has one owner; the second half is the gap unit 16b | still BLOCKED (SPEC_ONLY) |
| F4 | CSI-v2-tu_vi-menh-01 (J2:367 與文曲同度) | The clause is said of Phá Quân and names no seat and no Tử Vi; the tree adds same_palace[tu_vi, pha_quan] (marked SOURCE_STATED) and an SI-1 branch and hosts it on Tử Vi | 232 Phá Quân + Văn Khúc charts at seats without Tử Vi move DOES_NOT_APPLY → MATCH; all 38 current matches keep matching | MIGRATE_WITH_CONDITION_FIX, needs D-8 (re-hosting; wave 1a `pha_quan:04c` is this identity) |
| F5 | CSI-v1-tu_vi-menh-17 (J2:137 壽不長) | The line sits under the 男命 heading J2:135 and its sibling -16 (same line) has the male gate (DSP-58 ruling, Rule C); -17 has none, so it is live on female charts | 1,729 female Tử Vi-in-Mệnh charts move UNRESOLVED → DOES_NOT_APPLY; 1,621 male charts stay UNRESOLVED (二殺 open) | still BLOCKED (SPEC_ONLY); applies a ruled gate, no new decision |

Each fix is an RFC 6902 patch in `migration-inventory.json` → `fixes[]`, against SPECS, `node-origins.json` and the migration register. Every replace is preceded by a `test` op pinning the current value. Each also has one real-cast witness showing the change.

## Duplicates prevented

| Id | Kind | What | Resolution |
| --- | --- | --- | --- |
| DUP-1 | Duplicate primary locator | CSI-v1-thien_phu-menh-16 lists J2:237 and J2:249, which are the primaries of v2-02/-03 and v2-04 | F3 retires them from -16 |
| DUP-2 | Claim without node | -16 claims the J2:248 imperial-title verdict | narrowed by F3; encoded once as `thien_phu:16b` (split, following the -22/-33 precedent on J2:213) |
| DUP-3 | Co-host clause filed under another star | 10 candidates of these cells sit in other entries: J2:184, 224, 274 ×2, 316, 338, 355, 367, 372, 406 | one identity each, listed in both cells (`crossCellAnchors`). 4 are already MIGRATION_PENDING in Wave 1; 5 are **reserved** for wave 2 cells (tham_lang ×2, that_sat, liem_trinh, thien_luong), whose authors must mark them MIGRATION_PENDING; 1 is a supporting-star cell |
| DUP-4 | Shared locator, different clauses | J2:367 is -25's "restating" locator and the primary of wave 1a `pha_quan:07` | not a duplicate unit; never count the restating role as corroboration; register an AGREEMENT relation |
| DUP-5 | Same sentence, two scopes | -12 (孤君), thien_dong v2-01 (仁慈耿直), thien_phu v2-01 (好詐) each repeat a star-library-v2 theme | kept apart (M-D6, M-D7); never shown as two witnesses |
| DUP-6 | Same pair, different lines (DSP-22) | 8 pairs, e.g. J2:131/J2:240 (Tử Phủ) | not duplicates; each line its own candidate; J2:204/J2:338 (Đồng–Lương) is a DSP-22 pattern missing from the DSP-22 list |
| DUP-7 | Identical tree, different clause | thien_dong v2-16/-17 (J2:209) | kept: different verdicts and domains |

Inbound Wave 1 anchors (no new unit here): wave 1a `vu_khuc:16a` (J2:194, names Thiên Phủ in Mệnh) anchors in `menh:thien_phu`; `pha_quan:07` (J2:367, Tử Vi same palace or opposite) anchors in `menh:tu_vi`; `pha_quan:04a` (Tử Vi in the zone) needs no anchor.

## Identity clauses and routed clauses (not authored)

- **STAR_IDENTITY.** The opening identity clauses (element, dipper, 為官祿主 / 為福德主 / 為財帛主) and the character sentences are encoded in `star-library-v2` (attributes and themes; pointers in the JSON). A Mệnh unit for the themed character claims would be a second active encoding (M-D6), so none is authored. The physical descriptions of Tử Vi (J2:127) and Thiên Phủ (J2:237) are in no theme: they are routed to the STAR_IDENTITY record. Wave 1 authored comparable openings as Mệnh units (pha_quan:02, thien_tuong:02, cu_mon:02a); the difference is owner question OQ-1.
- **J2:142** (守夫宮) is a Phu Thê clause: routed to `phu_the:tu_vi`.
- **Vocational exceptions** (J2:139 為吉利, J2:246 享福人) stay inside -20 and thien_phu -13 as SPECS encodes them (OQ-2; wave 1b split the parallel J2:323).

## Disputes and blockers

- **Disputes on the 80 candidates** (each with a SPECS pointer in the JSON): DSP-01, 02, 07, 08, 10, 11, 12, 22, 26, 31, 32, 40, 41, 43, 44, 52, 53, 57, 58, 59, 61, 63, 64, 65, 66, plus the disposition B19D19 (J2:201 Hợi against QA5 Dậu, STILL_UNRESOLVED). For `menh:thien_dong` the disputes ledger marks DSP-02, DSP-44 and DSP-59 AFFECTS_LINK_ONLY: they touch candidates (v2-06/-32, v2-26, the quorum candidates) but cite no line of the passage, so they add no clause.
- **Migration blocker:** SPEC_ONLY_NOT_EVALUABLE (25 candidates), from the existing adapter.
- **Owner decisions:** D-1 (brightness: tu_vi -12, thien_phu -14, thien_dong v2-01, -18, -20, -21, -27 carry a host brightness leaf; their seat-label alternative is recorded with runtime and J2-label seat sets, e.g. Thiên Đồng 入廟 is Tị/Hợi in J2 but Dần/Thân in the runtime table. thien_dong v2-24 (J2:338) and v2-09 (J2:202) have no brightness leaf, but their seat set drops the seat the line grades 陷 (DSP-40 intersection, marked SOURCE_STATED): the both-seats alternative, branch [Dần, Thân] and [Tí, Ngọ], is recorded as their D-1 alternative), D-3 (v2-06: under the Ming W1 AI profile Canh's Hóa Kỵ is Thiên Tướng's, so the encoded Thiên Đồng 忌 leaf never matches; under the other four profiles it is present on every admitted chart), D-8 (conventions; the F1 quorum and zone; re-hosting F4; cross-entry exclusion form OQ-4; 命身 readings OQ-5), D-8a (SCOPE-1).
- **Predicate:** H-P2-1 body_palace for `tu_vi:17a` and `tu_vi:21`.
- **Rights and authentication:** J2/J3 are unauthenticated reproductions; nothing here clears publication.

## Findings for the plan and the earlier packets

1. CSI-v1-tu_vi-menh-15's tree fires on every female Tử Vi chart although its own summary requires 會吉 (F2), and CSI-v1-tu_vi-menh-17 lacks the 男命 gate its sibling -16 carries (F5). Their SPEC_ONLY block is the only thing keeping them from matching.
2. CSI-v2-tu_vi-menh-01 adds Tử Vi to a Phá Quân clause (F4); wave 1a recorded it as "narrower" but nothing proposed the correction.
3. CSI-v1-thien_phu-menh-16 kept two primaries after its own split (F3), and one of its anchors is on the wrong line.
4. CSI-v1-thien_phu-menh-13's summary starts with the literal text "undefined"; five Tử Vi candidates have no summary at all. Editorial follow-up, not a migration blocker.
5. J2:136 and the opening of J2:137 and J2:141 had no encoding in any role, although the old coverage matrix listed J2:136–137 as the cell's base clause.
6. J2:204/J2:338 is a DSP-22 pair missing from the DSP-22 list.

## Limitations

- **Single witness family.** J2 (W2 iztro) and J3 are the only retained texts; neither is print-authenticated; no human or expert review.
- **Dispositions and fixes are AI rulings.** The fixes are proposed overlays; nothing is applied. F4 needs D-8.
- **The STAR_IDENTITY call (M-D6) differs from Wave 1 practice** (OQ-1). If the owner rules for Mệnh units, the identity rows become gap units; the themed claims must then be linked, not duplicated.
- **Expected results are engine-reproduced**, not independent; placements are production output (F-01 open).
- **Rights.** The JSON quotes classical clauses literally (MIT transcription of a traditional text); the Markdown uses anchors of at most six characters; the Vietnamese glosses are B3 literal glosses, not reviewed editorial text.
