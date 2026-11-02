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
| [units.src.mjs](units.src.mjs) | authored | 5 units, 3 NOT_AUTHORED records (2 whole-cell, 1 span), the RELATION_RULE and 46 relations |
| [build-units.mjs](build-units.mjs), [wave2f-units.json](wave2f-units.json) | build / derived | Copied from the wave 2e builder. `--check` verifies the committed file. |
| [tools/search-witnesses.mjs](tools/search-witnesses.mjs), [witness-inputs.json](witness-inputs.json) | fixtures | Deterministic witness search (the wave witness corpus first, then a seeded pool); 51 ENGINE_CAST witnesses |
| [tools/eval-lib.mjs](tools/eval-lib.mjs), [tools/verify-witnesses.mjs](tools/verify-witnesses.mjs), [witness-verification.json](witness-verification.json) | evidence | Re-casts every witness on the production engine: 51 of 51 match. Every LIVE_PEER is reachable. |
| [tools/cohost-sweep.mjs](tools/cohost-sweep.mjs) | evidence | The co-host Rule E sweep (R5): see "Co-host sweep (R5)". Read-only; prints the co-live counts. |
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
- **R4** No other relation is added (R5 excepted). Generic openings and verses that SPECS and wave 2d did not relate to the legacy candidate are SHOWN_TOGETHER (wave 1b/2c/2e practice), never netted.
- **R5** Co-host clauses: an opposite-verdict, domain-overlapping Mệnh clause of a star that shares the host's palace on the unit's own seats is a LIVE_PEER (literal guard for clauses outside Wave 2), fail-closed.

**Relation forms.** An `extCandidate` relation is emitted in the wave 2d external form `external: { cellId, candidateId, line, specsPointer: '/candidates/<index>', condition }`. The pointer must resolve to that SPECS candidate and the condition must equal the candidate's literal condition (the production check in `wave2Relations`). The production evaluation of such a peer is the literal absence guard only: it is live unless the condition is NO_MATCH. A `right` of the form `M3W2:menh:…` names a wave 2d unit, and a `right` that is a full `M3:menh:<star>:<id>` of wave 2a, 2b, 2c or 2e (R5) names that unit; both are evaluated as batch members. A Wave 1 clause (R5) is carried as a clause-identified external with its literal condition. Relations between units of this packet use full ids `M3:menh:<star>:<id>`.

Relations: 46 in total (20 external SPECS candidates, 3 clause-identified packet guards, 9 to wave 2d units, 14 to units of other packets or between units of this packet). **30 are LIVE_PEER and all 30 are reachable** on the witness charts (12 of them are R5 co-host peers).

**DSP-58 guard (review HIGH, fixed).** The 男命 counter-verse 空劫同垣不為佳 (J2:246) is gated to male charts by the source. Its unadopted DSP-58 alternative ALL_CHARTS would apply it to every chart. For thien_phu:05 and :06a a packet-authored literal guard (Địa Không or Địa Kiếp in Mệnh with Thiên Phủ, either one) is a LIVE_PEER (R2, fail-closed): female 空劫 charts are CONTESTED, never APPLIES. It is emitted as a clause-identified external (clause, line, hashes, literal condition), so the production absence guard is built from it. No decision is taken. Two further SHOWN_TOGETHER relations for 06b (CSI-v1-thien_phu-menh-14, -15) record generic favourable verses.

## Per-unit table

P / N / C counts the POSITIVE, NEGATIVE and CONTESTED witnesses. "Corpus" counts witnesses whose cast comes from the existing wave witness corpus (16 of 51 in total).

| Unit | J2 | Anchor | Valence | encodeStatus | Positive result | P / N / C | Corpus | Legacy |
| --- | ---: | --- | --- | --- | --- | --- | ---: | --- |
| `tu_vi:09` | 128 | 壬癸生人不耐久 | UNFAVOURABLE | READY | APPLIES | 1 / 3 / 2 | 1 | CSI-v1-tu_vi-menh-02 |
| `tu_vi:19b` | 138 | 若逢貪狼在卯酉 | UNFAVOURABLE | READY | APPLIES | 2 / 3 / 0 | 5 | CSI-v1-tu_vi-menh-19 |
| `thien_phu:05` | 237 | 命坐寅午戌亥卯未 | FAVOURABLE | READY | APPLIES | 1 / 3 / 8 | 4 | CSI-v1-thien_phu-menh-01 |
| `thien_phu:06a` | 237 | 若居巳酉丑宮 | FAVOURABLE | READY | APPLIES | 2 / 3 / 4 | 2 | CSI-v1-thien_phu-menh-02 |
| `thien_phu:06b` | 237 | 如亥卯未辰酉宮安命者 | UNFAVOURABLE | READY | APPLIES | 3 / 3 / 13 | 4 | CSI-v1-thien_phu-menh-03 |

- **tu_vi:09** Tí palace, Nhâm or Quý: 不耐久. LIVE_PEERs: CSI-v1-tu_vi-menh-10 (Quý puts Lộc Tồn at Tí) and the male verses 17a and 17b of wave 2d.
- **tu_vi:19b** Male: Tử Vi with Tham Lang at Mão or Dậu, 為臣失義. A traditional moral image, never a judgement of a person (Rule A). No LIVE_PEER.
- **thien_phu:05** Kỷ year, six seats: 貴格. CONTESTED wherever a sát star is in the zone; at Hợi, Mão and Mùi a Kình Dương or Đà La is always in the zone for a Kỷ year, so it can APPLY only at Dần, Ngọ or Tuất. After R5 (co-host peers P2M3:vu_khuc:menh:06b at Ngọ, M3:menh:liem_trinh:25 at Tuất, CSI-v1-tu_vi-menh-12 at Dần) it can APPLY only on a female chart, at Dần (Tả Phù or Hữu Bật in Mệnh) or at Tuất, never at Ngọ and on no male chart.
- **thien_phu:06a** Ất, Bính, Mậu or Tân at Tị, Dậu or Sửu: 文武財官格.
- **thien_phu:06b** Giáp or Canh at Hợi, Mão, Mùi, Thìn or Dậu: 不貴…有始無終. MX-05 stays visible: at Thìn the same entry grades Giáp/Canh favourably (a LIVE_PEER). It can APPLY only on a male chart at Hợi, Mão or Dậu, where Thiên Phủ stands alone. R5 adds nine favourable Liêm Trinh clauses as LIVE_PEERs at Thìn (Liêm Trinh always shares Mệnh with Thiên Phủ there).

## Co-host sweep (R5)

**Why.** A unit's host star can share the Mệnh palace with another main star. A relation set that looks only at the host's own clauses ignores the counter-clauses of that co-host (Rule E, contract §6.3). `tools/cohost-sweep.mjs` enumerates them.

**Method.**
1. For each unit, the charts on which the unit's own condition holds are collected (the wave witness corpus first, then the seeded pool of 400,000 birth inputs, seed 20261102, up to 2,500 charts per unit; `tu_vi:09` has only 194 because Nhâm or Quý years with Tử Vi at Tí are rare in the pool). The seat and the other main stars in Mệnh give the co-host set H of the unit.
2. Candidate peers P are every Mệnh unit of the co-host star cells (`menh:<cohost>`) in the Wave 1a/1b packets, the Wave 2a/2b/2c/2d/2e packets, this packet, and every contextual-stars-v2 SPECS candidate of that cell.
3. P is **opposite** when the unit is FAVOURABLE and P UNFAVOURABLE, or the reverse (MIXED and NEUTRAL are not opposite). Domains **overlap** when the domain sets intersect (SPECS domains are mapped to sets: STATUS_AND_WEALTH_GRADE to STATUS and WEALTH; WEALTH_AND_STATUS to WEALTH and STATUS; FORTUNE_AND_FATE; CHARACTER_KIN_FATE; STATUS_CHARACTER_HARM; VOCATION_AND_FATE; FORTUNE_AND_HEALTH; CHARACTER_AND_KIN; other names as written).
4. P is **co-live** on a chart when its literal condition is MATCH or UNRESOLVED there (the production absence guard; the D-3 guard is on). Every opposite, domain-overlapping, co-live P is added as a LIVE_PEER of the unit (rule R5, `type: null`, fail-closed): a `right` for a Wave 2 unit, an `extCandidate` for a SPECS candidate, an `extClause` with the Wave 1 unit's literal condition for a Wave 1 unit.
5. A peer that is co-live only through the D-3 guard (a Tứ Hóa operand that is UNRESOLVED without an adopted profile) and that no complete D-3 profile makes live on any chart of the unit is not a reachable LIVE_PEER (review M1) and is not added.

**Result.** Co-host star by unit (engine-checked on the charts above): `tu_vi:09` none (Tử Vi alone at Tí); `tu_vi:19b` Tham Lang at Mão and Dậu; `thien_phu:05` Tử Vi at Dần, Vũ Khúc at Ngọ, Liêm Trinh at Tuất, and none at Hợi, Mão, Mùi; `thien_phu:06a` none (alone at Tị, Dậu, Sửu); `thien_phu:06b` none at Hợi, Mão, Mùi, Dậu, and Liêm Trinh at Thìn. Twelve LIVE_PEERs are added (3 for `thien_phu:05`, 9 for `thien_phu:06b`); no unit is demoted. `thien_phu:05` keeps a plain APPLIES chart (female, Dần with Tả Phù or Hữu Bật in Mệnh, or Tuất): an exhaustive enumeration of the male casts (1940-2024, days 1-30, every hour branch) finds none that APPLIES, and Ngọ never APPLIES.

Added peers: for `thien_phu:05`, P2M3:vu_khuc:menh:06b (Wave 1a clause J2:183, literal guard), M3:menh:liem_trinh:25 (wave 2b) and CSI-v1-tu_vi-menh-12 (SPECS); for `thien_phu:06b`, M3:menh:liem_trinh:03a, :04, :10a, :14a, :14b, :15a, :22, :24 and :27 (wave 2b). `M3:menh:liem_trinh:03b` was examined and not added (guard-only). Each added peer has at least one CONTESTED witness (`contested_r5_*`).

The table below lists every examined peer P (id, valence, domains, co-live count over the unit's pool charts, decision). The co-live count is computed only for opposite, domain-overlapping peers (shown as `-` otherwise).

| Unit | Pool charts | Co-host stars | Opposite + overlapping peers | Added LIVE_PEERs |
| --- | ---: | --- | ---: | ---: |
| `tu_vi:09` | 194 | - | 0 | 0 |
| `tu_vi:19b` | 2149 | tham_lang | 0 | 0 |
| `thien_phu:05` | 1141 | tu_vi,vu_khuc,liem_trinh | 9 | 3 |
| `thien_phu:06a` | 2426 | - | 0 | 0 |
| `thien_phu:06b` | 2178 | liem_trinh | 20 | 9 |

#### tu_vi:09: 194 pool charts where the condition holds

Co-host distribution (seat:other main stars, charts): Tí:- 194. No co-host star: the host stands alone on every seat where the condition holds.

No candidate peers (no co-host cell).

#### tu_vi:19b: 2149 pool charts where the condition holds

Co-host distribution (seat:other main stars, charts): Dậu:tham_lang 885; Mão:tham_lang 1264. Co-host stars: tham_lang.

| Peer P | Source | Valence | Domains | Co-live | Decision |
| --- | --- | --- | --- | ---: | --- |
| M3:menh:tham_lang:02a | wave2c | NEUTRAL | CHARACTER | - | not opposite |
| M3:menh:tham_lang:02b | wave2c | NEUTRAL | CHARACTER | - | not opposite |
| M3:menh:tham_lang:02c | wave2c | UNFAVOURABLE | CHARACTER/MORALITY | - | not opposite |
| M3:menh:tham_lang:03 | wave2c | UNFAVOURABLE | KIN/WEALTH/HEALTH | - | not opposite |
| M3:menh:tham_lang:04a | wave2c | NEUTRAL | VOCATION | - | not opposite |
| M3:menh:tham_lang:04b | wave2c | FAVOURABLE | FORTUNE | - | opposite, domains disjoint |
| M3:menh:tham_lang:04c | wave2c | UNFAVOURABLE | FORTUNE | - | not opposite |
| M3:menh:tham_lang:05a | wave2c | NEUTRAL | FORTUNE | - | not opposite |
| M3:menh:tham_lang:05b | wave2c | UNFAVOURABLE | MARRIAGE/CHILDREN/MORALITY/STATUS | - | not opposite |
| M3:menh:tham_lang:05c | wave2c | UNFAVOURABLE | MORALITY/VOCATION | - | not opposite |
| M3:menh:tham_lang:06 | wave2c | FAVOURABLE | FORTUNE | - | opposite, domains disjoint |
| M3:menh:tham_lang:07 | wave2c | UNFAVOURABLE | FORTUNE | - | not opposite |
| M3:menh:tham_lang:08a | wave2c | FAVOURABLE | STATUS | - | opposite, domains disjoint |
| M3:menh:tham_lang:08b | wave2c | FAVOURABLE | STATUS/WEALTH | - | opposite, domains disjoint |
| M3:menh:tham_lang:09 | wave2c | FAVOURABLE | STATUS/WEALTH | - | opposite, domains disjoint |
| M3:menh:tham_lang:10 | wave2c | MIXED | FORTUNE | - | not opposite |
| M3:menh:tham_lang:11 | wave2c | FAVOURABLE | STATUS/WEALTH | - | opposite, domains disjoint |
| M3:menh:tham_lang:12 | wave2c | FAVOURABLE | STATUS | - | opposite, domains disjoint |
| M3:menh:tham_lang:13a | wave2c | FAVOURABLE | FORTUNE/STATUS/VOCATION | - | opposite, domains disjoint |
| M3:menh:tham_lang:13b | wave2c | FAVOURABLE | STATUS | - | opposite, domains disjoint |
| M3:menh:tham_lang:14a | wave2c | UNFAVOURABLE | WEALTH/FORTUNE | - | not opposite |
| M3:menh:tham_lang:14b | wave2c | UNFAVOURABLE | FORTUNE/VOCATION | - | not opposite |
| M3:menh:tham_lang:15a | wave2c | FAVOURABLE | WEALTH | - | opposite, domains disjoint |
| M3:menh:tham_lang:15b | wave2c | FAVOURABLE | STATUS | - | opposite, domains disjoint |
| M3:menh:tham_lang:16a | wave2c | FAVOURABLE | FORTUNE | - | opposite, domains disjoint |
| M3:menh:tham_lang:16b | wave2c | FAVOURABLE | STATUS/WEALTH/MARRIAGE/CHARACTER | - | opposite, domains disjoint |
| M3:menh:tham_lang:17 | wave2c | UNFAVOURABLE | MARRIAGE/CHILDREN/KIN | - | not opposite |

#### thien_phu:05: 1141 pool charts where the condition holds

Co-host distribution (seat:other main stars, charts): Dần:tu_vi 217; Hợi:- 269; Mão:- 242; Mùi:- 136; Ngọ:vu_khuc 79; Tuất:liem_trinh 198. Co-host stars: tu_vi, vu_khuc, liem_trinh.

| Peer P | Source | Valence | Domains | Co-live | Decision |
| --- | --- | --- | --- | ---: | --- |
| P2M3:vu_khuc:menh:02 | wave1a | NEUTRAL | CHARACTER | - | not opposite |
| P2M3:vu_khuc:menh:03a | wave1a | FAVOURABLE | FORTUNE | - | not opposite |
| P2M3:vu_khuc:menh:03b | wave1a | FAVOURABLE | OFFICE/STATUS/VOCATION | - | not opposite |
| P2M3:vu_khuc:menh:04a | wave1a | FAVOURABLE | STATUS/FORTUNE | - | not opposite |
| P2M3:vu_khuc:menh:04b | wave1a | MIXED | STATUS | - | not opposite |
| P2M3:vu_khuc:menh:05a | wave1a | FAVOURABLE | STATUS | - | not opposite |
| P2M3:vu_khuc:menh:05b | wave1a | FAVOURABLE | FORTUNE | - | not opposite |
| P2M3:vu_khuc:menh:05c | wave1a | NEUTRAL | FORTUNE | - | not opposite |
| P2M3:vu_khuc:menh:06a | wave1a | NEUTRAL | VOCATION | - | not opposite |
| P2M3:vu_khuc:menh:06b | wave1a | UNFAVOURABLE | STATUS/KIN/PROPERTY | 79/1141 | **ADDED** (R5 LIVE_PEER) |
| P2M3:vu_khuc:menh:07a | wave1a | FAVOURABLE | STATUS | - | not opposite |
| P2M3:vu_khuc:menh:07b | wave1a | UNFAVOURABLE | KIN/MARRIAGE/CHILDREN/MORALITY | - | opposite, domains disjoint |
| P2M3:vu_khuc:menh:08 | wave1a | FAVOURABLE | WEALTH/OFFICE | - | not opposite |
| P2M3:vu_khuc:menh:09 | wave1a | FAVOURABLE | WEALTH/OFFICE | - | not opposite |
| P2M3:vu_khuc:menh:10 | wave1a | FAVOURABLE | WEALTH/OFFICE | - | not opposite |
| P2M3:vu_khuc:menh:11 | wave1a | FAVOURABLE | WEALTH/OFFICE | - | not opposite |
| P2M3:vu_khuc:menh:12 | wave1a | FAVOURABLE | WEALTH/OFFICE | - | not opposite |
| P2M3:vu_khuc:menh:13 | wave1a | FAVOURABLE | WEALTH/OFFICE/STATUS | - | not opposite |
| P2M3:vu_khuc:menh:14 | wave1a | FAVOURABLE | FORTUNE/LONGEVITY/CHARACTER/STATUS | - | not opposite |
| P2M3:vu_khuc:menh:15a | wave1a | FAVOURABLE | FORTUNE/STATUS | - | not opposite |
| P2M3:vu_khuc:menh:15b | wave1a | UNFAVOURABLE | WEALTH | - | opposite, domains disjoint |
| P2M3:vu_khuc:menh:16a | wave1a | FAVOURABLE | CHARACTER | - | not opposite |
| P2M3:vu_khuc:menh:16b | wave1a | FAVOURABLE | WEALTH/STATUS | - | not opposite |
| P2M3:vu_khuc:menh:17 | wave1a | UNFAVOURABLE | CHARACTER/WEALTH/LONGEVITY/DEATH | - | opposite, domains disjoint |
| M3:menh:liem_trinh:02 | wave2b | UNFAVOURABLE | CHARACTER | - | opposite, domains disjoint |
| M3:menh:liem_trinh:03a | wave2b | FAVOURABLE | STATUS/OFFICE/VOCATION | - | not opposite |
| M3:menh:liem_trinh:03b | wave2b | FAVOURABLE | WEALTH/STATUS | - | not opposite |
| M3:menh:liem_trinh:04 | wave2b | FAVOURABLE | STATUS/OFFICE | - | not opposite |
| M3:menh:liem_trinh:05 | wave2b | UNFAVOURABLE | WELLBEING | - | opposite, domains disjoint |
| M3:menh:liem_trinh:06 | wave2b | UNFAVOURABLE | CHARACTER/MORALITY | - | opposite, domains disjoint |
| M3:menh:liem_trinh:07 | wave2b | UNFAVOURABLE | KIN/VOCATION | - | opposite, domains disjoint |
| M3:menh:liem_trinh:08a | wave2b | FAVOURABLE | STATUS/FORTUNE | - | not opposite |
| M3:menh:liem_trinh:08b | wave2b | FAVOURABLE | STATUS/FORTUNE | - | not opposite |
| M3:menh:liem_trinh:09 | wave2b | MIXED | WEALTH/FORTUNE | - | not opposite |
| M3:menh:liem_trinh:10a | wave2b | FAVOURABLE | STATUS/WEALTH | - | not opposite |
| M3:menh:liem_trinh:10b | wave2b | MIXED | FORTUNE/WELLBEING | - | not opposite |
| M3:menh:liem_trinh:11a | wave2b | UNFAVOURABLE | FORTUNE | - | opposite, domains disjoint |
| M3:menh:liem_trinh:11b | wave2b | UNFAVOURABLE | FORTUNE | - | opposite, domains disjoint |
| M3:menh:liem_trinh:12 | wave2b | FAVOURABLE | WEALTH/STATUS | - | not opposite |
| M3:menh:liem_trinh:13 | wave2b | UNFAVOURABLE | HEALTH | - | opposite, domains disjoint |
| M3:menh:liem_trinh:14a | wave2b | FAVOURABLE | STATUS | - | not opposite |
| M3:menh:liem_trinh:14b | wave2b | FAVOURABLE | STATUS | - | not opposite |
| M3:menh:liem_trinh:14c | wave2b | FAVOURABLE | CHARACTER/MARRIAGE/CHILDREN | - | not opposite |
| M3:menh:liem_trinh:15a | wave2b | FAVOURABLE | VOCATION/STATUS | - | not opposite |
| M3:menh:liem_trinh:15b | wave2b | FAVOURABLE | CHARACTER/FORTUNE | - | not opposite |
| M3:menh:liem_trinh:16 | wave2b | FAVOURABLE | STATUS/WEALTH | - | not opposite |
| M3:menh:liem_trinh:17 | wave2b | FAVOURABLE | FORTUNE | - | not opposite |
| M3:menh:liem_trinh:18 | wave2b | FAVOURABLE | STATUS | - | not opposite |
| M3:menh:liem_trinh:19 | wave2b | FAVOURABLE | STATUS | - | not opposite |
| M3:menh:liem_trinh:20 | wave2b | FAVOURABLE | STATUS | - | not opposite |
| M3:menh:liem_trinh:21 | wave2b | MIXED | FORTUNE | - | not opposite |
| M3:menh:liem_trinh:22 | wave2b | FAVOURABLE | STATUS/WEALTH | - | not opposite |
| M3:menh:liem_trinh:23 | wave2b | FAVOURABLE | STATUS/WEALTH | - | not opposite |
| M3:menh:liem_trinh:24 | wave2b | FAVOURABLE | STATUS/OFFICE/CHARACTER | - | not opposite |
| M3:menh:liem_trinh:25 | wave2b | UNFAVOURABLE | WEALTH/STATUS/WELLBEING | 105/1141 | **ADDED** (R5 LIVE_PEER) |
| M3:menh:liem_trinh:26a | wave2b | UNFAVOURABLE | HEALTH/FORTUNE | - | opposite, domains disjoint |
| M3:menh:liem_trinh:26b | wave2b | UNFAVOURABLE | LONGEVITY/DEATH | - | opposite, domains disjoint |
| M3:menh:liem_trinh:27 | wave2b | FAVOURABLE | STATUS/CHARACTER | - | not opposite |
| M3:menh:liem_trinh:28 | wave2b | UNFAVOURABLE | MORALITY/MARRIAGE/CHILDREN/STATUS | 0/1141 | opposite and overlapping, never co-live |
| M3W2:menh:tu_vi:17a | wave2d | FAVOURABLE | FORTUNE/WEALTH | - | not opposite |
| M3W2:menh:tu_vi:17b | wave2d | FAVOURABLE | STATUS/WEALTH | - | not opposite |
| M3W2:menh:tu_vi:18a | wave2d | FAVOURABLE | FORTUNE | - | not opposite |
| M3W2:menh:tu_vi:21 | wave2d | FAVOURABLE | STATUS/FORTUNE | - | not opposite |
| M3:menh:tu_vi:09 | wave2f | UNFAVOURABLE | STATUS/WEALTH | 0/1141 | opposite and overlapping, never co-live |
| M3:menh:tu_vi:19b | wave2f | UNFAVOURABLE | MORALITY | - | opposite, domains disjoint |
| CSI-v1-tu_vi-menh-01 | SPECS | FAVOURABLE | STATUS/WEALTH | - | not opposite |
| CSI-v1-tu_vi-menh-02 | SPECS | UNFAVOURABLE | STATUS/WEALTH | 0/1141 | opposite and overlapping, never co-live |
| CSI-v1-tu_vi-menh-03 | SPECS | FAVOURABLE | STATUS/WEALTH | - | not opposite |
| CSI-v1-tu_vi-menh-04 | SPECS | UNFAVOURABLE | FORTUNE/HEALTH | - | opposite, domains disjoint |
| CSI-v1-tu_vi-menh-05 | SPECS | MIXED | STATUS/WEALTH | - | not opposite |
| CSI-v1-tu_vi-menh-06 | SPECS | FAVOURABLE | STATUS/WEALTH | - | not opposite |
| CSI-v1-tu_vi-menh-07 | SPECS | FAVOURABLE | STATUS/WEALTH | - | not opposite |
| CSI-v1-tu_vi-menh-08 | SPECS | FAVOURABLE | STATUS/WEALTH | - | not opposite |
| CSI-v1-tu_vi-menh-09 | SPECS | FAVOURABLE | STATUS/WEALTH | - | not opposite |
| CSI-v1-tu_vi-menh-10 | SPECS | FAVOURABLE | STATUS | - | not opposite |
| CSI-v1-tu_vi-menh-11 | SPECS | UNFAVOURABLE | STATUS | 0/1141 | opposite and overlapping, never co-live |
| CSI-v1-tu_vi-menh-12 | SPECS | UNFAVOURABLE | STATUS | 187/1141 | **ADDED** (R5 LIVE_PEER) |
| CSI-v1-tu_vi-menh-13 | SPECS | FAVOURABLE | STATUS/WEALTH | - | not opposite |
| CSI-v1-tu_vi-menh-14 | SPECS | FAVOURABLE | WEALTH | - | not opposite |
| CSI-v1-tu_vi-menh-15 | SPECS | FAVOURABLE | KIN | - | not opposite |
| CSI-v1-tu_vi-menh-16 | SPECS | UNFAVOURABLE | VOCATION/FATE | - | opposite, domains disjoint |
| CSI-v1-tu_vi-menh-17 | SPECS | UNFAVOURABLE | DEATH | - | opposite, domains disjoint |
| CSI-v1-tu_vi-menh-18 | SPECS | MIXED | STATUS/WEALTH | - | not opposite |
| CSI-v1-tu_vi-menh-19 | SPECS | UNFAVOURABLE | MORALITY | - | opposite, domains disjoint |
| CSI-v1-tu_vi-menh-20 | SPECS | UNFAVOURABLE | STATUS/CHARACTER | 0/1141 | opposite and overlapping, never co-live |
| CSI-v1-tu_vi-menh-21 | SPECS | FAVOURABLE | STATUS/WEALTH | - | not opposite |
| CSI-v1-tu_vi-menh-22 | SPECS | FAVOURABLE | STATUS | - | not opposite |
| CSI-v1-tu_vi-menh-23 | SPECS | FAVOURABLE | STATUS/WEALTH | - | not opposite |
| CSI-v1-tu_vi-menh-24 | SPECS | FAVOURABLE | STATUS/WEALTH | - | not opposite |
| CSI-v1-tu_vi-menh-25 | SPECS | FAVOURABLE | STATUS/WEALTH | - | not opposite |
| CSI-v1-tu_vi-menh-26 | SPECS | FAVOURABLE | STATUS/WEALTH | - | not opposite |
| CSI-v2-tu_vi-menh-01 | SPECS | UNFAVOURABLE | WEALTH/STATUS | 0/1141 | opposite and overlapping, never co-live |

#### thien_phu:06a: 2426 pool charts where the condition holds

Co-host distribution (seat:other main stars, charts): Dậu:- 762; Sửu:- 1028; Tị:- 636. No co-host star: the host stands alone on every seat where the condition holds.

No candidate peers (no co-host cell).

#### thien_phu:06b: 2178 pool charts where the condition holds

Co-host distribution (seat:other main stars, charts): Dậu:- 473; Hợi:- 555; Mão:- 503; Mùi:- 457; Thìn:liem_trinh 190. Co-host stars: liem_trinh.

| Peer P | Source | Valence | Domains | Co-live | Decision |
| --- | --- | --- | --- | ---: | --- |
| M3:menh:liem_trinh:02 | wave2b | UNFAVOURABLE | CHARACTER | - | not opposite |
| M3:menh:liem_trinh:03a | wave2b | FAVOURABLE | STATUS/OFFICE/VOCATION | 190/2178 | **ADDED** (R5 LIVE_PEER) |
| M3:menh:liem_trinh:03b | wave2b | FAVOURABLE | WEALTH/STATUS | 190/2178 | NOT ADDED: co-live only through the D-3 guard (Tứ Hóa operand UNRESOLVED); live on no Thìn chart under any complete D-3 profile (188 charts x 5 profiles), so not a reachable LIVE_PEER |
| M3:menh:liem_trinh:04 | wave2b | FAVOURABLE | STATUS/OFFICE | 190/2178 | **ADDED** (R5 LIVE_PEER) |
| M3:menh:liem_trinh:05 | wave2b | UNFAVOURABLE | WELLBEING | - | not opposite |
| M3:menh:liem_trinh:06 | wave2b | UNFAVOURABLE | CHARACTER/MORALITY | - | not opposite |
| M3:menh:liem_trinh:07 | wave2b | UNFAVOURABLE | KIN/VOCATION | - | not opposite |
| M3:menh:liem_trinh:08a | wave2b | FAVOURABLE | STATUS/FORTUNE | 0/2178 | opposite and overlapping, never co-live |
| M3:menh:liem_trinh:08b | wave2b | FAVOURABLE | STATUS/FORTUNE | 0/2178 | opposite and overlapping, never co-live |
| M3:menh:liem_trinh:09 | wave2b | MIXED | WEALTH/FORTUNE | - | not opposite |
| M3:menh:liem_trinh:10a | wave2b | FAVOURABLE | STATUS/WEALTH | 110/2178 | **ADDED** (R5 LIVE_PEER) |
| M3:menh:liem_trinh:10b | wave2b | MIXED | FORTUNE/WELLBEING | - | not opposite |
| M3:menh:liem_trinh:11a | wave2b | UNFAVOURABLE | FORTUNE | - | not opposite |
| M3:menh:liem_trinh:11b | wave2b | UNFAVOURABLE | FORTUNE | - | not opposite |
| M3:menh:liem_trinh:12 | wave2b | FAVOURABLE | WEALTH/STATUS | 0/2178 | opposite and overlapping, never co-live |
| M3:menh:liem_trinh:13 | wave2b | UNFAVOURABLE | HEALTH | - | not opposite |
| M3:menh:liem_trinh:14a | wave2b | FAVOURABLE | STATUS | 98/2178 | **ADDED** (R5 LIVE_PEER) |
| M3:menh:liem_trinh:14b | wave2b | FAVOURABLE | STATUS | 98/2178 | **ADDED** (R5 LIVE_PEER) |
| M3:menh:liem_trinh:14c | wave2b | FAVOURABLE | CHARACTER/MARRIAGE/CHILDREN | - | opposite, domains disjoint |
| M3:menh:liem_trinh:15a | wave2b | FAVOURABLE | VOCATION/STATUS | 190/2178 | **ADDED** (R5 LIVE_PEER) |
| M3:menh:liem_trinh:15b | wave2b | FAVOURABLE | CHARACTER/FORTUNE | 0/2178 | opposite and overlapping, never co-live |
| M3:menh:liem_trinh:16 | wave2b | FAVOURABLE | STATUS/WEALTH | 0/2178 | opposite and overlapping, never co-live |
| M3:menh:liem_trinh:17 | wave2b | FAVOURABLE | FORTUNE | 0/2178 | opposite and overlapping, never co-live |
| M3:menh:liem_trinh:18 | wave2b | FAVOURABLE | STATUS | 0/2178 | opposite and overlapping, never co-live |
| M3:menh:liem_trinh:19 | wave2b | FAVOURABLE | STATUS | 0/2178 | opposite and overlapping, never co-live |
| M3:menh:liem_trinh:20 | wave2b | FAVOURABLE | STATUS | 0/2178 | opposite and overlapping, never co-live |
| M3:menh:liem_trinh:21 | wave2b | MIXED | FORTUNE | - | not opposite |
| M3:menh:liem_trinh:22 | wave2b | FAVOURABLE | STATUS/WEALTH | 190/2178 | **ADDED** (R5 LIVE_PEER) |
| M3:menh:liem_trinh:23 | wave2b | FAVOURABLE | STATUS/WEALTH | 0/2178 | opposite and overlapping, never co-live |
| M3:menh:liem_trinh:24 | wave2b | FAVOURABLE | STATUS/OFFICE/CHARACTER | 92/2178 | **ADDED** (R5 LIVE_PEER) |
| M3:menh:liem_trinh:25 | wave2b | UNFAVOURABLE | WEALTH/STATUS/WELLBEING | - | not opposite |
| M3:menh:liem_trinh:26a | wave2b | UNFAVOURABLE | HEALTH/FORTUNE | - | not opposite |
| M3:menh:liem_trinh:26b | wave2b | UNFAVOURABLE | LONGEVITY/DEATH | - | not opposite |
| M3:menh:liem_trinh:27 | wave2b | FAVOURABLE | STATUS/CHARACTER | 98/2178 | **ADDED** (R5 LIVE_PEER) |
| M3:menh:liem_trinh:28 | wave2b | UNFAVOURABLE | MORALITY/MARRIAGE/CHILDREN/STATUS | - | not opposite |


## Method

1. **All operands are SOURCE_STATED.** No convention, alternative, brightness, Tứ Hóa or body-palace operand. The validator rejects any unit with a convention, an alternative, an exclusion, a placeholder or a non-SOURCE_STATED node, and any READY unit with a blocker.
2. **Expected results are authored from the trees and relations (contract §7.1)**, not read back from the evaluator.
   - `tools/search-witnesses.mjs` states, for each witness, the chart facts it needs, the expected result and the live peers (derived from the relation list and the literal conditions), and a `why`.
   - It searches the 496+ wave witness corpus casts first (the wave 1a/1b/2a/2b/2c/2d/2e packets), then a seeded pool of birth inputs (mulberry32, seed 20261102, years 1940–2024, COMPUTED calendar certainty only).
   - `verify-witnesses.mjs` then compares the evaluator with the authored expectation and the authored live-peer set. Every expectation held; none was changed to fit.
3. **Witnesses.** 51 in total: 9 POSITIVE, 15 NEGATIVE, 27 CONTESTED. Every unit has at least one POSITIVE and three NEGATIVE witnesses, including one with the host absent. The CONTESTED witnesses cover each distinct LIVE_PEER of the unit (Lộc Tồn at Tí; male verses; sát in the zone; Địa Không/Địa Kiếp in Mệnh on a male chart; the Thìn Liêm Phủ rows; the female prose; wave 2d 16b; the Mùi row; and each R5 co-host peer). Placements are production-engine output (F-01).
4. **Production oracle.** The research evaluator is checked against `verifyP2Wave2` (family `wave2f`): an external CSI peer is live unless its literal condition is NO_MATCH; a wave 2d peer is live when its intrinsic result is APPLIES or UNRESOLVED.

## Results

- 5 units, all **READY**, all allowlisted in `registerWave2.mjs` (private positive-eligible; publication stays WITHHELD).
- 51 witnesses; the research oracle reproduces 51 of 51, and the production runtime reproduces them with 0 premise problems.
- In production all five units are **VERIFIED**: each has a premise-clean passing APPLIES witness and a passing DOES_NOT_APPLY witness. Wave 2 coverage becomes 9 VERIFIED, 1 PARTIAL, 229 BLOCKED_OUTCOMES_VERIFIED.
- Sex: `tu_vi:19b` reads sex directly, and `tu_vi:09` and `thien_phu:06b` read it through sex-gated LIVE_PEERs. With sex unknown they become UNRESOLVED or CONTESTED, never APPLIES (a synthetic control in `interpretationV3Wave2.test.mjs`).

## Engineering handoff

- **Registration.** Wave 2 family `wave2f` (`backend/src/knowledge/semantics/interpretationV3/wave2Sources.js`); its convention registry is the wave 2d local registry. `wave2-registry-pins.v1.json` is regenerated by `registerWave2.mjs --write` (239 units, 10 positive-eligible). `p2Wave2Verification.js` uses this packet's `factProblems` for the premise checks.
- **Domain contracts.** The five units are not in `domainContracts/m3Units.js` (they are not domain-contract units), but they have wave 2d domain-contract units as LIVE_PEERs. In the simulated open gate their peer rows can differ, so `domainContracts.integration.test.mjs` compares these rows with the peer results masked, and the Rule E result recomputed.
- **Deployment packaging.** `deploy/backend.Dockerfile` lists the Wave 2 packets the runtime loads (every file in `wave2-registry-pins.v1.json`). `wave2f-units.json` is a pinned file that the image needs: `deploy/backend.Dockerfile` copies it, `.dockerignore` re-includes it and `starRuntimePackaging.test.mjs` pins its exact path. Docker builds were not run (Docker is deferred by the owner directive of 2026-11-02).

## Limitations

- **One witness family.** J2 is the only encoded source and it is not print-authenticated. There is no human or expert review and no independent AI review of this packet yet.
- **Disclosure (review MEDIUM).** DSP-58, DSP-59, DSP-64 and DSP-12 are listed in the disputes of thien_phu:05 and :06a (DSP-58 in tu_vi:19b): they act only inside the LIVE_PEER trees and never on an APPLIES chart. The research evaluator reports decisive conventions on the unit's own nodes only, so it does not report a convention that sits inside a peer tree. This is a limitation.
- **Recorded difference from SPECS.** SPECS files -01/-02/-03 as menh_branch_table and applies EX-4. This packet treats J2:237 as prose (as pha_quan:05 and wave 2e do) and keeps every exclusion arm as a LIVE_PEER.
- **R5 sweep scope.** The co-live counts are taken over the seeded pool and the wave corpus (not an exhaustive enumeration, except the male `thien_phu:05` APPLIES check), and they evaluate every peer's literal condition. A wave 2b peer (a relation `right`) is live in production by its intrinsic result (condition and exclusion), which can differ from the literal condition on a chart; the 51 witnesses agree with the production runtime. Peers of stars that do not share Mệnh with the host on any chart of the unit are out of scope by rule.
- **AI rulings.** RELATION_RULE R1–R5 are AI rulings by the research lead. They add no relation that weakens a recorded one, but they are not owner decisions.
- **Expected results are engine-reproduced, not independent goldens.** The engine placements (F-01) are production output.
- **Rights.** The JSON quotes J2 clauses literally, as the earlier waves do. This is not a rights clearance.
- **Policy.** OD-INTERP-01/02 apply. The unfavourable moral and fortune readings (為臣失義, 不貴，先大後小，有始無終, 不耐久) are kept whole, attributed to J2, and are traditional images, never predictions.
