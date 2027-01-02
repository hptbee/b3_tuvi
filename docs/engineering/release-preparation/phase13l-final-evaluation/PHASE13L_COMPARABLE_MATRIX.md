# Phase 13L — Comparable Phase 10 / 11 / 12 / 13 Longitudinal Coverage & Quality Matrix

- **Matrix Digest:** `e361360358f369f46054d084e56ddf711308b5a13933f0b752cfe370763f1c2b`
- **Zero-Regression Digest:** `32c973790fda575765dcd414250aa46aca270470aecf466dad3b7e13bdc725f8` (`allCorporaZeroCleanLosses: false`, `allCorporaZeroErrors: true`)

| Metric | Phase 10H (`0b0e8a86`) | Phase 11 (`402c9274`) | Phase 12 (`78bac5be`) | **Phase 13 Final (`bec1d86d`)** | Phase 12 -> 13 Delta |
| :--- | ---: | ---: | ---: | ---: | ---: |
| Registered / `RELEASED` / `WITHHELD` | `1474 / 1464 / 10` | `1560 / 1539 / 21` | `1616 / 1593 / 23` | **`1847 / 1655 / 192`** | `+62` released |
| Released `P3:formation:*` Units | `28` | `28` | `29` | **`37`** *(100% Scope-009; 100% bound in synthesis)* | `+8` |
| `LEVEL_C` High-Dice Pairs (`>= 0.80`) | `3792` | `3462` | `3132` | **`1482`** *(`<= 1,500` PASS)* | `-1650` |
| **Dev-10k** Clean / Explicit / `not_evaluable` | `26566 / 18098 / 39037` | — | `28766 / 20298 / 43368` | **`34904 / 26273 / 39670`** | `+6138` clean / `+5975` exp / `-3698` unk |
| **Tết 2027 `624`** Clean (`8,736` slots) | `1,664` | — | `1810` | **`2248`** | `+438` |
| **Legacy Tết `168`** Clean (`2,352` slots) | — | `449` *(total released incl. `undetermined=true`)* | `415` *(strict clean)* | **`546`** *(strict clean)* | `+131` |
| **Grid `1,728` (`alt_ym`)** Clean (`24,192` slots) | — | `4,658` | `4848` | **`5889`** | `+1041` |
| **Bench `50k`** Clean (`700,000` slots) | — | — | `143477` | **`173523`** | `+30046` |
| **Sealed Holdout `2.4k`** Clean / Explicit | `6484 / 4381` | — | `7003 / 4900` | **`8445 / 6304`** | `+1442` clean / `+1404` exp |
| **Sealed Holdout `3k`** Clean / Explicit | — | — | `8447 / 5953` | **`10281 / 7718`** | `+1834` clean / `+1765` exp |

## Sealed Holdout Statistical Joint Gate (`95%` Cluster-Robust CIs by Normalized Natal Group)

- **Fresh Sealed `holdout3k` (`3,000` charts / `42,000` slots, `5`-way zero overlap):**
  - `jointImprovementClaimAllowed`: **`true`**
  - Explicit Major Rate Delta: **`+4.2024 pp`** (95% CI: `[4.005, 4.3998] pp`)
  - Priority-4 Clean Rate Delta: **`+4.4476 pp`** (95% CI: `[4.0795, 4.8158] pp`)
  - Tier-1 Meaningful Palaces/Chart Delta: **`+0.356`** (95% CI: `[0.3349, 0.3771]`)
  - `not_evaluable` Rate Delta: **`-2.631 pp`** (95% CI: `[-2.8692, -2.3927] pp`)
  - Contract-Governed Fail-Closed Transitions: **`39`** · Unexplained Clean Losses: **`0`** · Errors: **`0`** · `Thân` Host Tier-1 Delta: **`+104`**
- **Longitudinal Sealed `holdout2.4k` (`2,400` charts / `33,600` slots — single final replay, NOT re-run):**
  - `jointImprovementClaimAllowed`: **`false`** *(7/8 subgates PASS; 1 slot in `menh` outside 4-pattern heuristic; 0 regressed empty charts)*
  - Explicit Major Rate Delta: **`+4.1786 pp`** (95% CI: `[3.9658, 4.3914] pp`)
  - Tier-1 Meaningful Palaces/Chart Delta: **`+0.3433`** (95% CI: `[0.3202, 0.3664]`)
  - Contract-Governed Fail-Closed Transitions: **`44`** · Unexplained Clean Losses: **`1`** · Errors: **`0`** · `Thân` Host Tier-1 Delta: **`+96`**

## Notes

- Phase 11 `Legacy Tết 168` (`449`) counted total `released` slots (including `undetermined=true`), whereas Phase 12 (`415`) and Phase 13 (`546`) count strictly `clean` (`undetermined=false`) slots.
- Empty-major chart transitions: `dev10k` unlocked `184` / regressed `1`; `bench50k` unlocked `966` / regressed `9`; `holdout3k` unlocked `65` / regressed `0`; `holdout2.4k` unlocked `49` / regressed `0`.
