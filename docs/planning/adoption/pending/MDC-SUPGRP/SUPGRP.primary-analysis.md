# Primary Analysis: Supporting Pair/Group Co-Host Attribution (`MDC-SUPGRP/1`)

- **Notice:** Independent AI technical primary analysis for a **`DRAFT_PENDING_LEAD_SELECTION` / `INERT`** domain contract package. It is **not** an Owner decision, grants **0** active decisions, records **no** human editorial approval, and clears **no** source authentication or third-party rights.
- **Baseline:** `origin/main` `e7b56d3bb8078720c29eeb22b4769848d7ce2476`
- **Contract (`docPath`):** [SUPPORTING_DECISION_CONTRACT_SUPGRP.md](SUPPORTING_DECISION_CONTRACT_SUPGRP.md) (`sha256: 1f764c7e6edcb799bbb65cceb0e16d6da35c246c1a9e473f8f80ef053f5e083d`)
- **Decision Spec (`SUP-GRP-DFR/1`):** [supporting-group-decisions.v1.draft.json](supporting-group-decisions.v1.draft.json) (`sha256: 1561d92a1bac7b93b5d7e5297f76fb0ee6110d09b1418f82bab84b48caeeab86`)
- **Runtime Evaluator:** `backend/src/knowledge/semantics/domainContracts/supGrp.js` (`SUPGRP_REACHABLE_COHOST_PAIRS` = 8, `SUPGRP_FIXED_TRINE_ONLY_PAIRS` = 2, `SUPGRP_NEVER_COHOST_PAIRS` = 2)

## 1. Source Text & Geometric Reachability (`J2:553–847` & B3 Placement Rules)

### 1.1 Ten Allowed Pair Families Under `S1` (`SUP-GRP` — Option A `CO_HOST_ONLY`)
All single-palace `JOINT` pair/group entries evaluated under `MDC-SUPGRP/1` require **both** named stars in the pair to occupy the target function palace simultaneously (`hostStars.has(s1) && hostStars.has(s2)`).

1. **8 Structurally Reachable Co-Host Pairs (`SUPGRP_REACHABLE_COHOST_PAIRS`):**
   - `ta_phu` + `huu_bat` (`J2:595` Phu Thê, `J2:655` Tài Bạch; co-occupy in `Sửu`/`Mùi` under month-based Tả/Hữu symmetric placement).
   - `van_xuong` + `van_khuc` (`J2:568` Huynh Đệ; co-occupy in `Sửu`/`Mùi`).
   - `thien_khoc` + `thien_hu` (Wave 3 standalone unlock targets: `thien_khoc:menh`, `thien_khoc:phu_mau`, `thien_hu:menh`, `thien_hu:phu_mau`; co-occupy only at `Ngọ` in `Tý`-year charts).
   - `hoa_tinh` + `linh_tinh` (joint co-host reachable in `16.7%` = `48/288` hour/year states).
   - `dia_khong` + `dia_kiep` (co-occupy only in `Hợi`-hour charts).
   - `tam_thai` + `bat_toa` (day-offset symmetric pair around Tả/Hữu).
   - `an_quang` + `thien_quy` (note Chinese *Toàn Thư* silence `GR-05` restricts Classical Toàn Thư emission even though placement co-host is arithmetically reachable on specific lunar days).
   - `long_tri` + `phuong_cac` (year-branch symmetric pair; co-occupy in `Tuất` for `Thìn`-year charts and `Thìn` for `Tuất`-year charts).
2. **2 Fixed-Trine-Only Pairs (`SUPGRP_FIXED_TRINE_ONLY_PAIRS` — Non-Co-Hostable in B3 Placement):**
   - `thai_phu` + `phong_cao`: B3 places `Thai Phụ` at `Văn Khúc + 2` and `Phong Cáo` at `Văn Khúc - 2`, maintaining a fixed 4-branch / 8-branch trine separation (`0/518,400` co-host charts).
   - `co_than` + `qua_tu`: B3 places `Cô Thần` in `Four Sheng` (`寅巳申亥`) forward of the year-branch triad and `Quả Tú` opposite its rear corner (`丑辰未戌`), maintaining a strict trine (`±4`) separation (`0/518,400` co-host charts).
   - Under `CO_HOST_ONLY` (`evalSupGrpCohost`), both pairs are retained in `SUPGRP_ALLOWED_PAIRS` for schema fidelity and determinately evaluate `NO_MATCH` (`COHOST_PAIR_INCOMPLETE`) whenever checked for co-host occupancy, preventing false-positive single-star leakage.
3. **2 Barred Non-Co-Occupying Pairs (`SUPGRP_NEVER_COHOST_PAIRS`):**
   - `kinh_duong` + `da_la`: always `Lộc Tồn ± 1`, strictly 2 palaces apart (`0/518,400` co-host charts).
   - `thien_khoi` + `thien_viet`: mutually distinct branch positions per year stem, strictly barred under `OD-SUP-KV-01` Point 2 (`0/518,400` co-host charts).
   - In `supGrp.js:81-83`, both return `UNRESOLVED` (`BARRED_COHOST_PAIR`) fail-closed rather than silently firing.

## 2. Mandatory Disclosures & Hard Exclusions

- **Mandatory Joint Disclosure (`relationNoticeVi` & `sourceDisclosureVi`):** Every unit bound to `MDC-SUPGRP/1#SUP-GRP` must explicitly disclose that the clause describes simultaneous co-occupancy of all named stars inside the target function palace (`CO_HOST_ONLY`), never a single star alone.
- **DZ1485 Hard Exclusion (`NON_APPLICABLE_STAR_SYSTEM`):** `DZ1485` (1607 *Vạn Lịch Tục Đạo Tạng* *Thập Bát Phi Tinh* `〈定諸宮分合〉`) employs an incompatible 18-star system with homonym collisions (`天乙=天貴`, `台輔=文昌`, `死符=天刑`). Hard-excluded with zero rule transfer.
- **OD-SUP-KV-01 Point 2 Preservation:** The 12 `Thiên Khôi–Thiên Việt` cells remain barred.
- **Non-Goal Separation:** `COSTAR_RELATION_SCOPE` (major + supporting), `LIMITED_TEMPORAL` (`Đẩu Quân`, `Thái Tuế`, `Thiên Sứ`, `Thiên Thương`), `BRIGHTNESS_OUTSIDE_SUPBR`, and `LIMITED_COMPOUND` (`財福`, `財宅`) remain untouched and out of scope.

## 3. Standalone & Multi-Gated Yield Summary
- **Wave 3 Standalone (`4` cohorts / `4` cells):** `thien_khoc:menh`, `thien_khoc:phu_mau`, `thien_hu:menh`, `thien_hu:phu_mau`.
- **Wave 14 `SUPGRP` Joint Cohorts (`8` cohorts across `J2:568`, `J2:595`, `J2:655`):** `van_xuong:huynh_de:1`, `van_khuc:huynh_de:1`, `ta_phu:phu_the:1`, `huu_bat:phu_the:1`, `ta_phu:tai_bach:1`, `huu_bat:tai_bach:1` (note `J2:568` dual-gated with `SUP-EX1`/`SUP-ZONE`, `J2:595` paired with `SUP-SHA`/`SUP-SISHA`/`SUP-ZONE` or unresolved `貪廉同` branch, `J2:655` paired with `SUP-JI`/`SUP-ZONE` or unresolved `耗忌` branch).

## 4. Technical Recommendation
Adopt **Statement `S1` (`MDC-SUPGRP/1#SUP-GRP`, Option A `CO_HOST_ONLY`)** only after Owner instruction and `AUTHORITY_V2` scope extension + pin merge. Preserve `DZ1485` and `OD-SUP-KV-01` Point 2 exclusions strictly.
