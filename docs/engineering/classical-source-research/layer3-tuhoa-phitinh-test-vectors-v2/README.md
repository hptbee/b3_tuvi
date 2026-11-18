# Layer-3 Natal Tứ Hóa, Bắc Phái Phi Tinh, `Lai Nhân` / `Tự Hóa` & Trung Châu 3-Plate Executable Test Vectors (`layer3-tuhoa-phitinh-test-vectors-v2`)

> [!CAUTION]
> **Mandatory Governance, Epistemic & Scope Locks**
> - `sourceAuthentication`: `"UNRESOLVED"`
> - `rights`: `"UNRESOLVED"`
> - `editorialRelease`: `"WITHHELD"`
> - `temporalActivation`: `"INERT_RESEARCH_SPEC_ONLY"`
> - `expertVerified`: `false`
> - `runtimeActivated`: `false`
> - `proseAllowed`: `false`
> - **Baseline commit:** `a5fada80d1b47e08e5a7457b9a7d6be8e33381b8` (`V3_DOMAIN_AUTHORITY_BASE = 57eee2073cd44fc8c19cfb8aad15f92f2804af3f`, `V3_DOMAIN_AUTHORITY_V2_BASE = d539bf6e1f1c0464b448273265ad5457e93b8864`)
> - **Strict INERT boundary:** Zero changes to `backend/**`, `docs/knowledge/**`, or `docs/planning/adoption/**`. Builds upon [`tu-hoa-phi-tinh-temporal-v1`](../tu-hoa-phi-tinh-temporal-v1/README.md) without repeating its schema definitions or 120-row `Ngũ Hổ Độn` dump. Quarantined modern lecture commentary directories, restricted third-party web transcripts, commercial hybrid facsimile editions, and pre-generated fortune archives are strictly excluded.

---

## 1. Deliverables & Architecture Alignment

Aligned with [`FOUR_LAYER_ARCHITECTURE_CONTRACT.md`](../../../../docs/tuvi/FOUR_LAYER_ARCHITECTURE_CONTRACT.md), [`INTERPRETATION_EDITORIAL_POLICY.md`](../../../../docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md), [`INTERPRETATION_DOMAIN_CONTRACT.md`](../../../../docs/tuvi/INTERPRETATION_DOMAIN_CONTRACT.md), and [`RELEASE_GOVERNANCE_V2.md`](../../../../docs/tuvi/RELEASE_GOVERNANCE_V2.md):

| Deliverable | Scope |
| --- | --- |
| [`tuhoa-phitinh-executable-vectors.json`](tuhoa-phitinh-executable-vectors.json) | `40`-cell × `8`-profile Natal Tứ Hóa discrepancy matrix, live `a5fada80` cross-layer sensitivity audit (`v3-release.v1.json`, `m3Units.js`, `formationsV3`, `temporalEvaluation.js`), `8` `createD3Hook` fail-closed vectors (`TV-D3-01..08`), Bắc Phái `120`-state `Lai Nhân Cung` uniqueness & `Tân`/`Nhâm` collision proofs, `Nội/Ngoại Cục` + `Tứ Chính Vị` + `Nhất Lục Cộng Tông`, `10` real B3 `Phi Hóa` charts (`960` edges across `2` isolated sub-modes), `Ly Tâm` vs `Hướng Tâm`, `Kỵ Chuyển Kỵ` (`1/2/5/12` hops), `Lộc Tùy Kỵ Tẩu`, and `NEG-L3-01..08`. |
| [`three-plate-and-temporal-vectors.json`](three-plate-and-temporal-vectors.json) | `9` real B3 `Đại Vận` (`DV-1` vs `DV-4`, leap-month day-1 vs day-15, `startAge = Cục` vs `0`/`1`, `Tràng Sinh` `12/12` vs `2/12` contradiction) vectors, `4` subjects × `5` viewing dates (`20` `LN-1..4` / `TV-3` / `Đẩu Quân` 3-profile / `9 Lưu Tinh` views), and `14` Trung Châu 3-Plate + `d7ConventionAdoption` golden vectors (`TC3P-01..TC3P-14`). |
| [`validate-layer3-tuhoa-phitinh-vectors.mjs`](../../../../scripts/research/validate-layer3-tuhoa-phitinh-vectors.mjs) | Offline clean-checkout validator that deterministically re-casts all charts and recomputes every digest, graph, cycle, sensitivity count, and authority gate against live B3 modules. |
| [`validate-layer3-tuhoa-phitinh-vectors.test.mjs`](../../../../scripts/research/validate-layer3-tuhoa-phitinh-vectors.test.mjs) | Automated `node --test` suite covering clean-checkout verification and comprehensive fail-closed negative mutation tests. |

---

## 2. Natal Tứ Hóa `40`-Cell × `8`-Profile Audit & Cross-Layer Sensitivity (`W3-S07`)

- **Committed B3 Profile Set ([`profiles.v1.json`](../../../../backend/src/knowledge/tuHoa/profiles.v1.json)):** `profileSetSha256 = c7e0aaed7c45a8c13f3e06676a0cd68836efdce52953e88458ba4df9182ea2ea` (`5` IDs across `4` distinct tables), extended comparatively with `trung-chau-vuong-dinh-chi`, `trung-chau-luc-ban-trieu`, `bac-phai-kham-thien-18-star`, and `vn-toan-tap-v1` (verified absent for Tứ Hóa stem tables in B3).
- **Disputed vs Agreed Cells:** `36/40` cells agree across committed B3 profiles; `4/40` diverge (`Canh:hoa_khoa`, `Canh:hoa_ky`, `Tân:hoa_quyen`, `Nhâm:hoa_khoa`), expanding to **`6/40` comparative disputed cells** when secondary Trung Châu `Mậu:hoa_khoa` and `Quý:hoa_khoa` splits are tracked (`Ất:hoa_khoa` is unanimous `tu_vi`).
- **Live Downstream Sensitivity on `a5fada80`:**
  - **[`v3-release.v1.json`](../../../../backend/src/knowledge/v3Release/v3-release.v1.json):** Out of `213` candidates (`193` released, `20` withheld), **`8` released P2 records** (`P2:cu_mon:tat_ach:1`, `P2:pha_quan:dien_trach:1`, `P2:thai_duong:phuc_duc:1`, `P2:thien_dong:dien_trach:1`, `P2:thien_dong:tat_ach:1`, `P2:thien_phu:phuc_duc:1`, `P2:thien_tuong:tai_bach:2`, `P2:thien_tuong:tai_bach:3`) carry live `hoa_ky` AST leaves and are sensitive to `Canh:hoa_ky` (`thien_dong` vs `thien_tuong`).
  - **[`m3Units.js`](../../../../backend/src/knowledge/semantics/domainContracts/m3Units.js):** `67/313` M3 units carry D-3 / `tu_hoa` dependencies (`2` blocked solely by D-3: `M3:menh:thai_duong:20a`, `P2M3:pha_quan:menh:21b`; `40` sensitive to B3 disputed cells — `Canh:hoa_ky: 29`, `Canh:hoa_khoa: 12`, `Tân:hoa_quyen: 10`, `Nhâm:hoa_khoa: 7` — plus `11` sensitive to `Mậu`/`Quý` Khoa). In `formationsV3` (`46` trusted definitions), `5` definitions (`FD-C24`, `FD-C43`, `FD-P3-18`, `FD-P3-25`, `FD-P3-33`) fail closed on `BLOCKED_OPERAND:tu_hoa` in `readings` and `1` (`FD-03`) carries `BLOCKED_OPERAND:tu_hoa` in `grades[0].blockers`.
  - **[`d3TuHoa.js`](../../../../backend/src/knowledge/semantics/domainContracts/d3TuHoa.js) & [`temporalEvaluation.js`](../../../../backend/src/knowledge/semantics/interpretationV3/temporalEvaluation.js):** `TV-D3-01..08` verify live `TU_HOA_PROFILE_DEPENDENT`, `TU_HOA_UNASSIGNED_CELL`, `TU_HOA_DECADAL_OUT_OF_SCOPE`, `BIRTH_STEM_UNKNOWN`, and lexical/marker guards, while documenting that `tableVariance(stem)` emits `TU_HOA_SCHOOL_TABLE_VARIANT` on `Canh`, `Tân`, `Nhâm` and stays silent on `Mậu`, `Quý`.

---

## 3. Bắc Phái `Lai Nhân Cung`, `Phi Hóa` Sub-Mode Isolation & Chain Detectors (`W3-S09`)

- **`Lai Nhân Cung` `120/120` Uniqueness & `Tân`/`Nhâm` Collision Proof:** `resolvePalaceStemsAndLaiNhan` restores integer `canIndex` (`0..9`) and `stemName` absent from `normalizeChart.js`, proving every `(birthStem, menhBranch)` pair (`10 × 12 = 120`) resolves uniquely in `Dần(3)..Hợi(12)` (`0` in `Tí(1)`/`Sửu(2)`) whereas naive 12-branch scans collide at **`Tân [2, 4]`** (`tan_1991`) and **`Nhâm [1, 3]`** (`nham_1992`).
- **Structural Taxonomies:** Preserves both clockwise `PALACE_FUNCTION_ORDER` (`0..11`) and counter-clockwise traditional ordinals (`1..12`) across 3-way `Nội/Ngoại Cục`, `Tứ Chính Vị` (`1-4-7-10`), and bidirectional `Nhất Lục Cộng Tông` (`1↔6`).
- **Sub-Mode Non-Collapse (`960` Computed Edges):** `BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET` strips `75` auxiliary stars + `Tuần`/`Triệt`/brightness and fails closed (`UNMAPPED_IN_KHAM_THIEN_CORE`) on non-18 carriers (`loc_ton`), whereas `PHI_TINH_TAM_HOP_FULL_MAJOR_AUX` retains all `93` stars without collapsing into Khâm Thiên or permitting `NAM_PHAI` / `TAM_HOP` execution.
- **`Ly Tâm` vs `Hướng Tâm` & Bounded `Kỵ Chuyển Kỵ`:** Every tested B3 chart (`10/10`) exhibits `1..6` `Hướng Tâm` (`1-7` opposite) edges omitted by external `Renhuai123` `sihua.ts` `detectSelfSihua`, and every `Kỵ Chuyển Kỵ` chain terminates in `<= 12` hops (`1`-hop self-loop on `nham_1992`, `2`-cycle on `canh_1990`, `5`-cycle on `dinh_1987`, synthetic `12`-cycle, and `maxHops=5` `MAX_HOP_GUARD_ABORT`).

---

## 4. `Đại Vận` / `Tiểu Vận` / `Lưu Tinh` & Trung Châu 3-Plate Golden Vectors (`W3-S08`)

- **Part A (`CHART_A1..A9`):** Contrasts classical adjacent-palace `DV-1` (blocking leap-month days `1–14` on `CHART_A7_LEAP_DAY1` while admitting day `15` on `CHART_A8_LEAP_DAY15`) against Mệnh-start `DV-4`, `startAge = Cục` vs `0`/`1`, and the `Tràng Sinh` contradiction (`12/12` agreement on Yang Male / Yin Female vs `2/12` coincidence on Yin Male / Yang Female).
- **Part B (`SUBJ_B1..B4` × `5` Viewing Dates):** Verifies `LN-1` (`Thái Tuế` pointer + `P7-T01` emphasis without function rotation), rejected `LN-2` conflation, `TV-3` (`Tiểu Hạn`), 3-profile `Đẩu Quân` divergence, and `9 Lưu Tinh` (`Lưu Xương/Khúc` kept `BLOCKED_UNATTRIBUTED`).
- **Part C (`TC3P-01..TC3P-14` & [`d7Temporal.js`](../../../../backend/src/knowledge/semantics/domainContracts/d7Temporal.js)):** Executes `14` deterministic 3-plate (`Thiên/Địa/Nhân Bàn`) + `60 Tinh Hệ` temporal modulation vectors (`Điệp/Xung Lộc/Kỵ`, `Song Kỵ Giáp`, `Hình Kỵ Giáp Ấn` triggered vs dormant, `Tài Ấm Giáp Ấn` trap vs clean, `VCD` re-borrowing isolated from `UNRESOLVED_D5`) alongside `6`-capability `d7ConventionAdoption` fail-closed checks, `20`-convention scope checks, Tết boundary (`Tị` -> `Ngọ`), `2117` calendar uncertainty, and `datedEventProblems === []`. Related sibling Wave-3 packages (`docs/engineering/classical-source-research/trung-chau-doctrinal-and-brightness-v2`, `docs/engineering/classical-source-research/formations-ast-and-witnesses-v3`, `docs/engineering/classical-source-research/w1-jielan-and-layer23-reconciliation-v3`) remain strictly isolated on their own branches.

---

## 5. Verification Commands

```bash
node scripts/research/validate-layer3-tuhoa-phitinh-vectors.mjs
node --test scripts/research/validate-layer3-tuhoa-phitinh-vectors.test.mjs
node scripts/research/validate-research.mjs
node scripts/research/freeze-research.mjs --check
```
