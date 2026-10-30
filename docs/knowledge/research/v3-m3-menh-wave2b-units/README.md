# M3 Mệnh wave 2b: Liêm Trinh and Thất Sát units

**Date:** 2026-10-30; revised the same day after an independent Opus review (1 HIGH, 3 MEDIUM, 3 LOW fixed; see "Review fixes"). **Follows:** the merged plan [v3-m3-menh-batch-1](../v3-m3-menh-batch-1/README.md) (wave 2: menh:liem_trinh rank 9, menh:that_sat rank 12) and the Wave 1 packets [wave 1a](../v3-m3-menh-wave1a-units/README.md) and [wave 1b](../v3-m3-menh-wave1b-units/README.md), whose format this packet reuses. Serves [MASTER_ROADMAP M3](../../../planning/MASTER_ROADMAP.md#m3--per-cell-p2-coverage-pri-1-critical-path-for-user-value) task 2.

**Author:** Claude (claude-opus-5-5), AI domain research lead. This is **not** a human, expert or owner decision and **not** a release.
- `method: NONE`, `releaseAuthority: NONE`, `scope: RESEARCH_ONLY`.
- Every unit is `publication: WITHHELD`, `sourceFidelity: NOT_REVIEWED`, `traditionalValidation: NONE`. Source authentication and rights stay UNRESOLVED.
- Nothing here changes a runtime file, a frozen file, an owner decision, a decision record or a reviewer registry.

## Status of this packet

The authored research and its mechanical build are both committed: builder (`build-units.mjs`), generated `wave2b-units.json`, validator and tamper tests, and the engine re-verification (`witness-verification.json`, including the per-D-3-profile results). The build is specified in [SONNET_BUILD_SPEC.md](SONNET_BUILD_SPEC.md) and reproduces its acceptance values exactly (62 units, 281 witnesses, 447 alternatives, 15 `tuHoaDependent` units, 0 witness failures, 0 per-profile mismatches). From this directory:

```text
node build-units.mjs            # write wave2b-units.json
node build-units.mjs --check    # exit 1 if the committed file is stale
node tools/verify-witnesses.mjs # re-cast the 281 witnesses on the engine (read-only), write witness-verification.json
node validate-wave2b.mjs        # static research CI
node --test validate-wave2b.test.mjs
```

## Files

| File | Kind | Contents |
| --- | --- | --- |
| [units.src.mjs](units.src.mjs) | authored | 62 units (35 Liêm Trinh, 27 Thất Sát) in the wave 1b format: an explicit origin on every node, recorded alternatives, EN/VI glosses, valence and basis, domains, status, blockers, notes. Also the identity rows, the excluded 入限 spans, the exclusion catalogs (M3W2B-EX-DOMAIN), the J2 seat tables (`SEAT_LABELS`, `WORD_LABELS`) and 94 Rule E relations. |
| [conventions.local.json](conventions.local.json) | authored | Six unruled packet-local conventions, all D-8: M3W2B-EX-DOMAIN, M3W2B-ATT-CONT, M3W2B-IDLE-DEF, M3W2B-ABBREV-QU, M3W2B-STEM-BRANCH-LIST, M3W2B-SEAT-VARIANT |
| [witness-inputs.json](witness-inputs.json) | fixtures | 283 ENGINE_CAST witnesses (birth input, required facts, observed facts, expected result, decisive set, every alternative result, per-D-3-profile results), found by a read-only engine search outside the repository |
| [SOURCE_EVIDENCE.md](SOURCE_EVIDENCE.md) | evidence | Pin and line hashes, the full clause inventory with classifications, geometry, existing encodings, disputes, findings, mentions outside the entries |
| [ENGINEERING_HANDOFF.md](ENGINEERING_HANDOFF.md) | handoff | For Codex P: fields, conventions, predicates, migrations, Rule E, fixtures |
| [SONNET_BUILD_SPEC.md](SONNET_BUILD_SPEC.md) | build spec | Exact tasks for the builder, generated JSON, validator, hash and witness verification, tamper tests |
| [build-units.mjs](build-units.mjs) | tool | Deterministic builder (`--check`): checks the pinned J2 hash, plan rows, clauses, origins, conventions, the SEAT_LABELS equality with brightness profile w2-iztro-juan2 v1, relations and witness shape; writes `wave2b-units.json` |
| [wave2b-units.json](wave2b-units.json) | generated | The 62 units with trees, alternatives (incl. generated source-bound D-1 alternatives), witnesses, relations, identity rows |
| [tools/eval-lib.mjs](tools/eval-lib.mjs) | tool | Engine evidence library (read-only): contract §7.1/§7.2 evaluation, relations, alternatives and the per-D-3-profile evaluator |
| [tools/verify-witnesses.mjs](tools/verify-witnesses.mjs) | tool | Re-casts every ENGINE_CAST witness on the production engine and writes `witness-verification.json` |
| [witness-verification.json](witness-verification.json) | generated | Engine verification result: 281 witnesses, 0 failures, 0 per-profile mismatches |
| [validate-wave2b.mjs](validate-wave2b.mjs), [validate-wave2b.test.mjs](validate-wave2b.test.mjs) | validator and tests | Static research CI and the node:test suite (hash re-computation, plan coverage, migration, D-1, D-3, witness floor, tamper tests) |

## Method

1. **Clause set.** All 48 plan rows of the two cells are covered (28 + 20). 46 rows become 62 units; 14 rows are split, each part a literal substring of the plan row, only where the parts' conditions differ (a different stem, seat, grade, sex or an added operand). Two rows are STAR_IDENTITY. The 入限 spans are TEMPORAL and excluded. Inventory: [SOURCE_EVIDENCE §2](SOURCE_EVIDENCE.md#2-full-clause-inventory).
2. **Literal clause and hash.** Each unit carries its J2 line, the LF line SHA-256, the literal clause and its hash, and the plan row's segments and clause hash. All are recomputed from the pinned bytes (`b824c61e…`) by the builder. The plan's line hashes match for every row.
3. **Trees.** Only conditions the source states are encoded; every node has an explicit origin (SOURCE_STATED, SCHOOL_RULE, PROJECT_CONVENTION, RESEARCH_UNRESOLVED). Placeholders use `operand: formation` (the evaluator's placeholder class) with `placeholderFor`; missing predicates (body_palace, birth_year_branch) are SOURCE_STATED placeholders with `predicateNeed` (PREDICATE_UNSUPPORTED). Nothing is inferred from a star's name: undefined sets (吉, 吉星, 惡殺, 兇曜), 四墓, 空亡, 生鄉, 刑囚, 殺強無製伏 and 科祿 stay placeholders.
4. **Brightness (D-1), source-bound.** Every brightness leaf carries the J2 word (`_w`). The generated alternative `SCH.BRIGHTNESS/SEAT_LABEL_SOURCE_BOUND` evaluates each word against the host's own J2 Mệnh table (equal to profile w2-iztro-juan2 v1 for these stars, checked): 陷 / 陷地 / 落陷 / 不得地 / 利益 are distinct; a word outside the profile vocabulary (落陷) or with no seat in the host's own table (Thất Sát 陷) stays UNRESOLVED, never NO_MATCH (OD-D1-D6 R13-R15); a 閑 seat (Thất Sát Thìn, Hợi; J2:58) is decided only if every candidate reading agrees (R12). Table rows and seat-labelled prose follow the seat-label precedent and also get `SCH.BRIGHTNESS/GRADE_AS_CONDITION_SOURCE_BOUND`. This replaces wave 1's letter projection, which OD-D1-D6 R17 forbids reusing.
5. **Tứ Hóa (D-3), per profile.** Hóa leaves keep the transformed-operand guard (UNRESOLVED). For the 15 units whose trees name a Tứ Hóa star, every witness also records the core result under each registered complete profile (`RUNTIME_ENGINE`, `iztro-nanpai-2f00e2ab`, `quanshu-qing-ws2`, `quanshu-ming-w1-ai`, `t1-tan-bien-8-23`), each with its full row for the chart's stem (no slot mixing), and whether they agree (OD-D3-TUHOA L-10). Four witnesses show profiles disagreeing (Canh and Nhâm births).
6. **Conventions and alternatives.** Every PROJECT_CONVENTION or SCHOOL_RULE node lists its alternatives as full rewritten trees (471 alternatives). Structurally impossible alternatives are listed in `inadmissible` (A3) with the reason. Unruled packet conventions map to D-8; the builder refuses READY for any unit that depends on a D-* decision.
7. **Exclusions (EX-4 / EX-1).** One stated rule, M3W2B-EX-DOMAIN (the wave 1b rule unchanged): an own-entry adverse or MIXED clause is an arm only when its domains overlap and its seat, stem and sex can hold on the same chart. Each unit's `exclusionRule` lists the arms included and every catalog clause not included, with the reason.
8. **Existing encodings.** Every unit's primary line was searched in SPECS and star-specs (by line, not by star): J2:224 and J2:355 are MIGRATION_PENDING (§Results).
9. **Rule E.** 94 relations (40 generated ENCODED_AS_EXCLUSION). The wave 1b domain rule, extended and recorded: a live peer also arises when both sides are stem or seat pattern verdicts (格, 局, 財官格, 吉, 不喜, 有成敗 …; wave 1b cu_mon:12 precedent). Peers in other cells, including the Wave 1 Liêm Trinh–Phá Quân (J2:370) and Vũ Khúc–Thất Sát (J2:185, J2:183) lines, are referenced by J2 line and clause hash, never duplicated.
10. **Witnesses.** A deterministic seeded pool of 80,000 birth inputs (years 1956-2029; calendar certainty COMPUTED only) was cast on the production engine; 3,338 charts were stratified by host, Mệnh branch, stem and sex (at most 7 each) plus 400 charts without either host in Mệnh. Per unit: at least 1 POSITIVE (every stated determinate operand holds) and at least 2 NEGATIVE (one stated operand varied with the host in Mệnh where the unit has one; the host in the Mệnh zone but not in Mệnh; the host absent), plus UNRESOLVED, EXCLUDED and CONTESTED charts where reachable, one chart per decisive convention, one where a D-1 source-bound alternative changes the result, and one where D-3 profiles disagree. No star is moved. Expected results are the contract §7.1/§7.2 evaluation of the authored trees (wave 1b eval-lib semantics); the committed `tools/verify-witnesses.mjs` re-casts all 283 with 0 failures and 0 per-profile D-3 mismatches. They are **not independent goldens** (F-01). Hand-checked against the source rule and the chart facts: liem_trinh:16 positive, liem_trinh:22 contested, liem_trinh:11a positive, that_sat:18 positive, that_sat:07b contested.

## Per-unit table

Anchors are at most six characters. P / N / other counts POSITIVE, NEGATIVE and other witnesses. A result in braces lists its decisive conventions.

| Unit | J2 | Anchor | Plan row | Valence | Domains | encodeStatus | Positive witness result | P / N / other | Blockers |
| --- | ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| `liem_trinh:02` | 219 | 為人身長體壯 | liem_trinh-02 | UNFAVOURABLE | CHARACTER | READY_PENDING_DECISION | APPLIES | 1 / 2 / 2 | D-8a (SCOPE-1) |
| `liem_trinh:03a` | 219 | 入廟武職貴 | liem_trinh-03 (a) | FAVOURABLE | STATUS, OFFICE, VOCATION | READY_PENDING_DECISION | UNRESOLVED | 1 / 2 / 1 | D-1; D-8a |
| `liem_trinh:03b` | 219 | 遇府相左右有 | liem_trinh-03 (b) | FAVOURABLE | WEALTH, STATUS | READY_PENDING_DECISION | UNRESOLVED {DSP-59, M3W2B-ATT-CONT} | 1 / 2 / 2 | D-1; D-3; D-8 (ATT-CONT); DSP-12; DSP-59; DSP-64 |
| `liem_trinh:04` | 219 | 逢昌曲七殺立 | liem_trinh-04 | FAVOURABLE | STATUS, OFFICE | READY_PENDING_DECISION | APPLIES | 2 / 2 / 1 | DSP-12; DSP-59; DSP-64 |
| `liem_trinh:05` | 219 | 與擎羊同是非 | liem_trinh-05 | UNFAVOURABLE | WELLBEING | READY | APPLIES | 1 / 3 / 0 | — |
| `liem_trinh:06` | 219 | 破軍火鈴同， | liem_trinh-06 | UNFAVOURABLE | CHARACTER, MORALITY | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {DSP-12} | 1 / 2 / 1 | DSP-12 |
| `liem_trinh:07` | 219 | 巳亥陷宮棄祖 | liem_trinh-07 | UNFAVOURABLE | KIN, VOCATION | READY_PENDING_DECISION | APPLIES | 1 / 3 / 0 | D-1 (seat label) |
| `liem_trinh:08a` | 219 | 六甲生人命坐 | liem_trinh-08 (a) | FAVOURABLE | STATUS, FORTUNE | READY | APPLIES | 1 / 3 / 0 | — |
| `liem_trinh:08b` | 219 | 丁己生人次之 | liem_trinh-08 (b) | FAVOURABLE | STATUS, FORTUNE | READY_PENDING_DECISION | APPLIES | 1 / 3 / 0 | D-8 (ATT-CONT) |
| `liem_trinh:09` | 219 | 六丙生人命坐 | liem_trinh-09 | MIXED | WEALTH, FORTUNE | READY | APPLIES | 1 / 3 / 0 | — |
| `liem_trinh:10a` | 219 | 六甲生人命坐 | liem_trinh-10 (a) | FAVOURABLE | STATUS, WEALTH | ENCODABLE_PENDING_RESEARCH | UNRESOLVED {RU.READING_OPEN} | 1 / 3 / 0 | D-8 (EX-DOMAIN); RU.READING_OPEN (四墓) |
| `liem_trinh:10b` | 219 | 若丙戊生人招 | liem_trinh-10 (b) | MIXED | FORTUNE, WELLBEING | ENCODABLE_PENDING_RESEARCH | UNRESOLVED {M3W2B-ATT-CONT, RU.READING_OPEN} | 1 / 3 / 0 | D-8 (ATT-CONT); RU.READING_OPEN (四墓) |
| `liem_trinh:11a` | 219 | 若與昌曲忌星 | liem_trinh-11 (a) | UNFAVOURABLE | FORTUNE | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {DSP-12} | 1 / 3 / 1 | D-3; DSP-12 |
| `liem_trinh:11b` | 219 | 六甲生人亦不 | liem_trinh-11 (b) | UNFAVOURABLE | FORTUNE | READY_PENDING_DECISION | APPLIES | 1 / 3 / 1 | D-3; DSP-12 |
| `liem_trinh:12` | 219 | 未申生人命居 | liem_trinh-12 | FAVOURABLE | WEALTH, STATUS | NEEDS_PREDICATE | UNRESOLVED | 1 / 2 / 0 | D-3; H-P2-1 birth_year_branch; RU.UNDEFINED_SET (吉) |
| `liem_trinh:13` | 219 | 若在諸宮逢羊 | liem_trinh-13 | UNFAVOURABLE | HEALTH | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {DSP-59} | 2 / 2 / 3 | D-3; DSP-59; DSP-64 |
| `liem_trinh:14a` | 219 | 女命三合吉拱 | liem_trinh-14 (a) | FAVOURABLE | STATUS | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 3 / 0 | RU.UNDEFINED_SET (吉) |
| `liem_trinh:14b` | 219 | 雖惡殺沖破不 | liem_trinh-14 (b) | FAVOURABLE | STATUS | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 3 / 0 | RU.UNDEFINED_SET (惡殺) |
| `liem_trinh:14c` | 219 | 若入廟逢化祿 | liem_trinh-14 (c) | FAVOURABLE | CHARACTER, MARRIAGE, CHILDREN | READY_PENDING_DECISION | UNRESOLVED | 1 / 3 / 0 | D-1; D-3; DSP-11; DSP-64 |
| `liem_trinh:15a` | 219 | 僧道加吉拱， | liem_trinh-15 (a) | FAVOURABLE | VOCATION, STATUS | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 2 / 0 | RU.UNDEFINED_SET (吉) |
| `liem_trinh:15b` | 219 | 此星最喜天相 | liem_trinh-15 (b) | FAVOURABLE | CHARACTER, FORTUNE | READY | CONTESTED | 1 / 3 / 0 | — |
| `liem_trinh:16` | 220 | 子午宮和平， | liem_trinh-16 | FAVOURABLE | STATUS, WEALTH | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {DSP-58} | 2 / 3 / 3 | D-1 (seat label); D-3; D-8 (ABBREV-QU); D-8 (EX-DOMAIN) |
| `liem_trinh:17` | 221 | 卯酉宮和平， | liem_trinh-17 | FAVOURABLE | FORTUNE | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {DSP-58} | 1 / 3 / 1 | D-1; D-1 (seat label); D-8 (EX-DOMAIN) |
| `liem_trinh:18` | 222 | 寅宮和平，甲 | liem_trinh-18 | FAVOURABLE | STATUS | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {DSP-58} | 2 / 3 / 1 | D-1 (seat label); D-3; D-8 (ABBREV-QU); D-8 (EX-DOMAIN) |
| `liem_trinh:19` | 222 | 申宮入廟甲庚 | liem_trinh-19 | FAVOURABLE | STATUS | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {DSP-58} | 2 / 3 / 2 | D-1 (seat label); D-3; D-8 (ABBREV-QU); D-8 (EX-DOMAIN) |
| `liem_trinh:20` | 222 | 丙生人次之 | liem_trinh-20 (a) | FAVOURABLE | STATUS | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {DSP-58} | 1 / 3 / 1 | D-1 (seat label); D-3; D-8 (ABBREV-QU); D-8 (ATT-CONT); D-8 (EX-DOMAIN) |
| `liem_trinh:21` | 223 | 巳亥宮陷地， | liem_trinh-21 | MIXED | FORTUNE | READY_PENDING_DECISION | APPLIES | 1 / 3 / 0 | D-1 (seat label) |
| `liem_trinh:22` | 224 | 辰戌宮利益， | liem_trinh-22 | FAVOURABLE | STATUS, WEALTH | MIGRATION_PENDING | APPLIES_UNDER_CONVENTION {DSP-58} | 2 / 3 / 2 | D-1 (seat label); D-3; D-8 (ABBREV-QU); D-8 (EX-DOMAIN); D-8 (which entry); migrate CSI-v1-thien_phu-menh-11 |
| `liem_trinh:23` | 225 | 丑未宮利益， | liem_trinh-23 | FAVOURABLE | STATUS, WEALTH | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 2 / 2 | D-1 (seat label); D-3; D-8 (ABBREV-QU); D-8 (EX-DOMAIN); RU.UNDEFINED_SET (吉星) |
| `liem_trinh:24` | 227 | 廉貞守命亦非 | liem_trinh-24 | FAVOURABLE | STATUS, OFFICE, CHARACTER | READY_PENDING_DECISION | UNRESOLVED {EX-1} | 1 / 3 / 1 | D-3; D-8 (EX-DOMAIN); D-8a |
| `liem_trinh:25` | 228 | 廉貞坐命落閑 | liem_trinh-25 | UNFAVOURABLE | WEALTH, STATUS, WELLBEING | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 3 / 1 | D-3; DSP-59; DSP-64; RU.READING_OPEN (落閑宮) |
| `liem_trinh:26a` | 229 | 廉貞落陷入閑 | liem_trinh-26 (a) | UNFAVOURABLE | HEALTH, FORTUNE | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 3 / 0 | D-1; RU.READING_OPEN (落閑宮) |
| `liem_trinh:26b` | 229 | 更加惡殺命該 | liem_trinh-26 (b) | UNFAVOURABLE | LONGEVITY, DEATH | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 3 / 0 | D-1; D-8 (ATT-CONT); RU.READING_OPEN (落閑宮); RU.UNDEFINED_SET (惡殺) |
| `liem_trinh:27` | 231 | 女人身命值廉 | liem_trinh-27 | FAVOURABLE | STATUS, CHARACTER | NEEDS_PREDICATE | UNRESOLVED | 1 / 3 / 2 | D-8 (ABBREV-QU); D-8 (EX-DOMAIN); H-P2-1 body_palace; RU.READING_OPEN (無殺破); RU.UNDEFINED_SET (諸吉) |
| `liem_trinh:28` | 232 | 廉貞貪破曲相 | liem_trinh-28 | UNFAVOURABLE | MORALITY, MARRIAGE, CHILDREN, STATUS | READY_PENDING_DECISION | CONTESTED {DSP-12, DSP-59, DSP-64} | 1 / 4 / 2 | B3-ADJ-v1-016; D-8 (ABBREV-QU); DSP-12; DSP-59; DSP-64 |
| `that_sat:02` | 349 | 為人目大性急 | that_sat-02 | UNFAVOURABLE | CHARACTER | READY_PENDING_DECISION | CONTESTED | 1 / 2 / 1 | D-8a |
| `that_sat:03a` | 349 | 廟旺有謀略 | that_sat-03 (a) | FAVOURABLE | CHARACTER | READY_PENDING_DECISION | UNRESOLVED | 1 / 2 / 1 | D-1; D-8a |
| `that_sat:03b` | 349 | 遇紫微掌生殺 | that_sat-03 (b) | FAVOURABLE | STATUS, OFFICE, VOCATION | READY_PENDING_DECISION | UNRESOLVED {M3W2B-ATT-CONT} | 1 / 2 / 1 | D-1; D-8 (ATT-CONT); DSP-11; DSP-64 |
| `that_sat:04` | 349 | 加左右昌曲魁 | that_sat-04 | FAVOURABLE | STATUS, OFFICE | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {DSP-59} | 2 / 2 / 1 | DSP-12; DSP-59; DSP-64 |
| `that_sat:05` | 349 | 落空亡無威力 | that_sat-05 | UNFAVOURABLE | STATUS, CHARACTER | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 2 / 0 | RU.MARKER (空亡) |
| `that_sat:06a` | 349 | 遇兇曜於生鄉 | that_sat-06 (a) | NEUTRAL | VOCATION | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 2 / 0 | RU.READING_OPEN (生鄉); RU.UNDEFINED_SET (兇曜) |
| `that_sat:06b` | 349 | 會刑囚傷克 | that_sat-06 (b) | UNFAVOURABLE | KIN, HEALTH | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 2 / 0 | RU.READING_OPEN (刑囚) |
| `that_sat:07a` | 349 | 安命寅亥子午 | that_sat-07 (a) | FAVOURABLE | FORTUNE | READY_PENDING_DECISION | APPLIES | 1 / 3 / 0 | D-8 (SEAT-VARIANT); D-8 (EX-DOMAIN) |
| `that_sat:07b` | 349 | 不喜壬癸午戌 | that_sat-07 (b) | UNFAVOURABLE | FORTUNE | NEEDS_PREDICATE | APPLIES_UNDER_CONVENTION {M3W2B-STEM-BRANCH-LIST} | 1 / 3 / 2 | D-8 (ATT-CONT); D-8 (SEAT-VARIANT); D-8 (STEM-BRANCH-LIST); H-P2-1 birth_year_branch |
| `that_sat:07c` | 349 | 六丙六戊生人 | that_sat-07 (c) | NEUTRAL | FORTUNE | READY_PENDING_DECISION | APPLIES | 1 / 3 / 0 | D-8 (ATT-CONT); D-8 (SEAT-VARIANT) |
| `that_sat:08a` | 349 | 辰宮安命六庚 | that_sat-08 (a) | FAVOURABLE | FORTUNE | READY_PENDING_DECISION | APPLIES | 1 / 3 / 0 | D-8 (EX-DOMAIN) |
| `that_sat:08b` | 349 | 羊陀火鈴沖會 | that_sat-08 (b) | UNFAVOURABLE | HEALTH, STATUS, WEALTH | READY_PENDING_DECISION | UNRESOLVED {DSP-59, DSP-64} | 1 / 2 / 1 | D-1; DSP-59; DSP-64 |
| `that_sat:09a` | 349 | 女人入廟加權 | that_sat-09 (a) | FAVOURABLE | MARRIAGE, CHILDREN | READY_PENDING_DECISION | UNRESOLVED | 1 / 3 / 0 | B3-ADJ-v1-016; D-1; D-3; D-8 (EX-DOMAIN); DSP-65 |
| `that_sat:09b` | 349 | 陷地遇羊火， | that_sat-09 (b) | UNFAVOURABLE | KIN, STATUS, MORALITY | READY_PENDING_DECISION | UNRESOLVED | 1 / 3 / 1 | D-1; DSP-59; DSP-64 |
| `that_sat:10` | 350 | 子午宮旺地， | that_sat-10 | FAVOURABLE | STATUS, WEALTH | READY_PENDING_DECISION | UNRESOLVED {EX-4} | 1 / 3 / 0 | D-1; D-1 (seat label); D-8 (EX-DOMAIN) |
| `that_sat:11` | 351 | 卯酉宮旺地， | that_sat-11 | FAVOURABLE | FORTUNE, STATUS, WEALTH | READY_PENDING_DECISION | UNRESOLVED {EX-4} | 1 / 3 / 0 | D-1; D-1 (seat label); D-8 (EX-DOMAIN) |
| `that_sat:12` | 352 | 辰戌宮入廟， | that_sat-12 | FAVOURABLE | STATUS, WEALTH | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 3 / 1 | D-1; D-1 (seat label); D-8 (EX-DOMAIN); RU.UNDEFINED_SET (吉星) |
| `that_sat:13` | 353 | 丑未宮入廟， | that_sat-13 | FAVOURABLE | STATUS, WEALTH | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 2 / 1 | D-1; D-1 (seat label); D-8 (EX-DOMAIN); RU.UNDEFINED_SET (吉星) |
| `that_sat:14` | 354 | 寅申宮入廟， | that_sat-14 | FAVOURABLE | STATUS, WEALTH | READY_PENDING_DECISION | UNRESOLVED {EX-4} | 1 / 3 / 0 | D-1; D-1 (seat label); D-8 (EX-DOMAIN) |
| `that_sat:15` | 355 | 巳亥宮和平， | that_sat-15 | FAVOURABLE | STATUS, WEALTH | MIGRATION_PENDING | UNRESOLVED {EX-4} | 1 / 3 / 0 | D-1; D-1 (seat label); D-8 (EX-DOMAIN); D-8 (which entry); migrate CSI-v1-tu_vi-menh-24 |
| `that_sat:16a` | 357 | 七殺寅申子午 | that_sat-16 (a) | FAVOURABLE | STATUS | READY_PENDING_DECISION | APPLIES | 1 / 3 / 0 | D-8 (EX-DOMAIN) |
| `that_sat:16b` | 357 | 魁鉞左右文昌 | that_sat-16 (b) | FAVOURABLE | STATUS, WEALTH | ENCODABLE_PENDING_RESEARCH | UNRESOLVED {DSP-59, DSP-64, RU.READING_OPEN} | 1 / 3 / 1 | D-8 (ATT-CONT); D-8 (EX-DOMAIN); DSP-12; DSP-59; DSP-64; RU.READING_OPEN (科祿) |
| `that_sat:17a` | 358 | 殺居陷地不堪 | that_sat-17 (a) | UNFAVOURABLE | FORTUNE, WELLBEING | READY_PENDING_DECISION | UNRESOLVED | 1 / 3 / 0 | D-1 |
| `that_sat:17b` | 358 | 若是殺強無製 | that_sat-17 (b) | UNFAVOURABLE | LONGEVITY, DEATH | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 3 / 0 | D-1; D-8 (ATT-CONT); RU.READING_OPEN (殺強無製伏) |
| `that_sat:18` | 359 | 七殺居命落閑 | that_sat-18 | MIXED | HEALTH, VOCATION | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {DSP-59, M3W2B-IDLE-DEF} | 1 / 3 / 1 | D-8 (IDLE-DEF); DSP-59; DSP-64 |
| `that_sat:19` | 361 | 女命愁逢七殺 | that_sat-19 | MIXED | CHARACTER, CHILDREN, MARRIAGE, WELLBEING | READY_PENDING_DECISION | APPLIES | 1 / 3 / 1 | D-8a |
| `that_sat:20` | 362 | 七殺孤星貪宿 | that_sat-20 | UNFAVOURABLE | STATUS, MORALITY, MARRIAGE | READY_PENDING_DECISION | UNRESOLVED {DSP-11, DSP-59, DSP-64} | 1 / 3 / 0 | DSP-11; DSP-59; DSP-64 |

The blockers column is abbreviated (and the positive-witness column shows the main result: after the review the decisive sets of rows that carry the new M3W2B-EX-DOMAIN / M3W2B-IDLE-DEF / M3W2B-SEAT-VARIANT alternatives can be wider); the full derived lists are in the generated JSON (`units[].blockers`).

## Results

- **62 units:** 35 Liêm Trinh, 27 Thất Sát.
- **encodeStatus:** 4 READY, 37 READY_PENDING_DECISION, 16 ENCODABLE_PENDING_RESEARCH, 3 NEEDS_PREDICATE, 2 MIGRATION_PENDING. By cell: Liêm Trinh 4 / 19 / 9 / 2 / 1; Thất Sát 0 / 18 / 7 / 1 / 1.
- **READY (4):** liem_trinh:05, 08a, 09, 15b. Each has only SOURCE_STATED nodes (host, seat, stem or co-star) and no exclusion catalog. that_sat:07a, 07c and 08a are now READY_PENDING_DECISION (review H-1, M-1).
- **MIGRATION_PENDING (2):** liem_trinh:22 (J2:224 = `CSI-v1-thien_phu-menh-11`, SPECS and Ref001) and that_sat:15 (J2:355 = `CSI-v1-tu_vi-menh-24`). Both `encodeStatusIfNew` READY_PENDING_DECISION; both carry the SPECS exclusion as EX-4/WHICH_ENTRY_* (D-8).
- **Positive-witness result:** 14 APPLIES, 12 APPLIES_UNDER_CONVENTION, 3 CONTESTED, 33 UNRESOLVED.
- **283 ENGINE_CAST witnesses:** 71 POSITIVE, 169 NEGATIVE, 36 UNRESOLVED, 4 CONTESTED, 3 EXCLUDED. Engine re-cast: 0 failures, 0 D-3 per-profile mismatches.
- **94 relations:** 15 LIVE_PEER (12 internal, 3 cross-entry), 30 SHOWN_TOGETHER, 9 NONE, 40 ENCODED_AS_EXCLUSION.

What the results show:
- **Every Thất Sát STATUS table row is UNRESOLVED** (10, 11, 14, 15; 12 and 13 also by 吉星): J2:349 落空亡無威力 (RU.MARKER) is an EX-4 arm under M3W2B-EX-DOMAIN. The arm now carries M3W2B-EX-DOMAIN/PLACEHOLDER_ARM_SHOWN_TOGETHER, so its effect is visible on every witness (e.g. that_sat:15 positive: APPLIES under it; that_sat:10: CONTESTED, through the live peer that_sat:07b). Defining 空亡 (SP-01) or ruling D-8 changes this.
- **Liêm Trinh table rows on male charts are UNRESOLVED:** the J2:228 arm (落閑宮, no 閑 seat for 廉貞) is UNRESOLVED wherever its quorum is not NO_MATCH, which at most seats is always. Female charts APPLY under DSP-58 when the J2:232 arm fails. The recorded M3W2B-IDLE-DEF/LIST_EXHAUSTIVE alternative (廉貞 has no 閑宮, so the arm is false) shows the male rows without that arm.
- **liem_trinh:22 is CONTESTED at Thìn for Giáp/Canh** (Thiên Phủ J2:237 不貴, MX-05); **that_sat:07b** is CONTESTED against that_sat:15 at Hợi.
- **Character clauses are CONTESTED** where opposite-polarity character clauses of the same entry hold (liem_trinh:02 with 24 and 15b; that_sat:02 with 03a). These are unruled live peers (A3, fail-closed).
- **D-1:** the source-bound alternative changes results for the grade-keyed prose (liem_trinh:03a APPLIES at Thân only; that_sat:03a UNRESOLVED at Thìn by the 閑 rule, DOES_NOT_APPLY at Tị/Hợi). It never changes a Thất Sát 陷 clause (no referent) or liem_trinh:26a/26b (落陷 outside the vocabulary).
- **D-3:** profiles disagree on four witnesses (liem_trinh:03b Nhâm; liem_trinh:13, 22, 25 Canh). Everywhere else every profile agrees; the guard keeps every Hóa leaf UNRESOLVED regardless.

**Convention reachability.** `witness-inputs.json → neverDecisiveInPool` lists 98 unit/convention pairs never decisive in the pool; in nearly every case an UNRESOLVED sibling (the EX-4 marker arm, a placeholder, the guard) masks the node.

## Review fixes (independent Opus review, 2026-10-30)

| Finding | Fix |
| --- | --- |
| H-1 that_sat:08a READY although its sentence holds the adverse tail 08b | Sentence catalogs (EX-1, wave 1b CM_SENTENCE_07 practice) for every favourable prose clause whose sentence holds an adverse clause: liem_trinh:10a (10b), that_sat:07a (07b), 08a (08b), 09a (09b). Each records the arm in `exclusionRule` (all four are `notIncluded` by domain or stem, with the reason). The four depend on the arm-selection ruling (D-8): 07a and 08a are READY_PENDING_DECISION. |
| M-1 the 寅亥子午 / 寅申子午 variant | New M3W2B-SEAT-VARIANT (D-8): THAN_FOR_HOI alternative on that_sat:07a, 07b, 07c (in-source support J2:354, J2:355); 07a and 07c are not READY. |
| M-2 ATT-CONT applied inconsistently | The convention now states its discriminator (seat and grade carry into a clause that names none of its own; stems and meeting lists never carry; sentence-head sex and 亦 are SOURCE_STATED). Applied to liem_trinh:20 and that_sat:07b, 07c as well. |
| M-3 (a) pure-placeholder arm; (b) 閑 list consequence for 廉貞 | (a) PLACEHOLDER_ARM_SHOWN_TOGETHER on the J2:349 落空亡 arm of Thất Sát rows 10-15; (b) M3W2B-IDLE-DEF/LIST_EXHAUSTIVE on every 廉貞 落閑宮 node (units 25, 26a, 26b and the arms of rows 16-23 and verse 24). |
| L-1 EX-DOMAIN "without change" | The convention lists its three differences from M3W1B-EX-DOMAIN. |
| L-2 sbLeaf reason for Thất Sát 陷 | OVERLAY_PENDING_QBR01A (Thất Sát's table carries 閑 seats; R13); the reasons are now emitted as `sourceBoundReasons` on the D-1 alternative. |
| L-3 host-carried Kỵ for Bính | liem_trinh:11a records RU.READING_OPEN/HOST_KY_NOT_COUNTED (only 昌 / 曲 remain). |

## Clauses not authored as Mệnh units, and why

| Plan row / span | Reason |
| --- | --- |
| M3B1-liem_trinh-01 (J2:219 廉貞屬火) | STAR_IDENTITY (element, dipper, 化次桃花殺, 囚星, 為官祿主) |
| M3B1-that_sat-01 (J2:349 七殺火金) | STAR_IDENTITY (element, dipper, 將星, 遇帝為權 / 其余諸宮皆殺 as the star's nature) |
| J2:233-235, J2:363-365 | 入限 verses: TEMPORAL (plan `excludedTimeLimit`) |
| J2:546 如廉貞在亥化忌… 水命人 | Another entry (化忌); 水命人 has no operand. Recorded as a cross-entry qualifier of liem_trinh:11a (SOURCE_EVIDENCE §5) |
| Other-palace mentions (J2:553-838) | Other function-palace cells (SOURCE_EVIDENCE §6) |

## Findings the plan missed

1. **J2:56-60 defines 閑宮** for Thất Sát (辰亥) and lists none for 廉貞 (plan: no definition).
2. **J2:224 and J2:355 are already encoded** (`CSI-v1-thien_phu-menh-11`, `CSI-v1-tu_vi-menh-24`): MIGRATION_PENDING.
3. **A within-entry conflict at Hợi:** J2:349 不喜壬…生人 against J2:355 壬…財官格; and 中平 against 財官格 for Bính/Mậu.
4. **A within-entry tension (female):** J2:219 雖惡殺沖破不為下局 against J2:232 極賤庸.
5. **A source variant:** J2:349 寅亥子午 against J2:357 寅申子午.
6. **Grade words:** 落陷 (J2:229) is not the table's 陷地; Thất Sát has no 陷 seat (no referent).
7. **Cross-entry live peers:** Thiên Phủ J2:237 (MX-05) on liem_trinh:22; Vũ Khúc J2:183 on that_sat:11; Tử Vi J2:139 on that_sat:15.
8. **Unreachable members:** 巨宿 in J2:359; 貪宿 in J2:362 can never be in the host palace; 忌 for Giáp births in J2:219.
9. **Host-carried Hóa:** for Bính births Liêm Trinh is itself the Kỵ (every profile): J2:219 有禍 reads differently depending on whether that counts as 與忌星同在 (open).
10. **Plan tag corrections:** SCOPE-1 dropped on operand-conditioned rows; that_sat-19 is not an undefined set.

## Limitations

- **Single witness family.** J2 (iztro) is the only retained source; not print-authenticated; no human or expert review.
- **Every convention here is an AI ruling** (D-8) or an existing unruled convention; the domain tags that drive M3W2B-EX-DOMAIN and Rule E are B3 classifications.
- **Seat-label precedent** still decides every table row; the source-bound grade-as-condition form is generated, other profiles (T1) are not computable.
- **Expected results are engine-reproduced, not independent goldens** (F-01). Five were hand-checked.
- **Rights.** The JSON and units.src.mjs quote the classical J2 clauses, as star-specs.json does; the Markdown files use anchors of at most six characters. No modern commentary is quoted. Glosses are B3 literal glosses, not reviewed editorial text. This is not a rights clearance.
- **Policy.** OD-INTERP-01/02: adverse kin, morality, health, fertility and death clauses are kept whole; Rule G: traditional images, never predictions.
