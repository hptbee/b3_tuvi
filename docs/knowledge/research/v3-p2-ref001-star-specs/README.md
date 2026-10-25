# v3-p2-ref001-star-specs: Reference Chart 001 star specifications (V3 P2 preparation)

**Date:** 2026-10-25. **Follows:** the P1 rulings packet [v3-domain-rulings-p1](../v3-domain-rulings-p1/README.md) (merged #202).
**Author:** Claude (claude-opus-5-5), V3 domain owner. AI domain research: **not** a human, expert or product-owner decision, and **not** a release. Nothing here authorises publication.

**Serves:**
- [roadmap V3](../../../planning/TUVI_INTERPRETATION_ROADMAP_V3.md) P2 (individual star interpretation);
- Codex H-P2-1 (predicate definitions), H-P2-3 (encoding the STAR_PLACEMENT units) and H-P2-4 (fixtures) in the [handoff](../../../engineering/INTERPRETATION_V3_CODEX_HANDOFF.md) §1c;
- the re-specification of [REFERENCE_CHART_001](../../../tuvi/REFERENCE_CHART_001.md) §4.

## Contents

| File | Kind | Contents |
| --- | --- | --- |
| [units.mjs](units.mjs) | authored | 66 new STAR_PLACEMENT units (the 11 main stars without SPECS coverage, plus supporting-star clauses) and 13 section-wide units (R-P2-3), each cut from its J2 line. Also 11 gaps. |
| [p2-conventions.json](p2-conventions.json) | authored | Two definitions in the P1 registry format: SOLO-DEF (獨守 for supporting stars, pending H-P2-1 `solo_host`) and ZHAO-ZONE (照) |
| [build-specs.mjs](build-specs.mjs) | build | Builds the two derived files below. It:<br>- adds the SPECS candidates of the three SPECS-covered placements and the Thiên Lương host claim;<br>- derives node origins;<br>- generates the registry alternatives per tagged node (EX-1 NO_TAIL, B3-ADJ host-plus-opposite, DSP-12 PAIR_CONJUNCTIVE) and records the ones that cannot be computed;<br>- classifies each unit for Codex;<br>- checks everything. |
| [star-specs.json](star-specs.json) | derived | Machine-readable: chart facts, 14 star records and 119 units. Each unit carries its locator and line hash, clause, gloss, valence, domains, condition and exclusion trees, node origins, conventions, alternatives, expected result and decisive set, witnesses, encoding status and blockers. Also lists research blockers and the real-chart fixtures needed. |
| [STAR_SPECS.md](STAR_SPECS.md) | derived | The human-readable §4 re-specification, with the Codex encoding-status table |
| [tools/verify-lib.mjs](tools/verify-lib.mjs), [tools/verify-ref001.mjs](tools/verify-ref001.mjs) | evidence tool | Evaluates every unit and witness on the engine |
| [ref001-verification.json](ref001-verification.json) | evidence | 119 of 119 units and 78 of 78 witnesses as expected (72 synthetic, 6 engine-cast); no chart drift |
| [tools/reachability.mjs](tools/reachability.mjs) | evidence tool | Sweeps 9,600 engine-cast charts and lists the units that never decide, each with its blocker |
| [validate-ref001-specs.mjs](validate-ref001-specs.mjs), [validate-ref001-specs.test.mjs](validate-ref001-specs.test.mjs), [verify-mutations.test.mjs](verify-mutations.test.mjs) | research CI | Static validator; its tests; mutation tests (wrong data must fail) and alternative-generator tests |

## Reproduce

```text
node build-specs.mjs            # star-specs.json, STAR_SPECS.md (--check to verify)
node tools/verify-ref001.mjs    # ref001-verification.json (engine; evidence only)
node tools/reachability.mjs     # reachability sweep (prints; ~90 s)
node validate-ref001-specs.mjs  # research CI
node --test validate-ref001-specs.test.mjs verify-mutations.test.mjs
```

## Method

1. **Every clause of each star's own J2 entry in its Ref001 palace becomes a unit.**
   - Covered: opening, solo clause, grade clauses, co-host variants, minor-star variants and tails.
   - The co-host clauses of other entries that name the star are cross-referenced.
   - Clauses that do not apply on this chart are kept. They are the negative half of the specification.
2. **Only source-stated conditions are encoded.** Everything else is one of three things:
   - a convention node, with its registry id;
   - a school rule (brightness, which stays UNRESOLVED while D-1 is open);
   - an open-research placeholder (RU.UNDEFINED_SET, RU.READING_OPEN).

   No origin is defaulted. A placeholder outside a convention, or a convention path that names no node, fails the build.
3. **Expected results come from the rule and the chart, by hand. The engine reproduces them; it does not produce them.**
   - The verifier applies contract §7.1 in full, including row 3: an exclusion MATCH beats an UNRESOLVED condition.
   - It also applies the anchor invariant and the live peers from P1 `relations.json`.
   - Decisiveness (§7.2) is computed from the alternatives of every tagged node. They are generated where mechanical and written by hand where not; the ones that cannot be computed yet are listed as `notComputable`.
   - NEUTRALIZE is side-aware, and a child of `not` is neutralised at the `not`.
   - EX-1 NO_TAIL is not applied to a tail's own condition: there it would make the unit a tautology, so it is not a reading of that unit (admissibility A3).
   - SPECS units take their decisive sets from the P1 engine run (`decisiveSource`).
   - EX-1 is also applied to a tail in the middle of an entry, when it runs against a later clause (J2:678, Văn Xương :3). P1 chose entry level for end-of-entry tails, so this is an extension. It is recorded, and EX-1 is listed as decisive there.
4. **Tail exclusions (EX-1).** An own-entry tail overrides the clauses whose verdict it runs against: favourable clauses, and counts or holdings it negates (二三人 vs 全無子). It intensifies clauses in the same direction, so it is not their exclusion. The file supports this pattern: J2:584 and J2:819 for favourable clauses, J2:607 and J2:613 for counts, J2:581 and J2:697 for intensification. Which clause a tail reaches is an attachment reading (EX-1, below).
5. **Witnesses** are of two kinds:
   - **Synthetic:** a star move on a copy of Ref001. It tests rule behaviour, not a chart that can occur.
   - **Engine-cast:** a chart cast from a birth input, with its required facts checked first. Placements come from the engine (not independently audited; F-01 open).

   Neither kind is a source-verified expectation. An APPLIES_UNDER_CONVENTION witness must state its decisive set.

## Results on Reference Chart 001

119 units: 8 APPLIES, 6 APPLIES_UNDER_CONVENTION, 2 CONTESTED, 4 EXCLUDED, 30 UNRESOLVED, 69 DOES_NOT_APPLY.

**What applies:**
- Thiên Đồng/Nô Bộc -04 and -10 (servants who help or guard).
- Vũ Khúc L691 七殺破軍同身心不得靜守.
- Tham Lang L800 廉貞同福薄.
- Thái Dương L667 太陽頭風 (a traditional image, Rule G).
- Supporting clauses: Văn Xương L678 加羊陀火鈴空劫災多; Lộc Tồn L783 祿存田園多旺自置; Thiên Việt L661 魁鉞主清高中生財一生遂意.

**Applies under a convention:**

| Unit | Decisive convention |
| --- | --- |
| Thiên Phủ/Mệnh -12 | DSP-59 |
| Thiên Phủ/Mệnh v2-01 | DSP-59, DSP-64 |
| Thiên Lương claim | SCOPE-1 |
| Thiên Tướng L751 tail | EX-1 attachment |
| Thất Sát L700 武曲同動中則吉 | B3-ADJ-v1-016 |
| Tả Phù L655 tail | DSP-12 |

**Contested:** Tử Vi/Phá Quân -05 and -06 (R-P2-2).

**Excluded by their own entry tail:**
- Thiên Tướng L750 入廟, with EX-1 decisive.
- Văn Xương L678 同諸吉星, with EX-1 decisive.
- Tả Phù L655 opening and 會諸吉星, with DSP-12 and EX-1 decisive.

**Unresolved:**
- The co-hosted openings, pending D-8a (SCOPE-1).
- Every grade clause, pending D-1.
- The undefined sets and open readings: J2:601 殺; J2:602/604 刑殺 and 惡星; J2:603 陽宮/陰宮; J2:818 反背; J2:655 耗; 羊鈴.

## Changes in the final hardening round (2026-10-25)

An independent text analysis ran on a different model (**Fable**, the claude-fable-5-1 model). It was given the J2 lines and the questions, not this packet's readings. I checked every point against the source and the engine before adopting it. What changed:

| Unit(s) | Change | Source evidence |
| --- | --- | --- |
| Liêm Trinh :1, :2, :3, :4 | The J2:797 tail 再加羊陀火鈴… binds to the preceding 破軍同 clause (pair level, as DSP-36 chose). The tail unit becomes DOES_NOT_APPLY, decisive EX-1. The favourable clauses lose the tail exclusion; entry level is their recorded alternative. | 再加 escalates the immediately preceding condition: J2:606, J2:608, J2:612. *Supersedes* the previous round's ATT-04 entry-level fix and the P1 P2_RULINGS 4.14 unit 2. |
| Thiên Việt L661 | 魁鉞 is a joint heading, read as either star: UNRESOLVED becomes APPLIES | J2:598 天魁天鉞…坐妻宮; J2:631 魁鉞單守 |
| Tả Phù L655 (3 units) | 耗 stays a placeholder. After the final review it no longer encodes Đại Hao: bare 耗 is not fixed. | J2:103 大耗 and 小耗; J2:80 破軍化耗 |
| Thái Dương L667 :3 | 眼目有傷 needs Thái Dương with Hóa Kỵ or Kình/Đà. Whether 太陰同 is also required stays open. | J2:164 化忌目疾; J2:673 羊陀火鈴眼目疾 |
| L604 day/night | 照 is read minimally as in the palace; the zone reading is the ZHAO-ZONE alternative | the clause's own 此星若在兒女宮 |
| L602, L604 刑殺 | Fully a placeholder; no star set assumed, not even as a subset | 殺 is an open class in the file (J2:580 四殺; J2:623 破殺; J2:459 劫殺); 刑 may be 擎羊 or 天刑 |
| Thiên Cơ :4a, :4b | **Research blocker RB-607:** the branch keys cannot be met (below) | engine sweep; J2:610-611 |
| 6 witnesses | Engine-cast witnesses added (Liêm Trinh solo; Tham Lang solo; Vũ–Phá; Dương–Âm in Tật Ách; Cơ–Lương in Nô Bộc for the claim's 9B reading; Hóa Kỵ beside Thái Dương in Tật Ách, after the final review) | `requiredFacts` checked by the verifier |

**Where Fable was wrong.** Fable stated that Thiên Cơ and Thiên Lương share a palace at 寅/申. In standard placement they do so only at Thìn/Tuất: the engine sweep found no chart reaching the J2:607 condition, and Thiên Cơ at Dần/Thân co-hosts Thái Âm. The evidence decides, so the point is recorded as RB-607 rather than adopted.

**Fable's OPEN list, kept OPEN here:**
- 刑殺 / 殺 beyond 羊陀火鈴;
- 耗 (大耗, 小耗 or 破軍化耗: kept open after the final review);
- bare 空亡 (J2:639), which is not used by any unit;
- tail attachment at J2:750-751 and J2:700, where the entry level is kept as chosen;
- whether a minor star's 獨守 also excludes other minor stars;
- 陽宮/陰宮, the zone of 照, and 反背 versus plain 陷;
- 羊鈴 versus 火鈴 (J2:685);
- whether 太陰同 is required in J2:667;
- whether the opening persists beside an unmarked co-host clause (D-8a). Fable reads the 亦 pattern as favouring REPLACE, the same evidence P1 gave.

## Research blockers

- **RB-607** (P2:thien_co:tu_tuc:4a, :4b):
  - **Clause:** J2:607 天梁同在寅宮，有二三人，在申宮女多男少，只可一子.
  - **Problem:** Thiên Cơ and Thiên Lương share a palace only at Thìn/Tuất, so these branch keys cannot hold. `tools/reachability.mjs` confirms it: the condition never holds in 9,600 cast charts.
  - **Likely cause:** J2:610-611 (Thiên Đồng entry) has almost the same text (天梁同…守在申宮只可留一子…在寅宮…), which suggests a transmission or attachment problem.
  - **Runtime status:** DOES_NOT_APPLY as written. It never applies, and no fixture can exist.

## Independent review history

| Round | Verdict | Findings and outcome |
| --- | --- | --- |
| 1 | FAIL | 1 HIGH and 7 MEDIUM, all fixed in round 2. |
| 2 (re-review) | FAIL | The fixes were confirmed. Three new issues were found: early freeze, the 刑殺 subset, and one alternative per convention. All are fixed here. |
| Final | — | The final review of this commit is recorded in PR #203. |

All of these are AI review, not expert verification.

## Limitations

- **Single witness family** (J2, W2 iztro). No print-authenticated witness, and no human or expert review.
- **獨守 witnesses assume SOLO-DEF's chosen reading** (no other main star). Its NO_OTHER_STAR alternative is not computable yet. Under it, three witnesses would flip, because their palaces hold other minor stars: Liêm Trinh :1 `solo` / `solo_no_malefic`, Văn Xương :1 and Đà La :1.
- **Proposed trees are not encodings.** The L818 clauses need a brightness predicate for a luminary wherever it sits, and a day/night birth predicate.
- **The 空 alias (Tuần/Triệt).** The text reads 空劫 as 地空+地劫 (J2:92, 499, 506), which is how it is encoded. The COVERAGE_MATRIX alias flag is still disclosed where Triệt sits in the host.
- **Gaps** are listed per palace and never filled with general star knowledge:
  - Hóa effects (A-50) and markers (A-17);
  - Thiên Mã and Thiên Khôi, which have no J2 clause in their palace;
  - the VCD palaces (D-5).
- **Frozen SPECS data findings** are disclosed in STAR_SPECS.md and not corrected: one anchor that does not occur in its line, and stray "undefined" glosses.
