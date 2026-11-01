# M3 Mệnh wave 2e: Thiên Đồng units

**Date:** 2026-11-01. **Base:** `main` `77d17770`.
**Why:** Thiên Đồng was the only one of the 14 major stars with no V3 Mệnh unit ([MENH_14_STAR_COVERAGE_2026-11](../../../planning/MENH_14_STAR_COVERAGE_2026-11.md) §2: 0 / 0 authored / compiled, 33 legacy candidates). The batch-1 plan put `menh:thien_dong` in the MIGRATE_EXISTING lane. This packet re-encodes the J2 entry in the wave format so the cell has units with engine-cast witnesses and the current conventions.

**Author:** Claude (claude-opus-5-5), AI domain research lead (Lead C2). Mechanical steps reuse the wave 2c tool chain. This is not a human, expert or owner decision, and it is not a release.
- `method: NONE`, `releaseAuthority: NONE`, `scope: RESEARCH_ONLY`.
- Every unit is `publication: WITHHELD`, `sourceFidelity: NOT_REVIEWED` and `traditionalValidation: NONE`.
- Source authentication and rights stay UNRESOLVED.
- No adoption record. D-1, D-3, D-8 and D-8a are not adopted, and every unit that depends on one says so in its blockers.

## Files

| File | Kind | State |
| --- | --- | --- |
| [units.src.mjs](units.src.mjs) | authored | 25 units, 1 identity clause, 2 spans not authored, the EX catalog, 22 Rule E relations and 1 packet dispute |
| [conventions.local.json](conventions.local.json) | authored | M3W2E-210-SEX (D-8). The packet reuses ATT-CONT (wave 1a), M3W2A-EX-DOMAIN (wave 2a), M3W2B-IDLE-DEF (wave 2b), DSP-40 and M3W2C-SEAT-PAIR (wave 2c), and the P1 conventions, unchanged. |
| [build-units.mjs](build-units.mjs), [wave2e-units.json](wave2e-units.json) | build / derived | Copied from the wave 2c builder. `--check` verifies the committed file. |
| [witness-inputs.json](witness-inputs.json) | fixtures | 139 ENGINE_CAST witnesses |
| [tools/eval-lib.mjs](tools/eval-lib.mjs), [tools/verify-witnesses.mjs](tools/verify-witnesses.mjs), [witness-verification.json](witness-verification.json) | evidence | Re-casts every witness on the production engine: 139 of 139 match. Every LIVE_PEER is reachable. |
| [corpus-evaluation.json](corpus-evaluation.json) | evidence | Every unit evaluated on the 496 distinct witness charts of the existing waves |
| [validate-wave2e.mjs](validate-wave2e.mjs), [validate-wave2e.test.mjs](validate-wave2e.test.mjs) | research CI | Static validator and 24 node:test checks, including tamper tests and targeted checks |

```sh
node docs/knowledge/research/v3-m3-menh-wave2e-thien-dong-units/build-units.mjs --check
node docs/knowledge/research/v3-m3-menh-wave2e-thien-dong-units/tools/verify-witnesses.mjs   # failures 0
node docs/knowledge/research/v3-m3-menh-wave2e-thien-dong-units/validate-wave2e.mjs
node --test docs/knowledge/research/v3-m3-menh-wave2e-thien-dong-units/validate-wave2e.test.mjs
```

## Source and scope

- **J2:200–214** is the 天同 entry of the pinned Juan 2 transcription (`derived-juan2.txt`, file hash `b824c61e…`). It has prose (201), a branch table (202–207), a male verse block (208–211) and a female verse block (212–214).
- **Identity.** 天同水，南鬥化福，為福德主 is STAR_IDENTITY. 為福德主 means it governs Phúc Đức; "governs" is never "occupies".
- **Not authored:**
  - J2:215–217 are 入限 verses (TEMPORAL).
  - J2:338 (Thiên Lương entry, 與天同同度) is reserved for the Thiên Lương cell (`thien_luong:13`, MIGRATION_PENDING against CSI-v2-thien_dong-menh-24).
  - J3 (SPECS -25 to -32) is a different juan. The waves encode J2 only.
- **Same-family QA layer** (`knowledge-first-batch-10/qa-dong-excerpt.txt`) is quoted in notes only, as "same family, not corroboration". It is never encoded.

## Relation to the 33 legacy candidates

Each unit names the SPECS candidates it re-encodes in `legacySuccessorOf` (relation `V3_SUCCESSOR_ENCODING`). The validator checks that each named candidate is a primary Thiên Đồng Mệnh candidate on the unit's J2 line.

- All 24 J2-entry candidates are succeeded: -01 to -23 and -33.
- -24 (J2:338) and the eight J3 candidates are not.
- This is **not a migration**. The legacy candidates stay frozen in SPECS and in the P2 corpus as evaluation context, unchanged. No unit is MIGRATION_PENDING, so every unit compiles.
- **Consumer rule:** a cell view must show one identity per J2 clause. The legacy candidate and its successor are never two witnesses. Retiring the legacy context from cell projections is a separate, reviewed engineering step (see the handoff below).
- **Recorded differences from SPECS:**
  - J2:210 is split (M3W2E-210-SEX).
  - 落閑宮 is a placeholder, not brightness 平/陷.
  - J2:214 is a clause (c) LIVE_PEER of the Tí row, not its exclusion; SPECS -09's exclusion is the computed ENTAILED_AS_ARM alternative.
  - J2:211 is not applied as an exclusion of the prose units.
  - The POLICY_RESTRICTED_FROM_PUBLICATION class of -06 and -23 is not inherited, because OD-INTERP-02 supersedes it.

## Method (deltas from wave 2c)

1. **Arm selection** is M3W2A-EX-DOMAIN, the wave 1b rule plus clause (c). J2:214 天同若與太陰同 always holds on a female chart at Tí/Ngọ, where Thái Âm always co-hosts. Against the Tí row J2:202, it is therefore a LIVE_PEER, both shown with no winner, not an exclusion. ENTAILED_AS_ARM is computed on both sides, as wave 2a does.
2. **DSP-66** (P1, chosen REPORT_BOTH): 若居巳亥雖美而淫 is a LIVE_PEER of the favourable female readings of the same seats (03a, 09, 16a, 16b; SPECS -02/-12/-22/-33). It is also a packet-authored LIVE_PEER of 05a, in the same sentence.
3. **Generic openings and verses are not live peers** of the specific stem/seat clauses. This is the wave 1b/2c practice; for example cu_mon:04–06 were READY beside favourable generic verses. Where a conflict is still worth seeing, it is SHOWN_TOGETHER (04a~13b, 05a~17, 14c~17).
4. **Brightness (D-1).** Leaves carry `_sw`. The SOURCE_BOUND_W2 projection of the Thiên Đồng row (identical to J2:202–207) gives 入廟 → Tị, Hợi, and 廟/旺 → Tí, Tị, Thân, Hợi. It is never decisive and never adopted.
5. **Tứ Hóa (D-3).** Only 04b has a Hóa operand: 忌 is the marker (wave 2c rule L1), and the host-carrier reading is recorded. Per-profile results are on every 04b witness.
6. **Witnesses.**
   - The 496 corpus charts are searched first. 92 of the 139 witnesses are corpus casts; the rest come from a seeded pool of 60,000 births (COMPUTED calendar only, 10,776 kept).
   - 24 corpus charts have Thiên Đồng in Mệnh.
   - Every unit has ≥ 1 POSITIVE and ≥ 2 NEGATIVE witnesses, including one with the host absent. Placements are production-engine output (F-01).

## Per-unit table

P / N / other counts the POSITIVE, NEGATIVE and other witnesses. The positive witness result is the research oracle's literal; the production runtime downgrades every non-allowlisted positive to UNRESOLVED.

| Unit | J2 | Anchor | Valence | encodeStatus | Positive witness result | P / N / other | Legacy |
| --- | ---: | --- | --- | --- | --- | --- | --- |
| `thien_dong:02` | 201 | 天同入廟肥滿 | FAVOURABLE | READY_PENDING_DECISION | UNRESOLVED | 1 / 2 / 2 | -01 |
| `thien_dong:03a` | 201 | 與天梁左右嘉 | FAVOURABLE | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {DSP-59, DSP-64} | 1 / 2 / 6 | -02 |
| `thien_dong:03b` | 201 | 未宮次之 | FAVOURABLE | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {DSP-59, DSP-64} | 1 / 4 / 0 | -03 |
| `thien_dong:03c` | 201 | 午宮陷，丁生 | FAVOURABLE | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {DSP-59, DSP-64} | 5 / 2 / 3 | -04 |
| `thien_dong:04a` | 201 | 若在亥地庚生 | UNFAVOURABLE | ENCODABLE_PENDING_RESEARCH | APPLIES | 1 / 3 / 0 | -05 |
| `thien_dong:04b` | 201 | 更遇羊陀火鈴 | UNFAVOURABLE | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {DSP-59, DSP-64} | 6 / 3 / 2 | -06 |
| `thien_dong:05a` | 201 | 女命會吉星作 | FAVOURABLE | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 2 / 0 | -07 |
| `thien_dong:05b` | 201 | 若居巳亥雖美 | MIXED | READY_PENDING_DECISION | CONTESTED {DSP-66} | 1 / 2 / 1 | -08 |
| `thien_dong:06` | 202 | 子宮旺地午宮 | FAVOURABLE | READY_PENDING_DECISION | APPLIES | 1 / 3 / 1 | -09 |
| `thien_dong:07` | 203 | 卯酉宮和平， | FAVOURABLE | READY_PENDING_DECISION | APPLIES | 1 / 2 / 0 | -10 |
| `thien_dong:08` | 204 | 寅宮利申宮旺 | FAVOURABLE | READY_PENDING_DECISION | APPLIES | 4 / 2 / 2 | -11 |
| `thien_dong:09` | 205 | 巳亥宮入廟， | FAVOURABLE | READY_PENDING_DECISION | APPLIES | 1 / 2 / 1 | -12 |
| `thien_dong:10` | 206 | 辰戌宮和平， | FAVOURABLE | READY_PENDING_DECISION | APPLIES | 3 / 2 / 2 | -13 |
| `thien_dong:11` | 206 | 庚癸生人福不 | UNFAVOURABLE | READY_PENDING_DECISION | APPLIES | 1 / 2 / 0 | -14 |
| `thien_dong:12` | 207 | 丑未宮不得地 | FAVOURABLE | READY_PENDING_DECISION | APPLIES | 1 / 2 / 0 | -15 |
| `thien_dong:13a` | 209 | 天同坐命性溫 | FAVOURABLE | READY_PENDING_DECISION | APPLIES_UNDER_CONVENTION {RU.READING_OPEN} | 2 / 2 / 4 | -16 -17 |
| `thien_dong:13b` | 209 | 若是福人居廟 | FAVOURABLE | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 2 / 1 | -18 |
| `thien_dong:14a` | 210 | 天同若與吉星 | FAVOURABLE | ENCODABLE_PENDING_RESEARCH | UNRESOLVED | 1 / 3 / 0 | -19 |
| `thien_dong:14b` | 210 | 男子定然食天 | FAVOURABLE | ENCODABLE_PENDING_RESEARCH | UNRESOLVED {ATT-CONT} | 1 / 2 / 1 | -19 |
| `thien_dong:14c` | 210 | 女人樂守繡房 | FAVOURABLE | ENCODABLE_PENDING_RESEARCH | UNRESOLVED {ATT-CONT} | 1 / 2 / 1 | -19 |
| `thien_dong:15a` | 211 | 天同守命落閑 | UNFAVOURABLE | ENCODABLE_PENDING_RESEARCH | UNRESOLVED {M3W2B-IDLE-DEF} | 1 / 3 / 1 | -20 |
| `thien_dong:15b` | 211 | 天機梁月來相 | UNFAVOURABLE | ENCODABLE_PENDING_RESEARCH | UNRESOLVED {ATT-CONT, DSP-53, M3W2B-IDLE-DEF} | 1 / 2 / 3 | -21 |
| `thien_dong:16a` | 213 | 天同守命婦人 | FAVOURABLE | READY_PENDING_DECISION | APPLIES | 1 / 2 / 3 | -22 |
| `thien_dong:16b` | 213 | 昌曲更來相會 | FAVOURABLE | READY_PENDING_DECISION | APPLIES | 2 / 2 / 6 | -33 |
| `thien_dong:17` | 214 | 天同若與太陰 | UNFAVOURABLE | READY_PENDING_DECISION | APPLIES | 1 / 2 / 1 | -23 |

## Results

**Units.**
- 25 in total, all compiled.
- encodeStatus: 17 READY_PENDING_DECISION and 8 ENCODABLE_PENDING_RESEARCH. **0 READY**, so 0 allowlisted and 0 verified.
- Positive-witness result (research oracle): 11 APPLIES, 5 APPLIES_UNDER_CONVENTION, 1 CONTESTED, 8 UNRESOLVED.

**Witnesses.** 139 in total: 41 POSITIVE, 57 NEGATIVE, 31 UNRESOLVED, 7 CONTESTED and 3 EXCLUDED.
- The research oracle reproduces 139 of 139.
- The production runtime (`verifyP2Wave2`, family `wave2e`) passes 139 of 139. It reports 40 authority-pending positive downgrades and 0 premise problems.

**Relations.** 22 in total, of which 6 are LIVE_PEER (all reachable): 05a~05b, 03a/09/16a/16b~05b under DSP-66, and 06~17 under clause (c).

**Corpus (496 charts).** Unit results on the existing witness charts are in `corpus-evaluation.json`. For example: 04a gives APPLIES on 1 and DOES_NOT_APPLY on 495; 05b gives CONTESTED on 3; 16b gives EXCLUDED on 2.

**Why no unit is READY.**
- Only `04a` (若在亥地庚生人下局: Thiên Đồng in Mệnh at Hợi, Canh birth, all SOURCE_STATED) has no convention.
- It is held as ENCODABLE_PENDING_RESEARCH by **B19D19** (STILL_UNRESOLVED). The same-family QA layer writes 不宜六庚生人居酉地, so whether the seat operand 亥 is a transcription question or a layer-specific condition is open. This follows the independent domain review, finding H1.
- The encoding is unchanged and its witnesses are in place: the positive, negative_stem, negative_host_absent and negative_seat_qa_dau witnesses are all corpus casts.
- If B19D19 is closed in favour of 亥, `04a` can become READY. It would then need an allowlist entry in `registerWave2.mjs` after review, and would immediately be VERIFIED: it has a premise-clean APPLIES and DOES_NOT_APPLY pair.

## Review

An independent Opus domain review (given the sources and the units, not these conclusions) reported 0 CRITICAL, 1 HIGH, 3 MEDIUM and 9 LOW findings. All are fixed in this packet:

- **H1:** `04a` is no longer READY (B19D19); a Dậu/Canh negative witness was added.
- **M1:** DSP-66 is applied as chosen (LIVE_PEERs with 03a, 09, 16a, 16b, and DSP-66 in their disputes); the 05a pairing is re-attributed as packet-authored.
- **M2:** ENTAILED_AS_ARM is computed on both 06 and 17.
- **M3:** M3W2E-210-SEX is a registered D-8 convention; it blocks 14a–14c, and LINE_UNGATED is computed.
- **Code review (Opus, independent):** 0 CRITICAL, 0 HIGH, 2 MEDIUM (stale counts in `m3DomainContractMetrics.mjs` and `benchmarkM6Successor.mjs`) and 4 LOW (relation-convention guard, validator relation/row checks and targeted tamper tests, the SCH.* guard on relation drops, stale comments), all fixed. Kept as reported: relation-derived DSP-66 blockers are labelled `DSP-66 (LIVE_PEER …)`, not `D-8`, because DSP-66 is a P1 ruling.
- **L1–L9:** SHOWN_TOGETHER conflicts, the DSP-41 mismatch inside SPECS, the SPECS exclusion differences, the IDLE_ALONE reading, the 沖合 zone note, the 16b WEALTH note, the glosses of 05b, 12, 14c and 17, the legacy policy class, and this README.

## Engineering handoff

- **Registration.** Wave 2 family `wave2e` (`backend/src/knowledge/semantics/interpretationV3/wave2Sources.js`). Its convention registries are wave 1a, 1b, 2a, 2b, 2c and this packet's.
  - `wave2-registry-pins.v1.json` was regenerated by `registerWave2.mjs --write`: 234 units, the same 5 positive-eligible units.
  - `p2Wave2Verification.js` uses this packet's `factProblems` for the premise checks.
- **Consumers.** No public route, frontend or release artifact is touched.
  - Cross-wave cells (`evaluateP2CrossWaveCell(s)`) now return the 25 units for `menh:thien_dong`, all WITHHELD.
  - The Wave 2 handle count is 229, and the combined Wave 1 + Wave 2 universe is 635 (the per-registry 512 bound is unchanged).
- **Domain contracts.** The 25 units are not in `domainContracts/m3Units.js` (`M3_UNIT_COUNT` stays 313), so the open (simulated) gate leaves them at their `evaluateV3Batch` result. Simulating D-8 / D-8a for Thiên Đồng needs a reviewed successor that adds this packet to `M3_PACKETS`, together with its blocker-group classification. 10 of the blockers are unclassified today (B19D19, DSP-41, DSP-66, packet-authored peers).
- **Ledger.** The [168-cell ledger v3](../v3-p2-cell-coverage-ledger-v3/README.md) (new packet; v2 is unchanged) shows `menh:thien_dong` COMPILED (25 / 25 / 0 verified).
- **Legacy context.** The P2 corpus still carries the 33 CSI-v2-thien_dong-menh-* candidates as evaluation context. A reviewed projection change should show the successor and not the legacy candidate for each J2 clause.

## Limitations

- **One witness family.** J2 is the only encoded source, and it is not print-authenticated. The QA layer is the same family. There is no human or expert review.
- **AI rulings.** M3W2A-EX-DOMAIN, M3W2E-210-SEX and the domain tags are AI rulings or B3 classifications (D-8).
- **Expected results are engine-reproduced, not independent goldens** (F-01).
- **Rights.** The JSON quotes J2 clauses literally, as the earlier waves do. Markdown anchors are at most six characters. This is not a rights clearance.
- **Policy.** OD-INTERP-01/02 apply. Adverse kin, health, longevity, morality and fate clauses (孤單破相目疾, 雖美而淫, 只好空門, 偏房侍妾) are kept whole. Under Rule G they are traditional images, never predictions.
