# Vietnamese source verification (Checkpoint 1)

All observations were re-made on 2026-10-18 in this run. Earlier PR #81 statements were treated as claims to test, not as evidence. Copies were read locally for research and are not stored in B3. Machine-readable results: [vietnamese-quote-audit.json](vietnamese-quote-audit.json), [vietnamese-reacquisition.json](vietnamese-reacquisition.json).

## V1 — Vũ Tài Lục, *Tử Vi Đẩu Số Toàn Thư*

| Item | Verified now | Result |
| --- | --- | --- |
| Accessible edition and hash | Re-downloaded from `file.docsach.edu.vn/pdf/tu-vi-dau-so-toan-thu-1772701327.pdf` | SHA-256 `38ca2325…122641b`, **identical** to PR #81. 170 PDF pages, VNI-encoded text layer. |
| Publisher wording | Title page (PDF p.1) | "NGÂN – HÀ THƯ – XÃ XUẤT – BẢN" |
| Year | Not printed anywhere in the file | **Unknown.** 1973 (docsach) and c.1972 (retailer) remain unverified. |
| Translator's stated base | Lời Tác Giả, p.1 | "đại bộ phận dịch từ … do nhà xuất bản Trúc Lâm Ấn Thư Cục ấn hành tại Đài Loan". The Chinese base itself was **not** read. |
| Translation versus commentary | p.1–2 | Translation of the 竹林 text. Commentary is drawn from other named Chinese works; Vietnamese phú come from *Tử Vi Áo Bí* and *Tử Vi Thực Hành*. Only the "Có sao …" palace entries are used as translation evidence. |
| C01–C06 passages | PR #81 page citations | p.78–79 (Quan), 82 (Phu Thê), 84 (Phúc), 88–89 (Điền), 90 (Tật), 27–28 (Đồng Q&A). All quotations re-found, apart from VNI artifacts ("Aát" = Ất; "ta ät" = tật). |
| Known omissions and mistranslations | Re-read | Mislabelled Phủ/Phu Thê entry as "Thái Dương" (p.82); omits Tướng's 廉貞同入廟免刑 (p.82); omits the Q&A 六庚/終身不守 condition (p.28); no 胥吏 outcome (p.79); renders 天相同 as "Thiên Đồng" in the Tử Vi Phu Thê entry (p.82; slip or base variant, undetermined) |

**Classification:** provisional downstream Vietnamese translation of an unread Taiwan 竹林-family Chinese text. Not an independent witness of Chinese wording.

## V2 — Đan Long, *Tử Vi Đẩu Số Toàn Thư* (NXB Thời Đại, 600 tr.)

| Item | Result |
| --- | --- |
| Six sampled passages | Re-observed in Google Books `id=1hHYEAAAQBAJ`, query "phương nghi" (6 results). **All six occur verbatim in V1**: pp.56, 99–100, 109, 140, 154, 154. That includes V1's "(?)" query mark, its item numbers 36 and 41, and its typo "miễu tai". |
| What remains unexamined | Everything outside the six snippets. V2 has 600 pages against V1's 170, so V2 may contain other material. |
| Attribution | "Lâm Canh Phàm" is unverified. Sơn Khiêm names it only as a commonly cited reviser of some Chinese editions ("cần đối soát"). The search for 林庚凡 found nothing. |
| Credit | **No independent-textual credit** for the six sampled passages. No claim is made about the rest of the book. |

## T1 — Thái Thứ Lang, *Tử Vi Đẩu Số Tân Biên*

| Item | Result |
| --- | --- |
| Registered hash | Re-downloaded: SHA-256 `941b1045…b4458` = registry edition `tan-bien-retypeset-277-cover-1956` and PR #81 |
| Pages used by PR #81 | 2–3, 62, 74, 150–153, 158–160, 181–184, 208–213; all re-found |
| Profile | A standalone Vietnamese authored system (branch-, cohost- and career-specific statements that are absent from the Quanshu). Must remain a separate source profile. |
| Selective Quanshu dependence | The Tật Ách Thiên Cơ cohost items (p.183) correspond to 疾厄 天機 (巨門同血氣疾 / 天梁同下部疾 / 太陰同瘡災), uncited |
| Reciprocal duplication | Verbatim mirroring, e.g. Tử Vi p.208 "Phủ đồng cung: hòa hợp trắng răng…" = Thiên Phủ p.210 "Tử đồng cung: hòa hợp trắng răng…"; Đồng p.159 ≈ Thái Âm p.160 "Đồng đồng cung tại Tý…" |
| Omitted adverse condition | The Tham (p.151) and Hỏa-Linh (p.153) Điền entries have no fire caution. Fire items for other stars appear on pp.155–156, not fully read. |
| Quotation-fidelity correction | T1 p.183 prints "Cự đồng cung: bệnh **khi** huyết". PR #81 quoted "khí". Use the printed form. |

**Classification:** separately scoped Vietnamese authored profile. **Not** a Quanshu translation, and not evidence for Quanshu wording.

## H1 — Nguyễn Phát Lộc, *Tử Vi Hàm Số* (web excerpt)

| Item | Result |
| --- | --- |
| Self-identification | The page metadata says "bản trích lọc trong cuốn Tử vi hàm số" (an excerpt). It is **not** an authenticated full printed edition. |
| Hash | The whole-page HTML changes between fetches because of a volatile footer (515,732 → 516,067 bytes). The extracted Thiên Cơ section text was identical to the PR #81 working copy kept in this session's local scratch directory. That copy is not retained in B3, so the comparison is not reproducible from the repository. Repository-checkable substitute: every PR #81 H1 quotation is re-found in this fetch. |
| Chain (Thiên Cơ / Tật Ách) | Quanshu 天梁同下部疾 → T1 p.183 "Lương đồng cung: bệnh ở hạ bộ" (under Thiên Cơ) → H1 "Cự Lương đồng cung: bệnh ở hạ bộ", introduced by "Cũng theo tác giả trên" after "Thứ Lang cho rằng…" |
| Other impossible items in the same H1 section | "Cự Nguyệt ở Thân" (h. Ở Điền) and "Cự Lương đồng cung hay Cơ Nguyệt tại Thân" (i. Ở Phúc) |
| Quotation-fidelity correction | H1 prints "…Cự Cơ ở Mão: có nhiều nhà **đát**". PR #81 quoted "đất". |

**What this does and does not establish:**
- *Inspected web excerpt:* the wording is as quoted above.
- *Printed Hàm Số:* **not seen.** Whether the printed book reads Cự Lương is unknown.
- *Likely copying or editorial error:* likely. The items are structurally impossible as same-palace co-locations (proven, see [STRUCTURAL_PLACEMENT_VERIFICATION.md](STRUCTURAL_PLACEMENT_VERIFICATION.md)), and the named source (T1) has the possible operands. A competing explanation is contamination from T1 p.184 Cự Môn "Bệnh ở hạ bộ".
- *Verified source correction:* **none.** H1's wording stays unemended, and V2179 stays open.

## Thiên Lương — *Tử Vi Nghiệm Lý* / *Nghiệm Lý Toàn Thư*

Not read in any run. Bibliographic only (self-published 1974, 240 tr.; posthumous Toàn Thư described by Sơn Khiêm).
