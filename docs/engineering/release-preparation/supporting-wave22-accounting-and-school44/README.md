# Supporting-Star Wave 22 — Set-Based 948-Cell Accounting Correction & Unified 44-Record Thập Bát Phi Tinh Reconciliation

> **GOVERNANCE LOCK (FAIL-CLOSED):** `status: "INERT"`, `publication: "WITHHELD"`, `registeredInV3Release: false`, `interpretationAllowed: false`, `ownerAuthorized: false`, `releaseAuthorized: false`, `isPermissionToPublish: false`, `claimedReleasedDelta: 0`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`.

- **Schema:** `b3.supporting-wave22-accounting-and-school44/1`
- **Canonical `packageSha256`:** `d66050a3aeff3d12ceaaa9cdf17f0ade6bd878f686c4412c41cf7005bb1d48f1`
- **Pinned Inputs:**
  - Wave 19 948-Cell Census (`supporting-948-canonical-classification.v1.json`): `packageSha256: 15015adb19e322ada13acc4e75c14695de085b11b9521660340f8272283bf22f`
  - Wave 20 External Classical Acquisition (`supporting-wave20-external-classical-acquisition.v1.json`): `packageSha256: f004efa95f523a19c67301e41d8e2919d85d65fa8e8bd64e8223098f8b6a1d93`
  - Wave 21 External Classical Acquisition (`supporting-wave21-external-classical-acquisition.v1.json`): `packageSha256: cb9963fc89d96c086c5f99de8f3a69c6d697d5e0a2dddd6b30bd8294defe18a0`
  - PR #970 Shiba Feixing 25-Record Study (`wave21-shiba-feixing-25-compatibility.v1.json`): `packageSha256: 94f3ebf1b811f8a9a31fa00e4fdc60f3da893f6582dcd035578060feefb2a6d3`
  - Wave 20 Successor Snapshot (`successor.v1.json`, read-only awareness): `lfSha256: aa1c27a1c55250b8447fd83ef2a19b2a47528749...` (verified dynamically by `verify.mjs`)

---

## Workstream A — Set-Based 948-Cell Wave 21 Accounting Correction

Wave 21's manifest reported `postWave21StructuredPipelineCount = 316 + 19 + 4 = 339`, which **double-counted** the **4** `SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE` upgrades (`dieu_khach:tat_ach`, `hong_loan:tu_tuc`, `tang_mon:tat_ach`, `thai_tue:tat_ach`). Those 4 cells were already inside Wave 19's `290`-cell structured pipeline (`33 + 24 + 184 + 6 + 43 = 290`) and Wave 20's `316`-cell structured pipeline (`290 + 26 = 316`).

Computing every metric strictly via set operations over the 948 canonical cell IDs yields:

1. **New distinct research cells (`19` from `NO_SOURCE`):** `bat_toa:phu_the`, `dia_vong:tai_bach`, `dieu_khach:phu_mau`, `tam_thai:phu_the`, `thien_dieu:phu_mau`, `thien_dieu:thien_di`, `thien_khoc:huynh_de`, `thien_khoc:phu_the`, `thien_khoc:thien_di`, `thien_khong:dien_trach`, `thien_khong:phu_the`, `thien_khong:thien_di`, `thien_la:tai_bach`, `thien_phuc:phu_the`, `thien_phuc:tai_bach`, `thien_tho:menh`, `thien_tho:phu_the`, `thien_tho:quan_loc`, `thien_tho:tu_tuc`.
2. **Existing cells upgraded from `SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE` (`4`, `0` new distinct cells):** `dieu_khach:tat_ach`, `hong_loan:tu_tuc`, `tang_mon:tat_ach`, `thai_tue:tat_ach`.
3. **Existing `RELEASED` cells receiving non-barred alternative evidence (`5` `SOURCE_REVIEW_RESOLUTION` records, `0` new distinct cells):** `kiep_sat:menh`, `kiep_sat:tat_ach`, `thai_tue:menh`, `thien_khong:menh`, `tuong_quan:menh`.
4. **Newly confirmed barred locator-only cell (`1`):** `thien_khoi:tat_ach` (`BARRED_KV_POINT4_OD_SUP_KV_01`).
5. **Newly identified mathematically unreachable fixed-seat cells (`20`):** `10` non-seat `thien_thuong` cells + `10` non-seat `thien_su` cells (`MATHEMATICALLY_UNREACHABLE`: `2 -> 22`).
6. **Corrected Scope & Transitions:**
   - **Historical cumulative distinct research scope:** `316 + 19 = 335 / 948`
   - **Active eligible research scope (excluding `thien_khoi:tat_ach` Point 4 barred):** `334 / 948`
   - `NO_SOURCE`: `465 (W19) -> 439 (W20) -> 420 (W21 pre-reachability) -> 400 (W22 corrected)`
   - `SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE`: `43 (W19) -> 39 (W20) -> 35 (W21 pre-barred) -> 34 (W22 corrected)`
   - `MATHEMATICALLY_UNREACHABLE`: `2 -> 22`

### Mutually Exclusive 948-Cell Partition (`sum = 948`, `overlap = 0`, `omission = 0`)

| Partition Category | Count | Notes |
| --- | ---: | --- |
| `RELEASED` | 33 | Live V3 released supporting cells (5 also have W21 `SOURCE_REVIEW_RESOLUTION` backups) |
| `AUTHORED_CANDIDATE_EVIDENCE_COMPLETE` | 24 | PR #928 Tier-1 pure-J2 |
| `AUTHORED_CANDIDATE_BLOCKED_OR_GATED` | 184 | Remaining 241-ledger cells |
| `SOURCE_READY_CANDIDATE` | 6 | Wave 18 `W3_SOURCE_READY` |
| `WAVE20_EXTERNAL_ACQUIRED` | 30 | 26 from `NO_SOURCE` + 4 from `SOURCE_LOCATOR_ONLY` |
| `WAVE21_EXTERNAL_ACQUIRED` | 23 | 19 from `NO_SOURCE` + 4 from `SOURCE_LOCATOR_ONLY` |
| `SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE` | 34 | 43 - 4 (W20) - 4 (W21) - 1 (`thien_khoi:tat_ach`) |
| `BARRED_TAN_BIEN_OD_SRC_TB_01` | 171 | Barred Tân Biên cells |
| `BARRED_KV_POINT2_OD_SUP_KV_01` | 12 | Barred Khôi/Việt Point 2 |
| `BARRED_KV_POINT4_OD_SUP_KV_01` | 1 | `thien_khoi:tat_ach` |
| `QUARANTINED` | 8 | 4 Wave 4 `co_than` + 4 Wave 13 Xiaoer |
| `MATHEMATICALLY_UNREACHABLE` | 22 | 2 (`menh`) + 20 (`thien_thuong`/`thien_su` non-seat) |
| `NO_SOURCE` | 400 | 465 - 26 (W20) - 19 (W21) - 20 (fixed-seat unreachable) |
| **TOTAL** | **948** | **Active eligible scope = 334; Historical scope = 335** |

---

## Workstream B — Unified 44-Record Thập Bát Phi Tinh Compatibility Matrix (`25` W20 + `19` W21)

All 44 `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` records (`《紫微斗數》` 1607, Wikisource `revid=11135824`) across 12 B3 `starId`s are classified against `backend/src/engine/tuviRules.mjs` and `castLocalChart`:

| Disposition | W20 | W21 | Total (44) | Key Wave 21 Findings |
| --- | ---: | ---: | ---: | --- |
| `VERIFIED_EQUIVALENT` | 0 | 0 | **0** | Differing Mệnh (`6 - M - H`), Thân, inverted stems, and palace slots prevent unconditional equivalence. |
| `CONDITIONAL_EQUIVALENCE` | 5 | 1 | **6** | Adds `thien_dieu:thien_di` (`12/12` ordinary-month match; leap-month unresolved). |
| `SCHOOL_SPECIFIC` | 0 | 0 | **0** | 1607 co-stars (`貫索/天貫`, `天異`, `毛頭`, `天杖`, `天刃`, `天印`, `天庫`, `天祿`) are school-specific. |
| `NAME_COLLISION` | 8 | 2 | **10** | Adds `thien_phuc:{phu_the, tai_bach}` (`chiYear+9` vs B3 `canYear`, `4/60` Jiazi). |
| `PLACEMENT_CONFLICT` | 9 | 14 | **23** | Adds `tam_thai:phu_the` (`0/360`), `bat_toa:phu_the` (`60/360`), `thien_khoc`×3 (`0/12`: `3-chiYear` vs `8-chiYear`), `thien_khong`×4 (`0/12`), `thien_tho`×4 (`1/12`), `hong_loan:tu_tuc` (`2/12`). |
| `PALACE_SCOPE_CONFLICT` | 3 | 2 | **5** | Adds `thien_dieu:phu_mau` (`十二相貌宮`, not `父母宮`) and `dieu_khach:phu_mau` (`卷三·貫索星（酉宮）` with annual `喪吊臨此`, not natal `dieu_khach` in `phu_mau`). |
| `INSUFFICIENT_EVIDENCE` | 0 | 0 | **0** | All 44 records directly verified against `revid=11135824` and `tuviRules.mjs`. |

### Key Wave 21 Primary-Text Resolutions

- **`三台` / `八座` (`卷一·三台入座`):** 1607 explicitly calls `三台八座` the spirit-title of `左輔右弼` (`為左輔右弼之神號，曰三合[台]八座`) and places them directly without `Tả Phù`/`Hữu Bật`: `三台` from `戌` forward by month & day (`fixChi(9 + M + D)`, permanently opposite B3 `Tam Thai` `fixChi(3 + M + D)`, **`0/360`** match) and `八座` from `辰` forward by month & day (`fixChi(3 + M + D)` vs B3 `fixChi(1 - M - D)`, **`60/360`** accidental match).
- **`天哭` (`起天哭例`):** `天哭合太歲` (`fixChi(3 - chiYear)`) vs B3 `fixChi(8 - chiYear)` -> **`0/12`** birth-year matches (always 5 branches apart).
- **`貫索` vs `吊客` (`dieu_khach:phu_mau`):** `貫索星` (`天貫`, `fixChi(chiYear - 1)`) is a distinct school-specific star at the `-1` (`Trực Phù`) slot, NOT `Điếu Khách`; `喪吊臨此` denotes annual `流年` spirits `三喪門` (`+2`) + `十一吊客` (`+10`) transiting onto `酉`, inside a `酉`-branch verse (`酉上能自立`), NOT natal `父母宮`.
- **Research-Only 18-Flying-Star Representation Spec:** Included in `wave22-corrected-948-accounting-and-school44.v1.json` (`shibaFeixingRepresentationSpec` JSON Schema + complete formula table) with **zero** canonical natal engine modifications.

---

## Anti 1 Handoff (5-Point Contract)

1. **Source & Target:** Anti 2 (`Cohort M1 — Accounting Correction & Complete 44-Record Reconciliation`) -> Anti 1 (`Release Commander`), branch `anti2/wave22-accounting-and-school44`.
2. **Scope & Stage:** Non-mutating additive Wave 22 package (`docs/engineering/release-preparation/supporting-wave22-accounting-and-school44/` + `backend/test/anti2Wave22AccountingAndSchool44.test.mjs`). Strictly `INERT` / `WITHHELD`, `claimedReleasedDelta: 0`, zero historical Wave 19/20/21 or protected-path mutations.
3. **Evidence & Verification:** Dynamic set-based verification over all `948` canonical cells (`335` historical, `334` active, `400` `NO_SOURCE`, `34` `SOURCE_LOCATOR_ONLY`, `22` `MATHEMATICALLY_UNREACHABLE`, `1` `BARRED_KV_POINT4_OD_SUP_KV_01`) + `44/44` live `castLocalChart` vs Wanli 1607 witnesses verified against Wikisource `revid=11135824` via `verify.mjs --check` and `node --test backend/test/anti2Wave22AccountingAndSchool44.test.mjs`. Unrun checks: formal source authentication, legal rights clearance, and owner school-profile approval.
4. **Remaining Blockers & Owner Decisions:** `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `OD-SUP-KV-01` Point 4 (`thien_khoi:tat_ach`), `OD-SRC-TB-01` (`5` `SOURCE_REVIEW_RESOLUTION` V3 backups), and owner ruling on whether to keep Shiba Feixing (`1607`) isolated behind a dedicated research-only school profile rather than merging into B3 Quanshu/Nam Phái.
5. **Next Implementation Task:** Adopt Wave 22's corrected `334` active / `335` historical scope and `44`-record compatibility matrix in the next canonical census revision, keeping all `23` `PLACEMENT_CONFLICT`, `10` `NAME_COLLISION`, and `5` `PALACE_SCOPE_CONFLICT` Shiba Feixing records blocked from B3 Quanshu serving.

## Verification

```bash
node docs/engineering/release-preparation/supporting-wave22-accounting-and-school44/verify.mjs --check
node --test backend/test/anti2Wave22AccountingAndSchool44.test.mjs
```
