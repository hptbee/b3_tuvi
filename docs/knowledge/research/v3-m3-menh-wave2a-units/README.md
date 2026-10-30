# M3 Mệnh wave 2a: Thiên Cơ and Thiên Lương units

**Date:** 2026-10-30. **Follows:** the merged plan [v3-m3-menh-batch-1](../v3-m3-menh-batch-1/README.md), which held `menh:thien_co` and `menh:thien_luong` for wave 2 because both cells are CONFLICTING (B4D08; B4D03 with DSP-40). Serves [MASTER_ROADMAP M3](../../../planning/MASTER_ROADMAP.md) task 2. Format and conventions: the wave 1b packet [v3-m3-menh-wave1b-units](../v3-m3-menh-wave1b-units/README.md), reused exactly except where this file says otherwise.

**Author:** Claude (claude-opus-5-5), AI domain research. This is **not** a human, expert or owner decision and **not** a release.
- `method: NONE`, `releaseAuthority: NONE`, `scope: RESEARCH_ONLY`.
- Every unit is `publication: WITHHELD`, `sourceFidelity: NOT_REVIEWED`, `traditionalValidation: NONE`.
- Source authentication and rights stay UNRESOLVED. No runtime, frozen, decision or registry file is changed.

## State of this packet

This packet carries the **authored domain content**, the **witness fixtures** and the mechanical layer specified in [SONNET_BUILD_SPEC.md](SONNET_BUILD_SPEC.md): the deterministic builder, the generated `wave2a-units.json`, the strict validator, the witness-verification tool and the tamper tests. Results of the committed run: `node build-units.mjs --check` current (44 units; byCell 21/23; encodeStatus READY 2, READY_PENDING_DECISION 29, ENCODABLE_PENDING_RESEARCH 12, MIGRATION_PENDING 1; positives APPLIES 14, APPLIES_UNDER_CONVENTION 10, CONTESTED 2, UNRESOLVED 18; 194 witnesses; 39 relations; 7 live peers); `node tools/verify-witnesses.mjs` 194 of 194 witnesses ok, 0 failures (incl. per-profile Tứ Hóa carrier recomputation and `hoaStatementOk`); `node validate-wave2a.mjs` valid; `node --test validate-wave2a.test.mjs` all tests pass, 0 skipped (the 16 tamper tests, two of them on the engine). The engine evidence is production-engine output, not an independent golden (F-01 open).

## Files

| File | Kind | Contents |
| --- | --- | --- |
| [units.src.mjs](units.src.mjs) | authored | 44 units (21 Thiên Cơ, 23 Thiên Lương): origin wrapper on every node, alternatives, glosses (EN, VI), valence, domains, status, blockers; the exclusion catalog and its rule; `SEAT_LABELS` and the source-bound `seatValue` / `seatLabelLeaf`; identity clauses, excluded spans, Rule E relations |
| [conventions.local.json](conventions.local.json) | authored | Four unruled packet-local conventions, all D-8: `M3W2A-EX-DOMAIN`, `M3W2A-WITNESS-VARIANT`, `M3W2A-TWO-SEAT`, `M3W2A-341-READING` |
| [witness-requirements.json](witness-requirements.json) | authored | 174 source-justified requirements (facts the rule needs, and the result the rule gives), written before the chart search |
| [witness-inputs.json](witness-inputs.json) | fixtures | 194 ENGINE_CAST witnesses: birth input, required and observed facts, expected result (source-rule oracle), decisive set, every alternative result, and for Tứ Hóa units the per-profile carriers (five D-3 profiles) |
| [SOURCE_EVIDENCE.md](SOURCE_EVIDENCE.md) | evidence | J2 pin and line hashes, clause inventory, disputes, brightness and Tứ Hóa evidence, geometry, existing encodings |
| [ENGINEERING_HANDOFF.md](ENGINEERING_HANDOFF.md) | handoff | For Codex B: encodings, conventions, predicates, migrations, limits |
| [SONNET_BUILD_SPEC.md](SONNET_BUILD_SPEC.md) | spec | Exact mechanical tasks: builder, generated JSON, validator, hash and witness verification, tamper tests |
| [build-units.mjs](build-units.mjs) | tool | Deterministic builder: `node build-units.mjs` writes, `--check` fails if `wave2a-units.json` is stale |
| [wave2a-units.json](wave2a-units.json) | generated | The 44 units in the wave 1b field layout, relations, identity clauses, excluded spans, counts |
| [tools/eval-lib.mjs](tools/eval-lib.mjs), [tools/verify-witnesses.mjs](tools/verify-witnesses.mjs) | tool | Read-only engine re-cast of every witness (result, decisive set, alternative results, `tuHoaProfiles` carriers, `hoaStatement`) |
| [witness-verification.json](witness-verification.json) | generated | Output of `tools/verify-witnesses.mjs` (194 / 194 ok, units SHA-256) |
| [validate-wave2a.mjs](validate-wave2a.mjs), [validate-wave2a.test.mjs](validate-wave2a.test.mjs) | tool | Static validator (CI) and the node:test suite with the 16 tamper tests |

## Method

1. **Clause set.** All 34 plan rows are covered (17 per cell). Two are STAR_IDENTITY (J2:147 天機屬木…為兄弟主, J2:332 天梁屬土…主壽星: "governs is not occupies", contract §3.2). The 入限 spans J2:160–162 and J2:344–347 are TEMPORAL and excluded. Rows with genuinely different conditions are split (EDITORIAL_SPLIT); a row whose conditions do not differ is not split (J2:342, J2:156 keep their vocational remark inside the unit).
2. **Literal clause and hash.** Each unit cites its J2 line, the LF line SHA-256 and the literal clause; the plan row's segments and clause hash recompute against the pinned J2 (`b824c61e…`). Bytes were re-hashed for this packet.
3. **Trees.** Only stated conditions are encoded; every node carries an explicit origin. Placeholders are `operand: formation` (or `brightness` for 閑) with a specific `placeholderFor`; a missing predicate would be a SOURCE_STATED placeholder with `predicateNeed` (none is needed here: the only star-at-branch clause, J2:343 破軍卯酉, has an exact structural equivalent, see 5). Disjunctions are kept.
4. **Conflicts kept, never resolved.**
   - **B4D08 / S90 stems** (J2:148, 150): 壬 is J2-only; Nhâm charts are UNRESOLVED (`M3W2A-WITNESS-VARIANT`), J2_TEXT and SCAN_S90 recorded. T1 grades (B4D08 proper) cannot reach a J2 clause under the proposed source-bound D-1; kept as a visible cross-profile difference.
   - **B4D03** (天梁 申: J2:338 陷 vs J2:341 入廟): 申 is CONTESTED in the seat table; `M3W2A-TWO-SEAT` keeps Thân UNRESOLVED in J2:338 (INTERSECTION = the SPECS encoding, BOTH_SEATS recorded); `M3W2A-341-READING` keeps J2:341's seat-list vs grade reading open (HWF-10).
   - **DSP-40**: as above for J2:338; J2:335 keeps both favourable seats.
   - **Internal contradictions** (an own-entry adverse clause that always holds on the row's charts): recorded as LIVE_PEER → CONTESTED, never EXCLUDED, by the stated rule `M3W2A-EX-DOMAIN` clause (c). The exclusion reading is recorded per unit (`ENTAILED_AS_ARM`).
5. **Conventions and alternatives.** Every PROJECT_CONVENTION or SCHOOL_RULE node lists its alternatives as rewritten trees (§7.2): DSP-59 / DSP-64 / DSP-11, EX-2, SCOPE-1, B3-ADJ-v1-016, DSP-12, RD-10 / DSP-58 sex gates, EX-4 / EX-1, ATT-CONT (wave 1a registry), FDEF, and the four local ones. Unreachable alternatives are `inadmissible` with the reason (e.g. DSP-59 ALL_MEMBERS on 機月天梁合太陽: Thái Dương never enters Thiên Cơ's zone).
   - **EX-4 / EX-1 arm selection: one stated rule, `M3W2A-EX-DOMAIN`** = M3W1B-EX-DOMAIN (domains overlap; conditions co-satisfiable by seat, stem, sex) + clause (c) entailment → LIVE_PEER. For a Tứ Hóa trigger, stems come from the D-3 complete profiles (J2:156 化忌: Mậu in all five). Each unit's `exclusionRule` lists included and not-included arms with reasons.
   - **ATT-CONT** is applied only within its registered scope (更/若還/則, trailing remark, second hemistich): 02b, 14b, 16b, 17c. It is not applied to 03c, 06b or 14b of Thiên Lương (no carried condition / no marker).
   - **D-1, source-bound.** Every unit with a host brightness leaf gets the generated `SCH.BRIGHTNESS / SEAT_LABEL_OWN_TABLE` alternative, but with the OD-D1-D6 proposal semantics, not the frozen wave 1 projection: the host's own J2 table only; folds 入廟→廟, 旺地→旺, 陷地→陷, 和平→平和; 利益 and 不得地 their own grades; UNKNOWN and CONTESTED seats UNRESOLVED; a 閑 overlay seat decided only if {grade, 陷, 閑} agree; no-referent words UNRESOLVED; the word 閑 always UNRESOLVED. 閑宮 clauses get the school alternative `IDLE_SEAT_J2_59` (the seats J2:59 itself lists).
   - **D-3.** 天機化忌 is a `tu_hoa` leaf (determinate where every registered table agrees). Tứ Hóa star ids in lists stay under the transformed-operand guard (UNRESOLVED); the per-profile carriers are recorded on every witness of a Tứ Hóa unit (`tuHoaProfiles`), slots never mixed.
6. **Rule E** (AI ruling, as wave 1b): opposite polarity + co-satisfiable + domain overlap → LIVE_PEER unless one is the other's arm. Candidate pairs were enumerated on the engine pool. 7 live peers (unruled, fail-closed): thien_co:08–04 (Dậu), 09–17 (female), 03c–04, thien_luong:17a–17b, thien_co:11–thien_luong:17b (cross-cell, same charts), thien_co:08–J2:295 (Mậu), thien_co:04–J2:295. External peers are cited by J2 line and clause hash.
7. **Witnesses.** Requirements first ([witness-requirements.json](witness-requirements.json)); then a read-only engine search from scratch scripts outside the repository: a deterministic seeded pool of 60,000 birth inputs (1940–2024, days 1–28, even hours), calendar certainty COMPUTED only, 7,401 charts with Thiên Cơ or Thiên Lương in Mệnh. No star was relocated.
   - Expected results come from a **source-rule oracle** that restates each unit's rule over chart facts without reading the trees. It agrees with the evaluator (wave 1b `eval-lib.mjs`) on all 7,401 × 44 evaluations (0 mismatches). Decisive sets and alternative results are the mechanical §7.2 rewrite. They are **not independent goldens**: placements are production-engine output (F-01 open).
   - Per unit: ≥1 POSITIVE, ≥2 NEGATIVE (one stated operand varied with the host in Mệnh, and host absent), UNRESOLVED / EXCLUDED / CONTESTED where reachable, one chart per convention decisive in the pool, and one chart where the source-bound seat-label alternative changes the result.

## Per-unit table

Anchors are at most six characters. P / N / other counts POSITIVE, NEGATIVE and other witnesses; braces list the decisive conventions of the first positive witness.

| Unit | J2 | Anchor | Valence | Domains | encodeStatus | Positive result | P / N / other | Blockers |
| --- | ---: | --- | --- | --- | --- | --- | --- | --- |
| `thien_co:02a` | 147 | 入廟身長肥胖 | NEUTRAL | CHARACTER | READY_PENDING_DECISION | UNRESOLVED | 1 / 2 / 2 | D-1 (SCH.BRIGHTNESS); D-8a (SCOPE-1) |
| `thien_co:02b` | 147 | 性急心慈，機 | MIXED | CHARACTER | READY_PENDING_DECISION | UNRESOLVED {ATT-CONT} | 1 / 2 / 2 | D-1 (SCH.BRIGHTNESS); D-8 (ATT-CONT); D-8a (SCOPE-1) |
| `thien_co:03a` | 147 | 與天梁會合善 | FAVOURABLE | CHARACTER | READY_PENDING_DECISION | APPLIES | 1 / 2 / 1 | DSP-11; DSP-64 |
| `thien_co:03b` | 147 | 乙丙丁生人遇 | FAVOURABLE | FORTUNE | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 2 / 1 | D-1 (SCH.BRIGHTNESS); RU.READING_OPEN (遇之) |
| `thien_co:03c` | 147 | 得左右昌曲魁 | FAVOURABLE | STATUS, OFFICE | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {DSP-59, DSP-64} | 1 / 2 / 2 | DSP-11; DSP-59; DSP-64 |
| `thien_co:04` | 147 | 加巨門羊陀火 | UNFAVOURABLE | STATUS, WEALTH, VOCATION | READY_PENDING_DECISION | CONTESTED | 2 / 2 / 1 | B3-ADJ-v1-016; D-3 (SCH.TU_HOA); DSP-12 |
| `thien_co:05` | 147 | 女命入廟性剛 | FAVOURABLE | CHARACTER, MARRIAGE, CHILDREN | READY_PENDING_DECISION | UNRESOLVED | 1 / 2 / 1 | D-1 (SCH.BRIGHTNESS); D-8a (SCOPE-1) |
| `thien_co:06` | 147 | 天梁太陰巨門 | UNFAVOURABLE | MORALITY, STATUS, MARRIAGE, CHILDREN | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 3 / 0 | DSP-12; RU.READING_OPEN (見…沖合財帛) |
| `thien_co:07` | 148 | 子午宮入廟， | FAVOURABLE | STATUS, WEALTH | READY_PENDING_DECISION | APPLIES | 1 / 3 / 1 | D-1 (seat label: SCH.BRIGHTNESS/GRADE_AS_CONDITION); D-8 (M3W2A-EX-DOMAIN arm selection); D-8 (M3W2A-WITNESS-VARIANT) |
| `thien_co:08` | 149 | 卯酉宮旺地與 | FAVOURABLE | STATUS, WEALTH | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {RD-10} | 1 / 2 / 2 | D-1 (SCH.BRIGHTNESS); D-1 (seat label); D-3 (SCH.TU_HOA); D-8 (M3W2A-EX-DOMAIN arm selection); D-8 (M3W2A-EX-DOMAIN clause c) |
| `thien_co:09` | 150 | 寅申宮得地與 | FAVOURABLE | STATUS, WEALTH | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {RD-10} | 1 / 2 / 2 | D-1 (seat label); D-8 (M3W2A-EX-DOMAIN arm selection); D-8 (clause c); D-8 (M3W2A-WITNESS-VARIANT) |
| `thien_co:10` | 151 | 巳亥宮和平， | MIXED | FORTUNE | READY_PENDING_DECISION | APPLIES | 1 / 3 / 0 | D-1 (seat label) |
| `thien_co:11` | 152 | 辰戌宮利益與 | FAVOURABLE | FORTUNE | READY_PENDING_DECISION | APPLIES | 1 / 2 / 1 | D-1 (seat label); D-8 (M3W2A-EX-DOMAIN arm selection) |
| `thien_co:12` | 153 | 丑未宮陷地， | FAVOURABLE | STATUS, WEALTH | READY_PENDING_DECISION | APPLIES | 2 / 2 / 3 | D-1 (SCH.BRIGHTNESS); D-1 (seat label); D-3 (SCH.TU_HOA); D-8 (M3W2A-EX-DOMAIN arm selection) |
| `thien_co:13` | 153 | 乙壬生人祿合 | FAVOURABLE | WEALTH, STATUS | READY_PENDING_DECISION | APPLIES | 1 / 2 / 1 | D-1 (seat label); D-3 (SCH.TU_HOA); D-8 (M3W2A-EX-DOMAIN arm selection) |
| `thien_co:14a` | 155 | 機月天梁合太 | FAVOURABLE | WEALTH, PROPERTY | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {DSP-64} | 1 / 3 / 2 | D-1; D-3; D-8 (M3W2A-EX-DOMAIN arm selection); DSP-11; DSP-59; DSP-64 |
| `thien_co:14b` | 155 | 官員得遇科權 | FAVOURABLE | STATUS, OFFICE | READY_PENDING_DECISION | UNRESOLVED {DSP-59, DSP-64} | 1 / 3 / 1 | D-1; D-3; D-8 (ATT-CONT); D-8 (M3W2A-EX-DOMAIN arm selection); DSP-59; DSP-65 |
| `thien_co:15` | 156 | 天機化忌落閑 | UNFAVOURABLE | STATUS, WEALTH, LONGEVITY, VOCATION | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 3 / 0 | D-1; D-3; Q-BR-01 part A (閑) |
| `thien_co:16a` | 158 | 天機女命吉星 | FAVOURABLE | CHARACTER | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 2 / 0 | D-8 (M3W2A-EX-DOMAIN arm selection); RU.UNDEFINED_SET (吉星) |
| `thien_co:16b` | 158 | 權祿宮中逢守 | FAVOURABLE | STATUS | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 2 / 1 | D-3; D-8 (ATT-CONT); D-8 (M3W2A-EX-DOMAIN arm selection); DSP-65; RU.READING_OPEN (守照) |
| `thien_co:17` | 159 | 天機星與太陰 | UNFAVOURABLE | MORALITY, STATUS, WEALTH | READY | APPLIES | 1 / 3 / 1 | — |
| `thien_luong:02` | 332 | 厚重清秀，聰 | FAVOURABLE | CHARACTER, LONGEVITY | READY_PENDING_DECISION | APPLIES | 1 / 2 / 1 | D-8a (SCOPE-1) |
| `thien_luong:03` | 332 | 與天機同行居 | FAVOURABLE | STATUS, CHARACTER | ENCODABLE_PENDING_RESEARCH | APPLIES | 1 / 2 / 1 | RU.READING_OPEN (同行 zone) |
| `thien_luong:04` | 332 | 左右昌曲嘉會 | FAVOURABLE | STATUS, OFFICE | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {DSP-59, DSP-64} | 1 / 2 / 1 | DSP-11; DSP-59; DSP-64 |
| `thien_luong:05a` | 332 | 要入廟方富貴 | FAVOURABLE | WEALTH, STATUS | READY_PENDING_DECISION | UNRESOLVED | 1 / 2 / 1 | D-1 (SCH.BRIGHTNESS); D-8a (SCOPE-1) |
| `thien_luong:05b` | 332 | 陷地遇火羊破 | UNFAVOURABLE | STATUS, KIN, LONGEVITY | READY_PENDING_DECISION | UNRESOLVED | 1 / 2 / 2 | D-1 (SCH.BRIGHTNESS); DSP-11; DSP-64 |
| `thien_luong:06a` | 332 | 逢天機耗殺清 | MIXED | VOCATION, STATUS | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 2 / 1 | DSP-11; DSP-64; RU.UNDEFINED_SET (耗殺) |
| `thien_luong:06b` | 332 | 六壬生人，亥 | FAVOURABLE | WEALTH, STATUS | READY | APPLIES | 1 / 3 / 0 | — |
| `thien_luong:07a` | 333 | 女命有男子之 | NEUTRAL | CHARACTER | READY_PENDING_DECISION | APPLIES | 1 / 2 / 1 | D-8a (SCOPE-1) |
| `thien_luong:07b` | 333 | 入廟富貴 | FAVOURABLE | WEALTH, STATUS | READY_PENDING_DECISION | UNRESOLVED | 1 / 2 / 1 | D-1 (SCH.BRIGHTNESS); D-8a (SCOPE-1) |
| `thien_luong:07c` | 333 | 陷地加殺傷夫 | UNFAVOURABLE | MARRIAGE, CHILDREN, MORALITY, STATUS | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 2 / 1 | D-1 (SCH.BRIGHTNESS); RU.UNDEFINED_SET (殺) |
| `thien_luong:08` | 334 | 子午宮入廟， | FAVOURABLE | FORTUNE, WEALTH | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {DSP-58} | 2 / 2 / 2 | D-1 (SCH.BRIGHTNESS); D-1 (seat label); D-8 (M3W2A-EX-DOMAIN arm selection) |
| `thien_luong:09` | 335 | 卯宮入廟酉宮 | FAVOURABLE | STATUS, WEALTH | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {DSP-58} | 1 / 2 / 1 | D-1 (SCH.BRIGHTNESS); D-1 (seat label); D-8 (M3W2A-EX-DOMAIN arm selection) |
| `thien_luong:10` | 336 | 辰戌宮入廟， | FAVOURABLE | STATUS, WEALTH | READY_PENDING_DECISION | APPLIES | 2 / 2 / 2 | D-1 (SCH.BRIGHTNESS); D-1 (seat label); D-8 (M3W2A-EX-DOMAIN arm selection) |
| `thien_luong:11` | 337 | 丑未宮入廟， | FAVOURABLE | STATUS, WEALTH | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {DSP-58} | 1 / 2 / 1 | D-1 (SCH.BRIGHTNESS); D-1 (seat label); D-8 (M3W2A-EX-DOMAIN arm selection) |
| `thien_luong:12` | 337 | 六戊生人大貴 | FAVOURABLE | STATUS | READY_PENDING_DECISION | APPLIES | 1 / 3 / 0 | D-1 (seat label); D-8 (M3W2A-EX-DOMAIN arm selection) |
| `thien_luong:13` | 338 | 寅宮入廟申宮 | FAVOURABLE | STATUS, WEALTH | **MIGRATION_PENDING** (if new: READY_PENDING_DECISION) | APPLIES_UNDER_CONVENTION {DSP-58, EX-4} | 1 / 2 / 1 | D-1; D-1 (seat label); D-8 (M3W2A-EX-DOMAIN arm selection); D-8 (M3W2A-TWO-SEAT); D-8 (which entry governs the pair); existing SPECS candidate CSI-v2-thien_dong-menh-24: migrate, do not encode twice |
| `thien_luong:14a` | 340 | 天梁之曜數中 | FAVOURABLE | CHARACTER | READY_PENDING_DECISION | APPLIES | 1 / 2 / 1 | D-8 (M3W2A-EX-DOMAIN arm selection); D-8a (SCOPE-1) |
| `thien_luong:14b` | 340 | 左右昌曲來會 | FAVOURABLE | STATUS, WEALTH | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {DSP-59, DSP-64} | 1 / 2 / 1 | D-1 (SCH.BRIGHTNESS); D-8 (M3W2A-EX-DOMAIN arm selection); DSP-11; DSP-59; DSP-64 |
| `thien_luong:15` | 341 | 天梁星宿壽星 | FAVOURABLE | STATUS, OFFICE | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 2 / 1 | B4D03 / HWF-10; D-8 (M3W2A-341-READING); D-8 (M3W2A-EX-DOMAIN arm selection); RU.READING_OPEN (機日文昌左右同) |
| `thien_luong:16` | 342 | 天梁遇火落閑 | UNFAVOURABLE | KIN, HEALTH, WEALTH, VOCATION | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 3 / 1 | D-1 (SCH.BRIGHTNESS); DSP-11; DSP-64; Q-BR-01 part A (閑) |
| `thien_luong:17a` | 343 | 辰戌機梁非小 | FAVOURABLE | FORTUNE | READY_PENDING_DECISION | CONTESTED | 1 / 3 / 0 | D-8 (M3W2A-EX-DOMAIN arm selection); D-8 (clause c) |
| `thien_luong:17b` | 343 | 破軍卯酉不為 | UNFAVOURABLE | FORTUNE | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 2 / 0 | RU.READING_OPEN (破軍卯酉) |
| `thien_luong:17c` | 343 | 女人得此為孤 | UNFAVOURABLE | KIN, MARRIAGE, CHILDREN | ENCODABLE_PENDING_RESEARCH | UNRESOLVED {ATT-CONT} | 1 / 3 / 0 | D-8 (ATT-CONT); RU.READING_OPEN (得此) |

The generated JSON carries the full blocker strings (e.g. `D-1 (seat label: SCH.BRIGHTNESS/GRADE_AS_CONDITION)`); the table abbreviates some.

## Results

- **44 units:** 21 Thiên Cơ, 23 Thiên Lương. **encodeStatus:** 2 READY (thien_co:17, thien_luong:06b), 29 READY_PENDING_DECISION, 12 ENCODABLE_PENDING_RESEARCH, 0 NEEDS_PREDICATE, 1 MIGRATION_PENDING. Every READY unit depends on no D-* decision and no packet-local convention.
- **Positive-witness result:** 14 APPLIES, 10 APPLIES_UNDER_CONVENTION, 2 CONTESTED, 18 UNRESOLVED.
- **194 witnesses:** 48 POSITIVE, 100 NEGATIVE, 39 UNRESOLVED, 4 CONTESTED, 3 EXCLUDED; 194 / 194 verified in scratch; requirements 174 / 174 met.
- **39 relations**, 7 LIVE_PEER, 13 SHOWN_TOGETHER; 19 ENCODED_AS_EXCLUSION relations are generated from `exclusionRule`.

## Findings (flagged for the owner and Codex)

- **F1. Two internal contradictions in the Thiên Cơ entry, kept CONTESTED.** At Dậu, J2:147 加巨門…為下局 always holds (Cự Môn always co-hosts there) against J2:149 財官格. On female Dần/Thân charts, J2:159 always holds against J2:150 財官格 (masked to UNRESOLVED by the open J2:147 female arm). SPECS precedents disagree on how to treat such pairs (DSP-66 report-both against CSI-v2-thien_dong-menh-09 exclusion); `M3W2A-EX-DOMAIN` (c) chooses report-both and records the other (D-8).
- **F2. J2:343 contradicts itself on its literal reading.** 破軍卯酉 holds exactly when Thiên Lương is at Thìn/Tuất, so 辰戌機梁非小補 and 破軍卯酉不為良 fall on the same charts. thien_luong:17a is CONTESTED on every chart where it matches; the other reading (a Phá Quân Mệnh) is not this cell.
- **F3. Structural facts** (engine pool, all 12 seats): Thái Dương never enters Thiên Cơ's zone; Phá Quân never enters Thiên Lương's zone; Thiên Cơ and Thái Dương are both in Thiên Lương's zone only at Tí/Ngọ; 天梁太陰巨門 (J2:147) are exactly Thiên Cơ's three possible co-hosts.
- **F4. Profile `w2-iztro-juan2` and B4D03.** The profile prints 天梁 申 = 陷 only. J2:341 lists 申 among 入廟 seats. If HWF-10 reads J2:341 as a grade statement, that cell is CONTESTED (OD-D1-D6 item 3). This packet treats it as CONTESTED. Consequence: under J2 a Thiên Lương 陷 leaf is never MATCH (thien_luong:05b, 07c can be at best UNRESOLVED).
- **F5. A stem variant the plan missed.** The S90 scan omits 壬 from J2:148 and J2:150 (KRB6-M-CO-SCAN records the difference but no unit used it).
- **F6. Unlisted DSP-22 pairs:** 149/295 (Mậu opposite: live peer), 152/336, 204/338 (also flagged by the reconciliation), 150/255 and 257, 335/166.
- **F7. Existing encoding.** J2:338 is the primary locator of CSI-v2-thien_dong-menh-24 (reserved for this cell by the reconciliation inventory): thien_luong:13 is MIGRATION_PENDING with both exclusion forms recorded (`EX-4/WHICH_ENTRY_THIEN_DONG`). No other line of either cell is a primary locator.
- **F8. Plan corrections.** thien_luong-01 is STAR_IDENTITY, not a SCOPE-1 unit; thien_luong-03 (同行) is not fully DETERMINATE beyond the shared palace; thien_co-06 is OTHER_PALACE-conditioned (Tài Bạch).

## Convention reachability

Alternatives never decisive in the pool are listed in `witness-inputs.json → neverDecisiveInPool` (22 entries). Each is masked by a sibling: SCOPE-1/ADD on grade-keyed units (the brightness leaf stays UNRESOLVED); the inner quorum alternatives of thien_co:14b (the Tứ Hóa quorum is always UNRESOLVED); ATT-CONT on 16b (the second RU stays open); M3W2A-341-READING/GRADE_TEMPLE (the 機日 RU stays open); B3-ADJ HOST_PLUS_OPPOSITE on thien_co:04 and the :13 arm (the Hóa Kỵ member keeps it UNRESOLVED).

## Limitations

- **Single witness family.** J2 (W2 iztro) plus a bounded scan transcript of the same family; nothing is print-authenticated; no human or expert review.
- **AI rulings:** `M3W2A-EX-DOMAIN` (incl. clause c), the Rule E domain rule, the domain tags, and the ATT-CONT scope are AI rulings (D-8). The four local conventions are unruled.
- **Expected results are engine-reproduced, not independent goldens** (F-01). The oracle shares the chart facts with the engine; it is independent only of the authored trees.
- **Rights.** The JSON quotes J2 clauses literally (MIT-licensed transcription of a traditional text); the Markdown uses anchors of at most six characters; no Vietnamese book or modern commentary is quoted; the Vietnamese glosses are B3 literal glosses, not reviewed editorial text. This is not a rights clearance.
- **Policy.** OD-INTERP-01/02: adverse kin, longevity, morality and health clauses are kept whole. Rule G: traditional images, never predictions.
