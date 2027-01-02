# Phase 14 — Dot research & authoring preparation (DRAFT)

Đợt chuẩn bị độc lập do Owner giao ngày 02/01/2027, không phải mở Phase 14 chính thức. Main đã merge ở lúc bắt đầu: `ae23a3541b53ac2646747794ada20e1301861f57` (tree `e9b78f818024c19b41095204e4b951a69ff7f6e1`). Branch riêng `dot/p14-knowledge-prep`; không dùng nhánh hoặc kết quả chưa merge của Anti, không tích hợp/merge PR này. Tất cả đề xuất chỉ nằm ở đây; không cấp ID thật, không đổi ledger, authority, runtime hay release.

## Triage theo bằng chứng

[Báo cáo 13A](../../../engineering/release-preparation/phase13a-baseline-and-measurement/PHASE13A_BASELINE_AND_MEASUREMENT_REPORT.md) tại main ghi baseline lịch sử Phase 12 `78bac5be`: 218.130/700.000 major placements NOT_EVALUABLE (31,16%), 1.676/50.000 inputs empty-major, 25 empty Tier1. Các vị trí not_evaluable có thể do thiếu operand, source scope, peer/brightness authority hoặc nhánh chưa có bài; không chuyển mọi UNKNOWN sang MATCH. 8 ô đầu là thứ tự ưu tiên Owner, không phải số lá số phân biệt hoặc kế hoạch cam kết tăng release.

| Ô sao–cung | 50k slots lịch sử | Lane | Nguồn/gói | Trạng thái hiện tại |
|---|---:|---|---|---|
| Thái Dương / Tài Bạch | 3821 | A | J2:637 | NEEDS_DOMAIN_DECISION |
| Thái Dương / Nô Bộc | 3642 | A | J2:715 | NEEDS_DOMAIN_DECISION |
| Cự Môn / Thiên Di | 3016 | B | J2:697 | DUPLICATE / NEEDS_DOMAIN_DECISION |
| Tham Lang / Tài Bạch | 3003 | B | J2:645 | DUPLICATE / NEEDS_DOMAIN_DECISION, ưu tiên Tết |
| Tham Lang / Phu Thê | 2788 | B | J2:586 | NEEDS_DOMAIN_DECISION |
| Thất Sát / Tử Tức | 2868 | C | J2:621 | NEEDS_DOMAIN_DECISION |
| Thiên Lương / Tài Bạch | 2826 | C | J2:649 | NEEDS_DOMAIN_DECISION |
| Vũ Khúc / Tật Ách | 2741 | C | J2:668 | NEEDS_SOURCE |
| Tết development, nữ, Thân, 4 cung | 624 + 96 controls | D | [D-tet2027-priority.md](D-tet2027-priority.md) | READY_FOR_ANTI phân tích, không release |

D kiểm tra 338 reporting groups (312 canonical keys), 169 nữ +169 nam, 15 major-empty (8 nữ), 2 Tier1-empty. Union historical flags A–C: 2 major-empty groups (1 nữ) và 7 weak groups (3 nữ; gồm cả hai Tier1-empty); không cộng trùng và không mặc định các đề xuất mới có thể match. Thân là overlay. Chỉ xác nhận gain sau paired compare trên bản đã thực sự release.

A: [A-thai-duong.md](A-thai-duong.md) — 8 released cards vẫn nguyên vẹn, M-only và giờ trung gian chưa đủ authority; vế bất lợi Nô Bộc chưa có kết quả âm độc lập nhưng scope/quantifier chưa xác định. Không nhân bản bài cũ để tăng độ phủ. Xem điều kiện và witness đề xuất trong gói.

B: [B-coverage.md](B-coverage.md) — 9 released cards, 2 conditional prose drafts (Cự Môn có nguy cơ trùng Phase13). C: [C-three-cell-source-audit.md](C-three-cell-source-audit.md) — 12 released cards, 1 conditional negative draft Thiên Lương/Tài, giữ xung đột cohost. Batch 1–2: 8 ô, 29 released cards, 4 bài DRAFT. Các batch đã được review độc lập; không claim gain.

B3 native 2.9.9: worktree isolated PASS, research-only plan v2/8 units PLAN_OK, 6 baseline/source/policy files EVIDENCE_FRESH; run riêng không đụng state Phase13. Review độc lập theo từng batch; B3 review không thay QA/editorial. Không chạy full suite, benchmark 50k, Docker, holdout, không claim runtime gain.

Chi tiết bàn giao xem [HANDOFF.md](HANDOFF.md).


## Bảy ô còn lại trong top 15

| Ô | 50k slots lịch sử | Lane | Gói / trạng thái |
|---|---:|---|---|
| Tham Lang / Huynh Đệ | 2691 | A2 | [A2](A2-top15.md), NEEDS_DOMAIN_DECISION |
| Thiên Đồng / Tài Bạch | 2596 | A2 | [A2](A2-top15.md), NO_CHANGE / NEEDS_DOMAIN_DECISION |
| Thất Sát / Mệnh | 2580 | C2 | [C2](C2-top15.md), NEEDS_DOMAIN_DECISION, reuse research unit |
| Tham Lang / Tử Tức | 2514 | C2 | [C2](C2-top15.md), READY_FOR_ANTI review only |
| Phá Quân / Tài Bạch | 2483 | C2 | [C2](C2-top15.md), NEEDS_DOMAIN_DECISION |
| Tham Lang / Điền Trạch | 2437 | B2 | [B2](B2-remaining.md), NEEDS_SOURCE / NEEDS_DOMAIN_DECISION |
| Tử Vi / Huynh Đệ | 2399 | B2 | [B2](B2-remaining.md), NO_CHANGE / NEEDS_SOURCE |

**Census cuối:** 15/15 ô, 56/56 exact existing released cards, 0 exact-cell artifact WITHHELD (các nghiên cứu chưa đăng ký không phải released/withheld), 8 bài dự thảo có vế nguồn (1 có nguy cơ trùng Phase13; 1 viết prose cho unit nghiên cứu cũ). Chỉ 1 gói Tham Lang/Tử Tức + Tử Vi tại Mão/Dậu có thể giao Anti xét tiếp; quyền nguồn/nguồn xác thực vẫn UNRESOLVED, chưa có review/approval chính thức, không có gói đủ điều kiện release. Các ô khác phải giữ nguyên phần chưa quyết định.

Top15 historical Tết flags (đối chiếu đúng 338 reporting groups, không cộng control):
- 4/15 major-empty groups (1 nữ, 8 inputs), tăng 2 nam so với union tám ô đầu; 2/2 Tier1-empty (1 nữ, 4 inputs), không thêm nhóm.
- 15/20 weak groups (8 nữ, 20 inputs), tăng 8 nhóm (5 nữ, 10 inputs) so với tám ô đầu. Tier1-empty nằm trong weak.
- Union toàn bộ ba inventory: 19 nhóm (9 nữ, 28 inputs), không đánh dấu chúng được cải thiện. Không flag nào trong 15 ô trùng cung an Thân còn thiếu Tier1. 7/8 nữ major-empty chưa có cờ từ top15, xem ưu tiên backlog D cho Anti. Applicability/gain UNKNOWN.

Kiểm tra kỹ thuật thực chạy: 15/15 pure day/night controls, 14/14 p2PalaceBrightness sau restore dependencies, 6/6 Tet protocol; 432/432 bounded synthetic development casts, 4 witness cấu trúc; chưa có positive sạch, thử query live gặp AUTHORITY_V1_UNAVAILABLE (BLOCKED). Không biến no_applicable lúc boot lỗi thành kết quả. Xem [C2-witness](C2-witness.md). Independent reviewer đối chiếu toàn bộ 56 content digests, các source spans và D union; review kỹ thuật/fidelity không phải QA/editorial. Không chạy sealed holdout hoặc large benchmark.

**Trạng thái bàn giao:** một draft PR riêng, không merge. Khi Phase13 vào main, so lại từng semantic key/digest, chỉ giữ delta mới. Không thay thế kế hoạch/CI/authority của Anti.

## Batch 4–6 — Owner assignment bổ sung ngày 02/01/2027

Tiếp tục cùng Draft #1212 từ `c08a61f55a6b1a9b60d77b58730c5fd6443c8f98`; accepted main vẫn `ae23a3541b53ac2646747794ada20e1301861f57`. Không audit lại 15 ô hoặc đụng Phase13. Native B3 v2.9.9 worktree isolated, plan v3/13 PLAN_OK (append 5 units, 8 cũ giữ fingerprint), 6 evidence inputs FRESH; đây là structural gate, không phải domain/QA/editorial/release.

| Task | Owner lane | Dependency | Status | Evidence / verification | Blocker | Commit reference |
|---|---|---|---|---|---|---|
| A01–A09/U009 | A | accepted main | DONE nghiên cứu | [F](F-female-major-empty.md), [matrix](F-female-gap-matrix.json), 12 cast, 168 COMPLETE selection, 7 nhóm | 7 nhóm vẫn no clean; source/authority | Batch4 commit, see PR |
| B01–B09/U010 | B | accepted main, join A | DONE nghiên cứu | [G](G-than-phuthe-coverage.md), [matrix](G-than-phuthe-matrix.json), 364 cast/195 groups, 11 source spans | Current per-group trace ngoài F UNKNOWN; source/authority | Batch4 commit, see PR |
| C01–C09/U011 | C | A/B incremental | DONE nghiên cứu, 8/8 | [H](H-source-expansion.md), [witness matrix](H-witness-matrix.json), 33 exact released digests | 2 direct source gaps; other clauses existing/authority | Batch5 commit, see PR |
| D01–D08/U012 | D | C2 witness | DONE điều tra | [I](I-j2616-investigation.md), [witnesses](I-j2616-witnesses.json), 696 cases, 2 search-proxy-clear, actual boot ready | candidate/authority absent, not verified eligibility | Batch5 commit, see PR |
| E01–E18/U013 | E | incremental A–D | DONE independent technical review | [J](J-independent-review.md): 2 medium, 1 low fixed, 0 outstanding | no official domain/QA/editorial | Batch6 final handoff |

Kết quả Batch4: historical **8** nữ major-empty/14 inputs, không phải 9; top15 đánh dấu 1/2 inputs, residual 7/12. Đã cast đúng 12 input trong 7 nhóm, 168/168 live selection COMPLETE, runtime ready 1593, no diagnostics; 78 NOT_EVALUABLE, 88 NO_APPLICABLE, 2 released có undetermined peers (không clean), 0 clean. Mỗi triage unit vẫn tồn tại và undetermined, no runtime defect proven. Ba ô ngoài top15 Phủ/Huynh, Phủ/Quan, Tử Vi/Quan phủ cờ lịch sử 7/7 residual, không phải 7 nhóm đủ điều kiện.

G: 52 groups/104 inputs Thân/Tài lịch sử không Tier1A; toàn bộ 169 nữ + 26 nam host Tài đã kiểm geometry (364 raw inputs), không lặp full 624. Nữ Phu 28 VCD, 85 solo, 56 pair; 8 nữ major-empty đều Phu Tier3. Historical target gap union G 87 groups/166 inputs (61F/26M), bao gồm F, không cộng lại. Per-group runtime/prose-depth bên ngoài F chưa đo; không biến geometry thành statistical gain.


### Batch 5 — source & witness expansion

H: 8/8 ô ngoài top15, 33/33 exact released artifact-to-ledger digests, 0 exact-cell withheld, auth/rights UNRESOLVED. Hai gap direct source: Thất Sát/Tài solo và Phủ–Vũ/Huynh (exact host clause). Các nhánh còn lại đã có record hoặc thiếu authority scope/peer/brightness; **0 prose mới** có thể author độc lập mà không trùng hoặc suy nguồn. Total distinct research cells 23, 89 exact existing released digest joins, 8 historical DRAFT prose giữ nguyên. Định lượng theo group không cộng occupancy thành eligibility.

I: 696 new valid synthetic casts, 10 structural pairs, 2 proxy-clear; positive structural B:84 nữ Mão, negative B:10 nữ local Địa Không. No Dậu found in bounded grids; không khẳng định bất khả thi. Boot trước lỗi do temporary directory EROFS của `oa1-adapter.mjs configDir()`, được giải quyết trong phạm vi temp-write chính đáng, không sửa trust/engine. Genuine existing runtime 1593 ready diagnostics[], two B:84/B:10 actual NO_APPLICABLE/0 served; new rule absent, not positive/negative evaluation under new rule. Supersedes earlier C2 boot/no clean next action, keeps historic 432 evidence unchanged. Exact source/predicate/rights/authority and independent official reviews still required.

Historical union top15 + H8 (same archive, actual group key set union, no raw ID):
| Historical population | Batch1–3 flags (F, raw inputs) | H8 flags (F, inputs) | Increment non-overlap (F, inputs) | Combined (F, inputs) |
|---|---:|---:|---:|---:|
| Major-empty | 4 (1,8) | 11 (7,18) | 11 (7,18) | 15/15 (8,26) |
| Tier1-empty | 2 (1,4) | 0 | 0 | 2/2 (1,4) |
| Weak | 15 (8,20) | 2 (1,4) | 0 | 15/20 (8,20) |
| Unique union | 19 (9,28) | 13 (8,22) | 11 (7,18) | 30 (16,46) |

**Mọi số trên là historical flags, không phải verified eligibility hay actual gain.** Tier1-empty ⊂ weak. G 87 group/166 tập mục tiêu historical riêng, không cộng với union 30. Current F 7/7 still no clean, source-ready new groups 0, true coverage gain NOT_MEASURED.


### Batch 6 — handoff và review

[J-independent-review.md](J-independent-review.md) nêu exact reviewed digest, findings root cause/remediation, E01–E18 scope, combined metrics. F/G/H/I và index được review độc lập, 0 critical/high, 2 medium +1 low fixed. Bốn lane đã trả kết quả; không còn task độc lập khả thi theo phạm vi 8 cells và bounded witness. No actual gains. Accepted origin/main vẫn ae23a354 sau Batch5, reconcile semantic keys với accepted post-Phase13 trước tích hợp, không chờ Anti hoặc tự mở Phase14. Final SHA is verified in PR (self-referential commit not embedded in file).
