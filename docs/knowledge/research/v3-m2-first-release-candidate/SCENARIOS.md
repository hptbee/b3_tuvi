# Applicability scenarios: consumption contract for engine-cast tests

> **Not tests.** This is the contract Codex B implements as engine-cast fixtures ([CODEX_B_HANDOFF](CODEX_B_HANDOFF.md)). Nothing here releases anything. Machine-readable: [scenarios.json](scenarios.json).

## Method

- **Observer:** a scratch ES-module script outside the repository (sha256 `c6b2881fe4809a69940494268b3355b5bfac58a7add6a3c4d7fc8a21923d5435`), read-only imports only:
  - `normalizedChartOf` (`backend/src/routes/contextualRoutes.js`), the same chart the V3 gateway casts;
  - `convertB3` (`backend/src/calendar/b3Calendar.js`) for calendar certainty;
  - `createPublishedP2Executor` (`backend/src/knowledge/v3Release/v3Execution.js`) for the unit result;
  - `createV3Interpreter` (`backend/src/knowledge/v3Release/v3Runtime.js`) with a **synthetic, in-memory** authorized record, to read the gateway's availability. That record was never written and is not a review or approval;
  - for uncertain days only, the legacy converter (`solarToLunar`) plus `calculateTuVi` and `normalizeChart`, to show the alternative lunar value.
- **Input convention:** civil solar date, civil hour 0–23 (mapped by `hourBranchIndex`), `gender` 1 = male, 0 = female; calendar `b3-vietnamese-utc7/v1`.
- **Outcomes** are `b3.v3-public-interpretations/1` availabilities. Today the canonical runtime returns `none_released` for every input, because nothing is released.

## Expected gateway ordering (after the M2 prerequisite PR)

1. Selection with no released record → `no_applicable` (no chart is cast).
2. Chart not derivable → `not_evaluable` (the HTTP route already answers 400 for invalid or out-of-range dates).
3. **Natal date `BOUNDARY_UNCERTAIN` → `not_evaluable`.** New gate (M4 task 5). It sits after chart normalization and **before** the occupancy and applicability checks, so the answer does not depend on which lunar value was used.
4. Selected star not in the selected function palace → `no_applicable`.
5. Executor `DOES_NOT_APPLY` / `EXCLUDED` → `no_applicable`; any other non-`APPLIES` result, or any convention → `not_evaluable`.
6. `APPLIES` with no convention → `released`, one item.

## Scenarios

"Today" is the observed availability **with a synthetic in-memory authorization only**; the canonical runtime returns `none_released` for every scenario today. It is identical for the current and the proposed text. In `scenarios.json`, `observedFacts.thienDiMain` and `thienDiMalefics` list the stars in the function palace Thiên Di; `vuKhucPalace` gives where Vũ Khúc actually sits (the two coincide for positives).

| Id | Input (d/m/y h, sex) | Calendar | Observed chart facts (Thiên Di) | Executor | Today | **Expected** |
| --- | --- | --- | --- | --- | --- | --- |
| P1-REF001-SAT | 10/3/1993 12h, M | COMPUTED | Mão: Vũ Khúc + Thất Sát; lunar 1993-2-18 | APPLIES | released | **released** |
| P2-CAST-PHA | 25/3/1960 8h, M | COMPUTED | Tị: Vũ Khúc + Phá Quân; lunar 1960-2-28 | APPLIES | released | **released** |
| P3-FEMALE-SAT | 1/1/1994 6h, F | COMPUTED | Mão: Vũ Khúc + Thất Sát; lunar 1993-11-20 | APPLIES | released | **released** |
| P4-MALEFIC-TAIL-PRESENT | 16/1/1990 4h, M | COMPUTED | Tị: Vũ Khúc + Phá Quân, **Đà La**; lunar 1989-12-20 | APPLIES | released | **released** (tail is not an exclusion) |
| P5-FEMALE-PHA | 7/1/2000 4h, F | COMPUTED | Tị: Vũ Khúc + Phá Quân, Đà La; lunar 1999-12-1 | APPLIES | released | **released** |
| N1-VK-ELSEWHERE | 10/3/1993 2h, M | COMPUTED | Thân: Tham Lang; Vũ Khúc in Quan Lộc | DOES_NOT_APPLY | no_applicable | **no_applicable** |
| N2-VK-THAM-LANG | 4/1/1990 12h, M | COMPUTED | Sửu: Vũ Khúc + Tham Lang | DOES_NOT_APPLY | no_applicable | **no_applicable** |
| N3-VK-SOLO | 1/1/1990 18h, M | COMPUTED | Tuất: Vũ Khúc alone | DOES_NOT_APPLY | no_applicable | **no_applicable** |
| N4-VK-THIEN-PHU | 11/1/1990 14h, M | COMPUTED | Tý: Vũ Khúc + Thiên Phủ | DOES_NOT_APPLY | no_applicable | **no_applicable** |
| N5-VK-THIEN-TUONG | 5/1/1990 22h, M | COMPUTED | Thân: Vũ Khúc + Thiên Tướng | DOES_NOT_APPLY | no_applicable | **no_applicable** |
| N6-OTHER-PALACE-SELECTION | 10/3/1993 12h, M; selection Vũ Khúc / **Mệnh** | COMPUTED | as P1 | APPLIES | no_applicable | **no_applicable** |
| N7-PEER-STAR-SELECTION | 10/3/1993 12h, M; selection **Thất Sát** / Thiên Di | COMPUTED | as P1 | APPLIES | no_applicable | **no_applicable** |
| U1-1967-UNCERTAIN-POSITIVE | 7/7/1967 18h, M | **BOUNDARY_UNCERTAIN** | Mão: Vũ Khúc + Thất Sát; lunar 1967-5-30 | APPLIES | **released** | **not_evaluable** |
| U2-1967-07-20-UNCERTAIN | 20/7/1967 12h, M | **BOUNDARY_UNCERTAIN** | Mùi: Thiên Cơ; Vũ Khúc in Điền Trạch | DOES_NOT_APPLY | no_applicable | **not_evaluable** |
| U3-2031-UNCERTAIN-POSITIVE | 22/4/2031 2h, M | **BOUNDARY_UNCERTAIN** | Dậu: Vũ Khúc + Thất Sát; lunar 2031-3-2 (leap month) | APPLIES | **released** | **not_evaluable** |
| U4-2031-05-01-UNCERTAIN | 1/5/2031 12h, M | **BOUNDARY_UNCERTAIN** | Thìn: Tử Vi + Thiên Tướng; Vũ Khúc in Phúc Đức | DOES_NOT_APPLY | no_applicable | **not_evaluable** |
| U5-UNCERTAIN-VALUE-FLIP | 7/5/2054 12h, M | **BOUNDARY_UNCERTAIN** | B3 value lunar 2054-3-30: Thìn: Thất Sát; Vũ Khúc in Quan Lộc. **Legacy alternative** lunar 2054-4-1: Tị: Vũ Khúc + Phá Quân → APPLIES | DOES_NOT_APPLY | no_applicable | **not_evaluable** |
| U6-OUT-OF-RANGE-1959 | 15/6/1959 12h, M | out of range | — | — | not_evaluable (HTTP 400) | **not_evaluable** (HTTP 400) |
| U7-INVALID-DATE | 31/2/1993 12h, M | invalid date | — | — | not_evaluable (HTTP 400) | **not_evaluable** (HTTP 400) |
| C1-1967-08-06-CERTAIN-CONTROL | 6/8/1967 12h, M | COMPUTED | Thân: Thái Dương + Cự Môn | DOES_NOT_APPLY | no_applicable | **no_applicable** |

The uncertain spans used are `1967-07-07..1967-08-05`, `2031-04-21..2031-05-20` and `2054-05-07..2054-06-05` (`NEW_MOON_NEAR_LOCAL_MIDNIGHT`, `backend/src/calendar/profiles/b3-vietnamese-utc7-v1.overrides.json`). C1 is the first certain day after the 1967 span.

## Findings

- **Gap today (M4 task 5):** five uncertain-date scenarios differ from the expected outcome. U1 and U3 would be **served** on an uncertain date. U5 shows the risk is real: the B3 nominal value and the alternative lunar value disagree on whether the reading applies.
- **The normalized chart carries no certainty.** `normalizedChartOf` returns no calendar block, so the gate must call `convertB3` (or receive its certainty) itself.
- **Geometry.** Both disjunct branches apply (Mão/Dậu with Thất Sát, Tị/Hợi with Phá Quân). Every other Vũ Khúc pairing in Thiên Di (Tham Lang, Thiên Phủ, Thiên Tướng, solo) does not apply.
- **Sex** is not a condition (P3, P5). **Malefics** in Thiên Di do not exclude (P4, P5); the separate tail unit is not released, and this record must not serve it.
- **Selection identity.** The record is served only for the selection Vũ Khúc / Thiên Di (N6, N7), never for the peer star.
