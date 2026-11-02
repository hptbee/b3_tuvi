# M3 Mệnh wave 2f: Tử Vi and Thiên Phủ units

**Date:** 2026-11-02. **Base:** `main` `ac22e184`.
**Why:** `menh:tu_vi` and `menh:thien_phu` are in the MIGRATE_EXISTING lane of the batch-1 plan: their clauses are covered by legacy contextual-stars-v2 SPECS candidates and by the wave 2d gap units. Five of those legacy clauses are fully source-stated: every operand is a seat, a birth stem, a sex gate or a named co-star, and none needs an unadopted decision. This packet re-encodes exactly those five in the wave format, so they have engine-cast witnesses, explicit relations and READY status.

**Author:** Claude (claude-opus-5-5), AI domain research lead (Lead B). Mechanical steps reuse the wave 2e tool chain. This is not a human, expert or owner decision, and it is not a release.
- `method: NONE`, `releaseAuthority: NONE`, `scope: RESEARCH_ONLY`.
- Every unit is `publication: WITHHELD`, `sourceFidelity: NOT_REVIEWED` and `traditionalValidation: NONE`.
- Source authentication and rights stay UNRESOLVED.
- No adoption record. No unit uses a convention, so no owner decision (D-1, D-3, D-8, D-8a) is needed or implied.

## Files

| File | Kind | State |
| --- | --- | --- |
| [units.src.mjs](units.src.mjs) | authored | 5 units, 3 NOT_AUTHORED records (2 whole-cell, 1 span), the RELATION_RULE and 34 relations |
| [build-units.mjs](build-units.mjs), [wave2f-units.json](wave2f-units.json) | build / derived | Copied from the wave 2e builder. `--check` verifies the committed file. |
| [tools/search-witnesses.mjs](tools/search-witnesses.mjs), [witness-inputs.json](witness-inputs.json) | fixtures | Deterministic witness search (the wave witness corpus first, then a seeded pool); 40 ENGINE_CAST witnesses |
| [tools/eval-lib.mjs](tools/eval-lib.mjs), [tools/verify-witnesses.mjs](tools/verify-witnesses.mjs), [witness-verification.json](witness-verification.json) | evidence | Re-casts every witness on the production engine: 40 of 40 match. Every LIVE_PEER is reachable. |
| [validate-wave2f.mjs](validate-wave2f.mjs), [validate-wave2f.test.mjs](validate-wave2f.test.mjs) | research CI | Static validator and node:test checks, including tamper tests and targeted checks |

There is no `conventions.local.json`: no unit uses a convention. The Wave 2 family `wave2f` registers the wave 2d local registry, as wave 2d does.

```sh
node docs/knowledge/research/v3-m3-menh-wave2f-tu-vi-thien-phu-units/tools/search-witnesses.mjs --check
node docs/knowledge/research/v3-m3-menh-wave2f-tu-vi-thien-phu-units/build-units.mjs --check
node docs/knowledge/research/v3-m3-menh-wave2f-tu-vi-thien-phu-units/tools/verify-witnesses.mjs   # failures 0
node docs/knowledge/research/v3-m3-menh-wave2f-tu-vi-thien-phu-units/validate-wave2f.mjs
node --test docs/knowledge/research/v3-m3-menh-wave2f-tu-vi-thien-phu-units/validate-wave2f.test.mjs
```

## Source and scope

- **Tử Vi, J2:126–142.** Table row J2:128 (子宮) and the male verse J2:138.
- **Thiên Phủ, J2:236–249.** Prose J2:237.
- The J2 file is the pinned Juan 2 transcription (`derived-juan2.txt`, file hash `b824c61e…`). Each unit carries its line hash and a literal clause that the validator re-checks as a substring of the line, against the batch-1 plan row (line, line hash, segments, clause hash).
- **Two-arm table row.** Plan row `M3B1-tu_vi-09` is the whole J2:128 sentence 子宮喜丁己庚生人貴格，壬癸生人不耐久. This packet encodes only its second arm (the unit's clause); the first, favourable arm is the legacy candidate CSI-v1-tu_vi-menh-01 and stays unauthored. The builder accepts this shape only when `seatText` starts the plan clause and the unit clause is its final arm.

### NOT_AUTHORED

Plan coverage here is "authored rows + NOT_AUTHORED records", not the whole cell (the validator checks that the two sets are exactly the plan rows of the two cells).
- **menh:tu_vi:** 2 of 22 plan rows authored. The other rows stay with the legacy SPECS candidates (evaluation context only) and the wave 2d gap units (17a, 17b, 18a, 21). They need an unadopted decision, a predicate or research (EX-4 arm selection and D-8, seat grade words under D-1, meeting quorums DSP-11/59/64, body palace H-P2-1).
- **menh:tu_vi, J2:130** (卯酉宮貪狼同度，乙辛甲庚生人貴不耐久, MIXED, CSI-v1-tu_vi-menh-05) was examined and not authored. For Giáp and Canh, Kình Dương sits at Mão or Dậu inside the zone of both seats, so under R1–R2 the row can never APPLY; for Ất and Tân the MX-01 peer always holds. No unit would be verifiable.
- **menh:thien_phu:** 2 of 17 plan rows authored (J2:237). The other rows need EX-4 arm selection (D-8), seat grade words (D-1), meeting quorums (DSP-59/64), 權祿 (DSP-65), 空劫 any-or-both (DSP-12) or 吉星 (RU.UNDEFINED_SET).

## Relation to the legacy candidates

Each unit names the SPECS candidate it re-encodes in `legacySuccessorOf` (relation `V3_SUCCESSOR_ENCODING`); the validator checks that candidate is a primary Mệnh candidate of the same star on the unit's J2 line. This is **not a migration**: the legacy candidates stay frozen in SPECS and in the P2 corpus as evaluation context, unchanged. A consumer must show one identity per J2 clause; the legacy candidate and its successor are never two witnesses.

## RELATION_RULE (packet rule)

The rule is stated once in `units.src.mjs` and each relation records the rule it applies in `rule` (with `basis`).

- **R1** Every relation already recorded for the legacy candidate is carried to its successor with the same effect: SPECS conflictDisputes and mutual-exclusion groups (opposite verdicts) become LIVE_PEER; SPECS READING_DISPUTE and DIFFERENT_AXIS pairs ("no class change") stay SHOWN_TOGETHER; the wave 2d gap-unit relations keep their effect.
- **R2** Each SPECS exclusion arm of the legacy candidate is re-expressed as a LIVE_PEER with the legacy candidate that states that clause as its own reading, never as an exclusion (fail-closed: CONTESTED wherever that clause is APPLIES or UNRESOLVED). Where the arm is robustly NO_MATCH (none of the listed stars in the widest recorded zone), the successor's APPLIES set equals the legacy candidate's.
- **R3** A specific seat clause of the same entry that gives the opposite verdict at an overlapping seat and stem, and that SPECS could not evaluate (BLOCKED), is a LIVE_PEER (fail-closed).
- **R4** No other relation is added. Generic openings and verses that SPECS and wave 2d did not relate to the legacy candidate are SHOWN_TOGETHER (wave 1b/2c/2e practice), never netted.

**Relation forms.** An `extCandidate` relation is emitted in the wave 2d external form `external: { cellId, candidateId, line, specsPointer: '/candidates/<index>', condition }`. The pointer must resolve to that SPECS candidate and the condition must equal the candidate's literal condition (the production check in `wave2Relations`). The production evaluation of such a peer is the literal absence guard only: it is live unless the condition is NO_MATCH. A `right` of the form `M3W2:menh:…` names a wave 2d unit, evaluated as a batch member. Relations between units of this packet use full ids `M3:menh:<star>:<id>`.

Relations: 34 in total (19 external SPECS candidates, 2 clause-identified packet guards, 9 to wave 2d units, 4 between units of this packet). **18 are LIVE_PEER and all 18 are reachable** on the witness charts.

**DSP-58 guard (review HIGH, fixed).** The 男命 counter-verse 空劫同垣不為佳 (J2:246) is gated to male charts by the source. Its unadopted DSP-58 alternative ALL_CHARTS would apply it to every chart. For thien_phu:05 and :06a a packet-authored literal guard (Địa Không or Địa Kiếp in Mệnh with Thiên Phủ, either one) is a LIVE_PEER (R2, fail-closed): female 空劫 charts are CONTESTED, never APPLIES. It is emitted as a clause-identified external (clause, line, hashes, literal condition), so the production absence guard is built from it. No decision is taken. Two further SHOWN_TOGETHER relations for 06b (CSI-v1-thien_phu-menh-14, -15) record generic favourable verses.

## Per-unit table

P / N / C counts the POSITIVE, NEGATIVE and CONTESTED witnesses. "Corpus" counts witnesses whose cast comes from the existing wave witness corpus (15 of 40 in total).

| Unit | J2 | Anchor | Valence | encodeStatus | Positive result | P / N / C | Corpus | Legacy |
| --- | ---: | --- | --- | --- | --- | --- | ---: | --- |
| `tu_vi:09` | 128 | 壬癸生人不耐久 | UNFAVOURABLE | READY | APPLIES | 1 / 3 / 2 | 1 | CSI-v1-tu_vi-menh-02 |
| `tu_vi:19b` | 138 | 若逢貪狼在卯酉 | UNFAVOURABLE | READY | APPLIES | 2 / 3 / 0 | 5 | CSI-v1-tu_vi-menh-19 |
| `thien_phu:05` | 237 | 命坐寅午戌亥卯未 | FAVOURABLE | READY | APPLIES | 2 / 3 / 5 | 4 | CSI-v1-thien_phu-menh-01 |
| `thien_phu:06a` | 237 | 若居巳酉丑宮 | FAVOURABLE | READY | APPLIES | 2 / 3 / 4 | 2 | CSI-v1-thien_phu-menh-02 |
| `thien_phu:06b` | 237 | 如亥卯未辰酉宮安命者 | UNFAVOURABLE | READY | APPLIES | 3 / 3 / 4 | 3 | CSI-v1-thien_phu-menh-03 |

- **tu_vi:09** Tí palace, Nhâm or Quý: 不耐久. LIVE_PEERs: CSI-v1-tu_vi-menh-10 (Quý puts Lộc Tồn at Tí) and the male verses 17a and 17b of wave 2d.
- **tu_vi:19b** Male: Tử Vi with Tham Lang at Mão or Dậu, 為臣失義. A traditional moral image, never a judgement of a person (Rule A). No LIVE_PEER.
- **thien_phu:05** Kỷ year, six seats: 貴格. CONTESTED wherever a sát star is in the zone; at Hợi, Mão and Mùi a Kình Dương or Đà La is always in the zone for a Kỷ year, so it can APPLY only at Dần, Ngọ or Tuất.
- **thien_phu:06a** Ất, Bính, Mậu or Tân at Tị, Dậu or Sửu: 文武財官格.
- **thien_phu:06b** Giáp or Canh at Hợi, Mão, Mùi, Thìn or Dậu: 不貴…有始無終. MX-05 stays visible: at Thìn the same entry grades Giáp/Canh favourably (a LIVE_PEER). It can APPLY only on a male chart at Hợi, Mão or Dậu.

## Method

1. **All operands are SOURCE_STATED.** No convention, alternative, brightness, Tứ Hóa or body-palace operand. The validator rejects any unit with a convention, an alternative, an exclusion, a placeholder or a non-SOURCE_STATED node, and any READY unit with a blocker.
2. **Expected results are authored from the trees and relations (contract §7.1)**, not read back from the evaluator.
   - `tools/search-witnesses.mjs` states, for each witness, the chart facts it needs, the expected result and the live peers (derived from the relation list and the literal conditions), and a `why`.
   - It searches the 496+ wave witness corpus casts first (the wave 1a/1b/2a/2b/2c/2d/2e packets), then a seeded pool of birth inputs (mulberry32, seed 20261102, years 1940–2024, COMPUTED calendar certainty only).
   - `verify-witnesses.mjs` then compares the evaluator with the authored expectation and the authored live-peer set. Every expectation held; none was changed to fit.
3. **Witnesses.** 40 in total: 10 POSITIVE, 15 NEGATIVE, 15 CONTESTED. Every unit has at least one POSITIVE and three NEGATIVE witnesses, including one with the host absent. The CONTESTED witnesses cover each distinct LIVE_PEER of the unit (Lộc Tồn at Tí; male verses; sát in the zone; Địa Không/Địa Kiếp in Mệnh on a male chart; the Thìn Liêm Phủ rows; the female prose; wave 2d 16b; the Mùi row). Placements are production-engine output (F-01).
4. **Production oracle.** The research evaluator is checked against `verifyP2Wave2` (family `wave2f`): an external CSI peer is live unless its literal condition is NO_MATCH; a wave 2d peer is live when its intrinsic result is APPLIES or UNRESOLVED.

## Results

- 5 units, all **READY**, all allowlisted in `registerWave2.mjs` (private positive-eligible; publication stays WITHHELD).
- 40 witnesses; the research oracle reproduces 40 of 40, and the production runtime reproduces them with 0 premise problems.
- In production all five units are **VERIFIED**: each has a premise-clean passing APPLIES witness and a passing DOES_NOT_APPLY witness. Wave 2 coverage becomes 9 VERIFIED, 1 PARTIAL, 229 BLOCKED_OUTCOMES_VERIFIED.
- Sex: `tu_vi:19b` reads sex directly, and `tu_vi:09` and `thien_phu:06b` read it through sex-gated LIVE_PEERs. With sex unknown they become UNRESOLVED or CONTESTED, never APPLIES (a synthetic control in `interpretationV3Wave2.test.mjs`).

## Engineering handoff

- **Registration.** Wave 2 family `wave2f` (`backend/src/knowledge/semantics/interpretationV3/wave2Sources.js`); its convention registry is the wave 2d local registry. `wave2-registry-pins.v1.json` is regenerated by `registerWave2.mjs --write` (239 units, 10 positive-eligible). `p2Wave2Verification.js` uses this packet's `factProblems` for the premise checks.
- **Domain contracts.** The five units are not in `domainContracts/m3Units.js` (they are not domain-contract units), but they have wave 2d domain-contract units as LIVE_PEERs. In the simulated open gate their peer rows can differ, so `domainContracts.integration.test.mjs` compares these rows with the peer results masked, and the Rule E result recomputed.
- **Deployment packaging.** `deploy/backend.Dockerfile` lists the Wave 2 packets the runtime loads (every file in `wave2-registry-pins.v1.json`). `wave2f-units.json` is a new pinned file that the image would need. Docker work is deferred by the owner directive of 2026-11-02, so the file was not touched; this is a future deployment blocker, not done here.

## Limitations

- **One witness family.** J2 is the only encoded source and it is not print-authenticated. There is no human or expert review and no independent AI review of this packet yet.
- **Disclosure (review MEDIUM).** DSP-58, DSP-59, DSP-64 and DSP-12 are listed in the disputes of thien_phu:05 and :06a (DSP-58 in tu_vi:19b): they act only inside the LIVE_PEER trees and never on an APPLIES chart. The research evaluator reports decisive conventions on the unit's own nodes only, so it does not report a convention that sits inside a peer tree. This is a limitation.
- **Recorded difference from SPECS.** SPECS files -01/-02/-03 as menh_branch_table and applies EX-4. This packet treats J2:237 as prose (as pha_quan:05 and wave 2e do) and keeps every exclusion arm as a LIVE_PEER.
- **AI rulings.** RELATION_RULE R1–R4 are AI rulings by the research lead. They add no relation that weakens a recorded one, but they are not owner decisions.
- **Expected results are engine-reproduced, not independent goldens.** The engine placements (F-01) are production output.
- **Rights.** The JSON quotes J2 clauses literally, as the earlier waves do. This is not a rights clearance.
- **Policy.** OD-INTERP-01/02 apply. The unfavourable moral and fortune readings (為臣失義, 不貴，先大後小，有始無終, 不耐久) are kept whole, attributed to J2, and are traditional images, never predictions.
