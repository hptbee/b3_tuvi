# Wave 25 Cohort 2 — Tứ Hóa, Phi Tinh & Temporal Execution Audit

> **Status:** `INERT` (`publication: "WITHHELD"`, `editorialRelease: "WITHHELD"`, `interpretationAllowed: false`, `silentSubstitutionAllowed: false`, `winnerProfileId: null`, `decisionOutcome: "AI_NO_DECISION"`).
> **Scope:** Independent verification, adversarial audit, and targeted Cohort 2 P2 hardening of private Layer-3 Tứ Hóa, Phi Tinh, Wanli 1607 historical comparison, and Temporal WPQ-01..08 / `#997` / `#1001` boundaries under [B3 AI Engineering Rules](../../../../AGENTS.md). Zero changes to `backend/src/**`, `docs/planning/**`, `frontend/**`, or public HTTP routes.

## Artifacts

- Deterministic builder & `--check` verifier: [build-and-verify.mjs](./build-and-verify.mjs)
- Committed audit JSON: [wave25-tuhoa-phitinh-temporal-audit.v1.json](./wave25-tuhoa-phitinh-temporal-audit.v1.json)
- Automated test suite: [anti3Wave25TuHoaPhiTinhTemporal.test.mjs](../../../../backend/test/anti3Wave25TuHoaPhiTinhTemporal.test.mjs)

## Workstream C — Tứ Hóa & School Isolation (`C01`–`C06`)

| Item | Disposition | Verified Scope & Findings |
| :--- | :--- | :--- |
| `C01` | `PASS` | `10x10x4` cross-school matrix verified via [crossSchoolTuHoaMatrixExt.js](../../../../backend/private/phiTinh/crossSchoolTuHoaMatrixExt.js): `381` attested / `19` unresolved (`bac-phai-kham-thien-attested-partial` = `21/40`), zero automatic cross-profile fill, zero winner selection, `5` B3 committed D-3 profiles untouched. |
| `C02` | `PASS` | Audited `5` contested stems (`Mậu`, `Canh`, `Tân`, `Nhâm`, `Quý`) across all 10 profiles and `9` unattested folk swaps via [temporalWpqContracts.js](../../../../backend/private/phiTinh/temporalWpqContracts.js), preserving lookup vs doctrinal adoption separation. |
| `C03` | `PASS` | Partial Khâm Thiên graphs keep missing slots `UNRESOLVED_DISPUTED_STEM` / `UNRESOLVED_OR_GATED`; mixed year/palace stem refuses (`CHART_BIRTH_STEM_MISMATCH`); unknown profile refuses (`UNKNOWN_TU_HOA_PROFILE`); forged/tampered profile pins fail closed (`B3_PINNED_PROFILE_TAMPERED`). |
| `C04` | `PASS` | Verified 44-record Wanli 1607 corpus via [wanli1607HistoricalComparison.js](../../../../backend/private/phiTinh/wanli1607HistoricalComparison.js): `6` `CONDITIONAL_EQUIVALENCE`, `10` `NAME_COLLISION`, `23` `PLACEMENT_CONFLICT`, `5` `PALACE_SCOPE_CONFLICT`, immutable SHA pin, `0` compatible without school isolation. |
| `C05` | `PASS` | Audited `NAME_ALIASES` (3 spelling aliases), catalog slug collision `quan_phu_f9` (`Quan Phù`) vs `quan_phu_1ee7` (`Quan Phủ`), Wanli 1607 collisions (`thien_khong`, `thien_phuc`, `thien_tho`, `thien_quy`, `hong_loan`), and `#997` Draft-10 `直符` vs `Quan Phủ` / Draft-03 `劫殺` vs `地劫` locks. |
| `C06` | `PASS` | Verified deterministic school ordering across `MULTI_PLATE_SCHOOL_IDS` (`NAM_PHAI`, `TRUNG_CHAU`, `BAC_PHAI`, `KHAM_THIEN`), zero netting/scoring, and `#1001` counterexamples (`combo_09` Tý-hour `Địa Không`/`Địa Kiếp`, `combo_22`/`combo_41a/b` D-3 non-natal refusal). |

## Workstream D — Phi Tinh Mechanics & Temporal Execution (`D01`–`D10`) + P2 Hardening

| Item | Disposition | Verified Scope & Findings |
| :--- | :--- | :--- |
| `D01` | `PASS` | `48`-edge graph uniqueness (`12 x 4`), `modernMajorStem` parity across all 12 palaces and supported profiles via [flyingAndGraph.js](../../../../backend/private/phiTinh/flyingAndGraph.js); no inferred missing transforms. |
| `D02` | `PASS` | All `120` Lai Nhân states verified (`Dần..Hợi` only, `0` Tý/Sửu, Tân `[2,4]` & Nhâm `[1,3]` disambiguation, `10` self-origin, `1..6` parity) vs chart calls in [palaceStemsAndLaiNhan.js](../../../../backend/private/phiTinh/palaceStemsAndLaiNhan.js). |
| `D03` | `PASS` | `Tự Hóa Ly Tâm` vs `Hướng Tâm`, direct vs opposite `1-7` semantics, and `toanThuNatalHasNoLyTamHuongTamPhiHoa: true` verified in [cyclesAndRelations.js](../../../../backend/private/phiTinh/cyclesAndRelations.js). |
| `D04` | `PASS` | Two-stratum `Song Lộc`/`Song Kỵ` isolation (`classicalAndMultiPlateKeptSeparate: true`, `duplicatePathCount: 0`, zero universal cancellation) verified in [songLocAndSongKyContracts.js](../../../../backend/private/phiTinh/songLocAndSongKyContracts.js). |
| `D05` | `PASS` | `Kỵ Chuyển Kỵ` traversal (`maxHops` default `12`, caller `1..24`, canonical cycles, unresolved halts, duplicate `hoa_ky` guard, invalid `maxHops` & unknown option `INVALID_OPTIONS`). |
| `D06` | `PASS` | Multi-plate Natal / Đại Vận / Lưu Niên isolation (`DUPLICATE_CARRIER_SAME_STAR`, zero netting) in [multiPlateInteractions.js](../../../../backend/private/phiTinh/multiPlateInteractions.js) and default-off runtime parity. |
| `D07` | `PASS` | `WPQ-01..08` contract mapping, profile bindings, `silentSubstitutionAllowed: false`, `#1001` `1990-06-15 h=8 age=16` (`Thìn` vs `Mão`), and unimplemented/gated flags verified. |
| `D08` | `PASS` | Đẩu Quân & leap-day boundaries: `2023-04-05` leap month 2 day 15 rollover vs `2023-04-04` (day 14 `DV-1` blocked) and `2023-04-06` (day 16), plus `1995-10-03` leap month 8 day 10 and Tết transitions. |
| `D09` | `PASS` | `2117-02-01` & uncertain lunar boundary propagation (`LUNAR_YEAR_BOUNDARY_UNCERTAIN`), invalid/unknown hour, pre-birth view date, pre-Đại-Vận, midyear pre-Tết, and invalid period queries fail closed. |
| `D10` | `PASS` | Added D-7-gated `evaluateWave25TemporalTransitBoundaries` & `WAVE25_TEMPORAL_PREDICATE_BOUNDARIES_997_1001` covering `#997` 10 temporal-as-natal drafts & `#1001` age-30 non-cutoff boundary without activating D-7. |
| `P2` | `PASS` | Hardened `createTemporalEvalContext` in [temporalAndThreePlate.js](../../../../backend/private/phiTinh/temporalAndThreePlate.js) against Proxy/getter init & post-seed mutation; added `getContextNatalRecord` cache reuse & digest deduplication; closed `null`/unknown option gaps across `temporalWpqContracts.js`, `songLocAndSongKyContracts.js`, `cyclesAndRelations.js`, `crossSchoolTuHoaMatrixExt.js`, and `palaceStemsAndLaiNhan.js`. |

## Items Documented for Anti 2 Clarification (Not Invented)

1. `T1` annual `Trực Phù` (`直符`) vs `Quan Phủ` (`官符`) transit formula and `T1 §10.2`/`§10.3` conditional rules (`#997` Draft-10).
2. Limit-transit `Kiếp Sát` (`運限逢劫殺`) and `kiep_sat` vs `dia_kiep` disambiguation scope (`#997` Draft-03).
3. Annual `Thiên Mã` + `Không Vong` + `Tuyệt/Tử` Tràng Sinh transit synthesis (`#997` Draft-02).
4. Limit `Tang Môn` + `Điếu Khách` + `Cự Môn Hóa Kỵ` + `Quan Phù` `Vận/Thân/Mệnh/Hạn` operator (`#997` Drafts-08/09).
5. `Mệnh–Thân` age-30 handover vs *Quán Thư* joint reading boundary (`#1001` D03/D06; `age30HardCutoffAdopted: false`).
6. *Toàn Thư* 10-stem `Lưu Lộc` table (`U08`) and `Đồng Hạn` childhood limit scope (`#989` WPQ-01/WPQ-05).
