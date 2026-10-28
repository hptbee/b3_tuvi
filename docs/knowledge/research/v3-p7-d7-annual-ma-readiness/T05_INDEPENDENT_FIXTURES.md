# T05 independent source fixtures

These are proposed research acceptance controls, with execution method **NONE** and publication **WITHHELD**. [fixtures.authored.json](fixtures.authored.json) contains literal expectations authored before any fresh B3 engine comparison. The source author freshly read Tân Biên pp268–269 and supplied the four annual table rows; the fixture author expanded those rows independently. Previously published #223/#226 control values were read and are explicitly reused. This is source-derived independence from a fresh engine run, not a blind experiment or independent historical authentication.

## Exact source-only matrix

The source is `U-T05-ANNUAL-MA`, the proposed source profile is `tan-bien-annual-ma-working-edition-v1`, and the proposed calculation profile is `P7-C-T1-ANNUAL`. Their provenance and source uncertainties are in [T05_ANNUAL_MA_SOURCE_RULE.md](T05_ANNUAL_MA_SOURCE_RULE.md). Physical branch indexes are Tý=0 through Hợi=11.

| Viewing lunar-year branch | Index | Annual Mã branch | Index |
| --- | ---: | --- | ---: |
| Tý | 0 | Dần | 2 |
| Sửu | 1 | Hợi | 11 |
| Dần | 2 | Thân | 8 |
| Mão | 3 | Tỵ | 5 |
| Thìn | 4 | Dần | 2 |
| Tỵ | 5 | Hợi | 11 |
| Ngọ | 6 | Thân | 8 |
| Mùi | 7 | Tỵ | 5 |
| Thân | 8 | Dần | 2 |
| Dậu | 9 | Hợi | 11 |
| Tuất | 10 | Thân | 8 |
| Hợi | 11 | Tỵ | 5 |

Three discriminators independently compare different literal rows: Tý/Sửu → Dần/Hợi; Sửu/Dần → Hợi/Thân; Dần/Mão → Thân/Tỵ. All twelve cells also check each member of each triad. The expected vector is a transcription/expansion of the source table, not an engine-generated vector. The table uses the **viewing lunar year**, never the birth-year branch. A wrong viewing-year branch can remain in the same triad and yield the same physical output; it must still fail identity validation.

## Real natal and dated contexts

| Control | Viewing date, UTC+7 civil day | Lunar year / branch | Annual Mã | Natal function |
| --- | --- | --- | --- | --- |
| REF001 2024 | 2024-07-01 | 2024 / Thìn | Dần / 2 | Nô Bộc |
| REF001 2025 | 2025-07-01 | 2025 / Tỵ | Hợi / 11 | Phúc Đức |
| F02-F03-PT 2024 | 2024-07-01 | 2024 / Thìn | Dần / 2 | Mệnh |
| F02-F03-PT 2025 | 2025-07-01 | 2025 / Tỵ | Hợi / 11 | Tử Tức |
| REF001 before Tết | 2024-02-09 | 2023 / Mão | Tỵ / 5 | Tài Bạch |
| REF001 at Tết | 2024-02-10 | 2024 / Thìn | Dần / 2 | Nô Bộc |
| REF001 leap viewing month | 2023-03-22 | 2023 / Mão | Tỵ / 5 | Tài Bạch |

REF001 is male, solar birth 1993-03-10, hour index 6; F02-F03-PT is male, same date, hour index 1. Their physical natal Mệnh indexes are 9 and 2. Only the source-derived facts covered by #217 are reused: these are not full natal golden charts and do not certify the remaining natal stars. Natal function facts come directly from `/0/facts/palaces` and `/1/facts/palaces` in the pinned #217 fixture file. In particular REF001 branch2=Nô Bộc and branch11=Phúc Đức; PT branch2=Mệnh and branch11=Tử Tức. The per-chart natal revision is the SHA256 of that committed input file plus its JSON pointer. `MODERN_CAPTURE` names the captured natal convention, not an annual calculation profile. Reusing certified natal function facts does not resolve D-1/D-3 or all classical/modern differences.

The calendar-only [calendar-controls.json](calendar-controls.json) replays the independent `backend/test/fixtures/b3Utc7References.mjs#expectedOn` oracle. That module imports published DE441 astronomy and published UT conversion data, and imports no application runtime, legacy converter, or Meeus oracle. Input pins include its dependencies. Tết 2024 is decided as 2024-02-10 under the existing UTC+7 convention; 2024-02-09 is lunar2023 month12 day30. Tết/UTC+7 is the adapter convention, not a newly discovered Tân Biên prescription. The 2029 T01 calendar value uses predicted Delta T and is labelled accordingly. Leap month viewing date 2023-03-22 does not alter the year's branch; no new leap-born natal chart is asserted. No 23h rollover convention is derived from this table.

## Identity and malformed input controls

Every real context binds natal revision and convention, context ID, annual period ID, viewing date/year/branch, source profile, proposed calculation profile, physical output and natal function. The annual instance has `origin=ANNUAL`, `starId=thien_ma`, and an instance ID scoped to that context. Reusing natal Thiên Mã is forbidden even if both instances share a branch; #217 explicitly leaves natal Thiên Mã unverified and these controls assert no natal Mã location.

Synthetic mutations separately change viewing-year branch, natal revision, source/calculation profile, origin or instance identity, branch index, function mapping, context, period, date, year, or calendar certainty. A one-based-index mutation must fail, not silently normalize. Uncertain candidate years are a **synthetic metadata control**, not a fabricated real uncertain date; the current independent calendar oracle was not overridden. Missing/uncertain operands cannot become a negative predicate or reuse the last known annual instance. An identity rejection cannot be overridden by a same-branch result.

For T01 the four reused source controls are REF0012029=true, REF0012024=false, PT2022=true and PT2023=false. They compare viewing-year pointer with physical natal Mệnh. Every control retains MIXED / EMPHASIS_ONLY, null outcome and NONE execution; a true comparison never determines good or bad fortune. [T01_DOMAIN_ACCEPTANCE.md](T01_DOMAIN_ACCEPTANCE.md) owns complete T01 status/Rule E semantics.

## Evidence classes and limits

- `SOURCE_RULE_CALCULATION`: the twelve table cells, discriminators, natal facts and dated joins; old fixture reuse is pinned explicitly.
- `REUSED_ENGINE_CAST`: reserved for engine observations. Its record list is empty at authorship; an observation is never the expected-value oracle.
- `SYNTHETIC_MUTATION`: malformed metadata and identity substitutions. They are not reachable full charts or source witnesses.

Annual calculation precision does not independently establish annual interpretation semantics, source authenticity, rights clearance, historical practice, or predictive validity. D-7 and separate source-profile adoption, canonical contract/evaluator work, editorial verification and publication gates remain independent requirements.
