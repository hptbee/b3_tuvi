# M3 Mệnh wave 1a: units for menh:pha_quan and menh:vu_khuc

Research only. This packet authors the per-cell P2 interpretation units for two cells of [MASTER_ROADMAP M3](../../../planning/MASTER_ROADMAP.md#m3--per-cell-p2-coverage-pri-1-critical-path-for-user-value) task 2: **menh:pha_quan** and **menh:vu_khuc**. They are wave 1 of the merged plan [v3-m3-menh-batch-1](../v3-m3-menh-batch-1/README.md) ([AUTHORING_PLAN.md](../v3-m3-menh-batch-1/AUTHORING_PLAN.md) §2).

- **Author:** Claude (claude-opus-5-5), V3 domain owner. This is AI domain research. It is not a human, expert or owner decision.
- **Not a release.** Every unit is `publication: WITHHELD`, `sourceFidelity: NOT_REVIEWED`, `traditionalValidation: NONE`.
- `method: NONE`, `releaseAuthority: NONE`, `scope: RESEARCH_ONLY`.
- **Not an encoding.** The trees are proposed inputs for Codex P (H-P2-3). Nothing in `backend/`, `frontend/`, `scripts/` or any existing research file is changed.
- **Policy.** [OD-INTERP-01](../../../tuvi/INTERPRETATION_EDITORIAL_POLICY.md) applies:
  - Adverse clauses (kin, health, longevity, morality) are authored like any other, with their wording kept.
  - Health and mortality wording carries `healthStatus: TRADITIONAL_SYMBOLIC_NOT_MEDICAL` (Rule G). It is never a prediction.

## Files

| File | Kind | Contents |
| --- | --- | --- |
| [units.mjs](units.mjs) | authored | 54 units, each with:<br>- its clause, Vietnamese gloss and valence;<br>- condition and exclusion trees, with convention tags and hand alternatives;<br>- witness slots (required facts and the expected result, written by hand).<br>Also: Rule E relations, external peers, research blockers, clauses not authored, and findings. |
| [m3w1a-conventions.json](m3w1a-conventions.json) | authored | Two unruled packet-local conventions in the P1 registry format: ATT-CONT (continuation attachment) and W1A-YEAR-PILLAR (丙戊寅 read as year pillars). Both are D-8. |
| [witnesses.json](witnesses.json) | evidence | 186 engine-cast witnesses and the reachability sweep. A scratch search outside the repository found them (see Method). |
| [build-units.mjs](build-units.mjs) | build | Builds the units JSON. It derives node origins, generates the registry alternatives, classifies `encodeStatus` and checks everything. |
| [menh-wave1a-units.json](menh-wave1a-units.json) | derived | The machine-readable units. It mirrors the Ref001 `star-specs.json` unit shape. |
| [lib.mjs](lib.mjs) | evidence tool | Read-only engine cast, chart facts, tree evaluation, contract §7.1 and the decisive set (§7.2) |
| [validate-menh-wave1a.mjs](validate-menh-wave1a.mjs), [validate-menh-wave1a.test.mjs](validate-menh-wave1a.test.mjs) | research CI | Rebuild check, hashes, origins and policy. Every witness is re-cast on the engine. The node:test runs positive checks and 13 tamper cases. |
| [SOURCE_EVIDENCE.md](SOURCE_EVIDENCE.md) | evidence | Pinned lines and hashes, located records, disputes, existing encodings |
| [ENGINEERING_HANDOFF.md](ENGINEERING_HANDOFF.md) | handoff | What Codex P must implement: encodings, missing predicates, fixtures, migrations |

Reproduce from the repository root:

```sh
node docs/knowledge/research/v3-m3-menh-wave1a-units/build-units.mjs --check
node docs/knowledge/research/v3-m3-menh-wave1a-units/validate-menh-wave1a.mjs
node --test docs/knowledge/research/v3-m3-menh-wave1a-units/validate-menh-wave1a.test.mjs
```

## Method

1. **Clauses.** Each unit comes from one clause row of the plan's `clauses[]` (`planClauseId`).
   - Every unit's `clause` is a literal substring of the pinned J2 line. The builder checks that it lies inside the plan row's segments, and re-hashes the line (`lfLineSha256`).
   - A row that holds several conditions is split: `split.part`, with origin `EDITORIAL_SPLIT` (plan README, Limitations). The splits are listed in finding W1A-F05.
   - Table rows whose seat and verdict are not contiguous record the seat part in `clauseSegments`.
2. **Trees.** Conditions and exclusions use only the existing operator set. A condition the source states but no evaluator predicate supports is a placeholder:
   - its origin is `SOURCE_STATED`;
   - it carries `predicateNeed` (e.g. `body_palace`) and `unresolvedReason: PREDICATE_UNSUPPORTED` (contract §5.3).

   Undefined sets and open readings are `RU.*` placeholders (`RESEARCH_UNRESOLVED`).
3. **Origins.** Origins are derived per node and never defaulted (contract §5.2):
   - `SCHOOL_RULE` for brightness, `tu_hoa` and drawn-Hóa leaves;
   - `PROJECT_CONVENTION` for a tagged convention;
   - `RESEARCH_UNRESOLVED` for `RU.*`;
   - `SOURCE_STATED` otherwise.

   An untagged placeholder is a build error.
4. **Conventions and alternatives.** Each tagged convention gets every alternative the registry records:
   - registries: P1 [conventions.json](../v3-domain-rulings-p1/conventions.json), the Ref001 [p2-conventions.json](../v3-p2-ref001-star-specs/p2-conventions.json) and the packet's [m3w1a-conventions.json](m3w1a-conventions.json);
   - an alternative is hand-written in `units.mjs`, generated (NEUTRALIZE, side-aware), recorded as `inadmissible` with its A2/A3 reason, or listed as `notComputable` (D-1/D-3 profile switches, SCOPE-1 DIRECTIONAL, EX-1 PAIR_LEVEL/ENTRY_LEVEL, DSP-11 RULED_ZONE).
   - The conventions used are D-1 (SCH.BRIGHTNESS), D-3 (SCH.TU_HOA), SCOPE-1 (D-8a), DSP-59, DSP-64, DSP-11, DSP-12, DSP-58, RD-10, EX-1, EX-2, EX-4, B3-ADJ-v1-016, ATT-CONT and W1A-YEAR-PILLAR.
5. **EX-4.** A favourable table row takes its own entry's counter-conditions as its exclusion. These are the entry's prose tails and its 男命/女命 counter-verses that name a trigger. This follows the SPECS precedent (rules EX-4 and EX-4-TD). Two kinds of line are deliberately not exclusions; both are Rule E `contradicts` peers:
   - a counter-verse with no trigger (J2:195, J2:382 不宜逢);
   - J2:367 與文曲同度一生貧士. This follows the DSP-61 chosenForm ("report both"). The DSP-61 alternative, an exclusion on the favourable lines, is not encoded.
6. **ATT-CONT and EX-1 / DSP-36 answer different questions.**
   - EX-1 decides which clauses an own-entry tail excludes: the sub-clause it follows (pair level, DSP-36) or the whole entry (entry level).
   - ATT-CONT decides which antecedent condition a continuing clause (更, 若還, a trailing remark, a second hemistich) inherits. Its chosen reading is the pair-level analogue: the immediately preceding clause. INDEPENDENT is the entry-level analogue.
   - pha_quan :09 (僧道宜之) is attached to the preceding 陷宮 clause, because the file writes the same remark after an adverse condition twice (J2:379, J2:183). See [m3w1a-conventions.json](m3w1a-conventions.json).
   - The node is tagged wherever it occurs, including inside the EX-4 arms (J2:183 陷地…更遇, J2:379 身宮…會兇).
7. **Valence follows the verdict word.** The three 僧道 clauses are classed differently on purpose:
   - J2:367 僧道宜之 writes 宜: FAVOURABLE, scoped to the clergy vocation;
   - J2:183 陷地巧藝之人及僧道 writes no verdict: NEUTRAL;
   - J2:379 只宜僧道 sits inside a verse whose verdict is 會兇: UNFAVOURABLE.

   Gloss text in brackets marks a B3 insertion, or a condition carried by ATT-CONT.
8. **Rule E.** The relations are proposed here (`PROPOSED_W1A`); R-P1-2 has not ruled them:
   - `LIVE_PEER` relations make a MATCH unit CONTESTED while the peer is MATCH or UNRESOLVED (§7.1 row 6);
   - `SHOWN_TOGETHER` relations do not.
   - Peers in cells not yet authored are listed in `externalPeers`.
9. **Expected results.** Each witness slot is written by hand: the chart facts it needs, the result the rule gives, and the decisive set where it matters.
10. **Witness search.** A scratch script outside the repository cast charts read-only and recorded the **first** chart, in a fixed deterministic order, that meets each slot's `requiredFacts`:
   - grid: 1960–2019, 12 months, days 3/10/17/24, 12 hour branches, both sexes;
   - `BOUNDARY_UNCERTAIN` dates are skipped;
   - no chart was chosen by its result;
   - every first chart reproduced the hand expectation. One hand decisive set was incomplete and was corrected after review: vu_khuc :12 `pos_female` lists ATT-CONT as well as EX-4, because Kình Dương sits in the seat.

   The validator re-casts each one and checks the facts and the full evaluation, including every alternative's result.

## Results

- **54 units.** 30 menh:pha_quan and 24 menh:vu_khuc.
- **186 ENGINE_CAST witnesses.** Each unit has at least one positive and at least two negatives:
  - 60 positive, 108 negative, 18 unresolved-by-convention;
  - by result: APPLIES 16, APPLIES_UNDER_CONVENTION 4, CONTESTED 8, EXCLUDED 1, UNRESOLVED 43, DOES_NOT_APPLY 114.
- **encodeStatus:**

| Status | Units |
| --- | ---: |
| READY | 11 |
| READY_PENDING_DECISION | 18 |
| ENCODABLE_PENDING_RESEARCH | 17 |
| NEEDS_PREDICATE | 4 |
| MIGRATION_PENDING | 3 |
| BLOCKED_RESEARCH | 1 |

- **MIGRATION_PENDING.** An existing SPECS candidate already encodes the same locator. Codex migrates it (H-P1-3) and adds this cell's anchor instead of encoding a second unit, so 一生貧士 and the two table rows never fire twice. `encodeStatusIfNew` keeps the status the tree alone would have.
- **D-8.** A unit that depends on an unruled packet convention (ATT-CONT, W1A-YEAR-PILLAR) carries the blocker D-8 and is never READY.

Main findings (the full list is `findings` in the JSON):
- **W1A-F01 (HIGH).** Two plan "first clauses" are already SPECS candidates on the same locator, and the plan's existing-encoding check misses them:
  - J2:372 is `CSI-v1-tu_vi-menh-25`;
  - J2:184 is `CSI-v1-thien_phu-menh-10`.
  - J2:367 一生貧士 is `CSI-v2-tu_vi-menh-01`, which covers Tử Phá only.

  The units here carry `existingEncoding`. They should be migrated, not encoded a second time.
- **W1A-F02 (MEDIUM).** Under EX-4, every favourable table row of both cells is UNRESOLVED on every chart today, with EX-4 decisive:
  - Phá Quân J2:368 陷地加殺 depends on D-1 and the undefined 殺 set;
  - Vũ Khúc J2:183 陷地…更遇廉貞… depends on D-1, and Liêm Trinh is always in Vũ Khúc's tam hợp.

  Only the unfavourable rows (pha_quan :12, :14) APPLY. This depends on D-1 reading 陷 as a brightness leaf. The D-1 seat-label alternative is generated on every unit with a host brightness leaf (`SCH.BRIGHTNESS/SEAT_LABEL_OWN_TABLE`). It uses the host entry's own table as the profile, and its result is recorded on every witness. It is a school alternative, so it is not counted as a decisive convention. Under it:
  - Vũ Khúc's table labels no seat 陷. Female vu_khuc :08–:13 reach MATCH and are CONTESTED by J2:195. Male charts stay UNRESOLVED through the J2:192 耗殺 arm.
  - Phá Quân's table labels only Mão/Dậu 陷 (J2:370). Female pha_quan :11, :15, :16 and :17 APPLY, unless a DSP-61 peer is live.
  - :13 is EXCLUDED: the J2:367 arm fires, because Liêm Trinh is always in that seat.
  - :18 at Tị/Hợi stays UNRESOLVED: no grade is written for that seat.
  - Male Phá Quân charts stay UNRESOLVED only through the J2:379 body-palace arm.
- **W1A-F03 (MEDIUM).** J2:367 天梁天府能製其惡 is unreachable (RB-W1A-01). The sweep found 1,676 charts with Phá Quân in Mệnh, and in none of them is Thiên Phủ or Thiên Lương in Phá Quân's palace, opposite, trines or flanks.
- **W1A-F04 (MEDIUM).** DSP-61 (Văn Khúc 一生貧士) runs against more lines than the Tử–Phá pair it records. The wider relations are proposed, not ruled.
  - Criterion: a favourable line whose verdict is wealth or status (富貴, 財官格, 位至三公), at a seat where Phá Quân and Văn Khúc can share Mệnh.
  - Lines whose verdict is 福 or 利 only (:11, :13, :15, :18) are not related.
- **W1A-F11 (MEDIUM).** Thiên Lương and Thái Âm are never in Vũ Khúc's palace, opposite or trines (RB-W1A-02), because they are always an odd number of branches away. The sweep found 1,720 charts with Vũ Khúc in Mệnh and none with either star in its zone. vu_khuc :05a is still evaluable through the other four members.

## Per-unit summary

Columns:
- **Unit:** the id after `P2M3:`.
- **Plan row:** `M3B1-…`; a letter marks a split part.
- **Anchor:** the first six characters of the clause.
- **Condition:** a summary of the condition tree, besides the host in Mệnh. Brackets name the conventions on that node.
- **Positive:** the expected result(s) on the positive witnesses, with the decisive conventions.

| Unit | Plan row | J2 | Anchor | Valence | Condition (besides host in Mệnh) | Positive | encodeStatus | Blockers |
| --- | --- | ---: | --- | --- | --- | --- | --- | --- |
| `pha_quan:menh:02` | pha_quan-02 | 367 | 體型五短背厚 | NEUTRAL | solo, else UNRESOLVED [SCOPE-1] | APPLIES | READY_PENDING_DECISION | D-8a |
| `pha_quan:menh:03` | pha_quan-03 | 367 | 棄祖發福，好 | MIXED | solo, else UNRESOLVED [SCOPE-1] | APPLIES | READY_PENDING_DECISION | D-8a |
| `pha_quan:menh:04a` | pha_quan-04 (a) | 367 | 喜紫微有威權 | FAVOURABLE | Tử Vi in zone [DSP-64] | APPLIES (APPLIES_UNDER_CONVENTION with Tử Vi opposite or in a trine: DSP-64) | READY | — |
| `pha_quan:menh:04b` | pha_quan-04 (b) | 367 | 天梁天府能製 | FAVOURABLE | relation placeholder [RU.READING_OPEN] | UNRESOLVED | BLOCKED_RESEARCH | RU.READING_OPEN; RB-W1A-01 |
| `pha_quan:menh:04c` | pha_quan-04 (c) | 367 | 與文曲同度一 | UNFAVOURABLE | with Văn Khúc | CONTESTED / APPLIES | MIGRATION_PENDING (READY if new) | existing CSI-v2-tu_vi-menh-01 (narrower) |
| `pha_quan:menh:04d` | pha_quan-04 (d) | 367 | 更入水鄉殘疾 | UNFAVOURABLE | with Văn Khúc [ATT-CONT]; 水鄉 placeholder [RU.READING_OPEN] | UNRESOLVED | ENCODABLE_PENDING_RESEARCH | D-8 (ATT-CONT); RU.READING_OPEN (水鄉) |
| `pha_quan:menh:05` | pha_quan-05 | 367 | 六癸甲生人， | FAVOURABLE | Tí/Ngọ; stem Quý/Giáp | APPLIES | READY | — |
| `pha_quan:menh:06` | pha_quan-06 | 367 | 若丙戊寅生人 | UNFAVOURABLE | Tí/Ngọ; stem Bính/Mậu; year branch Dần (no predicate) [W1A-YEAR-PILLAR] | UNRESOLVED | NEEDS_PREDICATE | birth_year_branch; D-8 (W1A-YEAR-PILLAR) |
| `pha_quan:menh:07` | pha_quan-07 | 367 | 丙戊生人，命 | FAVOURABLE | Thìn/Tuất/Sửu/Mùi; stem Bính/Mậu; Tử Vi same seat OR opposite | APPLIES | READY | — |
| `pha_quan:menh:08` | pha_quan-08 | 367 | 遇廉貞羊陀火 | UNFAVOURABLE | fallen (D-1); meeting ≥2 of 廉貞羊陀火鈴 [DSP-59, DSP-64] | UNRESOLVED (DSP-59) | READY_PENDING_DECISION | D-1 |
| `pha_quan:menh:09` | pha_quan-09 | 367 | 僧道宜之 | FAVOURABLE | carries :08 [ATT-CONT] | UNRESOLVED (ATT-CONT, DSP-59) | READY_PENDING_DECISION | D-1; D-8 (ATT-CONT) |
| `pha_quan:menh:10a` | pha_quan-10 (a) | 368 | 子午入廟 | NEUTRAL | Tí/Ngọ (seat label) | APPLIES | READY | — |
| `pha_quan:menh:10b` | pha_quan-10 (b) | 368 | 陷地加殺則殘 | UNFAVOURABLE | fallen (D-1); 殺 [RU.UNDEFINED_SET] | UNRESOLVED | ENCODABLE_PENDING_RESEARCH | D-1; 殺 |
| `pha_quan:menh:11` | pha_quan-11 | 369 | 子午宮入廟， | FAVOURABLE | Tí/Ngọ; stem Đinh/Kỷ/Quý; excl. EX-4 (J2:367/368/378/379/382) | UNRESOLVED (EX-4) | ENCODABLE_PENDING_RESEARCH | D-1; 殺; body_palace (excl.); D-8 (ATT-CONT in the J2:379 arm) |
| `pha_quan:menh:12` | pha_quan-12 | 369 | 丙戊生人主困 | UNFAVOURABLE | Tí/Ngọ; stem Bính/Mậu | APPLIES | READY | — |
| `pha_quan:menh:13` | pha_quan-13 | 370 | 卯酉宮陷地與 | FAVOURABLE | Mão/Dậu; with Liêm Trinh; stem Ất/Tân/Quý; excl. EX-4 | UNRESOLVED (EX-4) | ENCODABLE_PENDING_RESEARCH | D-1; 殺; body_palace (excl.); D-8 (ATT-CONT in the J2:379 arm) |
| `pha_quan:menh:14` | pha_quan-14 | 370 | 甲庚丙生人不 | UNFAVOURABLE | Mão/Dậu; with Liêm Trinh; stem Giáp/Canh/Bính | APPLIES | READY | — |
| `pha_quan:menh:15` | pha_quan-15 | 371 | 辰戌宮旺地， | FAVOURABLE | Thìn/Tuất; stem Giáp/Quý; excl. EX-4 | UNRESOLVED (EX-4) | ENCODABLE_PENDING_RESEARCH | D-1; 殺; body_palace (excl.); D-8 (ATT-CONT in the J2:379 arm) |
| `pha_quan:menh:16` | pha_quan-16 | 372 | 丑未宮旺地與 | FAVOURABLE | Sửu/Mùi; with Tử Vi; stem Bính/Mậu/Ất; excl. EX-4 | UNRESOLVED (EX-4) | MIGRATION_PENDING (ENCODABLE_PENDING_RESEARCH if new) | D-1; 殺; body_palace (excl.); D-8; existing CSI-v1-tu_vi-menh-25 |
| `pha_quan:menh:17` | pha_quan-17 | 373 | 寅申宮得地， | FAVOURABLE | Dần/Thân; stem Giáp/Canh/Đinh/Kỷ; excl. EX-4 | UNRESOLVED (EX-4) | ENCODABLE_PENDING_RESEARCH | D-1; 殺; body_palace (excl.); D-8 (ATT-CONT in the J2:379 arm) |
| `pha_quan:menh:18` | pha_quan-18 | 374 | 巳亥宮與武曲 | FAVOURABLE | Tị/Hợi; with Vũ Khúc; stem Mậu; excl. EX-4 | UNRESOLVED (EX-4) | ENCODABLE_PENDING_RESEARCH | D-1; 殺; body_palace (excl.); D-8 (ATT-CONT in the J2:379 arm) |
| `pha_quan:menh:19` | pha_quan-19 | 376 | 破軍七殺與貪 | FAVOURABLE | male; temple (D-1) | UNRESOLVED | READY_PENDING_DECISION | D-1 |
| `pha_quan:menh:20` | pha_quan-20 | 377 | 破軍子午會文 | FAVOURABLE | male; Tí/Ngọ; Xương + Tả + Hữu in zone [DSP-64] | APPLIES_UNDER_CONVENTION (DSP-64) | READY | — |
| `pha_quan:menh:21a` | pha_quan-21 (a) | 378 | 破軍一曜最難 | UNFAVOURABLE | male; solo, else UNRESOLVED [SCOPE-1] | CONTESTED | READY_PENDING_DECISION | D-8a |
| `pha_quan:menh:21b` | pha_quan-21 (b) | 378 | 化祿科權喜異 | FAVOURABLE | male; Lộc/Khoa/Quyền on the host (D-3) [DSP-12] | APPLIES | READY_PENDING_DECISION | D-3 |
| `pha_quan:menh:21c` | pha_quan-21 (c) | 378 | 若還陷地仍加 | UNFAVOURABLE | male; fallen (D-1); 殺 [RU.UNDEFINED_SET] | UNRESOLVED | ENCODABLE_PENDING_RESEARCH | D-1; 殺 |
| `pha_quan:menh:22` | pha_quan-22 | 379 | 破軍不喜在身 | UNFAVOURABLE | male; body palace = Mệnh (no predicate) [ATT-CONT]; meeting ≥2 of 廉火羊陀 [DSP-59, DSP-64] | UNRESOLVED (ATT-CONT, DSP-59, DSP-64) | NEEDS_PREDICATE | body_palace; D-8 (ATT-CONT) |
| `pha_quan:menh:23` | pha_quan-23 | 381 | 破軍子午為入 | FAVOURABLE | female; Tí/Ngọ (seat label) | CONTESTED | READY | — |
| `pha_quan:menh:24a` | pha_quan-24 (a) | 382 | 破軍女命不宜 | UNFAVOURABLE | female; solo, else UNRESOLVED [SCOPE-1] | APPLIES / CONTESTED | READY_PENDING_DECISION | D-8a |
| `pha_quan:menh:24b` | pha_quan-24 (b) | 382 | 擎羊加陷便為 | UNFAVOURABLE | female; Kình Dương in Mệnh [B3-ADJ-v1-016]; fallen (D-1) | UNRESOLVED | READY_PENDING_DECISION | D-1 |
| `vu_khuc:menh:02` | vu_khuc-02 | 183 | 武曲性剛果決 | NEUTRAL | solo, else UNRESOLVED [SCOPE-1] | APPLIES | READY_PENDING_DECISION | D-8a |
| `vu_khuc:menh:03a` | vu_khuc-03 (a) | 183 | 最喜甲己生人 | FAVOURABLE | stem Giáp/Kỷ | APPLIES / CONTESTED | READY | — |
| `vu_khuc:menh:03b` | vu_khuc-03 (b) | 183 | 入廟與昌曲同 | FAVOURABLE | temple (D-1); Xương or Khúc in zone [DSP-12, DSP-64] | UNRESOLVED (DSP-64) | READY_PENDING_DECISION | D-1 |
| `vu_khuc:menh:04a` | vu_khuc-04 (a) | 183 | 會貪遇火化吉 | FAVOURABLE | Tham Lang and Hỏa Tinh in zone [one DSP-64 node]; excl. the six stems [EX-1] | APPLIES | READY | — |
| `vu_khuc:menh:04b` | vu_khuc-04 (b) | 183 | 丙丁庚辛壬癸 | MIXED | carries :04a [ATT-CONT]; stem Bính/Đinh/Canh/Tân/Nhâm/Quý | APPLIES | READY_PENDING_DECISION | D-8 (ATT-CONT) |
| `vu_khuc:menh:05a` | vu_khuc-05 (a) | 183 | 與府相梁月祿 | FAVOURABLE | meeting ≥2 of 府相梁月祿馬 [DSP-59, DSP-64] | APPLIES_UNDER_CONVENTION (DSP-59, DSP-64) | READY_PENDING_DECISION | D-3; reachability RB-W1A-02 (梁月 never in the zone) |
| `vu_khuc:menh:05b` | vu_khuc-05 (b) | 183 | 西北生人為福 | FAVOURABLE | birthplace region (no predicate) | UNRESOLVED | NEEDS_PREDICATE | birthplace_region |
| `vu_khuc:menh:05c` | vu_khuc-05 (c) | 183 | 東南生人平常 | NEUTRAL | birthplace region (no predicate) | UNRESOLVED | NEEDS_PREDICATE | birthplace_region |
| `vu_khuc:menh:06a` | vu_khuc-06 (a) | 183 | 陷地巧藝之人 | NEUTRAL | fallen (D-1) | UNRESOLVED | READY_PENDING_DECISION | D-1 |
| `vu_khuc:menh:06b` | vu_khuc-06 (b) | 183 | 更遇廉貞破軍 | UNFAVOURABLE | fallen (D-1) [ATT-CONT]; meeting ≥2 of 廉破羊忌空劫 [DSP-59, DSP-64, DSP-12] | UNRESOLVED (ATT-CONT, DSP-59) | READY_PENDING_DECISION | D-1; D-3; D-8 (ATT-CONT) |
| `vu_khuc:menh:07a` | vu_khuc-07 (a) | 183 | 女命入廟權貴 | FAVOURABLE | female; temple (D-1) | UNRESOLVED | READY_PENDING_DECISION | D-1 |
| `vu_khuc:menh:07b` | vu_khuc-07 (b) | 183 | 陷地值殺孤單 | UNFAVOURABLE | female (RD-10: 刑夫); fallen (D-1); 殺 [RU.UNDEFINED_SET] | UNRESOLVED | ENCODABLE_PENDING_RESEARCH | D-1; 殺 |
| `vu_khuc:menh:08` | vu_khuc-08 | 184 | 子午宮旺地， | FAVOURABLE | Tí/Ngọ; with Thiên Phủ; stem Đinh/Kỷ/Canh; excl. EX-4 (J2:183/192) | UNRESOLVED (EX-4) | MIGRATION_PENDING (ENCODABLE_PENDING_RESEARCH if new) | D-1; D-3; D-8; 殺; 耗殺; existing CSI-v1-thien_phu-menh-10 |
| `vu_khuc:menh:09` | vu_khuc-09 | 185 | 卯酉宮利益， | FAVOURABLE | Mão/Dậu; with Thất Sát; stem Ất/Tân; excl. EX-4 | UNRESOLVED (EX-4) | ENCODABLE_PENDING_RESEARCH | D-1; D-3; D-8 (ATT-CONT); 殺; 耗殺 |
| `vu_khuc:menh:10` | vu_khuc-10 | 186 | 寅申宮得地， | FAVOURABLE | Dần/Thân; with Thiên Tướng; stem Đinh/Kỷ/Giáp/Canh; excl. EX-4 | UNRESOLVED (ATT-CONT, EX-4) | ENCODABLE_PENDING_RESEARCH | D-1; D-3; D-8 (ATT-CONT); 殺; 耗殺 |
| `vu_khuc:menh:11` | vu_khuc-11 | 187 | 巳亥宮和平， | FAVOURABLE | Tị/Hợi; with Phá Quân; stem Nhâm/Mậu; excl. EX-4 | UNRESOLVED (ATT-CONT, EX-4) | ENCODABLE_PENDING_RESEARCH | D-1; D-3; D-8 (ATT-CONT); 殺; 耗殺 |
| `vu_khuc:menh:12` | vu_khuc-12 | 188 | 辰戌宮入廟， | FAVOURABLE | Thìn/Tuất; stem Giáp/Ất; excl. EX-4 | UNRESOLVED (ATT-CONT, EX-4) | ENCODABLE_PENDING_RESEARCH | D-1; D-3; D-8 (ATT-CONT); 殺; 耗殺 |
| `vu_khuc:menh:13` | vu_khuc-13 | 189 | 丑未宮入廟， | FAVOURABLE | Sửu/Mùi; with Tham Lang; stem Mậu/Tân; excl. EX-4 | UNRESOLVED (ATT-CONT, EX-4) | ENCODABLE_PENDING_RESEARCH | D-1; D-3; D-8 (ATT-CONT); 殺; 耗殺 |
| `vu_khuc:menh:14` | vu_khuc-14 | 191 | 武曲守命化為 | FAVOURABLE | male; Quyền on the host (D-3); 吉曜 [RU.UNDEFINED_SET] | UNRESOLVED | ENCODABLE_PENDING_RESEARCH | D-3; 吉曜 |
| `vu_khuc:menh:15a` | vu_khuc-15 (a) | 192 | 武曲之星守命 | FAVOURABLE | male; 吉星守照 [RU.UNDEFINED_SET] | UNRESOLVED | ENCODABLE_PENDING_RESEARCH | 吉星守照 |
| `vu_khuc:menh:15b` | vu_khuc-15 (b) | 192 | 若加耗殺來沖 | UNFAVOURABLE | male; 耗殺 [RU.UNDEFINED_SET] | UNRESOLVED | ENCODABLE_PENDING_RESEARCH | 耗殺 |
| `vu_khuc:menh:16a` | vu_khuc-16 (a) | 194 | 女人武曲命中 | FAVOURABLE | female; Thiên Phủ in Mệnh [B3-ADJ-v1-016] | CONTESTED | READY | — |
| `vu_khuc:menh:16b` | vu_khuc-16 (b) | 194 | 左右祿存相逢 | FAVOURABLE | female; carries 天府 [ATT-CONT]; meeting ≥2 of 左右祿存 [DSP-59, DSP-64, DSP-12] | CONTESTED (DSP-12, DSP-59, DSP-64) | READY_PENDING_DECISION | D-8 (ATT-CONT) |
| `vu_khuc:menh:17` | vu_khuc-17 | 195 | 將星一宿最剛 | UNFAVOURABLE | female; solo, else UNRESOLVED [SCOPE-1] | CONTESTED | READY_PENDING_DECISION | D-8a |

How to read CONTESTED and UNRESOLVED here:
- **CONTESTED.** The unit's own trees MATCH, but a proposed `contradicts` peer is live on that chart. The female Vũ Khúc lines meet J2:195. The Phá Quân verse pairs J2:376/378 and J2:381/382 meet each other, as do the DSP-61 lines.
- **UNRESOLVED.** Read the decisive set. EX-4 means the counter-condition withholds the unit, and EX-4 NOT_EXCLUSION would apply it. An empty set means a school rule (D-1, D-3) or an open research operand decides, and no recorded alternative is computable.

## Clauses not authored

See `notAuthored` in the JSON.
- **STAR_IDENTITY rows.** M3B1-pha_quan-01 and M3B1-vu_khuc-01 are identity rows (contract §3.2: "governs" is not "occupies").
- **Structural lines.** The headings, and the 入限 lines (J2:383–386 and J2:196–199: time limits, not natal).
- **Outside Mệnh.** KRB25's extra span J2:741–742, which is in the Quan Lộc section.
- **Plan rows.** Every other plan row of the two cells is authored. Eleven are authored as several units.

## Limitations

- **One witness family.** All text is J2, the iztro reproduction of the Quanshu. It is not print-authenticated. There is no independent witness and no human or expert review. Relations marked `supports` are SAME_FAMILY, not corroboration.
- **Engine-cast witnesses are not goldens.** Placements come from the production engine (F-01 open). The expected results were written by hand from the rule. The engine reproduced them; it did not produce them.
- **Unknown sex cannot be cast.** The engine needs a sex. The DSP-58 "unknown sex gives UNRESOLVED" case is a Codex unit-test fixture, not a cast witness.
- **Proposed relations.** The relations are proposed by this packet. The wider DSP-61 relations (W1A-F04) and the J2:195 / J2:382 trigger-less counter-verses as `contradicts` peers are readings that R-P1-2 has not ruled. Their alternative is the EX-4 exclusion reading.
- **New conventions.** ATT-CONT and W1A-YEAR-PILLAR are packet-local and unruled (D-8). Their alternatives are mechanical.
- **Seat-label alternative.** It is generated only for the host's own brightness leaves. The table's 利(益) label is neither 廟 nor 陷, and a seat with no label (Phá Quân Tị/Hợi) stays UNRESOLVED.
- **Not computable today:**
  - brightness profile switches (D-1), apart from the generated own-table seat-label alternative;
  - Tứ Hóa table switches (D-3);
  - SCOPE-1 DIRECTIONAL (where the co-host clause has another valence);
  - EX-1 PAIR_LEVEL and ENTRY_LEVEL;
  - DSP-11 RULED_ZONE.
- **Reachability counts.** The counts in `witnesses.json` come from one 20,000-chart sweep (19,972 cast, 28 BOUNDARY_UNCERTAIN skipped). They are evidence of reachability, not frequencies.
- **Checkpoint-bound.** The validator re-casts on the current engine. A later engine change that moves a star changes the witnesses, and the validator then fails by design.
- **Rights.** This packet stores J2 clauses (a classical text, reproduced through the pinned transcription), Vietnamese glosses written here, and no modern commentary. It is not a rights clearance or a source authentication.
