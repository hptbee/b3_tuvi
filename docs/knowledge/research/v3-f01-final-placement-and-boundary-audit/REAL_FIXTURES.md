# Real inputs and independence

30 constructed, non-personal Gregorian inputs:20 reused from #234 and10 new boundary/table discriminators. Every record has explicit UTC+07:00, `b3-vietnamese-utc7/v1`, lunar-new-year convention, civil clock hour, branch-hour index and sex. [Machine fixtures](fixtures.authored.json) retain the raw inputs; [audit](final-audit.json) retains expected/observed source/profile rows and full traces.

The20 regular inputs retain the earlier year-branch/stem/hour/Cục/direction coverage. They are not counted as new fixtures or reverified old69 placements. Main source-placement comparison uses these20; the10 new inputs are kept in a separate convention-boundary cohort.

| New fixture | Gregorian / civil hour | Independently decided UTC+7 lunar month/day/year | Purpose |
|---|---|---|---|
| N-LEAP14 | 2023-04-04 /06:00 | leap2/14/2023 | Before split boundary |
| N-LEAP15 | 2023-04-05 /06:00 | leap2/15/2023 | Exact B3/software disagreement |
| N-LEAP16 | 2023-04-06 /06:00 | leap2/16/2023 | After split boundary |
| N-TET-EVE22 | 2023-01-21 /22:00 | 12/30/2022 | Hợi before late Tý |
| N-TET-EVE23 | 2023-01-21 /23:00 | 12/30/2022 under civil-date convention | Tý with unchanged civil date; full natal golden withheld |
| N-TET-DAY00 | 2023-01-22 /00:00 | 1/1/2023 | Midnight/Tết transition; Water Cục day1 cell |
| N-WATER-DAY3 | 2023-01-24 /00:00 | 1/3/2023 | Water Cục day3 non-divisible cell |
| N-UTC7-EVE | 2007-02-16 /12:00 | 12/29/2006 | Before UTC+7 Tết |
| N-UTC7-TET | 2007-02-17 /12:00 | 1/1/2007 | UTC+7 differs from Chinese-calendar date |
| N-UTC7-NEXT | 2007-02-18 /12:00 | 1/2/2007 | Neighboring convention difference |

Dates are DECIDED/PUBLISHED_ASTRONOMY in the pinned Calendar V4 oracle. That helper imports no production converter. Its DE441 observations/calendar convention have disclosed shared ancestry with B3; do not describe this as wholly unrelated observational evidence. Confidence is an oracle certainty category, not a model probability.

SOURCE_RULE_DERIVED applies to the regular source-rule expectations and two visually reviewed table cells. HAND_DERIVED identifies the54 blind scalar controls and candidate alternatives. CONVENTION_DERIVED describes new leap/23h projections under named policies. ENGINE_CAST and CROSS_IMPLEMENTATION remain observed comparisons. Synthetic mutations are never extra natal births.

External replay uses iztro2.6.3 and the exact dependency/configuration fingerprints already pinned in #234. Its Chinese calendar is one6tail lineage, not a second independent UTC+7 authority. Its monthly 解神 and year-derived 年解 remain distinct. It does not supply all28 B3 stars: missing fields remain NOT_VERIFIED. At23:00 no astrolabe comparison is made by guessing how its13-index time API maps to B3; that comparison is explicitly not comparable.

If a calendar date differs, external star comparison is INPUT_NOT_EVALUABLE for that projection. If required input identities differ, apparently matching coordinates cannot certify coverage. No universal full natal golden is established by the10 boundary inputs. The uncertain2175 control is separate and is not counted among the30 decided natal inputs.
