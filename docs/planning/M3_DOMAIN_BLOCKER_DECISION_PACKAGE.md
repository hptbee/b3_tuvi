# M3 domain blocker decision package (Mệnh units)

| Field | Value |
| --- | --- |
| **Status** | **PROPOSED, NOT ADOPTED.** This file records **no owner decision, no adoption and no approval.** Every recommendation is a non-binding `DOMAIN_RECOMMENDATION`. Nothing here changes a profile, a binding, a convention registry, a frozen packet, runtime code or a release. |
| Prepared by | An AI domain analyst (Claude, model `claude-opus-5-5`), from a task delegated by an orchestrating agent. That delegation is not an owner decision. |
| Baseline | Branch `claude/domain-m5-unblocking` at `e225984a` (merge of #298) |
| Roadmap | [MASTER_ROADMAP](MASTER_ROADMAP.md) M3 (and M5 for D-2); [CURRENT_STATUS](CURRENT_STATUS.md) F-06, F-07, F-19, F-20 |
| Input packets | Wave 1a/1b (integrated, withheld) and Wave 2a/2b/2c plus the existing-content reconciliation (merged research, not integrated). Links in §2. |

Owner decisions are recorded only by the owner, in a separate record that names itself as an adoption. An agent must not tick any option below.

## 1. Summary

Rows are ordered by the number of M3 units that carry the blocker. "Unlockable" counts units whose **only** remaining blocker group is that row; see §2 for the exact rule.

| # | Blocker | Units affected (count; packets) | Unlockable on resolution | Adopted contract or record resolves it? | Owner action |
| --- | --- | --- | --- | --- | --- |
| 1 | **D-8** coding conventions: exclusion domain, attachment/seat readings, registry conventions (DSP-59/64/11/12/58/65, B3-ADJ-v1-016) | **199** (W1A 19, W1B 30, W2A 35, W2B 43, W2C 67, GAP 5) | **28** with registry and packet-local scope; **14** with registry scope only (§3.1) | **No.** Roadmap V3 §5 D-8 open; registry entries are AI research conventions | Choose D8-A-registry / D8-B / D8-C, and separately whether packet-local rulings are in scope (§3.1) |
| 2 | **D-1/D-6** brightness binding and grade readings | **165** strictly D-1-tagged (W1A 23, W1B 27, W2A 26, W2B 27, W2C 62); 166 including the Q-BR-01/HWF-10 tags (W2A 27) | **20** (Wave 1: 6 of 10 fully per the D-1 spec) | **No.** [OD-D1-D6](OD_D1_D6_BRIGHTNESS_DECISION.md) is `OWNER_ADOPTION_REQUIRED` | Adopt OD-D1-D6 §6, name two reviewers; settle M3W2C-DN-GRADE (§3.2) |
| 3 | **D-3** Tứ Hóa interpretation semantics | **67** (W1A 10, W1B 4, W2A 8, W2B 15, W2C 30) | **2** | **No.** [OD-D3](OD_D3_TUHOA_DECISION.md) outcome is "NO ADOPTION"; §6 unticked | Tick OD-D3 §6 second question (§3.3) |
| 4 | **Undefined cát/sát star sets** (RU.UNDEFINED_SET) | **52** (W1A 18, W1B 3, W2A 3, W2B 10, W2C 17, GAP 1) | **5** | **No.** Registry: "UNRESOLVED placeholder", open research A-45 | None yet: research first (§3.4) |
| 5 | **Open readings / disputed source operands** (RU.READING_OPEN, RU.MARKER, RB-W1A) | **47** (W1A 3, W1B 5, W2A 7, W2B 11, W2C 19, GAP 2) | **8** | **No** | None: research (§3.5) |
| 6 | **D-8a** SCOPE-1 clause scope | **46** (W1A 6, W1B 11, W2A 8, W2B 6, W2C 13, GAP 2) | **15** | **No.** Escalated; recommended D8a-0 records no choice | Choose D8a-0 / R / D / A (§3.6) |
| 7 | **Body palace (Thân)** predicate `body_palace` | **26** (W1A 7, W1B 4, W2B 1, W2C 12, GAP 2) | **1** | **No.** AM-BODY is `PROPOSED_NOT_ADOPTED` | Contract review of AM-BODY; 命身 reading under D-8 (OQ-5) (§3.7) |
| 8 | **Migration and cross-entry exclusion** | **9** units (all MIGRATION_PENDING) + 71 of 80 existing SPECS candidates | **1** | **No.** OQ-3, OQ-4 open (D-8) | Answer OQ-3, OQ-4 (§3.8) |
| 9 | **`birth_year_branch`** predicate | **7** (W1A 1, W2B 2, W2C 4) | **1** | No predicate exists; meaning is not disputed | No owner action; engineering plus contract §5.1 fixtures (§3.9) |
| 10 | **Day/night birth** (M3W2C-DN-GRADE + `day_night_birth`) | **5** (W2C) | **3** | **No.** AM-DAY-NIGHT is `PROPOSED_NOT_ADOPTED` | Choose DN-GRADE rule and a boundary rule (§3.10) |
| 11 | Brightness reader questions (Q-BR-01 閑, B4D03/HWF-10) tagged on the unit | **3** (W2A) | **0** | **No.** `BLOCKED` on a qualified reader | No owner option; human read (§3.2) |
| 12 | `birthplace_region` | **2** (W1A) | **2** | Not chart data | Product question only (§3.9) |
| 13 | **SOLO host** (`solo_host`, 獨守) | **1** (W1B) | **0** | **No.** SOLO-DEF is an AI project convention | Covered by D-8 (§3.11) |
| 14 | **D-2** formation interpretive authority | **0** | 0 | **No.** D-2 is not adopted | Not needed for M3; M5 prerequisite (§3.12) |

**Totals** (counted, §2):
- 313 units in six packets, 313 distinct ids; 22 `READY`; **291 distinct blocked units**.
- Wave 1 blocked: 89 (equals [M3_WAVE1_INTEGRATION_HANDOFF](../engineering/M3_WAVE1_INTEGRATION_HANDOFF.md) "89 units lack positive authority"). Wave 2 and gap units blocked: 202.
- 269 blocked units carry at least one owner-gated blocker (rows 1, 2, 3, 6, 10). 22 carry only research or predicate blockers. 170 carry only owner-gated blockers.
- Units per number of blocker groups, with D-8's three subgroups (EX, REG, ATT) merged into one group as in the "unlockable" rule: 1 group 86; 2 groups 103; 3 groups 75; 4 groups 23; 5 groups 4. So 205 of 291 blocked units (70%) need more than one resolution. (If the D-8 subgroups are counted as separate groups, the histogram is 82 / 91 / 63 / 39 / 14 / 2, with 209 multi-blocker units.)

**Joint resolutions** (units with no blocker outside the named set). Every row that includes D-8 assumes D-8 is resolved for **both** registry and packet-local conventions (§3.1). Under registry scope only, these figures are lower.

| Resolved together | Units unlocked |
| --- | ---: |
| D-1 + D-3 | 22 |
| D-3 + D-8 | 36 |
| D-8 + D-8a | 47 |
| D-1 + D-8a | 51 |
| D-1 + D-8 | 87 |
| D-1 + D-3 + D-8 | 122 |
| D-1 + D-3 + D-8 + D-8a | 165 |
| the four above + Q-BR/HWF-10 tags | 167 |
| the four above + day/night | 170 |
| `body_palace` + `birth_year_branch` | 2 |
| `body_palace` + `birth_year_branch` + D-8 | 33 |
| undefined sets + open readings | 14 |

The D-1 and D-8 pair dominates: 21 units are blocked by exactly D-1 + exclusion-domain D-8, the largest single signature.

## 2. Method (reproducible)

**Inputs.** The `units[]` arrays of six frozen packet files:

| Tag | File | Units |
| --- | --- | ---: |
| W1A | [menh-wave1a-units.json](../knowledge/research/v3-m3-menh-wave1a-units/menh-wave1a-units.json) | 54 |
| W1B | [wave1b-units.json](../knowledge/research/v3-m3-menh-wave1b-units/wave1b-units.json) | 50 |
| W2A | [wave2a-units.json](../knowledge/research/v3-m3-menh-wave2a-units/wave2a-units.json) | 44 |
| W2B | [wave2b-units.json](../knowledge/research/v3-m3-menh-wave2b-units/wave2b-units.json) | 62 |
| W2C | [wave2c-units.json](../knowledge/research/v3-m3-menh-wave2c-units/wave2c-units.json) | 98 |
| GAP | [gap-units.json](../knowledge/research/v3-m3-menh-wave2-existing-reconciliation/gap-units.json) | 5 |

Existing SPECS candidates are counted separately from [migration-inventory.json](../knowledge/research/v3-m3-menh-wave2-existing-reconciliation/migration-inventory.json) `blockers` (§3.8).

**Rule.** A unit is blocked when its `blockers[]` is non-empty. In all six files, every non-`READY` unit has a non-empty `blockers[]` and no `READY` unit has one, so "blocked" equals "not READY". Each blocker string is mapped to one group by the first matching rule:

| Group | Match on the blocker string |
| --- | --- |
| MIG | `existing SPECS candidate` or `which entry governs the pair` |
| DN | `day_night_birth` or `M3W2C-DN-GRADE` |
| BR_READ | `Q-BR-01`, `HWF-10` or `B4D03`, unless the string starts with `D-8` |
| D1 | starts with `D-1` |
| D3 | starts with `D-3` |
| D8A | starts with `D-8a` |
| D8 (EX) | `EX-DOMAIN` or `EX-QUATRAIN` |
| D8 (REG) | starts with `DSP-59`, `DSP-64`, `DSP-11`, `DSP-12`, `DSP-58`, `DSP-65` or `B3-ADJ-v1-016` |
| D8 (ATT) | any other string starting with `D-8`, `M3W1B-ROW-SEAT` or `DSP-40` |
| BODY | `body_palace` (condition or exclusion arm) |
| SOLO | `solo_host` |
| SET | `RU.UNDEFINED_SET` |
| YB / REGION | `birth_year_branch` / `birthplace_region` |
| OPEN | `RU.READING_OPEN`, `RU.MARKER`, `RB-W1A-01/02` |

No blocker string was left unclassified. **Affected** = units with at least one string in the group. **Unlockable on resolution** = affected units whose every group is that group (for D-8, any of its three subgroups). Joint counts use the same rule with a set of groups.

**Known limits of the rule.**
- Wave 1a writes bare `D-8` for its attachment conventions (ATT-CONT, EX-2, and others). These fall in D8 (ATT).
- The six `D-8 (which entry governs the pair)` strings are D-8 questions, but they always sit on migration units, so they are tallied under MIG.
- `D-8 (M3W2A-341-READING …HWF-10)` is tallied under D-8, as the packet labels it.
- "Unlockable" means the unit loses its blocker-derived withholding. It does not mean every chart becomes determinate: pending cells (閑, no-referent 陷, UNKNOWN cells, profile-dependent Hóa) still give `UNRESOLVED` on some charts.

A ~60-line Node script did the counting. It was kept in the session scratchpad and not committed; the table above is enough to rebuild it.

## 3. Decision matrix

### 3.1 D-8: project and packet coding conventions (199 units; 28 unlockable, 14 of them only with packet-local scope)

**Units.**
- Exclusion domain (M3W1B/W2A/W2B-EX-DOMAIN, M3W2D-EX-QUATRAIN; which own-entry adverse clauses become EX-4/EX-1 arms): 99.
- Attachment and seat readings (ATT-CONT, M3W1B-ATT-SCOPE, M3W1B-ROW-SEAT, M3W2A-TWO-SEAT, M3W2A-341-READING, M3W2A-WITNESS-VARIANT, M3W2B-IDLE-DEF, M3W2B-ABBREV-QU, M3W2B-SEAT-VARIANT, M3W2B-STEM-BRANCH-LIST, M3W2C-SEAT-SPLIT/PAIR, DSP-40, W1A-YEAR-PILLAR, M3W2D-SHEN-HOST, M3W2D-SANHE-OWN): 98.
- Registry conventions: DSP-64 on 39 units, DSP-59 on 28, DSP-11 on 21, DSP-12 on 16, B3-ADJ-v1-016 on 9, DSP-58 on 6, DSP-65 on 5. In all, 64 units.

Unlockable (28):
- REG only, 14: cu_mon:03, 20; thien_tuong:03, 15a, 15b, 17; thien_co:03a, 03c; thien_luong:04; liem_trinh:04, 06; that_sat:04, 20; thai_am:13a.
- EX only, 4: thien_co:17, thien_luong:17a, that_sat:08a, 16a.
- ATT only, 6: vu_khuc:04b, 16b; liem_trinh:08b; that_sat:07c; thai_am:05c, 05d.
- Mixed D-8 subgroups, 4: that_sat:07a, 18; liem_trinh:28; thien_phu:16b. Each of these carries at least one packet-local ruling (EX-DOMAIN, SEAT-VARIANT, IDLE-DEF, ABBREV-QU or SANHE-OWN).

**Scope dependency.** Only the 14 REG-only units unlock if D-8 covers the registry conventions alone. The other 14 depend on extending D-8 to packet-local AI rulings: the 10 EX-only or ATT-only units, plus the 4 mixed units.

**Evidence.**
- Registry: [v3-domain-rulings-p1 conventions.json](../knowledge/research/v3-domain-rulings-p1/conventions.json). Its authority field reads "AI domain research … Owner decisions D-1..D-8 stay open".
- Packet-local registries: each packet's `conventions.local.json`, and [m3w1a-conventions.json](../knowledge/research/v3-m3-menh-wave1a-units/m3w1a-conventions.json).
- Ruling questions per packet: [W2A handoff §3](../knowledge/research/v3-m3-menh-wave2a-units/ENGINEERING_HANDOFF.md) and [W2C handoff §6](../knowledge/research/v3-m3-menh-wave2c-units/ENGINEERING_HANDOFF.md).

**Disputed.**
- Arm selection: which adverse clauses exclude a favourable row. Under OD-INTERP-01/02 the dropped arms stay visible as their own units, never hidden.
- Quorum and zone for meeting verbs (DSP-59/64).
- Seat attachment for seatless stem verdicts.
- The meaning of 落閑宮 (IDLE-DEF) and of 曲 (ABBREV-QU).

**Adopted record?** None. [TUVI_INTERPRETATION_ROADMAP_V3 §5](TUVI_INTERPRETATION_ROADMAP_V3.md) lists D-8 as open. The options are in [OWNER_DECISION_OPTIONS D-8](../knowledge/research/v3-domain-rulings-p1/OWNER_DECISION_OPTIONS.md).

**Safe now, without adoption:**
- Decisiveness reporting (H-P1-4).
- Evaluating every recorded alternative per witness.
- Registering the packet-local conventions in the compiler, so that units compile with positive authority withheld (already done for Wave 1).

**Owner adoption required:** yes, for any positive result that depends on a convention.

**Owner-ready options:**

| Option | Meaning | Consequence for M3 |
| --- | --- | --- |
| **D8-A-registry (recommended default)** | This is what [OWNER_DECISION_OPTIONS D-8](../knowledge/research/v3-domain-rulings-p1/OWNER_DECISION_OPTIONS.md) recommends. The p1 registry conventions (DSP-*, B3-ADJ-v1-016) stay disclosed `PROJECT_CONVENTION`s. Results are `APPLIES_UNDER_CONVENTION`, and alternatives and decisiveness stay visible. Packet-local AI rulings stay blocked until the separate choice below is made. | Unlocks 14 alone. Exclusion-domain rulings (99 units) and attachment/seat rulings stay blocked. Public text must say "theo quy ước của B3". |
| D8-A-extended (separate explicit owner choice) | D8-A-registry, plus the packet-local AI rulings (EX-DOMAIN arm selection, seat and attachment rulings, IDLE-DEF, ABBREV-QU and the others in §3.1) as disclosed conventions. OWNER_DECISION_OPTIONS predates the packet-local registries and does not cover them. | Unlocks 28 alone, 87 with D-1, 165 with D-1 + D-3 + D-8a. Of the 28, 14 depend on this extension. It puts AI arm-selection rulings on 99 units behind a convention label, so it needs its own owner statement. |
| D8-B | The owner rules individual conventions (for example the DSP-64 zone), as B3 policy. | Unlocks per ruling; slow. Each ruling is reviewable on its own. |
| D8-C | Drop conventions; every such node is `UNRESOLVED`. | 199 units stay withheld for good. Not recommended. |

### 3.2 D-1/D-6: brightness binding and grade readings (166 units; 20 unlockable)

**Units.**
- `D-1 (SCH.BRIGHTNESS)` leaves on 108 units.
- `D-1 (seat label: SCH.BRIGHTNESS/GRADE_AS_CONDITION)` table rows on 67.
- Bare `D-1` (W1A) on 23.
- Units with both forms are counted once.

Unlockable (20):
- W1A: pha_quan:08, 19, 24b; vu_khuc:03b, 06a, 07a.
- W1B: cu_mon:10, 12, 16, 22.
- W2A: thien_co:10.
- W2B: liem_trinh:07, 21; that_sat:17a.
- W2C: thai_duong:17; thai_am:06b, 08; tham_lang:05b, 10, 17.

The [D-1 spec §9](../engineering/D1_D6_IMPLEMENTATION_SPEC.md) independently names only 6 Wave 1 units as fully implementable after D-1 (pha_quan:19, vu_khuc:03b, 07a, cu_mon:10, 12, 16). The other four carry Q-BR-01 reader dependencies in `brightness-authority.json` `wave1Handoff`. Of the 10 Wave 2 units, thien_co:10, that_sat:17a, thai_am:06b, tham_lang:05b and tham_lang:17 contain 閑 seats (`OVERLAY_PENDING_QBR01A`), so they stay partly `UNRESOLVED` after adoption.

**Evidence. Do not redo it.**
- 168-cell brightness research: [v3-d1-d6-brightness-authority](../knowledge/research/v3-d1-d6-brightness-authority/README.md), [DECISION_PROPOSAL](../knowledge/research/v3-d1-d6-brightness-authority/DECISION_PROPOSAL.md).
- [OD-D1-D6](OD_D1_D6_BRIGHTNESS_DECISION.md) R1–R19.
- Per-packet source-bound projections: W2A handoff §2, [W2B handoff §4](../knowledge/research/v3-m3-menh-wave2b-units/ENGINEERING_HANDOFF.md), W2C handoff §3.

**Disputed.**
- The binding itself.
- 閑 (Q-BR-01 A).
- The referents of 陷 where the host's table has no 陷 seat (Q-BR-01 B).
- 利/利益.
- 天梁 申 (J2:338 陷 against J2:341 入廟; B4D03/HWF-10; 6 units carry `M3W2A-341-READING`).
- **M3W2C-DN-GRADE.** J2:164 grades Thái Dương by birth time, while J2:165–170 grade it by seat. The W2C handoff §3 says this must be settled before any Thái Dương grade leaf is wired. It reaches all Thái Dương table rows, not only the 5 units that carry the tag (thai_duong:17, for example, is D-1-only).

**Adopted record?** No. OD-D1-D6 status is `OWNER_ADOPTION_REQUIRED`: "Nothing in this file is adopted".

**Safe now.** The source-bound evaluator already exists unwired, with every binding `adopted: false` ([bindings.js](../../backend/src/knowledge/semantics/sourceBrightness/bindings.js), [sourceBrightness.js](../../backend/src/knowledge/semantics/sourceBrightness/sourceBrightness.js)). Fixtures can be prepared from the packets' `brightnessProjection` and `sourceWords`.

**Owner adoption required:** yes. Steps: binding, then approval with two real reviewers named by the owner (R6), then wiring (D-1 spec §9).

**Owner-ready options:**

| Option | Consequence |
| --- | --- |
| **Adopt OD-D1-D6 §6 as drafted (recommended)**, with D-1 and D-6 separable | 20 units unlock alone. With D-8 at extended scope (§3.1), 87 unlock. Chart display gains the "theo Tân Biên" label (D-6). Two reviewers must still be named before cells serve. |
| Adopt D-1 (items 1–6) only; defer D-6 (item 7) | Same M3 effect. No visible chart change yet. |
| No adoption | 166 units stay withheld; M3 stays `PARTIAL` for every grade-keyed clause. |
| One universal table (runtime / T1) | Rejected in the research: it changes 37 of the 50 Wave 1 outcomes and imposes one school on another's text (R2, R4). |

**DN-GRADE sub-decision** (packet `packetDisputes`):

| Option | Consequence |
| --- | --- |
| **COMBINED (recommended):** a grade leaf is determinate only when the seat grade and the birth-time grade agree | Fail-closed. Determinate only for a day birth at Dần–Ngọ and a night birth at Tí, Sửu, Tuất, Hợi. Needs `day_night_birth` (§3.10). |
| SEAT_TABLE_GOVERNS | Thái Dương leaves need no day/night input; thai_duong:04c unlocks. Ignores a SOURCE_FACT line. |
| BIRTH_TIME_GOVERNS | Every Thái Dương grade leaf needs `day_night_birth`. Ignores the seat table. |
| SEAT_HALF | No conflict, but it needs an undefined seat set. Not computable today. |

### 3.3 D-3: Tứ Hóa interpretation semantics (67 units; 2 unlockable)

**Unlockable:** pha_quan:21b, thai_duong:20a. With D-1: 22. With D-8: 36.

**Evidence. Do not redo it.**
- 40-cell research: [v3-d3-tuhoa-authority](../knowledge/research/v3-d3-tuhoa-authority/README.md), [MATRIX](../knowledge/research/v3-d3-tuhoa-authority/MATRIX.md).
- [OD-D3](OD_D3_TUHOA_DECISION.md) L-01…L-17.
- Per-witness `tuHoaProfileResults` and `tuHoaCrossProfile` in W2B and W2C. These are the fixtures for [D3 spec §5](../engineering/D3_IMPLEMENTATION_SPEC.md).

**Disputed.** Four cells: 庚 Khoa, 庚 Kỵ, 辛 Quyền, 壬 Khoa. Separately, the 化X lexical reading (host carrier or marker in the host palace; RU.READING_OPEN `MARKER_IN_HOST`/`HOST_CARRIER`). D-3 does not settle that reading (D3 spec §5.4; AM-TRANSFORM is `PROPOSED_NOT_ADOPTED`).

**Adopted record?** No. Its "Outcome: NO ADOPTION" keeps the chart-casting table only; no interpretation profile is chosen.

**Safe now.** The complete-profile module exists unwired ([tuHoaProfiles.js](../../backend/src/knowledge/tuHoa/tuHoaProfiles.js): `tuHoaCarrier`, `tuHoaCarriersAcrossProfiles`). The L-10 cross-profile evaluator may be built as a pure function in new files, with `TU_HOA_BINDING_UNRESOLVED` kept in place.

**Owner adoption required:** yes (OD-D3 §6, second question; D3 spec §5).

**Owner-ready options:**

| Option | Consequence |
| --- | --- |
| **L-10: determinate only when every registered profile agrees (recommended)** | No chart change. Non-sensitive units become determinate. Canh/Tân/Nhâm charts on sensitive slots stay `UNRESOLVED` (`TU_HOA_PROFILE_DEPENDENT`). |
| Evaluate under one named profile (for example `RUNTIME_ENGINE`) | Determinate everywhere. Binds 全書 clauses to a table that differs from 全書 at 壬 Khoa (and from the Ming verse at 庚). |
| No adoption (the interpretation question stays open) | 67 units stay withheld. |

The "defer until HW-01/HW31-B-03 and the T1 scan are read" choice belongs to OD-D3 §6's **chart-casting table** question, not to this interpretation question. The interpretation question offers only L-10 or a named profile.

### 3.4 Undefined cát/sát star sets (52 units; 5 unlockable)

**Terms** (units per term):
- 殺 20; 耗殺 8; 吉星 8; 吉 4; 惡殺 4; 兇殺 2; 惡星 2.
- One each: 吉曜, 吉星守照, 局中得遇/化吉, 殺星, 諸吉, 兇曜, 吉聚, 否則/吉, 吉星眾, 吉星同主照.

**Unlockable:** vu_khuc:15a, 15b; liem_trinh:14a, 14b, 15a.

**Evidence.**
- Registry `RU.UNDEFINED_SET`: "UNRESOLVED placeholder", verdict "Open research (A-45)".
- [Domain contract §5.2](../tuvi/INTERPRETATION_DOMAIN_CONTRACT.md) `RESEARCH_UNRESOLVED` uses 吉星 (J2:596) as its own example.
- [W1A handoff §4](../knowledge/research/v3-m3-menh-wave1a-units/ENGINEERING_HANDOFF.md) "Definitions still missing" (J2:368, 378, 183, 192).

**Disputed.** Membership. No J2 line read so far defines 殺 or 吉星 for these clauses. A roster taken from modern practice (for example 六殺) would be invented under [editorial policy](../tuvi/INTERPRETATION_EDITORIAL_POLICY.md) rule "encode only the conditions the source supports".

**Adopted record?** No.

**Safe now.** A typed `meets_set{setRef, quorum, zone}` placeholder: the contract §5.1 candidate. Every `setRef` resolves to `UNDEFINED`, so results stay `UNRESOLVED` and outputs do not change.

**Owner adoption required:** not yet. Research comes first: locate source definitions, then list the candidate memberships per term. Only if research finds no source should the owner be asked.

**Options to put to the owner, after research:**
- **(R) Source-listed candidate sets** with the all-candidates-agree rule (the L-10 pattern). Recommended.
- (C) A disclosed B3 convention per term, under D-8.
- (P) Keep the placeholders permanently.

### 3.5 Open readings and disputed source operands (47 units; 8 unlockable)

**Terms.**
- 四墓 on 8 units; 落閑宮 3; 沖破, 失陷/反背, 正照, 會同陽 2 each.
- 29 single-unit readings or blockers: 遇, 同行, 守照, 刑囚, 反照, 科祿, 空亡 (RU.MARKER, SP-01), and others.
- RB-W1A-01 (天梁天府能製其惡: no relation is ever reachable).

**Unlockable:** pha_quan:04b (BLOCKED_RESEARCH), cu_mon:08c, thien_tuong:04a, 04b, thien_luong:03, that_sat:05, 06b, thai_duong:24.

**Evidence.**
- W1A handoff §5 (RB-W1A-01/02).
- W2A handoff §7.
- W2B handoff §6.
- W2C handoff §1.

**Adopted record?** No.

**Safe now.** Nothing beyond keeping the placeholders. RU.MARKER stays refused (SP-01).

**Owner adoption required:** no. This is source research. RB-W1A-01 may end as a STAR_IDENTITY reclassification, which is a domain ruling, not an owner one.

### 3.6 D-8a: SCOPE-1 scope of a base clause when a main star co-hosts (46 units; 15 unlockable)

**Unlockable:**
- W1A: pha_quan:02, 03, 21a, 24a; vu_khuc:02, 17.
- W1B: cu_mon:08d, thien_tuong:02.
- W2A: thien_luong:02, 07a.
- W2B: liem_trinh:02, that_sat:02, 19.
- W2C: thai_am:02, tham_lang:05a.

These are mostly the generic openings of each star.

**Evidence.**
- [OWNER_DECISION_OPTIONS D-8a](../knowledge/research/v3-domain-rulings-p1/OWNER_DECISION_OPTIONS.md).
- Registry `SCOPE-1` ("NO SINGLE CHOSEN FORM").
- Roadmap V3 R-P2-1.

The encoding is `or(host_stars exact [host], unresolved)`. So on a solo-host chart the opening already evaluates, and only co-hosted charts are `UNRESOLVED`.

**Disputed.** REPLACE, DIRECTIONAL or ADD. The text is mixed.

**Adopted record?** No.

**Safe now.** Carry SCOPE-1 and the `SOLO_GATE_REMOVE` rewrite for decisiveness.

**Owner adoption required:** yes.

**Owner-ready options:**

| Option | Consequence |
| --- | --- |
| **D8a-0, no choice (recommended while evidence is unchanged)** | Fail-closed. 46 units stay withheld on co-hosted charts; solo-host charts are unaffected. |
| D8a-D, DIRECTIONAL | Same-direction openings co-apply. Needs a rule for MIXED/NEUTRAL sides (also undecided). Unlocks up to 15. |
| D8a-R, REPLACE | Every co-hosted opening is DOES_NOT_APPLY. Changes released-pipeline behaviour for host claim #9 and the other host claims. |
| D8a-A, ADD | Every co-hosted opening applies next to its pair clause. Unlocks 15; maximal assertion on mixed evidence. |

No new witness has appeared since the D8a-0 recommendation; W1 still awaits human image checks.

### 3.7 Body palace (Thân) predicates (26 units; 1 unlockable)

**Units.**
- 13 use `body_palace` in the condition: pha_quan:22, cu_mon:07a/b/c, thien_tuong:13, liem_trinh:27, thai_duong:04a/b, thai_am:03a, 11a, 16, tu_vi:17a, 21.
- 13 use it only in an exclusion arm: pha_quan:11, 13, 15, 16, 17, 18; thai_duong:09, 11, 13, 14, 16, 18; thai_am:15b.

**Unlockable:** thai_am:03a. With `birth_year_branch` and D-8: 33.

**Evidence.**
- AM-BODY in [CONTRACT_PROPOSALS](../knowledge/research/v3-p2-domain-unblocking/CONTRACT_PROPOSALS.md) (`PROPOSED_NOT_ADOPTED`).
- W1A handoff §4 (`palace.isThan`).
- W2C handoff §2.
- Reconciliation OQ-5 and `M3W2D-SHEN-HOST` (gap unit tu_vi:21).

**Disputed.**
- Not the fact: the engine marks exactly one Thân palace (`chartFacts.js` line 39 checks it).
- 命身 readings: "in Mệnh or Thân" against a meeting of both palaces (OQ-5, filed as D-8).
- Whether a 身宮 clause hosted in the Mệnh cell applies only when Thân cư Mệnh.

**Adopted record?** No. [M3_PREDICATE_READINESS](../engineering/M3_PREDICATE_READINESS.md) adds no body predicate.

**Safe now.** The structural predicate (§4). Calendar certainty applies, because Thân depends on the birth month and hour (F-02).

**Owner adoption required:**
- Not for the structural fact: contract §5.1 needs a source-defined meaning (身宮) and counterexample fixtures. The packets already hold `pos_body` / `unres_not_body` witnesses.
- Yes for the 命身 reading (OQ-5, D-8) and for AM-BODY as a contract amendment.
- **The selector shape is not final.** It depends on the AM-BODY review items: 命身 OR versus AND, whether a tam hợp reference to the Thân palace is allowed, and de-duplication when Thân cư Mệnh. Only the single-palace fact is safe now; any selector built on it waits for that review.

**Owner-ready options for OQ-5:**
- **Keep the packets' per-clause encoding (recommended).** 命身宮 is a location (Mệnh suffices); 命身相遇 is a meeting (both palaces). Each alternative is recorded.
- Both palaces everywhere: narrower.
- Either palace everywhere: wider.

### 3.8 Migration and cross-entry exclusion interpretation (9 units; 1 unlockable)

**Units** (all `MIGRATION_PENDING`):

| Unit | Migrates to |
| --- | --- |
| pha_quan:04c | CSI-v2-tu_vi-menh-01 (needs fix F4) |
| pha_quan:16 | CSI-v1-tu_vi-menh-25 |
| vu_khuc:08 | CSI-v1-thien_phu-menh-10 |
| thien_tuong:09 | CSI-v1-tu_vi-menh-23 |
| thien_luong:13 | CSI-v2-thien_dong-menh-24 |
| liem_trinh:22 | CSI-v1-thien_phu-menh-11 |
| that_sat:15 | CSI-v1-tu_vi-menh-24 |
| tham_lang:08a | CSI-v1-tu_vi-menh-22 |
| tham_lang:08b | CSI-v1-tu_vi-menh-21 |

Only pha_quan:04c has no other blocker.

The existing SPECS candidates for menh:tu_vi, thien_dong and thien_phu number 80: 54 MIGRATE_AS_IS, 1 with a condition fix, 25 BLOCKED. Of these, 71 carry at least one blocker: D-8 on 57, SPEC_ONLY_NOT_EVALUABLE on 25, D-1 on 17, D-3 on 3. 36 are D-8-only and 11 are SPEC_ONLY-only.

**Evidence.**
- [Reconciliation handoff §2–§4, §7](../knowledge/research/v3-m3-menh-wave2-existing-reconciliation/ENGINEERING_HANDOFF.md).
- `migration-inventory.json` `ownerQuestions` OQ-1…OQ-5 and `fixes` F1–F5.
- Wave 1 integration "Migration and Rule E".

**Disputed.**
- Which entry's counter-verses form the exclusion of a co-host row filed in another star's entry (OQ-4; SPECS uses the host entry, Wave 1 the row's own entry).
- F4 re-hosting (OQ-3).
- F1 (DSP-59 quorum and M3W2D-SANHE-OWN).

**Adopted record?** No.

**Safe now:**
- MIGRATE_AS_IS candidates (54) with `MIGRATED_UNRESOLVED`, D-1/D-3/D-8 kept as unresolved fields.
- Fixes F2, F3 and F5, which need no new decision.
- Peer guards by id.

**Owner adoption required:** yes for F1, F4 and OQ-4.

**Owner-ready options for OQ-4:**
- **Keep both exclusion forms as alternatives (recommended).** Decisiveness is reported, so the unit is `UNRESOLVED` where they disagree. This matches the current packets.
- The host entry governs (SPECS practice).
- The row's own entry governs (Wave 1 practice).

### 3.9 `birth_year_branch` and `birthplace_region` (7 and 2 units)

**`birth_year_branch`.** Used by pha_quan:06, liem_trinh:12, that_sat:07b, thai_duong:05a, 05b, tham_lang:07, and tham_lang:04b (exclusion arm). Unlockable: thai_duong:05a.

The packets agree that the meaning is undisputed: "the year branch is the lunar year branch" (W2B handoff §6). The engine already has `chart.lunar.chiName`.

The remaining D-8 item is how the year pillar is read (W1A-YEAR-PILLAR: 丙戊寅 as the pillars Bính Dần / Mậu Dần) and the stem-branch list (M3W2B-STEM-BRANCH-LIST). These are not about the predicate.

No owner adoption is needed for the predicate. It needs contract §5.1 fixtures and the calendar-certainty gate (OD-CAL-01…, F-02).

**`birthplace_region`.** Used by vu_khuc:05b, 05c (水鄉). This is not chart data: B3 collects no birthplace and defines no region rule. These units stay `UNRESOLVED`. Collecting a birthplace is a product and privacy question, not a domain one.

### 3.10 Day/night birth boundaries (5 units; 3 unlockable)

**Units.** thai_duong:02b, 02c, 02d (`day_night_birth`), and 04c, 04d (DN-GRADE seat-grade claims 第一廟所 / 次之). Unlockable: 02b, 02c, 04c.

**Evidence.**
- [W2C SOURCE_EVIDENCE "Day / night"](../knowledge/research/v3-m3-menh-wave2c-units/SOURCE_EVIDENCE.md).
- `dayNightAlternatives` DN-A (卯–申), DN-B (寅–未), DN-C (辰–酉), DN-D (clock 06–18), DN-E (sunrise to sunset; not computable without the birthplace).
- AM-DAY-NIGHT.
- M3_PREDICATE_READINESS: "No default 06–18, Mão/Dậu or sunrise rule".

**Disputed.** J2 states no boundary. The disagreement shows only at boundary hours (寅, 卯, 辰, 申, 酉, 戌). A 午 or 子 hour agrees under every candidate.

**Adopted record?** No.

**Safe now.** Nothing that can be registered as a predicate. AM-DAY-NIGHT requires a reviewed `definitionRef`, and contract §5.1 requires a source-defined meaning; DN-A…DN-D are research candidates, not source definitions.

The most that may be built is an **unwired, research-only** evaluator that reports a result per DN id (§4). It must never be registered, and never combined into a single answer, until owner or domain review of the definition set. Combining the definitions ("all agree → determinate") is itself the owner option recommended below; it is not engineering.

**Owner adoption required:** yes. AM-DAY-NIGHT requires a source-defined boundary or an explicit owner convention.

**Owner-ready options:**

| Option | Consequence |
| --- | --- |
| **All-candidates-agree over DN-A…DN-D (recommended)** | Determinate except at boundary hours, which stay `UNRESOLVED`. Unknown hour gives `UNRESOLVED`. No boundary is asserted as source. |
| One named convention (for example DN-A 卯–申) | Determinate at every known hour. It is a B3 convention and must be labelled as one. |
| No adoption | 3 units stay `NEEDS_PREDICATE`. DN-GRADE COMBINED (§3.2) is then not computable. |

### 3.11 SOLO host (vô chính diệu / single-star host) (1 unit; 0 unlockable)

**Units.** Only cu_mon:14 (獨守; also D-1 and D-8 EX). No M3 unit is blocked on `vo_chinh_dieu`. The `host_stars exact` gates in other units are the SCOPE-1 solo gate (§3.6), not a SOLO-DEF dependency.

**Evidence.**
- [p2-conventions.json](../knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json) `SOLO-DEF`: "no other main star", by analogy to J2:467; alternative `NO_OTHER_STAR` not computable.
- M3_PREDICATE_READINESS (main-star solitude already exact through `host_stars`).

**Disputed.** Whether supporting stars break 獨守.

**Adopted record?** No. SOLO-DEF is an AI project convention, so it falls under D-8.

**Safe now.** Nothing that can be registered. [M3_PREDICATE_READINESS](../engineering/M3_PREDICATE_READINESS.md) says that `NO_OTHER_STAR` is not computable and that raw, unadopted operators are rejected. Main-star solitude is already exact through `host_stars`. Any side-by-side `MAIN_ONLY` / `NO_OTHER_STAR` evaluator is research-only and unwired until the SOLO-DEF definition set is reviewed (§4).

**Owner adoption required:** only through D-8 (D8-A would keep SOLO-DEF as a disclosed convention). VCD borrowing is D-5 and does not affect M3 units.

### 3.12 D-2 formation interpretive authority (0 units; **not adopted**)

**No M3 unit carries a D-2 blocker.**

The `unresolved{operand:'formation'}` placeholder with reason `FORMATION_UNDEFINED` appears in 239 units. It is the generic placeholder operand of the Wave 1 schema: its nodes carry RU.UNDEFINED_SET, RU.MARKER or SCH.BRIGHTNESS (閑), and it does not refer to a catalogued formation.

Clauses that name a 格 (財官格, 石中隱玉格) do so as a verdict, not as a condition. FDEF (機月同梁 complete at Dần/Thân; thien_luong:17b, 17c) is a structural derivation that "changes no result" (W2A handoff §7).

**Evidence.**
- [OWNER_DECISION_OPTIONS D-2](../knowledge/research/v3-domain-rulings-p1/OWNER_DECISION_OPTIONS.md): D2-A, D2-B, **D2-C recommended**.
- CURRENT_STATUS F-13 and F-14 (M5).

**Adopted record?** No. D-2 is in `ownerDecisionsNotTaken` of the [unblocking rulings](../knowledge/research/v3-p2-domain-unblocking/rulings.authored.json).

**Owner action.** Needed for M5, not M3. Safe now: H-P3-3 (a disputed formation is never APPLIES).

## 4. Independently safe predicates (implementable now)

"Safe" follows [contract §5.1](../tuvi/INTERPRETATION_DOMAIN_CONTRACT.md). All of these must hold:
- the operand has a source-defined meaning, or is a plain chart fact;
- there is a counterexample fixture;
- it adopts no convention, and output is unchanged until a unit is authorised;
- it can be tested with positive, negative and unknown engine-cast fixtures.

A disclosed set of alternatives is **not** enough. Where only candidate definitions exist, the row is listed separately below as research-only.

The `interpretationV3` predicate layer belongs to another lead. Only the hook points are named here.

| Predicate (exact name) | Meaning implemented | Not implemented (stays gated) | Hook points | Fixtures already in packets |
| --- | --- | --- | --- | --- |
| `birth_year_branch { branches }` | Natal lunar year branch is in the set; `UNRESOLVED` on missing or inconsistent lunar data and on calendar `BOUNDARY_UNCERTAIN` | Year-pillar reading (W1A-YEAR-PILLAR), list readings (D-8) | New resolver beside `birth_stem` in [contextualLeaves.js](../../backend/src/knowledge/semantics/contextualLeaves.js) (`CONTEXTUAL_LEAF_OPS` line 29; validators near line 125; resolvers from line 228; stem read near line 161) | W1A `pos_dan` / `unres_other_year`; W2B liem_trinh:12 (Kỷ Mùi), that_sat:07b |
| `body_palace { target }` (fact only) | The Thân palace of the cast chart is `target`; `UNRESOLVED` on calendar uncertainty | The selector shape, which depends on the AM-BODY review items (命身 OR/AND under OQ-5, tam hợp reference, de-duplication when Thân cư Mệnh); 身宮-in-Mệnh hosting (M3W2D-SHEN-HOST); the AM-BODY contract text | [chartFacts.js](../../backend/src/knowledge/conditional/chartFacts.js) validates `isThan` (line 39) but its frozen `palaces` (line 41) do not expose it, so the fact needs exposing first; operator list in [contract.js](../../backend/src/knowledge/conditional/contract.js) `LEAF_OPERATORS` (line 8) or a contextual leaf | W1A :22 `pos_body` / `unres_not_body`; W2B/W2C `observed.thanPalace` |
| Tứ Hóa cross-profile evaluation (L-10), as a pure function | Whole tree per profile; agreement or `TU_HOA_PROFILE_DEPENDENT` | Wiring; lifting `TU_HOA_BINDING_UNRESOLVED`; the 化X lexical reading | New file using `tuHoaCarriersAcrossProfiles`; guard stays at [applicability.js](../../backend/src/knowledge/semantics/interpretationV3/applicability.js) lines 106–111 and `p2ExecutionPlan.js` `transformedDependency` | W2B/W2C `tuHoaProfileResults`; D3 spec §5 tests 1–5 |
| Source-bound brightness leaf adapter, unwired | Map a frozen leaf to `evaluateSourceBoundCondition` (D-1 spec §9 mapping) under test only | `adopted: true`, approval, wiring at `contextualLeaves.js` line 248 and `p3Runtime.js` | `sourceBrightness/` (exists) | Packet `brightnessProjection`, `sourceWords` |
| `meets_set { setRef, quorum, zone }` placeholder | Typed carrier for RU.UNDEFINED_SET terms; every `setRef` gives `UNDEFINED`, so `UNRESOLVED` | Any membership | Replaces untyped `unresolved` at applicability.js lines 95–98 only when a unit is re-registered | — |

**Research-only, unwired, not registrable.** These have only candidate definitions. Each may exist as a pure research evaluator in new files, never registered as a predicate and never combined into a single answer. Before registration, the owner or a domain reviewer must review the definition set (AM-DAY-NIGHT requires a reviewed `definitionRef`; [M3_PREDICATE_READINESS](../engineering/M3_PREDICATE_READINESS.md) rejects raw, unadopted operators).

| Candidate | What a research evaluator may report | Why it is not safe now | Fixtures |
| --- | --- | --- | --- |
| `day_night_birth { phase, definitionRef }`, `definitionRef ∈ {DN-A…DN-D}` | One result per DN id; unknown hour gives `UNRESOLVED`; DN-E is `NOT_COMPUTABLE` | J2 defines no boundary. The cross-definition "all agree" rule is the owner option in §3.10, not engineering. | W2C `dayNightResults`, `observed.hourBranch` |
| `solo_host { mode }` (`MAIN_ONLY` / `NO_OTHER_STAR`) | Both modes side by side; `MAIN_ONLY` equals today's `host_stars exact` | SOLO-DEF is an AI convention (D-8). M3_PREDICATE_READINESS says `NO_OTHER_STAR` is not computable. | [m3PredicateCases.mjs](../../backend/test/fixtures/m3PredicateCases.mjs) solo / non-solo casts |

Do not implement now:
- `birthplace_region`: no input.
- `brightness_any_palace` / `brightness_at_star`: needs D-1 (AM-BRIGHTNESS-LOCATION).
- `marker` (SP-01).
- Any named VCD borrowing (D-5).

## 5. Suggested owner sequence (non-binding)

1. **D-8** and **D-1 (OD-D1-D6 §6, with reviewers)**. Together they unlock 87 units only if D-8 covers packet-local rulings as well (D8-A-extended, a separate owner choice). Under D8-A-registry the figure is lower.
2. **D-3 (L-10)** brings the total to 122.
3. **D-8a** brings the total to 165, but only if a non-zero option is chosen. D8a-0 unlocks nothing new.
4. **DN-GRADE plus a day/night rule** adds the Thái Dương rows (170).
5. In parallel, without the owner:
   - the §4 predicates;
   - undefined-set and open-reading source research (14 units unlock when both are done);
   - Wave 2 engineering registration. None of the 202 Wave 2 and gap units is registered yet.

## 6. Ambiguities not resolved here

1. **Partial determinacy after D-1.** The "20 unlockable" counts blocker tags. Per-chart `UNRESOLVED` from 閑, no-referent 陷 or UNKNOWN cells was not recomputed for the Wave 2 units. The D-1 spec's stricter Wave 1 figure is 6 of 10.
2. **Thái Dương scope of DN-GRADE.** The dispute says it reaches "every Thái Dương table row (seat labels)", yet only 5 units carry the tag (thai_duong:17 carries D-1 only). Whether D-1 adoption alone may wire Thái Dương grade leaves is left to the owner.
3. **Whether D-8 covers packet-local AI rulings.** OWNER_DECISION_OPTIONS predates the packet-local registries and recommends D8-A for the registry conventions only. §3.1 therefore makes D8-A-registry the default and asks about the packet-local extension as a separate owner choice. 14 of the 28 D-8-unlockable units depend on that extension.
4. **Classification edges.** `M3W2A-341-READING` (D-8-labelled, HWF-10-dependent) and `which entry governs the pair` (D-8-labelled, migration) are each counted once, under the group stated in §2. A different mapping moves at most 6 units between rows.
5. **Contract status.** [INTERPRETATION_DOMAIN_CONTRACT](../tuvi/INTERPRETATION_DOMAIN_CONTRACT.md) carries "Status: PROPOSED" in its header while stating that it binds new work once merged. This package relies only on its §5.1 admission rule. It does not treat the contract as adopting any D decision.
6. **Inherited integrity blocker.** Three reconciliation-packet files fail the frozen-manifest check on CRLF/LF pins ([M3_WAVE1_INTEGRATION_HANDOFF](../engineering/M3_WAVE1_INTEGRATION_HANDOFF.md) "Inherited latest-main integrity blocker"). Counts here read the committed JSON, which is not among the three files.

## 7. What this package does not do

- It records no owner decision, adoption, approval or reviewer.
- It edits no profile, binding, registry, frozen packet, manifest, runtime file, CURRENT_STATUS or MASTER_ROADMAP entry.
- It authenticates no source, verifies no reading, clears no rights and releases no text.
- It does not repeat the 168-cell brightness or 40-cell Tứ Hóa research; it cites it.
