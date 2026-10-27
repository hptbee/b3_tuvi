# Calendar dates versus natal calculation conventions

The independently published-astronomy UTC+7 oracle verifies **calendar conversion**. The policy/source choice that maps a leap lunar month or late-Tý clock to natal inputs is a different question. This packet preserves the existing A9 decisions and does not claim a universal T1 leap rule.

## Leap day14/15/16

| Actual date | True lunar date | B3 declared effective month (`>=15`) | Pinned software effective month (`>15`, no late Tý) |
|---|---|---|---|
| 2023-04-04 | leap2/day14 | 2 | 2 |
| 2023-04-05 | leap2/day15 | 3 | 2 |
| 2023-04-06 | leap2/day16 | 3 | 3 |

At Mão hour3, day15 gives B3 Mệnh Sửu1/body Mùi7 versus software Mệnh Tý0/body Ngọ6. Both happen to have Cục4. A matching Cục alone therefore cannot certify compatible natal anchors for P7. Each projection reproduces its named existing convention; none resolves day15's historical/source authority.

A9-04 already keeps the mid-month family provisionally and leaves exact day15 disputed. The T1 working text search supplies no leap-month placement statement; its “nhuận” hits concern unrelated appearance vocabulary. This is a bounded text-layer finding, not proof about every historical edition. Pinned software `fixLunarMonthIndex` explicitly uses `lunarDay>15` and `timeIndex!==12`. Its older source commit and the separately executed2.6.3 package are identified independently. Neither is an ancient rule.

The source-only calculator rejects an unspecified leap-month convention. A documented synthetic leap12→month1 wrap tests arithmetic only; no reachable leap12 birth is invented. Full leap natal goldens remain withheld.

## 22:00 /23:00 /00:00 across Tết

2023-01-21 at22:00 is Hợi11. At23:00 the B3 declared convention uses Tý0 and keeps the same civil date/lunar2022-12-30. At2023-01-22 00:00 it is still Tý0, but lunar2023-1-1, with a different natal year, month/day and Mệnh/Cục anchors. Preserving a branch-hour alone loses essential context.

A9-07's named alternatives and unresolved historical branch/day combination remain intact. These tests establish conformance to the existing B3 `keepSolarDate` behavior, not its universal authority. No production setting is changed. Passing a different declarative `tyHour`/`leapMonth` label is not assumed to change the hard-coded engine; the old registry explicitly documents those unwired keys. External late-Tý astrolabe comparison is withheld rather than silently passing index0 as if every API used the same13-slot convention.

## UTC+7 versus Chinese calendar

For2007-02-17/18, the DE441 UTC+7 dates are1/1 and2/1, while the external Chinese calendar reports its own dates. This reproduces the already sourced one-day Tết offset. B3 conversion matches the UTC+7 oracle; the external star comparison is withheld for incompatible lunar inputs. A different calendar convention is not a B3 calculation defect.

These are named UTC+7 values, not a verification of other timezone adapters or every historical Vietnamese civil calendar. Earlier historical-meridian limits remain.

## Uncertain future date

2175-01-22 remains UNDECIDED under the reference uncertainty model. The current engine flags BOUNDARY_UNCERTAIN and emits a candidate date. The audit retains all reference candidates and refuses a star expectation; it does not choose the first candidate or manufacture a passing golden. P7 must carry/refuse uncertainty according to its certified profile, not erase it during natal-context preparation.

## Non-divisible days

Two exact Water Cục2/day1,3 cells now match independently read source geometry on real regular-month births. This is narrower than a general Ziwei remainder algorithm, all Cục tables, every day or a complete main-star calendar-boundary certificate. Those wider gates remain open.
