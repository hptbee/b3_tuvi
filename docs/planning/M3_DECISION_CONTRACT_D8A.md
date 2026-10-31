# M3 decision contract D-8a: SCOPE-1 clause scope when a main star co-hosts

| Field | Value |
| --- | --- |
| **Contract id / version** | `MDC-D8A/1` |
| **Status** | **RECOMMENDED_PENDING_OWNER_ADOPTION.** Nothing here is adopted. It records no owner decision, approval, reviewer or authorization. |
| Prepared by | AI domain analyst (Claude, Workstream A), from a delegated task |
| Prepared on | 2026-10-31, from `main` at `3ea8ec01` |
| Revised | 2026-10-31, applying the independent A4 domain review (L1, L6, and the CO-1 / R-GRADE routing from H3). See the [index](M3_DECISION_CONTRACTS_INDEX.md#independent-review-a4). |
| Evaluates | [OWNER_DECISION_OPTIONS D-8a](../knowledge/research/v3-domain-rulings-p1/OWNER_DECISION_OPTIONS.md); registry `SCOPE-1`; [P2_RULINGS](../knowledge/research/v3-domain-rulings-p1/P2_RULINGS.md) R-P2-1; [M3 decision package §3.6](M3_DOMAIN_BLOCKER_DECISION_PACKAGE.md) |
| Index | [M3_DECISION_CONTRACTS_INDEX](M3_DECISION_CONTRACTS_INDEX.md) |

## 1. Recommendation

**D8a-0, with solo agreement made explicit.** No reading (REPLACE, DIRECTIONAL or ADD) is chosen. The owner's statement should say two things:

1. **Solo-host charts.** Where the host is the only main star in Mệnh (`host_stars exact [host]`), every SCOPE-1 reading gives the same result. The SCOPE-1 node is therefore not decisive there, and the D-8a blocker does not withhold the unit on that chart.
2. **Co-hosted charts.** The SCOPE-1 node is `UNRESOLVED` (`CONVENTION_OPEN`, decisive SCOPE-1). This holds whether or not the host entry lists the co-host.

Existing encoded units keep their form:
- SPECS contextual entries use REPLACE;
- claim #9 uses DIRECTIONAL (B3-ADJ-v1-003 9B);
- the other 12 host claims evaluate the host gate only.

This contract does not re-encode any of them.

**What differs from the package.** The package says D8a-0 "unlocks nothing new". That is true for co-hosted charts. But a guarded pending unit downgrades every positive result to `UNRESOLVED`, so under D8a-0 as written the 15 D-8a-only units stay withheld even on solo-host charts, where no reading disagrees. Point 1 removes that over-blocking without choosing a reading.

## 2. Source evidence (verified for this contract)

| Line | Text (J2) | Section | Bearing |
| --- | --- | --- | --- |
| J2:577 | 紫微晚聘諧老性剛，天府同諧老，天相同年少… | Phu Thê | The co-host clause restates the verdict. Consistent with REPLACE (why restate otherwise?) and with ADD (it repeats a verdict that agrees). |
| J2:590 | 七殺早克，武曲同亦克… | Phu Thê | 亦 ("also") restates. Same ambiguity. |
| J2:665 | 紫微災少，天府同亦少，天相同皮胎勞… | Tật Ách | With 天相 the verdict differs (皮胎勞), so ADD would assert both 災少 and 皮胎勞. Leans REPLACE or DIRECTIONAL, but proves neither. |
| J2:678, 696, 727, 797 | 文昌獨守…; 貪狼獨守…; 文昌入廟獨守…; 廉貞獨守忙中生福，天相同有福有壽… | Various | An explicit 獨守 suggests that a bare opening is not solo-scoped. That cuts against REPLACE, but only for the clauses that say 獨守. |

**Verification.**
- All seven lines were read from `derived-juan2.txt`; the file SHA-256 is `b824c61e…72d4a7`.
- **No cited line is in the Mệnh section.** Every M3 application of SCOPE-1 is therefore a cross-section inference. That is a stated limit, not a source fact about Mệnh.
- **Encoding check.** All 46 D-8a-tagged units encode the SCOPE-1 node as `or(host_stars exact [host], unresolved)` on the condition side.
  - Each records the alternatives REPLACE (the solo gate written out) and ADD (`SOLO_GATE_REMOVE`).
  - DIRECTIONAL is `NOT_COMPUTABLE_YET` on every one of them.

## 3. Competing readings

| Option | Assessment |
| --- | --- |
| **D8a-0 + solo agreement (recommended)** | It changes no co-hosted result. It is exact: on a solo-host chart, REPLACE keeps the opening (it is solo-scoped), ADD keeps it, and DIRECTIONAL keeps it (there is no co-host to oppose). So agreement is a logical fact about the three readings, not a choice. **This is an analytic exception to mechanical agreement.** DIRECTIONAL is `NOT_COMPUTABLE_YET` on all 46 units, and under [MDC-D8](M3_DECISION_CONTRACT_D8.md) D8-L-AGREE a non-computable alternative alone would force `UNRESOLVED`. Here it does not, because DIRECTIONAL is vacuous on a solo-host chart: it withholds only through a co-host clause, and on such a chart none exists. The exception is limited to SCOPE-1 on solo-host charts, and it is not a precedent for any other non-computable alternative. |
| D8a-R, REPLACE | **Rejected.** The evidence leans this way in Phu Thê and Tật Ách only, and 獨守 cuts against it. It also changes released-pipeline behaviour for claim #9 and the other host claims. |
| D8a-D, DIRECTIONAL | **Rejected for now.** It needs an undecided rule for MIXED and NEUTRAL sides (14 of the 46 units are MIXED or NEUTRAL), and it is not computable today. |
| D8a-A, ADD | **Rejected.** It is the maximal assertion on mixed evidence. On J2:665-type texts it would assert two different verdicts at once. It would unlock the most units, which is not a reason to choose it. |

## 4. Runtime behaviour

**Allowed after adoption:**
- On a chart where `host_stars exact [host]` is `MATCH`, the SCOPE-1 node evaluates `MATCH` and is reported as non-decisive.
- The unit's other blockers still apply (D-1, D-3, D-8, predicates). The D-8a tag alone no longer withholds it on that chart.

**Disallowed:**
- A co-hosted chart giving `APPLIES` or `DOES_NOT_APPLY` through SCOPE-1.
- Re-encoding an existing unit to another reading.
- Treating an unlisted co-host differently from a listed one.
- Using SOLO-DEF `NO_OTHER_STAR` (supporting stars) for this gate. The SCOPE-1 gate is main-star solitude only, which is exact through `host_stars`.

**UNRESOLVED handling:**
- An incomplete main-star inventory gives `UNRESOLVED`.
- Calendar uncertainty that affects placement gives `UNRESOLVED`.
- A co-hosted chart gives `UNRESOLVED` with decisive SCOPE-1.

## 5. Affected units and recalculated unlock counts

**Claims checked:**
- **D-8a-tagged units: 46** (W1A 6, W1B 11, W2A 8, W2B 6, W2C 13, GAP 2). Reproduced.
- **Units whose only blocker group is D-8a: 15.** Reproduced: pha_quan:02, 03, 21a, 24a; vu_khuc:02, 17; cu_mon:08d; thien_tuong:02; thien_luong:02, 07a; liem_trinh:02; that_sat:02, 19; thai_am:02; tham_lang:05a.
  - Under this contract they unlock **on solo-host charts only**. On co-hosted charts they stay `UNRESOLVED`. Placement geometry should give each of these stars at least one solo-host Mệnh seat (for example, Liêm Trinh at Dần/Thân, per the liem_trinh:02 note). This was not re-verified per unit here.
- **Valence of the 46:** FAVOURABLE 22, UNFAVOURABLE 10, NEUTRAL 9, MIXED 5. The solo-agreement rule is polarity-blind, so favourable and unfavourable openings are treated alike (Rule E).
- **Joint counts** (package rule, tags only; D-8 here means registry and packet-local rulings, as in the package):

| Resolved together | Package D-1 | D-1 with A2 ([MDC-D1-D6](M3_DECISION_CONTRACT_D1_D6.md)) |
| --- | ---: | ---: |
| D-8 + D-8a | 47 | 47 |
| D-1 + D-8a | 51 | 46 |
| D-1 + D-3 + D-8 + D-8a | 165 | 152 |

Each of these holds on solo-host charts only for the SCOPE-1 units. With D-8 as recommended in [MDC-D8](M3_DECISION_CONTRACT_D8.md) (registry only), D-1 (A2) + D-3 + D8-REG + D-8a is 71 (70 if PVE is not adopted).

**All 46 D-8a-tagged units:**
- **W1A (6):** pha_quan 02, 03, 21a, 24a; vu_khuc 02, 17.
- **W1B (11):** cu_mon 02a, 02b, 02c, 08a, 08b, 08d; thien_tuong 02, 05a, 05b, 14, 16.
- **W2A (8):** thien_co 02a, 02b, 05; thien_luong 02, 05a, 07a, 07b, 14a.
- **W2B (6):** liem_trinh 02, 03a, 24; that_sat 02, 03a, 19.
- **W2C (13):** thai_duong 02a, 02d, 06a, 06b, 08a, 19a, 23a; thai_am 02; tham_lang 02a, 02b, 02c, 04a, 05a.
- **GAP (2):** tu_vi 17a, 18a.

**Affected predicates:** `host_stars` (exact mode) inside the SCOPE-1 `or`. No new predicate is needed.

## 6. Disputes kept open and visible

| Item | Why it stays open |
| --- | --- |
| REPLACE / DIRECTIONAL / ADD on co-hosted charts | Unresolved. It needs a Mệnh-section witness, the W1 image check, or an expert reading of the base-plus-variant pattern. |
| Inconsistency of existing encodings | Recorded, not fixed: SPECS uses REPLACE, claim #9 uses DIRECTIONAL, the other 12 host claims are ADD-like. A future D-8a ruling must migrate all of them together. |
| Registry entries CO-1 and R-GRADE | Routed here from [MDC-D8](M3_DECISION_CONTRACT_D8.md) §3.1b and not adopted by D8-REG. CO-1 records REPLACE practice with a direction-of-verdict test; R-GRADE is ADD-like. SPECS encodings that use them stay as they are, unratified, until a D-8a ruling. |

## 7. Backward compatibility and migration

| Area | Effect |
| --- | --- |
| Released or encoded claims | No change. |
| Pending units | Wiring the solo-agreement rule changes private outcomes on solo-host witnesses: an `UNRESOLVED` downgrade becomes a positive result. These changes must be pinned as literal policy differences. |
| Later reading choice | If the owner later picks a reading, every SCOPE-1 unit and every legacy encoding is re-encoded in one versioned change. Persisted reports keep their contract version. |

## 8. Test requirements

1. On a solo-host engine-cast chart, each of the 15 units returns its source result and SCOPE-1 is not decisive.
2. On a co-hosted chart, each returns `UNRESOLVED` with decisive SCOPE-1, whether the co-host is listed or unlisted.
3. An incomplete star inventory returns `UNRESOLVED`.
4. Released claims #9 and the other host claims give byte-identical results before and after.
5. A mutation that swaps `host_stars exact` for SOLO-DEF `NO_OTHER_STAR` is caught by a test.
6. **Analytic DIRECTIONAL exception.** On a solo-host chart the SCOPE-1 node is non-decisive although DIRECTIONAL is `NOT_COMPUTABLE_YET`. On a co-hosted chart the same unit returns `UNRESOLVED`. A non-SCOPE-1 convention with a `NOT_COMPUTABLE_YET` alternative does not get this exception and returns `UNRESOLVED`.

## 9. Adoption prerequisites

1. **Owner statement.** The owner records D8a-0 including the solo-agreement point. No agent records it.
2. **Wiring PR.** A separate PR by the `interpretationV3` runtime owner.
3. **No re-encoding.** No re-encoding until a later D-8a ruling.

## 10. Adversarial self-review

| Attack | Result |
| --- | --- |
| "Solo agreement is a back-door ADD." | **Rejected.** ADD would also apply the opening on co-hosted charts. Solo agreement applies it only where all three readings agree. |
| "Some reading might withhold a generic opening even on a solo chart." | **Checked.** None of the recorded readings does. A reading that would (for example, "the opening needs the host to be 獨守 and also brightness") is not recorded and has no source, and inventing it would breach "encode only the conditions the source supports". The residual risk is the same as in [MDC-D8](M3_DECISION_CONTRACT_D8.md) §11: alternatives are AI-enumerated. |
| "Choosing this to unlock 15 units." | **Checked.** The rule unlocks nothing on co-hosted charts. A count-maximising choice would be ADD. |
| "Supporting stars (左右, 羊陀) could break solitude." | **Rejected for this gate.** SCOPE-1 concerns a co-hosting main star. 獨守 with supporting stars is SOLO-DEF, which only cu_mon:14 uses, and it is out of scope here. |
