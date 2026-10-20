# Actual implementation report (Lead)

## Implemented: safe, internal-only, behaviour-neutral

| File | Change | Why it is safe |
| --- | --- | --- |
| `backend/src/knowledge/editorial/vnEditorialRecommendation.js` (new) | Frozen, versioned AI recommendation data: Tứ Hóa profiles with an absolute recommended table, calendar conventions mirroring A9's decision states, the brightness display scale, and the R10 method. Plus two read-only helpers, `tuHoaTableForProfile` and `diagnoseEditorialCompatibility`. | Status `AI_PROPOSAL_NOT_APPLIED`, `appliedToCalculation: false`, `grantsRelease: false`. No production file imports it, and a test enforces that. It reads nothing at import time and writes nothing. |
| `backend/test/vnEditorialRecommendation.test.mjs` (new) | Tests: no production importer; recommended table equals runtime (40/40), with drift detected; alternatives separate; calendar states equal A9's; display scale equals runtime codes; wired vs descriptive profile keys over all 60 stem/branch pairs and leap months; unresolved operands stay UNSUPPORTED, including inside OR; Tứ Hóa catalog ids; a characterization pin of the combo_15 grade (36 met plus 8 formation-without-grade controls) | Test only |
| `backend/scripts/runTests.mjs` | One line registering the new unit test | No other change to the runner |
| `docs/engineering/TEST_FIXTURES.md` | Classifies the new test as a property/invariant test and labels the characterization pin as not a source reading | Required by `fixtureClasses.test.mjs` |
| `docs/tuvi/TU_VI_SCHOOL_VARIANTS.md` | Notes which `DEFAULT_SCHOOL` keys actually change a chart, and that T1 differs on Khôi Việt for Canh and on Lưu Hà | Non-frozen documentation correction |

## Deliberately withheld

These need a separate PR; see [INTERNAL_IMPLEMENTATION_PLAN.md](INTERNAL_IMPLEMENTATION_PLAN.md):
- any change to `tuHoaMap.json`, `starStatus.json`, formulas, placement, the time engine, the Sprint 3B contract or the public API;
- the Tuần/Triệt marker fix;
- the combo_15 grade re-specification;
- the source-scoped Tứ Hóa operand;
- the NC-01 operands;
- the 天空 binding;
- the front-end terminology changes;
- the R10 schema field;
- the re-pin addendum;
- the rights notices and crop replacement.

No release gate, `RECORD_GRANTS`, `publicRelease` or Source Review score was touched. Nothing under `backend/src/http/`, `backend/src/app.js`, the rate limiter or the API privacy and rate-limit tests was touched (Codex isolation).

## Tests and measured regression impact

- **Backend suite** (`cd backend && npm run test:ci`): passes, re-run after merging `origin/main` `c32cac1`.
  - Coverage floor holds at lines 95.29% and branches 90.99%.
  - The new module has 100% line coverage and 95.65% branch coverage. The final result is in [VALIDATION.md](VALIDATION.md).
- **Chart output:** no change.
  - The recommended Tứ Hóa table equals the runtime table cell for cell.
  - The descriptive profile keys change 0 charts across all 60 stem/branch pairs, ordinary and leap months (pinned).
  - A8 and V3 measured 0 chart and 0 formula changes for every recommended decision.
- **Formation matching:** unchanged. The combo_15 grade is pinned exactly; A8 and V3 reproduced 3,600 formation charts and 36 graded met.
- **Sprint 3B conditional evaluation:** unchanged. The `conditionalFoundation` tests pass, and unresolved operands stay UNSUPPORTED (tested).
- **Time context:** unchanged. The `timeContext` tests pass, and no time-engine file was touched.

**Compatibility is preserved. No public response changes.**
