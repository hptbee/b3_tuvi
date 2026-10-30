# M3 Mệnh wave 2c: Thái Dương, Thái Âm and Tham Lang units

**Date:** 2026-10-30.
**Plan:** follows the merged plan [v3-m3-menh-batch-1](../v3-m3-menh-batch-1/README.md), wave 2. This packet authors `menh:thai_duong`, `menh:thai_am` and `menh:tham_lang`. The plan had no first clause for thai_duong; it needs `day_night_birth`.
**Roadmap:** serves [MASTER_ROADMAP M3](../../../planning/MASTER_ROADMAP.md) task 2.

**Author:** Claude (claude-opus-5-5), AI domain research lead (Agent C). This is not a human, expert or owner decision, and it is not a release.
- `method: NONE`, `releaseAuthority: NONE`, `scope: RESEARCH_ONLY`.
- Every unit is `publication: WITHHELD`, `sourceFidelity: NOT_REVIEWED` and `traditionalValidation: NONE`.
- Source authentication and rights stay UNRESOLVED.

## Files

| File | Kind | State |
| --- | --- | --- |
| [units.src.mjs](units.src.mjs) | authored | 98 units, 3 identity clauses, 3 temporal spans not authored, the EX catalogs, 116 Rule E relations, 3 packet disputes, the day/night alternative set, and the QA variant |
| [conventions.local.json](conventions.local.json) | authored | DSP-40 (the SPECS chosen form, registered unchanged), M3W2C-SEAT-SPLIT and M3W2C-SEAT-PAIR. All are D-8. It reuses ATT-CONT, W1A-YEAR-PILLAR (wave 1a) and M3W1B-EX-DOMAIN, -ATT-SCOPE, -ROW-SEAT (wave 1b). |
| [witness-inputs.json](witness-inputs.json) | fixtures | 547 ENGINE_CAST witnesses: each with requirements, the cast input, observed facts, the expected result and its decisive set, every alternative result, the per-profile D-3 results and the per-set day/night results |
| [SOURCE_EVIDENCE.md](SOURCE_EVIDENCE.md) | evidence | Pin, line hashes, the full clause inventory (identity, other-palace, temporal), day/night, D-1, D-3, geometry, disputes and existing encodings |
| [ENGINEERING_HANDOFF.md](ENGINEERING_HANDOFF.md) | handoff | For Codex P/B: encode status, predicate requirements, D-1/D-3 notes and new fields |
| [SONNET_BUILD_SPEC.md](SONNET_BUILD_SPEC.md) | spec | The mechanical build: the builder, the generated `wave2c-units.json`, the evaluator, the witness verifier, the validator and the tamper tests |
| [build-units.mjs](build-units.mjs), [wave2c-units.json](wave2c-units.json) | build / derived | Built by Sonnet per the spec; `--check` verifies the committed file |
| [tools/eval-lib.mjs](tools/eval-lib.mjs), [tools/verify-witnesses.mjs](tools/verify-witnesses.mjs), [witness-verification.json](witness-verification.json) | evidence | Re-casts every witness on the production engine: 547 of 547 match, 0 failures. Also checks that every LIVE_PEER is reachable under at least one D-3 profile with the guard lifted. |
| [validate-wave2c.mjs](validate-wave2c.mjs), [validate-wave2c.test.mjs](validate-wave2c.test.mjs) | research CI | Static validator and node:test, including the tamper tests and the LIVE_PEER-reachability test |

Revised 2026-10-30 after an independent Opus review: 0 CRITICAL, 0 HIGH, 5 MEDIUM and 4 LOW findings, all fixed.
- M1: the J2:173 / J2:254 pair is unreachable under every D-3 profile, so it is no longer a live peer.
- M2: thai_duong:04c and 04d are inside M3W2C-DN-GRADE; 04c is no longer READY.
- M3: the polarity of 得地 and 利益 is an explicit, unglossed premise; thai_duong:13 now takes M3W2C-SEAT-PAIR.
- M4: the SPECS citation of J2:257 is stated as support for the BOTH_SEATS reading only.
- M5: the full DN-GRADE conflict set is listed.
- L1–L4: 化X readings and their RU.READING_OPEN alternatives, blockers, the spec text, and the 反背 note.

## Method (deltas from wave 1b)

1. **Clause set.** Every one of the 57 plan rows is covered:
   - 3 rows are STAR_IDENTITY;
   - every other row is split into units on literal substrings, with each clause and line hash re-verified.

   The plan's segmentation drops two verdict spans, and both are now authored:
   - J2:258 `吉星眾大貴`, as `planRowGap: OUTSIDE`;
   - J2:274 `財官格`, as `planRowGap: EXTENDS`.

   The 入限 lines (179–181, 267–270, 286–290) are TEMPORAL and are not authored.
2. **Day/night (thai_duong).**
   - **SOURCE_FACT.** J2:164 夜生陷日生廟旺 grades the Sun by birth time, and no J2 line gives a boundary.
   - **Encoding.** `day_night_birth` is a NEEDS_PREDICATE placeholder, and `chosen` is null.
   - **Recorded alternatives, none chosen.**
     - DN-A: 卯–申 is day.
     - DN-B: 寅–未.
     - DN-C: 辰–酉.
     - DN-D: clock 06–18.
     - DN-E: sunrise to sunset; not computable.
   - **Witnesses.** Each records the result under every set:
     - positives use only hours that every set agrees on (巳午未 / 亥子丑);
     - a boundary witness shows the sets disagreeing.
   - **Conflict.** The birth-time grade conflicts with the seat table (M3W2C-DN-GRADE, OWNER_DECISION_REQUIRED).
3. **Brightness (D-1).**
   - Leaves carry the clause's own words (`_sw`). The wave 1 `SEAT_LABEL_OWN_TABLE` is replaced, as OD-D1-D6 R17 requires, by the projection `SCH.BRIGHTNESS/SOURCE_BOUND_W2` over w2-iztro-juan2 v1, following R12–R16:
     - the 閑 set rule;
     - no referent gives UNRESOLVED;
     - 利/利益 stay pending;
     - 陷, 不得地 and 利益 are distinct.
   - The projection is a school alternative, never decisive and not adopted.
   - Non-grade words (失陷, 反背, 正照/反照, 平常) are RU placeholders, never brightness leaves.
   - B10D18 (the QA layer grades 未 as 陷) is a recorded variant.
4. **Tứ Hóa (D-3).**
   - The primary result guards every Hóa operand, including `tu_hoa` carrier leaves (TU_HOA_BINDING_UNRESOLVED).
   - Each witness adds:
     - the result under each of the five complete profiles, with the whole tree under one profile and never mixing slots;
     - the L-10 cross-profile result.
   - Concessive 雖/也 Hóa (J2:164, J2:174) is not a condition; its conditional reading is a recorded alternative.
5. **Conventions.**
   - Wave 1a and 1b conventions are reused unchanged.
   - M3W1B-EX-DOMAIN picks the EX-4/EX-1 arms, with one refinement: an arm subsumed by an included arm (absorption) is listed under `notIncluded`.
   - Two-seat rows that DSP-40 does not rule get the unruled M3W2C-SEAT-SPLIT (adverse verdict) or M3W2C-SEAT-PAIR (no 陷 seat: 廟/和平, 旺/得地).
   - Every DSP-40 pick rests on an explicit premise: the polarity of 得地 and 利益 is unglossed (OD-D1-D6 R3).
   - 化X readings follow one rule: right after the host it means the host carrier; in an added list it means the marker in the host palace. The other reading is always an RU.READING_OPEN alternative.
   - No unruled convention is READY.
6. **Existing encodings.** Only J2:274 is a primary locator: CSI-v1-tu_vi-menh-21 and -22. tham_lang:08b and :08a are therefore MIGRATION_PENDING (`encodeStatusIfNew: READY_PENDING_DECISION`), with the SPECS exclusion kept as `EX-4/WHICH_ENTRY_TU_VI`. This agrees with the wave 2 existing-content reconciliation (J2:274 ×2 reserved for menh:tham_lang).
7. **Witnesses.**
   - **Pool.** A seeded pool of 60,000 birth inputs, with calendar certainty COMPUTED only; 16,635 charts were kept.
   - **Requirements come first.** For each unit, a POSITIVE has every stated computable operand holding. Positives are chosen where the stated Hóa and grade operands also hold under the D-3 profiles and the D-1 projection.
   - **Negatives.** Each unit has ≥ 2 NEGATIVE witnesses: one stated operand varied, plus the host absent (or opposite).
   - **Other roles.** Convention-sensitive, D-1, D-3, day/night, EXCLUDED and CONTESTED witnesses are included where the pool holds one.
   - **Restrictions.** There is no synthetic relocation. Placements are production-engine output (F-01). Hand-checked against the source rule: 02b (Mão is night only under DN-C), 03b Canh (Ming W1 gives Khoa to Thiên Đồng: DOES_NOT_APPLY against UNRESOLVED), 04c/12, 05a/08.

## Per-unit table

P / N / other counts POSITIVE, NEGATIVE and other witnesses. A result in braces lists its decisive conventions.

| Unit | J2 | Anchor | Valence | encodeStatus | Positive witness result | P / N / other |
| --- | ---: | --- | --- | --- | --- | --- |
| `thai_duong:02a` | 164 | 太陽入廟形貌 | FAVOURABLE | READY_PENDING_DECISION | UNRESOLVED {SCOPE-1} | 1 / 2 / 2 |
| `thai_duong:02b` | 164 | 夜生陷 | NEUTRAL | NEEDS_PREDICATE | UNRESOLVED | 1 / 2 / 2 |
| `thai_duong:02c` | 164 | 日生廟旺 | NEUTRAL | NEEDS_PREDICATE | UNRESOLVED | 1 / 2 / 2 |
| `thai_duong:02d` | 164 | 心慈面紫色， | FAVOURABLE | NEEDS_PREDICATE | UNRESOLVED {ATT-CONT} | 1 / 2 / 4 |
| `thai_duong:03` | 164 | 若會左右昌曲 | FAVOURABLE | ENCODABLE_PENDING_RESEARCH | UNRESOLVED {DSP-59} | 1 / 2 / 5 |
| `thai_duong:04a` | 164 | 身逢吉聚貴人 | FAVOURABLE | NEEDS_PREDICATE | UNRESOLVED | 1 / 2 / 0 |
| `thai_duong:04b` | 164 | 否則公卿走卒 | UNFAVOURABLE | NEEDS_PREDICATE | UNRESOLVED | 1 / 2 / 0 |
| `thai_duong:04c` | 164 | 六庚生人命坐 | FAVOURABLE | READY_PENDING_DECISION | CONTESTED | 1 / 2 / 0 |
| `thai_duong:04d` | 164 | 六壬次之 | FAVOURABLE | READY_PENDING_DECISION | APPLIES | 1 / 3 / 0 |
| `thai_duong:05a` | 164 | 命在亥，申生 | UNFAVOURABLE | NEEDS_PREDICATE | UNRESOLVED | 1 / 2 / 0 |
| `thai_duong:05b` | 164 | 否則夭壽貧窮 | UNFAVOURABLE | NEEDS_PREDICATE | UNRESOLVED | 1 / 2 / 0 |
| `thai_duong:06a` | 164 | 廟旺終身富貴 | FAVOURABLE | READY_PENDING_DECISION | UNRESOLVED | 1 / 2 / 2 |
| `thai_duong:06b` | 164 | 陷地雖化權祿 | UNFAVOURABLE | READY_PENDING_DECISION | UNRESOLVED | 1 / 2 / 2 |
| `thai_duong:06c` | 164 | 出外離祖可吉 | FAVOURABLE | READY_PENDING_DECISION | UNRESOLVED {ATT-CONT} | 1 / 2 / 2 |
| `thai_duong:07a` | 164 | 與羊陀沖破又 | UNFAVOURABLE | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 2 / 1 |
| `thai_duong:07b` | 164 | 若經商巧藝， | MIXED | ENCODABLE_PENDING_RESEARCH | UNRESOLVED {ATT-CONT} | 1 / 2 / 2 |
| `thai_duong:07c` | 164 | 加兇殺帶疾 | UNFAVOURABLE | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 3 / 1 |
| `thai_duong:07d` | 164 | 化忌目疾 | UNFAVOURABLE | READY_PENDING_DECISION | UNRESOLVED | 1 / 3 / 2 |
| `thai_duong:08a` | 164 | 女命入廟旺夫 | FAVOURABLE | READY_PENDING_DECISION | UNRESOLVED {SCOPE-1} | 1 / 2 / 2 |
| `thai_duong:08b` | 164 | 若陷地又見羊 | UNFAVOURABLE | READY_PENDING_DECISION | UNRESOLVED | 1 / 2 / 2 |
| `thai_duong:08c` | 164 | 亦為貞潔之婦 | FAVOURABLE | READY_PENDING_DECISION | UNRESOLVED {ATT-CONT} | 1 / 2 / 3 |
| `thai_duong:08d` | 164 | 僧道亦清潔 | FAVOURABLE | READY_PENDING_DECISION | UNRESOLVED {ATT-CONT} | 1 / 2 / 3 |
| `thai_duong:09` | 165 | 子宮陷午宮旺 | FAVOURABLE | READY_PENDING_DECISION | UNRESOLVED {EX-4} | 1 / 3 / 1 |
| `thai_duong:10` | 165 | 壬丙戊生人悔 | UNFAVOURABLE | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {M3W2C-SEAT-SPLIT} | 3 / 2 / 0 |
| `thai_duong:11` | 166 | 卯宮廟酉宮和 | FAVOURABLE | READY_PENDING_DECISION | UNRESOLVED {EX-4} | 1 / 2 / 2 |
| `thai_duong:12` | 166 | 甲庚生人困 | UNFAVOURABLE | READY_PENDING_DECISION | APPLIES | 2 / 2 / 1 |
| `thai_duong:13` | 167 | 寅宮旺申宮得 | FAVOURABLE | READY_PENDING_DECISION | UNRESOLVED {EX-4, M3W2C-SEAT-PAIR} | 1 / 2 / 2 |
| `thai_duong:14` | 168 | 巳宮旺財官格 | FAVOURABLE | READY_PENDING_DECISION | UNRESOLVED {EX-4} | 1 / 2 / 1 |
| `thai_duong:15` | 168 | 亥宮陷逢殺孤 | UNFAVOURABLE | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 2 / 0 |
| `thai_duong:16` | 169 | 辰宮旺財官格 | FAVOURABLE | READY_PENDING_DECISION | UNRESOLVED {EX-4} | 1 / 2 / 1 |
| `thai_duong:17` | 169 | 戌宮陷反背孤 | UNFAVOURABLE | READY_PENDING_DECISION | APPLIES | 1 / 2 / 0 |
| `thai_duong:18` | 170 | 丑宮陷未宮得 | FAVOURABLE | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 3 / 0 |
| `thai_duong:19a` | 172 | 命裏逢陽福壽 | FAVOURABLE | READY_PENDING_DECISION | UNRESOLVED {SCOPE-1} | 1 / 2 / 3 |
| `thai_duong:19b` | 172 | 更兼權祿兩相 | FAVOURABLE | READY_PENDING_DECISION | UNRESOLVED {DSP-11, DSP-59, DSP-64, DSP-65} | 1 / 2 / 8 |
| `thai_duong:20a` | 173 | 日月丑未命中 | UNFAVOURABLE | READY_PENDING_DECISION | UNRESOLVED | 1 / 2 / 1 |
| `thai_duong:20b` | 173 | 更有吉星終不 | UNFAVOURABLE | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 3 / 1 |
| `thai_duong:20c` | 173 | 若逢殺湊一生 | UNFAVOURABLE | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 3 / 0 |
| `thai_duong:21a` | 174 | 失陷太陽居反 | UNFAVOURABLE | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 2 / 1 |
| `thai_duong:21b` | 174 | 命強化祿也無 | UNFAVOURABLE | ENCODABLE_PENDING_RESEARCH | UNRESOLVED {ATT-CONT} | 1 / 2 / 2 |
| `thai_duong:22a` | 176 | 太陽正照婦人 | FAVOURABLE | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 2 / 0 |
| `thai_duong:22b` | 176 | 更得吉星同主 | FAVOURABLE | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 2 / 0 |
| `thai_duong:23a` | 177 | 太陽安命有奇 | FAVOURABLE | READY_PENDING_DECISION | UNRESOLVED {EX-1} | 1 / 2 / 2 |
| `thai_duong:23b` | 177 | 陷地須防惡殺 | MIXED | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 2 / 1 |
| `thai_duong:24` | 178 | 太陽反照主心 | UNFAVOURABLE | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 2 / 0 |
| `thai_am:02` | 254 | 太陰居命面方 | MIXED | READY_PENDING_DECISION | APPLIES | 1 / 2 / 2 |
| `thai_am:03a` | 254 | 身若逢之則隨 | UNFAVOURABLE | NEEDS_PREDICATE | UNRESOLVED | 1 / 2 / 0 |
| `thai_am:03b` | 254 | 陷地化吉科權 | UNFAVOURABLE | READY_PENDING_DECISION | UNRESOLVED | 1 / 2 / 4 |
| `thai_am:03c` | 254 | 出外離祖則吉 | FAVOURABLE | READY_PENDING_DECISION | UNRESOLVED {ATT-CONT} | 1 / 2 / 5 |
| `thai_am:04` | 254 | 更遇羊陀火鈴 | UNFAVOURABLE | READY_PENDING_DECISION | UNRESOLVED {ATT-CONT} | 1 / 2 / 8 |
| `thai_am:05a` | 254 | 最喜六壬戊生 | FAVOURABLE | READY | APPLIES | 1 / 2 / 1 |
| `thai_am:05b` | 254 | 乙庚戊生人居 | FAVOURABLE | READY | APPLIES | 1 / 2 / 0 |
| `thai_am:05c` | 254 | 六丁生人次之 | FAVOURABLE | READY_PENDING_DECISION | APPLIES | 1 / 3 / 0 |
| `thai_am:05d` | 254 | 六乙生人合格 | FAVOURABLE | READY_PENDING_DECISION | APPLIES | 1 / 3 / 0 |
| `thai_am:05e` | 254 | 六丁六戊生人 | FAVOURABLE | READY_PENDING_DECISION | UNRESOLVED | 1 / 2 / 1 |
| `thai_am:06a` | 254 | 女命會太陽入 | FAVOURABLE | ENCODABLE_PENDING_RESEARCH | UNRESOLVED {DSP-11, DSP-64} | 1 / 2 / 3 |
| `thai_am:06b` | 254 | 若陷地傷夫克 | UNFAVOURABLE | READY_PENDING_DECISION | UNRESOLVED | 1 / 2 / 2 |
| `thai_am:07` | 255 | 子丑寅宮入廟 | FAVOURABLE | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {DSP-58} | 4 / 2 / 14 |
| `thai_am:08` | 256 | 卯辰巳宮陷地 | UNFAVOURABLE | READY_PENDING_DECISION | APPLIES | 1 / 2 / 1 |
| `thai_am:09` | 257 | 午宮陷未申宮 | FAVOURABLE | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {DSP-58} | 4 / 3 / 9 |
| `thai_am:10a` | 258 | 酉戌亥宮入廟 | FAVOURABLE | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {DSP-58} | 4 / 2 / 7 |
| `thai_am:10b` | 258 | 吉星眾大貴 | FAVOURABLE | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 3 / 1 |
| `thai_am:11a` | 260 | 太陰原是水之 | FAVOURABLE | NEEDS_PREDICATE | UNRESOLVED | 1 / 2 / 0 |
| `thai_am:11b` | 260 | 酉戌亥垣為得 | FAVOURABLE | READY_PENDING_DECISION | APPLIES | 1 / 2 / 0 |
| `thai_am:12` | 261 | 太陰入廟化權 | FAVOURABLE | READY_PENDING_DECISION | UNRESOLVED | 1 / 2 / 7 |
| `thai_am:13a` | 262 | 寅上機昌曲月 | UNFAVOURABLE | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {DSP-59, DSP-64} | 2 / 3 / 5 |
| `thai_am:13b` | 262 | 加殺沖殺到老 | UNFAVOURABLE | ENCODABLE_PENDING_RESEARCH | UNRESOLVED {DSP-59, DSP-64} | 1 / 3 / 4 |
| `thai_am:14a` | 263 | 太陰陷地惡星 | UNFAVOURABLE | ENCODABLE_PENDING_RESEARCH | UNRESOLVED {DSP-11, DSP-59, DSP-64} | 1 / 2 / 7 |
| `thai_am:14b` | 263 | 此命只宜僧與 | FAVOURABLE | ENCODABLE_PENDING_RESEARCH | UNRESOLVED {ATT-CONT, DSP-11, DSP-59, DSP-64} | 1 / 3 / 7 |
| `thai_am:15a` | 265 | 月會同陽在命 | FAVOURABLE | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 2 / 0 |
| `thai_am:15b` | 265 | 不見兇殺來沖 | FAVOURABLE | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 2 / 0 |
| `thai_am:16` | 266 | 太陰陷在命和 | UNFAVOURABLE | NEEDS_PREDICATE | UNRESOLVED | 1 / 2 / 2 |
| `tham_lang:02a` | 272 | 貪狼入廟長聳 | NEUTRAL | READY_PENDING_DECISION | UNRESOLVED {SCOPE-1} | 1 / 2 / 2 |
| `tham_lang:02b` | 272 | 陷宮形小聲高 | NEUTRAL | READY_PENDING_DECISION | UNRESOLVED {SCOPE-1} | 1 / 2 / 2 |
| `tham_lang:02c` | 272 | 性格不常，心 | UNFAVOURABLE | READY_PENDING_DECISION | UNRESOLVED {SCOPE-1} | 1 / 2 / 3 |
| `tham_lang:03` | 272 | 陷地加羊陀化 | UNFAVOURABLE | READY_PENDING_DECISION | UNRESOLVED | 1 / 2 / 2 |
| `tham_lang:04a` | 272 | 入廟多居武藝 | NEUTRAL | READY_PENDING_DECISION | UNRESOLVED {SCOPE-1} | 1 / 2 / 2 |
| `tham_lang:04b` | 272 | 遇火鈴喜戊己 | FAVOURABLE | READY_PENDING_DECISION | UNRESOLVED {DSP-11, DSP-64} | 1 / 2 / 6 |
| `tham_lang:04c` | 272 | 不喜六癸生人 | UNFAVOURABLE | READY_PENDING_DECISION | UNRESOLVED {DSP-11, DSP-64} | 1 / 3 / 5 |
| `tham_lang:05a` | 272 | 女命平常 | NEUTRAL | READY_PENDING_DECISION | APPLIES | 1 / 2 / 2 |
| `tham_lang:05b` | 272 | 若居陷地傷夫 | UNFAVOURABLE | READY_PENDING_DECISION | UNRESOLVED | 1 / 2 / 1 |
| `tham_lang:05c` | 272 | 僧道亦不清潔 | UNFAVOURABLE | READY_PENDING_DECISION | UNRESOLVED {ATT-CONT} | 1 / 2 / 2 |
| `tham_lang:06` | 273 | 子午宮旺地， | FAVOURABLE | READY_PENDING_DECISION | APPLIES | 1 / 2 / 0 |
| `tham_lang:07` | 273 | 丙戊庚生寅申 | UNFAVOURABLE | NEEDS_PREDICATE | UNRESOLVED {W1A-YEAR-PILLAR} | 1 / 2 / 1 |
| `tham_lang:08a` | 274 | 見火星貴 | FAVOURABLE | MIGRATION_PENDING | APPLIES_UNDER_CONVENTION {DSP-58, EX-4} | 4 / 3 / 1 |
| `tham_lang:08b` | 274 | 乙辛己生人宜 | FAVOURABLE | MIGRATION_PENDING | UNRESOLVED {EX-4} | 1 / 2 / 4 |
| `tham_lang:09` | 275 | 寅申宮和平， | FAVOURABLE | READY_PENDING_DECISION | UNRESOLVED {EX-4} | 1 / 2 / 3 |
| `tham_lang:10` | 276 | 巳亥宮陷地， | MIXED | READY_PENDING_DECISION | APPLIES | 1 / 2 / 0 |
| `tham_lang:11` | 277 | 辰戌宮入廟， | FAVOURABLE | READY_PENDING_DECISION | UNRESOLVED {EX-4} | 1 / 2 / 3 |
| `tham_lang:12` | 278 | 丑未宮入廟， | FAVOURABLE | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {DSP-58} | 3 / 3 / 1 |
| `tham_lang:13a` | 280 | 四墓宮中福氣 | FAVOURABLE | ENCODABLE_PENDING_RESEARCH | UNRESOLVED {RU.READING_OPEN} | 1 / 2 / 1 |
| `tham_lang:13b` | 280 | 火星拱會誠為 | FAVOURABLE | ENCODABLE_PENDING_RESEARCH | UNRESOLVED {ATT-CONT, RU.READING_OPEN} | 1 / 2 / 5 |
| `tham_lang:14a` | 281 | 貪狼守命擎羊 | UNFAVOURABLE | ENCODABLE_PENDING_RESEARCH | UNRESOLVED {DSP-11, DSP-64} | 1 / 2 / 3 |
| `tham_lang:14b` | 281 | 武破廉貞同殺 | UNFAVOURABLE | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 2 / 0 |
| `tham_lang:15a` | 282 | 四墓貪狼廟旺 | FAVOURABLE | ENCODABLE_PENDING_RESEARCH | UNRESOLVED {RU.READING_OPEN} | 1 / 3 / 2 |
| `tham_lang:15b` | 282 | 若然再化科權 | FAVOURABLE | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 4 / 3 |
| `tham_lang:16a` | 284 | 四墓宮中多吉 | FAVOURABLE | ENCODABLE_PENDING_RESEARCH | UNRESOLVED {RU.READING_OPEN} | 1 / 2 / 1 |
| `tham_lang:16b` | 284 | 更逢左右方為 | FAVOURABLE | ENCODABLE_PENDING_RESEARCH | UNRESOLVED {DSP-11, DSP-64, RU.READING_OPEN} | 1 / 2 / 5 |
| `tham_lang:17` | 285 | 貪狼陷地女非 | UNFAVOURABLE | READY_PENDING_DECISION | UNRESOLVED | 1 / 2 / 1 |

## Results

**Units.**
- 98 in total: thai_duong 44, thai_am 27, tham_lang 27.
- encodeStatus: 2 READY, 54 READY_PENDING_DECISION, 29 ENCODABLE_PENDING_RESEARCH, 11 NEEDS_PREDICATE, 2 MIGRATION_PENDING.
- Positive-witness result: 13 APPLIES, 7 APPLIES_UNDER_CONVENTION, 1 CONTESTED, 77 UNRESOLVED.

**Witnesses.** 547 in total: 116 POSITIVE, 216 NEGATIVE, 203 UNRESOLVED, 7 EXCLUDED and 5 CONTESTED.

**Relations.** 116, of which 5 are LIVE_PEER and 1 is UNREACHABLE.

What the results show:
- **Favourable Thái Dương table rows are UNRESOLVED on every chart, with EX-4 decisive.** Their own-entry arms include J2:164 陷地… (brightness, D-1) and the body-palace 否則 (no predicate).
  - Under EX-4 NOT_EXCLUSION they APPLY.
  - The D-1 projection alone does not lift them.
- **Thái Âm table rows 07/09/10a** depend on the chart:
  - On a male chart without the J2:254 / 262 / 263 triggers they are APPLIES_UNDER_CONVENTION. DSP-58 is decisive, because the female J2:254 陷地 arm is gated off.
  - On a female chart they are UNRESOLVED (that arm's brightness leaf is open).
  - On a male chart where the 機昌曲 or 陀火 triggers meet, they are UNRESOLVED or EXCLUDED.
- **Day/night units** (02b–02d) are UNRESOLVED on every chart. The witnesses show each result under every set: unanimous at 午/子 hours, split at boundary hours.
- **D-3 profile dependence** appears in the pool only for the Thái Âm 化吉科權祿 units on Canh charts (Ming W1).
  - Hóa Kỵ markers are Canh-sensitive in principle, but the cell geometry hides it: Thiên Đồng and Thiên Tướng are never in a Thái Dương or Tham Lang Mệnh. This is recorded in `neverDecisiveInPool`.
- **Live peers** (CONTESTED where both sides match). All 5 are reachable under at least one D-3 profile on a witness chart:
  - J2:164 庚卯 第一廟所 against J2:166 甲庚困;
  - J2:254 壬戊 合局 against J2:256 孤寡不耐久 at 卯;
  - J2:254 丁戊 化科權祿吉 against J2:256 and J2:254 陷地化吉…兇;
  - J2:262 against Thiên Cơ J2:150.
- **Not a live peer:** J2:173 日月丑未 三方無化 against J2:254 合局 (未) is UNREACHABLE. With Sun and Moon at Mùi, a Nhâm or Mậu chart always has a Hóa in the Mệnh tam hợp under every profile. The earlier CONTESTED came only from the D-3 guard.

## Unreachable conditions (A3, verified on 16,635 cast charts)

- The 破 leg of tham_lang:14b: Phá Quân is always 8 palaces from Tham Lang.
- The Khoa leg of tham_lang:15b: no profile gives Tham Lang Hóa Khoa.
- SCOPE-1/REPLACE on thai_duong:11/12 and thai_am:07/09: the co-host is always present there.
- 寅申人 read as the Mệnh seat in tham_lang:07.

Thái Âm sits in Thái Dương's zone only when the Sun is at Sửu, Mùi, Thìn, Tuất, Mão, Dậu, Tị or Hợi.

## Findings the plan missed

1. **Two plan-row gaps**: J2:258 吉星眾大貴 and J2:274 財官格.
2. **M3W2C-DN-GRADE**: the birth-time grade against the seat grade.
3. **A within-entry seat-label variant**: J2:258 入廟 against J2:260 得地 (M3W2C-TA-SEAT-LABEL).
4. **Text anomaly** J2:257 甲入生人 (M3W2C-TA-STEM-TEXT). It is read as written.
5. **Three internal contradictions**, recorded as live peers: 第一廟所 / 困 (Canh at Mão); 合局 / 孤寡不耐久 (Nhâm and Mậu at Mão); 化科權祿吉 / 孤寡不耐久 and 反以兇論. The J2:173 / J2:254 pair is not one of them: it is unreachable.
6. **Unlisted instances of the DSP-22 pattern**: J2:166 against J2:335, and J2:167 against J2:296.
7. **Ledger blind spot**: the cell ledger shows 0 candidates for menh:tham_lang, but J2:274 is already encoded twice under starId tu_vi.

## Limitations

- **One witness family.** J2 is the only retained source, and it is not print-authenticated. The QA layer belongs to the same family. There is no human or expert review.
- **AI rulings.** M3W1B-EX-DOMAIN, M3W2C-SEAT-SPLIT/PAIR and the Rule E domain rule are AI rulings (D-8). Domain tags are B3 classifications.
- **Expected results are engine-reproduced, not independent goldens** (F-01).
- **Rights.** The JSON quotes J2 clauses literally, as star-specs.json does. Markdown anchors are at most six characters. No Vietnamese book is quoted. This is not a rights clearance.
- **Policy.** OD-INTERP-01/02 apply: adverse kin, longevity, health and morality clauses are kept whole. Under Rule G they are traditional images, never predictions.
