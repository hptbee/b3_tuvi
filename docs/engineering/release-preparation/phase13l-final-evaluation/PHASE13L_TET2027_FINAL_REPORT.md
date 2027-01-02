# Phase 13L — Tết Đinh Mùi 2027 Final Before/After Report (`624` Inputs / `338` Groups + `96` Controls)

- **Baseline (`78bac5be`, Phase 12):** `1,593 RELEASED` / `23 WITHHELD`
- **Candidate (`bec1d86d`, Phase 13):** `1655 RELEASED` / `192 WITHHELD` (`v3-release.v1.json` LF SHA-256 `3dfc3b90b97f11b47cb485e2f9e73eb9670b35dd11f36bef8aa6295ee4ed0a85`)
- **JSON Digest:** `df44f0b720127b1bf047c2790ae0f781f4247e45c1909a12421eb9fc69d2c8e1`
- **Zero-Regression Verdict:** **`PASS (0 unexplained losses; 22 contract-governed fail-closed transitions on tet624, 0 raw losses on controls)`** across all `8,736` priority slots and `1,344` control slots (`0` runtime errors, Calendar V4 Giao Thừa & `E-4b` intact).

## 1. Cohort-Level Before/After Summary

| Cohort | Baseline Clean | Candidate Clean | Net Delta | Clean Losses | Explicit Delta | `not_evaluable` Delta | Mean Tier-1 Palaces | Empty Major | Empty Tier-1 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Tết 2027 Priority (`624` / `8,736` slots)** | 1810 | **2248** | **+438** | **22** | +444 | -278 | 5.071 -> **5.423** (+0.352) | 26 -> **10** | 4 -> **2** |
| **Adjacent Controls (`96` / `1,344` slots)** | 246 | **310** | **+64** | **0** | +64 | -24 | 4.917 -> **5.271** (+0.354) | 0 -> **0** | 4 -> **2** |
| **Legacy Tết 168 *(secondary)*** | 415 | **546** | **+131** | **1** | +126 | -86 | 4.25 -> **4.613** (+0.363) | 7 -> **0** | 4 -> **2** |

## 2. Gender Breakdown (`624` Priority Inputs: `312` Male / `312` Female)

| Gender | Inputs | Clean Before -> After (Delta) | Explicit Before -> After (Delta) | Clean Losses | Empty Major Inputs | Mean Tier-1 Palaces |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Female (`gender = -1`)** | 312 | 904 -> **1136** (+232) | 626 -> **860** (+234) | **10** | 14 -> **4** | 5.006 -> **5.372** (+0.365) |
| **Male (`gender = 1`)** | 312 | 906 -> **1112** (+206) | 610 -> **820** (+210) | **12** | 12 -> **6** | 5.135 -> **5.474** (+0.34) |

## 3. Distinct Natal Groups (`338` Groups) & Historical `15` Major-Empty Groups

- **Distinct Empty-Major Groups:** `15 -> 7` (**`8/15`** lifted; `>= 50%` target = `8/15`: **`PASS`**).
- **Distinct Empty-Tier-1 Groups:** `2 -> 1`.
- **`Thân` Host Palace Tier-1 Coverage:** `298 -> 332` (`+34`).
