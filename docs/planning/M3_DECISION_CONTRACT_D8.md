# M3 decision contract D-8: project and packet coding conventions

| Field | Value |
| --- | --- |
| **Contract id / version** | `MDC-D8/1` |
| **Status** | **RECOMMENDED_PENDING_OWNER_ADOPTION.** Nothing here is adopted. It records no owner decision, approval, reviewer or authorization. |
| Prepared by | AI domain analyst (Claude, Workstream A), from a delegated task. The delegation is not an owner decision. |
| Prepared on | 2026-10-31, from `main` at `3ea8ec01` |
| Revised | 2026-10-31, applying the independent A4 domain review (H1–H4, M5, L1, L2), then its re-verification of `77580da0` (N1, N2) and final check of `553f8c4f` (N3). See the [index](M3_DECISION_CONTRACTS_INDEX.md#independent-review-a4). |
| Decision options it evaluates | [OWNER_DECISION_OPTIONS D-8](../knowledge/research/v3-domain-rulings-p1/OWNER_DECISION_OPTIONS.md); [M3 decision package §3.1](M3_DOMAIN_BLOCKER_DECISION_PACKAGE.md) |
| Index | [M3_DECISION_CONTRACTS_INDEX](M3_DECISION_CONTRACTS_INDEX.md) |

Policy: [interpretation and editorial policy](../tuvi/INTERPRETATION_EDITORIAL_POLICY.md) (OD-INTERP-01/02). In this file, a "convention" means a B3 coding choice, never a source fact.

## 1. Recommendation

Split D-8 into two parts. Each part needs its own owner statement.

| Part | Recommendation | Basis |
| --- | --- | --- |
| **D8-REG**: the p1 registry conventions that M3 unit trees actually use | Adopt **D8-A for 12 named registry entries**: DSP-59, DSP-64, DSP-11, DSP-12, DSP-58, DSP-65, B3-ADJ-v1-016, EX-1, EX-2, EX-4, RD-10 and PVE (§3.1a). Each becomes a disclosed B3 convention. A result that depends on one is `APPLIES_UNDER_CONVENTION`, never `APPLIES`. Its alternatives, their computability and its decisiveness stay visible. PVE has no recorded alternative, so it may be adopted only with an explicit owner note that its effect cannot be audited (§3.1a). | §3.1, §3.1a, §3.3 |
| Registry entries **not** adopted by D8-REG | The other ten `PROJECT_CONVENTION` entries besides SCOPE-1 are routed elsewhere or deferred (§3.1b). CO-1 and R-GRADE go to D-8a, FDEF to D-2, DSP-60 to OQ-4 / D8-B, and TREE-LIMIT to engineering. SI-1, DSP-53, DSP-41, DSP-66 and DSP-55 are deferred: no M3 unit tree uses them. | §3.1b |
| **D8-LOCAL**: packet-local AI rulings | **Do not adopt them as conventions** (D8-A-extended is rejected). Adopt a rule instead: **D8-L-AGREE**. A packet-local ruling never decides a result. A unit is determinate only when its chosen encoding and **every** combination of the recorded alternatives of its packet-local rulings give the same result on the chart (§4, joint evaluation). If any needed alternative is `NOT_COMPUTABLE` or `UNCOMPUTABLE`, the unit is `UNRESOLVED`. | §3.2, §3.5, §4 |
| Named sub-questions (OQ-3, OQ-4, F1, F4, W1A-YEAR-PILLAR, M3W2B-STEM-BRANCH-LIST, OQ-5) | **Withhold.** They stay open under D8-B (the owner rules each one). This contract does not choose any of them. | §6 |

**Adopting D8-REG does not decide SCOPE-1 (D-8a), D-2 (formation authority) or OQ-4 (cross-entry exclusion ownership).** The entries that would touch those questions are excluded from D8-REG for that reason (§3.1b).

**Correction to the package's scope.** The package defines registry scope as 7 ids: DSP-59, -64, -11, -12, -58, -65 and B3-ADJ-v1-016. The registry has 22 `PROJECT_CONVENTION` entries besides SCOPE-1, but only **13 of them occur in any M3 unit tree** (§3.1a). Six of those 13 are not in the package's 7: EX-1, EX-2, EX-4, RD-10, PVE and FDEF (FDEF is routed to D-2). They are encoded in unit trees but are not written as blockers. D8-REG must therefore name the 12 used entries that remain after FDEF is removed. A narrower scope would leave the APPLIES_UNDER_CONVENTION results that run privately today (§5) without an adopted basis. A wider scope would adopt entries no M3 result uses, some of which settle open disputes (§3.1b).

## 2. Source evidence (verified for this contract)

| Claim | Check | Result |
| --- | --- | --- |
| 313 units in six packets, 313 distinct ids; 22 READY; 291 blocked; every non-READY unit has blockers and no READY unit has one | Recounted from the six `units[]` arrays (§7) | **Verified** |
| Every unit's J2 locator resolves | LF line SHA-256 of `juan2-palace/foundational-family-packet/derived-juan2.txt` (file SHA-256 `b824c61e…72d4a7`) | **313 of 313 match** |
| Each unit's clause is the literal text of its line | 259 units by `clauseSha256` against `clause`. The 54 W1A units have no `clauseSha256` or `planClause`; they were checked by their `clauseSegments` literal. Every clause was also checked as a literal inside its line, ignoring punctuation. | **259 by hash; 54 W1A by `clauseSegments`; 313 of 313 literal** |
| Registry authority | `conventions.json` `authority`: "AI domain research … Not a human, expert or product-owner decision. Owner decisions D-1..D-8 stay open" | Verified. It is an AI research convention, not a source fact. |
| Registry use by M3 trees | Union of `conventions[].id` and `nodes[].conventions` over all 313 units, per registry id (§3.1a) | **Verified.** 13 of the 22 entries are used; 9 are used by no unit. |
| Packet-local conventions | `conventions.local.json` in each packet and `m3w1a-conventions.json` | Verified. M3W1B-EX-DOMAIN, for example, is self-labelled "AI ruling, D-8". |

**Source facts and project conventions are kept apart.** The J2 text is the source fact. It states, for example, the meeting verbs (會, 加, 見), the 男命/女命 headings and the counter-verses. These are not source facts: which zone a meeting verb uses (DSP-64), how many listed stars must meet (DSP-59), whether a bare 加 tail is satisfied by host presence (B3-ADJ-v1-016), and which adverse clauses exclude a favourable row (EX-4 plus the EX-DOMAIN arm selection). Each of these is a B3 coding convention. No J2 line read so far defines any of them.

## 3. Competing readings and why each is accepted or rejected

### 3.1 D8-A for the used registry entries (recommended)

- These conventions are already used. The Wave 1 private integration returns `APPLIES_UNDER_CONVENTION` for 3 witness observations ([Wave 1 handoff](../engineering/M3_WAVE1_INTEGRATION_HANDOFF.md)). 4 of the 22 READY units rely on a registry convention: `P2M3:pha_quan:menh:04a` [DSP-64], `:20` [DSP-64], `P2M3:vu_khuc:menh:04a` [DSP-64, EX-1] and `:16a` [B3-ADJ-v1-016].
- **Not every entry's decisiveness can be shown today.** The registry does not record a computable alternative for every entry (§3.1a). So D8-REG lets the chosen form decide even where an alternative cannot be computed. D8-L-AGREE, by contrast, makes a non-computable alternative `UNRESOLVED`. This asymmetry is deliberate and disclosed: D8-REG is an owner adoption of a named convention, while D8-L-AGREE covers rulings that nobody adopts. To keep the asymmetry visible, every result whose decisive path contains a registry entry with a non-computable alternative carries `ALTERNATIVE_NOT_COMPUTABLE:<id>/<alternative>` in its decisiveness output (§4). The flag is derived from **each unit's own `notComputable` list**, not from a fixed list of ids, because computability differs per unit tree (§3.1a).
- One READY unit is affected: `P2M3:vu_khuc:menh:04a` depends on EX-1, and its `notComputable` list names both EX-1/PAIR_LEVEL and EX-1/ENTRY_LEVEL.
- One REG-only unlock unit is affected: `M3:menh:thien_tuong:03` lists DSP-12/PAIR_CONJUNCTIVE as `NOT_COMPUTABLE_YET` (§5), although DSP-12 is in neither its tree nor its blockers.
- **How the flag is derived.** It comes from the entries of a unit's `notComputable` list that are marked not computable (`NOT_COMPUTABLE_YET`, or an equivalent "not generated" / "no attachments entry" reason). An entry that says it was in fact computed, such as thai_duong:19b's `DSP-65/INTERSECTION` ("written as two computed alternatives here"), does not raise the flag. A purely literal derivation over every entry would over-flag such units; that is fail-safe (it only hides auditability that exists), but it is not the rule.
- **Units that list an alternative for an id not in their tree.** thien_tuong:03 and cu_mon:21b list DSP-12/PAIR_CONJUNCTIVE without DSP-12 in their trees or blockers; cu_mon:07b and thien_co:14b list DSP-65/DISJUNCTIVE without DSP-65 in their trees (they carry it as a blocker tag only). On such units the flag is attached **unconditionally** to every result of the unit, because the id has no node whose decisiveness could be tested.
- Results are labelled "theo quy ước của B3" (Rule D), so the label does not hide a dispute.

### 3.1a The 12 entries D8-REG would adopt

Usage = units whose `conventions[].id` ∪ `nodes[].conventions` contain the id, over all 313 units. Alternatives are from [conventions.json](../knowledge/research/v3-domain-rulings-p1/conventions.json). **Computability is recounted from every unit's `notComputable` list** (entries of the form `<id>/<alternative>`), over all 313 units. A unit can list an entry there that it carries only as a blocker tag, not in its tree; such units are counted too, and named.

| Entry | Units using it | Recorded alternatives | Every alternative computable today? | Decisiveness reportable? |
| --- | ---: | --- | --- | --- |
| DSP-64 | 98 | ZONE_TAM_HOP, ZONE_HOST | Yes | Yes |
| DSP-11 | 94 | RULED_ZONE ("a ruled zone would replace the UNRESOLVED placeholder arm") | **Partly.** The rewrite RESOLVE_PLACEHOLDER_BOTH runs, but the alternative's content is a placeholder, and 6 units list `DSP-11/RULED_ZONE` under `notComputable` | Only as a placeholder: flag `ALTERNATIVE_NOT_COMPUTABLE:DSP-11/RULED_ZONE` on those 6 units (pha_quan:08, 09, 22; vu_khuc:05a, 06b, 16b) |
| EX-4 | 62 | NOT_EXCLUSION (neutralization) | Yes | Yes |
| DSP-59 | 60 | ALL_MEMBERS, HOST_ANY | Yes | Yes |
| DSP-58 | 60 | ALL_CHARTS (superseded revisions 2–3) | Yes | Yes |
| DSP-12 | 49 | PAIR_CONJUNCTIVE | **Partly (2 units).** `NOT_COMPUTABLE_YET` on cu_mon:21b ("not generated on a B3-ADJ host-presence node") and **thien_tuong:03** ("the rewrite is undefined on a quorum"); computable elsewhere. Neither unit carries DSP-12 in its tree or its blockers | Partly: flag `ALTERNATIVE_NOT_COMPUTABLE:DSP-12/PAIR_CONJUNCTIVE` on those 2 units, unconditionally, since neither has a DSP-12 node |
| B3-ADJ-v1-016 | 42 | HOST_PLUS_OPPOSITE | Yes | Yes |
| EX-2 | 41 | NO_ZONE (derived from the DSP-11 options) | Yes | Yes |
| EX-1 | 24 | PAIR_LEVEL, NO_TAIL, ENTRY_LEVEL | **No.** Two of the three alternatives are not computable: 23 of the 24 units list **both** EX-1/PAIR_LEVEL (ATTACH_PAIR_LEVEL: no attachments entry) and EX-1/ENTRY_LEVEL (`NOT_COMPUTABLE_YET`) under `notComputable`, including the READY unit vu_khuc:04a. Only NO_TAIL is computable there | Partly: flag `ALTERNATIVE_NOT_COMPUTABLE:EX-1/PAIR_LEVEL` and `…:EX-1/ENTRY_LEVEL` on those 23 units |
| RD-10 | 13 | NO_SEX_GATE: derived ("no recorded alternative text"; neutralization of the gate) | Yes, as a neutralization | Yes, but the alternative is derived, not recorded. Disclosed as such. |
| DSP-65 | 3 (thien_co:16b, that_sat:09a, thai_duong:19b) | DISJUNCTIVE | **No on 3 units.** DISJUNCTIVE is `NOT_COMPUTABLE_YET` ("the 祿 carrier is not fixed") on every unit whose `notComputable` list names it: thien_co:16b (in its tree) and cu_mon:07b, thien_co:14b (DSP-65 as a blocker tag only). that_sat:09a records DISJUNCTIVE as computed; thai_duong:19b records other DSP-65 alternatives (LOC_AS_LOC_TON, INTERSECTION) as computed | Partly: flag `ALTERNATIVE_NOT_COMPUTABLE:DSP-65/DISJUNCTIVE` on those 3 units (unconditionally on cu_mon:07b and thien_co:14b, which have no DSP-65 node). thai_duong:19b's `DSP-65/INTERSECTION` entry says it was computed and raises no flag |
| PVE | 1 (liem_trinh:06) | **None** ("a meta-rule … not itself a node alternative") | Not applicable | **No.** Flag `ALTERNATIVE_NOT_COMPUTABLE:PVE` always. Its effect cannot be audited. Adopt only with an explicit owner note saying so; without that note PVE is unregistered and liem_trinh:06 stays `UNRESOLVED`. |

The 12 entries together are used by 156 units. The 13th used entry, FDEF, is used by thien_luong:17b and 17c only, and is routed to D-2 (§3.1b).

### 3.1b Registry entries outside D8-REG

| Entry | Used by an M3 tree? | Route | Reason |
| --- | --- | --- | --- |
| CO-1 | No | **D-8a** | Its chosen form ("a co-hosting star's clause … whose verdict runs against the candidate withholds it") is REPLACE practice plus a direction-of-verdict test. Registry SCOPE-1 cites it as where REPLACE is recorded. Adopting it would ratify a SCOPE-1 reading that [MDC-D8A](M3_DECISION_CONTRACT_D8A.md) §1 leaves unchosen, and it withholds by verdict direction, which §4 disallows ("inferring a contradiction from polarity"). SPECS encodings that use it stay as they are, **unratified**. |
| R-GRADE | No | **D-8a** | "A co-host entry's grade-keyed clause still applies next to its pair sub-clause" is ADD-like, and SCOPE-1 cites it too. Same treatment as CO-1. |
| FDEF | Yes: thien_luong:17b, 17c (機月同梁 completeness) | **D-2** | Its verdict reads "SPEC_ONLY; formation identity goes through P3 (D-2)", and it has no recorded alternative. D-2 is not adopted (package §3.12), so those two units stay withheld for that reason. |
| DSP-60 | No | **OQ-4 / D8-B** | "Cross-entry exclusion cycles removed … in both directions" is cross-entry exclusion ownership, which §6 keeps open as OQ-4. Its alternative is "not reconstructible from the profile". |
| TREE-LIMIT | No | **Engineering** | The registry calls it an "engineering simplification, not a domain rule" and says Codex H-P1-4 should lift the 64-node limit. It is a defect to remove, not a convention to adopt. |
| SI-1, DSP-53, DSP-41, DSP-66, DSP-55 | No | **Deferred** (D8-B when a unit uses one) | No M3 result depends on them. Adopting them now would give an owner basis to nothing and would widen the scope without evidence. |

### 3.2 D8-A-extended (rejected)

- It would put AI arm-selection rulings behind a convention label on 99 units. These are M3W1B/W2A/W2B-EX-DOMAIN and M3W2D-EX-QUATRAIN.
- The chosen EX-DOMAIN rule keeps an adverse clause as an exclusion arm only when "its verdict domains overlap". The domains are AI-assigned tags (W1B `conventions.local.json`). The alternative is LITERAL_EX4: every adverse own-entry counter-verse is an arm.
- So the chosen rule narrows exclusions, and a favourable row can then APPLY where the literal reading would EXCLUDE it. That moves polarity on the basis of AI tagging. Rule E means the adverse clause stays visible as its own unit. Even so, the favourable verdict would be asserted where the literal reading excludes it. The rule is too weak to adopt.

### 3.3 D8-C (rejected)

Every convention node would become `UNRESOLVED`. All 199 units would stay withheld for good. The 4 READY units above would lose positive eligibility, so the private-positive allowlist would fall from 20 to 16. It also discards conventions that are disclosed and have recorded alternatives.

### 3.4 D8-B for every ruling (not the default)

Each ruling can be reviewed on its own. But the 12 used registry entries and more than 20 packet-local rulings would each need a separate owner statement. Keep D8-B as the route for the named sub-questions (§6) and for the deferred and routed entries (§3.1b).

### 3.5 D8-L-AGREE (recommended for packet-local rulings)

- This is the same pattern as L-10 for Tứ Hóa, the all-candidates-agree rule for day/night, and the per-witness decisiveness evaluation that the package already marks as safe. No AI ruling becomes policy.
- Its cost is more `UNRESOLVED` results.
- **It yields no determinate result for any EX-DOMAIN or EX-QUATRAIN unit today.** The literal alternative is `NOT_COMPUTABLE_YET` in every packet that has one: M3W1B-EX-DOMAIN, M3W2A-EX-DOMAIN and M3W2B-EX-DOMAIN (LITERAL_EX4) and M3W2D-EX-QUATRAIN (LITERAL_BLOCK). The W1B registry explains why: some counter-clauses have undefined operands (J2:302 殺星, J2:293 遇), so the rewritten exclusion is not generated. Under this rule, therefore, **all 99 exclusion-domain units are `UNRESOLVED` on every chart** until LITERAL_EX4 / LITERAL_BLOCK is generated. Generating it first needs the RU.UNDEFINED_SET operands defined (A-45).
- Alternatives that drop a relation (`M3W2A-EX-DOMAIN/ENTAILED_AS_ARM`) are already `UNCOMPUTABLE` in the evaluator ([Wave 2 handoff](../engineering/M3_WAVE2_INTEGRATION_HANDOFF.md)). Under this rule they never yield a determinate result.

## 4. Runtime behaviour

**Allowed after adoption:**
1. **D8-REG.** A result whose decisive set contains only D8-REG conventions may be `APPLIES_UNDER_CONVENTION`, `DOES_NOT_APPLY` or `EXCLUDED`. The decisive convention ids and their recorded alternatives are reported. Where a decisive D8-REG entry has an alternative that the unit's own `notComputable` list marks as not computable, the decisiveness output carries `ALTERNATIVE_NOT_COMPUTABLE:<id>/<alternative>` for each such alternative. The flag is computed from that list, never from a fixed id list. Today the list yields EX-1/PAIR_LEVEL, EX-1/ENTRY_LEVEL, DSP-11/RULED_ZONE, DSP-12/PAIR_CONJUNCTIVE and DSP-65/DISJUNCTIVE (§3.1a). PVE, which has no alternative at all, always carries `ALTERNATIVE_NOT_COMPUTABLE:PVE`. A unit that lists such an alternative for an id with no node in its tree carries the flag unconditionally (§3.1).
2. **D8-L-AGREE, joint evaluation.** Let the unit carry packet-local conventions C1…Cn, each with its chosen form and its recorded alternatives. Evaluate the unit tree, with the same evaluator, under **every combination** in the Cartesian product of (chosen ∪ alternatives) over C1…Cn. Registry conventions keep their D8-REG form throughout.
   - If every combination gives the same tri-state result, report it, labelled `APPLIES_UNDER_CONVENTION` when it is positive.
   - Otherwise report `UNRESOLVED` with reason `CONVENTION_ALTERNATIVES_DISAGREE`, and list a disagreeing combination.
   - If any combination needs an alternative that is `NOT_COMPUTABLE` or `UNCOMPUTABLE`, report `UNRESOLVED`.
   - If the product has more than 64 combinations, report `UNRESOLVED` with reason `CONVENTION_PRODUCT_LIMIT`.
   - Shortcut, allowed only with proof: where the conventions touch pairwise disjoint subtrees, and each subtree's own value (not only the unit result) is invariant under its convention's alternatives, the conventions may be varied one at a time. Agreement of the unit result under one-at-a-time variation alone is not enough.
3. A convention is identified by registry path, id and registry content hash. If the hash changes, every dependent result is `UNRESOLVED` until the registration is re-pinned.

**Disallowed:**
- Reporting a convention-dependent result as plain `APPLIES`, or as a source statement.
- Choosing the packet's "chosen" reading over a recorded alternative for a packet-local ruling.
- Varying packet-local conventions one at a time without the disjointness proof above.
- Dropping a relation or a Rule E peer in order to compute an alternative.
- Inferring a contradiction from polarity.
- Treating CO-1, R-GRADE, FDEF, DSP-60 or TREE-LIMIT as adopted by D8-REG.
- Filling an undefined operand: RU.UNDEFINED_SET, RU.READING_OPEN and RU.MARKER are research placeholders, not conventions. This contract does not cover them.

**UNKNOWN / UNRESOLVED handling (fail closed):**
- An unregistered or non-adopted convention id is `UNRESOLVED`.
- An alternative that cannot be computed is `UNRESOLVED` under D8-L-AGREE.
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
- Units whose trees use at least one of the 22 p1 `PROJECT_CONVENTION` entries: **158**, reached through 13 used entries (§3.1a, plus FDEF). Units using one of the 12 D8-REG entries: **156**. Units using one of the 7 tagged ids: 150.
- Units that carry such a convention in the tree but no D-8 blocker string: 11.
- READY units that depend on a registry convention: **4** (listed in §3.1).
- Joint unlocks when D-8 means D8-REG only. These figures are tags only; packet-local rulings stay blocked. Restricting D8-REG from 22 to 12 entries changes none of them: the tag rule counts the 7 tagged ids, and no unlocked unit depends on an excluded entry.

| Resolved together | D8-REG only, package D-1 | D8-REG only, D-1 with A2 | D8-REG + D8-LOCAL (package figure) | D8-REG + D8-LOCAL, D-1 with A2 |
| --- | ---: | ---: | ---: | ---: |
| D-8 | 14 (13 without PVE) | 14 (13 without PVE) | 28 | 28 |
| D-1 + D-8 | 36 (35 without PVE) | 35 (34 without PVE) | 87 | 83 |
| D-1 + D-3 + D-8 | 46 (45 without PVE) | 44 (43 without PVE) | 122 | 114 |
| D-1 + D-3 + D-8 + D-8a | 77 (76 without PVE) | 71 (70 without PVE) | 165 | 152 |

A2 is the Thái Dương amendment of [MDC-D1-D6](M3_DECISION_CONTRACT_D1_D6.md).

- **D8-L-AGREE does not unlock any unit by tag, and it unlocks no exclusion-domain unit on any chart today** (§3.5). Of the 14 units that also need D8-LOCAL:
  - the 4 EX-only units and that_sat:07a (EX-DOMAIN plus SEAT-VARIANT) stay `UNRESOLVED` on every chart;
  - the 6 ATT-only units and the 3 mixed units without an EX ruling (that_sat:18, liem_trinh:28, thien_phu:16b) may become determinate on some charts, if all their alternative combinations are computable and agree. A per-chart count needs the evaluator, so it was not computed here, and it must not be quoted as an unlock count.

**Under D8-REG alone, the 14 unlockable units are:** cu_mon:03, 20; thien_tuong:03, 15a, 15b, 17; thien_co:03a, 03c; thien_luong:04; liem_trinh:04, 06; that_sat:04, 20; thai_am:13a. None uses a routed or deferred entry. liem_trinh:06 uses PVE, so it counts only if PVE is adopted with the owner note (§3.1a); otherwise the figure is 13, and every joint figure that contains D8-REG drops by 1 (table above: 14 / 35 / 44 / 71 become 13 / 34 / 43 / 70 with A2).

**Re-check against computability (A4 re-verification N1).** Of the 14, one unit has a non-computable registry alternative: **thien_tuong:03** (DSP-12/PAIR_CONJUNCTIVE). It **stays an unlock** under D8-REG as written, because D8-REG lets the adopted chosen form decide (§3.1). D8-L-AGREE does not apply to registry entries. Its results carry `ALTERNATIVE_NOT_COMPUTABLE:DSP-12/PAIR_CONJUNCTIVE` unconditionally: DSP-12 is in neither its tree nor its blockers, so there is no DSP-12 node whose decisiveness could be tested (§3.1). No unlock figure changes. Disclosure for the owner: if the owner instead required agreement over registry alternatives too, thien_tuong:03 would stay withheld (and liem_trinh:06 too, since PVE has no alternative), and the REG-only figure would be 12. This contract does not recommend that variant; it records it so the cost of the asymmetry is visible.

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
- Exclusion attachment (EX-1, EX-2, EX-4) and the PVE meta-rule.
- Packet-local: seat and continuation attachment (ATT-CONT, ROW-SEAT, ATT-SCOPE, TWO-SEAT, SEAT-VARIANT/SPLIT/PAIR, DSP-40), IDLE-DEF (落閑宮), ABBREV-QU (曲), SHEN-HOST and SANHE-OWN.
- Not affected by D8-REG: CO-1, R-GRADE, FDEF, DSP-60, TREE-LIMIT and the deferred entries (§3.1b).

## 6. Disputes kept open and visible

| Item | Why it stays open |
| --- | --- |
| EX-DOMAIN arm selection (99 units) | AI domain-overlap filter against the literal EX-4 reading. No source says which counter-verse limits which row. The literal reading is not yet computable (§3.5). |
| DSP-59 / DSP-64 quorum and zone (OQ-ML1) | J2 writes 會 without a count or a zone. |
| IDLE-DEF 落閑宮, ABBREV-QU 曲 | These are lexical readings. A human reader is needed. |
| OQ-4: which entry's counter-verses exclude a co-host row | SPECS uses the host entry, Wave 1 the row's own entry. Keep both as alternatives; the unit is `UNRESOLVED` where they disagree. DSP-60 belongs here (§3.1b). |
| SCOPE-1 practice in CO-1 and R-GRADE | Routed to D-8a, unratified (§3.1b). |
| FDEF formation identity | Routed to D-2 (§3.1b). |
| OQ-3 / F4 re-hosting, F1 | Need a separate D8-B ruling. F5 is a research defect (J2:135 evidence missing), not a decision. |
| OQ-5 命身 | Keep the per-clause encoding. Decide it with AM-BODY review, not here. |
| W1A-YEAR-PILLAR (丙戊寅), M3W2B-STEM-BRANCH-LIST | List-reading questions. D8-B. |

## 7. Method and reproducibility

- **Inputs.** The six packet files listed in the package §2. They were read only.
- **Rule.** The group rule of package §2 was reimplemented in a scratch Node script (not committed). It reproduced every package count.
- **Convention dependence.** The script took the union of `conventions[].id` and `nodes[].conventions`, per registry id.
- **Line and clause hashes.** LF SHA-256 of each `locator.line`; `clauseSha256` where present (259 units); `clauseSegments` for the 54 W1A units; the clause literal against its line for all 313.
- **No change.** No frozen file, manifest, registry or runtime file was changed.

## 8. Backward compatibility and migration

| Area | Effect |
| --- | --- |
| D8-REG | No runtime change for the 12 entries. It ratifies what the private integration already evaluates: the APPLIES_UNDER_CONVENTION outcomes and the 4 READY units. Wave 1 and Wave 2 pins are unchanged. The `ALTERNATIVE_NOT_COMPUTABLE:<id>` flag is a reporting addition. |
| Routed and deferred entries | No runtime change. SPECS encodings that use CO-1 or R-GRADE keep their form, unratified, until D-8a is ruled. TREE-LIMIT coarsening stays a known engineering defect. |
| D8-L-AGREE | A new evaluation mode for pending units. Today a positive result is downgraded to `UNRESOLVED` (`WAVE2_AUTHORITY_PENDING`). After adoption, a positive on which all alternative combinations agree may be reported as `APPLIES_UNDER_CONVENTION`. Exclusion-domain units stay `UNRESOLVED` until their literal alternative is generated. Every witness expectation that changes must be pinned again as a literal policy difference, never generated from the evaluator under test. |
| Released claims | No released record changes. SPECS candidates under `MIGRATED_UNRESOLVED` keep their status until OQ-3/OQ-4 are ruled. |
| Public text | Every APPLIES_UNDER_CONVENTION reading carries "theo quy ước của B3" and the source attribution (Rule D). |

## 9. Test requirements

1. For each of the 12 D8-REG ids: a fixture where the convention is decisive. It must return `APPLIES_UNDER_CONVENTION`, never `APPLIES`, and list the id. Where the unit's `notComputable` list marks an alternative of the decisive id as not computable (today EX-1/PAIR_LEVEL, EX-1/ENTRY_LEVEL, DSP-11/RULED_ZONE, DSP-12/PAIR_CONJUNCTIVE, DSP-65/DISJUNCTIVE), and always for PVE, the decisiveness output must also carry `ALTERNATIVE_NOT_COMPUTABLE:<id>/<alternative>`. Include thien_tuong:03 (DSP-12) and vu_khuc:04a (EX-1). A mutation that adds an alternative to a unit's `notComputable` list must add the flag without any code change to an id list.
2. Agreement:
   - an EX-DOMAIN unit whose LITERAL_EX4 is `NOT_COMPUTABLE_YET` returns `UNRESOLVED` on every chart, including charts where the chosen reading gives a determinate result;
   - an ATT unit whose alternatives are computable and agree on a chart returns that result as `APPLIES_UNDER_CONVENTION` (when positive);
   - a chart where the chosen and an alternative reading disagree returns `UNRESOLVED` / `CONVENTION_ALTERNATIVES_DISAGREE`;
   - a unit whose alternative is `UNCOMPUTABLE` never returns a positive result.
3. **Joint evaluation.** A fixture with two interacting packet-local conventions (modelled on a unit that carries two, such as that_sat:07c with M3W2B-ATT-CONT and M3W2B-SEAT-VARIANT) where each one-at-a-time variation agrees but one joint combination disagrees. It must return `UNRESOLVED`. A product above 64 combinations returns `CONVENTION_PRODUCT_LIMIT`.
4. Mutating a registry hash makes dependent results `UNRESOLVED`.
5. A unit using CO-1, R-GRADE, FDEF, DSP-60 or TREE-LIMIT as decisive is never labelled as D8-REG-adopted.
6. Witness parity: the 4 READY registry-dependent units keep their current private outcomes.
7. Rule E: no alternative computation removes a live peer.
8. Engine-cast witnesses only. No synthetic star moves count as positive evidence.

## 10. Adoption prerequisites

1. **Owner statement for D8-REG.** It must name the registry path and content hash, and list the 12 ids. It must state that SCOPE-1, D-2 and OQ-4 are not decided by it, and it must include the PVE note if PVE is adopted (§3.1a).
2. **Separate owner statement for D8-L-AGREE.** It must state that packet-local rulings are not adopted as conventions, and that alternatives are evaluated jointly.
3. **Integrity blocker cleared first.** The inherited frozen-manifest mismatch (three reconciliation-packet files; [OD_RESEARCH_FREEZE_EOL_CORRECTION](OD_RESEARCH_FREEZE_EOL_CORRECTION.md)) must be corrected through its own governed record before any gap or migration unit is re-pinned.
4. **No fabricated records.** No reviewer, approval or authorization record is created by an agent.

## 11. Adversarial self-review

| Attack | Result |
| --- | --- |
| "D8-REG is a rubber stamp for AI rulings." | **Partly holds.** The registry is AI research too. But it is disclosed, and the integration already relies on it. Not every entry has a computable alternative (§3.1a); the contract discloses this and flags it per result. Entries that would settle open disputes are excluded (§3.1b). The owner can still pick D8-B for any single entry, for example DSP-64. The recommendation stands, with that caveat. |
| "D8-L-AGREE is only as complete as the recorded alternatives; an unrecorded reading could flip a result." | **Holds as a residual risk.** The alternatives were enumerated by AI. Mitigation: alternative sets are frozen with the packet, and an added alternative re-pins the unit. The risk cannot be removed without a human reader. Recorded as open. |
| "The 12-id scope widens adoption beyond what the package asked." | **Rejected.** The five extra entries (EX-1, EX-2, EX-4, RD-10, PVE) are in M3 unit trees today: EX-4 in 62 units, EX-2 in 41, EX-1 in 24, RD-10 in 13, PVE in 1. 4 READY units use DSP-64, EX-1 or B3-ADJ-v1-016. A narrower scope would leave running results without a basis. The earlier draft's 22-id scope was wrong: 9 of those entries are in no M3 tree, and several would have settled open disputes (§3.1b). |
| "Agreement over EX-DOMAIN still lets a favourable row APPLY while the adverse clause is live." | **Rejected, but for a different reason than first drafted.** LITERAL_EX4 is not computable today, so every exclusion-domain unit is `UNRESOLVED` on every chart (§3.5). If LITERAL_EX4 is generated later, then on any chart where it excludes, the readings disagree and the unit is `UNRESOLVED`; where both apply, Rule E still shows the adverse unit next to it. That second part is conditional on a computation that does not exist yet. |
| "Varying one convention at a time can miss an interaction." | **Accepted and fixed.** §4 now requires the full product of alternatives, with a size cap and a proof-only shortcut. |
| "Counts could be inflated by the classifier." | **Checked.** No blocker string was unclassified. Moving `M3W2A-341-READING` or `which entry governs the pair` to another group shifts at most 6 units (package §6.4), and none of them is in the unlock lists above. |
