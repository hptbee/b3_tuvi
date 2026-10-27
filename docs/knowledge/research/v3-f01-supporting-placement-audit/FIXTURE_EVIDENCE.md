# Real natal fixture evidence

20 non-personal actual Gregorian inputs:13 reused,7 new. All use explicit UTC+07:00, `b3-vietnamese-utc7/v1`, lunar-new-year convention, regular lunar month and interior representative hour (00:00 for the Tý indexing case). Calendar certainty is DECIDED with PUBLISHED_ASTRONOMY evidence. Source-derived expected rows, engine observations, exact profiles/locators, traces and comparison classes are recorded per input in [supporting-audit.json](supporting-audit.json).

Reused: ten #218 inputs (including both sexes and the two Tết dates), H-PAIR-BASE/H-BODY-MOON-BASE from #227, and J-BODY02-BASE from #231. These are not counted as newly constructed fixtures or newly audited old25/7 placements. New inputs discriminate missing stem/branch/hour/direction cases:

| Input | Gregorian / civil hour | Sex | Decided lunar date | Stem/branch indices | Mệnh / Thân / Cục |
|---|---|---|---|---|---|
| K-YI | 1995-03-10 /04:00 | male | 1995/2/10 | 1/11 | 1/5/6 |
| K-BING | 1996-04-10 /06:00 | female | 1996/2/23 | 2/0 | 0/6/5 |
| K-DING | 1997-05-10 /08:00 | male | 1997/4/4 | 3/1 | 1/9/3 |
| K-WU | 1998-06-10 /10:00 | male | 1998/5/16 | 4/2 | 1/11/4 |
| K-JI | 1999-07-10 /14:00 | male | 1999/5/27 | 5/3 | 11/1/6 |
| K-CHEN | 2000-08-10 /18:00 | male | 2000/7/11 | 6/4 | 11/5/5 |
| K-SI | 2001-09-10 /00:00 | female | 2001/7/23 | 7/5 | 8/8/6 |

The calendar oracle uses published JPL DE441 new moons/terms and the UTC+7 calendar rule, with no backend/src converter imports. B3 uses the same convention and some of the same astronomical evidence; this is not wholly unrelated observational ancestry. `certainty: DECIDED` is an oracle category, not model confidence or a probability.

Source Mệnh/body/Cục arithmetic uses regular-month formulas and the literal Cục table, regardless of whether the day is divisible by Cục. This expands those **anchor** checks without inventing major-star placements on non-divisible days. The new audit checks no major-star/core completeness. 1993-01-02 remains lunar1992; 1994-02-09/10 discriminate lunar versus Gregorian year. Dates at23h and leap months remain NOT_VERIFIED: K-SI00:00 cannot prove a23h day rollover rule.

## Positive and negative evidence

- 740 unique source-supported star coordinates (37×20) and240 modern stage coordinates (12×20) are checked; source-profile duplicate rows are reported separately.
- Three literal hand controls independently verify111 star and36 stage coordinates, rather than deriving both expected and verification from the same code.
- K-SI discriminates the two Quan IDs physically; H-PAIR-BASE and K-BING discriminate Mệnh/body anchors. KV-FLANK's already proven Nô Bộc at Dậu9 contains independently derived Tiểu Hao9; Ref001's Nô Bộc Dần2 does not. These are leaf-presence witnesses, not full applicable interpretations.
- Eight corrupted-observation controls cover direction, start, index, identity swap, hour/year, stage rotation and missing star. Wrong-profile/missing-input/source-ambiguity controls remain separately labelled synthetic; none is counted as a natal fixture.

## External implementation and independence limits

Live replay used `iztro@2.6.3`:740 matching comparison coordinates (25 supporting stars/ring members plus12 stages, across20 inputs). Thái Tuế's T1 natal ring is not iztro's `suiqian12`; that comparison is explicitly absent. The package's `location.js`, `adjectiveStar.js` and `decorativeStar.js` formulas were inspected for origin/direction/indexing and source ancestry. The captured configuration, full iztro JS/JSON fingerprint, installed dependency fingerprints and npm integrity lock are retained. Versions: lunar-lite0.2.8, lunar-typescript1.8.6, i18next23.16.8, dayjs1.11.23, Babel runtime7.29.10.

iztro uses separate placement code but shares modern/traditional formula ancestry. Its lunar-typescript and earlier lunar-javascript evidence are the same6tail family, not independent historical or observational corroboration. External agreement verifies an implementation comparison, not a school choice, historical truth or life-event prediction. Raw B3 snapshots are ENGINE_CAST, never acceptance expectations.
