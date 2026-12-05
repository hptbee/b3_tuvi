# Reconciled 184-Cell Gated Supporting Cohort — Post-`#1028` Blocker Breakdown (`INERT`)

> **Governance Posture:** `INERT` / `WITHHELD` / `0` net releases.
> Machine-verified table: [`od-dom-clusters-94-and-gated-184.v1.json`](./od-dom-clusters-94-and-gated-184.v1.json) (`records184`, `184` cells / `187` active units).
> Preserves frozen Wave 24 ([`wave24-supporting-quality-and-cohorts.v1.json`](../../../../engineering/release-preparation/supporting-wave24-quality-and-cohorts/wave24-supporting-quality-and-cohorts.v1.json)) and Wave 25 ([`wave25-gated-and-editorial-audit.v1.json`](../../../../engineering/release-preparation/supporting-wave25-gated-and-editorial-audit/wave25-gated-and-editorial-audit.v1.json)) byte-untouched.

---

## 1. Complete `184`-Cell Reconciliation (`94 + 90 = 184`, `0` Overlap)

### A. Inside `OD-DOM-CLUSTERS-94-01` (`94` Cells / `96` Active Units)
- `CLUSTER_HAO_INTERPRETATION` (`8` cells / `8` units) -> [`OD-P2-HAO-01.memo.md`](./OD-P2-HAO-01.memo.md)
- `CLUSTER_COSTAR_PAIRING` (`46` cells / `48` units) -> [`OD-COSTAR-PAIRING-01.memo.md`](./OD-COSTAR-PAIRING-01.memo.md)
- `CLUSTER_EXTENDED_BRIGHTNESS` (`26` cells / `26` units) -> [`OD-SUPBR-EXT-01.memo.md`](./OD-SUPBR-EXT-01.memo.md)
- `CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS` (`14` cells / `14` units) -> [`OD-SPEC-AUX-VAR-01.memo.md`](./OD-SPEC-AUX-VAR-01.memo.md)

### B. Outside the `4` Clusters (`90` Cells / `91` Active Units)

| Blocker Category | Cells | Active Units | In `105` Prepared Cohorts | Remaining Owner Domain vs External Gates |
| :--- | ---: | ---: | ---: | :--- |
| **`TEMPORAL_D7_GATED`** (`MDC-D7/1`) | `29` | `29` | `2` (`hoa_tinh:quan_loc`, `van_xuong:menh`) | **Owner Domain + Temporal Engine:** `11` `Đẩu Quân` non-`Mệnh` (`CAT3E`, blocked even under `D7-LN1` by `D7_DAU_QUAN_BOUNDARY_LOCK` & `NGUYET_HAN`) + `18` `Thái Tuế`/`Bạch Hổ`/`Hồng Loan`/`Thiên Hỷ`/`Quan Phủ`/`Văn Xương`/`Hỏa Tinh`/`Thiên La`/`Địa Võng`/`Thiên Thương` annual/transit clauses + source/rights. |
| **`HUMAN_PLATE_VERIFICATION_GATED`** (`GATE-PLATE-NAJ-03`) | `27` | `28` | `2` (`thien_ma:phu_the` [`2` units], `van_khuc:phuc_duc`) | **Human Paleography + Source Auth:** `2` Tier-1D (`HW-02`/`HW-06`) + `25` `NAJ W1` woodblock loci (`Q3`, `R1B`, `R1C`, `Q4`, `R2A`). Requires human `HW-*` plate sign-off; `0/27` `expertVerified`. |
| **`RIGHTS_GATED`** (`GATE-RIGHTS-WIKISOURCE-02`) | `23` | `23` | `4` (`TIER1_BATCH_K1_WS_4`: `thien_khoc`/`thien_hu` × `menh`/`phu_mau`) | **External Rights + Domain:** `4` Tier-1 Batch K1 (`scope-003` now satisfied; solely gated on `GATE-RIGHTS-WIKISOURCE-02` + `b3-release-policy/3`) + `19` Qing Q&A / Fawei / R1C / R2B / `CAT3D` (`thien_dieu:menh`, `thien_hinh:menh` also awaiting `OD-SUP-THAN-01#Q1b`). |
| **`DOMAIN_HAO_IMPOSSIBLE_CLAUSE_GATED`** | `11` | `11` | `0` | **Owner Impossibility Ruling (`GATE-P2-HAO-IDENTITY-05`):** `6` `dai_hao` + `5` `tieu_hao` clauses with `0/1,728` reachable natal witnesses (`dist(hao, loc_ton)=3`, `dist(hao, kinh/da)∈{2,4}`). Never synthesize positive witnesses. |
| **Subtotal (`OUTSIDE_94`)** | **`90`** | **`91`** | **`8`** | — |

---

## 2. Clear Separation: Owner Domain Decisions vs Editorial / Source / Rights Gates

1. **Purely Domain-Blocked (`0` External Plate/Rights Primary Blockers, Still `sourceAuthentication: UNRESOLVED` / `rights: UNRESOLVED` for Publication):**
   - All `94` cluster cells (`OD-P2-HAO-01`, `OD-COSTAR-PAIRING-01`, `OD-SUPBR-EXT-01`, `OD-SPEC-AUX-VAR-01`, plus sub-rulings `OD-Q1-COSTAR-01`, `OD-P3-COSTARS`, `OD-SUP-VERB-HAO-01`, `OD-SUP-J3-COMPOUND-PALACE-01`, `OD-SUP-QUANTITY-01`, `GATE-EDITION-VARIANT-04`, `OD-SUPCTX-S4-01`, `OD-SUP-THAN-01`, `MDC-D3/1`)
   - `11` impossible Hao cells (`GATE-P2-HAO-IDENTITY-05`)
   - `29` temporal `MDC-D7/1` cells
2. **External / Human-Gate Blocked Even After Domain Adoption:**
   - `27` `GATE-PLATE-NAJ-03` cells (`HW-*` human paleographic verification)
   - `23` `GATE-RIGHTS-WIKISOURCE-02` cells (`WS-CONTRIB` rights posture; `301/301` unreleased active cells also retain unresolved `sourceAuthentication` & `rights` disclosures)
   - All `184` gated cells (and all `24` Tier-1 cells) remain `WITHHELD` until independent digest-bound `gemini-4-carbon-high` editorial verification (`b3-release-policy/3`).
