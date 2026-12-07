# Phase B5 — Next Formation Cohorts Handoff (Tier-1 `D2P-3` & Tier-2 `W1` `pureGeometrySpecs7`)

> **Governance Lock (`INERT` / `WITHHELD`):** `status: "INERT"`, `publication: "WITHHELD"`, `editorialRelease: "WITHHELD"`, `interpretationAllowed: false`, `publicExposure: false`, `httpRoutes: false`, `scoring: "NONE"`, `netting: false`, `winner: null`, `winnerProfileId: null`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`. All Vietnamese candidate drafts below carry `editorialReview: "NOT_PERFORMED"` and confer zero release authorization.

- **Machine-Verified Artifact:** [`tier1-d2p3-and-tier2-w1-cohorts.v1.json`](./tier1-d2p3-and-tier2-w1-cohorts.v1.json) (`artifactSha256`: `84434cedd4dbeb9e51d6070f1156d154ef49791aafac56120b07424c2826825a`)
- **Declarative AST Phase Specs:** [`declarativePhaseCatalog.js`](../../../../backend/private/formationsV3Ext/declarativePhaseCatalog.js)

---

## 1. Tier-1 Cohort (`3` Formations) — Bounded Carbon High `D2P-3` Narrow Tie-Break Package

These `3` entries in [`catalogV2.js`](../../../../backend/src/knowledge/semantics/formationsV3/catalogV2.js) are the **only** `CONFLICT` definitions with zero blocked operands (`D-1` brightness, `D-3` Tứ Hóa, `SP-01` markers), zero `Q-19.5` qualifiers, zero unapproved conventions (`D2P-5`), and zero `0/518,400` geometric impossibilities. They are strictly separated from impossible combos (`combo_05`, `combo_38`, `combo_48`) and blocked combos (`combo_11`, `combo_26`, `combo_34`).

| Combo | Recommended Def | Sibling Def | Name | Locator | `definitionDigestV1` (Recommended) | Tie-Break Summary | Positive Witness (`ENGINE_CAST`) | Negative Witness (`ENGINE_CAST`) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `combo_07` | `FD-V07A` | `FD-V07B` | Cự Nhật Đồng Cung | `phu-giai/88` | `8efc1e4d...` | Identical AST & condition IDs; disagreement only on legacy runtime verdict (`PARTIAL` vs `MATCH`) | `1970-03-15 h=2 g=1` (`Dần`, `FULLY_SATISFIED_THANH_CACH`) | `1970-01-15 h=18 g=1` (`Thìn`, `NO_MATCH`) |
| `combo_12` | `FD-V12A` | `FD-V12B` | Tham Vũ Đồng Hành | `phu-giai/83` | `3f8bc200...` | `FD-V12B` adds erroneous conjunctive `branch_suu` dropping `Mùi`; `FD-V12A` matches span (`Sửu`, `Mùi`) | `1970-01-15 h=0 g=1` (`Sửu`) & `1973-05-15 h=20 g=1` (`Mùi`) | `1970-01-15 h=12 g=1` (`Mùi`, `NO_MATCH`) |
| `combo_55` | `FD-V55A` | `FD-V55B` | Nhật Lệ Trung Thiên | `phu-giai/70` | `3d6aa310...` | `"nên rất sáng sủa"` is consequence of `Ngọ` seat; `FD-V55B` adds redundant blocked brightness gate | `1976-09-15 h=6 g=1` (`Ngọ`, `FULLY_SATISFIED_THANH_CACH`) | `1970-01-15 h=14 g=1` (`Ngọ`, `NO_MATCH`) |

### Source-Grounded Vietnamese Candidate Drafts (`INERT` / `WITHHELD` / `editorialReview: NOT_PERFORMED`)

- **`P3C-07-DRAFT-01` (`P3:formation:cu_nhat_dong_cung:1`, `FAVOURABLE`):** *Theo sách ghi, cung Mệnh có Cự Môn và Thái Dương đồng cung tọa thủ gọi là cách Cự Nhật đồng cung, quan phong tam đại; sách chép từ đời ông, đời cha đã vinh hiển và liên tục ba đời đều có danh giá.* (Source: [`cu-nhat-dong-cung/span.txt`](../../../knowledge/passages/cu-nhat-dong-cung/span.txt), `passageDigest`: `92f5e240...`)
- **`P3C-12-DRAFT-01` (`P3:formation:tham_vu_dong_hanh:1`, `FAVOURABLE`):** *Theo sách ghi, cung Mệnh an tại Sửu hoặc Mùi có Tham Lang và Vũ Khúc tọa thủ đồng cung gọi là cách Tham Vũ đồng hành; sách chép về già có uy quyền, được nhiều người lui tới thần phục.* (Source: [`tham-vu-dong-hanh/span.txt`](../../../knowledge/passages/tham-vu-dong-hanh/span.txt), `passageDigest`: `d984566c...`)
- **`P3C-55-DRAFT-01` (`P3:formation:nhat_le_trung_thien:1`, `MIXED_FAVOURABLE_WITH_CAUTION`):** *Theo sách ghi, cung Mệnh an tại Ngọ có Thái Dương tọa thủ gọi là cách Nhật lệ trung thiên, ví như mặt trời rực rỡ trên tầng cao. Sách chép tuổi Canh, Tân, Đinh, Kỷ có cách này thường hay chuyên quyền nhưng hưởng phú quý lớn; các tuổi khác cũng hưởng giàu sang trọn đời.* (Source: [`nhat-le-trung-thien/span.txt`](../../../knowledge/passages/nhat-le-trung-thien/span.txt), `passageDigest`: `54375e70...`)

---

## 2. Tier-2 Cohort (`7` Formations) — Ming `W1` `pureGeometrySpecs7`

All `7` formations from [`ast-v3-ext-executable-specs.json`](../../classical-source-research/formations-ast-ext-and-executable-specs-v1/ast-v3-ext-executable-specs.json) use **pure V1 geometry** (`flank_split`, `branch`, `stars_in_zone`) with **zero** blocked operands (`D-1`, `D-3`, `D-5`, `D-7`, `SP-01`), live-verified `W1` `spanLfSha256` pins, and real `ENGINE_CAST` positive/negative controls:

| Candidate ID | Definition ID | Name | Anchor | Positive Witness (`ENGINE_CAST`) | Negative Witness (`ENGINE_CAST`) | W1 `spanLfSha256` Verified |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `RF-P1-W1-patterns-19` | `W3-PURE-01-PATTERNS-19` | Phụ Bật Giáp Mệnh (`輔弼夾命`) | `menh` | `CW-53` (`1985-05-15 h=18`) | `CW-54` (`1984-05-15 h=20`) | Verified (`3` anchors) |
| `RF-P1-W1-patterns-20` | `W3-PURE-02-PATTERNS-20` | Xương Khúc Giáp Mệnh (`昌曲夾命`) | `menh` | `CW-55` (`1984-11-15 h=8`) | `CW-01` (`1984-02-15 h=0`) | Verified |
| `RF-P1-W1-dinggui-04` | `W3-PURE-03-DINGGUI-04` | Nguyệt Sinh Thương Hải (`月生滄海`) | `dien_trach` | `CW-60` (`1984-08-15 h=22`) | `CW-32` (`1984-02-15 h=10`) | Verified |
| `RF-P1-W1-dinggui-05` | `W3-PURE-04-DINGGUI-05` | Phụ Bật Củng Chủ (`輔弼拱主`) | `menh` | `CW-61` (`1986-02-15 h=20`) | `CW-29` (`1984-02-15 h=18`) | Verified |
| `RF-P1-W1-dinggui-18` | `W3-PURE-05-DINGGUI-18` | Vũ Khúc Thủ Viên (`武曲守垣`) | `menh` | `CW-65` (`1986-08-15 h=10`) | `CW-10` (`1984-11-15 h=14`) | Verified |
| `RF-P1-W1-dingfu-03` | `W3-PURE-06-DINGFU-03` | Tài Lộc Giáp Mã (`財祿夾馬`) | `menh` | `CW-69` (`1988-02-15 h=16`) | `CW-01` (`1984-02-15 h=0`) | Verified |
| `RF-P1-W1-dingfu-05` | `W3-PURE-07-DINGFU-05` | Nhật Nguyệt Chiếu Bích (`日月照壁`) | `dien_trach` | `CW-70` (`1984-08-15 h=8`) | `CW-01` (`1984-02-15 h=0`) | Verified |

### Promotion Checklist (Applies to Every Tier-2 Entry)

1. **Anti 2:** Complete dual-blind primary W1 transcription check and classical reading review on each pinned `spanLfSha256`.
2. **Anti 1:** Register `source_bound` definition in `formationsV3` under `MDC-D2/1` (zero blocked operands).
3. **Anti 2 / Anti 1:** Author Vietnamese candidate compliant with `OD-INTERP-01` / `OD-INTERP-02` and `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`.
4. **Editorial Review:** Obtain independent `carbon-high-editorial` Q1–Q8 `APPROVE` verdict bound to exact `contentDigest` and `definitionDigestV1`.
