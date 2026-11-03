# Mệnh cohort A: decision packet for Thiên Đồng, Tham Lang, Thiên Lương and Thất Sát

**Date:** 2026-11-02. **Base:** `main` `ac22e184` (23 V3 records released, 6 of 14 Mệnh stars, ledger v7).

**Author:** Claude (claude-opus-5-5), AI domain research lead (Lead A). This is not a human, expert or owner decision.
- `method: NONE`, `releaseAuthority: NONE`, `scope: RESEARCH_ONLY`, `adopts: false`, `changesUnits: false`.
- It releases nothing. It writes no adoption record, pin, allowlist entry or editorial text.
- Lead B covers Tử Vi, Thiên Cơ, Thái Dương and Thiên Phủ. Nothing of theirs is touched.

## Question and answer

**Question.** Can any Mệnh unit of these four stars legitimately reach READY + VERIFIED, and be released, without an unadopted owner decision? That includes encoding a source clause that no unit encodes yet.

**Answer: no, for all four stars on this base.**
1. **Nothing is left to encode in J2.** Every natal character of the four J2 entries is already the clause of a frozen wave unit or a STAR_IDENTITY clause. The one exception is J2:274's shared row context, which is carried by units 08a and 08b. Only headings and the 入限 lines are left over, and those are recorded as `notAuthored`. The validator recomputes this from the clause strings, not from plan segments.
2. **No other held source can be encoded under current rules** (`nonJ2Sources`):
   - The QA (諸星問答論) excerpts are unregistered and context-only. The Thiên Đồng QA clause is the other side of B19D19 itself.
   - J3 is an unregistered edition.
   - T1 is held only as a hash and is a separate profile.
   - V1 is a dependent translation.
3. **Every encoded unit is blocked.** Each carries an unadopted decision (D-1, D-3, D-8, D-8a), a wave-local D-8 convention, a source dispute or a research blocker. The one exception is `thien_luong:06b`, the only READY unit. It is held by an integration review because of two questions within its own entry. An AI relation ruling is possible, but the only text-supported one keeps it CONTESTED (LIVE_PEER, UNRESOLVED); exempting it is an owner choice (see below). **0 of the 102 units** in the four cells is gate-closed verified, and none is positive-allowlisted. The validator checks that every unit with at most one blocker is assessed.

## Per star

| Star | Units | Status | Exact blocker | Cheapest unlock |
| --- | ---: | --- | --- | --- |
| Thiên Đồng | 25 | blocked, owner ruling | `04a` (若在亥地庚生人下局, the only unit with no convention) is held by **B19D19** (STILL_UNRESOLVED). The only non-owner route is a human reading of the W1 folios plus an authored gloss; neither exists, and an AI reading is not a substitute. Wave 2e is not a domain-contract packet, so no packaged decision lifts any of its units. | **DR-B19D19-LAYER** (defined in #350) → `04a`; DR-A-EX-DOMAIN → `17` |
| Tham Lang | 27 | blocked, owner decision | `05a` (女命平常) needs only **D-8a**. `05b`, `10` and `17` need only D-1, which also needs a real R6 profile approval. | **D-8a S1+S2** → `05a` |
| Thiên Lương | 23 | blocked, owner decision | `02` and `07a` need only **D-8a**; `04` needs only D8-REG. `06b` (六壬生人，亥卯未宮安命者，富貴雙全) is READY but withheld. Two questions hold it: whether 要入廟方富貴 / 陷地…破局 qualify it, and whether it attaches to 逢天機耗殺清閑. | **D-8a S1+S2** → `02`, `07a`; **D-8 S1+S2** → `04`; **DR-A-RULE-E-06B** → `06b` |
| Thất Sát | 27 | blocked, owner decision | `19` needs only **D-8a**; `04` needs only D8-REG; `17a` needs only D-1. The convention-free clauses `08a` (辰宮安命六庚生人吉利) and `16a` (七殺寅申子午宮，四夷拱手服英雄) are held only by the wave-local M3W2B-EX-DOMAIN arm question. `02` is lifted by D-8a but stays CONTESTED through its live peer `03a`, which needs D-1. | **D-8a S1+S2** → `19`; **D-8 S1+S2** → `04`; DR-A-EX-DOMAIN → `08a`, `16a` |

## Decision requests (none adopted)

| Request | Owner instruction form | Unlocks, simulated and verified (positive / negative witness) |
| --- | --- | --- |
| `DR-A-D8A`: MDC-D8A/1, S1 and S2 | `ADOPT M3-DFR-D8A/1 at <full reviewedCommit>: S1, S2.` | `tham_lang:05a` (2011-09-18 h22 F / 1975-12-21 h8 M); `thien_luong:02` (2020-09-18 h8 F / 1972-12-16 h20 F); `thien_luong:07a` (2020-09-18 h8 F / 2017-09-21 h4 M); `that_sat:19` (1978-12-28 h16 F / 1982-09-18 h9 M). `that_sat:02` is lifted but not verified. |
| `DR-A-D8-REG`: MDC-D8/1, S1 and S2 | `ADOPT M3-DFR-D8/1 at <full reviewedCommit>: S1, S2.` (S3 and S4 are the owner's call, in the same record) | `thien_luong:04` (1981-10-12 h14 F / 1961-02-11 h6 F); `that_sat:04` (1965-11-24 h7 M / 2027-12-12 h2 M) |
| `DR-B19D19-LAYER` (#350, restated by reference) | owner domain ruling | `thien_dong:04a`: committed literals APPLIES (2000-02-23 h5 F) and DOES_NOT_APPLY (2016-09-11 h20 F; host absent 2020-07-22 h15 F; Dậu/Canh 2020-09-14 h21 M). Never simulated. |

| `DR-A-RULE-E-06B` (new, proposed) | owner Rule E and attachment ruling on J2:332 | `thien_luong:06b`: committed literals APPLIES (2012-10-24 h14 F, Mão, Nhâm) and DOES_NOT_APPLY (1981-10-12 h14 F). Convention-free, so the existing /2 contract could serve it. Never simulated. |
| `DR-A-EX-DOMAIN` (new, proposed) | a new versioned contract for the wave-local arm conventions M3W2B-EX-DOMAIN and M3W2A-EX-DOMAIN (c) | `that_sat:08a` (1970-04-25 h23 M / 1982-09-18 h9 M); `that_sat:16a` (1974-11-20 h5 M / 1994-03-24 h8 M); `thien_dong:17` (1996-01-14 h0 F / 1978-08-06 h4 M). Never simulated. |

**Why 06b is not unlocked by research here.** An independent Opus review argued that 06b could verify on Mão or Mùi charts, which J2:335/337 grade 入廟, wherever 05b does not apply. This packet does not take that route, for two reasons:
- Reading Mão/Mùi as 入廟 from the J2 table is a brightness reading. That is D-1: the SOURCE_BOUND_W2 projection is never decisive.
- 要入廟方富貴 (05a) restricts exactly 06b's domain (富貴). Under the policy, a reading is not served while a related reading of the same palace and star may apply. So the fail-closed ruling, 06b~05a as LIVE_PEER and UNRESOLVED, is the only one the text supports, and 05a is UNRESOLVED on every chart while D-1 is closed.
- The decision-only route is long. It needs D-1 with R6, D-8a S1, the 341-reading disposition, a relation successor and the attachment ruling, and it verifies only on solo-host Mùi charts.
- **Discrepancy.** The hold string in `registerWave2.mjs` says "Hợi is a 陷 seat in J2", but J2 has no Thiên Lương Tị/Hợi row. The packet records this (`holdTextDiscrepancy`) and does not edit it.

The dissent is recorded in `stars[thien_luong].reviewDissent`, with its casts (1962-03-25 h0 M, 1962-03-07 h16 F). On 06b's own positive chart, 05b is UNRESOLVED.

**Simulation.** The simulation was re-run on this base (`menhCoverageAudit.mjs simulate SIMULATED_ALL`, about 7 minutes) and reduced to the four cells in [simulation-observation.json](simulation-observation.json).
- It reproduces the committed coverage observation unit by unit.
- It is SIMULATED_ADOPTION_TEST_ONLY: it is not adoption, and it says nothing about production.
- Every simulated positive is `APPLIES_UNDER_CONVENTION`.

## What adoption alone would not do

These are engineering prerequisites. The packet records them; it does not do them.

1. **The published executor has no domain authority.** `v3Execution.js` evaluates through `evaluateP2CrossWaveCells` without it, and domain-contract evaluation is reachable only from scripts today. A reviewed runtime PR must pass a trusted-base capability into the public path. Without it, an adopted D-8a or D-8 changes no public output.
2. **The public runtime serves only convention-free `APPLIES`** (`v3Runtime.js`). Every D-8a and D-8 lift is `APPLIES_UNDER_CONVENTION`. Serving those results needs an independently reviewed typed disclosure contract ("theo quy ước của B3").
3. **Thiên Đồng `04a` and Thiên Lương `06b` would be convention-free.** After their rulings they still need several steps:
   - a reviewed READY successor (for `04a`, in a new packet with a fresh domain review) or a relation successor (for `06b`);
   - Wave 2 registration or an allowlist move, with re-pinned registry pins;
   - for `04a`, retiring the frozen wave 2e `04a` from cell projections;
   - an editorial cohort, `V3_WAVE_COHORTS` / `WAVE_UNIT_IDS` entries, a fresh registered AI editorial verification and the release builder.

   Their positives are `APPLIES`, so they are the only paths that need no new public contract or domain-authority wiring. The other routes need both: D-8a, D8-REG, and DR-A-EX-DOMAIN unless it is ruled as the reading.

## Polarity risk (OD-INTERP-02)

[cell-scan.json](cell-scan.json) runs every unit of the cell, gate closed, on each unlock's positive chart. On each of those charts, unfavourable or mixed units of the same cell stay UNRESOLVED; they are listed in `cellScanTargets[].adverseNotDeterminable` and checked exactly:
- **Thiên Lương:** `05b` 陷地遇火羊破局，則下賤孤寡夭折 and `07c` 陷地加殺傷夫克子又淫賤, next to the favourable `02` (有壽) and the neutral `07a`.
- **Tham Lang:** `02c`, `03`, `05b`, `05c` and `17`, next to the neutral `05a`. `05a` and `05b` are one sentence: 女命平常，若居陷地傷夫克子且不正，大多為娼婢.
- **Thất Sát:** `02`, `05`, `06b`, `08b` and `20`, next to the mixed `19`.
- **Thiên Đồng:** `04b` 更遇羊陀火鈴忌沖合，則孤單破相目疾 and `05b` 若居巳亥雖美而淫, next to `04a`.
- **The new proposed rulings:** see `cellScanTargets` for 06b, 08a, 16a and 17.
- **Neutral units with adverse imagery,** such as `that_sat:06a` 定為屠宰, are not counted in these lists but must be treated the same way.

Any later release must disclose each of these as **not determinable on this chart, never as absent**. It must also not be a polarity selection.

## Files and checks

| File | Kind |
| --- | --- |
| [decision-packet.json](decision-packet.json) | authored claims |
| [simulation-observation.json](simulation-observation.json) | derived ([tools/extract-simulation.mjs](tools/extract-simulation.mjs)), with `contentSha256` |
| [cell-scan.json](cell-scan.json) | derived ([tools/cell-scan.mjs](tools/cell-scan.mjs)), gate closed, with `contentSha256` |
| [validate-decision-packet.mjs](validate-decision-packet.mjs), [validate-decision-packet.test.mjs](validate-decision-packet.test.mjs) | research CI |

```sh
node docs/knowledge/research/v3-m3-menh-cohort-a-decision-packet/validate-decision-packet.mjs --recompute
node --test docs/knowledge/research/v3-m3-menh-cohort-a-decision-packet/validate-decision-packet.test.mjs
```

The validator checks:
- the J2 sweep, recomputed;
- unit facts, blockers and witnesses against the frozen packets;
- the unlock lists, which must equal the simulation excerpt and the committed coverage observation;
- that no Thiên Đồng unit is simulated;
- the polarity lists, both adverse and favourable, against the gate-closed cell scan;
- the D-8 and D-8a statement text, against the proposal files;
- that no `.adoption.json` record exists. If one appears, the packet must be re-derived.

## Research follow-ups (not acted on)

- **四墓 in Tham Lang.** `tham_lang:13a`, `13b`, `15a`, `15b`, `16a` and `16b` carry RU.READING_OPEN (四墓). J2 restates 四墓 as 辰戌丑未 (J2:453–454, 467–468), so a reviewed research successor might remove that blocker. Each of these units also carries a D-* blocker, so it would verify nothing on this base.
- **SIMULATED_ALL_PROFILE_APPROVED (committed coverage).** `tham_lang:10` verifies under D-1 alone. `05b`, `05c` and `17` lift but do not verify. D-1 gives nothing in production without a real R6 approval.
- **Q&A layer.** DR-B19D19-LAYER as defined speaks of encoding the Q&A layer, but that layer is unregistered. Until it is registered, only the prose unit `04a` can be encoded.
- **J3.** The J3 text (hash pinned) was not swept for the other three stars. It is unregistered either way.

## Limitations

- **J2 is the only encoded witness,** and it is not print-authenticated. Rights and authentication stay UNRESOLVED.
- **The simulation's alternatives are AI-enumerated.** Expected results are engine-reproduced, not independent goldens.
- **Other cells.** D-8a and D8-REG also lift units in other cells (Phá Quân, Vũ Khúc, Cự Môn, Thiên Tướng, Thái Âm, Thiên Cơ, Liêm Trinh). Those are listed in the [next-cohort assessment](../v3-m3-menh-next-cohort-assessment/README.md), not here.
