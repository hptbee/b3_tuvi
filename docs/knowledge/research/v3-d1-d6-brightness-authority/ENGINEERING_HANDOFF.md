# Engineering handoff: brightness-dependent conditions (for Codex B)

**Precondition:** the owner adopts D-1 as proposed in [DECISION_PROPOSAL.md](DECISION_PROPOSAL.md). Until then, keep `SCH.BRIGHTNESS` at `BRIGHTNESS_UNAPPROVED`, as `v3-domain-rulings-p1/conventions.json` requires. Every brightness leaf then stays `UNRESOLVED`. Nothing here authorizes activation.

**Do not modify:**
- the frozen M3 Wave 1a/1b packets;
- `conventions.json`;
- `starStatus.json`;
- `tuviRules.mjs`;
- the P2 runtime of another owner.

This document is a contract for a later, separately authorized change.

## 1. Binding rule

| Clause source (`unit.locator.source`) | Bound profile | Vocabulary served |
| --- | --- | --- |
| `J2` (iztro Juan2, `derived-juan2.txt`) | `w2-iztro-juan2` | J2 printed labels; fold INF-W2-FOLD-01 inside this profile only |
| T1 (Tân Biên) | none yet. `rt-engine-convention` is engine output, and its record forbids using it as a source fallback. | the leaf is `UNRESOLVED`, reason `PROFILE_NOT_BOUND`, until a registered T1 profile is approved |
| anything else | none | the leaf is `UNRESOLVED`, reason `PROFILE_NOT_BOUND` |

`wqc-qing-ws2` is bound to no clause. Never select a profile from the chart, a user choice, or a fallback chain.

## 2. Leaf evaluation

The frozen units encode the clause's word as runtime letters: `{op: 'brightness', target, star, grades: [...]}`. For a J2-bound leaf, decode the letters back to the clause's own word family. Never compare them with the runtime letters at the seat.

| Leaf letters | J2 word family (after fold) |
| --- | --- |
| `M` | 廟 (入廟, 庙) |
| `V` | 旺 (旺地, 旺宮) |
| `Đ` | 得地 |
| `B` | 平和 (和平) |
| `H` | 陷 (陷地, 陷宮) |
| three or more letters | complement: "not" the missing letters' words (e.g. `[V, Đ, B, H]` = 不入廟). Graded seats 不得地 and 利益 satisfy it. An unmarked seat is still `UNRESOLVED` (step 3). |

Steps:
1. Locate the host star's branch at `target`. If it is absent, follow the existing star-presence semantics. If it is unknown, the leaf is `UNRESOLVED`.
2. Read the bound profile's cell at that branch.
   - **閑 overlay:** never dropped silently. If the seat carries 閑 and a reading of 閑 could change the result, the leaf is `UNRESOLVED` (`OVERLAY_PENDING_Q-BR-01A`). That is the case when the leaf's word is the printed grade, or the word is 陷 (reading A3: 閑 = 陷). For any other word the printed grade decides. A clause naming 閑 is `UNRESOLVED`.
3. Compute the result from the cell:
   - `UNRESOLVED` (`UNMARKED_IN_SOURCE`): the cell has no grade (`(無標)` or blank).
   - `MATCH`: every component is in the family (or every component is outside it, for a complement leaf).
   - `NO_MATCH`: no component is.
   - `CONTESTED`: the components are mixed.
4. **No-referent rule.** The leaf is `UNRESOLVED` (`WORD_HAS_NO_SEAT_IN_OWN_TABLE`) when the bound table grades no seat at all with the leaf's word, and no reader ruling names the referent. This applies today to every 陷 leaf of Cự Môn and Vũ Khúc; a ruling would come from Q-BR-01 part B. Do not turn such a leaf into an always-`NO_MATCH`.
5. A profile that is not approved returns `UNRESOLVED` (`PROFILE_NOT_APPROVED`). `brightnessProfiles.js` already does this.

`UNRESOLVED` and `CONTESTED` propagate through the existing Kleene evaluation and never collapse to `NO_MATCH`.

**Divergence from the frozen Wave 1 alternatives.** The frozen packets generate a `SCH.BRIGHTNESS / SEAT_LABEL_OWN_TABLE` alternative per unit, with projections in `witnesses[].alternativeResults`, `EX4_SEAT_LABEL_NOTES` and wave 1b README:53. Those alternatives evaluate a no-referent 陷 leaf as `NO_MATCH` (e.g. cu_mon:22 → DOES_NOT_APPLY), and they drop 閑. This contract differs: both cases are `UNRESOLVED` (steps 2 and 4). Do **not** reuse those frozen alternatives or their projected results as the D-1 implementation. They stay as research projections. The decoding table is the authoring convention of the Wave 1 packets, not a grade crosswalk. A later schema version should carry the clause word directly, for example `words: ['陷']`.

## 3. Seat-label rows

There are 11 seat-label rows:
- Cự Môn: 09, 10, 12 and 16;
- Thiên Tướng: 06–12.

These rows carry no brightness leaf. Their seat is defined by the row itself (`SCH.BRIGHTNESS/GRADE_AS_CONDITION`). Under the proposed D-1 the row's label is read from the same J2 lines (`SEAT_LABELS` in the unit sources), so the row is `MATCH` at its own seats. Do not add a brightness leaf to them.

## 4. Wave 1 results per leaf

Full per-unit data is in [brightness-authority.json](brightness-authority.json) (`wave1Handoff`); the table is in [MATRIX.md](MATRIX.md).

- **T1** is shown only to make the effect of the decision visible. It must not be used for these J2 clauses.
- **J2 own** is what the bound profile yields.
- **Witness requirements** are the Mệnh-branch seats an engine-cast fixture must cover:
  - **positive:** a seat in "J2 match";
  - **negative:** a seat in "J2 no match";
  - **unknown:** a seat in "J2 unknown", or any seat while the profile is unapproved.

| Star, word | J2 lines | T1 match | J2 match | J2 no match | J2 unknown | Units |
| --- | --- | --- | --- | --- | --- | --- |
| Phá Quân 陷 (H) | 369–374 | Dần Mão Tị Thân Dậu Hợi | **Mão Dậu** | Tí Sửu Dần Thìn Ngọ Mùi Tuất | Tị Hợi; Thân (得地;閑) pending Q-BR-01 A | pha_quan 08, 09, 10b, 11, 13, 15, 16, 17, 18, 21c, 24b |
| Phá Quân 廟 (M) | 369–374 | Tí Ngọ | Tí Ngọ | other 8 | Tị Hợi | pha_quan 19 |
| Vũ Khúc 廟 (M) | 184–189 | Sửu Thìn Mùi Tuất | Sửu Thìn Mùi Tuất | other 8 | — | vu_khuc 03b, 07a (not decisive) |
| Vũ Khúc 陷 (H) | 184–189 | Tị Hợi | **none (no referent)** | — | all, pending Q-BR-01 B (G2); Thân (得地;閑) is the B-b candidate | vu_khuc 06a, 06b, 07b, 08–13 |
| Cự Môn 廟 (M) | 294–299 | Mão Dậu | **Dần Mão Thân Dậu** | other 8 | — | cu_mon 02a, 08a, 19 |
| Cự Môn 不入廟 (V Đ B H) | 294–299 | 10 seats | Tí Sửu Thìn Tị Ngọ Mùi Tuất Hợi | Dần Mão Thân Dậu | — | cu_mon 02b, 02c |
| Cự Môn 旺 (V) | 294–299 | Tí Dần Ngọ | **Tí Tị Ngọ Hợi** | other 8 | — | cu_mon 21a, 21b, 21c |
| Cự Môn 陷 (H) | 294–299 | Sửu Thìn Tị Mùi Tuất | **none (no referent)** | — | all, pending a new reader question (lowest seat is 不得地 at Sửu/Mùi) | cu_mon 08b, 11, 13, 14, 15, 17, 21b, 21c, 22 |
| Thiên Tướng 廟 (M) | 314–319 | Dần Thân | **Tí Sửu Dần Ngọ Thân** | other 7 | — | thien_tuong 05a |

Implementable after D-1 with no other blocker (6):
- `P2M3:pha_quan:menh:19`
- `P2M3:vu_khuc:menh:03b`
- `P2M3:vu_khuc:menh:07a`
- `M3:menh:cu_mon:10`
- `M3:menh:cu_mon:12`
- `M3:menh:cu_mon:16`

The other 44 units keep at least one blocker after D-1:
- 18 need the referent ruling above;
- 20 have a 閑 seat pending Q-BR-01 part A, e.g. `pha_quan:24b` at Thân;

The two groups overlap. Every unit also lists its own remaining blockers in the JSON. Those blockers include:
- D-8 / D-8a;
- D-3 (Tứ Hóa);
- H-P2-1 predicates;
- `RU.UNDEFINED_SET`;
- `MIGRATION_PENDING` duplicates.

## 5. Tests to write with the implementation

1. Binding:
   - every J2 unit resolves `w2-iztro-juan2`;
   - an unbound source returns `PROFILE_NOT_BOUND`;
   - no code path reads `starStatus.json` for a J2 leaf.
2. For each row of the table in §4, check one seat of each kind, using engine-cast charts with the host in Mệnh:
   - a positive seat;
   - a negative seat;
   - an unknown or no-referent seat.

   Expected values come from this table, not from a run.
3. A complement leaf (`cu_mon:02b`) matches at Sửu/Mùi (不得地) and fails at Dần/Thân (入廟).
4. Phá Quân at Tị/Hợi (unmarked) and at Thân (得地;閑) is `UNRESOLVED` for a 陷 leaf, never `NO_MATCH`. At Thân a 廟 leaf is `NO_MATCH`.
5. Unapproved profile: every leaf is `UNRESOLVED`, and the outputs equal today's.
6. Mutations that must be rejected:
   - swapping the bound profile to T1;
   - filling an unmarked cell;
   - treating 不得地 as 陷;
   - treating 落陷 as 陷 across profiles.
