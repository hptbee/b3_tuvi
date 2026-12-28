# Phase 8E — Temporal Hardening, Paired 10,000-Chart Final Evaluation & Campaign Closure (`P8E-01`–`P8E-06`)

- **Integrated Base SHA:** `3880406974c22e1ade5d54f337aa1f93dd2cefed` (includes PRs `#1168` Wave 8A, `#1169` Wave 8C, `#1170` Wave 8D, `#1171` Wave 8B) + Wave 8E temporal hardening (`P8E-01`–`P8E-05`).
- **Frozen Baseline Reference:** [phase8a-baseline.v1.json](../phase8-measurement/phase8a-baseline.v1.json) (`manifestSha256 = 599ba73042678d5d593fa129ffe5023ffce2516d26ebd95f8019ea154e7abdbd`, `outcomeVectorSha256 = 697de9def1ac9f5faef6c0b1902d5afce8a814b8d193f93ba4882ca64fe35ba5`).
- **Final Paired Artifact:** [phase8e-final-eval.v1.json](./phase8e-final-eval.v1.json) (`outcomeVectorSha256 = 2b37c00944f5dd4827f034e9eb99d1e20deb127be3e98d0c552f8f18afb55755`, `deterministicDigest = 83c655eda88ff5e4b9dea7deedd9e8f15711b04c934d4d2987f1c741251517b5`, `manifestMatch = true`).

## 1. Wave 8E Engineering Summary (`P8E-01`–`P8E-05`)

| Task | Scope | Key Changes & Evidence |
| --- | --- | --- |
| `P8E-01` | 5 Cục, age & calendar boundaries | Verified all 5 Cục (`2..6`) × 2 genders, `nominalAge: 0`, Cục 6 ages `125`/`126`, range edges `1959-12-31`/`1960-01-01`/`2199-12-31`/`2200-01-01`, and leap day `15` vs `16` (natal & view) in `backend/test/temporalBoundaryMatrix.test.mjs`. |
| `P8E-02` | Explicit `DV-1` vs `DV-4` & natal invariance | Verified explicit `DV-1` vs `DV-4` parallel Đại Vận tables and strict byte-level invariance of `d4Summary`, `d5Menh`, and natal star placement across viewing dates/profiles. |
| `P8E-03` | Tiểu Hạn, Lưu Niên & view-only hold preservation | Split `natalHoldReasons` vs `viewHoldReasons` in `backend/src/routes/structuralSynthesisRoutes.js` via strict `VIEW_ONLY_HOLD_REASON_CODES` allowlist + server-side `birthConv`/`viewConv` proof; unknown/empty/unattributed hold codes default fail-closed to `natalHoldReasons` (`SEC-01`); hardened `validatePublicStructuralResponse` (`SEC-02`) to enforce `d7Temporal.held === true`, `luuThaiTue === null`, `dv5Parallel === null` whenever `payload.held === true`. Valid natal `d4Summary`/`d5Menh` are strictly preserved on 7 view-only hold cases while all 7 natal hold cases (incl. leap day 10 `2023-03-31`) fail closed. |
| `P8E-04` | Temporal Tứ Hóa & 10 filtered surfaces | Verified exact `10` `TEMPORAL_DISPLAY_FILTERED_OUT_SURFACES`, `decadeStem: null`, and `WITHHELD_NON_NATAL_L10` across all 10 Heavenly Stems with zero leaked temporal Tứ Hóa or dated-event claims. |
| `P8E-05` | Layer 10 / Layer 11 lockstep & FE/BE reason-code parity | Aligned FE/BE hold reason codes (`LEAP_MONTH_DAY_LE_15_HOLD`, `VIEW_LEAP_MONTH_DAY_LE_15_HOLD`, `DUAL_CANDIDATE_LATE_TY_BOUNDARY`, `DUAL_CANDIDATE_CANH_GIO_BOUNDARY`, non-null `BOUNDARY_UNCERTAIN` fallbacks), added `isViewLeapFirstHalf`, `e4bWindow`, and `is1984Divergent` to `hasTemporalUncertainty` in `frontend/src/tuvi/readingLayers.js`, and propagated `committedChart` (`normalizedChart`) across Layers `1, 7, 8, 9, 10, 11` in `frontend/src/components/ElevenLayerReadingHub.jsx`. |

## 2. Final 10,000-Chart Paired Evaluation vs Frozen Wave 8A Baseline (`P8E-06`)

All three splits (**All**, **Dev**, and **Reserved Holdout**) pass the Phase 8 paired success gate (`priority4PositiveNetGain=true`, `priority4Ci95StrictlyPositive=true`, `palacesWithNetLoss=[]`, `palacesWithAnyLoss=[]`, `errorsIncreased=false`):

| Split | Charts | Scope | Baseline Clean | Final Clean | Net Gain (Losses) | Rate Delta | 95% Cluster CI | Gate |
| --- | ---: | --- | ---: | ---: | ---: | ---: | --- | --- |
| **All** | 10,000 | Overall (140,000) | 20,187 (14.42%) | 20,457 (14.61%) | **+270** (0) | **+0.193 pp** | `[+0.169, +0.217]` | **PASS** |
| **All** | 10,000 | Priority-4 (46,527) | 8,234 (17.70%) | 8,475 (18.22%) | **+241** (0) | **+0.518 pp** | `[+0.448, +0.588]` | **PASS** |
| **Dev** | 7,973 | Overall (111,622) | 16,142 (14.46%) | 16,366 (14.66%) | **+224** (0) | **+0.201 pp** | `[+0.173, +0.229]` | **PASS** |
| **Dev** | 7,973 | Priority-4 (37,145) | 6,615 (17.81%) | 6,816 (18.35%) | **+201** (0) | **+0.541 pp** | `[+0.461, +0.621]` | **PASS** |
| **Reserved Holdout** | 2,027 | Overall (28,378) | 4,045 (14.25%) | 4,091 (14.42%) | **+46** (0) | **+0.162 pp** | `[+0.114, +0.210]` | **PASS** |
| **Reserved Holdout** | 2,027 | Priority-4 (9,382) | 1,619 (17.26%) | 1,659 (17.68%) | **+40** (0) | **+0.426 pp** | `[+0.289, +0.564]` | **PASS** |

### Per-Palace Gains Across Full 10,000-Chart Corpus & Reserved Holdout (0 Losses on All 12 Palaces)

| Palace | All 10k Baseline -> Final | All 10k Net Gain | All 10k Delta (95% CI) | Holdout Baseline -> Final | Holdout Net Gain | Holdout Delta (95% CI) |
| --- | --- | ---: | --- | --- | ---: | --- |
| `quan_loc` | 1,867 -> 1,993 | **+126** | `+1.088 pp` `[+0.874, +1.303]` | 394 -> 415 | **+21** | `+0.890 pp` `[+0.478, +1.301]` |
| `phu_the` | 1,696 -> 1,790 | **+94** | `+0.800 pp` `[+0.640, +0.961]` | 327 -> 340 | **+13** | `+0.550 pp` `[+0.253, +0.847]` |
| `tu_tuc` | 538 -> 567 | **+29** | `+0.246 pp` `[+0.157, +0.336]` | 118 -> 124 | **+6** | `+0.249 pp` `[+0.050, +0.448]` |
| `tai_bach` | 1,524 -> 1,545 | **+21** | `+0.181 pp` `[+0.104, +0.258]` | 280 -> 286 | **+6** | `+0.255 pp` `[+0.052, +0.459]` |
| Other 8 palaces | Unchanged (`0` losses) | `0` | `0.000 pp` | Unchanged (`0` losses) | `0` | `0.000 pp` |

- **Charts with >= 1 clean hit:** `8,856 / 10,000` (`88.56%`) -> **`8,924 / 10,000` (`89.24%`, `+68` charts; holdout `89.34%`)**.
- **Controls & Fallbacks:** `10/10` calendar-uncertain fail-closed, `8/8` invalid inputs rejected, `8/8` rare witnesses verified, `39/39` `MDC-LEVELC/2` supporting cells `error = 0` (`explicitClean = 9,174` / `28.10%`, `derivedFallbackClean = 11,543` / `35.36%`).
- **Dual-Major Symmetry & Prose Hygiene:** `22/24` symmetric pairs, **`0/24` unreleased**, `255/261` reachable (`0` non-allowlisted dead), `1,280` released / `8` withheld / `1,288` total, `offenders = 0` strict prose hygiene.

## 3. Integrated Non-Deferred Verification Census

- `node backend/scripts/buildV3Release.mjs --check`: **PASS** (`v3-release.v1.json` LF SHA-256 `4113810695ee1cf49f50af947024eda63ba5fa115aad5fcb0eea35f1924a8024`).
- `node scripts/release/check-star-ledger.mjs --all`: **PASS** (`ai-release-ledger.json` LF SHA-256 `b1da5d951bfce9c44cd2e1a4643d83417dd9c963bdaec3cba396e1a874c58887`, base `38804069`).
- `node scripts/release/check-v3-reachability.mjs --strict`: **PASS** (`255/261` reachable, `22/24` symmetric, `0` unreleased, `0` non-allowlisted dead).
- `node scripts/release/check-v3-prose-hygiene.mjs --strict`: **PASS** (`released=1280`, `offenders=0`, `withheld=8`, `MAJ_EXP=240`, `SUP_EXP=172`, `LEVEL_C=847`, `FORMATION=21`).
- `npm run verify:local:test`: **PASS** (`34/34`).
- `node docs/engineering/release-preparation/wave25-test-completeness/verify.mjs --check`: **PASS** (`ok: true`, `567` registered backend suites: `439` unit, `128` integration, `13` serial).
- Integrated Phase 8 backend suites (`phase8MeasurementHarness`, `phase8bStarPalaceDepth`, `phase8cFormationsMatrix`, `phase8dPublicApiParity`, `temporalBoundaryMatrix`, `publicApiContract`): **ALL PASS** (`0` failures).
- Full frontend Vitest (`npx vitest run --maxWorkers=2`): **PASS** (`112/112` files, `2,066/2,066` tests).
- `npm --prefix frontend run lint`: **PASS** (`0` errors); `npm --prefix frontend run build`: **PASS** (`1.18s`).
- Independent reviews: `b3-reviewer` (`49c9c53f`, `NO_BLOCKING_FINDINGS`) & `b3-security-reviewer` (`fe0a9587`, `SEC-01`, `SEC-02`, `SEC-04` resolved, `0` remaining blocking findings).
- Deferred/Non-Delegable Holds Preserved: `Docker`, `M0`, `M1`, `P6C-T001C`, `P7B-T005`, `GATE-PLATE-NAJ-03`, `GATE-HIST-AUTH-04`, `OD-RIGHTS-WIKISOURCE-02`, `OD-SRC-TB-01`, `sourceAuthentication: UNRESOLVED`, `rights: UNRESOLVED`, `expertVerified: false`, `P3:formation:tai_loc_giap_ma:1` (`WITHHELD`).
