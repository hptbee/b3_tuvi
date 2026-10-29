# M3 Mệnh wave 1b: Cự Môn and Thiên Tướng units

**Date:** 2026-10-29. **Follows:** the merged plan [v3-m3-menh-batch-1](../v3-m3-menh-batch-1/README.md) (wave 1: pha_quan, vu_khuc, cu_mon, thien_tuong). This packet authors `menh:cu_mon` and `menh:thien_tuong`; `menh:pha_quan` and `menh:vu_khuc` are authored separately (wave 1a). Serves [MASTER_ROADMAP M3](../../../planning/MASTER_ROADMAP.md#m3--per-cell-p2-coverage-pri-1-critical-path-for-user-value) task 2.

**Author:** Claude (claude-opus-5-5), AI domain research. This is **not** a human, expert or owner decision and **not** a release.
- `method: NONE`, `releaseAuthority: NONE`, `scope: RESEARCH_ONLY`.
- Every unit is `publication: WITHHELD`, with `sourceFidelity: NOT_REVIEWED` and `traditionalValidation: NONE`.
- Source authentication and rights stay UNRESOLVED.
- Nothing here changes a runtime file, a frozen file, an owner decision or a reviewer registry.

## Files

| File | Kind | Contents |
| --- | --- | --- |
| [units.src.mjs](units.src.mjs) | authored | 49 units. Each one has an origin wrapper on every tree node, its recorded alternatives, glosses (EN, VI), valence, domains, status and blockers. Also the identity clauses, the excluded 入限 spans and the Rule E relation list. |
| [conventions.local.json](conventions.local.json) | authored | One packet-local convention, `M3W1B-ROW-SEAT` (a seatless stem verdict inside a table row, J2:315). Same format as the P1/P2 registries. |
| [witness-inputs.json](witness-inputs.json) | fixtures | 217 ENGINE_CAST witnesses. Each records its birth input, the observed chart facts, the required facts and the expected result with its decisive set. They were found by a read-only engine search run outside the repository. |
| [build-units.mjs](build-units.mjs) | build | Builds `wave1b-units.json` from the two files above and checks it (below). `--check` verifies the committed file. |
| [wave1b-units.json](wave1b-units.json) | derived | The machine-readable units. They follow the `star-specs.json` unit layout; extra fields are listed in [ENGINEERING_HANDOFF.md](ENGINEERING_HANDOFF.md). |
| [tools/eval-lib.mjs](tools/eval-lib.mjs), [tools/verify-witnesses.mjs](tools/verify-witnesses.mjs) | evidence tool | Re-casts every witness on the production engine and evaluates the unit (contract §7.1, §7.2) |
| [witness-verification.json](witness-verification.json) | evidence | 217 of 217 witnesses as expected, 0 failures; bound to the units file by SHA-256 |
| [validate-wave1b.mjs](validate-wave1b.mjs), [validate-wave1b.test.mjs](validate-wave1b.test.mjs) | research CI | Static validator (no engine) and node:test: the committed packet passes; an independent plain-fs re-hash; plan coverage; 12 tamper tests (wrong data must fail) |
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

   A missing predicate is a `formation` placeholder (the only operand class the evaluator accepts), and the node records what is missing in `placeholderFor`: body_palace, solo_host, named_set or vocation. Disjunctions are kept, such as 左右, 武破 and 羊陀火鈴.
4. **Conventions and alternatives.** Every PROJECT_CONVENTION or SCHOOL_RULE node lists its recorded alternative readings as full rewritten trees (§7.2). These include DSP-59 ALL_MEMBERS / HOST_ANY, DSP-64 zone, DSP-11 placeholder TRUE / FALSE, SCOPE-1 REPLACE / ADD, EX-4 / EX-1 NOT_EXCLUSION, DSP-58 ALL_CHARTS, B3-ADJ-v1-016 HOST_PLUS_OPPOSITE and M3W1B-ROW-SEAT UNATTACHED.
   - Alternatives that cannot be computed yet are listed in `notComputable`: D-1 GRADE_AS_CONDITION on every table row, SCOPE-1 DIRECTIONAL, EX-1 PAIR_LEVEL / ENTRY_LEVEL, DSP-65 DISJUNCTIVE and DSP-12 inside a quorum.
   - Structurally impossible readings are listed in `inadmissible` (A3), with the reason.
5. **Precedents followed:**
   - The seat-label precedent (CSI-v1-tu_vi-menh-03) for table rows.
   - **EX-4**: the host's own counter-verses and prose tails become exclusions of its *favourable* table rows. Their sex gates follow the DSP-58 ruling. J2:302 殺星 (an undefined set) is not used as an arm, as J2:137 二殺 was not.
   - **EX-1**: the counter-verse of the same 男命/女命 block, or the tail of the same sentence, excludes the favourable verse.
   - SCOPE-1 for host-only generic clauses, with the P2 shape `or(host_stars exact, placeholder)`.
   - EX-2 / DSP-11 / DSP-64 for single-star meeting verbs.
   - DSP-59 quorum for 會 / 嘉會 / 來相會 lists.
6. **Rule E.** 32 relations. The rule used, an AI ruling recorded here: an opposite-polarity pair whose conditions and domains overlap is a live peer, unless one side is already the other's exclusion; pairs on disjoint domains or disjoint operands are SHOWN_TOGETHER or NONE.
   - Peers in other cells are referenced by J2 line and clause hash, never by unit id. A live external peer carries its literal row condition, used only to decide liveness.
   - Four relations are live peers (unruled, fail-closed per A3): cu_mon:10 with 07a and with 07b; cu_mon:12 with Thiên Cơ J2:149 (Mậu); cu_mon:11 with Thiên Cơ J2:147.
7. **Witnesses.** The engine was run read-only from scratch scripts outside the repository. They cast a deterministic seeded pool of 60,000 birth inputs, keeping calendar certainty COMPUTED only; 8,280 charts were kept.
   - Per unit there is at least 1 POSITIVE and at least 2 NEGATIVE. A NEGATIVE varies one stated operand with the host in Mệnh: the stem, the seat for table rows, the sex or the co-star. The second NEGATIVE varies the seat, or has the host absent from Mệnh.
   - Where reachable there are also UNRESOLVED, EXCLUDED and CONTESTED witnesses, and, per convention, one chart where it is decisive (contract §11).
   - The expected results apply contract §7.1 to the unit's trees on the cast chart. `tools/verify-witnesses.mjs` reproduces all 217. They are **not independent goldens**: placements are production-engine output (F-01 open). The four live peers and the simplest rows (e.g. cu_mon:04, thien_tuong:08) were hand-checked against the rule and the chart facts.

Vocabulary: results are APPLIES, APPLIES_UNDER_CONVENTION, CONTESTED, EXCLUDED, UNRESOLVED and DOES_NOT_APPLY. The request's UNKNOWN is UNRESOLVED and DISPUTED is CONTESTED.

## Per-unit table

Anchors are at most six characters, as in the plan; the literal clauses are in the JSON. P / N / other counts the POSITIVE, NEGATIVE and other witnesses. A result in braces lists its decisive conventions.

| Unit | J2 | Anchor | Plan row | Valence | Domains | encodeStatus | Positive witness result | P / N / other | Blockers |
| --- | ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| `cu_mon:02a` | 292 | 入廟身長肥胖 | cu_mon-02 (a) | FAVOURABLE | CHARACTER | READY_PENDING_DECISION | UNRESOLVED | 1 / 2 / 1 | D-1; D-8a |
| `cu_mon:02b` | 292 | 不入廟五短瘦 | cu_mon-02 (b) | UNFAVOURABLE | CHARACTER, WELLBEING | READY_PENDING_DECISION | UNRESOLVED | 1 / 2 / 1 | D-1; D-8a |
| `cu_mon:03` | 292 | 喜左右祿存六 | cu_mon-03 | FAVOURABLE | FORTUNE | READY_PENDING_DECISION | UNRESOLVED {DSP-59} | 1 / 2 / 0 | DSP-59; DSP-12 |
| `cu_mon:04` | 292 | 六庚六丁生人 | cu_mon-04 | UNFAVOURABLE | WEALTH, STATUS | READY | APPLIES | 1 / 2 / 0 | — |
| `cu_mon:05` | 292 | 子午宮安命， | cu_mon-05 | UNFAVOURABLE | KIN, LONGEVITY | READY | APPLIES | 1 / 2 / 0 | — |
| `cu_mon:06` | 292 | 六甲生人居卯 | cu_mon-06 | UNFAVOURABLE | FORTUNE | READY | APPLIES | 1 / 2 / 0 | — |
| `cu_mon:07a` | 292 | 身命居子午宮 | cu_mon-07 (a) | FAVOURABLE | STATUS, FORTUNE | NEEDS_PREDICATE | UNRESOLVED | 1 / 2 / 2 | H-P2-1 body_palace |
| `cu_mon:07b` | 292 | 更會科權祿， | cu_mon-07 (b) | FAVOURABLE | FORTUNE | NEEDS_PREDICATE | UNRESOLVED | 1 / 2 / 2 | H-P2-1 body_palace; D-3; DSP-59; DSP-65 |
| `cu_mon:07c` | 292 | 會羊陀火鈴化 | cu_mon-07 (c) | UNFAVOURABLE | LONGEVITY, MORALITY, STATUS | NEEDS_PREDICATE | UNRESOLVED | 1 / 2 / 0 | H-P2-1 body_palace; D-3; DSP-59; DSP-64 |
| `cu_mon:08a` | 293 | 女命入廟，六 | cu_mon-08 (a) | FAVOURABLE | FORTUNE | READY_PENDING_DECISION | UNRESOLVED | 1 / 2 / 1 | D-1; D-8a |
| `cu_mon:08b` | 293 | 陷地傷夫克子 | cu_mon-08 (b) | UNFAVOURABLE | MARRIAGE, CHILDREN, KIN | READY_PENDING_DECISION | UNRESOLVED | 1 / 2 / 1 | D-1; D-8a |
| `cu_mon:08c` | 293 | 丁人遇極淫 | cu_mon-08 (c) | UNFAVOURABLE | MORALITY | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 2 / 0 | RU.READING_OPEN (遇) |
| `cu_mon:08d` | 293 | 此星在女命多 | cu_mon-08 (d) | UNFAVOURABLE | MORALITY, CHARACTER | READY_PENDING_DECISION | APPLIES | 1 / 2 / 1 | D-8a |
| `cu_mon:09` | 294 | 子午宮旺地， | cu_mon-09 | FAVOURABLE | FORTUNE | READY_PENDING_DECISION | UNRESOLVED {EX-4} | 1 / 2 / 3 | D-1 (seat label); H-P2-1 body_palace (J2:292 tail arm); D-3 |
| `cu_mon:10` | 294 | 丙戊生人主困 | cu_mon-10 | UNFAVOURABLE | FORTUNE | READY | APPLIES | 1 / 2 / 1 | — |
| `cu_mon:11` | 295 | 卯酉宮入廟， | cu_mon-11 | FAVOURABLE | STATUS, WEALTH | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {DSP-58} | 1 / 2 / 4 | D-1 (seat label) |
| `cu_mon:12` | 295 | 丁戊生人有成 | cu_mon-12 | MIXED | FORTUNE | READY | APPLIES | 1 / 2 / 1 | — |
| `cu_mon:13` | 296 | 寅申宮入廟， | cu_mon-13 | FAVOURABLE | STATUS, WEALTH | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {DSP-58} | 1 / 2 / 3 | D-1 (seat label) |
| `cu_mon:14` | 297 | 巳亥旺宮單守 | cu_mon-14 | FAVOURABLE | STATUS, WEALTH | NEEDS_PREDICATE | UNRESOLVED | 1 / 2 / 3 | H-P2-1 solo_host definition |
| `cu_mon:15` | 298 | 辰戌宮和平， | cu_mon-15 | FAVOURABLE | STATUS | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {DSP-58} | 1 / 2 / 3 | D-1 (seat label) |
| `cu_mon:16` | 298 | 丁生人困 | cu_mon-16 | UNFAVOURABLE | FORTUNE | READY | APPLIES | 1 / 2 / 0 | — |
| `cu_mon:17` | 299 | 丑未宮不得地 | cu_mon-17 | FAVOURABLE | STATUS, WEALTH | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {DSP-58} | 1 / 2 / 3 | D-1 (seat label) |
| `cu_mon:18` | 301 | 巨門子午二宮 | cu_mon-18 | FAVOURABLE | STATUS, OFFICE | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 2 / 2 | RU.UNDEFINED_SET (局中得遇 / 化吉); D-3; DSP-59 |
| `cu_mon:19` | 302 | 此星化暗不宜 | cu_mon-19 | UNFAVOURABLE | HEALTH, CHARACTER | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 2 / 0 | RU.UNDEFINED_SET (殺星); D-1 |
| `cu_mon:20` | 303 | 巨門守命遇擎 | cu_mon-20 | UNFAVOURABLE | FORTUNE, CHARACTER | READY_PENDING_DECISION | APPLIES | 1 / 2 / 1 | DSP-11; DSP-64 |
| `cu_mon:21a` | 305 | 巨門旺地多生 | cu_mon-21 (a) | FAVOURABLE | FORTUNE | READY_PENDING_DECISION | UNRESOLVED | 1 / 2 / 0 | D-1 |
| `cu_mon:21b` | 305 | 左右加臨壽更 | cu_mon-21 (b) | FAVOURABLE | LONGEVITY | READY_PENDING_DECISION | UNRESOLVED | 1 / 3 / 0 | D-1 |
| `cu_mon:21c` | 305 | 女人得此誠為 | cu_mon-21 (c) | FAVOURABLE | STATUS | READY_PENDING_DECISION | UNRESOLVED | 1 / 2 / 0 | D-1 |
| `cu_mon:22` | 306 | 巨門命陷主淫 | cu_mon-22 | UNFAVOURABLE | MORALITY, STATUS, LONGEVITY | READY_PENDING_DECISION | UNRESOLVED | 1 / 2 / 0 | D-1 |
| `thien_tuong:02` | 312 | 為人相貌敦厚 | thien_tuong-02 | FAVOURABLE | CHARACTER, WEALTH | READY_PENDING_DECISION | APPLIES | 1 / 2 / 1 | D-8a |
| `thien_tuong:03` | 312 | 紫府左右昌曲 | thien_tuong-03 | FAVOURABLE | STATUS, WEALTH, OFFICE | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {DSP-59} | 1 / 2 / 1 | DSP-59; DSP-64 |
| `thien_tuong:04a` | 312 | 與武破羊陀同 | thien_tuong-04 (a) | MIXED | VOCATION | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 2 / 0 | RU.READING_OPEN (同行) |
| `thien_tuong:04b` | 312 | 更加火鈴巨機 | thien_tuong-04 (b) | UNFAVOURABLE | HEALTH, LONGEVITY | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 3 / 0 | RU.READING_OPEN (同行, inherited) |
| `thien_tuong:04c` | 312 | 天相又能化廉 | thien_tuong-04 (c) | FAVOURABLE | FORTUNE, CHARACTER | READY | APPLIES | 1 / 2 / 0 | — |
| `thien_tuong:05a` | 313 | 女命入廟性溫 | thien_tuong-05 (a) | FAVOURABLE | CHARACTER, WEALTH | READY_PENDING_DECISION | UNRESOLVED | 1 / 2 / 1 | D-1; D-8a |
| `thien_tuong:05b` | 313 | 僧道屯吉 | thien_tuong-05 (b) | MIXED | VOCATION | NOT_COMPUTABLE | UNRESOLVED | 1 / 2 / 0 | religious vocation is not chart data; 屯吉 reading open |
| `thien_tuong:06` | 314 | 子午宮入廟， | thien_tuong-06 | FAVOURABLE | STATUS, WEALTH | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {DSP-58} | 2 / 2 / 3 | D-1 (seat label) |
| `thien_tuong:07` | 315 | 卯酉宮陷地， | thien_tuong-07 | FAVOURABLE | FORTUNE | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {DSP-58} | 1 / 2 / 2 | D-1 (seat label) |
| `thien_tuong:08` | 315 | 甲庚生人主困 | thien_tuong-08 | UNFAVOURABLE | FORTUNE | READY_PENDING_DECISION | APPLIES | 1 / 3 / 0 | M3W1B-ROW-SEAT |
| `thien_tuong:09` | 316 | 辰戌宮得地， | thien_tuong-09 | FAVOURABLE | STATUS, WEALTH | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {DSP-58} | 2 / 2 / 4 | D-1 (seat label) |
| `thien_tuong:10` | 317 | 丑宮入廟未宮 | thien_tuong-10 | FAVOURABLE | STATUS, WEALTH | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 2 / 4 | RU.UNDEFINED_SET (吉星); D-1 (seat label) |
| `thien_tuong:11` | 318 | 寅申宮入廟， | thien_tuong-11 | FAVOURABLE | STATUS, WEALTH | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {DSP-58} | 2 / 2 / 3 | D-1 (seat label) |
| `thien_tuong:12` | 319 | 巳亥宮得地， | thien_tuong-12 | FAVOURABLE | FORTUNE | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {DSP-58} | 2 / 2 / 3 | D-1 (seat label) |
| `thien_tuong:13` | 321 | 天相星辰貴等 | thien_tuong-13 | FAVOURABLE | STATUS, OFFICE, FORTUNE | NEEDS_PREDICATE | UNRESOLVED | 1 / 2 / 1 | H-P2-1 body_palace; RU.READING_OPEN |
| `thien_tuong:14` | 322 | 天相吉星為命 | thien_tuong-14 | FAVOURABLE | CHARACTER, WEALTH, STATUS | READY_PENDING_DECISION | APPLIES | 1 / 2 / 2 | D-8a |
| `thien_tuong:15a` | 323 | 天相之星武破 | thien_tuong-15 (a) | UNFAVOURABLE | FORTUNE, VOCATION | READY_PENDING_DECISION | APPLIES | 1 / 3 / 0 | DSP-12; B3-ADJ-v1-016 |
| `thien_tuong:15b` | 323 | 若在空門享福 | thien_tuong-15 (b) | FAVOURABLE | FORTUNE, VOCATION | NOT_COMPUTABLE | UNRESOLVED | 1 / 2 / 0 | religious vocation is not chart data |
| `thien_tuong:16` | 325 | 女人之命天相 | thien_tuong-16 | FAVOURABLE | CHARACTER, WEALTH, MARRIAGE, CHILDREN | READY_PENDING_DECISION | UNRESOLVED {DSP-11, SCOPE-1} | 1 / 2 / 2 | D-8a; DSP-59 |
| `thien_tuong:17` | 326 | 破軍七殺來相 | thien_tuong-17 | UNFAVOURABLE | KIN, MARRIAGE, STATUS | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {DSP-64} | 2 / 2 / 1 | DSP-59; DSP-64; DSP-11 |

## Results

Totals:
- **49 units:** 29 Cự Môn, 20 Thiên Tướng.
- **encodeStatus:** 7 READY, 29 READY_PENDING_DECISION, 6 ENCODABLE_PENDING_RESEARCH, 5 NEEDS_PREDICATE, 2 NOT_COMPUTABLE.
- **Positive-witness result:** 13 APPLIES, 11 APPLIES_UNDER_CONVENTION, 25 UNRESOLVED.
- **217 ENGINE_CAST witnesses:** 54 POSITIVE, 102 NEGATIVE, 37 UNRESOLVED, 21 EXCLUDED, 3 CONTESTED. All are verified.

What the results show:
- **Favourable table rows on male charts are APPLIES_UNDER_CONVENTION with DSP-58 decisive.** Removing the sex gate (DSP-58 ALL_CHARTS) would let the female counter-verse arm, which is UNRESOLVED on brightness or quorum, withhold them.
- **On female charts the same rows are UNRESOLVED** (EX-4 decisive). The cause is J2:306 命陷 (D-1) for Cự Môn, and the J2:326 破軍七殺 quorum for Thiên Tướng.
- **J2:326's quorum can never be met.** Phá Quân always sits opposite Thiên Tướng and Thất Sát never enters its zone, so the quorum is exactly one member on every chart.
- **cu_mon:09 (J2:294 Tí/Ngọ 福厚) is UNRESOLVED on every chart it is not EXCLUDED on.** Its J2:292 身命居子午宮 tail arm needs `body_palace`, and it names Hóa Kỵ, which falls under the D-3 guard.
- **Grade-keyed prose and verses are UNRESOLVED** until D-1: cu_mon:02a/b, 08a/b, 21a–c and 22; thien_tuong:05a.
- **CONTESTED is reachable** for cu_mon:10 (Bính/Mậu at Tí/Ngọ, peers J2:292 07a/07b), cu_mon:12 (Mậu, peer J2:149) and cu_mon:11 at Dậu (peer J2:147).

**Convention reachability.** Some conventions are never decisive in the 8,280-chart pool. This is recorded in `witness-inputs.json` → `neverDecisiveInPool`. In each case an UNRESOLVED or brightness sibling masks the node:
- EX-2 on cu_mon 07a, 07b, 09, 14 and 18;
- DSP-59 / DSP-64 / DSP-11 inside the always-UNRESOLVED 07b, 07c and 18 trees;
- EX-1 on cu_mon 21a–c, where the arm and the condition both rest on brightness;
- B3-ADJ-v1-016 on thien_tuong 07, 10, 13 and 14, where the arm needs Vũ Khúc (never at those seats) or the open 同行 operand.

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

## Findings the plan missed (flagged)

1. **A cross-entry conflict.** Thiên Cơ J2:147 加巨門羊陀火鈴忌，巳酉丑亥為下局 reaches Cơ–Cự in Mệnh at Dậu. It runs against J2:295 財官格 (cu_mon:11) and is recorded as a live peer. The plan's dispute list for cu_mon is empty.
2. **An opposite verdict on the same pair.** J2:149 (Thiên Cơ table, Mậu 財官格) against J2:295 (Cự Môn table, Mậu 有成敗). This is the DSP-22 pattern, but the pair is not listed in DSP-22.
3. **Another unlisted DSP-22 pair.** J2:318 / J2:186 (Thiên Tướng / Vũ Khúc at Dần/Thân, stem lists differ by Kỷ) is a DSP-22 pattern not listed in DSP-22. The two rows also give different seat labels (入廟 / 得地: DSP-29).
4. **Two false-positive token flags.** M3B1-thien_tuong-14 (J2:322) is flagged UNDEFINED_SET and GRADE. But 吉星 there describes Thiên Tướng itself, and 旺家資 is not a grade, so it is encodable (SCOPE-1 only).
5. **A plan dependency the KRI records do not carry.** M3B1-thien_tuong-10 (J2:317) depends on DSP-40. The rows' two seats have different but both favourable grades, so both seats are kept.
6. **J2:302 化暗.** It repeats the identity clause; 殺星 is undefined.

## Limitations

- **Single witness family.** J2 (W2 iztro) is the only source; it is not print-authenticated, and there is no human or expert review.
- **EX-4 arm selection is a reading.** The arms are counters whose trigger is a stated condition and whose verdict runs against the row's domain. The kin and morality prose of J2:293 is shown together, not used as an exclusion. EX-4's NOT_EXCLUSION alternative is recorded and computed.
- **The Rule E domain rule is an AI ruling.** The four live peers are unruled (`relationStatus: UNRESOLVED`).
- **The seat-label precedent decides every table row.** If D-1 reads the grade as a condition (`SCH.BRIGHTNESS/GRADE_AS_CONDITION`, not computable), D1-A makes the rows UNRESOLVED and D1-B keeps them as written.
- **Expected results are engine-reproduced, not independent.** The engine evaluates the authored trees, and placements are production output (F-01).
- **Rights.**
  - The JSON quotes the classical J2 clauses literally, as star-specs.json does: an MIT-licensed transcription of a traditional text.
  - The Markdown files use anchors of at most six characters.
  - No Vietnamese book or modern commentary is quoted.
  - The Vietnamese glosses are B3 literal glosses, not reviewed editorial text.
  - This is not a rights clearance.
- **Policy.** Glosses follow OD-INTERP-01/02. Adverse kin, longevity and morality clauses are kept whole. Rule G applies: they are traditional images, never predictions.
