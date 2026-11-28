# Wave 25 Workstream B — Witness Quality Audit, Live Verification & Capability Routing (`B01–B10`)

> **GOVERNANCE LOCK (21 LOCKS):** `status: "INERT"`, `publication: "WITHHELD"`, `editorialRelease: "WITHHELD"`, `registeredInV3Release: false`, `interpretationAllowed: false`, `ownerAuthorized: false`, `releaseAuthorized: false`, `isPermissionToPublish: false`, `claimedReleasedDelta: 0`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `expertVerified: false`, `winnerProfileId: null`, `decisionOutcome: "AI_NO_DECISION"`.

- **Canonical `packageSha256`:** `4b7cf46e1502b3fa01874312622dde19b8b3575898901d5297fb1d0283419e02`
- **Workstream B `proofReceiptSha256`:** `6f7293e55ccf015c2cf2a14df2daefa11e002830589671e9be29337ca3146e08`

---

## 1. `B01` — Reconciliation of `#990`'s `75` Witnesses

All `75` `#990` witness evaluations reproduce live on `castLocalChart` (`23` unique casts; `{1976-01-17 h=1 g=1}` reused `25` times), partitioned cleanly into:
- `9` drafts (`27` witnesses): `GENUINE_BOUNDARY_PASS` (`DRAFT-02, 04, 06, 14, 15, 22, 23, 24, 25` — note `02, 04, 06, 14` passed only on `#990`'s defective ASTs).
- `1` draft (`3` witnesses): `DOCTRINAL_POSITIVE_INVALID` (`DRAFT-13`, `liem_trinh="H"` at Dậu).
- `10` drafts (`30` witnesses): single-clause `NO_GENUINE_BOUNDARY_SINGLE_CLAUSE` (`DRAFT-01, 03, 11, 12, 16..21`).
- `5` drafts (`15` witnesses): `NO_GENUINE_BOUNDARY_STAR_MOVE_OR_TAUTOLOGY` (`DRAFT-05, 07, 08, 09, 10`).

---

## 2. `B02–B07` — Live `ENGINE_CAST` Successor Witnesses & `DRAFT-13` Proof

Every executable successor AST (`DRAFT-01, 15, 22, 23, 24, 25`) uses fresh, distinct `COMPUTED` `ENGINE_CAST` inputs (`1980`..`1992` + `#997` boundary casts):
- **`DRAFT-15` (`kiep_sat:tat_ach`):** Positive `{1975-05-03 h=5 g=1}` (`kiep_sat + liem_trinh + dia_khong`, no `thien_khong`, no `Tuần/Triệt` -> `true`); Negative `{1982-03-27 h=11 g=1}` (`false`); Boundary `W24-ADV-04` `{1976-01-04 h=23 g=1}` (`kiep_sat + liem_trinh` without `dia_khong` -> flips from `#990` `true` to **`false`**).
- **`DRAFT-13` (`tuong_quan:menh`) Live Proof:** Re-verifies `#990`'s `{1976-08-24 h=21 g=1}` (`liem_trinh="H"` at Dậu, invalid under all `3` brightness tables). Tests live structural candidate `{1974-01-01 h=9 g=1}` (`Quý Sửu`, `menh=Thân(9)`, `tuong_quan + liem_trinh`, where `w2-iztro-juan2="入廟"`, `wqc-qing-ws2="廟"`, `starStatus="V"`) and `{1974-02-07 h=7 g=-1}` (`Giáp Dần`, `menh=Tuất(11)`, `starStatus="M"` vs `w2/wqc="利益"`), proving why **no authoritative live positive can be certified without borrowing an unadopted brightness table** (`UNRESOLVED`).
- **`DRAFT-14` (`kiep_sat:menh`):** Proves `0/120` same-palace co-occurrence of `kinh_duong` + `kiep_sat` and records `W23` positive `{1976-02-18 h=17 g=-1}` (`hoa_tinh` at `menh`, `kinh_duong` at `phu_mau`) as a disjunction counterexample (`NOT_APPLICABLE` until `idle_palace`/`opposes_star_palace`/`than_or_menh` exist).
- **`DRAFT-01` (`benh_phu:tat_ach`):** Live positive/negative casts with `boundary: NOT_APPLICABLE` (single-clause `star_present`).
- **`DRAFT-22..25` (`Tier-1`):** Fresh live positive/negative/boundary casts (including `W24-ADV-08` `gia_luc_sat` boundary on `DRAFT-24` and female negation on `DRAFT-22`), referencing `#999`'s `174` Tier-1 controls without duplicating them (`duplicatedInWave25: false`).

---

## 3. `B08` — Retested `#997` Counterexamples + New Wave 25 Counterexamples (`8 + 8`)

All `8` `#997` counterexamples (`W24-ADV-01..08`) are retested, plus `8` new Wave 25 counterexamples (`W25-ADV-01..08`):

| ID | Target | Role | Live Cast | Wave 25 Outcome |
| --- | --- | --- | --- | --- |
| `W25-ADV-01` | `DRAFT-15` | `THIEN_KHONG_NOT_DIA_KHONG` (`Hợi`) | `1982-02-01 h=19 g=1` | `false` (`thien_khong` != `dia_khong`) |
| `W25-ADV-02` | `DRAFT-15` | `KONG_A_VS_KONG_B_TRIET_ONLY` (`Dần`) | `1977-03-07 h=13 g=1` | `false` (`isTriet=true`, no `dia_khong`) |
| `W25-ADV-03` | `DRAFT-13` | `BRIGHTNESS_PROFILE_CONFLICT_THAN` | `1974-01-01 h=9 g=1` | `UNRESOLVED` (cross-table split `入廟`/`廟`/`V`) |
| `W25-ADV-04` | `DRAFT-14` | `OR_DISJUNCTION_WITHOUT_KINH_DUONG` | `1976-02-18 h=17 g=-1` | `NON_EXECUTABLE_OR_BLOCKED` |
| `W25-ADV-05` | `DRAFT-10` | `THIEN_SU_TAUTOLOGY_AND_ZERO_TRUC_PHU` | `1974-01-25 h=13 g=1` | `NON_EXECUTABLE_OR_BLOCKED` (`thien_su` only) |
| `W25-ADV-06` | `DRAFT-02` | `OMITTED_JUE_SI_TUYET_CONDITION` | `1975-02-13 h=7 g=-1` | `NON_EXECUTABLE_OR_BLOCKED` (`Tuyệt`, no `Hình/Hỏa/Đà`) |
| `W25-ADV-07` | `DRAFT-22` | `FEMALE_NEGATION_CONTROL_PARITY` | `1983-02-15 h=5 g=-1` | `false` (`native_sex=male`) |
| `W25-ADV-08` | `DRAFT-25` | `SPLIT_REGIME_TU_CHINH_XIAN_BOUNDARY` | `1992-02-07 h=15 g=1` | `false` (`Tí`, `:3 xian` vs `:1 miao`) |

---

## 4. `B09–B10` — Temporal `WPQ-01..08` / `MDC-D7/1` Live Witnesses & Operator Routing

- **`B09` Temporal Live Checks (`5` scenarios):** Verified live against `prepareTemporalNatal`, `buildTemporalContext`, `buildProposedAnnualMa`, `d7ConventionAdoption`, `convertB3`, and `isB3LunarYearUncertain`:
  - `W25-TMP-01` (`WPQ-03`): `P7-C-TAISUI` `2027-06-15` -> `Mùi` (`7`, `huynh_de`), `NOT_ADOPTED`, `WITHHELD`.
  - `W25-TMP-02` (`WPQ-05`): `buildProposedAnnualMa` -> `PROPOSED_NOT_ADOPTED`, `DENIED`, `WITHHELD`.
  - `W25-TMP-03` (`WPQ-01`): `P7-C-CLASSICAL` `dai_han` -> `SUPPORTED` calculation, `NOT_ADOPTED`, `WITHHELD`.
  - `W25-TMP-04` (`WPQ-02`): `P7-C-MINOR-IZTRO` `tieu_han` -> `SUPPORTED` calculation, `NOT_ADOPTED`, `WITHHELD`.
  - `W25-TMP-05` (`WPQ-08`): `1995-10-03` leap-day-10 classical `UNSUPPORTED_CONVENTION` (`LEAP_MONTH_NATAL_CONVENTION_CONFLICT`); `2117-02-01` `isB3LunarYearUncertain === true` (`BOUNDARY_UNCERTAIN`).
- **`B10` Capability Routing (`13` operators):** `4` supported B3 AST operators (`star_present`, `none_star_present`, `palace_branch_in`, `native_sex`); `9` unsupported/unadopted operators explicitly blocked from AST emission and routed to Anti 1 / Anti 3 (`annual_thai_tue_at_palace`, `temporal_limit_star_hit`, `temporal_luu_tinh_tang_dieu_meeting`, `annual_thien_ma_with_costar`, `trang_sinh_in`, `khong_vong_marker_set`, `brightness_quanshu_j3_liem_trinh`, `idle_palace_opposes_and_than_or_menh`, `wanli_1607_chart_geometry_and_stars`).
