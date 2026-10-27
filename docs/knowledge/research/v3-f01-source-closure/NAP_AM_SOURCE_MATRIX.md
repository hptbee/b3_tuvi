# Nạp âm source matrix

T1 §22 supplies 30 full-name pairs covering 60 cycle positions. PDF pages 241–242 equal printed pages 241–242; both were rendered and visually inspected. This working edition was retypeset in 2014 and bears a 1956 cover attribution. Historical authentication and rights remain unresolved. [q3-t1-napam.txt](evidence/q3-t1-napam.txt) preserves bounded original text; [q3-sources.json](q3-sources.json) preserves 60 source-only rows and acquisition/hash metadata.

Source expectations were committed at `faa6a63` before reading the current mapping. Later [comparisons and implementation pins](evidence/q3-comparison.json) and [the deterministic full-name comparison](nap-am-comparison.json) supplement the immutable source snapshot, whose pending-comparison fields remain historical. There are 47 exact-name clear-identity cells, 10 unresolved full-name variants and 3 ambiguous source identities. All 60 elements agree conditional on candidate canonical correspondence; this does not verify all 60 complete names. No name equivalence crosswalk is adopted.

| Cycle slots (Tý=0) | Exact raw T1 pair | Exact T1 full name | Runtime name | Comparison |
| --- | --- | --- | --- | --- |
| 0/1 | Giáp Tý Ất Sửu | Hải Trung Kim | Hải Trung Kim | SOURCE_PROFILE_MATCH |
| 2/3 | Bính Dần Đinh Mão | Lò Trung Hỏa | Lư Trung Hỏa | SOURCE_VARIANT |
| 4/5 | Mậu Thìn Kỷ Tỵ | Đại Lâm Mộc | Đại Lâm Mộc | SOURCE_PROFILE_MATCH |
| 6/7 | Canh Ngọ Tân Mùi | Lộ Bàng Thổ | Lộ Bàng Thổ | SOURCE_PROFILE_MATCH |
| 8/9 | Nhâm Thân Qúy Dậu | Kiếm Phong Kim | Kiếm Phong Kim | SOURCE_PROFILE_MATCH |
| 10/11 | Giáp Tuất Ất Hợi | Sơn Đầu Hỏa | Sơn Đầu Hỏa | SOURCE_PROFILE_MATCH |
| 12/13 | Bính Tý Đinh Sửu | Giản Hạ Thủy | Giản Hạ Thủy | SOURCE_PROFILE_MATCH |
| 14/15 | Mậu Dần Kỷ Mão | Thành Đầu Thổ | Thành Đầu Thổ | SOURCE_PROFILE_MATCH |
| 16/17 | Canh Thìn Tân Tỵ | Bạch Lạp Kim | Bạch Lạp Kim | SOURCE_PROFILE_MATCH |
| 18/19 | Nhâm Ngọ Qúy Mùi | Dương Liễu Mộc | Dương Liễu Mộc | SOURCE_PROFILE_MATCH |
| 20/21 | Giáp Thân Ất Dậu | Tuyền Trung Thủy | Tuyền Trung Thủy | SOURCE_PROFILE_MATCH |
| 22/23 | Binh Tuất Đinh Hợi | Ốc Thượng Thổ | Ốc Thượng Thổ | SOURCE_PROFILE_MATCH; identity SOURCE_AMBIGUOUS 22 |
| 24/25 | Mậu Tý Kỷ Sửu | Tích Lịch Hỏa | Tích Lịch Hỏa | SOURCE_PROFILE_MATCH |
| 26/27 | Canh Dần Tân Mão | Tùng Bách Mộc | Tùng Bách Mộc | SOURCE_PROFILE_MATCH |
| 28/29 | Nhâm Thìn Qúy Tỵ | Trường Lưu Thủy | Trường Lưu Thủy | SOURCE_PROFILE_MATCH |
| 30/31 | Giáp Ngọ Ất Mùi | Sa Trung Kim | Sa Trung Kim | SOURCE_PROFILE_MATCH |
| 32/33 | Bính Thân Đinh Dậu | Sơn Hạ Hỏa | Sơn Hạ Hỏa | SOURCE_PROFILE_MATCH |
| 34/35 | Mậu Tuất Kỷ Hợi | Binh Địa Mộc | Bình Địa Mộc | SOURCE_VARIANT |
| 36/37 | Canh Tý Tân Sửu | Bích Thượng Thổ | Bích Thượng Thổ | SOURCE_PROFILE_MATCH |
| 38/39 | Nhâm Dần Qúy Mão | Kim Bạc Kim | Kim Bạch Kim | SOURCE_VARIANT |
| 40/41 | Giáp Thìn Ất Tỵ | Phú Đăng Hỏa | Phúc Đăng Hỏa | SOURCE_VARIANT |
| 42/43 | Bính Ngọ Đinh Mùi | Thiên Hà Thủy | Thiên Hà Thủy | SOURCE_PROFILE_MATCH |
| 44/45 | Mậu Thân Kỷ Dậu | Đại Dịch Thổ | Đại Trạch Thổ | SOURCE_VARIANT |
| 46/47 | Canh Tuất Tân Hợi | Thoa Xuyến Kim | Thoa Xuyến Kim | SOURCE_PROFILE_MATCH |
| 48/49 | Nhâm Tý Qúy Sửu | Tang Đố Mộc | Tang Đố Mộc | SOURCE_PROFILE_MATCH |
| 50/51 | Giáp Dần Ất Mão | Đại Khê Thủy | Đại Khê Thủy | SOURCE_PROFILE_MATCH |
| 52/53 | Bính Thìn Đinh Tỵ | Sa Trung Thổ | Sa Trung Thổ | SOURCE_PROFILE_MATCH |
| 54/55 | Mậu Ngọ Kỵ Mùi | Thiên Thượng Hỏa | Thiên Thượng Hỏa | SOURCE_PROFILE_MATCH; identity SOURCE_AMBIGUOUS 55 |
| 56/57 | Cạnh Thân Tân Dậu | Thạch Lựu Mộc | Thạch Lựu Mộc | SOURCE_PROFILE_MATCH; identity SOURCE_AMBIGUOUS 56 |
| 58/59 | Nhâm Tuất Qúy Hợi | Đại Hải Thủy | Đại Hải Thủy | SOURCE_PROFILE_MATCH |

The raw identity spellings `Binh Tuất`, `Kỵ Mùi`, and `Cạnh Thân` remain visible. Their candidate correspondences are Bính Tuất (index 22), Kỷ Mùi (55), and Canh Thân (56), but adjacency does not authorize silently repairing §22. The paired partner remains separately evaluable. `Qúy`→`Quý` is limited to an explicit orthographic identity correspondence. The exact full name `Binh Địa Mộc` differs from runtime `Bình Địa Mộc`.

Five two-cell differences remain open: `Lò/Lư Trung Hỏa`, `Binh/Bình Địa Mộc`, `Kim Bạc/Bạch Kim`, `Phú/Phúc Đăng Hỏa`, and `Đại Dịch/Trạch Thổ`. They are source-profile observations, not default-correction instructions. Different text alone does not establish a typo, translation equivalence or separate naming tradition.

The second textual family is [三命通會卷一](https://zh.wikisource.org/w/index.php?title=三命通會/卷一&oldid=2271026), attributed to Wan Minying, acquired as Wikisource revision 2271026 (2023-03-28). [Thirty headings and bounded opening prose](evidence/q3-sanming-napam.txt) preserve `炉中火`, `金泊金`, `覆灯火`, `大驿土`, `桑柘木`, `井泉水`, and `路旁土`; no Vietnamese transliteration or equivalence approval is invented. Raw heading anomalies `甲辰乙已` and `戊寅已卯` also remain. This modern community transcription lacks scan verification and an identified original printing; it does not authenticate T1 or runtime Vietnamese naming.

T1 distinguishes year Can/Chi, elemental Bản Mệnh and §22 “Nguyên Thể Bản Mệnh.” In §1.4, “Kim Mệnh, Thủy Cục” describes an elemental Mệnh–Cục relation; in §22, two Kim identities still have different full names. Engine `calculateTuVi` reads `NAP_AM_MAP` using stem 0–9 and branch 1–12, assigns the full string to `nguHanhBanMenh`, and separately extracts the element for `cucKhacMenh`. Full-name agreement verifies neither Cục nor the interpretation of the relation. Missing-key fallback `Kim Bạch Kim` is observed behavior without source authority.

Source-first hand controls in [q3-controls.json](q3-controls.json) include Giáp Tý→Hải Trung Kim; Nhâm Thân→Kiếm Phong Kim rejects same-element Hải Trung Kim; Kỷ Mùi retains raw-identity ambiguity. A table lookup cannot independently certify the effective lunar year at Tết or 23:00.

P5 `menhElement` keeps element and full name separately with `NO_UNIT_FOR_NAP_AM_MEANING`; `menhCucRelation` is a separate calculated fact. See the nonempty bounded [consumer inventory](q6-consumers.json); aliases, named sets and narrative references are not exhaustively enumerated. Full 60-name correctness remains open.
