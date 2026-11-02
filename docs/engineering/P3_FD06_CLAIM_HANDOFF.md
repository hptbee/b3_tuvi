# Selected P3 claim: Cơ Nguyệt Đồng Lương (FD-06)

Baseline: `3807ca249478e3be13c5e1d35369b12120b55e1d` (merged #355).
**Public P3/P4 interpretation count remains 0.** This change verifies one blocked claim through existing execution and public boundaries; it releases no interpretation and creates no adapter, schema or production route.

## Exact claim and source

Tân Biên, edition `tan-bien-retypeset-277-cover-1956`, *Phú giải* §76:

> Cơ, Nguyệt Đồng Lương tác lại nhân
> Cung Mệnh có Cơ, Nguyệt, Đồng Lương hội hợp, thường là công chức.

- [Existing passage](../knowledge/passages/co-nguyet-dong-luong/span.txt), LF-normalized/trimmed SHA-256 `2bec18168b5c9ed8f3f2ce3603711ce298986b39f79266e0123cdb5c1cda2dee`.
- Existing M5 definition `FD-06` / `combo_03`, canonical definition digest `c9714811b304290bb480d3ca90409b366ad02749f9b28c793b0411d4a9805672`.
- [Structural source review](../knowledge/decisions/co-nguyet-dong-luong.json) is `AI_ACCEPTED`; M5 source evidence is `COMPLETE`. Neither authenticates the source, clears rights or approves interpretation.
- [Separate interpretation binding](../knowledge/interpretation-decisions/co-nguyet-dong-luong.json) is **UNRESOLVED**, `approvedForInterpretation:false`, `publicRelease:false`. Its LF-text SHA-256 is `32c277999f7afe620f5508495df79ed31cf8a16763c07b1531594ab99619144a`.
- The two existing interpretation reviews disagree: one refuses binding this Tân Biên sentence to modern-108s; the other accepts it with limits. The source does not itself enumerate the modern zones. Agreement between two enumerated zones on one chart cannot resolve that source-binding dispute.

FD-06 is selected over FD-01 (open vô-Sát set/disagreement), FD-03 (undefined bright set), FD-04/05 (undefined qualifiers/brightness) and FD-02 (a structural definition rather than the requested interpretive outcome).

## ONE decision for Claude

**Issue a source-cited successor ruling on whether this exact sentence may bind to the exact FD-06 definition, and to which source-supported Mệnh “hội hợp” scope.** Address the existing `tam_hop` versus `tam_phuong_tu_chinh` alternatives and prior review disagreement explicitly. If neither scope is supported, refuse binding and leave the claim withheld. Do not approve it by formation name, a modern-108s label, chart-level agreement or an AI recommendation alone.

The ruling must identify the passage/definition bytes above, the selected scope and its evidence, and the disposition of the prior unresolved binding. If changing the definition, provide its new reviewed digest and rerun these counterexamples. Preserve “thường” and the source's civil-service outcome in any later editorial work; no broader career, wealth or lifetime conclusion follows from it.

For direct formation interpretation the applicable authority is **D-2 / D2-R3**, with a separately reviewed interpretation unit bound to `definitionDigest`. D-4 synthesis and D-5 borrowing are **not** prerequisites for this selected direct claim. Current D245 authority has no adopted activation mechanism: a proposed ruling, metadata flag, structural `AI_ACCEPTED`, or generic D-2 adoption cannot itself publish prose. After a legitimate scoped decision, engineering can wire the selected unit into existing execution/release checks; Claude must still supply genuine digest-bound editorial/release evidence. No decision, reviewer or approval is fabricated here.

## Reproducible real-chart evidence

[Versioned fixture](../../backend/test/fixtures/p3-fd06-claim.json) uses default school/calendar, empty name, and four valid engine casts. Coordinates are **engine-derived regression observations**, not expert-verified natal truths. The test independently applies literal four-star branch arithmetic rather than taking its expected condition from M5.

- Positive geometry: **1984-01-15 h6, gender 1**; Mệnh branch 11; Cơ/Nguyệt/Đồng/Lương at **7/11/3/3**. Both recorded zones contain all four. M5 `APPLIES`; source-binding/D2 interpretation stays unavailable.
- Negative geometry: **1984-01-15 h0, gender 1**; Mệnh 2; stars **2/4/10/8**. Both zones miss. M5 `DOES_NOT_APPLY`; no sentence is public.
- Real calendar UNKNOWN with positive geometry: **1967-07-07 h7, gender 1**; Mệnh 3; stars **11/7/7/11**; `BOUNDARY_UNCERTAIN`. Private M5 still reports structural `APPLIES` and records uncertainty; public chart readings are `not_evaluable`, with no released entries. This is not an invented zone-disagreement chart or a temporal prediction.
- Released-P2 control: **1993-03-10 h12, gender 1**; FD-06 misses, while the genuine released Vũ Khúc / Thiên Di reading remains served/rendered. Withholding a formation must not suppress unrelated authorized P2 prose.

No real zone-disagreement UNKNOWN is claimed: the existing 1,152-chart FD-06 cohort has 154 structural positives, 998 negatives and zero zone-UNKNOWN. Its synthetic D23 alternative test is not a real natal witness.

## Verified integration and next deliverable

- Actual `/api/charts/generate` → canonical chart identity → existing M5 → closed D2 checks; independent raw geometry and exact source/definition/decision pins.
- The selected positive remains non-textual through existing M6 Successor and Unified Evidence V2. Structural source binding never supplies entailment or publication authority.
- Actual `/api/released-interpretations/v3/chart` → existing strict client → existing React panel: formations/synthesis remain withheld for all four casts; no selected sentence, private ID, source path or digest appears. Forged public formation text is rejected. No new diagnostic route is exposed.

Run `node --test backend/test/p3Fd06Claim.integration.test.mjs` and `npm run test --prefix frontend -- src/components/P3FormationClaim.http.integration.test.jsx --maxWorkers=1 --minWorkers=1`. The backend test is registered in the canonical integration runner. Results are reported in the delivery PR; passing these checks is not publication approval.

**Next smallest user-visible deliverable:** this exact attributed formation sentence on an eligible, calendar-certain real chart, after the binding ruling and genuine definition-bound editorial/release evidence. Until then the public sentence remains WITHHELD. P4/T01 remains unadopted; E-6/E-3b/E-4b cannot be settled by relabelling this natal formation as a forecast. No temporal framework is expanded in this claim-focused change.
