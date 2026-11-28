# Workstream C (`C01–C10`) — `184` Gated Cohorts & Release Preparation

> **Canonical Artifact:** [`wave25-gated-and-editorial-audit.v1.json`](wave25-gated-and-editorial-audit.v1.json)
> **Pinned `packageSha256`:** `f177b21d1628333df45ee431dbe77e694e49a37a6a55bf0e87332f9798108584`
> **Fail-Closed Posture:** `INERT` / `WITHHELD` / `AI_NO_DECISION` | `claimedReleasedDelta: 0` | `expertVerified: false` | `rights: "UNRESOLVED"` | `sourceAuthentication: "UNRESOLVED"`.

---

## 1. C01–C02 — `#997` Pin Consumption & `105` Primary `DOMAIN_GATED` Cells (`0` Redundant Doctrine Sweeps)

Consumes `#997` ([`wave24-supporting-quality-and-cohorts.v1.json`](../supporting-wave24-quality-and-cohorts/wave24-supporting-quality-and-cohorts.v1.json), `packageSha256: 0b50abb9...`) and its `12`-entry / `301`-cell ranked queue by SHA-256 pin on `ef398e63`. The `184` gated cells (`187` active units) partition cleanly into `105` `DOMAIN_GATED` + `29` `TEMPORAL_D7_GATED` + `27` `HUMAN_PLATE_VERIFICATION_GATED` + `23` `RIGHTS_GATED`.

For the **`105` primary `DOMAIN_GATED` cells**, every missing discriminator is mapped directly to existing pending decision packages (zero new doctrine sweeps):

| Primary Gate | Cells | Cohorts | Existing Decision Packages & Actionable Discriminator Gaps |
| :--- | ---: | :--- | :--- |
| `OD-SUP-TIER1-01 (scope-003)` | `73` | `CAT3D_EXT_BLOCKERS_59` (`55`), `BATCH_Q1_KHONG_KIEP_J2_12` (`12`), `CAT3C_PARTIAL_EXT_5` (`5`), `BATCH_Q2_J2_J3_10` (`1`) | `scope-003` (`MDC-SUPBR/1`, `SUPSET/1`, `SUPGRP/1`) + `OD-SUP-VERB-HAO-01` (`35` cells: `有`/`逢`/`遇`/`同`/`耗忌`), `OD-SUPBR-EXT-01` (`27` non-J2 brightness cells), `Q1-COSTAR-MAJOR-TAIL` (`12`), `MDC-SUPCTX-S4/1` (`4`), `OD-SUP-J3-COMPOUND-PALACE-01` (`4`), `OD-SUP-QUANTITY-01` (`4`), `OD-SUP-THAN-01` |
| `GATE-P2-HAO-IDENTITY-05` (`MATHEMATICALLY_UNREACHABLE_CLAUSE`) | `11` | `BATCH_R2C_DAI_HAO_6` (`4`), `BATCH_R2D_TIEU_HAO_7` (`4`), `BATCH_R1B_W1_J2_10` (`3`) | `OD-P2-HAO-01`: retain explicit impossibility disclosure (`6` `dai_hao` + `5` `tieu_hao` unreachable co-host/branch clauses; never synthesize positive witnesses) |
| `GATE-EDITION-VARIANT-04` | `8` | `BATCH_R1C_TRACK_A_18` (`7`), `BATCH_Q4_J1_FAWEI_W1_8` (`1`) | `PALEO-W23-04` (`NAJ W1` `v2_f0007/10/12` `為吉/不佳` vs Qing `J3:99` `為兇/則佳` across `dao_hoa` ×4, `thien_hinh` ×3, `thien_dieu` ×1) + `OD-SPEC-AUX-VAR-01` |
| `OD-P3-COSTARS` | `7` | `BATCH_Q2_J2_J3_10` (`5`), `BATCH_R1B_W1_J2_10` (`2`) | [`OD-P3-COSTARS-SUPPORTING-J2.spec.v1.json`](../../../planning/adoption/pending/WAVE8-SUPPORTING-BLOCKERS/OD-P3-COSTARS-SUPPORTING-J2.spec.v1.json) + `OD-COSTAR-PAIRING-01` (`dai_hao:menh`, `tieu_hao:menh`, `hoa_tinh:tat_ach`, `linh_tinh:tat_ach`, `huu_bat:dien_trach`, `thien_khoi:quan_loc`, `thien_viet:quan_loc`) |
| `GATE-P2-HAO-IDENTITY-05` (Clean Primary) | `6` | `BATCH_R2D_TIEU_HAO_7` (`3`), `BATCH_R2C_DAI_HAO_6` (`2`), `BATCH_Q2_J2_J3_10` (`1`) | `OD-P2-HAO-01`: `{dai_hao, tieu_hao} × {dien_trach, phu_the, phuc_duc}` ring & homonym binding (`Bác Sĩ` ring vs `Thái Tuế` `Tuế Phá`/`Đại Hao`) |
| **Total `DOMAIN_GATED`** | **`105`** | **9 Cohorts** | **All `105` itemized in `workstreamC01C02Gated105AndPr997.cells105`** |

---

## 2. C03 — `29` `TEMPORAL_D7_GATED` Units (`MDC-D7/1`, `0` Dated-Event Claims)

- **Natal vs. Temporal Boundary Fidelity:** Verified against [`DAU-QUAN-NATAL-VS-ANNUAL-D7.spec.v1.json`](../../../planning/adoption/pending/WAVE8-SUPPORTING-BLOCKERS/DAU-QUAN-NATAL-VS-ANNUAL-D7.spec.v1.json) (`1,728` natal states checked; `12/144` annual match vs. **`132/144` (`11/12`) divergence**). `MDC-D7/1#D7-LN1` remains `NOT_ADOPTED` and calculation-only (`Lưu Thái Tuế` branch pointer), and `NGUYET_HAN` remains `BLOCKED`.
- **Distribution (`29` cells):**
  - `11` `CAT3E_TEMPORAL_D7_DAU_QUAN_11` (`dau_quan:{dien_trach, huynh_de, no_boc, phu_mau, phu_the, phuc_duc, quan_loc, tai_bach, tat_ach, thien_di, tu_tuc}`, requiring `viewingYearBranch` + `nguyetHanMonth` on `tai_bach`/`quan_loc` + natal cross-palace checks on `phu_the`/`tat_ach`).
  - `1` `dau_quan:menh` (`BATCH_R2B_QING_TAIZUO_DAUQUAN_5`, end-of-`Mệnh` general transit rule).
  - `17` remaining temporal-scoped cells across `bach_ho` (`3`: `menh`, `phu_mau`, `quan_loc`), `thai_tue` (`5`: `phu_mau`, `phuc_duc`, `quan_loc`, `tai_bach`, `thien_di`), `quan_phu_f9:quan_loc` (`1`), `thien_hy` (`2`: `menh`, `phu_the`), `hong_loan:phu_the` (`1`), `dia_vong:menh` / `thien_la:menh` (`2`), `thien_thuong:no_boc` (`1`), `hoa_tinh:quan_loc` (`1`), and `van_xuong:menh` (`1`).

---

## 3. C04 — `27` `HUMAN_PLATE_VERIFICATION_GATED` Packets (`GATE-PLATE-NAJ-03`, `0` Human-Auth Claims)

Every cell in `workstreamC04HumanPlateNaj_27.packets27` carries `exactQuestion`, `imageLocator` (exact `NAJ 子060-0001` 冊/frame/margin/transcription line), `variantAlternatives`, `affectedAstCanonical`, `expertVerified: false`, and `humanAuthClaimed: false`:
- **`2` Near-Term Tier-1 Adjacent (`TIER1D_PLATE_GATED_HW02_HW06_2`):** `van_khuc:phuc_duc` (`冊2 frame v2_f0025 L`, `HW-02` restoration scope) and `thien_ma:phu_the` (`HW-06` `derived-juan3.txt#L518` vs `v2_f0006 L6` separation from `Thiên Khôi/Thiên Việt`).
- **`25` P4 Classical NAJ Plates:** `6` `dia_khong`/`dia_kiep` × `{phu_mau, phu_the, tu_tuc}` (`冊2 frame 29 L`, `卷五 folio 一`); `5` `benh_phu/hi_than/phi_liem/phuc_binh/tau_thu:menh` (`冊1 frame 84 R`, `卷之三 ~folio 十二`); `3` `quan_phu_1ee7:thien_di`, `thien_hinh:{quan_loc, thien_di}` (`冊1 frame 7 R`, `卷之一`); `2` `dieu_khach/tang_mon:menh` (`冊1 frame 52 R`, `卷之二 leaf 13`); `2` `thien_khoi/thien_viet:thien_di` (`冊1 frame 43 R`, `卷之二 leaf 4`); `1` `dao_hoa:menh` (`冊1 frame 56 R`); `1` `dai_hao:thien_di` (`冊2 frame 62 L`); `1` `quan_phu_f9:thien_di` (`冊2 frame 63 L`); `1` `quan_phu_f9:menh` (`冊1 frame 46 L`); `1` `luc_si:menh` (`冊2 frame 58 R`); `1` `thien_su:tat_ach` (`冊1 frame 66 L`); `1` `tieu_hao:quan_loc` (`冊1 frame 7 R`).

---

## 4. C05 — `23` Rights-Primary Cells & Overlapping Rights Across `301` Unreleased Cells (`0` Clearance Claims)

- **`23` Rights-Primary (`GATE-RIGHTS-WIKISOURCE-02`):** `4` `TIER1_BATCH_K1_WS_4` (`thien_hu/thien_khoc × {menh, phu_mau}`), `7` `BATCH_R1A_QING_QA_10`, `4` `BATCH_R2B_QING_TAIZUO_DAUQUAN_5`, `3` `BATCH_R1C_TRACK_A_18`, `3` `BATCH_Q4_J1_FAWEI_W1_8`, `2` `CAT3D_EXT_BLOCKERS_59` (`thien_dieu:menh`, `thien_hinh:menh`).
- **Overlapping Rights Across `301` Unreleased Active Cells (`rightsClearedCount: 0`):**
  - `184` authored gated (`l241` unreleased `208` includes `131` `IZ_J2_PRECEDENT_222_UNITS`, `36` `NAJ_W1_PLATE_GATE_03`, `30` `WS_CONTRIB_GATE_02`, `11` `MIXED_EDITION_VARIANT`; total `WS-02` overlap across `301` = `84`, total `NAJ-03` overlap = `37`).
  - `24` Tier-1 pure-`J2` (`GATE-RIGHTS-IZTRO-01` / `IZ_J2_PRECEDENT_222_UNITS`), `6` Wave 18 (`T1_WORKING_TRANSCRIPTION`), `53` Wave 20/21 (`GATE-RIGHTS-WIKISOURCE-02` + `GATE-HIST-AUTH-04`), and `34` `SOURCE_LOCATOR_ONLY`.

---

## 5. C06–C10 — Hao (`22`), Wave 18 (`6`), W21 Alternatives (`5`), `#999` Pin (`33`), & Owner Briefs

- **C06 (`22` Hao Cells):** `17` primary `GATE-P2-HAO-IDENTITY-05` (`11` `MATHEMATICALLY_UNREACHABLE_CLAUSE` across `6` `dai_hao` + `5` `tieu_hao`; `6` clean `{dai_hao, tieu_hao} × {dien_trach, phu_the, phuc_duc}`) + `5` non-Hao primary gates (`dai_hao:menh`, `tieu_hao:menh` on `OD-P3-COSTARS`; `dai_hao:thien_di`, `tieu_hao:quan_loc` on `GATE-PLATE-NAJ-03`; `tieu_hao:thien_di` on `GATE-RIGHTS-WIKISOURCE-02`). Ring/homonym lock distinguishes `Bác Sĩ` `Đại/Tiểu Hao` from `Thái Tuế` `Tuế Phá`/`Đại Hao` and `Phá Quân` `Hóa Hao`.
- **C07 (`6` Wave 18 + `5` W21 Alternatives):**
  - All `6` Wave 18 `SOURCE_READY` cells (`7` proposals: `phuc_binh:phu_the`, `thai_tue:phu_the`, `tuong_quan:phu_the`, `thien_khoc:tat_ach`, `thien_hu:tat_ach`, `tue_pha:menh`) remain **`BLOCKED_DO_NOT_EMIT_EXECUTABLE_IMPLEMENTATION_INPUT`** (`0/6` ready).
  - All `5` W21 released alternatives (`kiep_sat:menh`, `kiep_sat:tat_ach`, `thai_tue:menh`, `thien_khong:menh`, `tuong_quan:menh`) stay strictly **`SEPARATE_RESEARCH_ALTERNATIVE`** (`replacementAuthorized: false`, `rejectDropInReplacement: true`).
- **C08–C09 (`#999` `33`-Unit Index Pin):** Consumes [`wave24-tier1-and-decisions.v1.json`](../supporting-wave24-tier1-and-decisions/wave24-tier1-and-decisions.v1.json) (`packageSha256: 13f276f9...`) with `0` duplicate submission package (`33` units, `approvedCount: 0`, `publishedCount: 0`, `submissionReadyNowCount: 0`, target `gemini-4-carbon-high` under `b3-release-policy/3` after `OD-SUP-TIER1-01`).
- **C10 (Comparative Owner Briefs, `0` Speculative IDs / Fabricated Approvals):**
  - **`CT13`:** `155/168` released Major distinct cells preserved (`13` missing: `8` lacking new primary passages vs. `5` newly contextualized without standalone palace override; `OD-CT13-01..06` in [`chinh-tinh-final-13-evidence.v1.json`](../../../planning/adoption/pending/CHINHTINH-FINAL-13/chinh-tinh-final-13-evidence.v1.json)) + `M3:menh:that_sat:19` (`REVISIONS-32` `candidateContentDigest: 2fff637e...`, `+0` cells / `+1` unit).
  - **`Hao / Co-Star / Brightness`:** `OD-P2-HAO-01` (`22` Hao cells), `OD-P3-COSTARS` / `OD-COSTAR-PAIRING-01` / `Q1-COSTAR-MAJOR-TAIL` (`18` units audited in `OD-P3-COSTARS-SUPPORTING-J2.spec.v1.json`), and `OD-SUPBR-EXT-01` (non-`J2` brightness gap for `hoa_tinh`, `linh_tinh`, `ta_phu`, `huu_bat`, `van_xuong`, `loc_ton:menh`, `kinh_duong:menh` vs. `J2`-bound `supbr-j2-wave3` v1).
