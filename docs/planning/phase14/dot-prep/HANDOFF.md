# Bàn giao Anti — bản chuẩn bị Phase 14 (DRAFT)

Baseline main `ae23a3541b53ac2646747794ada20e1301861f57`. Chỉ xem xét sau khi Anti đồng bộ latest accepted main, đối chiếu semantic key, giữ phần bổ sung không trùng. Không chấp thuận/đăng ký/merge/release từ tệp này.

| Draft key | Nguồn / tệp | Kiểm chứng / trạng thái | Khả năng áp dụng đo được | Còn thiếu / điều kiện nhận | Tiếp nhận |
|---|---|---|---|---|---|
| A.TB.DN-M-ONLY | J2:637, [A](A-thai-duong.md) | 8 released digests tổng A, source spans; NEEDS_DOMAIN_DECISION | UNKNOWN | Chính xác M-only và 10 giờ trung gian; không mở rộng quy tắc | Anti domain |
| A.NB.ADVERSE-TAIL | J2:715, [A](A-thai-duong.md) | DRAFT, NEEDS_DOMAIN_DECISION | UNKNOWN | Vế âm, phạm vi quan hệ/quantifier cần giải quyết; giữ nhánh cũ; nguồn/quyền chưa xác thực | Anti domain/editorial |
| B.TL.TB.MV-SOLO | J2:645, [B](B-coverage.md) | DUPLICATE / NEEDS_DOMAIN_DECISION | 2 Tier1-empty historical flags, 1F | Đối chiếu successor Phase13 sau merge, BR-MV-PAIR chính xác và loại trừ | Anti domain |
| B.CM.DI.INTENSIFY | J2:697, [B](B-coverage.md) | DRAFT, DUPLICATE pending reconcile | 2 major-empty / 4 weak historical flags | Cohost, group, tail scope; không cấp bản trùng | Anti domain |
| B.TL.PT.M-TIME | J2:586, [B](B-coverage.md) | DRAFT NEEDS_DOMAIN_DECISION | 1 weak male historical flag | Only-miếu, source male perspective, không suy cho nữ | Anti domain/editorial |
| C-TS-TT-scope | J2:621, [C](C-three-cell-source-audit.md) | NEEDS_DOMAIN_DECISION, 3 existing released | 2 major-empty historical flags trùng B | Exactly peer scope, no duplicate prose | Anti domain |
| C-TL-TB-fall | J2:649, [C](C-three-cell-source-audit.md) | DRAFT NEEDS_DOMAIN_DECISION | Same 2 major-empty flags; UNKNOWN gain | Hãm tại Thân và Thiên Đồng cohost, preserve positive peer separately | Anti domain/editorial |
| C-VK-TA-gaps | J2:668, [C](C-three-cell-source-audit.md) | NEEDS_SOURCE | UNKNOWN | J2 brightness no hãm seat; need source/authority for hãm + four malefics and Phủ/Phá pairs | Anti research |
| D.TET.PRIORITY | 13A archive, [D](D-tet2027-priority.md) | 338 groups join, protocol 6/6 PASS; READY_FOR_ANTI (phân tích) | 2 major-empty (1F), 7 weak (3F) lịch sử flags, không phải gain | Thử đúng rule sau khi có authority, paired comparator khi released | Anti integration |

Tài liệu nguồn không được phân phối, receipt riêng, dữ liệu cá nhân và sealed data không nằm trong gói. Không gán thẩm quyền hoặc giả định quyền đã xác minh. Các review ở đây là kiểm tra kỹ thuật/fidelity độc lập của draft; không phải QA/Editorial chính thức.

Cần ưu tiên Tết: Tham Lang/Tài Bạch (hai Tier1-empty historical flags), Cự Môn/Di + Thất Sát/Tử + Thiên Lương/Tài (cùng 2 major-empty groups, không cộng trùng), Phu Thê thiếu coverage sâu, Thân host Tài không Tier1A. Tất cả gain thật UNKNOWN.

Batch 1: independent evidence/fidelity review (A SHA e5bd210a532acd45b19b093137cfdf257c75b4a7699af0e46b8756ae1298c6e5; D a95b4fe09b0e24dc06c89f5a956ba3694b3acdfc0c7672f4b6b2603f09982a44) không có finding chặn push draft. A thực chạy 15/15 control hàm độ sáng/ngày đêm: 12 branch, giờ thiếu, 2 M-only disagreement; không phải chart witnesses. D independent join khớp toàn bộ overlap. Review không phải domain/QA/editorial.

Batch 2: B độc lập phát hiện thiếu qualifier nam lịch sử J2:586, đã sửa (SHA de25ecca1f893f5c977db1d9006b6f9054d3e279f7f0fa5b46f103278eb86546); C sửa digest :2, reviewer cuối SHA 6262b42b478841b46fc85c5bed04a61e586286b09676882808bad16270554d2f, không finding chặn draft. B/C 21/21 released digests; giữ authorial source/rights UNRESOLVED. Node22 targeted p2PalaceBrightness trước thiếu ajv; cài dependency từ cache riêng, chạy lại đúng test 14/14 PASS (2.428s), không phải test rule mới/chart witness. Không mở rộng authority.


## Batch 3 — 7 ô còn lại

| Draft key | Nguồn / tệp | Kiểm chứng / trạng thái | Khả năng áp dụng | Còn thiếu / điều kiện nhận | Tiếp nhận |
|---|---|---|---|---|---|
| A2.HD.THAML.SIX | J2:562, [A2](A2-top15.md) | DRAFT NEEDS_DOMAIN_DECISION | 4 weak (3F) flags lịch sử | Quantifier và host geometry của vế âm sáu sát | Anti domain/editorial |
| A2 Thiên Đồng/Tài | J2:640,644, [A2](A2-top15.md) | NO_CHANGE / NEEDS_DOMAIN_DECISION | 3 male major-empty flags, union overlap | All 4 clauses authored; peer tail/reciprocal scope, không copy bài Thái Âm | Anti domain |
| B2.TL.DT.MV-SOLO | J2:775,772, [B2](B2-remaining.md) | DUPLICATE / NEEDS_SOURCE | 2 male major-empty flags, union overlap | BR-MV pair planned; disputed character read, reciprocal Liêm conflict | Anti research/domain |
| B2.TL.DT.HL-TAIL | J2:775, [B2](B2-remaining.md) | DRAFT NEEDS_DOMAIN_DECISION | UNKNOWN | Hỏa/Linh group and exact scope, mixed outcomes not netted | Anti domain/editorial |
| B2.TV.HD.HOSTS | J2:554,562, [B2](B2-remaining.md) | NO_CHANGE / NEEDS_SOURCE | UNKNOWN | Direct Tử Vi/Thất Sát quote absent, tail scope and reciprocal counts | Anti research |
| C2-TS-M-stem-seat | J2 Mệnh, [C2](C2-top15.md) | DRAFT NEEDS_DOMAIN_DECISION (existing research unit) | 1 male Tier1-empty flag already counted in B | D8 EX-DOMAIN sentence-arm decision (:08a, :16a), do not allocate duplicate | Anti domain |
| C2-TL-TT-ziwei | J2:616,274, [C2](C2-top15.md) + [witness](C2-witness.md) | READY_FOR_ANTI only review; actual structural 432 cast / 4 controls | UNKNOWN; live query BLOCKED at authority boot | Clean actual positive, source/rights, exact CT13/P2-SETS applicability, independent QA/editorial | Anti research/domain/engineering |
| C2-PQ-TB-tail-scope | J2, [C2](C2-top15.md) | NEEDS_DOMAIN_DECISION / NO_CHANGE | 4 weak flags (2F) | All seven clauses authored; tail overlap scope | Anti domain |

Review E độc lập đã kiểm tra 56/56 existing exact-cell RELEASED digests và tất cả 6 lane files. Findings B male qualifier, B2 reciprocal locator 772, C malformed digest, C2 sibling authority đã sửa; whitespace-only sau review, không phát sinh claim. D all15 union independent confirmed: major 4/1F/8 inputs, Tier1 2/1F/4, weak 15/8F/20, union 19/9F/28; no host flags. C2 witness note independent check method and no personal data; thêm công thức synthetic reproducibility. Không có official editorial/QA/domain decision. 8 drafts, chỉ C2-TL-TT-ziwei đủ chuẩn đưa Anti vào vòng xét; chưa đủ release hoặc serve.

## Năm việc Anti nên làm trước (không tự mở Phase14)

1. **B.TL.TB.MV-SOLO:** reconcile successor đã có của Phase13 vì cả hai Tier1-empty historical group flags, xác định exact [M,V], cohost/peer/exclusion. Không tạo bản thứ hai.
2. **C2-TL-TT-ziwei:** vế J2:616 chưa có direct card; xác minh nguồn, quyền áp dụng CT13 và local group, phục hồi authority boot trên main, tìm clean eligible witness (432 search chưa có), review chính thức. Đây là gói mới rõ nhất, không phải cải thiện Tết đã đo.
3. **B.CM.DI.INTENSIFY / C-TL-TB-fall / C-TS-TT-scope:** cùng 2 empty-major nhóm, 1 nữ; reconcile B Phase13 candidate, chỉ mở exact negative/host source limbs khi đủ domain, không cộng 3 lần. Thiên Đồng/Tài và Tham Lang/Điền thêm 2 nhóm nam hợp nhất, chỉ xét source conflict thực.
4. **A day/night and B2/A2 unresolved clauses:** 2 ô Thái Dương volume lớn; giữ 10 giờ trung gian, M-only unresolved; phân xử adverse-tail quantifier, source scope và reciprocal polarity trước authoring/encoding tiếp. Phu Thê near-miss cần giữ lời lịch sử từ góc nhìn nam, không tự thêm gender predicate.
5. **Coverage after integration:** recheck latest main semantic keys vs this baseline, validate actual authoritative boot, use paired 624+96 manifest and comparator, female 169+male 169 and separate Thân overlay. 7 female major-empty not flagged, no top15 flag at thiếu Thân host; cân nhắc các ô backlog D có chứng cứ, không hardcode cohort. Chỉ tính gain khi actually released/served, giữ zero regression; không mở holdout trong đợt bàn giao này.

Không chuyển draft này thành candidate hoặc approvals; nguồn xác thực/quyền unverified, không phân phối source text, không sửa runtime/registry/release. Root integration là một writer duy nhất, nhánh riêng chỉ dùng latest accepted main; không phụ thuộc PR Phase13 chưa merge.

## Batch 4 — thực nghiệm bổ sung, accepted main không đổi

- [F-female-major-empty.md](F-female-major-empty.md) + [matrix](F-female-gap-matrix.json): 8 nữ major-empty lịch sử (14 inputs), 7 residual (12 inputs) sau top15. Live runtime ready 1593; 168 selections COMPLETE, 78 NOT_EVALUABLE / 88 NO_APPLICABLE / 2 released-with-undetermined, 0 clean. Không đủ source direct Phủ–Vũ Huynh (F01/02/03/05), exact Phủ/Huynh :2 opposite/peer scope F07, Phủ/Quan :4 M-only+peer F04, Tử Vi/Quan :3 peer F06. Không suy raw brightness B thành source M, không gán runtime bug.
- [G-than-phuthe-coverage.md](G-than-phuthe-coverage.md) + [matrix](G-than-phuthe-matrix.json): 364 actual structural casts /195 reporting groups, 0 paired mismatch; 52 Thân/Tài groups no historical Tier1A, 169 nữ Phu roster; all8 female-empty Phu Tier3. G historical target union 87/166 (61F/26M), overlaps all F; không cộng lại. Current live selection ngoài F and candidate eligibility UNKNOWN.
- Tách source availability, existing released, condition/authority, structure, live evaluation and actually served. F source/authority blockers require exact existing contract or permitted direct source. VCD không được suy thành host sao ngoài cung. Đọc H/J2 ở batch kế tiếp, không tạo prose trùng để tăng số lượng.


## Batch 5 — tám ô mới và J2:616

[H-source-expansion.md](H-source-expansion.md) + [H-witness-matrix.json](H-witness-matrix.json) index đủ 8 local semantic packages. 33/33 existing released exact joins, all rights/auth UNRESOLVED; 0 exact-cell withheld, 0 new standalone prose (2 direct host-source gaps; rest existing source limbs or exact authority unresolved). Keep all prior 8 drafts intact. **Don't duplicate** J2:560/745/738/582/648/636/646–647 existing records or reciprocal host. J2:633–661 has no direct Thất Sát/Tài host. See source-pinned condition/exclusion, proposed witnesses and acceptance per H.

[I-j2616-investigation.md](I-j2616-investigation.md) + [I-j2616-witnesses.json](I-j2616-witnesses.json) supersede *next-action* of historic C2 no-clear/boot-fail, not overwrite evidence: 696 new valid cases (10 pair, 2 search-proxy-clear), B:84 female structural positive Mão, B:10 female local Địa Không negative. No new rule evaluation. Existing runtime 1593 ready, [] diagnostics, two live queries 0/no_applicable. Root cause prior boot: EROFS temporary private Git config in existing adapter, not engine/accepted-base defect; allowed temp-write execution resolved, no production fix proposed. Exact new-unit CT13/P2-SETS admission, source rights/auth, official independent review and positive/negative/near-miss runtime acceptance still needed; same source references and semantic key C2-TL-TT-ziwei, no duplicate. Keep no Dậu reachability claim; finite search.

Combined historical union: 23 audited cells, 89 released exact joins, 8 draft prose unchanged; 30 distinct flags (16F/14M/46 inputs), vs 19/9F/28 before; +11 unique (7F/4M/18 inputs). All 15 major-empty flags now intersect 23 cells, all8 females; both Tier1-empty and 15 weak unchanged. G union 87/166 not additive. Actual source-ready new groups 0, actual gain NOT_MEASURED, no positive official eligibility.
