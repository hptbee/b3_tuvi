# M3 Mệnh wave 1b: Cự Môn and Thiên Tướng units

**Date:** 2026-10-29; revised 2026-10-30 after independent review (2 HIGH, 5 MEDIUM, 4 LOW fixed; see the PR). **Follows:** the merged plan [v3-m3-menh-batch-1](../v3-m3-menh-batch-1/README.md) (wave 1: pha_quan, vu_khuc, cu_mon, thien_tuong). This packet authors `menh:cu_mon` and `menh:thien_tuong`; `menh:pha_quan` and `menh:vu_khuc` are authored separately (wave 1a). Serves [MASTER_ROADMAP M3](../../../planning/MASTER_ROADMAP.md#m3--per-cell-p2-coverage-pri-1-critical-path-for-user-value) task 2.

**Author:** Claude (claude-opus-5-5), AI domain research. This is **not** a human, expert or owner decision and **not** a release.
- `method: NONE`, `releaseAuthority: NONE`, `scope: RESEARCH_ONLY`.
- Every unit is `publication: WITHHELD`, with `sourceFidelity: NOT_REVIEWED` and `traditionalValidation: NONE`.
- Source authentication and rights stay UNRESOLVED.
- Nothing here changes a runtime file, a frozen file, an owner decision or a reviewer registry.

## Files

| File | Kind | Contents |
| --- | --- | --- |
| [units.src.mjs](units.src.mjs) | authored | 50 units. Each one has an origin wrapper on every tree node, its recorded alternatives, glosses (EN, VI), valence, domains, status and blockers. Also the identity clauses, the excluded 入限 spans and the Rule E relation list. |
| [conventions.local.json](conventions.local.json) | authored | Three unruled packet-local conventions, all D-8: `M3W1B-ROW-SEAT` (a seatless stem verdict inside a table row, J2:315), `M3W1B-ATT-SCOPE` (a list after a grade-keyed clause, J2:292) and `M3W1B-EX-DOMAIN` (which adverse clauses become exclusion arms). Same format as the P1/P2 registries. |
| [witness-inputs.json](witness-inputs.json) | fixtures | 200 ENGINE_CAST witnesses. Each records its birth input, the observed chart facts, the required facts, the expected result with its decisive set, and the result under every recorded alternative (including the D-1 seat-label profile). They were found by a read-only engine search run outside the repository. |
| [build-units.mjs](build-units.mjs) | build | Builds `wave1b-units.json` from the two files above and checks it (below). `--check` verifies the committed file. |
| [wave1b-units.json](wave1b-units.json) | derived | The machine-readable units. They follow the `star-specs.json` unit layout; extra fields are listed in [ENGINEERING_HANDOFF.md](ENGINEERING_HANDOFF.md). |
| [tools/eval-lib.mjs](tools/eval-lib.mjs), [tools/verify-witnesses.mjs](tools/verify-witnesses.mjs) | evidence tool | Re-casts every witness on the production engine and evaluates the unit (contract §7.1, §7.2) |
| [witness-verification.json](witness-verification.json) | evidence | 200 of 200 witnesses as expected (result, decisive set and every alternative result), 0 failures; bound to the units file by SHA-256 |
| [validate-wave1b.mjs](validate-wave1b.mjs), [validate-wave1b.test.mjs](validate-wave1b.test.mjs) | research CI | Static validator (no engine) and node:test: the committed packet passes; an independent plain-fs re-hash; plan coverage; the MIGRATION_PENDING and seat-label checks; 14 tamper tests (wrong data must fail) |
| [SOURCE_EVIDENCE.md](SOURCE_EVIDENCE.md) | evidence | J2 pin and line hashes, the records, the disputes scan, and the cross-entry lines |
| [ENGINEERING_HANDOFF.md](ENGINEERING_HANDOFF.md) | handoff | For Codex P: encodings, missing predicates, conventions, limits and witness fixtures |

Reproduce from this directory:

```text
node build-units.mjs --check          # units current
node tools/verify-witnesses.mjs       # engine evidence (writes witness-verification.json)
node validate-wave1b.mjs              # research CI
node --test validate-wave1b.test.mjs
```

## Method

1. **Clause set.** Every plan row of the two cells is covered (`menh-batch.authored.json`, 22 + 17 rows). The plan's first clauses are 9 + 4 rows; the deferred rows are authored too, including adverse and sensitive ones (OD-INTERP-01/02). The build fails if a row is uncovered.
   - Two opening rows are **star identity**, not placement, and are not Mệnh units: J2:292 巨門水… and J2:312 天相水…為官祿主 (contract §3.2, "governs is not occupies").
   - Rows that hold several conditions are split (EDITORIAL_SPLIT). Each part's clause is a literal substring of the plan row.
   - The 入限 lines (J2:307–310, 327–330) are temporal and stay excluded, as in the plan.
2. **Literal clause and hash.** Each unit carries:
   - its J2 line and LF line SHA-256;
   - the literal clause and its hash;
   - the plan row's segments and clause hash. These are recomputed against the pinned J2 (`b824c61e…`); the plan's line hash must match.
3. **Trees.** Only conditions the source states are encoded. Every node carries an explicit origin, and the build refuses a node without one:
   - `SOURCE_STATED`;
   - `SCHOOL_RULE`: SCH.BRIGHTNESS (D-1) or SCH.TU_HOA (D-3);
   - `PROJECT_CONVENTION`, with its registry id;
   - `RESEARCH_UNRESOLVED`: RU.READING_OPEN or RU.UNDEFINED_SET.

   Every placeholder uses `operand: formation`, the only placeholder class the evaluator accepts; these nodes are never formation predicates. `placeholderFor` names exactly what is open (e.g. `遇 operand`, `同行 …`, `局中得遇 / 化吉`, `殺星`, `吉星`). A missing predicate (body_palace, solo_host) is a SOURCE_STATED node with `predicateNeed` and `unresolvedReason: PREDICATE_UNSUPPORTED`. Disjunctions are kept, such as 左右, 武破 and 羊陀火鈴.
4. **Conventions and alternatives.** Every PROJECT_CONVENTION or SCHOOL_RULE node lists its recorded alternative readings as full rewritten trees (§7.2). These include DSP-59 ALL_MEMBERS / HOST_ANY, DSP-64 zone, DSP-11 placeholder TRUE / FALSE, EX-2 ANY_SINGLE (on exclusion-side 會-lists), SCOPE-1 REPLACE / ADD, EX-4 / EX-1 NOT_EXCLUSION, DSP-58 ALL_CHARTS, B3-ADJ-v1-016 HOST_PLUS_OPPOSITE, M3W1B-ROW-SEAT UNATTACHED and M3W1B-ATT-SCOPE GENERAL.
   - **D-1 seat-label profile** (same id and approach as wave 1a): every unit with a host brightness leaf (16 units, including the J2:306 female EX-4 arm of the Cự Môn rows) carries a generated `SCH.BRIGHTNESS / SEAT_LABEL_OWN_TABLE` alternative. It replaces each host brightness leaf by the seats the host's own Mệnh table labels with that grade (`SEAT_LABELS` in units.src.mjs; 不得地 is its own label, matching only the 不入廟 set). It is a school alternative, so it is never counted as a decisive convention, but its result is recorded on every witness. It changes results: e.g. cu_mon:02b/02c, 21a–c become APPLIES on solo seats; cu_mon:22, 08a/08b and thien_tuong:05a become DOES_NOT_APPLY (J2's tables label no Cự Môn seat 陷); female Cự Môn table rows become APPLIES; cu_mon:19 becomes EXCLUDED at 入廟 seats.
   - Alternatives that cannot be computed yet are listed in `notComputable`: D-1 GRADE_AS_CONDITION on every table row, SCOPE-1 DIRECTIONAL, EX-1 PAIR_LEVEL / ENTRY_LEVEL, DSP-65 DISJUNCTIVE and DSP-12 inside a quorum.
   - Structurally impossible readings are listed in `inadmissible` (A3), with the reason, and not generated: e.g. DSP-59 ALL_MEMBERS / HOST_ANY, DSP-64 and EX-2 ANY_SINGLE on the J2:326 [破軍, 七殺] quorum (Thất Sát never enters Thiên Tướng's zone; neither star ever shares its palace), and the 破 leg of 武破同 in thien_tuong:15a/15b.
5. **Precedents followed:**
   - The seat-label precedent (CSI-v1-tu_vi-menh-03) for table rows.
   - **EX-4 / EX-1 arm selection: one strict, recorded rule, M3W1B-EX-DOMAIN** (AI ruling, D-8). An own-entry adverse clause is an EX-4 arm of a favourable table row, or an EX-1 arm of a favourable clause in the same verse block or sentence, only when its verdict domains overlap the clause's domains and its conditions (seat, stem, sex) can hold on the same chart. The full catalog of adverse clauses per entry is in units.src.mjs; each unit's `exclusionRule` lists the arms included and every adverse clause not included, with the reason. The literal reading (every adverse own-entry clause an arm) is the recorded alternative, NOT_COMPUTABLE_YET. Under this rule J2:312 更加火鈴巨機 (HEALTH/LONGEVITY) is an arm of no Thiên Tướng row, J2:326 is not an arm of the FORTUNE-only rows thien_tuong:07/12, and J2:293 and J2:302 are refused for every Cự Môn row on domain, not on topic. Sex gates follow the DSP-58 ruling.
   - **One shape for 會-list counter-conditions:** the DSP-59 quorum on both sides (CSI-v1-tu_vi-menh-03 precedent), with the EX-2 any-single shape as its recorded alternative (EX-2 / ANY_SINGLE). Single-star 遇/逢 keep the EX-2 shape.
   - **Duplicates of existing encodings** (wave 1a practice): every unit's primary line was searched in SPECS and star-specs. Only J2:316 is the primary locator of an existing candidate, `CSI-v1-tu_vi-menh-23`: thien_tuong:09 is MIGRATION_PENDING (`encodeStatusIfNew` READY_PENDING_DECISION), with both exclusion forms recorded (the Thiên Tướng EX-4 arm here, the Tử Vi counter-verse exclusion of the SPECS candidate as `EX-4 / WHICH_ENTRY_TU_VI`); which entry governs is D-8.
   - **Vocational clauses** (僧道 J2:313, 空門 J2:323) follow wave 1a: a chart-conditioned statement whose vocation scopes the statement and is never a condition node (READY_PENDING_DECISION).
   - **One rule for D-1 on table rows of both polarities:** every table row carries the D-1 seat-label blocker and is never READY; the builder enforces that no unit depending on a D-* decision (including the packet conventions, D-8) is READY.
   - SCOPE-1 for host-only generic clauses, with the P2 shape `or(host_stars exact, placeholder)`.
   - EX-2 / DSP-11 / DSP-64 for single-star meeting verbs.
6. **Rule E.** 53 relations (ENCODED_AS_EXCLUSION ones are generated from `exclusionRule`). The rule used, an AI ruling recorded here: an opposite-polarity pair whose conditions and domains overlap is a live peer, unless one side is already the other's exclusion; pairs on disjoint domains or disjoint operands are SHOWN_TOGETHER or NONE.
   - Peers in other cells are referenced by J2 line and clause hash, never by unit id. A live external peer carries its literal row condition, used only to decide liveness.
   - Four relations are live peers (unruled, fail-closed per A3): cu_mon:10 with 07a and with 07b; cu_mon:12 with Thiên Cơ J2:149 (Mậu); cu_mon:11 with Thiên Cơ J2:147.
7. **Witnesses.** The engine was run read-only from scratch scripts outside the repository. They cast the same deterministic seeded pool of 60,000 birth inputs, keeping calendar certainty COMPUTED only; 8,280 charts were kept.
   - Per unit there is at least 1 POSITIVE and at least 2 NEGATIVE. A NEGATIVE varies one stated operand with the host in Mệnh: the stem, the seat for table rows, the sex or the co-star. The second NEGATIVE varies the seat, or has the host absent from Mệnh.
   - Where reachable there are also UNRESOLVED, EXCLUDED and CONTESTED witnesses, per convention one chart where it is decisive (contract §11), and for the D-1 seat-label profile one chart where it changes the result.
   - The expected results apply contract §7.1 to the unit's trees on the cast chart. `tools/verify-witnesses.mjs` reproduces all 200, including every alternative result. They are **not independent goldens**: placements are production-engine output (F-01 open). The four live peers and the simplest rows (e.g. cu_mon:04, thien_tuong:08) were hand-checked against the rule and the chart facts.

Vocabulary: results are APPLIES, APPLIES_UNDER_CONVENTION, CONTESTED, EXCLUDED, UNRESOLVED and DOES_NOT_APPLY. The request's UNKNOWN is UNRESOLVED and DISPUTED is CONTESTED.

## Per-unit table

Anchors are at most six characters, as in the plan; the literal clauses are in the JSON. P / N / other counts the POSITIVE, NEGATIVE and other witnesses. A result in braces lists its decisive conventions.

| Unit | J2 | Anchor | Plan row | Valence | Domains | encodeStatus | Positive witness result | P / N / other | Blockers |
| --- | ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| `cu_mon:02a` | 292 | 入廟身長肥胖 | cu_mon-02 (a) | FAVOURABLE | CHARACTER | READY_PENDING_DECISION | UNRESOLVED | 1 / 2 / 1 | D-1 (SCH.BRIGHTNESS); D-8a (SCOPE-1) |
| `cu_mon:02b` | 292 | 不入廟五短瘦 | cu_mon-02 (b) | NEUTRAL | CHARACTER | READY_PENDING_DECISION | UNRESOLVED | 1 / 2 / 1 | D-1 (SCH.BRIGHTNESS); D-8a (SCOPE-1) |
| `cu_mon:02c` | 292 | 作事進退，多 | cu_mon-02 (c) | UNFAVOURABLE | CHARACTER, WELLBEING | READY_PENDING_DECISION | UNRESOLVED {M3W1B-ATT-SCOPE} | 1 / 2 / 1 | D-1 (SCH.BRIGHTNESS); D-8 (M3W1B-ATT-SCOPE); D-8a (SCOPE-1) |
| `cu_mon:03` | 292 | 喜左右祿存六 | cu_mon-03 | FAVOURABLE | FORTUNE | READY_PENDING_DECISION | UNRESOLVED {DSP-59} | 1 / 2 / 0 | DSP-12; DSP-59 |
| `cu_mon:04` | 292 | 六庚六丁生人 | cu_mon-04 | UNFAVOURABLE | WEALTH, STATUS | READY | APPLIES | 1 / 2 / 0 | — |
| `cu_mon:05` | 292 | 子午宮安命， | cu_mon-05 | UNFAVOURABLE | KIN, LONGEVITY | READY | APPLIES | 1 / 2 / 0 | — |
| `cu_mon:06` | 292 | 六甲生人居卯 | cu_mon-06 | UNFAVOURABLE | FORTUNE | READY | APPLIES | 1 / 2 / 0 | — |
| `cu_mon:07a` | 292 | 身命居子午宮 | cu_mon-07 (a) | FAVOURABLE | STATUS, FORTUNE | NEEDS_PREDICATE | UNRESOLVED | 1 / 2 / 3 | D-3 (SCH.TU_HOA); D-8 (M3W1B-EX-DOMAIN arm selection); H-P2-1 body_palace |
| `cu_mon:07b` | 292 | 更會科權祿， | cu_mon-07 (b) | FAVOURABLE | FORTUNE | NEEDS_PREDICATE | UNRESOLVED | 1 / 2 / 0 | D-3 (SCH.TU_HOA); D-8 (M3W1B-EX-DOMAIN arm selection); DSP-59; DSP-65; H-P2-1 body_palace |
| `cu_mon:07c` | 292 | 會羊陀火鈴化 | cu_mon-07 (c) | UNFAVOURABLE | LONGEVITY, MORALITY, STATUS | NEEDS_PREDICATE | UNRESOLVED | 1 / 2 / 0 | D-3 (SCH.TU_HOA); DSP-59; DSP-64; H-P2-1 body_palace |
| `cu_mon:08a` | 293 | 女命入廟，六 | cu_mon-08 (a) | FAVOURABLE | FORTUNE | READY_PENDING_DECISION | UNRESOLVED | 1 / 2 / 1 | D-1 (SCH.BRIGHTNESS); D-8a (SCOPE-1) |
| `cu_mon:08b` | 293 | 陷地傷夫克子 | cu_mon-08 (b) | UNFAVOURABLE | MARRIAGE, CHILDREN, KIN | READY_PENDING_DECISION | UNRESOLVED | 1 / 2 / 1 | D-1 (SCH.BRIGHTNESS); D-8a (SCOPE-1) |
| `cu_mon:08c` | 293 | 丁人遇極淫 | cu_mon-08 (c) | UNFAVOURABLE | MORALITY | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 2 / 0 | RU.READING_OPEN (遇: what is met) |
| `cu_mon:08d` | 293 | 此星在女命多 | cu_mon-08 (d) | UNFAVOURABLE | MORALITY, CHARACTER | READY_PENDING_DECISION | APPLIES | 1 / 2 / 1 | D-8a (SCOPE-1) |
| `cu_mon:09` | 294 | 子午宮旺地， | cu_mon-09 | FAVOURABLE | FORTUNE | READY_PENDING_DECISION | APPLIES | 2 / 2 / 2 | D-1 (seat label: SCH.BRIGHTNESS/GRADE_AS_CONDITION); D-8 (M3W1B-EX-DOMAIN arm selection) |
| `cu_mon:10` | 294 | 丙戊生人主困 | cu_mon-10 | UNFAVOURABLE | FORTUNE | READY_PENDING_DECISION | CONTESTED | 1 / 2 / 0 | D-1 (seat label: SCH.BRIGHTNESS/GRADE_AS_CONDITION) |
| `cu_mon:11` | 295 | 卯酉宮入廟， | cu_mon-11 | FAVOURABLE | STATUS, WEALTH | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {DSP-58} | 1 / 2 / 2 | D-1 (SCH.BRIGHTNESS); D-1 (seat label: SCH.BRIGHTNESS/GRADE_AS_CONDITION); D-8 (M3W1B-EX-DOMAIN arm selection) |
| `cu_mon:12` | 295 | 丁戊生人有成 | cu_mon-12 | MIXED | FORTUNE | READY_PENDING_DECISION | APPLIES | 1 / 2 / 1 | D-1 (seat label: SCH.BRIGHTNESS/GRADE_AS_CONDITION) |
| `cu_mon:13` | 296 | 寅申宮入廟， | cu_mon-13 | FAVOURABLE | STATUS, WEALTH | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {DSP-58} | 1 / 2 / 1 | D-1 (SCH.BRIGHTNESS); D-1 (seat label: SCH.BRIGHTNESS/GRADE_AS_CONDITION); D-8 (M3W1B-EX-DOMAIN arm selection) |
| `cu_mon:14` | 297 | 巳亥旺宮單守 | cu_mon-14 | FAVOURABLE | STATUS, WEALTH | NEEDS_PREDICATE | UNRESOLVED | 1 / 2 / 0 | D-1 (SCH.BRIGHTNESS); D-1 (seat label: SCH.BRIGHTNESS/GRADE_AS_CONDITION); D-8 (M3W1B-EX-DOMAIN arm selection); H-P2-1 solo_host |
| `cu_mon:15` | 298 | 辰戌宮和平， | cu_mon-15 | FAVOURABLE | STATUS | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {DSP-58} | 1 / 2 / 1 | D-1 (SCH.BRIGHTNESS); D-1 (seat label: SCH.BRIGHTNESS/GRADE_AS_CONDITION); D-8 (M3W1B-EX-DOMAIN arm selection) |
| `cu_mon:16` | 298 | 丁生人困 | cu_mon-16 | UNFAVOURABLE | FORTUNE | READY_PENDING_DECISION | APPLIES | 1 / 2 / 0 | D-1 (seat label: SCH.BRIGHTNESS/GRADE_AS_CONDITION) |
| `cu_mon:17` | 299 | 丑未宮不得地 | cu_mon-17 | FAVOURABLE | STATUS, WEALTH | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {DSP-58} | 1 / 2 / 1 | D-1 (SCH.BRIGHTNESS); D-1 (seat label: SCH.BRIGHTNESS/GRADE_AS_CONDITION); D-8 (M3W1B-EX-DOMAIN arm selection) |
| `cu_mon:18` | 301 | 巨門子午二宮 | cu_mon-18 | FAVOURABLE | STATUS, OFFICE | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 2 / 0 | D-3 (SCH.TU_HOA); D-8 (M3W1B-EX-DOMAIN arm selection); DSP-59; RU.UNDEFINED_SET (局中得遇 / 化吉) |
| `cu_mon:19` | 302 | 此星化暗不宜 | cu_mon-19 | UNFAVOURABLE | HEALTH, CHARACTER | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 2 / 1 | D-1 (SCH.BRIGHTNESS); RU.UNDEFINED_SET (殺星) |
| `cu_mon:20` | 303 | 巨門守命遇擎 | cu_mon-20 | UNFAVOURABLE | FORTUNE, CHARACTER | READY_PENDING_DECISION | APPLIES | 1 / 2 / 1 | DSP-11; DSP-64 |
| `cu_mon:21a` | 305 | 巨門旺地多生 | cu_mon-21 (a) | FAVOURABLE | FORTUNE | READY_PENDING_DECISION | UNRESOLVED | 1 / 2 / 0 | D-1 (SCH.BRIGHTNESS); D-8 (M3W1B-EX-DOMAIN arm selection) |
| `cu_mon:21b` | 305 | 左右加臨壽更 | cu_mon-21 (b) | FAVOURABLE | LONGEVITY | READY_PENDING_DECISION | UNRESOLVED | 1 / 3 / 0 | D-1 (SCH.BRIGHTNESS); D-8 (M3W1B-EX-DOMAIN arm selection) |
| `cu_mon:21c` | 305 | 女人得此誠為 | cu_mon-21 (c) | FAVOURABLE | STATUS | READY_PENDING_DECISION | UNRESOLVED | 1 / 2 / 0 | D-1 (SCH.BRIGHTNESS); D-8 (M3W1B-EX-DOMAIN arm selection) |
| `cu_mon:22` | 306 | 巨門命陷主淫 | cu_mon-22 | UNFAVOURABLE | MORALITY, STATUS, LONGEVITY | READY_PENDING_DECISION | UNRESOLVED | 1 / 2 / 0 | D-1 (SCH.BRIGHTNESS) |
| `thien_tuong:02` | 312 | 為人相貌敦厚 | thien_tuong-02 | FAVOURABLE | CHARACTER, WEALTH | READY_PENDING_DECISION | APPLIES | 1 / 2 / 1 | D-8a (SCOPE-1) |
| `thien_tuong:03` | 312 | 紫府左右昌曲 | thien_tuong-03 | FAVOURABLE | STATUS, WEALTH, OFFICE | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {DSP-59} | 1 / 2 / 1 | DSP-59; DSP-64 |
| `thien_tuong:04a` | 312 | 與武破羊陀同 | thien_tuong-04 (a) | MIXED | VOCATION | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 2 / 0 | RU.READING_OPEN (同行: zone and quorum) |
| `thien_tuong:04b` | 312 | 更加火鈴巨機 | thien_tuong-04 (b) | UNFAVOURABLE | HEALTH, LONGEVITY | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 3 / 0 | RU.READING_OPEN (同行, inherited) |
| `thien_tuong:04c` | 312 | 天相又能化廉 | thien_tuong-04 (c) | FAVOURABLE | FORTUNE, CHARACTER | READY | APPLIES | 1 / 2 / 0 | — |
| `thien_tuong:05a` | 313 | 女命入廟性溫 | thien_tuong-05 (a) | FAVOURABLE | CHARACTER, WEALTH | READY_PENDING_DECISION | UNRESOLVED | 1 / 2 / 1 | D-1 (SCH.BRIGHTNESS); D-8a (SCOPE-1) |
| `thien_tuong:05b` | 313 | 僧道屯吉 | thien_tuong-05 (b) | MIXED | VOCATION | READY_PENDING_DECISION | APPLIES | 1 / 2 / 1 | D-8a (SCOPE-1); RU.READING_OPEN (屯吉: verdict wording, not an operand) |
| `thien_tuong:06` | 314 | 子午宮入廟， | thien_tuong-06 | FAVOURABLE | STATUS, WEALTH | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {DSP-58} | 1 / 2 / 3 | D-1 (seat label: SCH.BRIGHTNESS/GRADE_AS_CONDITION); D-8 (M3W1B-EX-DOMAIN arm selection) |
| `thien_tuong:07` | 315 | 卯酉宮陷地， | thien_tuong-07 | FAVOURABLE | FORTUNE | READY_PENDING_DECISION | APPLIES | 1 / 2 / 0 | D-1 (seat label: SCH.BRIGHTNESS/GRADE_AS_CONDITION); D-8 (M3W1B-EX-DOMAIN arm selection) |
| `thien_tuong:08` | 315 | 甲庚生人主困 | thien_tuong-08 | UNFAVOURABLE | FORTUNE | READY_PENDING_DECISION | APPLIES | 1 / 3 / 0 | D-1 (seat label: SCH.BRIGHTNESS/GRADE_AS_CONDITION); D-8 (M3W1B-ROW-SEAT); M3W1B-ROW-SEAT (seat attachment) |
| `thien_tuong:09` | 316 | 辰戌宮得地， | thien_tuong-09 | FAVOURABLE | STATUS, WEALTH | MIGRATION_PENDING | APPLIES_UNDER_CONVENTION {DSP-58} | 1 / 2 / 4 | D-1 (seat label: SCH.BRIGHTNESS/GRADE_AS_CONDITION); D-8 (M3W1B-EX-DOMAIN arm selection); D-8 (which entry governs the pair); existing SPECS candidate CSI-v1-tu_vi-menh-23 (SAME_LOCATOR): migrate, do not encode twice |
| `thien_tuong:10` | 317 | 丑宮入廟未宮 | thien_tuong-10 | FAVOURABLE | STATUS, WEALTH | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 2 / 5 | D-1 (seat label: SCH.BRIGHTNESS/GRADE_AS_CONDITION); D-8 (M3W1B-EX-DOMAIN arm selection); RU.UNDEFINED_SET (吉星) |
| `thien_tuong:11` | 318 | 寅申宮入廟， | thien_tuong-11 | FAVOURABLE | STATUS, WEALTH | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {DSP-58} | 1 / 2 / 3 | D-1 (seat label: SCH.BRIGHTNESS/GRADE_AS_CONDITION); D-8 (M3W1B-EX-DOMAIN arm selection) |
| `thien_tuong:12` | 319 | 巳亥宮得地， | thien_tuong-12 | FAVOURABLE | FORTUNE | READY_PENDING_DECISION | APPLIES | 1 / 2 / 0 | D-1 (seat label: SCH.BRIGHTNESS/GRADE_AS_CONDITION); D-8 (M3W1B-EX-DOMAIN arm selection) |
| `thien_tuong:13` | 321 | 天相星辰貴等 | thien_tuong-13 | FAVOURABLE | STATUS, OFFICE, FORTUNE | NEEDS_PREDICATE | UNRESOLVED | 1 / 2 / 1 | D-8 (M3W1B-EX-DOMAIN arm selection); H-P2-1 body_palace; RU.READING_OPEN (照守身命, 三合相逢) |
| `thien_tuong:14` | 322 | 天相吉星為命 | thien_tuong-14 | FAVOURABLE | CHARACTER, WEALTH, STATUS | READY_PENDING_DECISION | APPLIES | 1 / 2 / 1 | D-8 (M3W1B-EX-DOMAIN arm selection); D-8a (SCOPE-1) |
| `thien_tuong:15a` | 323 | 天相之星武破 | thien_tuong-15 (a) | UNFAVOURABLE | FORTUNE, VOCATION | READY_PENDING_DECISION | APPLIES | 1 / 3 / 0 | B3-ADJ-v1-016; DSP-12 |
| `thien_tuong:15b` | 323 | 若在空門享福 | thien_tuong-15 (b) | FAVOURABLE | FORTUNE, VOCATION | READY_PENDING_DECISION | APPLIES | 1 / 2 / 0 | DSP-12 |
| `thien_tuong:16` | 325 | 女人之命天相 | thien_tuong-16 | FAVOURABLE | CHARACTER, WEALTH, MARRIAGE, CHILDREN | READY_PENDING_DECISION | UNRESOLVED {DSP-11, SCOPE-1} | 1 / 2 / 3 | D-8 (M3W1B-EX-DOMAIN arm selection); D-8a (SCOPE-1); DSP-59 |
| `thien_tuong:17` | 326 | 破軍七殺來相 | thien_tuong-17 | UNFAVOURABLE | KIN, MARRIAGE, STATUS | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {DSP-64} | 2 / 2 / 1 | DSP-11; DSP-59; DSP-64 |

## Results

Totals:
- **50 units:** 30 Cự Môn, 20 Thiên Tướng.
- **encodeStatus:** 4 READY, 34 READY_PENDING_DECISION, 6 ENCODABLE_PENDING_RESEARCH, 5 NEEDS_PREDICATE, 1 MIGRATION_PENDING.
- **Positive-witness result:** 17 APPLIES, 9 APPLIES_UNDER_CONVENTION, 1 CONTESTED, 23 UNRESOLVED.
- **200 ENGINE_CAST witnesses:** 52 POSITIVE, 104 NEGATIVE, 27 UNRESOLVED, 15 EXCLUDED, 2 CONTESTED. All are verified.

What the results show:
- **Favourable Cự Môn rows with the J2:306 arm** (11, 13, 14, 15, 17) are APPLIES_UNDER_CONVENTION on male charts (DSP-58 decisive) and UNRESOLVED on female charts (EX-4 decisive, brightness D-1). Under the seat-label profile the female charts APPLY.
- **cu_mon:09** (Tí/Ngọ 福厚) now has only the J2:303 arm (male): female charts APPLY.
- **Favourable Thiên Tướng rows with the J2:326 arm** (06, 09, 10, 11) are UNRESOLVED on female charts: its 破軍七殺 quorum is exactly one member on every chart. Rows 07 and 12 (FORTUNE only) have no arm and APPLY.
- **cu_mon:10** is CONTESTED on every chart where it matches: its live peer cu_mon:07b (FORTUNE, same seat) is UNRESOLVED there (body_palace). cu_mon:12 is CONTESTED for Mậu (J2:149), cu_mon:11 at Dậu (J2:147).
- **Grade-keyed prose and verses are UNRESOLVED** until D-1 (cu_mon:02a–c, 08a/b, 21a–c, 22; thien_tuong:05a); the seat-label alternative shows what each would give.

**Convention reachability.** Some conventions are never decisive in the 8,280-chart pool (`witness-inputs.json` → `neverDecisiveInPool`). In each case an UNRESOLVED or brightness sibling masks the node: DSP-59 / DSP-64 / DSP-11 inside the always-UNRESOLVED cu_mon 07b, 07c and 18 trees; EX-4 and DSP-58 on cu_mon:14 (solo_host placeholder); EX-1 on cu_mon 21b/21c; DSP-64 on the thien_tuong:06 arm; B3-ADJ-v1-016 on thien_tuong:13. The seat-label profile never changes cu_mon:14 (its 單守 placeholder stays open).

**Unreachable conditions.**
- thien_tuong:04b: 巨機 can never share Thiên Tướng's palace.
- thien_tuong:15a/15b and the J2:323 arm: 破 can never share it.
- J2:326: 七殺 is never in Thiên Tướng's zone.
- thien_tuong:14: Chủ Mệnh is never Thiên Tướng.
- cu_mon:17: a solo Cự Môn at Sửu/Mùi is impossible.

Each is recorded in the unit's notes or `inadmissible`. None is RB-607-like: every stated co-host seat is reachable.

## Clauses not authored as Mệnh units, and why

| Plan row / span | Reason |
| --- | --- |
| M3B1-cu_mon-01 (J2:292 巨門水，北鬥) | STAR_IDENTITY (element, dipper, 化暗, 主是非), not a placement (§3.2) |
| M3B1-thien_tuong-01 (J2:312 天相水，南鬥) | STAR_IDENTITY; 為官祿主 is the contract's "governs" example |
| J2:307–310, J2:327–330 | 入限 time-limit verses: TEMPORAL, outside natal P2 (plan j2Layout.excludedTimeLimit) |
| 武破同 alone (J2:323, without malefics) | The text states no outcome for it (更為兇 only implies one); recorded in thien_tuong:15a notes |
| J2:306 侍女偏房免災殃 as its own unit | A status-conditioned mitigation (not chart data); kept inside cu_mon:22 |
| J2:313 僧道, J2:323 空門 as conditions | Not conditions: they scope the statement (wave 1a handling); the units thien_tuong:05b/15b are authored |

## Findings the plan missed (flagged)

1. **A cross-entry conflict.** Thiên Cơ J2:147 加巨門羊陀火鈴忌，巳酉丑亥為下局 reaches Cơ–Cự in Mệnh at Dậu. It runs against J2:295 財官格 (cu_mon:11) and is recorded as a live peer. The plan's dispute list for cu_mon is empty.
2. **An opposite verdict on the same pair.** J2:149 (Thiên Cơ table, Mậu 財官格) against J2:295 (Cự Môn table, Mậu 有成敗). This is the DSP-22 pattern, but the pair is not listed in DSP-22.
3. **Another unlisted DSP-22 pair.** J2:318 / J2:186 (Thiên Tướng / Vũ Khúc at Dần/Thân, stem lists differ by Kỷ) is a DSP-22 pattern not listed in DSP-22. The two rows also give different seat labels (入廟 / 得地: DSP-29).
4. **Two false-positive token flags.** M3B1-thien_tuong-14 (J2:322) is flagged UNDEFINED_SET and GRADE. But 吉星 there describes Thiên Tướng itself, and 旺家資 is not a grade, so it is encodable (SCOPE-1 only).
5. **A plan dependency the KRI records do not carry.** M3B1-thien_tuong-10 (J2:317) depends on DSP-40. The rows' two seats have different but both favourable grades, so both seats are kept.
6. **J2:302 化暗.** It repeats the identity clause; 殺星 is undefined.
7. **An existing encoding of a "new" cell's line.** J2:316 (thien_tuong-09) is the primary locator of CSI-v1-tu_vi-menh-23 (starId tu_vi, sourceEntry thien_tuong), so the cell ledger shows no existing encoding for menh:thien_tuong. Found by the independent review; handled as MIGRATION_PENDING (wave 1a found the same pattern for J2:372 and J2:184).

## Limitations

- **Single witness family.** J2 (W2 iztro) is the only source; it is not print-authenticated, and there is no human or expert review.
- **EX-4 / EX-1 arm selection is an AI ruling** (M3W1B-EX-DOMAIN, D-8), applied mechanically from the recorded catalog. Its literal alternative is not computed. EX-4's and EX-1's NOT_EXCLUSION alternatives are recorded and computed.
- **The domain tags themselves are B3 classifications** of the source verdicts; the arm selection inherits them.
- **The Rule E domain rule is an AI ruling.** The four live peers are unruled (`relationStatus: UNRESOLVED`).
- **The seat-label precedent decides every table row.** If D-1 reads the grade as a condition (`SCH.BRIGHTNESS/GRADE_AS_CONDITION`, not computable), D1-A makes the rows UNRESOLVED and D1-B keeps them as written. Every table row is therefore READY_PENDING_DECISION.
- **Expected results are engine-reproduced, not independent.** The engine evaluates the authored trees, and placements are production output (F-01).
- **Rights.**
  - The JSON quotes the classical J2 clauses literally, as star-specs.json does: an MIT-licensed transcription of a traditional text.
  - The Markdown files use anchors of at most six characters.
  - No Vietnamese book or modern commentary is quoted.
  - The Vietnamese glosses are B3 literal glosses, not reviewed editorial text.
  - This is not a rights clearance.
- **Policy.** Glosses follow OD-INTERP-01/02. Adverse kin, longevity and morality clauses are kept whole. Rule G applies: they are traditional images, never predictions.
