# Human expert review queue

Nothing in B3 has been verified by a human expert. All 63 formations and all 14 claims are `expertVerified: false`, and every W1 reading is AI-only.

This queue lists what needs a human, in priority order. No item is marked done by this packet.

| ID | Priority | Task | Expertise | Inputs | Unblocks |
| --- | --- | --- | --- | --- | --- |
| HQ-01 | 1 | Paleographic re-read of the W1 regions. Covers the PR #81 list (R02–R10, R13–R21, R27, R28, R32, R33; glyphs 使/便, 太/大, 繈/襁, 胥/吏) plus 冊2 frame 11 (財帛 order 天梁/天相; 勞心力/勞心用力; 發財不少/不多) and frames 10 and 12 (section starts not yet read). | classical Chinese, Ming woodblock print | NAJ IIIF images (URLs in `vietnamese-source-verification/EVIDENCE_MANIFEST.json` and `independent-source-research-claude/witness-image-manifest.json`) | B4D09, B8D17, B19D19, B19D20; FKA-MAJ-005/006 |
| HQ-02 | 2 | Judge whether the modern iztro temporal profile (đại hạn, stem, mutagen, tiểu hạn) is acceptable for any public use | Tử Vi practitioner and teacher | `fortune/modern-*` packets | FKA-TMP-002…004 |
| HQ-03 | 2 | Confirm that W1 has no own entry for 七殺 in 財帛 (frame 11) and 田宅 (frames 22–23), or for 貪狼 in 疾厄 (frame 13) | classical Chinese | the same NAJ images; EVIDENCE_COMPLETION_LOG | FKA-MAJ-001…003 |
| HQ-04 | 3 | T1 p.88 places "Cự, Cơ đồng cung" at Dần, which is structurally impossible. Check the T1 2012 (NXB Thời Đại) and 2017 editions to see whether the reading is stable. | Vietnamese Tử Vi literature | registered editions `tan-bien-nxb-thoi-dai-2012`, `tan-bien-archive-2017-multipart` | FKA-STR-001 |
| HQ-05 | 3 | Expert verification of the 14 approved, release-withheld claims, with a release recommendation | Tử Vi practitioner plus classical Chinese | `interpretation-claims.json`, `interpretation-decisions/` | FKA-MET-003 |
| HQ-06 | 3 | Find an independent copy of V1 with a colophon (year, publisher) | bibliographic | the V1 title page (Ngân Hà Thư Xã) | FKA-SRC-003; H-01 |
| HQ-07 | 4 | Acquire a paginated Hàm Số print and the Tổng Hợp / Nghiệm Lý texts | access | registry entries | FKA-SRC-005/006; B4D10, B5D11, B5D13 |
| HQ-08 | 4 | Policy question: should B3 ever adopt a default brightness table, or stay source-scoped? | domain lead | MAJOR_STAR_AUDIT §5; B4D03, B4D08, B10D18 | brightness disputes |
| HQ-09 | 4 | Formation contradictions needing judgment, below | Tử Vi practitioner | FORMATION_AUDIT | formation conflicts |
| HQ-10 | 5 | Formation identity questions, below | Tử Vi literature | FORMATION_AUDIT | runtime naming |

Formation contradictions (HQ-09):
- combo_13 Tham Hỏa: T1 Tứ Mộ vs V1 Mão.
- combo_29 Phong Lưu Thái Trượng: V1 gives two readings, one structurally impossible.
- combo_30 Tàng Huy vs Tàng Hung: V1 requires Cự Môn.
- combo_20 Liêm phú: Dần vs Mùi.
- combo_39 Thọ tinh: Ngọ vs four branches.
- combo_22: meaning of "Hình Kỵ".

Formation identity questions (HQ-10):
- combo_31: is "Chiết Xỉ" a corruption of "chiết sí"?
- combo_35: Thiên Ất Củng Mệnh vs Tọa Quý Hướng Quý.
- combo_42: Tài Ấn Giao Trì vs Tài Ấn Giáp Lộc.
- combo_52: Lưỡng Trùng Thiên Mã vs Lưỡng Trùng Hoa Cái.
- combo_53: is Cát Xứ Tàng Hung attested anywhere?

Rules for reviewers:
1. Record what the text says. Do not decide what it "should" say.
2. Do not correct historical text on the basis of AI agreement or structural arithmetic.
3. A review result enters B3 only through the established decision process. It never enters by editing this queue.
