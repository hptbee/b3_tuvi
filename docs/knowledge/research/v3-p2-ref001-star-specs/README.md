# v3-p2-ref001-star-specs: Reference Chart 001 star specifications (V3 P2 preparation)

**Date:** 2026-10-25. **Stacked on:** the P1 rulings packet [v3-domain-rulings-p1](../v3-domain-rulings-p1/README.md).
**Author:** Claude (claude-opus-5-5), V3 domain owner. AI domain research: **not** a human, expert or product-owner decision, and **not** a release. Nothing here authorises publication.

**Serves:**
- [roadmap V3](../../../planning/TUVI_INTERPRETATION_ROADMAP_V3.md) P2 (individual star interpretation);
- Codex H-P2-1 (predicate definitions), H-P2-3 (encoding the STAR_PLACEMENT units) and H-P2-4 (fixtures) in the [handoff](../../../engineering/INTERPRETATION_V3_CODEX_HANDOFF.md);
- the re-specification of [REFERENCE_CHART_001](../../../tuvi/REFERENCE_CHART_001.md) §4.

## Contents

| File | Kind | Contents |
| --- | --- | --- |
| [units.mjs](units.mjs) | authored | 66 new STAR_PLACEMENT units (the 11 main stars without SPECS coverage, plus supporting-star clauses) and 13 section-wide units (R-P2-3), each cut from its J2 line. Also 11 gaps. |
| [p2-conventions.json](p2-conventions.json) | authored | Two definitions the units need, in the P1 registry format: SOLO-DEF (獨守, pending H-P2-1 `solo_host`) and ZHAO-ZONE (照) |
| [build-specs.mjs](build-specs.mjs) | build | Adds the SPECS candidates of the three SPECS-covered placements and the Thiên Lương host claim. Derives node origins, and generates the registry alternatives (EX-1 NO_TAIL, B3-ADJ host-plus-opposite, DSP-12 PAIR_CONJUNCTIVE). Records the alternatives that are not computable. Checks everything, and writes the two files below. |
| [star-specs.json](star-specs.json) | derived | Machine-readable: chart facts, 14 star records and 119 units, each with locator and line hash, clause, gloss, valence, domains, condition and exclusion trees, node origins, conventions, alternatives, expected contract result and decisive set, and witnesses. |
| [STAR_SPECS.md](STAR_SPECS.md) | derived | The human-readable §4 re-specification, one table per star |
| [tools/verify-ref001.mjs](tools/verify-ref001.mjs) | evidence tool | Evaluates every unit and witness on the engine |
| [ref001-verification.json](ref001-verification.json) | evidence | Result: 119 of 119 units and 69 of 69 witnesses as expected, no chart drift |
| [validate-ref001-specs.mjs](validate-ref001-specs.mjs), [.test.mjs](validate-ref001-specs.test.mjs) | research CI | Static validator and its tests |

## Reproduce

```text
node build-specs.mjs            # star-specs.json, STAR_SPECS.md (--check to verify)
node tools/verify-ref001.mjs    # ref001-verification.json (engine; evidence only)
node validate-ref001-specs.mjs  # research CI
node --test validate-ref001-specs.test.mjs
```

## Method

1. **Every clause of each star's own J2 entry in its Ref001 palace becomes a unit.**
   - Covered: opening, solo clause, grade clauses, co-host variants, minor-star variants and tails.
   - The co-host clauses of other entries that name the star are cross-referenced.
   - Clauses that do not apply on this chart are kept. They are the negative half of the specification and the input to the witnesses.
2. **Only source-stated conditions are encoded.** Everything else is one of three things:
   - a convention node, with its P1 registry id (SCOPE-1, B3-ADJ-v1-016, EX-1, DSP-12);
   - a school rule (brightness, which stays UNRESOLVED while D-1 is open);
   - an open-research placeholder (RU.UNDEFINED_SET, RU.READING_OPEN).

   No origin is defaulted. A placeholder outside a convention fails the build.
3. **Expected results come from the rule and the chart, by hand. The engine reproduces them; it does not produce them.**
   - The verifier applies contract §7.1 in full, including row 3: an exclusion MATCH beats an UNRESOLVED condition. The legacy entry evaluator does not do that.
   - It also applies the anchor invariant and the live peers from P1 `relations.json`.
   - Decisiveness is computed from every registry alternative of every tagged convention node (§7.2). They are generated where mechanical and written by hand where not; the rest are listed as `notComputable`. SPECS units take their decisive sets from the P1 engine run (`decisiveSource`).
   - Alternatives are generated per tagged node, not once per convention.
   - NEUTRALIZE is side-aware, and a child of `not` is neutralised at the `not`.
   - EX-1 NO_TAIL is not applied to a tail's own condition: there it would make the unit a tautology, so it is not a reading of that unit (admissibility A3).
   - An APPLIES_UNDER_CONVENTION witness must state its decisive set, and the verifier compares it. EXCLUDED and APPLIES witnesses may leave it out.
4. **Witnesses** move stars on a copy of Reference Chart 001. Each one states the result the rule implies, then the engine checks it.
   - A witness tests the clause, not whether the chart could occur (e.g. three main stars in one palace).
   - Branch-gated clauses need a cast chart. That is left to H-P2-4.

**Tail exclusions (EX-1).** An own-entry tail is the exclusion of every clause of the entry whose verdict runs against the tail. That covers the favourable clauses, and also counts or holdings the tail negates (二三人 vs 全無子; 先無後有 vs 田宅全無). A clause in the same direction is not excluded. This follows the SPECS precedence (SOURCE_TAIL_EXCLUSION) and EX-3's "runs against"; it is applied the same way to every entry.

## Results on Reference Chart 001

119 units: 7 APPLIES, 7 APPLIES_UNDER_CONVENTION, 2 CONTESTED, 4 EXCLUDED, 31 UNRESOLVED, 68 DOES_NOT_APPLY.

**What applies:**
- Thiên Đồng/Nô Bộc -04 and -10 (servants who help or guard).
- Vũ Khúc L691 七殺破軍同身心不得靜守.
- Tham Lang L800 廉貞同福薄.
- Thái Dương L667 太陽頭風 (a traditional image, Rule G).
- Two supporting clauses: Văn Xương L678 加羊陀火鈴空劫災多, and Lộc Tồn L783 祿存田園多旺自置.

**Applies under a convention:**

| Unit | Decisive convention |
| --- | --- |
| Thiên Phủ/Mệnh -12 | DSP-59 |
| Thiên Phủ/Mệnh v2-01 | DSP-59, DSP-64 |
| Thiên Lương claim | SCOPE-1 |
| Thiên Tướng L751 tail | EX-1 attachment |
| Thất Sát L700 武曲同動中則吉 | B3-ADJ-v1-016 |
| Liêm Trinh L797 tail | EX-1 / DSP-36 attachment |
| Tả Phù L655 tail | DSP-12 |

**Contested:** Tử Vi/Phá Quân -05 and -06 (R-P2-2).

**Excluded by their own entry tail:** Thiên Tướng L750 入廟 (EX-1 decisive), Văn Xương L678 同諸吉星, and Tả Phù L655 opening and 會諸吉星 (DSP-12 and EX-1 decisive).

**Unresolved:**
- The co-hosted openings, pending D-8a (SCOPE-1).
- Every grade clause, pending D-1.
- The undefined sets and open readings, among them J2:601 (殺 open) and J2:602/604 (刑殺 beyond the six malefics open). *Correction:* the P1 P2_RULINGS listed J2:601 as DOES_NOT_APPLY.

## Independent review

A separate AI review session (2026-10-25) returned FAIL, with 1 HIGH and 7 MEDIUM findings. All are fixed in this version:
- Liêm Trinh clauses lacked their entry-tail exclusion.
- The verifier ignored the registry alternatives (NO_TAIL), so it accepted two wrong decisive sets.
- Witness decisive sets were not compared.
- A branch-keyed clause was not split.
- 耗/忌/殺 triggers were dropped instead of kept.
- EX-1 was gated by polarity instead of "runs against".
- Section clauses were missing.
- The packet was frozen before review. It is now frozen in the last commit, as in P1.

The LOW findings are also fixed: missing supporting clauses, the ATT-01 borrowing, DSP-12 tags, 獨守 as SOLO-DEF, and gloss alternatives.

A second AI review (re-review) confirmed those fixes. It found three more issues, now fixed:
- the manifest had been frozen too early;
- 刑殺 was read as exactly the six malefics, with no convention;
- alternatives were generated only once per convention, and a `not` parent was not handled.

This was AI review, not expert verification.

## Limitations

- **Single witness family** (J2, W2 iztro). No print-authenticated witness, and no human or expert review.
- **獨守 witnesses assume SOLO-DEF's chosen reading** (no main star / no other main star). Its NO_OTHER_STAR alternative is not computable yet. Under it, three `alone`/`solo` witnesses would flip, because their palaces hold other minor stars: Liêm Trinh :1 `solo_no_malefic`, Văn Xương :1, Đà La :1.
- **Proposed trees are not encodings.**
  - The L818 Sun/Moon clause needs a "wherever placed" brightness predicate.
  - The L607 Thiên Lương counts need a per-branch split.
  - 耗 and 忌 triggers without a named carrier are not encoded.
- **The 空 alias (Tuần/Triệt) is open and not encoded.** Triệt is in Điền Trạch and Quan Lộc on this chart; the affected units say so.
- **Gaps** are listed per palace and never filled with general star knowledge:
  - Hóa effects (A-50) and markers (A-17);
  - Thiên Mã and Thiên Khôi, which have no J2 clause in their palace;
  - the VCD palaces (D-5).
- **Frozen SPECS data findings** are disclosed in STAR_SPECS.md and not corrected:
  - one anchor that does not occur in its line;
  - stray "undefined" glosses.
