# Mệnh next-cohort assessment (after the 17 verified units)

**Date:** 2026-11-01. **Base:** `main` `e55e0d5b`.
**Author:** Claude (claude-opus-5-5), AI domain research lead (Lead C4). This is not a human, expert or owner decision, and it is not a release.
- `method: NONE`, `releaseAuthority: NONE`, `scope: RESEARCH_ONLY`. No adoption record, no pin.
- No unit, frozen packet, allowlist or release artifact is changed. **0 units are newly VERIFIED by this packet.**

**Question.** Which authored or compiled Mệnh units that are not yet VERIFIED could legitimately reach READY and VERIFIED most cheaply? Which need research only, and which need an owner decision?

## Files

| File | Kind |
| --- | --- |
| [assessment.json](assessment.json) | Ranked candidates, research-open units, simulated decision unlocks, decision requests (none adopted) and a note for the release lead |
| [validate-assessment.mjs](validate-assessment.mjs), [validate-assessment.test.mjs](validate-assessment.test.mjs) | Research CI; details below |

The validator checks:
- every unit fact against the frozen packets;
- every withheld reason against `wave2-registry-pins.v1.json`;
- that each partial unit has exactly one LIVE_PEER;
- that B19D19 is still open;
- that each unlock list equals the committed coverage simulation exactly;
- that the screen is complete: every non-verified Mệnh unit with no D-* blocker group is assessed exactly once (30 units);
- that no adoption record exists.

The tests include tamper checks.

```sh
node docs/knowledge/research/v3-m3-menh-next-cohort-assessment/validate-assessment.mjs
node --test docs/knowledge/research/v3-m3-menh-next-cohort-assessment/validate-assessment.test.mjs
```

## Result: no unit can reach VERIFIED through research alone

The screen covers all 30 non-verified Mệnh units in the [coverage JSON](../../../planning/MENH_14_STAR_COVERAGE_2026-11.json) that have no D-* blocker group: 6 ranked candidates and 24 research-open units. Every other non-verified unit needs a domain decision (§ Decision unlocks).

| Rank | Unit | Blocker | Cheapest legitimate unlock |
| ---: | --- | --- | --- |
| 1 | `M3:menh:thien_dong:04a` (J2:201 若在亥地庚生人下局, unfavourable) | B19D19, a source variant (STILL_UNRESOLVED) | Owner ruling **DR-B19D19-LAYER**, or a human re-read of W1 plus an authored gloss. Then a reviewed successor unit, an allowlist entry and editorial disclosures. Its existing witnesses would make it VERIFIED. |
| 2 | `P2M3:pha_quan:menh:23` (partial) | Rule E LIVE_PEER `:24a`, which makes it CONTESTED by construction | **DR-RULE-E-23-24A** together with D-8a S1+S2 |
| 3 | `P2M3:vu_khuc:menh:16a` (partial) | Rule E LIVE_PEER `:17` at a co-hosted seat | D-8a co-host reading REPLACE or DIRECTIONAL alone; under ADD, also **DR-RULE-E-16A-17** |
| 4 | `M3:menh:liem_trinh:15b` (partial) | Rule E LIVE_PEER `:02` at a co-hosted seat | As rank 3, with **DR-RULE-E-15B-02** under ADD |
| 5 | `M3:menh:liem_trinh:05` (READY, withheld by integration review) | The scope of 其惡 in 15b is unstated, and 15b is live on the same charts with no relation recorded | A reviewed **relation sweep of J2:219** (research class) plus a new relation-successor mechanism (engineering) |
| 6 | `M3:menh:thien_luong:06b` (READY, withheld) | A D-1 brightness conflict (Hợi 陷) and a D-8 attachment question | D-1 with a real R6 approval, plus a relation successor |

### 1. `thien_dong:04a` and B19D19: narrowed, not resolved

Evidence already in the repository:
- In the identified Ming print W1 (內閣文庫 子060-0001), the **prose layer** reads **亥** and the **Q&A layer** reads **酉**. Every AI reading pass agrees on 亥. On 酉, one blind pass read 巳 from a cropped leaf. Sources: [DONG_BRANCH_VARIANT](../independent-source-research-claude/DONG_BRANCH_VARIANT.md); [WITNESS_DEPENDENCY_MATRIX](../evidence-integration/WITNESS_DEPENDENCY_MATRIX.md), row B19D19; `batch37Observation` in `dispositions.json`. Any copying error therefore predates W1, and 亥 is not an extraction artefact of B3's text.
- V1 (p.28) omits the 六庚 condition. T1 (p.62) states a separate Tỵ/Hợi + Đinh, Canh rule (a different profile). T1 is held only as a hash, so it cannot serve as a gloss.
- **Still open:** whether the layers state one rule, two compatible rules, or one corrupt reading. All W1 readings are AI-only (READ-NOT-INDEPENDENT). None is human verification or authentication. The disposition's `nextAction` asks for a human reading of 冊1 f.20 and f.95 and an authored gloss linking the layers, and neither exists.

**Independent review.** A fresh Opus domain reviewer was given the sources and the unit, not this conclusion. Its verdict was **NOT_JUSTIFIED** for READY:
- No READY unit carries an open dispute on one of its own operands.
- The packet's own rule is "READY only if B19D19 is closed in favour of 亥".
- A READY 04a would show 下局 on Hợi/Canh charts and nothing on Dậu/Canh charts. Without a recorded rule for reporting both, that silently picks a side (policy §3 SOURCE_DISPUTED, §5).

The reviewer found no CRITICAL or HIGH defect in the encoding. Its MEDIUM finding (no Vietnamese dispute disclosure) is an obligation of DR-B19D19-LAYER, along with the following:
- **04b:** 04a's clause continues into 04b (更遇羊陀火鈴…, not verified). The display must not imply that the adverse continuation does not apply.
- **13b:** the favourable SHOWN_TOGETHER peer 13b is shown as not yet determinable, not as absent.

04a stays ENCODABLE_PENDING_RESEARCH.

### 2–4. The three partial units are not witness gaps

Earlier records ([coverage §3](../../../planning/MENH_14_STAR_COVERAGE_2026-11.md)) described these units as lacking a positive witness. That is not the cause. Each has exactly one LIVE_PEER, and its condition ("host in Mệnh and (solo host, or unresolved formation)") holds or is unresolved on **every** chart where the unit applies. The runtime treats an APPLIES or UNRESOLVED peer as live (`peers.js`), so every positive is CONTESTED. No witness successor can change that, and every simulated decision set leaves all three unverified.

- **`pha_quan:23`.** Phá Quân is solo at Tí/Ngọ. D-8a S1+S2 makes 24a determinate there, but 23 then still needs a Rule E ruling, because 24a would APPLY.
- **`vu_khuc:16a`, `liem_trinh:15b`.** The peer sits at a co-hosted seat (Vũ Khúc + Thiên Phủ, Liêm Trinh + Thiên Tướng at Tí/Ngọ). D-8a S1+S2 covers solo charts only. Under the open D-8a co-host reading:
  - REPLACE or DIRECTIONAL would make the host-level peer DOES_NOT_APPLY there, so no Rule E ruling would be needed. This comes from the reviewer's analysis and was not simulated.
  - ADD would still need the DR ruling.
- **15b names no clause.** The packet records it as a mitigation of unstated scope. The scope of 其惡 (02, 05, 09, 13 …) is part of DR-RULE-E-15B-02 and is not ruled here.
- **Polarity guard (OD-INTERP-02).** A favourable reading is never released while its unfavourable peer is UNRESOLVED on the same chart. 17's 壽夭或兇亡 is a traditional symbolic image, never a certain mortality prediction.
- **Wave practice differs.** This is reported, not resolved. Wave 2e's README calls generic openings non-peers of specific seat clauses. Wave 1a (23~24a) and wave 2b (15b~02, 24~02) record them as LIVE_PEERs.

### 5. `liem_trinh:05` and the J2:219 relations

A second independent Opus domain review was asked how to treat 15b~05 and preferred a research successor relation. The relation would be `qualifies`, LIVE_PEER, with status UNRESOLVED:
- The scope of 其惡 is unstated.
- Neither an exclusion nor a mitigation is ruled.
- Domain tags do not decide the scope.

05's positive witness (Mùi, with no Thiên Tướng) would keep APPLIES. The same review found the defect class still open on the entry:
- 15b~09;
- 15b~13;
- 14b (雖惡殺沖破不為下局, an unscoped mitigation), which is live on every female 05 chart;
- the cross-entry `thien_tuong:04c` (天相又能化廉貞之惡), which needs a literal absence guard.

Clearing the withheld reason honestly takes the whole sweep, plus a relation-successor mechanism that frozen Wave 2 packets do not have (`wave2-overlay-successors` covers reconciliation overlays only). This PR therefore records the sweep and does not implement it.

**Note for the release lead.** `liem_trinh:09` (六丙…橫發橫破不耐久) is already allowlisted and verified. It shares 15b's positive witness cast (Tí, Bính), and 15b (能化其惡) is live with it on every Tí/Ngọ Bính chart with no relation recorded. The independent review rated this HIGH. Its editorial review should decide whether that co-live mitigation must be disclosed (`notesForReleaseLead`).

### Research-open units that are not cheap (24)

- **A reading or set ruling** (`RU.READING_OPEN`, `RU.UNDEFINED_SET`, `RU.MARKER`). Defining 吉星, 同行 or 生鄉 is a convention, which is a D-8-class adoption.
- **A new predicate:**
  - `body_palace` for `thai_duong:04a`/`04b` and `thai_am:03a` (the in-or-met-by reading is also open);
  - `birth_year_branch` for `thai_duong:05a`/`05b` (the 申 hour reading is an open alternative).
- **A chart input that does not exist:** the birthplace region, for `vu_khuc:05b`/`05c`.
- **Other:**
  - `pha_quan:04c` is an engineering migration;
  - `thien_dong:05b` waits on the deferred P1 ruling DSP-66.

## Decision unlocks (simulation only, `SIMULATED_ADOPTION_TEST_ONLY`)

Copied from the committed coverage observation and checked exactly by the validator. Hypothetical; no unit is lifted in production.

| Decision (statements) | Newly verified Mệnh units |
| --- | --- |
| D-8a `M3-DFR-D8A/1` S1+S2 | 11: `pha_quan` `02` `03` `24a`; `vu_khuc:02`; `cu_mon:08d`; `thien_tuong:02`; `thien_luong` `02` `07a`; `that_sat:19`; `thai_am:02`; `tham_lang:05a` |
| D-8 `M3-DFR-D8/1` S1+S2 (D8-REG) | 11: `cu_mon:20`; `thien_tuong` `03` `15a` `15b` `17`; `thien_co` `03a` `03c`; `thien_luong:04`; `liem_trinh:04`; `that_sat:04`; `thai_am:13a` |
| D-8 S3 (D8-L-AGREE/2) | 3: `liem_trinh:08b`; `thai_am` `05c` `05d` |
| D-8 S1+S2+S3 | `vu_khuc:04b` |
| D-3 L-10 (S1, S2, S4) + D-8 S1+S2 | `liem_trinh` `11b` `13` |
| D-1/D-6 S2 (DN-COMBINED) + D-8 S3 | `thai_duong:04d` |

**Thiên Đồng.** The 25 wave 2e units are outside `domainContracts/m3Units.js`, so no simulation covers them. Their wave-local conventions are not among D8-REG's 11 ids, so the packaged D-8 would lift none of them. `thien_dong:11` is blocked only by D-1 (seat label), and `thien_dong:17` only by M3W2A-EX-DOMAIN.

## Owner decision requests (none adopted)

The exact statements, options and obligations are in `assessment.json` → `decisionRequests`. Adoption would follow the AGENTS.md owner procedure. These rulings would also need a contract or mechanism, since none exists.
- **DR-B19D19-LAYER.** Each layer is encoded as written and attributed to its own layer (the prose 庚/亥 and the Q&A 六庚/酉). Neither is corrected or preferred, and B19D19 stays open and disclosed. Unlocks `thien_dong:04a`.
- **DR-RULE-E-23-24A.** Keep the LIVE_PEER, or let the seat-specific verse govern at Tí/Ngọ, together with D-8a. Unlocks `pha_quan:23`.
- **DR-RULE-E-16A-17, DR-RULE-E-15B-02.** Needed only if the D-8a co-host reading adopted is ADD.

## Recommended next cohort

- **Without a decision:** none. Once C3 releases the remaining 10 verified units, no further Mệnh unit can reach VERIFIED by research alone on this base. The nearest research-class step is the J2:219 relation sweep (rank 5), and it also needs an engineering mechanism.
- **Highest yield:** D-8a S1+S2. It adds 11 verified units in 8 cells and 3 new stars (Thiên Lương, Thất Sát, Tham Lang). Release cell by cell with each cell's other verified units, never as a polarity selection.
- **Smallest single step:** DR-B19D19-LAYER. One ruling, then a successor unit, an allowlist entry and the disclosures above, would give Thiên Đồng its first verified Mệnh unit, which is unfavourable.

## Limitations

- The simulation is hypothetical and comes from the committed coverage observation; it was not re-run here.
- The REPLACE/DIRECTIONAL effect on ranks 3–4 comes from review analysis, not simulation.
- All W1 readings are AI readings. No source is authenticated, and no rights are cleared.
- The decision requests are AI recommendations. They are not adoption.
