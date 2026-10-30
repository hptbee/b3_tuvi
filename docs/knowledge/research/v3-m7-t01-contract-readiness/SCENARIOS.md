# T01 source-bound scenarios

[scenarios.json](scenarios.json) holds 44 scenarios: 10 positive, 9 negative, 10 unknown and 15 reject. Each records:
- the natal input and the full temporal request;
- the **engine observation** (`observationKind: ENGINE`) through the current private path (`prepareTemporalNatal`, `buildTemporalContext`, `buildTemporalClauseReadiness`, `buildTemporalCanonicalBinding`, with mutations where stated);
  S-R15 is the one exception: it is `CODE_INSPECTION`. Profile pins cannot be broken read-only, so its observation is derived from the cited code lines, and the validator checks that those lines still exist.
- an **independent calendar-only recomputation** (B3 `convertB3` plus TY_ZERO arithmetic, without temporal or chart code);
- the **expected contract outcome**, with its reason codes, under the PROPOSED delta in [CONTRACT_READINESS §6](CONTRACT_READINESS.md#6-status-conditions-match--no_match--unknown).

How the expectations were made:
1. They were authored by hand before generation.
2. The generator refused to write while any expectation disagreed with the reference function. None disagreed.
3. Reason codes marked `proposedOnly` (†) are introduced by the delta and not emitted by current code.
4. They are **expected contract outcomes, not evaluator results**. No T01 evaluator exists. Current code stops at readiness (`predicateReadiness: BLOCKED`, `executionReadiness: DENIED`).

Inputs are constructed engineering inputs, not personal data. S-U01 to S-U03 reuse the PR #270 calendar-safety dates. Branches use TY_ZERO: Tý 0 … Hợi 11. The engine prints Tý as `Tí`.

Every scenario observed `executionAuthorization: NONE`, `interpretation: null`, `publication: WITHHELD` and `method: NONE` wherever a binding was built. All expected positives keep `publication: WITHHELD`.

## Table

| Id | Class | Natal | View | Observed Mệnh / pointer | Readiness / binding | Expected | Decisive conventions | Reason codes | Case |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| S-P01 | POSITIVE | 1990-05-15 10h M | 2032-06-01 | Tí 0 / Tí 0 | READY / AVAILABLE | `APPLIES` | — | — | Mid-year match, Mệnh Tý, Nhâm Tý year |
| S-P02 | POSITIVE | 1990-05-15 10h M | 2032-02-11 | Tí 0 / Tí 0 | READY / AVAILABLE | `APPLIES` | — | — | Tết day 2032 itself: Tý year begins; boundary window disclosure |
| S-P03 | POSITIVE | 1990-05-15 21h M | 2026-06-01 | Ngọ 6 / Ngọ 6 | READY / AVAILABLE | `APPLIES` | — | — | Natal Thái Tuế star sits in Mệnh (Ngọ); match only in a Ngọ viewing year |
| S-P04 | POSITIVE | 2024-02-09 12h M | 2027-06-01 | Mùi 7 / Mùi 7 | READY / AVAILABLE | `APPLIES` | — | — | Natal born Tết eve (lunar 12/30, Mệnh Mùi) viewed in Đinh Mùi 2027 |
| S-P05 | POSITIVE | 1985-11-03 04h F | 2028-06-01 | Thân 8 / Thân 8 | READY / AVAILABLE | `APPLIES` | — | — | Female chart; sex is not an operand |
| S-P06 | POSITIVE | 2020-06-01 08h M | 2033-06-01 | Sửu 1 / Sửu 1 | READY / AVAILABLE | `APPLIES_UNDER_CONVENTION` | `NATAL_LEAP_MONTH_CONVENTION` | — | Natal leap month 4 day 10: ENGINE_DAY15_SPLIT decides Mệnh |
| S-P07 | POSITIVE | 2024-02-09 23h M | 2033-06-01 | Sửu 1 / Sửu 1 | READY / AVAILABLE | `APPLIES_UNDER_CONVENTION` | `NATAL_YEAR_TY_ROLLOVER_CONVENTION` | — | 23:xx birth on Tết eve: Tý-hour day rollover decides Mệnh |
| S-P08 | POSITIVE | 1990-05-15 21h M | 1990-03-01 | Ngọ 6 / Ngọ 6 | READY / AVAILABLE | `APPLIES_UNDER_CONVENTION` | `VIEW_PRECEDES_BIRTH_IN_NATAL_YEAR` | — | View in the natal lunar year before the birthday (TSV-20 convention) |
| S-P09 | POSITIVE | 1990-05-15 10h M | 2032-06-01 | Tí 0 / Tí 0 | READY / AVAILABLE | `APPLIES` | — | — | Irrelevant nominal age and a registered derived-age convention do not block the equality |
| S-P10 | POSITIVE | 1990-05-15 10h M | 2032-06-01 | Tí 0 / Tí 0 | READY / AVAILABLE | `APPLIES` | — | — | Explicit yearBranch that agrees with the dated view |
| S-N01 | NEGATIVE | 1990-05-15 10h M | 2025-06-01 | Tí 0 / Tị 5 | READY / AVAILABLE | `DOES_NOT_APPLY` | — | — | Mid-year non-match (Ất Tỵ 2025 vs Mệnh Tý) |
| S-N02 | NEGATIVE | 1990-05-15 10h M | 2032-02-10 | Tí 0 / Hợi 11 | READY / AVAILABLE | `DOES_NOT_APPLY` | `YEAR_BOUNDARY_TET_VN_CONVENTION` | — | Eve of Tết 2032: still Tân Hợi year; a Lập Xuân reading would be Tý |
| S-N03 | NEGATIVE | 1990-05-15 10h M | 2032-02-06 | Tí 0 / Hợi 11 | READY / AVAILABLE | `DOES_NOT_APPLY` | `YEAR_BOUNDARY_TET_VN_CONVENTION` | — | Between Lập Xuân and Tết 2032 |
| S-N04 | NEGATIVE | 1990-05-15 21h M | 2025-06-01 | Ngọ 6 / Tị 5 | READY / AVAILABLE | `DOES_NOT_APPLY` | — | — | Natal Thái Tuế star in Mệnh does not substitute for the viewing-year pointer |
| S-N05 | NEGATIVE | 1990-05-15 10h M | 2023-04-01 | Tí 0 / Mão 3 | READY / AVAILABLE | `DOES_NOT_APPLY` | — | — | View inside lunar leap month 2 of 2023: leap flag does not move the pointer |
| S-N06 | NEGATIVE | 2024-02-10 12h M | 2027-06-01 | Thân 8 / Mùi 7 | READY / AVAILABLE | `DOES_NOT_APPLY` | — | — | Natal born on Tết day 2024 (lunar 1/1, Mệnh Thân) viewed in Đinh Mùi 2027 |
| S-N07 | NEGATIVE | 2020-06-01 08h M | 2034-06-01 | Sửu 1 / Dần 2 | READY / AVAILABLE | `DOES_NOT_APPLY` | `NATAL_LEAP_MONTH_CONVENTION` | — | Leap-month natal: engine Mệnh Sửu, Dần viewing year matches only the alternative |
| S-N08 | NEGATIVE | 2024-02-09 23h M | 2034-06-01 | Sửu 1 / Dần 2 | READY / AVAILABLE | `DOES_NOT_APPLY` | `NATAL_YEAR_TY_ROLLOVER_CONVENTION` | — | 23:xx Tết-eve natal: Dần viewing year matches only the rollover alternative |
| S-N09 | NEGATIVE | 1990-05-15 10h M | 2199-12-31 | Tí 0 / Hợi 11 | READY / AVAILABLE | `DOES_NOT_APPLY` | — | — | Last supported civil day 2199-12-31 |
| S-U01 | UNKNOWN | 1967-07-20 12h M | 2033-06-01 | Sửu 1 / Sửu 1 | BLOCKED / NOT_EVALUABLE | `NOT_EVALUABLE` | — | `NATAL_CALENDAR_BOUNDARY_UNCERTAIN` | Uncertain natal 1967-07-20: nominal Mệnh would match, but the operand is uncertain |
| S-U02 | UNKNOWN | 2031-05-01 12h M | 2060-07-01 | Tuất 10 / Thìn 4 | BLOCKED / NOT_EVALUABLE | `NOT_EVALUABLE` | — | `NATAL_CALENDAR_BOUNDARY_UNCERTAIN` | Uncertain natal 2031-05-01 (leap 3) |
| S-U03 | UNKNOWN | 2054-05-20 12h M | 2060-07-01 | Hợi 11 / Thìn 4 | BLOCKED / NOT_EVALUABLE | `NOT_EVALUABLE` | — | `NATAL_CALENDAR_BOUNDARY_UNCERTAIN` | Uncertain natal 2054-05-20 |
| S-U04 | UNKNOWN | 1990-05-15 10h M | 2117-02-01 | Tí 0 / — | BLOCKED / NOT_EVALUABLE | `NOT_EVALUABLE` | — | `CALENDAR_LUNAR_YEAR_BOUNDARY_UNCERTAIN` | View date whose lunar year is boundary-uncertain (2117-02-01) |
| S-U05 | UNKNOWN | 1990-05-15 10h M | civil 2032 | Tí 0 / — | BLOCKED / NOT_EVALUABLE | `NOT_EVALUABLE` | — | `CIVIL_YEAR_NOT_ACCEPTED` | Bare civil year |
| S-U06 | UNKNOWN | 1990-05-15 10h M | branch Tí | Tí 0 / Tí 0 | READY / NOT_EVALUABLE | `NOT_EVALUABLE` | — | `MISSING_VIEW_LUNAR_YEAR_IDENTITY`† | Caller-supplied yearBranch without a lunar-year identity (readiness/binding disagree today) |
| S-U07 | UNKNOWN | 1990-05-15 10h M | 2032-06-01 | Tí 0 / — | BLOCKED / NOT_EVALUABLE | `NOT_EVALUABLE` | — | `TIMEZONE_UNSPECIFIED` | Dated view without timezone |
| S-U08 | UNKNOWN | 1990-05-15 10h M | 2032-06-01 | Tí 0 / — | BLOCKED / NOT_EVALUABLE | `NOT_EVALUABLE` | — | `UNSUPPORTED_TIMEZONE` | Dated view with another timezone |
| S-U09 | UNKNOWN | 1990-05-15 10h M | 2032-06-01 | Tí 0 / — | BLOCKED / NOT_EVALUABLE | `NOT_EVALUABLE` | — | `YEAR_BOUNDARY_UNSPECIFIED` | Dated view without a year boundary |
| S-U10 | UNKNOWN | 1990-05-15 10h M | 2032-06-01 | Tí 0 / — | BLOCKED / NOT_EVALUABLE | `NOT_EVALUABLE` | — | `UNSUPPORTED_YEAR_BOUNDARY` | Lập Xuân boundary requested (named, not admitted) |
| S-R01 | REJECT | 1990-05-15 10h M | 2032-06-01 | Tí 0 / — | rejected `STALE_OR_MISMATCHED_NATAL_CHART` | `REJECTED_BINDING` | — | `STALE_OR_MISMATCHED_NATAL_CHART` | Stale/foreign chart digest |
| S-R02 | REJECT | 1990-05-15 10h M | 2032-06-01 | Tí 0 / — | rejected `UNSUPPORTED_TEMPORAL_CANONICAL_BINDING` | `REJECTED_BINDING` | — | `UNSUPPORTED_TEMPORAL_CANONICAL_BINDING` | Research family id used as technical sourceProfileId |
| S-R03 | REJECT | 1990-05-15 10h M | 2032-06-01 | Tí 0 / — | rejected `INVALID_TEMPORAL_REQUEST` | `REJECTED_BINDING` | — | `INVALID_TEMPORAL_REQUEST` | Domain spelling LUU_THAI_TUE used as technical periodKind |
| S-R04 | REJECT | 1990-05-15 10h M | 2032-06-01 | Tí 0 / — | rejected `UNSUPPORTED_TEMPORAL_CANONICAL_BINDING` | `REJECTED_BINDING` | — | `UNSUPPORTED_TEMPORAL_CANONICAL_BINDING` | Tiểu hạn tuple substituted for the T01 tuple |
| S-R05 | REJECT | 1990-05-15 10h M | 2032-06-01 | Tí 0 / — | BLOCKED / NOT_EVALUABLE | `REJECTED_REQUEST` | — | `CONFLICTING_VIEW_CAN_CHI` | Explicit yearBranch conflicts with the dated view |
| S-R06 | REJECT | 1990-05-15 10h M | 1989-06-01 | Tí 0 / — | BLOCKED / NOT_EVALUABLE | `REJECTED_REQUEST` | — | `VIEW_YEAR_BEFORE_NATAL_YEAR` | View before the natal lunar year |
| S-R07 | REJECT | 1990-05-15 10h M | 2200-01-01 | Tí 0 / — | rejected `INVALID_TEMPORAL_REQUEST` | `REJECTED_BINDING` | — | `INVALID_TEMPORAL_REQUEST` | View date outside the request schema (2200) |
| S-R08 | REJECT | 1959-06-01 10h M | 2032-06-01 | — / — | rejected `INVALID_BIRTH_INPUT` | `REJECTED_BINDING` | — | `INVALID_BIRTH_INPUT` | Natal date outside the B3 calendar range (1959) |
| S-R09 | REJECT | 1990-05-15 10h M | 2025-06-01 | Tí 0 / Tị 5 | READY / AVAILABLE (mutation refused) | `REJECTED_BINDING` | — | `BINDING_REDERIVATION_MISMATCH`† | Binding built for 2032 presented for a 2025 request (foreign period) |
| S-R10 | REJECT | 1967-07-20 12h M | 2033-06-01 | Sửu 1 / Sửu 1 | BLOCKED / NOT_EVALUABLE (mutation refused) | `REJECTED_BINDING` | — | `BINDING_REDERIVATION_MISMATCH`† | Uncertain-natal binding forged to AVAILABLE |
| S-R11 | REJECT | 1990-05-15 10h M | 2025-06-01 | Tí 0 / Tị 5 | READY / AVAILABLE (mutation refused) | `REJECTED_BINDING` | — | `BINDING_REDERIVATION_MISMATCH`† | Natal Mệnh operand value forged |
| S-R12 | REJECT | 1990-05-15 10h M | 2032-06-01 | Tí 0 / Tí 0 | READY / AVAILABLE | `REJECTED_REQUEST` | — | `UNSUPPORTED_CONVENTION_VALUE`† | Unregistered convention values on a T01 request (accepted silently today) |
| S-R13 | REJECT | 1990-05-15 10h M | 2032-02-30 | Tí 0 / — | BLOCKED / NOT_EVALUABLE | `REJECTED_REQUEST` | — | `INVALID_VIEW_DATE` | Impossible view date 2032-02-30 (passes the request schema) |
| S-R14 | REJECT | 1990-05-15 10h M | branch Tí | Tí 0 / — | BLOCKED / NOT_EVALUABLE | `REJECTED_REQUEST` | — | `DERIVED_AGE_REQUIRES_VIEW_DATE` | Derived-age convention without a dated view |
| S-R15 | REJECT | 1990-05-15 10h M | 2032-06-01 | Tí 0 / — | BLOCKED / NOT_EVALUABLE | `REJECTED_BINDING` | — | `SOURCE_EVIDENCE_PIN_MISMATCH` | Profile evidence pin mismatch (pins cannot be broken read-only) (code inspection) |

"Readiness / binding" is `calculationReadiness` of `b3.temporal-clause-readiness/1` / `availability` of `b3.temporal-canonical-binding/1`.

## Reading the table

- **Agreement.** Wherever the engine produced both operands, its Mệnh and pointer equal the independent oracle in all scenarios. The validator enforces this.
- **Readiness versus binding (G-2).** S-U06 shows `READY / NOT_EVALUABLE`. Readiness accepts a branch without a lunar-year identity; the binding does not. The expected outcome follows the binding and the source binding's required fact `VIEWING_LUNAR_YEAR_IDENTITY`.
- **Invalid requests (G-5).** S-R05, S-R06, S-R13 and S-R14 show binding `NOT_EVALUABLE`. The expected `REJECTED_REQUEST` is the proposed delta, not current behaviour.
- **Pin mismatch (G-11).** S-R15 is binding `NOT_EVALUABLE` by code inspection; the delta expects `REJECTED_BINDING`.
- **Unregistered conventions (G-6).** S-R12 is accepted today; the delta expects `REJECTED_REQUEST` (`UNSUPPORTED_CONVENTION_VALUE`†). S-P09 shows that valid but irrelevant inputs never block.
- **Decisive natal conventions.** S-P06/S-N07 (leap month) and S-P07/S-N08 (23:xx) are pairs on the same natal input.
  - The engine Mệnh is Sửu 1; the recorded alternative is Dần 2.
  - A Sửu viewing year matches only under the engine convention.
  - A Dần viewing year matches only under the alternative, so it stays `DOES_NOT_APPLY` with the convention retained.
- **Year boundary.**
  - S-N02 (2032-02-10) and S-N03 (2032-02-06) fall inside the Tết/Lập Xuân window, and the alternative Tý would match. The convention is decisive.
  - S-P02 (Tết day 2032-02-11) is outside the window: both readings give Tý.
- **Natal Thái Tuế star.** S-P03/S-N04 use a chart whose natal `thai_tue` star sits in Mệnh. Only the viewing-year branch decides.

## Expected outcomes under the open owner choices

The `expected` column assumes D-T01-2 option A or B (they have identical applicability), D-T01-3 option A and D-T01-3b option A. Under the alternatives:
- D-T01-2 option C: every `APPLIES` / `APPLIES_UNDER_CONVENTION` becomes `UNRESOLVED`.
- D-T01-3 option B: `YEAR_BOUNDARY_TET_VN_CONVENTION` leaves the decisive lists of S-N02 and S-N03. No status changes.
- D-T01-3 option C: S-P06, S-P07 and S-P08 become `APPLIES`, and every decisive list is empty.
- D-T01-3b option B: S-P08 becomes `NOT_EVALUABLE`.

## Drift

Once the engineering tasks E-1, E-2 and E-5 land, current code will drift from S-U06, S-R05, S-R06, S-R12, S-R13 and S-R14. The node:test re-observation and the upstream pins will then fail by design. Supersede this packet with a new one; do not edit it ([ENGINEERING_HANDOFF §5](ENGINEERING_HANDOFF.md#5-effect-of-these-tasks-on-this-packet)).
