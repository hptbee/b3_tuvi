# Sources: actually read, dependency matrix, and leads

All access dates are 2026-10-18. Local research-only copies were read in a scratch directory and are **not** stored in B3. File hashes are given so another reviewer can confirm they are reading the same artifact. Quotations in this packet are short, bounded excerpts for comparison.

Access-level labels are local to this packet:
- **FULL_TEXT_READ** — the relevant sections were read from a full copy.
- **SNIPPET_ONLY** — publisher-preview search snippets only.
- **PARTIAL_CONTEXT** — part of a work, without pagination.
- **BIBLIOGRAPHIC_LEAD_ONLY** — catalogue or retailer data, no governing text.

## Sources actually read

| ID | Work | Author / translator | Edition actually read | Relevant pages (PDF page) | Access | Classification |
| --- | --- | --- | --- | --- | --- | --- |
| W1 | 新鋟希夷陳先生紫微斗數全書 (7 卷) | attributed 陳希夷; 潘希尹補輯, 楊一宇忝閱, 書林葆和堂 | Ming print, 內閣文庫 子060-0001, IIIF images (see the [W1 manifest](../independent-source-research-claude/witness-image-manifest.json) plus the extra region in [EVIDENCE_MANIFEST.json](EVIDENCE_MANIFEST.json)) | 冊1 f.19–20, 95–96; 冊2 f.5–6, 12, 19–24 | FULL_TEXT_READ (images) | Historical Chinese witness |
| W2 | 紫微斗數全書, digital | — | B3 iztro pin `2f00e2ab0c80` plus Wikisource 卷二 rev 1963110 | 卷二 九官祿, 妻妾, 疾厄, 田宅, 福德; 天同 prose; Q&A | FULL_TEXT_READ | Later recension, digital transcription |
| V1 | Tử Vi Đẩu Số Toàn Thư | "Hi Di Trần Đoàn"; **Vũ Tài Lục** dịch và bình chú | PDF from docsach.edu.vn (`file.docsach.edu.vn/pdf/tu-vi-dau-so-toan-thu-1772701327.pdf`), 170 pp., VNI-encoded text layer, SHA-256 `38ca2325340ff7cf55e1165edc07d1fc1d64c83f69bd0c89a27d08f6e122641b`. Running head "TỬ VI ĐẨU SỐ TÒAN THƯ – Vũ Tài Lục". Title page (p.1): "NGÂN – HÀ THƯ – XÃ XUẤT – BẢN". No year in the file; 1973 (docsach) and c.1972 (retailer) are **unverified**. | 1–2 (title, Lời Tác Giả), 14–15, 27–28 (Thiên Đồng Q&A and brightness list), 56, 78–79 (Quan Lộc), 82 (Phu Thê), 83–84 (Phúc Đức), 88–89 (Điền Trạch), 90 (Tật Ách), 100, 154 | FULL_TEXT_READ of those sections | **Vietnamese translation with commentary** of a Taiwan printing of the Quanshu |
| V2 | Tử Vi Đẩu Số Toàn Thư | listed "Trần Đoàn, Lâm Canh Phàm, StreetLib"; người dịch **Đan Long**; cộng tác Đại đức Thích Minh Nghiêm | NXB Thời Đại, 600 tr., Google Books `id=1hHYEAAAQBAJ` | TOC page; 6 in-book search snippets (no page numbers shown) | SNIPPET_ONLY | **Contains V1's Vietnamese text in all sampled passages** (see the dependency matrix) |
| T1 | Tử Vi Đẩu Số Tân Biên | **Vân Đằng Thái Thứ Lang** | Re-typeset digital edition, cover "SÀI GÒN - 1956", 277 pp., `tuvithuchanh.com/wp-content/uploads/2022/11/Tu-vi-dau-so.pdf`, SHA-256 `941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458`. **Matches B3 registry edition `tan-bien-retypeset-277-cover-1956`.** | 2–3 (mục lục), 62 (Mệnh/Đồng), 74 (Mệnh/Cơ), 150–153 (Điền Trạch), 158–160 (Quan Lộc), 181–184 (Tật Ách), 208–213 (Thê Thiếp) | FULL_TEXT_READ of those sections | **Vietnamese authored system**; reuses some classical content, reorganised by branch and cohost |
| H1 | Tử Vi Hàm Số | **Nguyễn Phát Lộc** (per page title) | Web reader `tuvi.xemtuong.net/show.php?id=tu_vi_ham_so`, which calls itself "bản trích lọc trong cuốn Tử vi hàm số", HTML SHA-256 `341752ded9e85a7056e6c7d9f399d791cf201fae78494775166bc6c6d0e78a85`. No pagination, no edition statement. | Thiên Cơ: "3. Ý NGHĨA BỆNH LÝ", "h) Ở ĐIỀN", "i) Ở PHÚC"; the "Cự Tang Hỏa Linh" and "Sát Liêm Hỏa" lines | PARTIAL_CONTEXT | Vietnamese authored star dictionary; **explicitly relays Thái Thứ Lang** in the Thiên Cơ pathology/physiognomy items |

## Edition and dependency matrix

| Relation | Evidence | Conclusion |
| --- | --- | --- |
| V1 → Chinese base | V1 p.1: «đại bộ phận dịch từ tập "Tử Vi đẩu số toàn thư" … do La Hồng Tiên biên soạn, do nhà xuất bản Trúc Lâm Ấn Thư Cục ấn hành tại Đài Loan». p.15 describes a 4-tập arrangement. | V1 translates a **Taiwan 竹林書局-family printing**, not W1. The Chinese text is **not reproduced** in V1. Some Hán-Việt is quoted in parentheses, e.g. "(kiến Dương Đà Hỏa Linh phương nghi)" at p.78. |
| V1 commentary layer | p.1: commentary drawn from named Chinese works (Tử Vi Xiến Vi, Mệnh Lý Huyền Vi, Trích Thiên Tủy, Uyên Hải Từ Bình …); p.2: Vietnamese phú from *Tử Vi Áo Bí* (Việt Viêm Tử) and *Tử Vi Thực Hành* (Dịch Lý Huyền Cơ) | Translation, commentary and quoted Vietnamese phú are separable layers. Only the "Có sao …" palace entries were used as translation evidence. |
| V2 ⊂ V1 | Six V2 snippets match V1 **verbatim**: "nhân giao tảo khí (?)" (V1 p.56), "36. Dương nhẫn Hỏa Tinh uy quyền xuất chúng", "41. Phá Liêm ngộ Hỏa tử nghiệp vô nghi" (V1 p.154), the Thái Dương nữ mệnh gloss, V1's typo "miễu tai", and a Vietnamese phú. The V2 TOC heading "Gốc gác khoa Tử Vi có tự bao giờ ?" is V1's heading. In-book search also hits V1's exact Quan Lộc and Điền phrases (hit counts only; snippets not displayed). | In the six sampled passages V2 reproduces V1's Vietnamese text, including V1's own query marks and typos. It is therefore not an independent translation for those passages. V2's extra length (600 tr. against V1's 170 pp.) is unexplained by six snippets. "Lâm Canh Phàm": Sơn Khiêm names it as a commonly cited reviser (hiệu đính) of some Chinese editions, "cần đối soát". A search for 林庚凡 found nothing; the identity is unverified. |
| T1 ↔ Quanshu | T1's Tật Ách Thiên Cơ item **shares the cohost items** with Quanshu 疾厄 天機 (巨門同血氣疾 → "Cự đồng cung: bệnh khí huyết"; 天梁同下部疾 → "Lương đồng cung: bệnh ở hạ bộ"; 太陰同瘡災 → "Nguyệt đồng cung: có nhiều mụn nhọt"). It omits 襁褓/頭面破相, and adds its own opening line and Khốc/Hư, Hỏa/Linh and Tuần/Triệt items. T1 also mirrors reciprocal items verbatim across stars (e.g. p.208 and p.210). Quan/Thê/Điền entries are reorganised by branch and cohost with much non-Quanshu content (careers, numeric ages, family relations). | T1 uses Quanshu material selectively, without citation, inside an authored system. It is **not** a translation and **not** independent of the Quanshu for those items. |
| H1 → T1 | H1 (Thiên Cơ section): "…Thứ Lang cho rằng người có Thiên Cơ đắc địa thì 'thân hình cao, xương lộ, da trắng, mặt dài nhưng đầy đặn'… 3. Ý NGHĨA BỆNH LÝ Cũng theo tác giả trên…". T1 p.74 (§4.2.6 Thiên Cơ) has nearly the same physiognomy wording ("thân hình cao, xương lộ, da trắng, mặt dài, nhưng đều đặn"; H1 has "đầy đặn"); T1 p.183 has the same pathology list. | H1 is **dependent on T1** for these items. Batch 5 had already noted H1's Thái Thứ Lang attribution; what is new is the check against T1's pages. |
| T1/H1 ↔ V1 | No citation either way was found in the passages read. | Not established. |

## Sources not read (leads)

| Lead | What was checked | Status |
| --- | --- | --- |
| Thiên Lương, *Tử Vi Nghiệm Lý* | quansachmuathu.vn: author self-published, **1974**, 240 tr., sold out; preface by Trần Việt Sơn mentions *Khoa Học Huyền Bí*. No text. | BIBLIOGRAPHIC_LEAD_ONLY |
| Thiên Lương, *Tử Vi Nghiệm Lý Toàn Thư* | Sơn Khiêm description only: posthumous manuscript of Lê Quang Khải (1910–1984), about 45 topical essays, Thái Tuế ring as axis, printed in California by his family and an association. No text read. | BIBLIOGRAPHIC_LEAD_ONLY (secondary description) |
| Nguyễn Phát Lộc, *Tử Vi Tổng Hợp* | sachhuyenthuat.net: Quyển Nhất + Nhì, 686 tr., "bản in lại", ISBN 8935236401586, TOC of 6 chapters; no text | BIBLIOGRAPHIC_LEAD_ONLY |
| T1 other editions (Google Books `Pta7AQAACAAJ`, `RU9ezwEACAAJ`; NXB Thời Đại 2012, 427 tr. in B3 registry) | The Google Books API was quota-blocked; no preview text | Not collated; only the 1956 re-typeset edition was read |
| Trình Minh Đức's Toàn Thư edition (mentioned on the Sơn Khiêm Toàn Thư page) | secondary mention only | BIBLIOGRAPHIC_LEAD_ONLY |
| 潘國森《紫微斗數全書古訣辨正》 (心一堂; collates 文光堂 print against later reprints) | search-result description | BIBLIOGRAPHIC_LEAD_ONLY (Chinese, not Vietnamese) |

Generic SEO articles found in searches (tracuulasotuvi, kabala, cohoc, etc.) were **not** used as evidence.
