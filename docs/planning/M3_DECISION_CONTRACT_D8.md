# M3 decision contract D-8: project and packet coding conventions

| Field | Value |
| --- | --- |
| **Contract id / version** | `MDC-D8/1` |
| **Status** | **RECOMMENDED_PENDING_OWNER_ADOPTION.** Nothing here is adopted. It records no owner decision, approval, reviewer or authorization. |
| Prepared by | AI domain analyst (Claude, Workstream A), from a delegated task. The delegation is not an owner decision. |
| Prepared on | 2026-10-31, from `main` at `3ea8ec01` |
| Decision options it evaluates | [OWNER_DECISION_OPTIONS D-8](../knowledge/research/v3-domain-rulings-p1/OWNER_DECISION_OPTIONS.md); [M3 decision package §3.1](M3_DOMAIN_BLOCKER_DECISION_PACKAGE.md) |
| Index | [M3_DECISION_CONTRACTS_INDEX](M3_DECISION_CONTRACTS_INDEX.md) |

Policy: [interpretation and editorial policy](../tuvi/INTERPRETATION_EDITORIAL_POLICY.md) (OD-INTERP-01/02). In this file, a "convention" means a B3 coding choice, never a source fact.

## 1. Recommendation

Split D-8 into two parts. Each part needs its own owner statement.

| Part | Recommendation | Basis |
| --- | --- | --- |
| **D8-REG**: the p1 registry conventions | Adopt **D8-A for the registry**. Every entry of [v3-domain-rulings-p1 conventions.json](../knowledge/research/v3-domain-rulings-p1/conventions.json) whose `origin` is `PROJECT_CONVENTION`, except SCOPE-1 (that is D-8a), becomes a disclosed B3 convention. A result that depends on one is `APPLIES_UNDER_CONVENTION`, never `APPLIES`. Its alternatives and decisiveness stay visible. | §3.1, §3.3 |
| **D8-LOCAL**: packet-local AI rulings | **Do not adopt them as conventions** (D8-A-extended is rejected). Adopt a rule instead: **D8-L-AGREE**. A packet-local ruling never decides a result. A unit is determinate only when its chosen encoding and **every** recorded alternative of that ruling give the same result on the chart. If any alternative is `NOT_COMPUTABLE` or `UNCOMPUTABLE`, the unit is `UNRESOLVED`. | §3.2, §4 |
| Named sub-questions (OQ-3, OQ-4, F1, F4, W1A-YEAR-PILLAR, M3W2B-STEM-BRANCH-LIST, OQ-5) | **Withhold.** They stay open under D8-B (the owner rules each one). This contract does not choose any of them. | §6 |

**Correction to the package's scope.** The package defines registry scope as 7 ids: DSP-59, -64, -11, -12, -58, -65 and B3-ADJ-v1-016. The registry has 22 `PROJECT_CONVENTION` entries besides SCOPE-1. The other 15 include EX-1, EX-2, EX-4, RD-10, PVE and FDEF, and the M3 units use them. They are encoded in unit trees but are not written as blockers. D8-REG must name all 22 entries. Otherwise the APPLIES_UNDER_CONVENTION results that run privately today (§5) have no adopted basis.

## 2. Source evidence (verified for this contract)

| Claim | Check | Result |
| --- | --- | --- |
| 313 units in six packets, 313 distinct ids; 22 READY; 291 blocked; every non-READY unit has blockers and no READY unit has one | Recounted from the six `units[]` arrays (§7) | **Verified** |
| Every unit's J2 locator resolves | LF line SHA-256 of `juan2-palace/foundational-family-packet/derived-juan2.txt` (file SHA-256 `b824c61e…72d4a7`) | **313 of 313 match** |
| Each unit's clause is the literal text of its line | `clauseSha256` against `clause`; `planClause.segments` against the line text, ignoring punctuation | **313 of 313 match** |
| Registry authority | `conventions.json` `authority`: "AI domain research … Not a human, expert or product-owner decision. Owner decisions D-1..D-8 stay open" | Verified. It is an AI research convention, not a source fact. |
| Packet-local conventions | `conventions.local.json` in each packet and `m3w1a-conventions.json` | Verified. M3W1B-EX-DOMAIN, for example, is self-labelled "AI ruling, D-8". |

**Source facts and project conventions are kept apart.** The J2 text is the source fact. It states, for example, the meeting verbs (會, 加, 見), the 男命/女命 headings and the counter-verses. These are not source facts: which zone a meeting verb uses (DSP-64), how many listed stars must meet (DSP-59), whether a bare 加 tail is satisfied by host presence (B3-ADJ-v1-016), and which adverse clauses exclude a favourable row (EX-4 plus the EX-DOMAIN arm selection). Each of these is a B3 coding convention. No J2 line read so far defines any of them.

## 3. Competing readings and why each is accepted or rejected

### 3.1 D8-A for the registry (recommended)

- These conventions are already used. The Wave 1 private integration returns `APPLIES_UNDER_CONVENTION` for 3 witness observations ([Wave 1 handoff](../engineering/M3_WAVE1_INTEGRATION_HANDOFF.md)). 4 of the 22 READY units rely on a registry convention: `P2M3:pha_quan:menh:04a` [DSP-64], `:20` [DSP-64], `P2M3:vu_khuc:menh:04a` [DSP-64, EX-1] and `:16a` [B3-ADJ-v1-016].
- Every registry entry records its alternatives, and the decisiveness report (H-P1-4) shows them. The result is labelled "theo quy ước của B3" (Rule D). So the label does not hide a dispute.

### 3.2 D8-A-extended (rejected)

- It would put AI arm-selection rulings behind a convention label on 99 units. These are M3W1B/W2A/W2B-EX-DOMAIN and M3W2D-EX-QUATRAIN.
- The chosen EX-DOMAIN rule keeps an adverse clause as an exclusion arm only when "its verdict domains overlap". The domains are AI-assigned tags (W1B `conventions.local.json`). The alternative is LITERAL_EX4: every adverse own-entry counter-verse is an arm.
- So the chosen rule narrows exclusions, and a favourable row can then APPLY where the literal reading would EXCLUDE it. That moves polarity on the basis of AI tagging. Rule E means the adverse clause stays visible as its own unit. Even so, the favourable verdict would be asserted where the literal reading excludes it. The rule is too weak to adopt.

### 3.3 D8-C (rejected)

Every convention node would become `UNRESOLVED`. All 199 units would stay withheld for good. The 4 READY units above would lose positive eligibility, so the private-positive allowlist would fall from 20 to 16. It also discards conventions that are disclosed and have recorded alternatives.

### 3.4 D8-B for every ruling (not the default)

Each ruling can be reviewed on its own. But the 22 registry entries and more than 20 packet-local rulings would each need a separate owner statement. Keep D8-B as the route for the named sub-questions (§6).

### 3.5 D8-L-AGREE (recommended for packet-local rulings)

- This is the same pattern as L-10 for Tứ Hóa, the all-candidates-agree rule for day/night, and the per-witness decisiveness evaluation that the package already marks as safe. No AI ruling becomes policy.
- Its cost is more `UNRESOLVED` results.
- Alternatives that drop a relation (`M3W2A-EX-DOMAIN/ENTAILED_AS_ARM`) are already `UNCOMPUTABLE` in the evaluator ([Wave 2 handoff](../engineering/M3_WAVE2_INTEGRATION_HANDOFF.md)). Under this rule they never yield a determinate result.

## 4. Runtime behaviour

**Allowed after adoption:**
1. **D8-REG.** A result whose decisive set contains only D8-REG conventions may be `APPLIES_UNDER_CONVENTION`, `DOES_NOT_APPLY` or `EXCLUDED`. The decisive convention ids and their recorded alternatives are reported.
2. **D8-L-AGREE.** For each packet-local convention on the unit, evaluate the chosen tree and each recorded alternative tree with the same evaluator. If all give the same tri-state result, report that result, labelled `APPLIES_UNDER_CONVENTION` when it is positive. Otherwise report `UNRESOLVED` with reason `CONVENTION_ALTERNATIVES_DISAGREE` and list the deciding alternatives.
3. A convention is identified by registry path, id and registry content hash. If the hash changes, every dependent result is `UNRESOLVED` until the registration is re-pinned.

**Disallowed:**
- Reporting a convention-dependent result as plain `APPLIES`, or as a source statement.
- Choosing the packet's "chosen" reading over a recorded alternative for a packet-local ruling.
- Dropping a relation or a Rule E peer in order to compute an alternative.
- Inferring a contradiction from polarity.
- Filling an undefined operand: RU.UNDEFINED_SET, RU.READING_OPEN and RU.MARKER are research placeholders, not conventions. This contract does not cover them.

**UNKNOWN / UNRESOLVED handling (fail closed):**
- An unregistered convention id is `UNRESOLVED`.
- An alternative that cannot be computed is `UNRESOLVED`.
- A missing chart fact (sex, stem, calendar certainty) is `UNRESOLVED`.
- No branch of this contract turns `UNRESOLVED` into `DOES_NOT_APPLY`.

## 5. Affected units and recalculated unlock counts

Counted from the frozen packet JSON with the package §2 classification rule, reimplemented independently (§7). Every claimed figure reproduced exactly.

| Figure | Package claim | Recounted |
| --- | ---: | ---: |
| D-8-tagged units (W1A 19, W1B 30, W2A 35, W2B 43, W2C 67, GAP 5) | 199 | **199** |
| EX-DOMAIN / EX-QUATRAIN-tagged units | 99 | **99** |
| Attachment- and seat-tagged units | 98 | **98** |
| Registry-tagged units (the 7 ids) | 64 | **64** |
| Unlockable: D-8 is the only blocker group | 28 | **28** |
| REG-only / EX-only / ATT-only / mixed | 14 / 4 / 6 / 4 | **14 / 4 / 6 / 4** |

**New figures, not in the package:**
- Units whose trees use at least one of the 22 p1 `PROJECT_CONVENTION` entries: **158**. Units using one of the 7 tagged ids: 150.
- Units that carry such a convention in the tree but no D-8 blocker string: 11.
- READY units that depend on a registry convention: **4** (listed in §3.1).
- Joint unlocks when D-8 means D8-REG only. These figures are tags only; packet-local rulings stay blocked:

| Resolved together | D8-REG only | D8-REG + D8-LOCAL (package figure) |
| --- | ---: | ---: |
| D-8 | 14 | 28 |
| D-1 + D-8 | 36 | 87 |
| D-1 + D-3 + D-8 | 46 | 122 |
| D-1 + D-3 + D-8 + D-8a | 77 | 165 |

- **D8-L-AGREE does not unlock any unit by tag.** It makes some charts of the 14 EX/ATT/mixed units determinate. A per-chart count needs the evaluator, so it was not computed here, and it must not be quoted as an unlock count.

**Under D8-REG alone, the 14 unlockable units are:** cu_mon:03, 20; thien_tuong:03, 15a, 15b, 17; thien_co:03a, 03c; thien_luong:04; liem_trinh:04, 06; that_sat:04, 20; thai_am:13a.

**The 14 that also need D8-LOCAL:**
- EX-only: thien_co:17, thien_luong:17a, that_sat:08a, 16a.
- ATT-only: vu_khuc:04b, 16b; liem_trinh:08b; that_sat:07c; thai_am:05c, 05d.
- Mixed: that_sat:07a, 18; liem_trinh:28; thien_phu:16b.

**All 199 D-8-tagged units:**
- **W1A (19):** pha_quan 04d, 06, 09, 11, 13, 15, 16, 17, 18, 22; vu_khuc 04b, 06b, 08, 09, 10, 11, 12, 13, 16b.
- **W1B (30):** cu_mon 02c, 03, 07a, 07b, 07c, 09, 11, 13, 14, 15, 17, 18, 20, 21a, 21b, 21c; thien_tuong 03, 06, 07, 08, 09, 10, 11, 12, 13, 14, 15a, 15b, 16, 17.
- **W2A (35):** thien_co 02b, 03a, 03c, 04, 06, 07, 08, 09, 11, 12, 13, 14a, 14b, 16a, 16b, 17; thien_luong 04, 05a, 05b, 06a, 07b, 07c, 08, 09, 10, 11, 12, 13, 14a, 14b, 15, 16, 17a, 17b, 17c.
- **W2B (43):** liem_trinh 03b, 04, 06, 08b, 10a, 10b, 11a, 11b, 13, 14c, 16, 17, 18, 19, 20, 22, 23, 24, 25, 26a, 26b, 27, 28; that_sat 03b, 04, 07a, 07b, 07c, 08a, 08b, 09a, 09b, 10, 11, 12, 13, 14, 15, 16a, 16b, 17b, 18, 20.
- **W2C (67):** thai_duong 02d, 03, 04d, 06c, 07b, 07c, 07d, 08b, 08c, 08d, 09, 10, 11, 12, 13, 14, 16, 18, 19a, 19b, 20b, 20c, 21a, 21b, 22a, 22b, 23a; thai_am 03b, 03c, 04, 05c, 05d, 05e, 06a, 07, 09, 10a, 10b, 11a, 11b, 12, 13a, 13b, 14a, 14b, 15a, 15b; tham_lang 02c, 03, 04b, 04c, 05c, 06, 07, 08a, 08b, 09, 11, 12, 13a, 13b, 14a, 14b, 15a, 15b, 16a, 16b.
- **GAP (5):** tu_vi 17a, 17b, 18a, 21; thien_phu 16b.

**Affected predicates:**
- The meeting quorum and zone (DSP-59, DSP-64, DSP-11).
- Pair-list disjunction (DSP-12).
- Sex-scoped counter-verses (DSP-58, RD-10).
- 權祿 (DSP-65).
- Bare 加/見 tails (B3-ADJ-v1-016).
- Exclusion attachment (EX-1, EX-2, EX-4, CO-1).
- PVE, SI-1, FDEF, TREE-LIMIT.
- Packet-local: seat and continuation attachment (ATT-CONT, ROW-SEAT, ATT-SCOPE, TWO-SEAT, SEAT-VARIANT/SPLIT/PAIR, DSP-40), IDLE-DEF (落閑宮), ABBREV-QU (曲), SHEN-HOST and SANHE-OWN.

## 6. Disputes kept open and visible

| Item | Why it stays open |
| --- | --- |
| EX-DOMAIN arm selection (99 units) | AI domain-overlap filter against the literal EX-4 reading. No source says which counter-verse limits which row. |
| DSP-59 / DSP-64 quorum and zone (OQ-ML1) | J2 writes 會 without a count or a zone. |
| IDLE-DEF 落閑宮, ABBREV-QU 曲 | These are lexical readings. A human reader is needed. |
| OQ-4: which entry's counter-verses exclude a co-host row | SPECS uses the host entry, Wave 1 the row's own entry. Keep both as alternatives; the unit is `UNRESOLVED` where they disagree. |
| OQ-3 / F4 re-hosting, F1 | Need a separate D8-B ruling. F5 is a research defect (J2:135 evidence missing), not a decision. |
| OQ-5 命身 | Keep the per-clause encoding. Decide it with AM-BODY review, not here. |
| W1A-YEAR-PILLAR (丙戊寅), M3W2B-STEM-BRANCH-LIST | List-reading questions. D8-B. |

## 7. Method and reproducibility

- **Inputs.** The six packet files listed in the package §2. They were read only.
- **Rule.** The group rule of package §2 was reimplemented in a scratch Node script (not committed). It reproduced every package count.
- **Convention dependence.** The script took the union of `conventions[].id` and `nodes[].conventions`.
- **Line and clause hashes.** LF SHA-256 of each `locator.line`, and the clause literal against its segments.
- **No change.** No frozen file, manifest, registry or runtime file was changed.

## 8. Backward compatibility and migration

| Area | Effect |
| --- | --- |
| D8-REG | No runtime change. It ratifies what the private integration already evaluates: the APPLIES_UNDER_CONVENTION outcomes and the 4 READY units. Wave 1 and Wave 2 pins are unchanged. |
| D8-L-AGREE | A new evaluation mode for pending units. Today a positive result is downgraded to `UNRESOLVED` (`WAVE2_AUTHORITY_PENDING`). After adoption, a positive on which all alternatives agree may be reported as `APPLIES_UNDER_CONVENTION`. Every witness expectation that changes must be pinned again as a literal policy difference, never generated from the evaluator under test. |
| Released claims | No released record changes. SPECS candidates under `MIGRATED_UNRESOLVED` keep their status until OQ-3/OQ-4 are ruled. |
| Public text | Every APPLIES_UNDER_CONVENTION reading carries "theo quy ước của B3" and the source attribution (Rule D). |

## 9. Test requirements

1. For each of the 22 registry ids: a fixture where the convention is decisive. It must return `APPLIES_UNDER_CONVENTION`, never `APPLIES`, and list the id.
2. Agreement:
   - a chart where the chosen reading and LITERAL_EX4 agree returns a determinate result;
   - a chart where they disagree returns `UNRESOLVED` / `CONVENTION_ALTERNATIVES_DISAGREE`;
   - a unit whose alternative is `UNCOMPUTABLE` never returns a positive result.
3. Mutating a registry hash makes dependent results `UNRESOLVED`.
4. Witness parity: the 4 READY registry-dependent units keep their current private outcomes.
5. Rule E: no alternative computation removes a live peer.
6. Engine-cast witnesses only. No synthetic star moves count as positive evidence.

## 10. Adoption prerequisites

1. **Owner statement for D8-REG.** It must name the registry path and content hash, and list the 22 ids.
2. **Separate owner statement for D8-L-AGREE.** It must state that packet-local rulings are not adopted as conventions.
3. **Integrity blocker cleared first.** The inherited frozen-manifest mismatch (three reconciliation-packet files; [OD_RESEARCH_FREEZE_EOL_CORRECTION](OD_RESEARCH_FREEZE_EOL_CORRECTION.md)) must be corrected through its own governed record before any gap or migration unit is re-pinned.
4. **No fabricated records.** No reviewer, approval or authorization record is created by an agent.

## 11. Adversarial self-review

| Attack | Result |
| --- | --- |
| "D8-REG is a rubber stamp for AI rulings." | **Partly holds.** The registry is AI research too. But it is disclosed, it records alternatives, and the integration already relies on it. Limits: results are labelled as conventions and decisiveness stays visible. The owner can still pick D8-B for any single entry, for example DSP-64. The recommendation stands, with that caveat. |
| "D8-L-AGREE is only as complete as the recorded alternatives; an unrecorded reading could flip a result." | **Holds as a residual risk.** The alternatives were enumerated by AI. Mitigation: alternative sets are frozen with the packet, and an added alternative re-pins the unit. The risk cannot be removed without a human reader. Recorded as open. |
| "The 22-id scope widens adoption beyond what the package asked." | **Rejected.** Those 15 extra entries are already in the trees of 158 units, and 4 READY units use DSP-64 or EX-1. A narrower scope would leave running results without a basis. |
| "Agreement over EX-DOMAIN still lets a favourable row APPLY while the adverse clause is live." | **Rejected.** On any chart where LITERAL_EX4 excludes, the readings disagree and the unit is `UNRESOLVED`. Where both apply, Rule E still shows the adverse unit next to it. |
| "Counts could be inflated by the classifier." | **Checked.** No blocker string was unclassified. Moving `M3W2A-341-READING` or `which entry governs the pair` to another group shifts at most 6 units (package §6.4), and none of them is in the unlock lists above. |
