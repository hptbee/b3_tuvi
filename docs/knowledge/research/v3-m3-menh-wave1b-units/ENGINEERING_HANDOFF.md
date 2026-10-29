# Engineering handoff (Codex P): menh:cu_mon and menh:thien_tuong units

Research input for H-P2-1 (predicates), H-P2-3 (encoding STAR_PLACEMENT units) and H-P2-4 (fixtures); see [INTERPRETATION_V3_CODEX_HANDOFF](../../../engineering/INTERPRETATION_V3_CODEX_HANDOFF.md).
- Nothing here is encoded, executable or released.
- Every unit is `publication: WITHHELD` and `encodeStatus` is a proposal.
- AI domain research (Claude), not an owner decision.

## 1. What to consume

Consume `wave1b-units.json` → `units[]` (50 units). Each unit follows the raw unit layout of `v3-p2-ref001-star-specs/star-specs.json`, which `p2Encoding.js` `compile()` reads.

Fields that keep the star-specs meaning:
- `unitId`, `source` (`M3_AUTHORED`), `coverage`, `starId`, `palace` (`menh`), `supporting`, `kind`;
- `locator {source: 'J2', path, line, lfLineSha256}`;
- `clause`: a literal substring of the line, as `compile()` requires;
- `gloss`, `valence`, `domains`, `kinRole?`, `timing` (`NATAL`);
- `condition`, `exclusion`;
- `conventions [{id, side, path}]`;
- `alternatives [{convention, alternative, side, path, condition|exclusion}]`, plus `rewrite`;
- `notComputable`: each entry starts with a registered convention id;
- `nodes [{side, path, op, origin, conventions, withinConventions?}]`, with one entry per node path;
- `notes`, `witnesses`, `encodeStatus`, `blockers`.

Extra fields. `compile()` ignores them; they carry the research record:

| Field | Meaning |
| --- | --- |
| `cellId`, `layer`, `planClauseId`, `split` | Cell, J2 layer and the plan row (`v3-m3-menh-batch-1`). `split` marks an EDITORIAL_SPLIT part of one row. |
| `clauseSha256`, `planClause {segments, text, clauseSha256}` | Hash of the clause, and the plan row it comes from: UTF-16 segments joined with `，`, as in the plan |
| `seatText`, `seatLabel` | For table verdicts not contiguous with their seat: the seat part. `seatLabel` is the grade word (seat-label precedent, not a leaf). |
| `glossVi`, `valenceBasis`, `sourceStrength` | Vietnamese literal gloss. `valenceBasis` is `SOURCE_WORDING (…)` or `B3_ENCODING (…)`; the latter marks a polarity the source does not write. |
| `nature` | Always `TRADITIONAL_SYMBOLIC` (contract §12) |
| `inadmissible` | Readings rejected as structurally impossible (A3), with the reason |
| `nodes[].placeholderFor`, `predicateNeed`, `unresolvedReason` | `placeholderFor` names exactly what a placeholder stands for (e.g. `身命居子午宮 (Thân palace…)`, `單守 …`, `遇 operand`, `同行 …`, `局中得遇 / 化吉`, `殺星`, `吉星`). `predicateNeed` (body_palace, solo_host) marks a source-stated condition with no evaluator op. `unresolvedReason` is PREDICATE_UNSUPPORTED (missing predicate), CONVENTION_OPEN, READING_OPEN or FORMATION_UNDEFINED. |
| `existingEncoding`, `encodeStatusIfNew` | The SPECS candidate on the same primary locator, with both exclusion forms; the status the tree alone would have (as in wave 1a) |
| `exclusionRule` | The M3W1B-EX-DOMAIN arm selection: `included` arms (ref, line, domains) and `notIncluded` adverse own-entry clauses with the reason |
| `witnesses[].alternativeResults` | The contract result under every recorded alternative on that chart, including the D-1 seat-label profile |
| `conditionEvidence` | A second J2 locator stating the condition (thien_tuong:04c: J2:219) |
| `predicateQuestion` | The open definition question (cu_mon:14, 單守) |
| `disputes`, `relations` | Dispute ids; the unit's Rule E relations (the full list is in top-level `relations[]`) |
| `status`, `publication` | The four axes plus rights and authentication. Always NOT_REVIEWED, WITHHELD, NONE, UNRESOLVED, UNRESOLVED. |
| `expected` | **Differs from star-specs.** It is the POSITIVE witness's result and decisive set, `{result, decisive, witness}`, not a Ref001 result. These units are per cell, not per chart. |

## 2. What `compile()` needs before these units can be staged

1. **Registry.** Load `conventions.local.json` next to the P1 `conventions.json` and P2 `p2-conventions.json`. It holds three unruled packet conventions, each D-8: `M3W1B-ROW-SEAT` (thien_tuong:08), `M3W1B-ATT-SCOPE` (cu_mon:02c) and `M3W1B-EX-DOMAIN` (the exclusion arm selection, unit-level; listed in `notComputable`). Without the file, `compile()` fails with `UNKNOWN_CONVENTION`. No unit that depends on an owner decision (D-1, D-3, D-8, D-8a) is READY; the builder enforces this.
2. **Pins.**
   - `p2-registry-pins.v1.json` pins Ref001 unit digests and `packetRef` is hard-coded to star-specs.json. A per-cell corpus needs its own pin set and packetRef (M3 task 3: remove the Ref001 hard-wiring).
   - The `source` descriptor is the same SPECS `sources.J2`, so its pin is unchanged.
3. **`encodeStatus` vocabulary.** READY, READY_PENDING_DECISION, ENCODABLE_PENDING_RESEARCH, NEEDS_PREDICATE and **MIGRATION_PENDING** (wave 1a vocabulary). thien_tuong:09 (J2:316) is MIGRATION_PENDING: J2:316 is the primary locator of `CSI-v1-tu_vi-menh-23` (same condition tree; in `v3-domain-rulings-p1/migration-register.json` under D-8). Migrate that candidate (H-P1-3) and add this cell's anchor; do not encode a second unit. Its `encodeStatusIfNew` is READY_PENDING_DECISION. The two exclusion forms are both kept: this unit's Thiên Tướng EX-4 arm (J2:326), and the SPECS candidate's Tử Vi counter-verse exclusion (J2:127/135/137/139) as the `EX-4 / WHICH_ENTRY_TU_VI` alternative. Which entry governs the pair is flagged D-8. A primary-line search of SPECS and star-specs found no other duplicate for any unit here. There is no NOT_COMPUTABLE status any more: thien_tuong:05b (僧道) and 15b (空門) follow wave 1a's 僧道 handling (a chart-conditioned vocational statement; the vocation scopes the statement and is never a condition node).
4. **Tree limits.** Every tree, and every alternative tree, is within 64 nodes, depth 8 and 8 children. These are the per-entry evaluator's limits in `conditional/contract.js`, stricter than the reviewed V3 limits of 256 / 16 / 16. Long or-lists, such as the 28-pair quorum of J2:312, are regrouped into or-groups of at most 8. This is a pure regrouping; the disjunction is unchanged.
5. **Placeholders.** Every `unresolved` leaf uses `operand: 'formation'`, because the evaluator rejects other operands as INVALID_LEAF. **These nodes are never formation predicates**: `formation` is only the evaluator's placeholder class. Use `nodes[].unresolvedReason`:
   - PREDICATE_UNSUPPORTED for a missing predicate (`predicateNeed`: body_palace, solo_host). These nodes are SOURCE_STATED; `compile()`'s current mapping would call them FORMATION_UNDEFINED, which is wrong for them;
   - CONVENTION_OPEN for PROJECT_CONVENTION placeholders (SCOPE-1, DSP-11, DSP-59);
   - READING_OPEN for `RU.READING_OPEN`;
   - FORMATION_UNDEFINED for `RU.UNDEFINED_SET`.

   Carry `nodes[].placeholderFor` into the unresolved operand's `blocker` (e.g. `H-P2-1 body_palace`), so the gap is named.

## 3. Missing predicates (H-P2-1) and non-computable operands

| Need | Units | Definition question | Chart data available |
| --- | --- | --- | --- |
| `body_palace` | cu_mon:07a, 07b, 07c, thien_tuong:13 (the J2:292 tail arm is no longer an exclusion of cu_mon:09: M3W1B-EX-DOMAIN) | 身命居子午宮 (J2:292): are Thân and Mệnh both at Tí/Ngọ, the same or opposite seat, or does Thân cư Mệnh? 照守身命 (J2:321): is it Thân **and** Mệnh, or either? | `chart.thanPalaceId`, `palaces[].isThan` (recorded in every witness as `observed.thanPalace` / `thanBranch`) |
| `solo_host` (單守) | cu_mon:14 | Which stars break 單守? (a) any other main star, which is always true at Tị/Hợi, so the word would be redundant; (b) any other star (SOLO-DEF NO_OTHER_STAR); (c) a named set. Not SOLO-DEF: that convention defines 獨守, by analogy with J2:467. | Star lists per palace |
| open readings, kept as placeholders | cu_mon:08c 遇; thien_tuong:04a/04b 同行; cu_mon:18 局中得遇 / 化吉; cu_mon:19 殺星; thien_tuong:10 吉星 | Research (RU.READING_OPEN / RU.UNDEFINED_SET). Never fill them from a roster. | — |

This matches [M3_PREDICATE_READINESS](../../../engineering/M3_PREDICATE_READINESS.md) (#277). That change enables no new named predicate: `solo_host` stays unapproved, and `host_stars` exact remains structural main-star solitude only. cu_mon:14 therefore keeps a placeholder. Under reading (a), the existing `host_stars` exact `[cu_mon]` would be MATCH at every Tị/Hợi chart.

Witness fixtures for a new predicate:
- **body_palace.** cu_mon:07a POSITIVE is Mệnh at Tí, Canh, female, cast 7/10/1970 20h. NEGATIVE: Mệnh at another seat. Add a fixture where Thân sits at Tí/Ngọ and one where it does not; the pool holds both (`observed.thanBranch`).
- **solo_host.** cu_mon:14 POSITIVE is Tị, Tân, male, cast 17/7/2001 2h. Its `observed.menhOther` lists the minor stars in Mệnh, which reading (b) needs.

## 4. Conventions, alternatives and the D-3 guard

The convention ids used, with the number of alternative rewrites in the packet:
- SCOPE-1 (22), DSP-59 (23), DSP-64 (22), DSP-11 (38), EX-2 (7: NO_ZONE and ANY_SINGLE);
- EX-4 (11, including one WHICH_ENTRY_TU_VI), EX-1 (5), DSP-58 (10);
- B3-ADJ-v1-016 (4), M3W1B-ROW-SEAT (1), M3W1B-ATT-SCOPE (1);
- SCH.BRIGHTNESS (16: the generated SEAT_LABEL_OWN_TABLE profile, side `both`); SCH.TU_HOA: no rewrite, `notComputable`;
- M3W1B-EX-DOMAIN: unit-level (the arm selection), LITERAL_EX4 in `notComputable`.

Every alternative is a full rewritten tree. NEUTRALIZE is side-aware: in a condition, TRUE under `and` and FALSE under `or`; in an exclusion, FALSE at every depth; an exclusion that empties becomes `null`. Alternatives that are structurally unreachable on every chart are not generated; they are listed in `inadmissible` (A3).

Notes for the executor:
- **D-1 seat-label profile.** `SCH.BRIGHTNESS / SEAT_LABEL_OWN_TABLE` (wave 1a's id) replaces each host brightness leaf, in the condition and the exclusion, by the seats the host's own Mệnh table labels with that grade (`SEAT_LABELS` in units.src.mjs). Treat it as a D-1 profile option, not a decisive PROJECT_CONVENTION; its result is in `witnesses[].alternativeResults`. It is decisive in the reviewer's sense: the results differ by profile (README, Method 4). Note that the runtime T1 grades differ from J2's own table (e.g. T1 grades Cự Môn H at Tị where J2:297 writes 旺), so a T1 profile would give yet other results.
- **Hóa operands** (cu_mon:07a arm, 07b, 07c, 18) are Tứ Hóa star ids (`hoa_ky`, `hoa_quyen`, `hoa_loc`, `hoa_khoa`) inside structural leaves. `transformedDependency` must evaluate them UNRESOLVED (TU_HOA_BINDING_UNRESOLVED), as the packet's evaluator does. No carrier is fixed.
- **Every table row** has `SCH.BRIGHTNESS/GRADE_AS_CONDITION` in `notComputable` and the D-1 seat-label blocker, whatever its polarity, so none is READY. Do not add a brightness leaf: the rows follow the seat-label precedent (CSI-v1-tu_vi-menh-03).
- **SCOPE-1 nodes** use the P2 shape `or(host_stars exact [host], placeholder)`: MATCH when the host is solo, UNRESOLVED when it is co-hosted. REPLACE is written out as a tree; ADD is SOLO_GATE_REMOVE; DIRECTIONAL is not computable. cu_mon:17 has **no** SCOPE-1 node: a solo gate can never hold at Sửu/Mùi (`inadmissible`).
- **EX-4 / EX-1 exclusions** follow M3W1B-EX-DOMAIN (`exclusionRule` per unit):
  - Cự Môn: J2:306 (female, 命陷) for rows 11, 13, 14, 15, 17 and verses 21b, 21c; J2:303 (male, EX-2) for row 09; the J2:292 tail (會羊陀火鈴化忌, quorum) for 07a.
  - Thiên Tướng: J2:326 (female, quorum) for rows 06, 09, 10, 11 and verse 16; J2:323 (male) for verse 13. J2:312 更加火鈴巨機 is an arm of no row.
  - Each sex arm is `and(native_sex, trigger)` under DSP-58, with the ALL_CHARTS alternative.
  - **One shape for 會-lists:** exclusion-side 會 / 來相會 lists use the DSP-59 quorum, with EX-2 ANY_SINGLE as the alternative; single-star 遇/逢 use EX-2.
- **thien_tuong:09** carries the SPECS candidate's exclusion as `EX-4 / WHICH_ENTRY_TU_VI`. When migrating CSI-v1-tu_vi-menh-23, keep both exclusion forms visible until D-8 decides which entry governs the pair.

## 5. Rule E relations

`relations[]` holds 53 entries: `{left, right? | external?, type, relationStatus, peerEffect, basis}`.
- **LIVE_PEER (4, unruled, fail-closed per A3):**
  - `cu_mon:10` with `07a` and with `07b`;
  - `cu_mon:12` with Thiên Cơ J2:149 (Mậu);
  - `cu_mon:11` with Thiên Cơ J2:147 (at Dậu).
- **External peers** are referenced by J2 line, clause and clause hash (`external.cellId`, `planClauseId` where the plan has a row), never by unit id. A live external peer carries `external.condition`, the literal row condition used only to decide liveness. When the Thiên Cơ cell is authored, replace it with that cell's unit and keep the relation.
- **Wave 1a.** thien_tuong:11 is shown with Vũ Khúc J2:186 (plan row M3B1-vu_khuc-10). Agreeing stems make it SHOWN_TOGETHER, not a live peer.
- **ENCODED_AS_EXCLUSION** relations (peerEffect NONE) are generated from `exclusionRule.included`: the counter-clause is already the unit's exclusion and must not be evaluated as a peer as well. Adverse clauses the rule leaves out are SHOWN_TOGETHER.

## 6. Witness fixtures (ENGINE_CAST)

There are 200 witnesses across `units[].witnesses`: 52 POSITIVE, 104 NEGATIVE, 27 UNRESOLVED, 15 EXCLUDED, 2 CONTESTED.
- Every unit has at least 1 POSITIVE and at least 2 NEGATIVE. The first NEGATIVE varies one stated operand with the host in Mệnh. The second NEGATIVE moves the seat (table rows) or has the host absent.
- Where the pool reaches it, a unit also has a chart where each of its conventions is decisive (contract §11), and a chart where the D-1 seat-label profile changes the result. What the pool never reaches is listed in `witness-inputs.json` → `neverDecisiveInPool`.

Each witness records:
- `cast {day, month, year, hour, gender}`, with gender 1 for male and -1 for female;
- `requiredFacts {palaces: [{palace, branch, main, has, lacks}], birthStem, sex}`, the `verify-lib` format plus birthStem and sex;
- `observed`: Mệnh branch, main and other stars, stem, year branch, sex, Thân palace and the Mệnh zone;
- `expected`, `decisive` and `alternativeResults` (the result under every recorded alternative, keyed `convention/alternative@side:path`).

Calendar certainty is COMPUTED for every one (no BOUNDARY_UNCERTAIN date). `node tools/verify-witnesses.mjs` re-casts all 200 with the production engine and checks the result, the decisive set and every alternative result; `witness-verification.json` reports 0 failures. These are **not independent goldens**: placements are engine output (F-01).

POSITIVE and CONTESTED fixtures (the full set is in the JSON):

| Unit | Witness | Role | Birth input (d/m/y h, sex) | Mệnh | Stem | Expected {decisive} |
| --- | --- | --- | --- | --- | --- | --- |
| `cu_mon:02a` | positive | POSITIVE | 24/3/1974 12h, M | Tuất: cu_mon | Giáp | UNRESOLVED |
| `cu_mon:02b` | positive | POSITIVE | 24/3/1974 12h, M | Tuất: cu_mon | Giáp | UNRESOLVED |
| `cu_mon:02c` | positive | POSITIVE | 24/3/1974 12h, M | Tuất: cu_mon | Giáp | UNRESOLVED {M3W1B-ATT-SCOPE} |
| `cu_mon:03` | positive | POSITIVE | 26/12/1981 20h, M | Mão: cu_mon+thien_co | Tân | UNRESOLVED {DSP-59} |
| `cu_mon:04` | positive | POSITIVE | 14/5/1987 2h, M | Thìn: cu_mon | Đinh | APPLIES |
| `cu_mon:05` | positive | POSITIVE | 13/12/1978 0h, M | Tí: cu_mon | Mậu | APPLIES |
| `cu_mon:06` | positive | POSITIVE | 23/12/2024 18h, F | Mão: cu_mon+thien_co | Giáp | APPLIES |
| `cu_mon:07a` | positive | POSITIVE | 7/10/1970 20h, F | Tí: cu_mon | Canh | UNRESOLVED |
| `cu_mon:07b` | positive | POSITIVE | 1/6/1975 10h, F | Tí: cu_mon | Ất | UNRESOLVED |
| `cu_mon:07c` | positive | POSITIVE | 1/6/1975 10h, F | Tí: cu_mon | Ất | UNRESOLVED |
| `cu_mon:08a` | positive | POSITIVE | 11/11/2011 2h, F | Tuất: cu_mon | Tân | UNRESOLVED |
| `cu_mon:08b` | positive | POSITIVE | 1/6/1975 10h, F | Tí: cu_mon | Ất | UNRESOLVED |
| `cu_mon:08c` | positive | POSITIVE | 11/12/1997 18h, F | Mão: cu_mon+thien_co | Đinh | UNRESOLVED |
| `cu_mon:08d` | positive | POSITIVE | 1/6/1975 10h, F | Tí: cu_mon | Ất | APPLIES |
| `cu_mon:09` | positive | POSITIVE | 26/5/1997 10h, M | Tí: cu_mon | Đinh | APPLIES |
| `cu_mon:09` | positive_decisive_dsp_58 | POSITIVE | 7/6/1989 0h, F | Ngọ: cu_mon | Kỷ | APPLIES_UNDER_CONVENTION {DSP-58} |
| `cu_mon:10` | positive | POSITIVE | 13/12/1978 0h, M | Tí: cu_mon | Mậu | CONTESTED |
| `cu_mon:11` | positive | POSITIVE | 12/4/2009 2h, M | Mão: cu_mon+thien_co | Kỷ | APPLIES_UNDER_CONVENTION {DSP-58} |
| `cu_mon:11` | contested | CONTESTED | 13/10/1965 2h, M | Dậu: cu_mon+thien_co | Ất | CONTESTED {DSP-58} |
| `cu_mon:12` | positive | POSITIVE | 11/12/1997 18h, F | Mão: cu_mon+thien_co | Đinh | APPLIES |
| `cu_mon:12` | contested | CONTESTED | 25/11/1968 16h, F | Mão: cu_mon+thien_co | Mậu | CONTESTED |
| `cu_mon:13` | positive | POSITIVE | 19/9/2021 2h, M | Thân: cu_mon+thai_duong | Tân | APPLIES_UNDER_CONVENTION {DSP-58} |
| `cu_mon:14` | positive | POSITIVE | 17/7/2001 2h, M | Tị: cu_mon | Tân | UNRESOLVED |
| `cu_mon:15` | positive | POSITIVE | 2/11/1963 0h, M | Tuất: cu_mon | Quý | APPLIES_UNDER_CONVENTION {DSP-58} |
| `cu_mon:16` | positive | POSITIVE | 14/5/1987 2h, M | Thìn: cu_mon | Đinh | APPLIES |
| `cu_mon:17` | positive | POSITIVE | 1/6/1981 8h, M | Sửu: cu_mon+thien_dong | Tân | APPLIES_UNDER_CONVENTION {DSP-58} |
| `cu_mon:18` | positive | POSITIVE | 2/9/1972 4h, M | Ngọ: cu_mon | Nhâm | UNRESOLVED |
| `cu_mon:19` | positive | POSITIVE | 24/3/1974 12h, M | Tuất: cu_mon | Giáp | UNRESOLVED |
| `cu_mon:20` | positive | POSITIVE | 16/3/1994 20h, M | Tị: cu_mon | Giáp | APPLIES |
| `cu_mon:21a` | positive | POSITIVE | 1/6/1975 10h, F | Tí: cu_mon | Ất | UNRESOLVED |
| `cu_mon:21b` | positive | POSITIVE | 10/7/1992 4h, F | Tị: cu_mon | Nhâm | UNRESOLVED |
| `cu_mon:21c` | positive | POSITIVE | 1/6/1975 10h, F | Tí: cu_mon | Ất | UNRESOLVED |
| `cu_mon:22` | positive | POSITIVE | 1/6/1975 10h, F | Tí: cu_mon | Ất | UNRESOLVED |
| `thien_tuong:02` | positive | POSITIVE | 3/9/1961 18h, F | Hợi: thien_tuong | Tân | APPLIES |
| `thien_tuong:03` | positive | POSITIVE | 10/2/1997 20h, F | Thìn: thien_tuong+tu_vi | Đinh | APPLIES_UNDER_CONVENTION {DSP-59} |
| `thien_tuong:04a` | positive | POSITIVE | 10/2/1997 20h, F | Thìn: thien_tuong+tu_vi | Đinh | UNRESOLVED |
| `thien_tuong:04b` | positive | POSITIVE | 28/10/2007 18h, F | Sửu: thien_tuong | Đinh | UNRESOLVED |
| `thien_tuong:04c` | positive | POSITIVE | 18/6/1987 12h, F | Tí: liem_trinh+thien_tuong | Đinh | APPLIES |
| `thien_tuong:05a` | positive | POSITIVE | 3/9/1961 18h, F | Hợi: thien_tuong | Tân | UNRESOLVED |
| `thien_tuong:05b` | positive | POSITIVE | 3/9/1961 18h, F | Hợi: thien_tuong | Tân | APPLIES |
| `thien_tuong:06` | positive | POSITIVE | 2/2/2008 14h, M | Ngọ: liem_trinh+thien_tuong | Đinh | APPLIES_UNDER_CONVENTION {DSP-58} |
| `thien_tuong:07` | positive | POSITIVE | 26/4/2015 2h, F | Mão: thien_tuong | Ất | APPLIES |
| `thien_tuong:08` | positive | POSITIVE | 15/5/1960 16h, M | Dậu: thien_tuong | Canh | APPLIES |
| `thien_tuong:09` | positive | POSITIVE | 7/1/1988 16h, M | Thìn: thien_tuong+tu_vi | Đinh | APPLIES_UNDER_CONVENTION {DSP-58} |
| `thien_tuong:10` | positive | POSITIVE | 21/2/2008 14h, M | Mùi: thien_tuong | Mậu | UNRESOLVED |
| `thien_tuong:11` | positive | POSITIVE | 22/1/1968 22h, M | Dần: thien_tuong+vu_khuc | Đinh | APPLIES_UNDER_CONVENTION {DSP-58} |
| `thien_tuong:12` | positive | POSITIVE | 20/3/1966 20h, F | Tị: thien_tuong | Bính | APPLIES |
| `thien_tuong:13` | positive | POSITIVE | 4/2/1996 4h, M | Hợi: thien_tuong | Ất | UNRESOLVED |
| `thien_tuong:14` | positive | POSITIVE | 4/2/1996 4h, M | Hợi: thien_tuong | Ất | APPLIES |
| `thien_tuong:15a` | positive | POSITIVE | 6/11/1980 16h, M | Dần: thien_tuong+vu_khuc | Canh | APPLIES |
| `thien_tuong:15b` | positive | POSITIVE | 22/1/1968 22h, M | Dần: thien_tuong+vu_khuc | Đinh | APPLIES |
| `thien_tuong:16` | positive | POSITIVE | 10/2/1997 20h, F | Thìn: thien_tuong+tu_vi | Đinh | UNRESOLVED {DSP-11, SCOPE-1} |
| `thien_tuong:17` | positive | POSITIVE | 14/9/1986 18h, F | Tí: liem_trinh+thien_tuong | Bính | APPLIES_UNDER_CONVENTION {DSP-64} |
| `thien_tuong:17` | positive_decisive_dsp_59 | POSITIVE | 16/10/1991 4h, F | Thân: thien_tuong+vu_khuc | Tân | APPLIES_UNDER_CONVENTION {DSP-59} |

## 7. Not done here

- **No backend, script, frontend or CI change.**
- **No predicate implementation.**
- **No release.** No reviewer registration, approval or authorisation record is created or claimed.
- **Hosted CI is pending:** the Actions quota is exhausted. Local research CI was run (README, Reproduce).
