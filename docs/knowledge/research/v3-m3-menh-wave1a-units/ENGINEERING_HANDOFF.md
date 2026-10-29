# Engineering handoff (Codex P): M3 Mệnh wave 1a

From Claude, V3 domain owner (AI domain research). Nothing here is approved or released, and every unit stays WITHHELD.

Inputs:
- [menh-wave1a-units.json](menh-wave1a-units.json): 54 units with 183 engine-cast witnesses;
- [m3w1a-conventions.json](m3w1a-conventions.json): the packet convention ATT-CONT.

Read with [README.md](README.md) and [SOURCE_EVIDENCE.md](SOURCE_EVIDENCE.md).

## 1. Unit shape

Each unit mirrors the Ref001 `star-specs.json` unit:
- `unitId`, `starId`, `palace`, `kind`;
- `locator { source: J2, path, line, lfLineSha256 }`, `clause` (a literal substring of the line);
- `gloss`, `valence`, `domains`, `timing`;
- `condition`, `exclusion`, `conventions[]`, `alternatives[]`, `notComputable[]`, `nodes[]` (origin per path);
- `expected`, `witnesses[]`, `encodeStatus`, `blockers`.

Additions:

| Field | Meaning |
| --- | --- |
| `cellId`, `planClauseId`, `split` | Cell anchor; the plan row; an EDITORIAL_SPLIT part |
| `clauseSegments` | UTF-16 offsets of the clause (and of the seat part, where separate) in the line |
| `glossLanguage: vi`, `valenceBasis` | `SOURCE_VERDICT: <words>`, or `B3_ENCODING` where the source writes no cát/hung word |
| `sourceStrength`, `healthStatus`, `kinRole` | As in contract §6.1. `healthStatus` is always `TRADITIONAL_SYMBOLIC_NOT_MEDICAL` (Rule G). |
| `exclusionSourceLines` | Line hashes of the EX-4 counter-condition lines |
| `inadmissible[]` | Registry alternatives rejected for a node, with the A2/A3 reason |
| `nodes[].predicateNeed`, `nodes[].unresolvedReason` | Placeholder semantics (§5.3): `PREDICATE_UNSUPPORTED`, `CONVENTION_OPEN`, `READING_OPEN`, `FORMATION_UNDEFINED` |
| `precedents` | `SEAT-LABEL` (CSI-v1-tu_vi-menh-03) on rows whose grade word is read as a seat label |
| `existingEncoding` | The SPECS candidate on the same locator (section 3) |
| `status`, `publication` | Status axes kept separate; `editorialRelease` and `publication` are WITHHELD |

The P2 staging compiler (`p2Encoding.js`) pins the Ref001 packet. These units need a new packet reference, digest pins and the ATT-CONT registry entry before `compileP2Placement` can take them. Every convention id they use is known: P1, Ref001 p2-conventions, or this packet.

## 2. Encode, by status

| encodeStatus | Units | What to do |
| --- | --- | --- |
| READY (14) | pha_quan :04a, :04c, :05, :07, :10a, :12, :14, :20, :23; vu_khuc :03a, :04a, :04b, :16a, :16b | Encode the trees as written. Their 17 positive witnesses give APPLIES 11 times, APPLIES_UNDER_CONVENTION once (pha_quan :20, DSP-64), and CONTESTED 5 times, where a live `contradicts` peer exists. |
| READY_PENDING_DECISION (16) | openings with SCOPE-1 (pha_quan :02, :03, :21a, :24a; vu_khuc :02, :17); brightness leaves (pha_quan :08, :09, :19, :24b; vu_khuc :03b, :06a, :06b, :07a); D-3 (pha_quan :21b; vu_khuc :05a) | Encode now. The unit stays fail-closed until D-1, D-3 or D-8a, and the witnesses show which. |
| ENCODABLE_PENDING_RESEARCH (19) | the 12 favourable table rows (pha_quan :11, :13, :15, :16, :17, :18; vu_khuc :08–:13); pha_quan :04d, :10b, :21c; vu_khuc :07b, :14, :15a, :15b | Encode with the `unresolved` placeholders. They stay UNRESOLVED until the 殺 / 耗殺 / 吉星 / 吉曜 / 水鄉 research and D-1 are done. |
| NEEDS_PREDICATE (4) | pha_quan :06 (`birth_year_branch`), :22 (`body_palace`); vu_khuc :05b, :05c (`birthplace_region`) | Add the predicate (section 4), then replace the placeholder. |
| BLOCKED_RESEARCH (1) | pha_quan :04b (RB-W1A-01) | Do not encode: the relation cannot be met (section 5). |

## 3. Migrations, not new encodings (finding W1A-F01)

| Unit | Existing SPECS candidate | Action |
| --- | --- | --- |
| `P2M3:pha_quan:menh:16` (J2:372) | CSI-v1-tu_vi-menh-25 (same locator) | Migrate the candidate (H-P1-3) and add a `co_host` anchor for pha_quan, so the menh:pha_quan cell sees it. Do not encode a second unit on J2:372. |
| `P2M3:vu_khuc:menh:08` (J2:184) | CSI-v1-thien_phu-menh-10 (same locator) | The same, with a vu_khuc anchor. |
| `P2M3:pha_quan:menh:04c` (J2:367 一生貧士) | CSI-v2-tu_vi-menh-01 (Tử Phá Sửu/Mùi only) | The clause names no seat. Either broaden the migrated candidate to this unit's tree, or keep both and relate them (`qualifies`). |

**Exclusions.** The migrated candidates exclude on the co-host entry's counter-verses; these units exclude on the host entry's own (EX-4). Carry both exclusion forms into the migration record. Which entry's counter-verses apply to a co-hosted table row is an open question for the owner (D-8), and Codex must not choose.

## 4. Predicates to add (H-P2-1)

Each predicate needs one positive and one negative fixture (contract §11).

| Predicate | Needed by | Source of the fact | Fixture witnesses already cast |
| --- | --- | --- | --- |
| `birth_year_branch { branches }` | pha_quan :06 (丙寅 / 戊寅 year pillars) | `chart.lunar.chiName` (the engine has it) | `pos_dan` (a Dần year: becomes APPLIES); `unres_other_year` (becomes DOES_NOT_APPLY) |
| `body_palace { target }`, true when the body palace is the target | pha_quan :22, and the EX-4 arm (J2:379) of every favourable Phá Quân table row | `palace.isThan` / `thanPalaceId` (the engine has it) | :22 `pos_body` (Thân cư Mệnh); `unres_not_body` |
| `birthplace_region` | vu_khuc :05b, :05c | Not chart data. It needs a birth-place input and a region rule, and none is defined. | Stays UNRESOLVED. Do not derive it from anything on the chart. |

Not needed in this batch: `solo_host` (the openings use `host_stars exact`, SCOPE-1), `day_night_birth`, `vo_chinh_dieu`, `brightness_any_palace`.

**Definitions still missing.** These are research work, not predicates. Keep them as placeholders:
- 殺 (J2:368, :378, :183);
- 耗殺 (J2:192);
- 吉星 / 吉曜 / 守照 (J2:191–192);
- 水鄉 (J2:367);
- the relation in 天梁天府能製其惡.

## 5. Research blocker RB-W1A-01

J2:367 天梁天府能製其惡 writes no relation. In standard placement, Thiên Phủ sits 2 branches from Phá Quân and Thiên Lương 5. So neither is ever in Phá Quân's palace, its opposite palace, its trines or its flanks.
- The sweep found 1,676 charts with Phá Quân in Mệnh, and none with either star in that set.
- The validator re-checks this on every witness chart, which together cover all 12 Tử Vi seats.

Like RB-607, no fixture can make it apply. The open question is whether the clause is a star-nature statement (STAR_IDENTITY) rather than a placement reading.

## 6. Witnesses as fixtures

Every unit has at least one positive and at least two negative `ENGINE_CAST` witnesses. Where a convention decides, there is also an unresolved-by-convention witness.

Each witness records:
- the birth input `{ day, month, year, hour, gender }` (gender 1 = male, −1 = female; calendar `b3-vietnamese-utc7/v1`, COMPUTED);
- `requiredFacts`;
- `observed` (Mệnh branch and main stars, stem, year branch, sex, body palace, opposite palace, and the palaces of every star the unit names);
- the full evaluation: `expected`, `decisive`, `conditionStatus`, `exclusionStatus`, `livePeers`, and the result under every recorded alternative.

Use them as H-P2-4 fixtures:
1. Check `requiredFacts` on the cast chart first. A drift is an engine change, not a fixture failure.
2. Assert `expected` and `decisive` from the P2 evaluator. They must equal the packet's values, which come from contract §7.1 with row 3 and the anchor invariant, the LIVE_PEER relations, and every alternative (§7.2).
3. Label the fixtures ENGINE_CAST. They are not independent goldens (F-01).
4. Add the unknown-sex case as a unit test. A sex-gated node on a chart with no sex is UNRESOLVED (DSP-58). The engine cannot cast it.

## 7. Relations (Rule E)

`relations[]` lists 24 proposed pairs.

| Effect | Count | Pairs |
| --- | ---: | --- |
| `LIVE_PEER` | 20 | DSP-61 and its proposed extension (5); the verse pairs J2:376/378 and J2:381/382 (2); J2:195 against 13 favourable Vũ Khúc lines |
| `SHOWN_TOGETHER` | 3 | |
| `NONE` | 1 | Encoded as the EX-1 exclusion of vu_khuc :04a |

They are `PROPOSED_W1A`, except the documented DSP-61 pair. Until R-P1-2 rules them, treat any pair without a ruled type as a live peer (Amendment A3), as these witnesses do. `externalPeers` names the co-host lines in cells not yet authored (Liêm Trinh J2:221, Thất Sát J2:351, Thiên Tướng J2:318, Tham Lang J2:274); add them as relations when those cells are authored.

## 8. Not to do

- Do not publish, or set any status beyond WITHHELD and NOT_REVIEWED.
- Do not resolve D-1, D-3 or D-8a by encoding a reading. Keep the alternatives.
- Do not take the union or intersection of the DSP-22 stem lists.
- Do not read 主 (governs) clauses as placements. pha_quan-01 and vu_khuc-01 are not authored.
- Do not use J2:741–742 (Quan Lộc) for menh:vu_khuc.
