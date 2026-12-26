# Gói Quyết Định Chủ Sở Hữu Tổng Hợp — Phase 5D.1 → Phase 6A & 6B (Tiếng Việt)

> **Khóa Quản Trị (`INERT` / `WITHHELD`):** Tài liệu này chỉ tổng hợp các cổng quyết định không thể ủy quyền còn lại trên `origin/main` (`a8d6cc40`; PR `#1110`, `#1111`, `#1112`, `#1113`, `#1114`, `#1116`, `#1117` đã merge và đã đồng bộ hoàn chỉnh Wave 12/24/25/26/Phase 5D). Không kích hoạt hợp đồng miền, không ghi sổ biên tập và không tự động phát hành bản luận nào (`claimedReleasedDelta: 0`, `sourceAuthentication: UNRESOLVED`, `rights: UNRESOLVED`, `Docker`/`M0`/`M1` tiếp tục `DEFERRED`).

---

## Tổng quan 3 Cổng Quyết Định Còn Lại

| Cổng | Phạm vi | Tác động nếu Owner phê duyệt | Đã chuẩn bị sẵn trên PR |
| --- | --- | --- | --- |
| **Cổng 1 — F12 Provenance (`12` báo cáo biên tập)** | Xác nhận biên nhận transcript Antigravity + chấp nhận `apiRequestId: NOT_EXPOSED_BY_ANTIGRAVITY_HOST_RUNTIME` cho `10` báo cáo PR `#1109` (`8` approved + `2` rejected) và `2` báo cáo `+r1` PR `#1112` (`2/2` approved) | Ghi sổ chính thức + áp `REVISIONS-48.json` → **`1,236 → 1,246` V3 `RELEASED`** (`+10` mục, `19 → 9` `WITHHELD`, mở khóa đồng thời cặp tách `P2:huu_bat:menh:2` + `:3+r1`) | PR `#1109` (đã merge) + PR `#1112` (**đã merge** `fee208e5`) |
| **Cổng 2 — Scope-006 & `9` Quyết Định Miền** | `OD-DEL-CARBON-PHASE5A-01` (ủy quyền `MDC-SCOPE006-FORM/2` cho `15` cách cục Category-B) + `6` quyết định `OD-S6-*` (`14` cách cục Category-C) + `OD-P2-LIEM-THAM-QUAN-LOC-01` + `OD-D4-D5-D7-PUBLIC-SURFACE-01` | Theo trình tự **Adoption PR A → Base-Move PR B → Duyệt biên tập Carbon High**: mở đường phát hành **`10 → 25`** cách cục (nếu duyệt Category-B) và tối đa **`25 → 39`** cách cục (nếu duyệt thêm các nhóm Category-C), cộng `P2:liem_trinh:quan_loc:1` và bề mặt cấu trúc công khai D4/D5/D7 | PR `#1110` (`339b912d`), `#1113` (`e7439014`), `#1114` (`7e823ef0`), `#1116` (`a799944d`), `#1117` (`a8d6cc40`) (**đã merge**) + [`OWNER_DECISION_DELTA_PHASE5C.md`](../phase5c-domain-editorial-and-lifecycle/OWNER_DECISION_DELTA_PHASE5C.md) |
| **Cổng 3 — Tùy chọn Phase 6B & Các ranh giới ngoài hệ thống** | `DSP-10`/`RU.ERSHA` (Wave 2 `F5-S1`), `OD-CT13-06` Option B (`MDC-CT13-06-J1/1` cho 3 ô Chính Tinh J1), hàng đợi biên tập 5 mục Section 7 (`P2:tue_pha:menh:1`, `P2:hong_loan:menh:1`, `P2:thien_tuong:tai_bach:2,3`, `P2:thien_luong:tai_bach:1`), và các khóa cứng (`OD-SRC-TB-01`, `GATE-PLATE-NAJ-03`, `OD-RIGHTS-WIKISOURCE-02`, `Docker`/`M0`/`M1`) | Chỉ cần xem xét khi muốn mở rộng sâu hơn ngoài mục tiêu `1,246` V3 + `39` cách cục | PR `#1111` (**đã merge** `af2f6b9e`) |

---

## Cổng 1 — Xác Nhận Provenance F12 Cho Toàn Bộ `10/10` Mục Phase 5D.1 (`1,236 → 1,246`)

Tất cả `12` phiên duyệt độc lập (`10` phiên PR `#1109` + `2` phiên `+r1` PR `#1112`) đều chạy trên mô hình **`gemini-4-carbon-high`** (`carbon-high-editorial`), tách biệt hoàn toàn giữa tác giả và người duyệt (`24/24` UUID phiên không trùng nhau), và đã được chạy thử tái lập cô lập (`buildV3Release.mjs --sync-ledger --write --check` + `check-star-ledger.mjs` `exit 0` → **`1,246` `RELEASED` / `9` `WITHHELD`**).

| # | Unit ID | Bản | Kết quả | `contentDigest` (12) | Session ID (`gemini-4-carbon-high`) | `transcript.jsonl` SHA-256 (12) | `transcript_full.jsonl` SHA-256 (12) | `bundleSha256` (12) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `P2:huu_bat:menh:2` | base | `approved` | `83a1fe883c29` | `e7213eff-8956-4ce5-a633-835562b615b3` | `555f81ded1f9` | `b9ca53843a08` | `d716177d9bdd` |
| 2 | `P2:huu_bat:menh:3` | base | `rejected` | `f01958210a05` | `3f5c913c-3bf3-4d65-bf4c-8719f1223e4b` | `f1691b80e191` | `e7b68e619191` | `878ddfd042a2` |
| 3 | `P2:ta_phu:no_boc:2` | base | `approved` | `645921e95a6c` | `d27cfe33-7537-4dd8-967d-d142f773071e` | `cdac0cef5aa5` | `240dac1e2eeb` | `181ec6992226` |
| 4 | `P2:that_sat:quan_loc:1` | base | `approved` | `d94afc5739bb` | `0927ae22-2bda-4843-b455-b0ef614472eb` | `dd69ae3a52d2` | `d71916550c6c` | `66a65a801155` |
| 5 | `P2:thai_am:quan_loc:1` | base | `approved` | `e9f1c7cfc5cb` | `58d5c12e-0374-4dba-8490-6230218f8fcd` | `cc4e5af7e3cd` | `bf18aece4fb5` | `e2493241df6c` |
| 6 | `P2M3:pha_quan:menh:25` | base | `approved` | `ccab0728e191` | `52afb424-a93a-4a1f-b150-95a48c36941d` | `1a46ca1aa1a6` | `1dfa42b0559d` | `6113fa4427cd` |
| 7 | `P2M3:pha_quan:menh:26` | base | `approved` | `cc4ddb6d9d0a` | `feb79bb1-ae40-4dd0-ae3b-53a5a54e809c` | `83abaa1beb5d` | `026c9a985d84` | `70bcb24df3c7` |
| 8 | `P2M3:pha_quan:menh:27` | base | `approved` | `7d28d9565ce1` | `1aa8e4cd-a947-4ac3-8125-6bf88c10c54d` | `641496c0325f` | `94052245c0a2` | `f729c90caa98` |
| 9 | `P2M3:pha_quan:menh:28` | base | `rejected` | `55f913b6ff83` | `c2498bbe-a24e-478e-83fd-8d9e10a3808f` | `04eed425009f` | `dde00c1b3cf4` | `373504c0d07a` |
| 10 | `P2M3:pha_quan:menh:29` | base | `approved` | `fa6f3d2a4a68` | `00e884b7-23f9-4fad-95b8-49ac1abce4cd` | `651613709572` | `b8e80ddff68e` | `be25a33108c5` |
| 11 | `P2:huu_bat:menh:3` | **`+r1`** | **`approved`** | `47683458db63` | `164c23ff-a99e-4e8b-b438-f35586eb48c9` | `bba8ecaf1fd8` | `5f0e52e71838` | `8ad78aaa6cb0` |
| 12 | `P2M3:pha_quan:menh:28` | **`+r1`** | **`approved`** | `d7f88a1f8df2` | `ee255171-87ce-44b6-b847-a2e70de32119` | `ce1c2d95e5f9` | `9f9390135bf3` | `b60ba915856c` |

*Ghi chú kỹ thuật F12 (`OWNER_VERIFICATION_REQUIRED_BEFORE_LEDGER_RECORDING`):* Hiện trên `main`, `0/1,400` báo cáo `carbon-high-editorial` và `0/1,657` báo cáo V3 có mã `req_*` (runtime máy chủ Antigravity không xuất `apiRequestId`). Không chế tạo `apiRequestId`; chỉ cần Owner kiểm tra đối chiếu mẫu các tệp transcript cục bộ và xác nhận bằng văn bản theo mẫu bên dưới.

---

## Cổng 2 — `9` Quyết Định Miền Cho Scope-006 & Bề Mặt Công Khai (`10 → 39` Cách Cục)

*(Chi tiết cổ thư và phương án phản biện đầy đủ nằm trong [`OWNER_DECISION_DELTA_PHASE5C.md`](../phase5c-domain-editorial-and-lifecycle/OWNER_DECISION_DELTA_PHASE5C.md) và [`OWNER_DECISION_PACKAGE_PHASE5A.md`](../phase5a-authority-and-neon-handoff/OWNER_DECISION_PACKAGE_PHASE5A.md).)*

| # | Mã quyết định | Phương án khuyến nghị | Lựa chọn thay thế | Phạm vi mở khóa sau Adoption PR A → Base-Move PR B → Duyệt Carbon High |
| --- | --- | --- | --- | --- |
| 1 | **`OD-DEL-CARBON-PHASE5A-01`** | **Phê duyệt** đăng ký `OWNER-DELEGATION-2026-12-13` + `AUTHORITY_V2.scope-006.json` + `MDC-SCOPE006-FORM/2` (ủy quyền 15 cách cục Category-B) | Giữ nguyên `Scope-005` (`0` cách cục mới) | Mở đường cho **15 cách cục Category-B** (`combo_36`, `combo_33`, `dingpin-08`, `combo_06`, `combo_09`, `combo_45`, `dinggui-22`, `dingpin-01`, `dingpin-05`, `dingpin-06`, `patterns-21`, `patterns-27`, `combo_44`, `combo_57`, `combo_58`) → **`10 → 25`** |
| 2 | **`OD-S6-HOIHOP-01`** | **Phương án A** (theo cổ thư `hội hợp` = Tam Phương Tứ Chính, công bố rõ sai khác với Tam Hợp) | Phương án B (chỉ Tam Hợp) / Giữ `WITHHELD` | Mở khóa **`combo_03`** (và phần hội hợp của `combo_27`) |
| 3 | **`OD-S6-PREFACE-BREAKERS-01`** | **Phương án A** (giữ điều kiện phá cách tổng quát như tiết lộ không đóng tập sao giả, không phát minh danh sách Sát tinh đóng) | Giữ `WITHHELD` | Mở khóa **`combo_01`**, **`combo_27`**, **`dinggui-01`** (và điều kiện phá cách của `dingfu-02`) |
| 4 | **`OD-S6-BARE-LOC-01`** | **Phương án A** (tách rõ trường hợp Lộc Tồn vs Hóa Lộc khi cổ văn chỉ ghi chữ `Lộc`, không gộp ngầm) | Giữ `WITHHELD` | Mở khóa **`dingfu-03`** (`tai_loc_giap_ma:1` v2) và **`combo_25`** |
| 5 | **`OD-S6-DINGGUI08-01`** | **Phương án A** (kích hoạt AST theo `+1` Lộc Tồn thuận chiều; công bố rõ Parse S2 / Hóa Lộc / `-1` ở phần thuyết minh) | Phương án B (chỉ giữ `WITHHELD` đến khi có bản khắc cổ) | Mở khóa **`dinggui-08`** (`CW-62`) |
| 6 | **`OD-S6-MULTI-SCHOOL-CONTESTED-01`** | **Phương án A** (hiển thị song song theo trường phái/định nghĩa với **`winner: null`**, không bầu một phe thắng) | Giữ `WITHHELD` | Mở khóa **6 cách cục đa trường phái**: `dingfu-02`, `dinggui-25`, `combo_15`, `FD-V05A` (`combo_05`), `FD-V11A` (`combo_11`), `FD-V38B` (`combo_38`) |
| 7 | **`OD-S6-COMBO19-ANCHOR-01`** | **Phương án A** (neo `FD-P3-19` tại cung Mệnh + công bố rõ đoạn `3.30. Thiên Mã` và điều kiện đồng hành) | Giữ `WITHHELD` | Mở khóa **`combo_19`** (`loc_ma_giao_tri`) |
| 8 | **`OD-P2-LIEM-THAM-QUAN-LOC-01`** | **Phương án A** (`SHOWN_TOGETHER` song song có ghi nguồn rõ ràng cho va chạm hình học 100% Tỵ/Hợi giữa `J2:744` và `J2:747`) | Giữ `P2:liem_trinh:quan_loc:1` `WITHHELD` | Mở khóa **`P2:liem_trinh:quan_loc:1`** (giảm `WITHHELD` còn `8`) |
| 9 | **`OD-D4-D5-D7-PUBLIC-SURFACE-01`** | **Phương án A** (kích hoạt chỉ mục cấu trúc công khai không chấm điểm `MDC-D4-SUMMARY/1`, `MDC-D5-MENH-STRUCT/1` [vẫn khóa `D5-S2` mượn sao], `MDC-D7-ASSESS/1` + xác nhận `leapDay15`/`E-4b`) | Chỉ kích hoạt từng phần hoặc giữ riêng tư M6/M7 | Mở khóa chỉ mục tổng hợp cấu trúc 7 chủ đề, cấu trúc Vô Chính Diệu không mượn sao và đánh giá cấu trúc vận hạn công khai |

---

## Cổng 3 — Tùy Chọn Phase 6B & Các Khóa Không Ủy Quyền

- **Wave 2 `F5-S1` (`CSI-v1-tu_vi-menh-17` / `J2:135`):** Bộ chuyển đổi cô lập đã kiểm chứng xong ở PR `#1111`; việc mở khóa `CSI-v1-tu_vi-menh-17` vẫn chờ quyết định `DSP-10` / `RU.ERSHA` (định danh `二殺`) và khung Rule G tuổi thọ.
- **3 ô Chính Tinh J1 (`MDC-CT13-06-J1/1` ở PR `#1111`):** Chỉ kích hoạt nếu Owner chọn `OD-CT13-06` Phương án B (mở rộng nguồn Quyển 1) + chốt định danh `刑/囚` (`that_sat:dien_trach`), `暗殺` (`tham_lang:tat_ach`), và chụp bản nguồn đầy đủ `問天梁星所主若何？` (`thien_luong:tat_ach`). 2 ô `that_sat:tai_bach` & `thien_luong:phuc_duc` và toàn bộ 34 ô Phụ Tinh (khóa `OD-SRC-TB-01`) tiếp tục giữ nguyên `derived_rule`.
- **Ranh giới ngoài hệ thống giữ nguyên khóa:** `GATE-PLATE-NAJ-03` (cần giám định bản chụp cổ), `OD-RIGHTS-WIKISOURCE-02`, `OD-SRC-TB-01`, `sourceAuthentication: UNRESOLVED`, `rights: UNRESOLVED`, và `Docker` / `M0` / `M1` (`DEFERRED`).

---

## Mẫu Câu Phê Duyệt Ngắn Gọn Cho Owner (Copy-Paste Vào GitHub Issue / PR Comment)

```text
[Owner Decision — Phase 5D.1 F12 & Phase 6A Scope-006]
1. F12 Provenance: Tôi đã đối chiếu mẫu transcript cục bộ Antigravity với bảng biên nhận 12 báo cáo (10 báo cáo PR #1109 + 2 báo cáo +r1 PR #1112), chấp nhận khai báo `apiRequestId: NOT_EXPOSED_BY_ANTIGRAVITY_HOST_RUNTIME` theo RELEASE_GOVERNANCE_V2 §6.3/§7 & OD-REV-DEFAULT-AGY-01, và cho phép ghi sổ chính thức 12 báo cáo + áp REVISIONS-48.json + tái tạo v3-release.v1.json (1,236 -> 1,246 RELEASED).
2. Scope-006 & 9 quyết định miền: Phê duyệt các mục sau theo phương án khuyến nghị (Adoption PR A -> Base-Move PR B -> duyệt biên tập độc lập Carbon High):
   - [x] OD-DEL-CARBON-PHASE5A-01 (Scope-006 + 15 cách cục Category-B)
   - [ ] OD-S6-HOIHOP-01 (Phương án A)
   - [ ] OD-S6-PREFACE-BREAKERS-01 (Phương án A)
   - [ ] OD-S6-BARE-LOC-01 (Phương án A)
   - [ ] OD-S6-DINGGUI08-01 (Phương án A)
   - [ ] OD-S6-MULTI-SCHOOL-CONTESTED-01 (Phương án A, winner: null)
   - [ ] OD-S6-COMBO19-ANCHOR-01 (Phương án A)
   - [ ] OD-P2-LIEM-THAM-QUAN-LOC-01 (Phương án A, SHOWN_TOGETHER)
   - [ ] OD-D4-D5-D7-PUBLIC-SURFACE-01 (Phương án A)
(Mọi mục không đánh dấu giữ nguyên INERT/WITHHELD; mọi khóa OD-SRC-TB-01, GATE-PLATE-NAJ-03, OD-RIGHTS-WIKISOURCE-02, sourceAuthentication/rights UNRESOLVED, và Docker/M0/M1 DEFERRED giữ nguyên.)
```
